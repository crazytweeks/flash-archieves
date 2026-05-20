import type { CollectionConfig, GetAdminThumbnail } from "payload";
import type { Media } from "@/payload-types";

// const S3_ENDPOINT =
// 	process.env.S3_ENDPOINT || process.env.NEXT_PUBLIC_S3_ENDPOINT || "";
// const S3_BUCKET =
// 	process.env.S3_BUCKET || process.env.NEXT_PUBLIC_S3_BUCKET || "mss";

// const genFileURL: GetAdminThumbnail = ({ doc }: { doc: Media }) => {
// 	const { filename, prefix, sizes } = doc;
// 	const baseUrl = S3_ENDPOINT?.startsWith("http")
// 		? S3_ENDPOINT
// 		: `https://${S3_ENDPOINT}`;
// 	const file = sizes?.thumbnail?.filename || filename;
// 	const fullPath = [baseUrl, S3_BUCKET, prefix, file].filter(Boolean).join("/");

// 	return fullPath;
// };

export const MediaCollection: CollectionConfig = {
	slug: "media",
	dbName: "media",
	folders: true,
	labels: {
		singular: "Media",
		plural: "Media",
	},
	custom: {
		listOrder: 20,
	},
	admin: {
		description: "Manage your media files here.",
		group: "Media",
	},
	access: {
		read: () => true,
	},
	trash: true,
	fields: [
		{
			name: "alt",
			type: "text",
			required: false,
		},
		{
			name: "caption",
			type: "textarea",
		},
	],
	upload: {
		// adminThumbnail: genFileURL,
		focalPoint: true,
		displayPreview: true,
		mimeTypes: [
			// images
			"image/jpeg",
			"image/png",
			"image/webp",
			"image/gif",
			"image/avif",

			// svg
			"image/svg+xml",
			"image/vnd.adobe.photoshop",
			"image/vnd.microsoft.icon",

			// videos
			"video/mp4",
			"video/webm",
			"video/ogg",
			"video/avi",
			"video/mkv",

			// audio
			"audio/mpeg",
			"audio/wav",
			"audio/ogg",

			// documents
			"application/pdf",
			"application/msword",
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
			"application/vnd.ms-excel",
			"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			"application/vnd.ms-powerpoint",
			"application/vnd.openxmlformats-officedocument.presentationml.presentation",

			// other
			"application/zip",
			"application/x-rar-compressed",
			"application/x-7z-compressed",
			"application/x-tar",
		],

		formatOptions: {
			format: "webp",
			options: {
				quality: 80,
			},
		},
		imageSizes: [
			{
				name: "thumbnail",
				width: 300,
				formatOptions: {
					format: "webp",
					options: {
						quality: 50,
					},
				},
			},
			{
				name: "square",
				width: 500,
				height: 500,
				formatOptions: {
					format: "webp",
					options: {
						quality: 70,
					},
				},
			},
			{
				name: "large",
				withoutEnlargement: true,
				width: 1200,
				formatOptions: {
					format: "webp",
					options: {
						quality: 80,
					},
				},
			},
		],
	},
};
