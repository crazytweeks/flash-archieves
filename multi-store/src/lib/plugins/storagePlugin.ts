import type { GenerateFileURL } from "@payloadcms/plugin-cloud-storage/types";
import { type S3StorageOptions, s3Storage } from "@payloadcms/storage-s3";

// import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";

// import { uploadthingStorage } from "@payloadcms/storage-uploadthing";

const VERCEL = process.env.VERCEL === "1" || process.env.VERCEL === "true";
const VERCEL_BLOB_READ_WRITE_TOKEN = process.env.BLOB_READ_WRITE_TOKEN;

const {
	S3_REGION,
	S3_BUCKET,
	S3_ENDPOINT,
	S3_ACCESS_KEY,
	S3_SECRET_KEY,
	S3_FORCE_PATH_STYLE,
} = process.env;

// {
// 	S3_REGION: "local",
// 	S3_BUCKET: "mss",
// 	S3_ENDPOINT: "localhost",
// 	S3_ACCESS_KEY: "",
// 	S3_SECRET_KEY: "",
// 	S3_FORCE_PATH_STYLE: true,
// }

const localBeginsWith = ["localhost", "127.0.0.1", "0.0.0.0", "::1"];

const genFileURL: GenerateFileURL = ({ filename, prefix }) => {
	const baseUrl = S3_ENDPOINT?.startsWith("http")
		? S3_ENDPOINT
		: `https://${S3_ENDPOINT}`;
	const fullPath = [baseUrl, S3_BUCKET, prefix, filename]
		.filter(Boolean)
		.join("/");

	return fullPath;
};

// const provider =
// 	VERCEL && VERCEL_BLOB_READ_WRITE_TOKEN
// 		? "vercel-blob"
// 		: S3_ENDPOINT && S3_ACCESS_KEY && S3_SECRET_KEY
// 			? "s3"
// 			: "local";

const collections = {
	media: {
		generateFileURL: genFileURL,
		disableLocalStorage: true,
		disablePayloadAccessControl: true,
		prefix: "media",
	},
	"pagespeed-reports": {
		// disablePayloadAccessControl: true,
		prefix: "pagespeed-reports",
		disableLocalStorage: true,
	},
	logo_icons: {
		prefix: "logos",
		disablePayloadAccessControl: true,
		disableLocalStorage: true,
		generateFileURL: genFileURL,
	},
} satisfies S3StorageOptions["collections"];

// const vercel = vercelBlobStorage({
// 	enabled: provider === "vercel-blob", // Optional, defaults to true
// 	// Specify which collections should use Vercel Blob
// 	collections,
// 	// Token provided by Vercel once Blob storage is added to your Vercel project
// 	token: VERCEL_BLOB_READ_WRITE_TOKEN,
// 	access: "public", // Optional, defaults to public
// 	// clientUploads: true, // Optional, defaults to false
// 	cacheControlMaxAge: 60 * 60 * 24 * 30, // Optional, now set to 30 days
// });

const s3 = s3Storage({
	acl: "public-read", // Optional, defaults to private
	collections,
	bucket: S3_BUCKET ?? "mss",
	// signedDownloads: true, // Optional, defaults to false
	// acl: "public-read", // Optional, defaults to private
	enabled: Boolean(S3_ACCESS_KEY && S3_SECRET_KEY && S3_REGION && S3_ENDPOINT),
	disableLocalStorage: true,
	config: {
		forcePathStyle:
			typeof S3_FORCE_PATH_STYLE === "boolean" ? S3_FORCE_PATH_STYLE : false,
		endpoint: localBeginsWith.some((local) => S3_ENDPOINT?.includes(local))
			? S3_ENDPOINT
			: undefined,
		// logger: console,
		credentials: {
			accessKeyId: S3_ACCESS_KEY ?? "",
			secretAccessKey: S3_SECRET_KEY ?? "",
		},

		region: S3_REGION,
	},
});

// const uploadThing = uploadthingStorage({
// 	collections,
// 	enabled: provider === "upload-thing",
// 	options: {
// 		token: UPLOADTHING_TOKEN ?? "",
// 		acl: "public-read",
// 	},
// });

export { s3 };
