import type { CollectionSlug } from "payload";
import type { LogoIcon, Media } from "@/payload-types";

export interface MediaCollection {
	slug: CollectionSlug;
	name: string;
	description?: string;
	docs: MediaFile[];
	totalDocs: number;
	page: number;
	hasNextPage: boolean;
	hasPrevPage: boolean;
}

export type MediaFile = Media | LogoIcon;

export interface MediaFilters {
	search: string;
	mimeType: string;
	collection: string;
}

export interface PaginationInfo {
	page: number;
	limit: number;
	totalPages: number;
	totalDocs: number;
	hasNextPage: boolean;
	hasPrevPage: boolean;
}

export interface S3Config {
	bucket: string;
	region: string;
	accessKeyId: string;
	secretAccessKey: string;
	endpoint?: string;
	forcePathStyle?: boolean;
}

export interface S3Object {
	key: string;
	lastModified: string;
	size: number;
	etag: string;
	storageClass: string;
}

export interface ImageEditOptions {
	rotation?: number;
	resize?: {
		width: number;
		height: number;
	};
	updateRelatedImages?: boolean;
}
