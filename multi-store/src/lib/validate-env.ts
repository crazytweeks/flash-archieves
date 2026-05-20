import z from "zod";

enum AppEnv {
	Development = "development",
	Staging = "staging",
	Production = "production",
}

const defaultSecret = "default-secret-key-1234567890abcdef1234567890abcdef"; // Placeholder for default secret

// Define the schema for the environment variables
const envSchema = z.object({
	APP_ENV: z
		.enum([AppEnv.Development, AppEnv.Staging, AppEnv.Production], {
			// error:
			// 	"Invalid APP_ENV value. Must be one of 'development', 'staging', or 'production'.",
		})
		.default(AppEnv.Development),

	DATABASE_URI: z.string().describe("The URL for the Postgres database"),

	PAYLOAD_SECRET: z
		.string()
		.min(12)
		.max(64)
		.describe("The secret key for Payload CMS")
		.default(defaultSecret),
	CRON_SECRET: z
		.string()
		.min(12)
		.max(64)
		.describe("The secret key for cron jobs")
		.default(defaultSecret),
	PREVIEW_SECRET: z
		.string()
		.min(12)
		.max(64)
		.describe("The secret key for preview mode")
		.default(defaultSecret),

	RAZORPAY_KEY: z
		.string()
		.describe("The public key for Razorpay payment gateway")
		.optional(),
	RAZORPAY_SECRET: z
		.string()
		.describe("The secret key for Razorpay payment gateway")
		.optional(),
	RAZORPAY_WEBHOOK_SECRET: z
		.string()
		.describe("The webhook secret for Razorpay payment gateway")
		.optional(),

	API_KEY_PEXELS: z
		.string()
		.describe("The API key for Pexels image service")
		.optional(),
	API_KEY_PIXABAY: z
		.string()
		.describe("The API key for Pixabay image service")
		.optional(),

	BLOB_READ_WRITE_TOKEN: z
		.string()
		.describe("The read/write token for Vercel Blob storage")
		.optional(),
	UPLOADTHING_TOKEN: z
		.string()
		.describe("The token for UploadThing storage service")
		.optional(),
	S3_REGION: z
		.string()
		.describe("The region for the S3 bucket")
		.default("local"),
	S3_BUCKET: z.string().describe("The name of the S3 bucket").default("flash"),
	S3_ENDPOINT: z
		.string()
		.describe("The endpoint for the S3 bucket")
		.default("localhost"),
	S3_ACCESS_KEY: z
		.string()
		.optional()
		.describe("The access key for the S3 bucket"),
	S3_SECRET_KEY: z
		.string()
		.optional()
		.describe("The secret key for the S3 bucket"),
	S3_FORCE_PATH_STYLE: z
		.string()
		.transform((val) => val === "true")
		.describe("Whether to force path style URLs for the S3 bucket")
		.default("true"),
});

// Function to validate the environment variables
export const validateEnv = () => envSchema.safeParse(process.env);
