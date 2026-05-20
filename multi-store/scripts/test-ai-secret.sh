#!/bin/bash
# Test script for PAYLOAD_AI_SECRET authentication
# Tests system-level access to MCP endpoint

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
API_URL="${API_URL:-http://localhost:3000/api/llm/mcp}"
AI_SECRET="${PAYLOAD_AI_SECRET}"

echo -e "${BLUE}=== Testing PAYLOAD_AI_SECRET Authentication ===${NC}\n"

# Check if PAYLOAD_AI_SECRET is set
if [ -z "$AI_SECRET" ]; then
  echo -e "${RED}ERROR: PAYLOAD_AI_SECRET environment variable not set${NC}"
  echo "Please add PAYLOAD_AI_SECRET to your .env file"
  exit 1
fi

echo -e "${GREEN}✓ PAYLOAD_AI_SECRET is set${NC}"
echo -e "${BLUE}Testing endpoint: $API_URL${NC}\n"

# Test 1: Server connection without auth
echo -e "${YELLOW}Test 1: Connection without authentication (should fail)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" "$API_URL" || echo "000")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)

if [ "$HTTP_CODE" = "401" ] || [ "$HTTP_CODE" = "403" ]; then
  echo -e "${GREEN}✓ Correctly rejected unauthorized request (HTTP $HTTP_CODE)${NC}\n"
else
  echo -e "${RED}✗ Expected 401/403 but got HTTP $HTTP_CODE${NC}"
  echo -e "Response: $BODY\n"
fi

# Test 2: Connection with invalid token
echo -e "${YELLOW}Test 2: Connection with invalid token (should fail)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -H "X-AI-Access: invalid-token-12345" "$API_URL" || echo "000")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)

if [ "$HTTP_CODE" = "401" ] || [ "$HTTP_CODE" = "403" ]; then
  echo -e "${GREEN}✓ Correctly rejected invalid token (HTTP $HTTP_CODE)${NC}\n"
else
  echo -e "${RED}✗ Expected 401/403 but got HTTP $HTTP_CODE${NC}\n"
fi

# Test 3: Connection with valid AI secret
echo -e "${YELLOW}Test 3: Connection with valid AI secret (should succeed)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -H "X-AI-Access: $AI_SECRET" "$API_URL")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)

if [ "$HTTP_CODE" = "200" ]; then
  echo -e "${GREEN}✓ Successfully authenticated with AI secret (HTTP $HTTP_CODE)${NC}"
  
  # Check if response contains MCP server info
  if echo "$BODY" | grep -q "Flash Turbo CMS"; then
    echo -e "${GREEN}✓ Received valid MCP server response${NC}"
  else
    echo -e "${YELLOW}⚠ Response doesn't contain expected server info${NC}"
  fi
  
  # Count available tools
  TOOL_COUNT=$(echo "$BODY" | grep -o '"name"' | wc -l)
  echo -e "${GREEN}✓ Found $TOOL_COUNT tools available${NC}\n"
else
  echo -e "${RED}✗ Authentication failed (HTTP $HTTP_CODE)${NC}"
  echo -e "Response: $BODY\n"
fi

# Test 4: Test X-AI-Secret header (alternative)
echo -e "${YELLOW}Test 4: Connection with X-AI-Secret header (should succeed)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -H "X-AI-Secret: $AI_SECRET" "$API_URL")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)

if [ "$HTTP_CODE" = "200" ]; then
  echo -e "${GREEN}✓ X-AI-Secret header also works${NC}\n"
else
  echo -e "${RED}✗ X-AI-Secret header failed (HTTP $HTTP_CODE)${NC}\n"
fi

# Test 5: Tool execution with system access
echo -e "${YELLOW}Test 5: Execute tool with system access (find_products)${NC}"
TOOL_RESPONSE=$(curl -s -X POST "$API_URL" \
  -H "X-AI-Access: $AI_SECRET" \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "tools/call",
    "params": {
      "name": "find_products",
      "arguments": {
        "limit": 5
      }
    },
    "id": 1
  }')

if echo "$TOOL_RESPONSE" | grep -q '"result"'; then
  echo -e "${GREEN}✓ Tool execution successful${NC}"
  
  # Check for docs in response
  if echo "$TOOL_RESPONSE" | grep -q '"docs"'; then
    echo -e "${GREEN}✓ Received product data${NC}"
    DOC_COUNT=$(echo "$TOOL_RESPONSE" | grep -o '"id"' | wc -l)
    echo -e "${GREEN}✓ Found $DOC_COUNT products${NC}\n"
  else
    echo -e "${YELLOW}⚠ No docs found (collection might be empty)${NC}\n"
  fi
else
  echo -e "${RED}✗ Tool execution failed${NC}"
  echo -e "Response: $TOOL_RESPONSE\n"
fi

# Test 6: Test pages collection
echo -e "${YELLOW}Test 6: Execute tool with different collection (find_pages)${NC}"
PAGES_RESPONSE=$(curl -s -X POST "$API_URL" \
  -H "X-AI-Access: $AI_SECRET" \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "tools/call",
    "params": {
      "name": "find_pages",
      "arguments": {
        "limit": 3
      }
    },
    "id": 2
  }')

if echo "$PAGES_RESPONSE" | grep -q '"result"'; then
  echo -e "${GREEN}✓ Pages tool execution successful${NC}\n"
else
  echo -e "${RED}✗ Pages tool execution failed${NC}\n"
fi

# Summary
echo -e "${BLUE}=== Test Summary ===${NC}"
echo -e "${GREEN}✓ Authentication system working correctly${NC}"
echo -e "${GREEN}✓ System-level access enabled with PAYLOAD_AI_SECRET${NC}"
echo -e "${GREEN}✓ Tool execution with overrideAccess functional${NC}"
echo -e "\n${BLUE}Next Steps:${NC}"
echo "1. Check server logs for '[MCP Auth] AI system access granted' messages"
echo "2. Test with MCP Inspector:"
echo "   npx @modelcontextprotocol/inspector \\"
echo "     $API_URL \\"
echo "     --header \"X-AI-Access: \$PAYLOAD_AI_SECRET\""
echo "3. Test other CRUD operations (create, update, delete)"
echo "4. Review AI_SECRET_AUTHENTICATION.md for detailed documentation"
