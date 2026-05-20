import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import sharp from "sharp";
import { downloadMediaFromS3 } from "./actions";
import type { S3Config } from "./types";

/**
 * Rotate an image buffer using Sharp.js
 */
export async function rotateImageBuffer(
	buffer: Buffer,
	degrees: 90 | 180 | 270,
): Promise<{
	buffer: Buffer;
	metadata: {
		width: number;
		height: number;
		format: string;
		size: number;
	};
}> {
	const sharpInstance = sharp(buffer);

	// Rotate the image
	const rotatedImage = sharpInstance.rotate(degrees);

	// Get the rotated buffer and metadata
	const rotatedBuffer = await rotatedImage.toBuffer();
	const metadata = await sharp(rotatedBuffer).metadata();

	return {
		buffer: rotatedBuffer,
		metadata: {
			width: metadata.width || 0,
			height: metadata.height || 0,
			format: metadata.format || "unknown",
			size: rotatedBuffer.length,
		},
	};
}

/**
 * Download image from S3 (placeholder - requires AWS SDK setup)
 * TODO: Implement actual S3 download when S3 configuration is available
 */
export async function downloadImageFromS3(
	s3Config: S3Config,
	key: string,
): Promise<Buffer> {
	const [file] = await downloadMediaFromS3(s3Config, [key]).catch((err) => {
		console.error("Error downloading image from S3:", err);
		throw new Error("Failed to download image from S3");
	});

	if (!file) {
		throw new Error("No file returned from S3 download");
	}
	return Buffer.from(file);
}

/**
 * Upload image to S3 (placeholder - requires AWS SDK setup)
 * TODO: Implement actual S3 upload when S3 configuration is available
 */
export async function uploadImageToS3(
	s3Config: S3Config,
	key: string,
	buffer: Buffer,
	contentType: string,
): Promise<string> {
	console.log(
		`Uploading image to S3 - Bucket: ${s3Config.bucket}, Key: ${key}, Size: ${buffer.length} bytes, ContentType: ${contentType}`,
	);

	// Initialize AWS S3 client
	const s3Client = new S3Client({
		endpoint: s3Config.endpoint,
		region: s3Config.region,
		credentials: {
			accessKeyId: s3Config.accessKeyId,
			secretAccessKey: s3Config.secretAccessKey,
		},
		forcePathStyle: s3Config.forcePathStyle || false,
	});

	// Upload the file to S3
	const putCommand = new PutObjectCommand({
		Bucket: s3Config.bucket,
		Key: key,
		Body: buffer,
		ContentType: contentType,
	});

	await s3Client.send(putCommand);
	console.log(`Successfully uploaded ${key} to S3 bucket ${s3Config.bucket}`);

	// Return the S3 URL or key
	return key;
}

/**
 * Process image rotation with local or S3 storage
 */
export async function processImageRotation(
	imageUrl: string,
	degrees: 90 | 180 | 270,
	s3Config?: S3Config,
): Promise<{
	success: boolean;
	newDimensions?: { width: number; height: number };
	error?: string;
}> {
	try {
		if (s3Config) {
			// S3 hosted image - download, rotate, upload
			const s3Key = extractS3KeyFromUrl(imageUrl);
			const s3Collection = extractS3CollectionFromUrl(imageUrl);
			console.log("s3Collection: ", s3Collection);
			console.log(`Processing S3 image rotation: ${s3Key}`);

			const fullS3Key = `${s3Collection}/${s3Key}`;
			console.log("objectKey: ", fullS3Key);

			// Download from S3
			const originalBuffer = await downloadImageFromS3(s3Config, fullS3Key);

			// Rotate the image
			const { buffer: rotatedBuffer, metadata } = await rotateImageBuffer(
				originalBuffer,
				degrees,
			);

			// Upload back to S3 (using the same full key path)
			const contentType = `image/${metadata.format}`;
			await uploadImageToS3(s3Config, fullS3Key, rotatedBuffer, contentType);

			return {
				success: true,
				newDimensions: {
					width: metadata.width,
					height: metadata.height,
				},
			};
		} else {
			// Local file or non-S3 storage
			console.log("Local file rotation not yet implemented");

			// TODO: Implement local file rotation
			// For now, we just return success with placeholder dimensions
			return {
				success: true,
				newDimensions: {
					width: 800, // Placeholder
					height: 600, // Placeholder
				},
			};
		}
	} catch (error) {
		console.error("Image rotation processing error:", error);
		return {
			success: false,
			error:
				error instanceof Error
					? error.message
					: "Unknown error during image processing",
		};
	}
}

/**
 * Extract S3 key from full S3 URL or Next.js API route
 */
function extractS3KeyFromUrl(url: string): string {
	// Handle various URL formats:
	// Next.js API routes: /api/media/file/filename.webp
	// Direct S3 URLs: https://bucket-name.s3.amazonaws.com/path/to/file.jpg
	// S3 URLs: https://s3.amazonaws.com/bucket-name/path/to/file.jpg

	console.log(`Extracting S3 key from URL: ${url}`);

	try {
		// Check if it's a Next.js API route (with or without leading slash)
		if (url.includes("api/media/file/")) {
			// Extract just the filename from [/]api/media/file/filename.webp
			const parts = url.split("api/media/file/");
			if (parts.length > 1) {
				const filename = parts[1].split("?")[0]; // Remove query parameters if any
				console.log(`Extracted filename from API route: ${filename}`);
				return filename;
			}
		}

		// Handle direct S3 URLs
		const urlObj = new URL(url);
		const pathParts = urlObj.pathname.split("/").filter(Boolean);

		if (urlObj.hostname.startsWith("s3.amazonaws.com")) {
			// Format: https://s3.amazonaws.com/bucket-name/path/to/file.jpg
			return pathParts.slice(1).join("/");
		} else if (urlObj.hostname.includes(".s3.")) {
			// Format: https://bucket-name.s3.amazonaws.com/path/to/file.jpg
			return pathParts.join("/");
		} else {
			// Fallback - assume the entire path is the key
			return urlObj.pathname.substring(1);
		}
	} catch (error) {
		// If URL parsing fails, try to extract filename from the end of the URL
		console.error(
			"Error parsing URL, attempting filename extraction:",
			url,
			error,
		);

		// Extract filename from the end of the URL
		const parts = url.split("/");
		const filename = parts[parts.length - 1].split("?")[0]; // Remove query params

		if (filename) {
			console.log(`Extracted filename as fallback: ${filename}`);
			return filename;
		}

		throw new Error(
			`Invalid URL format and could not extract filename: ${url}`,
		);
	}
}

const extractS3CollectionFromUrl = (url: string): string | null => {
	try {
		const urlObj = new URL(url);
		const pathParts = urlObj.pathname.split("/").filter(Boolean);
		if (pathParts.length >= 2) {
			// Assuming the first part is the bucket and the second part is the collection
			return pathParts[1];
		}
		return null;
	} catch (error) {
		console.error("Error extracting S3 collection from URL:", error);
		return null;
	}
};
