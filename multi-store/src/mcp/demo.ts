/**
 * MCP Tools Demo & Testing Guide
 *
 * This file demonstrates how to use the MCP (Model Context Protocol) tools system
 * for listing shop products with type safety and tenant filtering.
 */

import {
	executeMCPTool,
	type ListShopProductsInput,
	type ListShopProductsOutput,
	type ListTenantsInput,
	type ListTenantsOutput,
	mcpRegistry,
} from "@/mcp";

/**
 * Demo: List all available MCP tools
 */
export function demoListTools() {
	console.log("=== Available MCP Tools ===");

	const tools = mcpRegistry.getMetadata();
	tools.forEach((tool) => {
		console.log(`- ${tool.name} (${tool.category}): ${tool.description}`);
	});

	console.log(`\nTotal tools: ${tools.length}`);
}

/**
 * Demo: Execute tenant listing tool
 */
export async function demoListTenants() {
	try {
		console.log("=== Listing Available Tenants ===");

		// Example input with pagination
		const input: ListTenantsInput = {
			pagination: {
				page: 1,
				limit: 10,
				sort: "updatedAt",
				order: "desc",
			},
		};

		// Execute tool
		const result = await executeMCPTool<ListTenantsInput, ListTenantsOutput>(
			"list-tenants",
			input,
		);

		console.log("Tenants found:", result.tenants.length);
		console.log("Pagination:", result.pagination);

		// Display tenants
		result.tenants.forEach((tenant, index) => {
			console.log(`${index + 1}. ${tenant.name} (${tenant.slug})`);
			console.log(`   ID: ${tenant.id}`);
			console.log(`   Domain: ${tenant.domain || "N/A"}`);
			console.log(`   Active: ${tenant.isActive}`);
			console.log(`   Updated: ${tenant.updatedAt}`);
			console.log("");
		});

		return result;
	} catch (error) {
		console.error("Demo failed:", error);
	}
}

/**
 * Demo: Execute shop products listing tool
 */
export async function demoListShopProducts() {
	try {
		console.log("=== Listing Shop Products ===");

		// Example input with filters and pagination
		const input: ListShopProductsInput = {
			tenantId: "tenant_123", // Replace with actual tenant ID
			filters: {
				isActive: true,
				hasStock: true,
				minPrice: 100,
				maxPrice: 5000,
				search: "laptop",
				category: "electronics",
			},
			pagination: {
				page: 1,
				limit: 10,
				sort: "updatedAt",
				order: "desc",
			},
		};

		// Execute tool with user context
		const result = await executeMCPTool<
			ListShopProductsInput,
			ListShopProductsOutput
		>("list-shop-products", input, {
			userId: "user_456", // Replace with actual user ID
			tenantId: "tenant_123",
		});

		console.log("Products found:", result.products.length);
		console.log("Pagination:", result.pagination);
		console.log("Tenant:", result.tenant);

		// Display products
		result.products.forEach((product, index) => {
			console.log(`${index + 1}. ${product.title}`);
			console.log(`   Price: ${product.currency} ${product.price}`);
			console.log(`   Stock: ${product.stockCount}`);
			console.log(`   Active: ${product.isActive}`);
			console.log(`   Category: ${product.category?.name || "N/A"}`);
			console.log(`   Images: ${product.images?.length || 0}`);
			console.log("");
		});
	} catch (error) {
		console.error("Demo failed:", error);
	}
}

/**
 * Demo: API Usage Examples
 */
export function demoAPIUsage() {
	console.log("=== API Usage Examples ===");

	console.log("1. List all tools:");
	console.log("GET /api/mcp/tools");
	console.log("");

	console.log("2. List available tenants:");
	console.log("POST /api/mcp/execute");
	console.log("Content-Type: application/json");
	console.log(`
{
  "tool": "list-tenants",
  "input": {
    "pagination": {
      "page": 1,
      "limit": 10
    },
    "filters": {
      "isActive": true
    }
  }
}
	`);

	console.log("3. Execute shop products tool for a specific tenant:");
	console.log("POST /api/mcp/execute");
	console.log("Content-Type: application/json");
	console.log(`
{
  "tool": "list-shop-products",
  "input": {
    "tenantId": "TENANT_ID_FROM_STEP_2",
    "filters": {
      "isActive": true,
      "hasStock": true,
      "search": "laptop"
    },
    "pagination": {
      "page": 1,
      "limit": 20
    }
  }
}
	`);

	console.log("4. cURL workflow example:");
	console.log(`
# Step 1: Get available tenants
curl -X POST http://localhost:3000/api/mcp/execute \\
  -H "Content-Type: application/json" \\
  -d '{"tool": "list-tenants", "input": {}}' | jq '.data.tenants[0].id'

# Step 2: Use tenant ID to get products  
curl -X POST http://localhost:3000/api/mcp/execute \\
  -H "Content-Type: application/json" \\
  -d '{
    "tool": "list-shop-products",
    "input": {
      "tenantId": "TENANT_ID_FROM_STEP_1",
      "filters": { "isActive": true }
    }
  }'
	`);
} /**
 * Demo: Adding new tools
 */
