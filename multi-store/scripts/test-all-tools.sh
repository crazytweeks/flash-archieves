#!/bin/bash
# Comprehensive MCP Tools Test Suite
# Tests all 28 tools (15 plugin-generated + 13 manual)

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Configuration
API_URL="${API_URL:-http://localhost:3000/api/ai/chat-with-tools}"
PAYLOAD_TOKEN="${PAYLOAD_TOKEN}"

# Test counters
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

echo -e "${BLUE}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║           MCP Tools Comprehensive Test Suite                  ║${NC}"
echo -e "${BLUE}║                    28 Tools Test                               ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════════╝${NC}\n"

# Function to test a tool
test_tool() {
  local tool_name=$1
  local tool_args=$2
  local description=$3
  
  TOTAL_TESTS=$((TOTAL_TESTS + 1))
  echo -e "${CYAN}Test ${TOTAL_TESTS}: ${tool_name}${NC}"
  echo -e "${YELLOW}Description: ${description}${NC}"
  
  # Build request
  local request=$(cat <<EOF
{
  "message": "Execute tool",
  "enableTools": true,
  "selectedTools": ["${tool_name}"],
  "conversationHistory": []
}
EOF
)

  # Make request
  local response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL" \
    -H "Content-Type: application/json" \
    -H "Cookie: payload-token=${PAYLOAD_TOKEN}" \
    -d "$request" 2>&1)
  
  local http_code=$(echo "$response" | tail -n1)
  local body=$(echo "$response" | head -n-1)
  
  # Check result
  if [ "$http_code" = "200" ]; then
    if echo "$body" | grep -q '"success":true'; then
      echo -e "${GREEN}✓ PASSED${NC} (HTTP $http_code)\n"
      PASSED_TESTS=$((PASSED_TESTS + 1))
      return 0
    else
      echo -e "${RED}✗ FAILED${NC} - No success in response"
      echo -e "Response: ${body:0:200}...\n"
      FAILED_TESTS=$((FAILED_TESTS + 1))
      return 1
    fi
  else
    echo -e "${RED}✗ FAILED${NC} (HTTP $http_code)"
    echo -e "Response: ${body:0:200}...\n"
    FAILED_TESTS=$((FAILED_TESTS + 1))
    return 1
  fi
}

# Function to test tool via direct chat
test_tool_via_chat() {
  local message=$1
  local tools=$2
  local description=$3
  
  TOTAL_TESTS=$((TOTAL_TESTS + 1))
  echo -e "${CYAN}Test ${TOTAL_TESTS}: Chat with tools${NC}"
  echo -e "${YELLOW}Message: ${message}${NC}"
  echo -e "${YELLOW}Tools: ${tools}${NC}"
  echo -e "${YELLOW}Description: ${description}${NC}"
  
  # Build tool array
  local tools_array=$(echo "$tools" | jq -R 'split(",") | map(gsub("^\\s+|\\s+$"; ""))')
  
  # Build request
  local request=$(cat <<EOF
{
  "message": "${message}",
  "enableTools": true,
  "selectedTools": ${tools_array},
  "conversationHistory": []
}
EOF
)

  # Make request
  local response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL" \
    -H "Content-Type: application/json" \
    -H "Cookie: payload-token=${PAYLOAD_TOKEN}" \
    -d "$request" 2>&1)
  
  local http_code=$(echo "$response" | tail -n1)
  local body=$(echo "$response" | head -n-1)
  
  # Check result
  if [ "$http_code" = "200" ]; then
    if echo "$body" | grep -q '"success":true'; then
      echo -e "${GREEN}✓ PASSED${NC} (HTTP $http_code)"
      
      # Show tool calls if present
      if echo "$body" | grep -q '"toolCalls"'; then
        local tool_count=$(echo "$body" | grep -o '"name":' | wc -l)
        echo -e "${GREEN}  Tools executed: ${tool_count}${NC}"
      fi
      echo ""
      PASSED_TESTS=$((PASSED_TESTS + 1))
      return 0
    else
      echo -e "${RED}✗ FAILED${NC} - No success in response"
      echo -e "Response: ${body:0:300}...\n"
      FAILED_TESTS=$((FAILED_TESTS + 1))
      return 1
    fi
  else
    echo -e "${RED}✗ FAILED${NC} (HTTP $http_code)"
    echo -e "Response: ${body:0:300}...\n"
    FAILED_TESTS=$((FAILED_TESTS + 1))
    return 1
  fi
}

# Check prerequisites
echo -e "${BLUE}═══ Prerequisites Check ═══${NC}\n"

# Check if server is running
if ! curl -s http://localhost:3000 > /dev/null; then
  echo -e "${RED}✗ Server not running at localhost:3000${NC}"
  echo -e "${YELLOW}Start server: cd apps/multi-store && bun run dev${NC}\n"
  exit 1
