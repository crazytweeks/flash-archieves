"use server";

import {
	CopyObjectCommand,
	DeleteObjectCommand,
	GetObjectCommand,
	ListObjectsV2Command,
	S3Client,
} from "@aws-sdk/client-s3";
import configPromise from "@payload-config";
import { revalidateTag } from "next/cache";
import { getPayload, type Where } from "payload";
import type { LogoIcon, Media } from "@/payload-types";
import { processImageRotation } from "./imageUtils";
import type {
	MediaCollection,
	MediaFile,
	MediaFilters,
	S3Config,
	S3Object,
} from "./types";

const getS3Config = (): S3Config => {
	const bucket = process.env.S3_BUCKET || "";
	const region = process.env.S3_REGION || "us-east-1";
	const accessKeyId = process.env.S3_ACCESS_KEY || "";
	const secretAccessKey = process.env.S3_SECRET_KEY || "";
	const endpoint = process.env.S3_ENDPOINT || undefined;
	const forcePathStyle = process.env.S3_FORCE_PATH_STYLE === "true";

	return {
		bucket,
		region,
		accessKeyId,
		secretAccessKey,
		endpoint,
		forcePathStyle,
	};
};

export async function downloadMediaFromS3(
	s3Config: S3Config,
	objectKeys: string[],
): Promise<Uint8Array[]> {
	const s3Client = new S3Client({
		region: s3Config.region || "us-east-1",
		credentials: {
			accessKeyId: s3Config.accessKeyId,
			secretAccessKey: s3Config.secretAccessKey,
		},
		...(s3Config.endpoint && {
			endpoint: s3Config.endpoint,
			forcePathStyle: s3Config.forcePathStyle,
		}),
	});

	const fileBuffers: Uint8Array[] = [];
	for (const objectKey of objectKeys) {
		console.log("objectKey: ", objectKey);
		try {
			const getCommand = new GetObjectCommand({
				Bucket: s3Config.bucket,
				Key: objectKey,
			});

			const response = await s3Client.send(getCommand);

			if (response.Body) {
				// Convert stream to buffer
				const chunks: Uint8Array[] = [];
				const reader = response.Body.transformToWebStream().getReader();

				while (true) {
					const { done, value } = await reader.read();
					if (done) break;
					chunks.push(value);
				}

				const fileBuffer = new Uint8Array(
					chunks.reduce((acc, chunk) => {
						const newAcc = new Uint8Array(acc.length + chunk.length);
						newAcc.set(acc);
						newAcc.set(chunk, acc.length);
						return newAcc;
					}, new Uint8Array()),
				);

				fileBuffers.push(fileBuffer);
			}
		} catch (error) {
			console.error(`Error downloading ${objectKey}:`, error);
		}
	}

	return fileBuffers;
}

export async function listS3Objects(
	s3ConfigOrUseServer: S3Config | "use-server-config",
	prefix?: string,
	maxKeys?: number,
): Promise<{
	objects: S3Object[];
	isTruncated: boolean;
	nextContinuationToken?: string;
	error?: string;
}> {
	try {
		// Use server-side config if requested, otherwise use provided config
		const s3Config =
			s3ConfigOrUseServer === "use-server-config"
				? getS3Config()
				: s3ConfigOrUseServer;
		const s3Client = new S3Client({
			region: s3Config.region || "us-east-1",
			credentials: {
				accessKeyId: s3Config.accessKeyId,
				secretAccessKey: s3Config.secretAccessKey,
			},
			...(s3Config.endpoint && {
				endpoint: s3Config.endpoint,
				forcePathStyle: s3Config.forcePathStyle,
			}),
		});

		const listCommand = new ListObjectsV2Command({
			Bucket: s3Config.bucket,
			...(prefix && { Prefix: prefix }),
			MaxKeys: maxKeys || 100,
		});

		const response = await s3Client.send(listCommand);

		const objects: S3Object[] =
			response.Contents?.map((obj) => ({
				key: obj.Key || "",
				lastModified: obj.LastModified?.toISOString() || "",
				size: obj.Size || 0,
				etag: obj.ETag || "",
				storageClass: obj.StorageClass || "STANDARD",
			})) || [];

		console.log(
			`Found ${objects.length} objects in S3 bucket ${s3Config.bucket}`,
		);
		if (prefix) console.log(`Filtered by prefix: ${prefix}`);

		return {
			objects,
			isTruncated: response.IsTruncated || false,
			nextContinuationToken: response.NextContinuationToken,
		};
	} catch (error) {
		console.error("Error listing S3 objects:", error);
		return {
			objects: [],
			isTruncated: false,
			error:
				error instanceof Error
					? error.message
					: "Unknown error occurred while listing S3 objects",
		};
	}
}

