import crypto from "crypto";

interface RevalidationHost {
	url: string;
	apiKey: string;
	enabled?: boolean;
}

interface RevalidationRequest {
	tags?: string[];
	paths?: string[];
}

interface RevalidationResponse {
	success: boolean;
	message: string;
	revalidated?: {
		tags?: string[];
		paths?: string[];
	};
	error?: string;
}

/**
 * Utility class for sending revalidation requests to multiple hosts
 */
export class MultiHostRevalidator {
	private static instance: MultiHostRevalidator;
	private hosts: RevalidationHost[] = [];

	private constructor() {}

	static getInstance(): MultiHostRevalidator {
		if (!MultiHostRevalidator.instance) {
			MultiHostRevalidator.instance = new MultiHostRevalidator();
		}
		return MultiHostRevalidator.instance;
	}

	/**
	 * Set the list of hosts to revalidate
	 */
	setHosts(hosts: RevalidationHost[]) {
		this.hosts = hosts.filter((host) => host.enabled !== false);
	}

	/**
	 * Generate a signed request for authentication
	 */
	private generateSignedRequest(
		apiKey: string,
		payload: RevalidationRequest,
	): {
		apiKey: string;
		timestamp: number;
		signature: string;
		tags?: string[];
		paths?: string[];
	} {
		const timestamp = Date.now();
		const signature = crypto
			.createHmac("sha256", apiKey)
			.update(`${apiKey}-${timestamp}-${JSON.stringify(payload)}`)
			.digest("hex");

		return {
			apiKey,
			timestamp,
			signature,
			...payload,
		};
	}

	/**
	 * Send revalidation request to a single host
	 */
	private async revalidateHost(
		host: RevalidationHost,
		payload: RevalidationRequest,
	): Promise<{
		host: string;
		success: boolean;
		error?: string;
		response?: RevalidationResponse;
	}> {
		try {
			const signedRequest = this.generateSignedRequest(host.apiKey, payload);

			const response = await fetch(`${host.url}/api/revalidate`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"User-Agent": "MultiHostRevalidator/1.0",
				},
				body: JSON.stringify(signedRequest),
				signal: AbortSignal.timeout(10000), // 10 second timeout
			});

			if (!response.ok) {
				return {
					host: host.url,
					success: false,
					error: `HTTP ${response.status}: ${response.statusText}`,
				};
			}

			const result: RevalidationResponse = await response.json();
			return {
				host: host.url,
				success: result.success,
				response: result,
				error: result.success ? undefined : result.error,
			};
		} catch (error) {
			return {
				host: host.url,
				success: false,
				error: error instanceof Error ? error.message : "Unknown error",
			};
		}
	}

	/**
	 * Revalidate cache on all configured hosts
	 */
	async revalidateAll(payload: RevalidationRequest): Promise<{
		totalHosts: number;
		successfulHosts: number;
		failedHosts: number;
		results: Array<{
			host: string;
			success: boolean;
			error?: string;
			response?: RevalidationResponse;
		}>;
	}> {
		if (this.hosts.length === 0) {
			console.log("📭 No hosts configured for multi-host revalidation");
			return {
				totalHosts: 0,
				successfulHosts: 0,
				failedHosts: 0,
				results: [],
			};
		}

		// CRITICAL FIX: Filter out current server to prevent duplicate revalidation
		const { getServerSideURL } = await import("@/utils/getURL");
		const currentServerUrl = getServerSideURL();
		const externalHosts = this.hosts.filter((host) => {
			const normalizeUrl = (url: string) =>
				url.replace(/\/$/, "").toLowerCase();
			const isCurrentServer =
				normalizeUrl(host.url) === normalizeUrl(currentServerUrl);

			if (isCurrentServer) {
				console.log(`⏭️ Skipping self-call to current server: ${host.url}`);
				return false;
			}
			return true;
		});

		if (externalHosts.length === 0) {
			console.log(
				"📭 No external hosts to revalidate (all hosts filtered out as current server)",
			);
			return {
				totalHosts: this.hosts.length,
				successfulHosts: this.hosts.length, // Local revalidation already completed
				failedHosts: 0,
				results: this.hosts.map((host) => ({
					host: host.url,
					success: true,
					response: {
						success: true,
						message: "Skipped self-call (local revalidation already completed)",
					},
				})),
			};
		}

		console.log(
			`🚀 Starting multi-host revalidation for ${externalHosts.length} external hosts (filtered out ${this.hosts.length - externalHosts.length} self-references)...`,
		);
		console.log("Payload:", payload);

		// Send requests to all external hosts in parallel
		const promises = externalHosts.map((host) =>
			this.revalidateHost(host, payload),
		);
		const results = await Promise.allSettled(promises);

		const finalResults = results.map((result, index) => {
			if (result.status === "fulfilled") {
				return result.value;
			} else {
				return {
					host: externalHosts[index].url,
					success: false,
					error:
						result.reason instanceof Error
							? result.reason.message
							: "Promise rejected",
				};
			}
		});

		const successfulHosts = finalResults.filter(
			(result) => result.success,
		).length;
		const failedHosts = finalResults.length - successfulHosts;

		// Log results
		finalResults.forEach((result) => {
			if (result.success) {
				console.log(`✅ ${result.host} - Revalidation successful`);
			} else {
				console.error(
					`❌ ${result.host} - Revalidation failed: ${result.error}`,
				);
			}
		});

		console.log(
			`📊 Multi-host revalidation summary: ${successfulHosts}/${finalResults.length} hosts succeeded`,
		);

		return {
			totalHosts: this.hosts.length,
			successfulHosts,
			failedHosts,
			results: finalResults,
		};
	}

	/**
	 * Convenience method to revalidate tags across all hosts
	 */
	async revalidateTags(tags: string[]) {
		return this.revalidateAll({ tags });
	}

	/**
	 * Convenience method to revalidate paths across all hosts
	 */
	async revalidatePaths(paths: string[]) {
		return this.revalidateAll({ paths });
	}

	/**
	 * Convenience method to revalidate both tags and paths
	 */
	async revalidateTagsAndPaths(tags: string[], paths: string[]) {
		return this.revalidateAll({ tags, paths });
	}
}

// Export a singleton instance
export const multiHostRevalidator = MultiHostRevalidator.getInstance();
