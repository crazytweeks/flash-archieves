/**
 * Flash Turbo CMS - S3 Auto-Configuration Utility
 *
 * This utility provides functions to automatically configure S3 bucket access
 * for use in Payload CMS onInit hook and other Node.js contexts.
 */

import { execSync } from "child_process";
import path from "path";

interface S3Config {
	endpoint: string;
	bucket: string;
	accessKey: string;
	secretKey: string;
	region: string;
	forcePathStyle: boolean;
}

interface S3AccessResult {
	success: boolean;
	currentAccess: "public" | "private" | "unknown";
	message: string;
	error?: string;
}

/**
 * Get S3 configuration from environment variables
 */
export function getS3Config(): S3Config {
	return {
		endpoint: process.env.S3_ENDPOINT || "http://localhost:9000",
		bucket: process.env.S3_BUCKET || "local",
		accessKey: process.env.S3_ACCESS_KEY || "bhuvan",
		secretKey: process.env.S3_SECRET_KEY || "bhuvanbm7",
		region: process.env.S3_REGION || "local",
		forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
	};
}

/**
 * Check if the script exists and is executable
 */
function getScriptPath(): string {
	const projectRoot = process.cwd();
	return path.join(projectRoot, "scripts", "s3-manager.sh");
}

/**
 * Execute S3 manager script command
 */
function executeS3Command(
	command: string,
	args: string[] = [],
): { success: boolean; output: string; error?: string } {
	try {
		const scriptPath = getScriptPath();
		const fullCommand = `${scriptPath} ${command} ${args.join(" ")}`.trim();

		const output = execSync(fullCommand, {
			encoding: "utf8",
			cwd: process.cwd(),
			timeout: 30000, // 30 second timeout
		});

		return { success: true, output };
	} catch (error: unknown) {
		const errorMessage =
			error instanceof Error
				? error.message
				: "Unknown error executing S3 command";
		return {
			success: false,
			output: "",
			error: errorMessage,
		};
	}
}

/**
 * Check current bucket access policy
 */
export async function checkBucketAccess(
	bucket?: string,
): Promise<S3AccessResult> {
	const config = getS3Config();
	const targetBucket = bucket || config.bucket;

	console.log(`🔍 Checking S3 bucket access policy for: ${targetBucket}`);

	const result = executeS3Command("check", bucket ? [bucket] : []);

	if (!result.success) {
		return {
			success: false,
			currentAccess: "unknown",
			message: `Failed to check bucket access: ${result.error}`,
			error: result.error,
		};
	}

	// Parse the output to determine access level
	const output = result.output.toLowerCase();
	let currentAccess: "public" | "private" | "unknown" = "unknown";

	if (output.includes("public")) {
		currentAccess = "public";
	} else if (output.includes("private")) {
		currentAccess = "private";
	}

	return {
		success: true,
		currentAccess,
		message: `Bucket '${targetBucket}' access policy: ${currentAccess}`,
	};
}

/**
 * Set bucket access policy
 */
export async function setBucketAccess(
	access: "public" | "private",
	bucket?: string,
): Promise<S3AccessResult> {
	const config = getS3Config();
	const targetBucket = bucket || config.bucket;

	console.log(`🔧 Setting S3 bucket '${targetBucket}' access to: ${access}`);

	const result = executeS3Command(access, bucket ? [bucket] : []);

	if (!result.success) {
		return {
			success: false,
			currentAccess: "unknown",
			message: `Failed to set bucket access to ${access}: ${result.error}`,
			error: result.error,
		};
	}

	return {
		success: true,
		currentAccess: access,
		message: `Successfully set bucket '${targetBucket}' to ${access} access`,
	};
}

/**
 * Auto-configure S3 bucket for public access (safe for onInit)
 * This function will only change the policy if the bucket is currently private
 */