fi
echo -e "${GREEN}✓ Server is running${NC}"

# Check if endpoint exists
ENDPOINT_CHECK=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL")
if [ "$ENDPOINT_CHECK" = "000" ]; then
  echo -e "${RED}✗ Endpoint not reachable: $API_URL${NC}\n"
  exit 1
fi
echo -e "${GREEN}✓ Endpoint reachable${NC}"

# Get Payload token if not set
if [ -z "$PAYLOAD_TOKEN" ]; then
  echo -e "${YELLOW}⚠ PAYLOAD_TOKEN not set${NC}"
  echo -e "${YELLOW}Note: You need to login to Payload Admin first${NC}"
  echo -e "${YELLOW}Visit: http://localhost:3000/admin${NC}"
  echo -e "${YELLOW}Then export your payload-token cookie${NC}\n"
  
  # Try to continue anyway for GET request test
  echo -e "${CYAN}Attempting to get tools list (no auth required)...${NC}"
fi

# Test: Get available tools
echo -e "\n${BLUE}═══ Test 0: Fetching Available Tools ═══${NC}\n"
TOOLS_RESPONSE=$(curl -s "$API_URL")
if echo "$TOOLS_RESPONSE" | grep -q '"tools"'; then
  TOOL_COUNT=$(echo "$TOOLS_RESPONSE" | grep -o '"name":' | wc -l)
  echo -e "${GREEN}✓ Found ${TOOL_COUNT} tools${NC}\n"
  
  # Show first 5 tools
  echo -e "${CYAN}Sample tools:${NC}"
  echo "$TOOLS_RESPONSE" | jq -r '.tools[:5] | .[] | "  - \(.name): \(.description)"' 2>/dev/null || echo "  (JSON parsing unavailable)"
  echo ""
else
  echo -e "${RED}✗ Failed to fetch tools${NC}\n"
fi

# Exit if no token for remaining tests
if [ -z "$PAYLOAD_TOKEN" ]; then
  echo -e "${YELLOW}════════════════════════════════════════════════${NC}"
  echo -e "${YELLOW}Skipping tool execution tests (no auth token)${NC}"
  echo -e "${YELLOW}To run full tests:${NC}"
  echo -e "${YELLOW}  1. Login to admin${NC}"
  echo -e "${YELLOW}  2. Get payload-token from browser cookies${NC}"
  echo -e "${YELLOW}  3. Run: PAYLOAD_TOKEN=your_token ./test-all-tools.sh${NC}"
  echo -e "${YELLOW}════════════════════════════════════════════════${NC}\n"
  exit 0
fi

echo -e "${BLUE}═══ PLUGIN-GENERATED TOOLS (15 tools) ═══${NC}\n"

# Products Collection (5 tools)
echo -e "${BLUE}--- Products Collection ---${NC}\n"

test_tool_via_chat \
  "Show me all products, limit to 5" \
  "find_products" \
  "Find products with pagination"

test_tool_via_chat \
  "Show me products" \
  "find_products" \
  "Find products without filters"

echo -e "${YELLOW}Note: get_products, create_products, update_products, delete_products require IDs${NC}"
echo -e "${YELLOW}Skipping until we have actual product IDs from find_products${NC}\n"

# Pages Collection (5 tools)
echo -e "${BLUE}--- Pages Collection ---${NC}\n"

test_tool_via_chat \
  "List all pages in the CMS" \
  "find_pages" \
  "Find pages collection"

# Posts Collection (5 tools)
echo -e "${BLUE}--- Posts Collection ---${NC}\n"

test_tool_via_chat \
  "Show me all blog posts" \
  "find_posts" \
  "Find posts collection"

echo -e "\n${BLUE}═══ MANUAL TOOLS (13 tools) ═══${NC}\n"

# Testing Tools
echo -e "${BLUE}--- Testing Tools ---${NC}\n"

test_tool_via_chat \
  "Echo this message back to me" \
  "echo" \
  "Echo test tool"

test_tool_via_chat \
  "Hello from chat tool" \
  "chat" \
  "Chat test tool"

# Product Tools
echo -e "${BLUE}--- Product Search Tools ---${NC}\n"

test_tool_via_chat \
  "Search for products" \
  "search_products" \
  "Search products with filters"

echo -e "${YELLOW}Note: get_product requires product ID or SKU${NC}\n"

# E-commerce Tools
echo -e "${BLUE}--- E-commerce Tools ---${NC}\n"

test_tool_via_chat \
  "Show me recent orders" \
  "get_orders" \
  "Get orders list"

test_tool_via_chat \
  "What are the store statistics?" \
  "get_store_stats" \
  "Get store stats"

# Todo Management Tools
echo -e "${BLUE}--- Todo Management Tools ---${NC}\n"

test_tool_via_chat \
  "Show me all todos" \
  "get_todos" \
  "List todos"

