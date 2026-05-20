import { NextResponse } from "next/server";

/**
 * Security headers configuration
 */
export interface SecurityHeaders {
	"X-Content-Type-Options": string;
	"X-Frame-Options": string;
	"X-XSS-Protection": string;
	"Referrer-Policy": string;
	"X-DNS-Prefetch-Control": string;
}

/**
 * Default security headers
 */
const DEFAULT_SECURITY_HEADERS: SecurityHeaders = {
	"X-Content-Type-Options": "nosniff",
	"X-Frame-Options": "DENY",
	"X-XSS-Protection": "1; mode=block",
	"Referrer-Policy": "strict-origin-when-cross-origin",
	"X-DNS-Prefetch-Control": "off",
};

/**
 * Add security headers to response
 */
export const addSecurityHeaders = <T>(
	response: NextResponse<T>,
	customHeaders: Partial<SecurityHeaders> = {},
): NextResponse<T> => {
	const headers = { ...DEFAULT_SECURITY_HEADERS, ...customHeaders };

	Object.entries(headers).forEach(([key, value]) => {
		response.headers.set(key, value);
	});

	return response;
};

/**
 * Check if IP is in allowed list
 */
export const isIPAllowed = (
	clientIP: string,
	allowedIPs?: string[],
): boolean => {
	// If no IP restrictions configured, allow all
	if (!allowedIPs || allowedIPs.length === 0) {
		return true;
	}

	// Check if client IP is in allowed list
	return allowedIPs.includes(clientIP);
};

/**
 * Get allowed IPs from environment variable
 */
export const getAllowedIPs = (): string[] => {
	const allowedIPs = process.env.REVALIDATION_ALLOWED_IPS;

	if (!allowedIPs) {
		return [];
	}

	return allowedIPs
		.split(",")
		.map((ip) => ip.trim())
		.filter((ip) => ip.length > 0);
};

/**
 * Log security event
 */
export const logSecurityEvent = (
	event: "rate_limit" | "auth_failure" | "ip_blocked" | "invalid_payload",
	clientIP: string,
	details?: Record<string, unknown>,
): void => {
	const timestamp = new Date().toISOString();
	const logData = {
		timestamp,
		event,
		clientIP,
		...details,
	};

	console.warn(`🚨 Security Event: ${event}`, logData);

	// TODO: Send to monitoring service in production
	// Example: sendToDatadog(logData) or sendToSentry(logData)
};

/**
 * Create standardized error response with security headers
 */
export const createSecureErrorResponse = (
	message: string,
	status: number,
	clientIP?: string,
	event?: "rate_limit" | "auth_failure" | "ip_blocked" | "invalid_payload",
): NextResponse => {
	// Log security event if provided
	if (event && clientIP) {
		logSecurityEvent(event, clientIP, { message, status });
	}

	const response = NextResponse.json(
		{
			success: false,
			message,
		},
		{ status },
	);

	return addSecurityHeaders(response);
};

/**
 * Create standardized success response with security headers
 */
export const createSecureSuccessResponse = <T>(
	data: T,
	status: number = 200,
): NextResponse<T> => {
	const response = NextResponse.json(data, { status });
	return addSecurityHeaders(response);
};