export async function getMediaCollections(
	page: number = 1,
	filters: MediaFilters = { search: "", mimeType: "all", collection: "all" },
): Promise<MediaCollection[]> {
	const payload = await getPayload({ config: configPromise });

	const limit = 12;

	// Build where clause based on filters
	const buildWhere = (mimeTypeFilter?: string, searchFilter?: string) => {
		const conditions: Where[] = [];

		if (mimeTypeFilter && mimeTypeFilter !== "all") {
			conditions.push({
				mimeType: {
					like: `${mimeTypeFilter}/`,
				},
			});
		}

		if (searchFilter) {
			conditions.push({
				or: [
					{ filename: { contains: searchFilter } },
					{ alt: { contains: searchFilter } },
					{ description: { contains: searchFilter } },
				],
			});
		}

		return conditions.length > 0 ? { and: conditions } : undefined;
	};

	const where = buildWhere(filters.mimeType, filters.search);

	try {
		const collections: MediaCollection[] = [];

		// Fetch from media collection if not filtered to logo_icons only
		if (filters.collection === "all" || filters.collection === "media") {
			const mediaResult = await payload.find({
				collection: "media",
				where,
				limit,
				page,
				sort: "-createdAt",
			});

			collections.push({
				slug: "media",
				name: "Media Files",
				docs: mediaResult.docs as MediaFile[],
				totalDocs: mediaResult.totalDocs,
				hasNextPage: mediaResult.hasNextPage,
				hasPrevPage: mediaResult.hasPrevPage,
				page: mediaResult.page || 1,
			});
		}

		// Fetch from logo_icons collection if not filtered to media only
		if (filters.collection === "all" || filters.collection === "logo_icons") {
			const logoResult = await payload.find({
				collection: "logo_icons",
				where,
				limit,
				page,
				sort: "-createdAt",
			});

			collections.push({
				slug: "logo_icons",
				name: "Logo Icons",
				docs: logoResult.docs as MediaFile[],
				totalDocs: logoResult.totalDocs,
				hasNextPage: logoResult.hasNextPage,
				hasPrevPage: logoResult.hasPrevPage,
				page: logoResult.page || 1,
			});
		}

		return collections;
	} catch (error) {
		console.error("Error fetching media collections:", error);
		return [];
	}
}

export async function updateMediaFile(
	id: string,
	collection: "media" | "logo_icons",
	data: {
		filename?: string;
		alt?: string;
		description?: string;
		width?: number;
		height?: number;
	},
): Promise<boolean> {
	try {
		const payload = await getPayload({ config: configPromise });

		const collectionName =
			collection === "logo_icons" ? "logo_icons" : collection;

		await payload.update({
			collection: collectionName,
			id,
			data,
		});

		// Revalidate cache
		revalidateTag(`media_${collection}`);
		revalidateTag(`media_file_${id}`);

		return true;
	} catch (error) {
		console.error(`Error updating ${collection} file:`, error);
		return false;
	}
}

export async function deleteMediaFiles(
	ids: string[],
	collection: "media" | "logo_icons",
): Promise<boolean> {
	try {
		const payload = await getPayload({ config: configPromise });

		const collectionName =
			collection === "logo_icons" ? "logo_icons" : collection;

		// Delete each file
		for (const id of ids) {
			await payload.delete({
				collection: collectionName,
				id,
			});
		}

		// Revalidate cache
		revalidateTag(`media_${collection}`);
		for (const id of ids) {
			revalidateTag(`media_file_${id}`);
		}

		return true;
	} catch (error) {
		console.error(`Error deleting ${collection} files:`, error);
		return false;
	}
}

export async function rotateImage(
	id: string,
	collection: "media" | "logo_icons",
	degrees: 90 | 180 | 270 = 90,
): Promise<{
	success: boolean;
	newWidth?: number;
	newHeight?: number;
	cacheBust?: number;
	error?: string;
}> {
	try {
		const payload = await getPayload({ config: configPromise });

		const collectionName =
			collection === "logo_icons" ? "logo_icons" : collection;

		// Get the current file
		const file = (await payload.findByID({
			collection: collectionName,
			id,
		})) as Media | LogoIcon;

		if (!file || !file.mimeType?.startsWith("image/")) {
			return { success: false, error: "File not found or not an image" };
		}

		// Process the image rotation
		const imageUrl = file.url || "";

		const rotationResult = await processImageRotation(
			imageUrl,
			degrees,
			getS3Config(),
		);

		if (!rotationResult.success) {
			return {
				success: false,
				error: rotationResult.error || "Image rotation failed",
			};
		}

		// Calculate new dimensions
		let newWidth = file.width;
		let newHeight = file.height;

		if (rotationResult.newDimensions) {
			newWidth = rotationResult.newDimensions.width;
			newHeight = rotationResult.newDimensions.height;
		} else if (degrees === 90 || degrees === 270) {
			// For 90 and 270 degree rotations, swap width and height
			newWidth = file.height;
			newHeight = file.width;
		}

		// Update the file dimensions and force cache invalidation
		await payload.update({
			collection: collectionName,
			id,
			data: {
				width: newWidth,
				height: newHeight,
				// Force updatedAt to current time to bust cache
				updatedAt: new Date().toISOString(),
			},
		});

		// Revalidate cache aggressively
		revalidateTag(`media_${collection}`);
		revalidateTag(`media_file_${id}`);
		// Also revalidate the specific file path
		revalidateTag(`media_url_${file.url}`);

		return {
			success: true,
			newWidth: newWidth || undefined,
			newHeight: newHeight || undefined,
			// Add cache busting timestamp
			cacheBust: Date.now(),
		};
	} catch (error) {
		console.error(`Error rotating image:`, error);
		return {
			success: false,
			error: error instanceof Error ? error.message : "Unknown error",
		};
	}
}

export async function getMediaFile(
	id: string,
	collection: "media" | "logo_icons",
): Promise<MediaFile | null> {
	try {
		const payload = await getPayload({ config: configPromise });

		const collectionName =
			collection === "logo_icons" ? "logo_icons" : collection;

		const file = await payload.findByID({
			collection: collectionName,
			id,
		});

		return file as MediaFile;
	} catch (error) {
		console.error(`Error fetching ${collection} file:`, error);
		return null;
	}
}
