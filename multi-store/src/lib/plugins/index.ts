import { imageSearchPlugin } from "@payload-bites/image-search";
import { payloadCloudPlugin } from "@payloadcms/payload-cloud";
import type { Field, Plugin } from "payload";
import { pageSpeedPlugin } from "payload-plugin-pagespeed";
import { AiCmsPlugin } from "./aiEditor";
import { betterAuthCMSPlugin } from "./betterAuthPlugin";
import { blurDataUrlsCMSPlugin } from "./blurDataUrlsPlugin";
// import { emailTemplateCMSPlugin } from "./emailTemplate";
import { formBuilderCMSPlugin } from "./formBuilderPlugin";
import { advancedAIChatTool } from "./mcpPlugin/customTools";
import { mcpPlugin } from "./mcpPlugin/index"; // New auto-generating MCP plugin (directory)
import { multiTenantCMSPlugin } from "./multiTenantPlugin";
import nestedDocsCMSPlugin from "./nestedDocsPlugin";
import { tenantPaymentsPlugin } from "./razorpay";
import { redirectsCMSPlugin } from "./redirectionPlugin";
import { searchCMSPlugin } from "./searchPlugin";
import { seoCMSPlugin } from "./seoPlugin";
import { s3 } from "./storagePlugin";

const betterAuthReplaceFieldPlugin: Plugin = (config) => {
	const authCollections =
		config?.collections?.filter((col) => col.admin?.group === "Auth") || [];
	const otherCollections =
		config?.collections?.filter((col) => col.admin?.group !== "Auth") || [];

	// const logFile = path.join(process.cwd(), "fsync.json");
	// fs.writeFileSync(logFile, JSON.stringify(authCollections, null, 2));

	const allDateFields: any = [];
	const auth = authCollections.map((collection) => {
		const dateFields = collection.fields
			.filter((field) => ["date"].includes(field.type))
			.map((field) => {
				// const fileName = `debug-${collection.slug}.json`;
				// fs.writeFileSync(path.join(process.cwd(), fileName), JSON.stringify(field, null, 2))

				const f: Field = {
					name: "name" in field ? field.name : "date",
					type: "date",
					access: "access" in field ? field.access : undefined,
					required: "required" in field ? field.required : false,
					label: "label" in field ? field.label : undefined,
					admin: "admin" in field ? (field.admin as any) : undefined,
					hooks: "hooks" in field ? field.hooks : undefined,
					localized: "localized" in field ? field.localized : undefined,
					custom: "custom" in field ? field.custom : undefined,
					index: "index" in field ? field.index : undefined,
					saveToJWT: "saveToJWT" in field ? field.saveToJWT : undefined,
					defaultValue:
						"defaultValue" in field ? field.defaultValue : undefined,
					virtual: "virtual" in field ? field.virtual : undefined,
					unique: "unique" in field ? field.unique : undefined,
					timezone: "timezone" in field ? field.timezone : undefined,
				};

				return f;
			});
		const otherFields = collection.fields.filter(
			(field) => !["date"].includes(field.type),
		);

		allDateFields.push({
			collection: collection.slug,
			fields: dateFields,
		});

		collection.fields = [...otherFields, ...dateFields];
		return collection;
	});

	config.collections = [...auth, ...otherCollections];
	return config;
};

export const plugins: Plugin[] = [
	pageSpeedPlugin({
		disabled: !process.env.PAGESPEED_API_KEY,
		apiKey: process.env.PAGESPEED_API_KEY ?? "", // Required
		// debug: true, TODO: REMOVE DEBUG
	}),
	payloadCloudPlugin(),
	imageSearchPlugin(),
	s3,
	// vercel,
	redirectsCMSPlugin(),
	nestedDocsCMSPlugin(),
	seoCMSPlugin(),
	formBuilderCMSPlugin(),
	searchCMSPlugin(),
	blurDataUrlsCMSPlugin(),

	betterAuthCMSPlugin(),
	betterAuthReplaceFieldPlugin,
	// emailTemplateCMSPlugin(),
	AiCmsPlugin(),

	// Tenant-aware payment processing
	tenantPaymentsPlugin(),

	// MCP (Model Context Protocol) - Auto-generates CRUD tools for collections
	// NOTE: 'items' and 'orders' collections excluded because manual tools in route.ts provide custom business logic
	mcpPlugin({
		collections: [
			// Tenant-aware collections: tenant will be auto-resolved from request headers
			{ slug: "products", isTenantAware: true },
			{ slug: "pages", isTenantAware: true },
			{ slug: "posts", isTenantAware: true },
			
			// Items collection with AI instructions
			{
				slug: "items",
				isTenantAware: true,
				aiInstructions: {
					general: "Items are inventory products in the system. Tenant is automatically assigned - DO NOT include tenant field in requests.",
					create: `When creating items:
- DO NOT include 'tenant' field - it's automatically assigned by the system based on authentication
- Required fields: name, sku, description
- Optional: dimensions, specifications, richDescription
- _status defaults to 'published' if not specified ['draft', 'published']
- specifications should be a JSON object with key-value pairs
- dimensions should be a JSON object with width, height, depth, weight
- richDescription is lexicalEditor JSON format
- tags is an array of strings of collection 'item-tags' ids
- categories is an array of strings of collection 'item-categories' ids
- type is a string of collection 'item-types' id
- brand is a string of collection 'item-brands' id
- images is an array of strings of collection 'media' ids
- price is a number. For example, 19.99 means $19.99 or 19.99 in base currency
- sku must be unique per tenant (system will add automatically if not provided)
- inventoryCount is a number representing stock count (0 or more)
- _status can be 'draft' or 'published'
- DO NOT include fields not defined in the schema. But with error messages , update your request to include only valid fields
`,
					update: "DO NOT include 'tenant' field in updates - it cannot be changed after creation.",
				},
				toolOptions: {
					excludeFields: ["tenant"],  // Exclude tenant from schema - it's auto-injected
					descriptions: {
						create: "Create a new inventory item. Tenant is automatically assigned - do not include it in the request.",
						update: "Update an existing inventory item. Tenant field cannot be modified.",
					}
				}
			},
			
			{ slug: "item-brands", isTenantAware: true },
			{ slug: "item-categories", isTenantAware: true },
			{ slug: "item-types", isTenantAware: true },
			{ slug: "media", isTenantAware: true },
			{ slug: "countries", isTenantAware: true },
			{ slug: "cities", isTenantAware: true },
			{ slug: "locations", isTenantAware: true },
			{ slug: "logo_icons", isTenantAware: true },
			{ slug: "orders", isTenantAware: true },
			{ slug: "users", isTenantAware: true },
			{ slug: "tenants", isTenantAware: false }, // Tenants collection itself is NOT tenant-aware
		],
		toolPrefix: "flash_",
		enableTenantFiltering: true,
		maxFindLimit: 100,
		debug: false, // Enable debug logging
		customTools: [advancedAIChatTool], // ← Add custom AI tool
	}),

	multiTenantCMSPlugin(),
].filter((plugin) => plugin !== undefined); // Filter out any null plugins