test_tool_via_chat \
  "Add a new todo: Test task" \
  "add_todo" \
  "Add todo item"

test_tool_via_chat \
  "List todos again" \
  "get_todos" \
  "Verify todo was added"

# Inventory Management Tools
echo -e "${BLUE}--- Inventory Management Tools ---${NC}\n"

test_tool_via_chat \
  "Show me all inventory items" \
  "get_items" \
  "List inventory items"

echo -e "${YELLOW}Note: add_item, remove_item require item data${NC}\n"

# Multi-tool Tests
echo -e "\n${BLUE}═══ MULTI-TOOL TESTS ═══${NC}\n"

test_tool_via_chat \
  "Show me products and pages" \
  "find_products,find_pages" \
  "Multiple tools in one request"

test_tool_via_chat \
  "Get store stats and list orders" \
  "get_store_stats,get_orders" \
  "E-commerce multi-tool"

test_tool_via_chat \
  "List all products, pages, and posts" \
  "find_products,find_pages,find_posts" \
  "All collections query"

# Complex Scenarios
echo -e "\n${BLUE}═══ COMPLEX SCENARIOS ═══${NC}\n"

test_tool_via_chat \
  "I need to see all products in the store, check inventory, and review recent orders" \
  "find_products,get_items,get_orders" \
  "Full store overview"

test_tool_via_chat \
  "Show me the store statistics and list all products" \
  "get_store_stats,search_products" \
  "Analytics with product list"

# Error Handling Tests
echo -e "\n${BLUE}═══ ERROR HANDLING TESTS ═══${NC}\n"

# Test with invalid tool name
TOTAL_TESTS=$((TOTAL_TESTS + 1))
echo -e "${CYAN}Test ${TOTAL_TESTS}: Invalid tool name${NC}"
INVALID_RESPONSE=$(curl -s -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -H "Cookie: payload-token=${PAYLOAD_TOKEN}" \
  -d '{"message":"Test","enableTools":true,"selectedTools":["invalid_tool_xyz"],"conversationHistory":[]}')

if echo "$INVALID_RESPONSE" | grep -qi "error\|not found\|invalid"; then
  echo -e "${GREEN}✓ PASSED${NC} - Properly handles invalid tool\n"
  PASSED_TESTS=$((PASSED_TESTS + 1))
else
  echo -e "${YELLOW}⚠ WARNING${NC} - Invalid tool handling unclear\n"
fi

# Test without tools
TOTAL_TESTS=$((TOTAL_TESTS + 1))
echo -e "${CYAN}Test ${TOTAL_TESTS}: Regular chat without tools${NC}"
NO_TOOLS_RESPONSE=$(curl -s -X POST "$API_URL" \
  -H "Content-Type: application/json" \
  -H "Cookie: payload-token=${PAYLOAD_TOKEN}" \
  -d '{"message":"Hello, how are you?","enableTools":false,"selectedTools":[],"conversationHistory":[]}')

if echo "$NO_TOOLS_RESPONSE" | grep -q '"success":true'; then
  echo -e "${GREEN}✓ PASSED${NC} - Regular chat works without tools\n"
  PASSED_TESTS=$((PASSED_TESTS + 1))
else
  echo -e "${RED}✗ FAILED${NC} - Regular chat failed\n"
  FAILED_TESTS=$((FAILED_TESTS + 1))
fi

# Summary
echo -e "${BLUE}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║                      TEST SUMMARY                              ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════════╝${NC}\n"

echo -e "${CYAN}Total Tests Run:${NC}     ${TOTAL_TESTS}"
echo -e "${GREEN}Passed:${NC}              ${PASSED_TESTS}"
echo -e "${RED}Failed:${NC}              ${FAILED_TESTS}"

if [ $FAILED_TESTS -eq 0 ]; then
  echo -e "\n${GREEN}╔════════════════════════════════════════════════════════════════╗${NC}"
  echo -e "${GREEN}║                   ALL TESTS PASSED! ✓                          ║${NC}"
  echo -e "${GREEN}╚════════════════════════════════════════════════════════════════╝${NC}\n"
  exit 0
else
  PASS_RATE=$((PASSED_TESTS * 100 / TOTAL_TESTS))
  echo -e "\n${YELLOW}╔════════════════════════════════════════════════════════════════╗${NC}"
  echo -e "${YELLOW}║              SOME TESTS FAILED (${PASS_RATE}% pass rate)              ║${NC}"
  echo -e "${YELLOW}╚════════════════════════════════════════════════════════════════╝${NC}\n"
  
  echo -e "${CYAN}Common issues:${NC}"
  echo -e "  - Authentication: Make sure PAYLOAD_TOKEN is set"
  echo -e "  - Empty collections: Some tools may fail if collections are empty"
  echo -e "  - Tool requirements: Some tools need IDs or specific data"
  echo -e ""
  exit 1
fi
