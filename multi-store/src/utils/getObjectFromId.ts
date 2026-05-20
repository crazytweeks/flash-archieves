import { type CollectionSlug, getPayload } from "payload";
import payloadConfig from "@/payload.config";

/**
 * Extracts only the object from a mixed input type, filtering out primitives, null, and undefined.
 * Useful when working with Payload CMS references that could be either IDs (numbers) or populated objects.
 *
 * @param input - Can be an object, number, null, or undefined
 * @returns The original object if input is an object, otherwise null
 */
const extractObject = <T extends object>(
	input: T | number | null | undefined | string,
): T | null => {
	if (input && typeof input === "object") return input as T;
	return null;
};

/**
 * Extracts an object of type `T` from the given input, which can be an object, string, number, null, or undefined.
 * If the input is already an object, it is returned directly. If the input is a string or number, it is treated as an ID,
 * and the corresponding object is fetched from the specified collection using Payload CMS.
 *
 * @template T - The type of object to extract.
 * @param input - The input value, which can be an object, an ID (string or number), null, or undefined.
 * @param collectionSlug - The slug of the collection to query when fetching by ID.
 * @returns A promise that resolves to the extracted object of type `T`, or `null` if not found or on error.
 *
 * @remarks
 * - If the input is an object, it is returned as-is.
 * - If the input is a string or number, it is used as an ID to fetch the object from the specified collection.
 * - If the input is null or undefined, or if the object cannot be found, the function returns `null`.
 * - Errors are caught and logged to the console.
 *
 * @example
 * ```typescript
 * const user = await getObjectFromId<User>(userId, 'users');
 * ```
 */
const getObjectFromId = async <T extends object>(
	input: T | number | null | undefined | string,
	collectionSlug: CollectionSlug,
): Promise<T | null> => {
	try {
		const collection = extractObject(input);
		if (collection) return collection as T;

		const payload = await getPayload({
			config: payloadConfig,
		});

		if (typeof input === "string" || typeof input === "number") {
			const collection = await payload.find({
				collection: collectionSlug,
				where: {
					id: {
						equals: input,
					},
				},
				depth: 0,
			});

			if (collection?.docs?.length) {
				return collection.docs[0] as T;
			}
		}

		return null;
	} catch (error) {
		console.error("Error in getObjectFromId: ", error);
		return null;
	}
};

export { getObjectFromId };
