import crypto from "crypto";

/**
 * Payload validation configuration
 */
export interface ValidationConfig {
	maxTags: number;
	maxPaths: number;
	maxStringLength: number;
	maxPayloadSize: number;
}

/**
 * Validation result
 */
export interface ValidationResult {
	valid: boolean;
	error?: string;
}

/**
 * Default validation configuration
 */
const DEFAULT_CONFIG: ValidationConfig = {
	maxTags: 100,
	maxPaths: 100,
	maxStringLength: 200,
	maxPayloadSize: 10000, // 10KB
};

/**
 * Validate request payload size and content
 */
export const validatePayload = (
	tags?: string[],
	paths?: string[],
	config: ValidationConfig = DEFAULT_CONFIG,
): ValidationResult => {
	// Check array lengths
	if ((tags?.length || 0) > config.maxTags) {
		return { valid: false, error: `Too many tags (max ${config.maxTags})` };
	}

	if ((paths?.length || 0) > config.maxPaths) {
		return { valid: false, error: `Too many paths (max ${config.maxPaths})` };
	}

	// Validate tag/path content
	const validateString = (str: string): boolean => {
		return (
			typeof str === "string" &&
			str.length > 0 &&
			str.length <= config.maxStringLength
		);
	};

	if (tags) {
		for (const tag of tags) {
			if (!validateString(tag)) {
				return {
					valid: false,
					error: `Invalid tag format or too long (max ${config.maxStringLength} chars)`,
				};
			}
		}
	}

	if (paths) {
		for (const path of paths) {
			if (!validateString(path)) {
				return {
					valid: false,
					error: `Invalid path format or too long (max ${config.maxStringLength} chars)`,
				};
			}
		}
	}

	return { valid: true };
};

/**
 * Validate payload size
 */
export const validatePayloadSize = (
	body: unknown,
	maxSize: number = DEFAULT_CONFIG.maxPayloadSize,
): ValidationResult => {
	const bodySize = JSON.stringify(body).length;

	if (bodySize > maxSize) {
		return {
			valid: false,
			error: `Payload too large (${bodySize} bytes, max ${maxSize})`,
		};
	}

	return { valid: true };
};

/**
 * Validate HMAC signature
 */
export const validateSignature = (
	apiKey: string,
	timestamp: number,
	payload: { tags?: string[]; paths?: string[] },
	providedSignature: string,
): boolean => {
	const data = `${apiKey}-${timestamp}-${JSON.stringify(payload)}`;
	const expectedSignature = crypto
		.createHmac("sha256", apiKey)
		.update(data)
		.digest("hex");

	return crypto.timingSafeEqual(
		Buffer.from(expectedSignature, "hex"),
		Buffer.from(providedSignature, "hex"),
	);
};

/**
 * Validate timestamp (prevent replay attacks)
 */
export const validateTimestamp = (
	timestamp: number,
	maxAgeMs: number = 5 * 60 * 1000, // 5 minutes
): boolean => {
	const now = Date.now();
	return Math.abs(now - timestamp) <= maxAgeMs;
};

/**
 * Validate required authentication fields
 */
export const validateAuthFields = (
	apiKey?: string,
	timestamp?: number,
	signature?: string,
): ValidationResult => {
	if (!apiKey || !timestamp || !signature) {
		return {
			valid: false,
			error:
				"Missing required authentication fields (apiKey, timestamp, signature)",
		};
	}

	if (typeof apiKey !== "string" || apiKey.length < 8) {
		return {
			valid: false,
			error: "Invalid API key format",
		};
	}

	if (typeof timestamp !== "number" || timestamp <= 0) {
		return {
			valid: false,
			error: "Invalid timestamp format",
		};
	}

	if (typeof signature !== "string" || signature.length < 32) {
		return {
			valid: false,
			error: "Invalid signature format",
		};
	}

	return { valid: true };
};
