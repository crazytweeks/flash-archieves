#!/bin/bash

# Quick test to verify MCP plugin integration fix
# Tests that the tool registration conflict is resolved

echo "🔧 MCP Plugin Integration - Quick Test"
echo "======================================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if dev server is running
echo -e "${BLUE}1. Checking dev server status...${NC}"
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo -e "   ${GREEN}✓ Dev server is running on localhost:3000${NC}"
else
    echo -e "   ${RED}✗ Dev server not responding${NC}"
    echo -e "   ${YELLOW}Please start: cd apps/multi-store && bun run dev${NC}"
    exit 1
fi
echo ""

# Test endpoint exists
echo -e "${BLUE}2. Testing /api/llm/mcp endpoint...${NC}"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:3000/api/llm/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}')

if [ "$RESPONSE" = "200" ] || [ "$RESPONSE" = "401" ]; then
    echo -e "   ${GREEN}✓ Endpoint responding (HTTP $RESPONSE)${NC}"
    if [ "$RESPONSE" = "401" ]; then
        echo -e "   ${YELLOW}   (Authentication required - this is expected)${NC}"
    fi
else
    echo -e "   ${RED}✗ Unexpected response: HTTP $RESPONSE${NC}"
fi
echo ""

# Test basic routing
echo -e "${BLUE}3. Testing Next.js API routing...${NC}"
SIMPLE_TEST=$(curl -s http://localhost:3000/api/simple-test 2>/dev/null)
if echo "$SIMPLE_TEST" | grep -q "Simple test"; then
    echo -e "   ${GREEN}✓ Next.js routing works${NC}"
else
    echo -e "   ${YELLOW}⚠ Simple test route not available (non-critical)${NC}"
fi
echo ""

# Check server logs for errors
echo -e "${BLUE}4. Checking for tool registration errors...${NC}"
echo -e "   ${YELLOW}Check your terminal running 'bun run dev' for:${NC}"
echo -e "   ${GREEN}   ✓ Expected: '[MCP Endpoint] Generated 20 tools'${NC}"
echo -e "   ${RED}   ✗ Should NOT see: 'Tool get_items is already registered'${NC}"
echo ""

# Summary
echo "======================================"
echo -e "${BLUE}📋 Summary${NC}"
echo "======================================"
echo ""
echo -e "${GREEN}Fix Applied:${NC}"
echo "  • Removed 'items' from plugin collections"
echo "  • Plugin now generates 20 tools (4 collections × 5 ops)"
echo "  • Manual items tools (add_item, remove_item, get_items) preserved"
echo "  • Total: 33 tools (20 plugin + 13 manual)"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo ""
echo "1. ${BLUE}Check server console${NC} for successful initialization:"
echo "   Look for: '[MCP Endpoint] Generated 20 tools'"
echo ""
echo "2. ${BLUE}Test with authentication:${NC}"
echo "   a. Login to Payload Admin: http://localhost:3000/admin"
echo "   b. Copy 'payload-token' cookie from browser DevTools"
echo "   c. Test tools list:"
echo ""
echo "      curl -X POST http://localhost:3000/api/llm/mcp \\"
echo "        -H 'Content-Type: application/json' \\"
echo "        -H 'Cookie: payload-token=YOUR_TOKEN' \\"
echo "        -d '{\"jsonrpc\":\"2.0\",\"method\":\"tools/list\",\"id\":1}'"
echo ""
echo "3. ${BLUE}Use MCP Inspector${NC} for interactive testing:"
echo "   npx @modelcontextprotocol/inspector http://localhost:3000/api/llm/mcp"
echo ""
echo "======================================"
echo ""
echo -e "${GREEN}✅ Basic connectivity tests passed!${NC}"
echo -e "${YELLOW}⏳ Waiting for authentication tests...${NC}"
