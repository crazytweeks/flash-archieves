#!/usr/bin/env bash
#
# Quick MCP and AI Tool Testing
#
# Tests the core functionality without requiring authentication
#

set -uo pipefail

BASE_URL="${1:-http://localhost:3000}"

echo "=================================================="
echo "  Quick AI & MCP Test"
echo "=================================================="
echo "Base URL: $BASE_URL"
echo ""

# Test 1: List available tools from chat-with-tools endpoint
echo "══════════════════════════════════════════════════"
echo "Test 1: List Available Tools"
echo "══════════════════════════════════════════════════"
curl -s "${BASE_URL}/api/ai/chat-with-tools" \
  -H "Content-Type: application/json" | jq '.tools | length, .[0:3] | .[] | {name, description}' 2>/dev/null || echo "No tools or not JSON"

echo ""
echo "══════════════════════════════════════════════════"
echo "Test 2: Simple Chat (No Tools)"
echo "══════════════════════════════════════════════════"
curl -s "${BASE_URL}/api/ai/chat-with-tools" \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Say hello",
    "enableTools": false
  }' | jq '{success, content: .content[0:100]}' 2>/dev/null || echo "Failed or not JSON"

echo ""
echo "══════════════════════════════════════════════════"
echo "Test 3: Chat with Tools (Echo)"
echo "══════════════════════════════════════════════════"
curl -s "${BASE_URL}/api/ai/chat-with-tools" \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Echo this text: Hello World",
    "enableTools": true,
    "selectedTools": ["echo"]
  }' | jq '{success, content: .content[0:200], toolCalls: .toolCalls | length}' 2>/dev/null || echo "Failed or not JSON"

echo ""
echo "══════════════════════════════════════════════════"
echo "Test 4: Streaming Chat"
echo "══════════════════════════════════════════════════"
echo "Testing SSE endpoint..."
timeout 5 curl -s -N "${BASE_URL}/api/ai/chat/stream" \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Count to 3",
    "conversationHistory": []
  }' 2>&1 | head -10 || echo "Streaming test timed out or failed"

echo ""
echo "══════════════════════════════════════════════════"
echo "Test 5: Tool Execution (Direct)"
echo "══════════════════════════════════════════════════"
curl -s "${BASE_URL}/api/ai/tools/execute" \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "toolName": "echo",
    "arguments": {"text": "Direct tool execution test"}
  }' | jq '{success, result}' 2>/dev/null || echo "Failed or not JSON"

echo ""
echo "=================================================="
echo "  Tests Complete"
echo "=================================================="
