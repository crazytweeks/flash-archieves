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

export { extractObject };
