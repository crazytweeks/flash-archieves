/**
 * Schema Builder Utility
 *
 * Converts Payload CMS field definitions to Zod validation schemas.
 * Handles all major Payload field types and nested structures.
 */

import type { CollectionConfig, Field } from "payload";
import { type ZodTypeAny, z } from "zod";
import type {
	FieldZodMapping,
	SchemaBuilderOptions,
	SchemaGenerationContext,
} from "../types";

/**
 * Default schema builder options
 */
const defaultOptions: SchemaBuilderOptions = {
	includeRelationships: true,
	includeArrays: true,
	includeGroups: true,
	includeBlocks: false, // Blocks are complex, disable by default
	maxDepth: 3,
};

/**
 * Build Zod schema from Payload collection config
 *
 * @param collectionConfig - Payload collection configuration
 * @param operation - Tool operation type (affects which fields are included)
 * @param excludeFields - Fields to exclude from schema generation
 * @param options - Schema builder options
 * @returns Zod object schema
 */
export const buildZodSchema = (
	collectionConfig: CollectionConfig,
	operation: "find" | "get" | "create" | "update" | "delete",
	excludeFields?: string[],
	options?: Partial<SchemaBuilderOptions>,
): Record<string, ZodTypeAny> => {
	const opts = { ...defaultOptions, ...options };

	// Filter out excluded fields
	const filteredFields = excludeFields
		? collectionConfig.fields.filter(
				(field) => !excludeFields.includes("name" in field ? field.name : ""),
			)
		: collectionConfig.fields;

	const context: SchemaGenerationContext = {
		collectionSlug: collectionConfig.slug,
		operation,
		fields: filteredFields,
		depth: 0,
		options: opts,
	};

	// Different operations need different schemas
	switch (operation) {
		case "find":
			return buildFindSchema(context);
		case "get":
			return buildGetSchema(context);
		case "create":
			return buildCreateSchema(context);
		case "update":
			return buildUpdateSchema(context);
		case "delete":
			return buildDeleteSchema(context);
		default:
			throw new Error(`Unknown operation: ${operation}`);
	}
};

/**
 * Build schema for find operation
 * Includes: where, limit, page, sort, depth
 */
const buildFindSchema = (
	_context: SchemaGenerationContext,
): Record<string, ZodTypeAny> => {
	return {
		where: z.record(z.unknown()).optional().describe("Query conditions"),
		limit: z
			.number()
			.min(1)
			.max(100)
			.optional()
			.describe("Number of results (max 100)"),
		page: z.number().min(1).optional().describe("Page number"),
		sort: z
			.string()
			.optional()
			.describe("Sort field (prefix with - for descending)"),
		depth: z
			.number()
			.min(0)
			.max(3)
			.optional()
			.describe("Depth for populating relationships"),
	};
};

/**
 * Build schema for get operation
 * Includes: id, depth
 */
const buildGetSchema = (
	context: SchemaGenerationContext,
): Record<string, ZodTypeAny> => {
	return {
		id: z
			.string()
			.min(1)
			.describe(`ID of ${context.collectionSlug} to retrieve`),
		depth: z
			.number()
			.min(0)
			.max(3)
			.optional()
			.describe("Depth for populating relationships"),
	};
};

/**
 * Build schema for create operation
 * Includes all required and optional fields from collection
 */
const buildCreateSchema = (
	context: SchemaGenerationContext,
): Record<string, ZodTypeAny> => {
	const schema: Record<string, ZodTypeAny> = {};

	for (const field of context.fields) {
		const zodField = fieldToZod(field, context, true);
		if (zodField) {
			schema["name" in field ? field.name : "unknown"] = zodField.zodType;
		}
	}

	return schema;
};

/**
 * Build schema for update operation
 * All fields are optional (partial update)
 */
const buildUpdateSchema = (
	context: SchemaGenerationContext,
): Record<string, ZodTypeAny> => {
	const schema: Record<string, ZodTypeAny> = {
		id: z.string().min(1).describe(`ID of ${context.collectionSlug} to update`),
	};

	// All data fields are optional for updates
	for (const field of context.fields) {
		const zodField = fieldToZod(field, context, false);
		if (zodField) {
			schema["name" in field ? field.name : "unknown"] =
				zodField.zodType.optional();
		}
	}

	return schema;
};

/**
 * Build schema for delete operation
 * Only needs ID
 */
const buildDeleteSchema = (
	context: SchemaGenerationContext,
): Record<string, ZodTypeAny> => {
	return {
		id: z.string().min(1).describe(`ID of ${context.collectionSlug} to delete`),
	};
};

/**
 * Convert single Payload field to Zod type
 *
 * @param field - Payload field configuration
 * @param context - Schema generation context
 * @param respectRequired - Whether to make field required if field.required is true
 * @returns Zod field mapping or null if field should be skipped
 */
