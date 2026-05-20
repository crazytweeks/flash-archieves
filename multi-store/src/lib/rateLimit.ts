import type { NextRequest } from "next/server";

/**
 * Rate limiting configuration
 */
export interface RateLimitConfig {
	windowMs: number;
	maxRequests: number;
}

/**
 * Rate limit result
 */
export interface RateLimitResult {
	allowed: boolean;
	resetTime?: number;
	remaining?: number;
}

/**
 * Redis-based rate limiting for serverless environments
 */
export const checkRateLimitRedis = async (
	clientIP: string,
	config: RateLimitConfig = { windowMs: 60 * 1000, maxRequests: 10 },
): Promise<RateLimitResult> => {
	// Only use Redis if available
	if (!process.env.REDIS_URL) {
		console.warn("⚠️ REDIS_URL not configured, skipping rate limiting");
		return { allowed: true };
	}

	try {
		// Dynamic import for optional Redis dependency
		let RedisClient: unknown = null;
		try {
			// eslint-disable-next-line @typescript-eslint/no-var-requires
			RedisClient = require("redis");
		} catch {
			console.warn("⚠️ Redis package not installed, skipping rate limiting");
			return { allowed: true };
		}

		const redis = (RedisClient as any).createClient({
			url: process.env.REDIS_URL,
		});
		await redis.connect();

		const key = `rate_limit:revalidate:${clientIP}`;
		const now = Date.now();
		const windowStart = now - config.windowMs;

		// Remove old entries and count current requests
		await redis.zRemRangeByScore(key, 0, windowStart);
		const current = await redis.zCard(key);

		if (current >= config.maxRequests) {
			const oldestEntry = await redis.zRange(key, 0, 0, { withScores: true });
			const resetTime =
				oldestEntry.length > 0
					? (oldestEntry[0].score as number) + config.windowMs
					: now + config.windowMs;

			await redis.disconnect();
			return {
				allowed: false,
				resetTime,
				remaining: 0,
			};
		}

		// Add current request
		await redis.zAdd(key, { score: now, value: `${now}` });
		await redis.expire(key, Math.ceil(config.windowMs / 1000));

		await redis.disconnect();
		return {
			allowed: true,
			remaining: config.maxRequests - current - 1,
		};
	} catch (error) {
		console.error("❌ Redis rate limiting error:", error);
		// Fail open - allow request if Redis fails
		return { allowed: true };
	}
};

/**
 * Memory-based rate limiting (fallback for development)
 * WARNING: Only use in single-instance deployments
 */
const memoryStore = new Map<string, { count: number; resetTime: number }>();

export const checkRateLimitMemory = (
	clientIP: string,
	config: RateLimitConfig = { windowMs: 60 * 1000, maxRequests: 10 },
): RateLimitResult => {
	const now = Date.now();
	const key = `rate_limit:${clientIP}`;
	const current = memoryStore.get(key);

	if (!current || now > current.resetTime) {
		memoryStore.set(key, { count: 1, resetTime: now + config.windowMs });
		return { allowed: true, remaining: config.maxRequests - 1 };
	}

	if (current.count >= config.maxRequests) {
		return {
			allowed: false,
			resetTime: current.resetTime,
			remaining: 0,
		};
	}

	current.count++;
	return {
		allowed: true,
		remaining: config.maxRequests - current.count,
	};
};

/**
 * Smart rate limiting - uses Redis if available, falls back to memory
 */
export const checkRateLimit = async (
	clientIP: string,
	config?: RateLimitConfig,
): Promise<RateLimitResult> => {
	// Use Redis for serverless environments
	if (process.env.REDIS_URL) {
		return await checkRateLimitRedis(clientIP, config);
	}

	// Fallback to memory for development
	console.warn("⚠️ Using memory-based rate limiting (dev only)");
	return checkRateLimitMemory(clientIP, config);
};

/**
 * Get client IP from request
 */
export const getClientIP = (request: NextRequest): string => {
	// Check various headers for real IP (especially for serverless)
	const forwarded = request.headers.get("x-forwarded-for");
	if (forwarded) {
		return forwarded.split(",")[0].trim();
	}

	const realIP = request.headers.get("x-real-ip");
	if (realIP) {
		return realIP;
	}

	const cfIP = request.headers.get("cf-connecting-ip");
	if (cfIP) {
		return cfIP;
	}

	// Fallback (may not work in some serverless environments)
	return "unknown";
};