export function demoAddingNewTools() {
	console.log("=== How to Add New MCP Tools ===");

	console.log(`
1. Create your tool file: /mcp/tools/myNewTool.ts
   
   import type { MCPTool } from "../types";
   
   export const myNewTool: MCPTool<MyInput, MyOutput> = {
     name: "my-new-tool",
     description: "What my tool does",
     category: "my-category", 
     inputSchema: MyInputSchema,
     outputSchema: MyOutputSchema,
     handler: async (input, context) => {
       // Your tool logic here
       return result;
     },
   };

2. Register in registry.ts:
   
   import { myNewTool } from "./tools/myNewTool";
   
   private registerDefaultTools() {
     this.register(listShopProductsTool);
     this.register(myNewTool); // Add this line
   }

3. Export from index.ts:
   
   export { myNewTool } from "./tools/myNewTool";

4. Your tool is now available via:
   - Direct import: import { myNewTool } from "@/mcp";
   - API endpoint: POST /api/mcp/execute with tool: "my-new-tool"
	`);
}

/**
 * Demo: Complete workflow - List tenants then get products
 */
export async function demoCompleteWorkflow() {
	try {
		console.log("=== Complete Workflow Demo ===");

		// Step 1: Get available tenants
		console.log("Step 1: Getting available tenants...");
		const tenantsResult = await executeMCPTool<
			ListTenantsInput,
			ListTenantsOutput
		>("list-tenants", {
			pagination: { limit: 5 },
		});

		if (tenantsResult.tenants.length === 0) {
			console.log("No tenants found!");
			return;
		}

		// Step 2: Use first tenant to get products
		const firstTenant = tenantsResult.tenants[0];
		console.log(
			`Step 2: Getting products for tenant "${firstTenant.name}" (${firstTenant.id})...`,
		);

		const productsResult = await executeMCPTool<
			ListShopProductsInput,
			ListShopProductsOutput
		>("list-shop-products", {
			tenantId: firstTenant.id,
			pagination: { limit: 3 },
			filters: { isActive: true },
		});

		console.log(`\n✅ Workflow Results:`);
		console.log(`Tenant: ${firstTenant.name} (${firstTenant.slug})`);
		console.log(`Products found: ${productsResult.products.length}`);

		productsResult.products.forEach((product, index) => {
			console.log(
				`  ${index + 1}. ${product.title} - ${product.currency} ${product.price}`,
			);
		});
	} catch (error) {
		console.error("Workflow demo failed:", error);
	}
}

/**
 * Demo: Error Handling
 */
export function demoErrorHandling() {
	console.log("=== Error Handling Examples ===");

	console.log(`
The MCP system provides comprehensive error handling:

1. Input Validation Errors:
   - Zod schema validation catches invalid inputs
   - Returns structured error response with details

2. Access Control Errors:
   - Tenant access validation 
   - User permission checks
   - Descriptive error messages

3. Tool Execution Errors:
   - Database connection issues
   - Resource not found errors
   - Timeout and rate limiting

4. API Error Responses:
   {
     "success": false,
     "error": "Tool execution failed",
     "message": "Access denied: User doesn't have access to this tenant",
     "details": []
   }
	`);
}

/**
 * Run all demos
 */
export async function runAllDemos() {
	console.log("🚀 MCP Tools System Demo\n");

	demoListTools();
	console.log("\n" + "=".repeat(50) + "\n");

	await demoListTenants();
	console.log("\n" + "=".repeat(50) + "\n");

	await demoCompleteWorkflow();
	console.log("\n" + "=".repeat(50) + "\n");

	demoAPIUsage();
	console.log("\n" + "=".repeat(50) + "\n");

	demoAddingNewTools();
	console.log("\n" + "=".repeat(50) + "\n");

	demoErrorHandling();

	console.log("\n✅ Demo completed!");
}

// Export for easy testing
export const mcpDemo = {
	listTools: demoListTools,
	listTenants: demoListTenants,
	listProducts: demoListShopProducts,
	completeWorkflow: demoCompleteWorkflow,
	apiUsage: demoAPIUsage,
	addingTools: demoAddingNewTools,
	errorHandling: demoErrorHandling,
	runAll: runAllDemos,
};
