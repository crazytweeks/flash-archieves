# MCP Tools System

A comprehensive **Model Context Protocol (MCP)** tools system for Flash Turbo CMS, providing type-safe, validated, and tenant-aware tools for AI agents and external integrations.

## 🚀 Features

- **Type Safety**: Full TypeScript support with Zod validation
- **Multi-Tenant**: Built-in tenant isolation and access control  
- **Modular Architecture**: Easy to add new tools
- **RESTful API**: Standard HTTP endpoints for tool execution
- **Error Handling**: Comprehensive validation and error reporting
- **Extensible**: Plugin-style tool registration system

## 📁 Architecture

```
src/mcp/
├── types/          # TypeScript interfaces & types
├── schemas/        # Zod validation schemas  
├── tools/          # Individual MCP tools
├── registry.ts     # Tool registration & execution
├── index.ts        # Main exports
└── demo.ts         # Usage examples & testing
```

## 🛠️ Available Tools

### `list-tenants`
Lists all available tenants with filtering and pagination support.

**Category**: `tenant`  
**Input**: Filters (isActive, search, domain), pagination options  
**Output**: Tenants array, pagination info

### `list-shop-products`
Lists products for a specific tenant with advanced filtering and pagination.

**Category**: `shop`  
**Input**: Tenant ID, filters, pagination options  
**Output**: Products array, pagination info, tenant details

## 🔧 Quick Start

### 1. API Usage

**List Available Tools**
```bash
GET /api/mcp/tools
```

**Get Available Tenants**
```bash
POST /api/mcp/execute
Content-Type: application/json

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
```

**Get Products for a Tenant**
```bash
POST /api/mcp/execute
Content-Type: application/json

{
  "tool": "list-shop-products",
  "input": {
    "tenantId": "TENANT_ID_FROM_PREVIOUS_CALL",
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
```

### 2. Direct Usage (Server-Side)

**Complete Workflow Example:**
```typescript
import { executeMCPTool, type ListTenantsInput, type ListTenantsOutput, type ListShopProductsInput, type ListShopProductsOutput } from "@/mcp";

// Step 1: Get available tenants
const tenants = await executeMCPTool<ListTenantsInput, ListTenantsOutput>(
  "list-tenants",
  { pagination: { limit: 10 } }
);

// Step 2: Get products for first tenant
const products = await executeMCPTool<ListShopProductsInput, ListShopProductsOutput>(
  "list-shop-products",
  {
    tenantId: tenants.tenants[0].id,
    filters: { isActive: true }
  }
);

console.log(`Found ${products.products.length} products for ${tenants.tenants[0].name}`);
```

### 3. Registry Usage

```typescript
import { mcpRegistry } from "@/mcp";

// List all tools
const tools = mcpRegistry.list();

// Get specific tool
const tool = mcpRegistry.get("list-shop-products");

// Get tools by category
const shopTools = mcpRegistry.getByCategory("shop");
```

## 🔨 Adding New Tools

### 1. Create Tool File

Create `/mcp/tools/myNewTool.ts`:

```typescript
import type { MCPTool } from "../types";
import { z } from "zod";

// Define input/output schemas
export const MyToolInputSchema = z.object({
  param: z.string(),
});

export const MyToolOutputSchema = z.object({
  result: z.string(),
});

export type MyToolInput = z.infer<typeof MyToolInputSchema>;
export type MyToolOutput = z.infer<typeof MyToolOutputSchema>;

// Create the tool
export const myNewTool: MCPTool<MyToolInput, MyToolOutput> = {
  name: "my-new-tool",
  description: "Description of what my tool does",
  category: "my-category",
  inputSchema: MyToolInputSchema,
  outputSchema: MyToolOutputSchema,
  handler: async (input, context) => {
    // Your tool logic here
    return {
      result: `Processed: ${input.param}`,
    };
  },
};
```

### 2. Register Tool

Add to `/mcp/registry.ts`:

```typescript
import { myNewTool } from "./tools/myNewTool";

private registerDefaultTools() {
  this.register(listShopProductsTool);
  this.register(myNewTool); // Add this line
}
```

### 3. Export Tool

Add to `/mcp/index.ts`:

```typescript
export { myNewTool } from "./tools/myNewTool";
export type { MyToolInput, MyToolOutput } from "./tools/myNewTool";
```

### 4. Use Your Tool

```typescript
// Direct usage
import { executeMCPTool } from "@/mcp";

const result = await executeMCPTool("my-new-tool", { param: "hello" });

// API usage
POST /api/mcp/execute
{
  "tool": "my-new-tool",
  "input": { "param": "hello" }
}
```

## 🔐 Security & Access Control

### Tenant Validation
All tools automatically validate user access to tenants using `getUserTenantIDs()`:

```typescript
if (context.userId) {
  const user = await payload.findByID({
    collection: "users",
    id: context.userId,
  });
  
  const userTenantIDs = getUserTenantIDs(user);
  if (!userTenantIDs.includes(tenantId)) {
    throw new Error("Access denied");
  }
}
```

### Input Validation
All inputs are validated using Zod schemas before execution:

```typescript
const validatedInput = tool.inputSchema.parse(input);
```

## 📊 Tool Categories

- **`shop`**: E-commerce and product management tools
- **`tenant`**: Multi-tenant management tools  
- **`user`**: User and permission management tools
- **`analytics`**: Reporting and analytics tools
- **`content`**: CMS and content management tools

## 🧪 Testing & Debugging

### Run Demos
```typescript
import { mcpDemo } from "@/mcp/demo";

// Run all demonstrations
await mcpDemo.runAll();

// Or run individual demos
mcpDemo.listTools();
await mcpDemo.listProducts();
mcpDemo.apiUsage();
```

### Error Handling
The system provides detailed error responses:

```json
{
  "success": false,
  "error": "Tool execution failed",
  "message": "Access denied: User doesn't have access to this tenant",
  "details": []
}
```

## 🚦 Error Types

1. **Validation Errors**: Invalid input schemas
2. **Access Control**: Tenant permission failures  
3. **Tool Not Found**: Requested tool doesn't exist
4. **Execution Errors**: Tool runtime failures
5. **Database Errors**: Payload CMS connection issues

## 🔄 Integration with Payload CMS

Tools automatically integrate with:
- **Multi-tenant plugin**: Tenant isolation
- **User permissions**: Access control
- **Collections**: Products, Users, Tenants
- **Caching**: Tenant-aware caching
- **Validation**: Type-safe data access

## 📈 Performance

- **Caching**: Tenant-specific cache strategies
- **Validation**: Efficient Zod schema validation
- **Lazy Loading**: Tools loaded on demand
- **Error Handling**: Fast-fail validation
- **Type Safety**: Compile-time error detection

## 🔮 Future Extensions

- **Webhooks**: Event-driven tool execution
- **Rate Limiting**: API usage controls
- **Monitoring**: Tool usage analytics  
- **Scheduling**: Cron-style tool execution
- **Batch Processing**: Multi-tool execution
- **Plugin System**: Third-party tool integration

---

Built for **Flash Turbo CMS** with ❤️ - A modern, multi-tenant e-commerce platform.