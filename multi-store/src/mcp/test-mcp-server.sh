#!/bin/bash

# Flash Turbo CMS MCP Server Test Script

echo "🚀 Testing Flash Turbo CMS MCP Server"
echo "====================================="

# Test initialize request
echo "🔧 Testing initialize request"
echo '{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2024-11-05", "capabilities": {}, "clientInfo": {"name": "test-client", "version": "1.0.0"}}}' | timeout 10s node /mnt/repo/Turbo/flash-turbo-cms/apps/multi-store/src/mcp/mcp-server.js

echo -e "\n📋 Testing tools/list request"
echo '{"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}}' | timeout 10s node /mnt/repo/Turbo/flash-turbo-cms/apps/multi-store/src/mcp/mcp-server.js

echo -e "\n🛠️ Testing list-tenants tool"
echo '{"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "list-tenants", "arguments": {"pagination": {"limit": 2}}}}' | timeout 15s node /mnt/repo/Turbo/flash-turbo-cms/apps/multi-store/src/mcp/mcp-server.js

echo -e "\n✅ MCP Server test completed!"