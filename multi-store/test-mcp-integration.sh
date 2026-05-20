#!/bin/bash

# MCP Plugin Integration Test
# Tests the integrated MCP endpoint with plugin-generated tools

echo "🧪 Testing MCP Plugin Integration"
echo "=================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if server is running
echo "📡 Checking if dev server is running on localhost:3000..."
if ! curl -s http://localhost:3000 > /dev/null; then
    echo -e "${RED}❌ Dev server not responding${NC}"
    echo "Please start the dev server: bun run dev"
    exit 1
fi
echo -e "${GREEN}✓ Server is running${NC}"
echo ""

# Test 1: Check if endpoint exists
echo "Test 1: Check if /api/llm/mcp endpoint exists"
echo "----------------------------------------------"
RESPONSE=$(curl -s -X OPTIONS http://localhost:3000/api/llm/mcp -w "\n%{http_code}")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)

if [ "$HTTP_CODE" = "204" ] || [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✓ Endpoint exists (HTTP $HTTP_CODE)${NC}"
else
    echo -e "${RED}❌ Endpoint not found (HTTP $HTTP_CODE)${NC}"
fi
echo ""

# Test 2: Try to list tools (without auth - should fail or return error)
echo "Test 2: Attempt to list tools (without authentication)"
echo "-------------------------------------------------------"
RESPONSE=$(curl -s -X POST http://localhost:3000/api/llm/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}')

echo "$RESPONSE" | head -c 200
echo ""
echo ""

# Test 3: Check if simple-test endpoint works (to verify routing)
echo "Test 3: Verify Next.js routing works"
echo "-------------------------------------"
RESPONSE=$(curl -s http://localhost:3000/api/simple-test)
if echo "$RESPONSE" | grep -q "Simple test route works"; then
    echo -e "${GREEN}✓ Next.js API routes working${NC}"
else
    echo -e "${RED}❌ API routing issue${NC}"
fi
echo ""

# Summary
echo "=================================="
echo "📋 Summary"
echo "=================================="
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo "1. Login to Payload Admin to get authentication token"
echo "2. Copy the 'payload-token' cookie value"
echo "3. Test with authentication:"
echo ""
echo "   curl -X POST http://localhost:3000/api/llm/mcp \\"
echo "     -H \"Content-Type: application/json\" \\"
echo "     -H \"Cookie: payload-token=YOUR_TOKEN_HERE\" \\"
echo "     -d '{\"jsonrpc\":\"2.0\",\"method\":\"tools/list\",\"id\":1}'"
echo ""
echo -e "${YELLOW}OR use MCP Inspector for interactive testing:${NC}"
echo "   npx @modelcontextprotocol/inspector http://localhost:3000/api/llm/mcp"
echo ""
echo "=================================="
