/**
 * Host Header Extraction Utility
 *
 * Extracts and cleans host information from request headers
 */

/**
 * Extract and clean host from headers
 *
 * @param headers - Request headers
 * @returns Clean host (without port, www prefix) or null
 */
export function extractHost(headers: Headers): string | null {
	const host = headers.get("host") || headers.get("x-forwarded-host");

	if (!host) {
		console.warn("[MCP Tenant Resolver] No host header found in request");
		return null;
	}

	// Remove port if present and www prefix
	const cleanHost = host.split(":")[0].replace("www.", "");

	return cleanHost;
}

/**
 * Generate slug from host
 * Example: "example.com" -> "example"
 *
 * @param host - Clean host string
 * @returns Extracted slug
 */
export function extractSlugFromHost(host: string): string {
	return host.replace(".com", "");
}
