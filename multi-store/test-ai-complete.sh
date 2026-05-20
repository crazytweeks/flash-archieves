#!/usr/bin/env bash
#
# Complete AI Integration Test Script
# Tests MCP endpoint, tool calling, and streaming
#
# Usage: ./test-ai-complete.sh [base_url]
#

set -euo pipefail

BASE_URL="${1:-http://localhost:3000}"
HOST="${2:-localhost:3000}"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counter
TESTS_RUN=0
TESTS_PASSED=0
TESTS_FAILED=0

# Helper functions
log_info() {
    echo -e "${BLUE}ℹ${NC} $1"
}

log_success() {
    echo -e "${GREEN}✓${NC} $1"
    ((TESTS_PASSED++))
}

log_error() {
    echo -e "${RED}✗${NC} $1"
    ((TESTS_FAILED++))
}

log_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

test_endpoint() {
    local name="$1"
    local method="$2"
    local endpoint="$3"
    local data="${4:-}"
    local expected_status="${5:-200}"
    
    ((TESTS_RUN++))
    log_info "Test ${TESTS_RUN}: ${name}"
    
    local response
    local http_code
    
    if [ -z "$data" ]; then
        response=$(curl -s -w "\n%{http_code}" -X "$method" \
            "${BASE_URL}${endpoint}" \
            -H "Host: ${HOST}" \
            -H "Content-Type: application/json" \
            2>&1 || echo "ERROR")
    else
        response=$(curl -s -w "\n%{http_code}" -X "$method" \
            "${BASE_URL}${endpoint}" \
            -H "Host: ${HOST}" \
            -H "Content-Type: application/json" \
            -d "$data" \
            2>&1 || echo "ERROR")
    fi
    
    if [[ "$response" == *"ERROR"* ]] || [[ "$response" == *"curl: "* ]]; then
        log_error "${name}: Connection failed"
        echo "  Response: $response"
        return 1
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | head -n -1)
    
    if [ "$http_code" != "$expected_status" ]; then
        log_error "${name}: Expected HTTP ${expected_status}, got ${http_code}"
        echo "  Body: ${body:0:200}"
        return 1
    fi
    
    log_success "${name}: HTTP ${http_code}"
    echo "  Response: ${body:0:150}$([ ${#body} -gt 150 ] && echo '...')"
    return 0
}

# Header
echo "=================================================="
echo "  AI Integration Test Suite"
echo "=================================================="
echo "Base URL: $BASE_URL"
echo "Host Header: $HOST"
echo ""

# ============================================
# Section 1: MCP Endpoint Tests
# ============================================
echo -e "\n${BLUE}═══ Section 1: MCP Endpoint Tests ═══${NC}\n"

# Test 1: GET MCP endpoint (list capabilities)
test_endpoint \
    "MCP Endpoint - GET capabilities" \
    "GET" \
    "/api/llm/mcp" \
    "" \
    "200" || true

# Test 2: POST MCP endpoint (tools/list)
test_endpoint \
    "MCP Endpoint - List tools" \
    "POST" \
    "/api/llm/mcp" \
    '{
      "jsonrpc": "2.0",
      "method": "tools/list",
      "id": 1
    }' \
    "200" || true

# Test 3: MCP tool call (echo)
test_endpoint \
    "MCP Endpoint - Call echo tool" \
    "POST" \
    "/api/llm/mcp" \
    '{
      "jsonrpc": "2.0",
      "method": "tools/call",
      "params": {
        "name": "echo",
        "arguments": {"text": "Hello from test"}
      },
      "id": 2
    }' \
    "200" || true

# ============================================
# Section 2: Tool Calling Endpoints
# ============================================
echo -e "\n${BLUE}═══ Section 2: Tool Calling Endpoints ═══${NC}\n"

# Test 4: GET available tools
test_endpoint \
    "Chat Tools - GET available tools" \
    "GET" \
    "/api/ai/chat-with-tools" \
    "" \
    "200" || true

# Test 5: POST simple chat (no tools)
test_endpoint \
    "Chat Tools - Simple chat (no tools)" \
    "POST" \
    "/api/ai/chat-with-tools" \
    '{
      "message": "Hello, how are you?",
      "enableTools": false
    }' \
    "200" || true

# Test 6: POST with tools enabled (should call find_products)
test_endpoint \
    "Chat Tools - With tools enabled" \
    "POST" \
    "/api/ai/chat-with-tools" \
    '{
      "message": "Show me all products",
      "enableTools": true,
      "selectedTools": ["find_products"]
    }' \
    "200" || true

# ============================================
# Section 3: Streaming Tests
# ============================================
echo -e "\n${BLUE}═══ Section 3: Streaming Tests ═══${NC}\n"

# Test 7: Streaming chat endpoint
log_info "Test 7: Streaming chat (SSE)"
((TESTS_RUN++))

stream_response=$(curl -s -N \
    "${BASE_URL}/api/ai/chat/stream" \
    -H "Host: ${HOST}" \
    -H "Content-Type: application/json" \
    -d '{
      "message": "Count from 1 to 5 slowly",
      "conversationHistory": []
    }' \
    2>&1 | head -20)

if [[ "$stream_response" == *"data:"* ]]; then
    log_success "Streaming chat: Received SSE data"
    echo "  First 5 lines:"
    echo "$stream_response" | head -5 | sed 's/^/    /'
else
    log_error "Streaming chat: No SSE data received"
    echo "  Response: ${stream_response:0:150}"
fi

# ============================================
# Section 4: Tool Execution Endpoint
# ============================================
echo -e "\n${BLUE}═══ Section 4: Tool Execution Endpoint ═══${NC}\n"

# Test 8: Execute tool directly
test_endpoint \
    "Tool Execute - find_products" \
    "POST" \
    "/api/ai/tools/execute" \
    '{
      "toolName": "find_products",
      "arguments": {
        "limit": 5
      }
    }' \
    "200" || true

# ============================================
# Section 5: Multiple Tool Calls
# ============================================
echo -e "\n${BLUE}═══ Section 5: Multiple Tool Calls ═══${NC}\n"

# Test 9: Multiple tools in one request
test_endpoint \
    "Chat Tools - Multiple tools" \
    "POST" \
    "/api/ai/chat-with-tools" \
    '{
      "message": "Show me products and pages",
      "enableTools": true,
      "selectedTools": ["find_products", "find_pages"]
    }' \
    "200" || true

# ============================================
# Section 6: Error Handling
# ============================================
echo -e "\n${BLUE}═══ Section 6: Error Handling ═══${NC}\n"

# Test 10: Invalid tool name
test_endpoint \
    "Tool Execute - Invalid tool name" \
    "POST" \
    "/api/ai/tools/execute" \
    '{
      "toolName": "nonexistent_tool",
      "arguments": {}
    }' \
    "404" || true

# Test 11: Missing required field
test_endpoint \
    "Chat Tools - Missing message" \
    "POST" \
    "/api/ai/chat-with-tools" \
    '{
      "enableTools": false
    }' \
    "400" || true

# ============================================
# Summary
# ============================================
echo ""
echo "=================================================="
echo "  Test Summary"
echo "=================================================="
echo "Total Tests Run: $TESTS_RUN"
echo -e "${GREEN}Tests Passed: $TESTS_PASSED${NC}"
echo -e "${RED}Tests Failed: $TESTS_FAILED${NC}"

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "\n${GREEN}✓ All tests passed!${NC}"
    exit 0
else
    echo -e "\n${RED}✗ Some tests failed${NC}"
    exit 1
fi
