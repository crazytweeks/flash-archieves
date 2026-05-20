#!/bin/bash

# Test MCP Endpoint - Flash Turbo CMS
# This script tests the MCP plugin endpoint to verify tool generation

echo "🧪 Testing MCP Endpoint at http://localhost:3000/api/mcp"
echo "================================================"
echo ""

# Test 1: Check if endpoint responds
echo "📡 Test 1: Checking if /api/mcp endpoint is accessible..."
curl -s -X POST http://localhost:3000/api/mcp \
  -H "Content-Type: application/json" \
  -d '{}' | jq '.' 2>/dev/null || echo "❌ Endpoint not responding or invalid JSON"

echo ""
echo "================================================"
echo ""

# Test 2: Try to list available tools (if MCP supports it)
echo "🔧 Test 2: Attempting to fetch available MCP tools..."
curl -s -X GET http://localhost:3000/api/mcp \
  -H "Content-Type: application/json" | jq '.' 2>/dev/null || echo "ℹ️  GET method may not be supported"

echo ""
echo "================================================"
echo ""

echo "✅ Test complete!"
echo ""
echo "Next steps:"
echo "1. Start the dev server if not running: bun run dev"
echo "2. Check the server console for '[MCP Plugin]' initialization logs"
echo "3. Test individual tools using the MCP protocol"
