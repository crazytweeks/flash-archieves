#!/bin/bash
# Interactive Tool Testing Script
# Allows you to test individual tools interactively

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

API_URL="http://localhost:3000/api/ai/chat-with-tools"

echo -e "${BLUE}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║            Interactive MCP Tool Testing                        ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════════╝${NC}\n"

# Check if jq is available
if ! command -v jq &> /dev/null; then
  echo -e "${YELLOW}⚠ jq not installed (optional, for pretty JSON)${NC}"
  echo -e "${YELLOW}  Install: sudo pacman -S jq (Arch) or sudo apt install jq (Ubuntu)${NC}\n"
fi

# Function to list available tools
list_tools() {
  echo -e "${CYAN}Fetching available tools...${NC}\n"
  
  local response=$(curl -s "$API_URL")
  
  if command -v jq &> /dev/null; then
    echo "$response" | jq -r '.tools[] | "[\(.name)]"' | nl
    echo ""
    echo -e "${GREEN}Total: $(echo "$response" | jq '.tools | length') tools${NC}\n"
  else
    echo "$response" | grep -o '"name":"[^"]*"' | cut -d'"' -f4 | nl
  fi
}

# Function to test a tool
test_tool() {
  local message=$1
  local tools=$2
  
  echo -e "${CYAN}Testing with:${NC}"
  echo -e "  Message: ${YELLOW}${message}${NC}"
  echo -e "  Tools: ${YELLOW}${tools}${NC}\n"
  
  # Build tools array
  local tools_json=$(echo "$tools" | jq -R 'split(",") | map(gsub("^\\s+|\\s+$"; ""))' 2>/dev/null)
  if [ -z "$tools_json" ]; then
    # Fallback if jq not available
    tools_json="[\"$tools\"]"
  fi
  
  # Build request
  local request=$(cat <<EOF
{
  "message": "${message}",
  "enableTools": true,
  "selectedTools": ${tools_json},
  "conversationHistory": []
}
EOF
)

  echo -e "${CYAN}Sending request...${NC}\n"
  
  # Make request
  local response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL" \
    -H "Content-Type: application/json" \
    -d "$request")
  
  local http_code=$(echo "$response" | tail -n1)
  local body=$(echo "$response" | head -n-1)
  
  echo -e "${CYAN}Response (HTTP ${http_code}):${NC}\n"
  
  if command -v jq &> /dev/null; then
    echo "$body" | jq '.'
  else
    echo "$body" | head -c 500
    echo -e "\n..."
  fi
  
  echo -e "\n${CYAN}════════════════════════════════════════${NC}\n"
}

# Main menu
while true; do
  echo -e "${BLUE}Choose an option:${NC}"
  echo "1. List all available tools"
  echo "2. Quick test: Find products"
  echo "3. Quick test: Get store stats"
  echo "4. Quick test: List todos"
  echo "5. Quick test: Echo tool"
  echo "6. Quick test: Multiple tools (products + pages)"
  echo "7. Custom test (enter your own)"
  echo "8. Run all tools test suite"
  echo "9. Exit"
  echo ""
  read -p "Enter choice (1-9): " choice
  echo ""
  
  case $choice in
    1)
      list_tools
      ;;
    2)
      test_tool "Show me all products, limit to 5" "find_products"
      ;;
    3)
      test_tool "What are the store statistics?" "get_store_stats"
      ;;
    4)
      test_tool "Show me all todos" "get_todos"
      ;;
    5)
      test_tool "Echo this message back to me" "echo"
      ;;
    6)
      test_tool "Show me products and pages" "find_products,find_pages"
      ;;
    7)
      echo -e "${CYAN}Enter your test details:${NC}"
      read -p "Message: " custom_message
      read -p "Tools (comma-separated): " custom_tools
      test_tool "$custom_message" "$custom_tools"
      ;;
    8)
      echo -e "${CYAN}Running comprehensive test suite...${NC}\n"
      ./scripts/test-all-tools.sh
      echo ""
      ;;
    9)
      echo -e "${GREEN}Goodbye!${NC}\n"
      exit 0
      ;;
    *)
      echo -e "${RED}Invalid choice. Please try again.${NC}\n"
      ;;
  esac
done
