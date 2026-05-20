# Flash Turbo CMS MCP Server Setup Guide

## 🔧 **Installation Complete**

Your Flash Turbo CMS MCP server has been successfully added to your VS Code MCP configuration!

## 📁 **Files Created**

1. **MCP Server Script**: `/apps/multi-store/src/mcp/mcp-server.js`
   - Node.js wrapper that translates MCP protocol to HTTP API calls
   - Automatically discovers available tools from your API

2. **MCP Configuration**: Updated `~/.config/Code/User/mcp.json`
   - Added `flash-turbo-cms` server entry
   - Configured to run from your project directory

3. **Test Script**: `/apps/multi-store/src/mcp/test-mcp-server.sh`
   - Quick test script to verify MCP server functionality

## 🚀 **Usage Instructions**

### **Step 1: Start Your Flash Turbo CMS Development Server**
```bash
cd /mnt/repo/Turbo/flash-turbo-cms
bun run dev
```
*Make sure your HTTP API is running on `http://localhost:3000`*

### **Step 2: Restart VS Code**
The MCP server will be automatically available after restarting VS Code.

### **Step 3: Access Your MCP Tools**
In VS Code with an MCP-compatible extension (like Continue.dev or Claude Desktop), you'll see:

**Available Tools:**
- 🏢 **`list-tenants`** - Discover available tenants
- 🛒 **`list-shop-products`** - Get products for specific tenants

## 🔍 **How It Works**

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   MCP Client    │───▶│   MCP Server     │───▶│  HTTP API       │
│  (VS Code)      │    │  (mcp-server.js) │    │  (localhost:3000)│
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

1. **MCP Client** sends JSON-RPC requests
2. **MCP Server** translates to HTTP API calls  
3. **HTTP API** returns tenant/product data
4. **MCP Server** formats response for client

## 🧪 **Testing Your Setup**

Run the test script to verify everything works:
```bash
cd /mnt/repo/Turbo/flash-turbo-cms/apps/multi-store
bash src/mcp/test-mcp-server.sh
```

## 📋 **Example MCP Tool Calls**

### **List Available Tenants**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "list-tenants",
    "arguments": {
      "pagination": {"limit": 10}
    }
  }
}
```

### **Get Products for Tenant**
```json
{
  "jsonrpc": "2.0", 
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "list-shop-products",
    "arguments": {
      "tenantId": "688daa89d6be0c450f8b0d99",
      "filters": {"isActive": true},
      "pagination": {"limit": 20}
    }
  }
}
```

## 🛠️ **Troubleshooting**

### **MCP Server Not Found**
- Ensure VS Code is restarted after configuration changes
- Verify the file path in `mcp.json` is correct
- Check that Node.js is available in your PATH

### **No Tools Available**  
- Make sure your development server is running (`bun run dev`)
- Verify HTTP API is accessible at `http://localhost:3000/api/mcp/tools`
- Check server logs for connection errors

### **Tool Execution Fails**
- Confirm your database is running and populated with tenant data
- Check that tenants have products associated with them
- Review API endpoint logs for detailed error messages

## 🔐 **Security Notes**

- MCP server connects to `localhost:3000` only
- No authentication required (read-only access)
- Tools are filtered by tenant isolation automatically

## 🎯 **Next Steps**

1. **Start your dev server**: `bun run dev`
2. **Restart VS Code** to load MCP configuration
3. **Test with MCP client** (Continue.dev, Claude Desktop, etc.)
4. **Browse tenants and products** using the MCP tools!

---

Your **Flash Turbo CMS MCP Server** is ready to provide multi-tenant e-commerce data to AI assistants and MCP-compatible tools! 🚀