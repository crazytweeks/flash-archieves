/**
 * Simple object check.
 * @param item
 * @returns {boolean}
 */
export function isObject(item: unknown): item is Record<string, unknown> {
	return item !== null && typeof item === "object" && !Array.isArray(item);
}

/**
 * Deep merge two objects.
 * @param target
 * @param ...sources
 */
export default function deepMerge<T, R>(target: T, source: R): T {
	const output = { ...target };
	if (isObject(target) && isObject(source)) {
		Object.keys(source).forEach((key) => {
			if (isObject(source[key])) {
				if (!(key in target)) {
					Object.assign(output as Record<string, unknown>, {
						[key]: source[key],
					});
				} else {
					(output as Record<string, unknown>)[key] = deepMerge(
						(target as Record<string, unknown>)[key],
						source[key],
					);
				}
			} else {
				Object.assign(output as Record<string, unknown>, {
					[key]: source[key],
				});
			}
		});
	}

	return output;
}

/**
 * Type-safe deep merge two objects with proper TypeScript support.
 * @param target - The target object to merge into
 * @param source - The source object to merge from
 * @returns A new object with merged properties
 */
export function typedDeepMerge<
	T extends Record<string, unknown>,
	S extends Record<string, unknown>,
>(target: T, source: S): T & S {
	const output = { ...target } as T & S;

	if (isObject(target) && isObject(source)) {
		Object.keys(source).forEach((key) => {
			const sourceValue = source[key];
			const targetValue = target[key];

			if (isObject(sourceValue)) {
				if (key in target && isObject(targetValue)) {
					// Both are objects, recursively merge
					(output as Record<string, unknown>)[key] = typedDeepMerge(
						targetValue as Record<string, unknown>,
						sourceValue as Record<string, unknown>,
					);
				} else {
					// Source is object but target doesn't have this key or isn't an object
					(output as Record<string, unknown>)[key] = sourceValue;
				}
			} else {
				// Source value is primitive, directly assign
				(output as Record<string, unknown>)[key] = sourceValue;
			}
		});
	}

	return output;
}