export const fieldToZod = (
	field: Field,
	context: SchemaGenerationContext,
	respectRequired: boolean = true,
): FieldZodMapping | null => {
	// Skip certain field types
	if (
		field.type === "ui" ||
		field.type === "collapsible" ||
		field.type === "row" ||
		field.type === "tabs"
	) {
		return null;
	}

	// Check depth limit for recursive fields
	if (context.depth >= (context?.options?.maxDepth ?? 0)) {
		return null;
	}

	let zodType: ZodTypeAny;
	const isRequired = "required" in field && field.required && respectRequired;
	const description =
		("label" in field && field.label) || "name" in field
			? "name" in field
				? field.name
				: "unknown"
			: "unknown";

	// Map field types to Zod schemas
	switch (field.type) {
		case "text":
		case "textarea":
		case "code":
		case "email":
			zodType = z.string().describe(description);
			// Apply constraints
			if ("minLength" in field && field.minLength)
				zodType = (zodType as any).min(field.minLength);
			if ("maxLength" in field && field.maxLength)
				zodType = (zodType as any).max(field.maxLength);
			break;

		case "number":
			zodType = z.number().describe(description);
			if ("min" in field && field.min !== undefined)
				zodType = (zodType as any).min(field.min);
			if ("max" in field && field.max !== undefined)
				zodType = (zodType as any).max(field.max);
			break;

		case "checkbox":
			zodType = z.boolean().describe(description);
			break;

		case "date":
			zodType = z.string().describe(`${description} (ISO date string)`);
			break;

		case "select":
			if ("hasMany" in field && field.hasMany) {
				// Multi-select
				const options = field.options.map((opt) =>
					typeof opt === "string" ? opt : opt.value,
				);
				zodType = z
					.array(z.enum(options as [string, ...string[]]))
					.describe(description);
			} else {
				// Single select
				const options = field.options.map((opt) =>
					typeof opt === "string" ? opt : opt.value,
				);
				zodType = z
					.enum(options as [string, ...string[]])
					.describe(description);
			}
			break;

		case "relationship":
			if (!context.options.includeRelationships) return null;

			if ("hasMany" in field && field.hasMany) {
				// Many relationship
				zodType = z
					.array(z.string())
					.describe(`Array of ${field.relationTo} IDs`);
			} else {
				// Single relationship
				const relationTo = Array.isArray(field.relationTo)
					? field.relationTo.join(" or ")
					: field.relationTo;
				zodType = z.string().describe(`ID of related ${relationTo}`);
			}
			break;

		case "upload":
			zodType = z
				.string()
				.describe(`Media ID (${field.relationTo} collection)`);
			break;

		case "array":
			if (!context.options.includeArrays) return null;
			// For now, treat arrays as generic array of objects
			// TODO: Implement proper nested schema generation
			zodType = z
				.array(z.record(z.unknown()))
				.describe(`Array of ${description}`);
			break;

		case "group":
			if (!context.options.includeGroups) return null;
			// For now, treat groups as generic objects
			// TODO: Implement proper nested schema generation
			zodType = z.record(z.unknown()).describe(description);
			break;

		case "json":
			zodType = z.record(z.unknown()).describe(`${description} (JSON object)`);
			break;

		case "richText":
			// Rich text is typically stored as JSON or HTML string
			zodType = z.unknown().describe(`${description} (rich text content)`);
			break;

		case "blocks":
			if (!context.options.includeBlocks) return null;
			// Blocks are complex, treat as generic array
			zodType = z
				.array(z.record(z.unknown()))
				.describe(`${description} (blocks)`);
			break;

		case "point":
			zodType = z
				.array(z.number())
				.length(2)
				.describe(`${description} [longitude, latitude]`);
			break;

		default:
			// Unknown field type, skip it (silently - only log in debug mode)
			// console.warn(
			// 	`[MCP Schema Builder] Unknown field type: ${field.type} for field: ${"name" in field ? field.name : "unknown"}`,
			// );
			return null;
	}

	// Make optional if not required
	if (!isRequired) {
		zodType = zodType.optional();
	}

	return {
		field,
		zodType,
		isRequired: Boolean(isRequired),
		isArray: field.type === "array",
		description,
	};
};

/**
 * Generate field descriptions for AI consumption
 *
 * @param field - Payload field
 * @returns Human-readable description
 */
export const generateFieldDescription = (field: Field): string => {
	const label =
		("label" in field && field.label) || "name" in field
			? "name" in field
				? field.name
				: "unknown"
			: "unknown";
	const required =
		"required" in field && field.required ? "(required)" : "(optional)";

	let typeInfo = "";
	switch (field.type) {
		case "relationship": {
			const relationTo = Array.isArray(field.relationTo)
				? field.relationTo.join(" or ")
				: field.relationTo;
			typeInfo = `Related ${relationTo} ID`;
			break;
		}
		case "select": {
			const hasMany = "hasMany" in field && field.hasMany;
			typeInfo = hasMany ? "Multiple selection" : "Single selection";
			break;
		}
		case "array":
			typeInfo = "Array of items";
			break;
		default:
			typeInfo = field.type;
	}

	return `${label} ${required} - ${typeInfo}`;
};