export async function autoConfigurePublicAccess(
	bucket?: string,
): Promise<S3AccessResult> {
	const config = getS3Config();
	const targetBucket = bucket || config.bucket;

	console.log(
		`🚀 Auto-configuring S3 bucket '${targetBucket}' for public access...`,
	);

	try {
		// First check current access
		const checkResult = await checkBucketAccess(targetBucket);

		if (!checkResult.success) {
			// If we can't check, try to set public anyway
			console.log(
				"⚠️  Could not check current access, attempting to set public...",
			);
			return await setBucketAccess("public", targetBucket);
		}

		if (checkResult.currentAccess === "public") {
			return {
				success: true,
				currentAccess: "public",
				message: `Bucket '${targetBucket}' is already public - no action needed`,
			};
		}

		// If not public, set it to public
		console.log(
			`📝 Bucket is currently ${checkResult.currentAccess}, setting to public...`,
		);
		return await setBucketAccess("public", targetBucket);
	} catch (error: unknown) {
		const errorMessage = error instanceof Error ? error.message : String(error);
		return {
			success: false,
			currentAccess: "unknown",
			message: `Auto-configuration failed: ${errorMessage}`,
			error: errorMessage,
		};
	}
}

/**
 * Test public access to the bucket
 */
export async function testBucketAccess(
	bucket?: string,
): Promise<S3AccessResult> {
	const config = getS3Config();
	const targetBucket = bucket || config.bucket;

	console.log(`🧪 Testing public access for bucket: ${targetBucket}`);

	const result = executeS3Command("test", bucket ? [bucket] : []);

	if (!result.success) {
		return {
			success: false,
			currentAccess: "unknown",
			message: `Failed to test bucket access: ${result.error}`,
			error: result.error,
		};
	}

	const isWorking =
		result.output.includes("✅") ||
		result.output.includes("Public access is working");

	return {
		success: true,
		currentAccess: isWorking ? "public" : "private",
		message: isWorking
			? `Public access test passed for bucket '${targetBucket}'`
			: `Public access test failed for bucket '${targetBucket}'`,
	};
}

/**
 * Payload CMS onInit helper function
 * Use this in your Payload config's onInit hook
 */
export async function ensureS3PublicAccess(
	options: {
		bucket?: string;
		skipIfUnavailable?: boolean;
		logResults?: boolean;
	} = {},
): Promise<void> {
	const { bucket, skipIfUnavailable = true, logResults = true } = options;

	const config = getS3Config();
	const targetBucket = bucket || config.bucket;

	if (logResults) {
		console.log("🔄 Ensuring S3 bucket is configured for public access...");
	}

	try {
		const result = await autoConfigurePublicAccess(targetBucket);

		if (result.success) {
			if (logResults) {
				console.log(`✅ ${result.message}`);
				if (result.currentAccess === "public") {
					console.log(
						`📂 Files accessible at: ${config.endpoint}/${targetBucket}/[filename]`,
					);
				}
			}
		} else {
			const errorMsg = `❌ S3 auto-configuration failed: ${result.message}`;

			if (skipIfUnavailable) {
				console.warn(errorMsg);
				console.warn("⚠️  Continuing without S3 auto-configuration...");
			} else {
				throw new Error(errorMsg);
			}
		}
	} catch (error: unknown) {
		const errorMessage = error instanceof Error ? error.message : String(error);
		const errorMsg = `Failed to ensure S3 public access: ${errorMessage}`;

		if (skipIfUnavailable) {
			console.warn(`⚠️  ${errorMsg}`);
			console.warn("⚠️  Continuing without S3 auto-configuration...");
		} else {
			throw new Error(errorMsg);
		}
	}
}

/**
 * Get public URL for a file in the S3 bucket
 */
export function getPublicFileUrl(filename: string, bucket?: string): string {
	const config = getS3Config();
	const targetBucket = bucket || config.bucket;
	return `${config.endpoint}/${targetBucket}/${filename}`;
}

/**
 * Check if S3 services are available
 */
export async function isS3Available(): Promise<boolean> {
	try {
		const result = executeS3Command("config");
		return result.success;
	} catch {
		return false;
	}
}
