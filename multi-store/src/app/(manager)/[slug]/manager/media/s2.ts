import {
	CopyObjectCommand,
	DeleteObjectCommand,
	GetObjectCommand,
	ListObjectsV2Command,
	S3Client,
} from "@aws-sdk/client-s3";

interface StorageConfig {
	endpoint: string;
	region: string;
	accessKeyId: string;
	secretAccessKey: string;
	forcePathStyle: boolean;
	bucket: string;
}

const createS3Client = (config: StorageConfig) => {
	return new S3Client({
		region: config.region || "us-east-1",
		credentials: {
			accessKeyId: config.accessKeyId,
			secretAccessKey: config.secretAccessKey,
		},
		...(config.endpoint && {
			endpoint: config.endpoint,
			forcePathStyle: config.forcePathStyle,
		}),
	});
};

export const fetchS3Objects = async (
	config: StorageConfig,
	prefix = "",
): Promise<string[]> => {
	const s3Client = createS3Client(config);
	const objects: string[] = [];
	let continuationToken: string | undefined;

	try {
		do {
			const command = new ListObjectsV2Command({
				Bucket: config.bucket,
				Prefix: prefix || undefined,
				ContinuationToken: continuationToken,
				MaxKeys: 1000,
			});

			const response = await s3Client.send(command);

			if (response.Contents) {
				for (const object of response.Contents) {
					if (object.Key) {
						objects.push(object.Key);
					}
				}
			}

			continuationToken = response.IsTruncated
				? response.NextContinuationToken
				: undefined;
		} while (continuationToken);
	} catch (error) {
		console.error("Error fetching S3 objects:", error);
		throw error;
	}

	return objects;
};

export const replaceS3File = async (
	config: StorageConfig,
	oldKey: string,
	newKey: string,
): Promise<void> => {
	const s3Client = createS3Client(config);

	try {
		// Copy the object to the new key
		await s3Client.send(
			new CopyObjectCommand({
				Bucket: config.bucket,
				CopySource: `${config.bucket}/${oldKey}`,
				Key: newKey,
			}),
		);

		// Delete the old object
		await s3Client.send(
			new DeleteObjectCommand({
				Bucket: config.bucket,
				Key: oldKey,
			}),
		);
	} catch (error) {
		console.error("Error replacing S3 file:", error);
		throw error;
	}
};

const deleteS3File = async (
	config: StorageConfig,
	key: string,
): Promise<void> => {
	const s3Client = createS3Client(config);

	try {
		await s3Client.send(
			new DeleteObjectCommand({
				Bucket: config.bucket,
				Key: key,
			}),
		);
	} catch (error) {
		console.error("Error deleting S3 file:", error);
		throw error;
	}
};

const downloadS3File = async (
	config: StorageConfig,
	key: string,
): Promise<Blob> => {
	const s3Client = createS3Client(config);

	try {
		const command = new GetObjectCommand({
			Bucket: config.bucket,
			Key: key,
		});

		const response = await s3Client.send(command);

		if (response.Body) {
			// Convert stream to Blob
			const reader = response.Body.transformToWebStream().getReader();
			const chunks: Uint8Array[] = [];
			let done: boolean | undefined = false;

			while (!done) {
				const { value, done: doneReading } = await reader.read();
				if (value) {
					// Push Uint8Array chunk directly for Blob compatibility
					chunks.push(value);
				}
				done = doneReading;
			}
			// @ts-expect-error FIXME: NEVER TESTED, BUT NEED TO FIX THE TYPES ALSO
			return new Blob(chunks);
		} else {
			throw new Error("No response body");
		}
	} catch (error) {
		console.error("Error downloading S3 file:", error);
		throw error;
	}
};

export const S3Utils = {
	fetchS3Objects,
	replaceS3File,
	createS3Client,
	downloadS3File,
	deleteS3File,
};

// Example usage:
// const config: StorageConfig = {
//     endpoint: "https://s3.amazonaws.com",
//     region: "us-east-1",
//     accessKeyId: "your-access-key-id",
//     secretAccessKey: "your-secret-access-key",
//     forcePathStyle: false,
//     bucket: "your-bucket-name",
// };
// fetchS3Objects(config, 'optional/prefix/').then(objects => console.log(objects));
