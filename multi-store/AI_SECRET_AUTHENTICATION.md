# AI System Authentication with PAYLOAD_AI_SECRET

## Overview

The MCP endpoint (`/api/llm/[transport]`) now supports **system-level authentication** using the `PAYLOAD_AI_SECRET` environment variable. This allows external AI systems and automated tools to bypass normal Payload CMS access control by providing a secret token.

## 🔑 Key Features

- **Token-Based Authentication**: Pass `PAYLOAD_AI_SECRET` in request headers for system access
- **Override Access Control**: System-level requests bypass Payload's access control rules
- **Dual Authentication**: Falls back to normal Payload session authentication if no AI token provided
- **Secure**: Token must match the environment variable exactly
- **Audit Trail**: All system-level access is logged to console

## 🚀 Setup

### 1. Environment Variable

Add to your `.env` file:

```bash
PAYLOAD_AI_SECRET=your-super-secret-token-here
```

⚠️ **Security Note**: Use a strong, randomly generated token. This token grants full system access!

```bash
# Generate a secure token
openssl rand -hex 32
```

### 2. Request Headers

Include the token in one of these headers:

- `X-AI-Access: your-super-secret-token-here`
- `X-AI-Secret: your-super-secret-token-here`

## 📡 How It Works

### Authentication Flow

```
Request → Check Headers → Token Match?
                              ↓
                    Yes ─────┴───── No
                     ↓               ↓
            System Access    Payload Session Auth
            (isSuperAdmin)   (Normal Access Control)
```

### System Access Features

When authenticated with `PAYLOAD_AI_SECRET`:

1. **Override Access**: All Payload operations use `overrideAccess: true`
2. **No User Required**: Operations don't need a logged-in user
3. **Full Permissions**: Can read/write any collection regardless of access rules
4. **Tenant Bypass**: Can access data across all tenants

### Code Example

```typescript
// In tool handlers (toolGenerator.ts)
const result = await payload.find({
  collection: 'products',
  where: { status: 'published' },
  user: context.authInfo.user, // undefined for system access
  overrideAccess: context.authInfo.isSuperAdmin || false, // true for system access
});
```

## 🧪 Testing

### Using curl

```bash
# Test with AI secret
curl http://localhost:3000/api/llm/mcp \
  -H "X-AI-Access: your-super-secret-token-here" \
  -H "Content-Type: application/json"

# Expected response: MCP server info + tools list
```

### Using MCP Inspector

```bash
# Start MCP Inspector with custom headers
npx @modelcontextprotocol/inspector \
  http://localhost:3000/api/llm/mcp \
  --header "X-AI-Access: your-super-secret-token-here"
```

### Test Tool Execution

```bash
# Find products (would normally require auth)
curl -X POST http://localhost:3000/api/llm/mcp \
  -H "X-AI-Access: your-super-secret-token-here" \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "tools/call",
    "params": {
      "name": "find_products",
      "arguments": {
        "limit": 10
      }
    },
    "id": 1
  }'
```

## 🔒 Security Considerations

### Best Practices

1. **Strong Token**: Use at least 32 characters of random data
2. **Environment Variable**: Never commit `PAYLOAD_AI_SECRET` to git
3. **Rotate Regularly**: Change the token periodically
4. **Monitor Usage**: Check logs for system-level access
5. **Restrict Network**: Use firewall rules to limit who can access the endpoint

### Production Recommendations

```bash
# .env.production (example - never commit this!)
PAYLOAD_AI_SECRET=a8f3d2c9e1b4f6a7d2e9c3b8f1a4d7e2c6b9f3a8d2e7c1b5f9a3d6e2c8b4f1a7

# Consider additional security layers:
# - IP allowlist for AI system access
# - Rate limiting
# - Audit logging to database
# - Alerting on suspicious patterns
```

### What Gets Logged

Console output for system-level access:

```
[MCP Auth] AI system access granted with PAYLOAD_AI_SECRET
[MCP Auth] Invalid AI access token provided
```

## 📚 API Reference

### Type Definitions

```typescript
// Extended auth info with system flag
interface ExtendedAuthInfo extends AuthInfo {
  user?: TypedUser;              // Payload user (undefined for system)
  permissions?: SanitizedPermissions; // Payload permissions
  isSuperAdmin?: boolean;         // System-level access flag
}

// Auth info returned for system access
const systemAuthInfo: ExtendedAuthInfo = {
  token: aiAccessToken,
  clientId: "system-ai",
  scopes: ["*"],
  isSuperAdmin: true,
};
```

### Tool Operations with System Access

All generated tools support system access:

- ✅ `find_products` - Find with overrideAccess
- ✅ `get_products` - Get by ID with overrideAccess
- ✅ `create_products` - Create with overrideAccess
- ✅ `update_products` - Update with overrideAccess
- ✅ `delete_products` - Delete with overrideAccess

Same for `pages`, `posts`, and any other configured collections.

## 🎯 Use Cases

### External AI Agents

```python
# Python AI agent accessing CMS
import requests

headers = {
    "X-AI-Access": "your-super-secret-token-here",
    "Content-Type": "application/json"
}

# List all products
response = requests.post(
    "http://localhost:3000/api/llm/mcp",
    headers=headers,
    json={
        "jsonrpc": "2.0",
        "method": "tools/call",
        "params": {
            "name": "find_products",
            "arguments": {"limit": 100}
        },
        "id": 1
    }
)

products = response.json()["result"]["docs"]
```

### Automated Content Generation

```javascript
// Node.js script for automated content creation
const axios = require('axios');

const mcpClient = axios.create({
  baseURL: 'http://localhost:3000/api/llm',
  headers: {
    'X-AI-Access': process.env.PAYLOAD_AI_SECRET,
    'Content-Type': 'application/json'
  }
});

async function createBlogPost(title, content) {
  const response = await mcpClient.post('/mcp', {
    jsonrpc: '2.0',
    method: 'tools/call',
    params: {
      name: 'create_posts',
      arguments: {
        title: title,
        content: content,
        status: 'draft'
      }
    },
    id: Date.now()
  });
  
  return response.data.result;
}
```

### Data Synchronization

```bash
#!/bin/bash
# Sync products from external system

PAYLOAD_AI_SECRET="your-super-secret-token-here"
API_URL="http://localhost:3000/api/llm/mcp"

# Fetch products from external API
EXTERNAL_PRODUCTS=$(curl -s https://external-api.com/products)

# Create each product in CMS
echo "$EXTERNAL_PRODUCTS" | jq -c '.[]' | while read product; do
  curl -X POST "$API_URL" \
    -H "X-AI-Access: $PAYLOAD_AI_SECRET" \
    -H "Content-Type: application/json" \
    -d "{
      \"jsonrpc\": \"2.0\",
      \"method\": \"tools/call\",
      \"params\": {
        \"name\": \"create_products\",
        \"arguments\": $product
      },
      \"id\": $(date +%s)
    }"
done
```

## 🛠️ Troubleshooting

### Issue: "Unauthorized - authentication required"

**Cause**: Token not provided or doesn't match

**Solution**: 
1. Check token is in request headers
2. Verify token matches `PAYLOAD_AI_SECRET` exactly
3. Check console logs for authentication messages

### Issue: Access control still blocking operations

**Cause**: `overrideAccess` not being applied

**Solution**: 
1. Verify `context.authInfo.isSuperAdmin` is `true`
2. Check tool handler passes `overrideAccess` parameter
3. Ensure using latest version of tool generator

### Issue: Token visible in logs

**Cause**: Token being logged accidentally

**Solution**: 
1. Never log the full token value
2. Use `[REDACTED]` or token preview (`xxx...xxx`)
3. Review logging configuration

## 📊 Monitoring

### Recommended Logging

```typescript
// In production, add detailed logging
if (context.authInfo.isSuperAdmin) {
  console.log('[Audit] System access used', {
    tool: toolName,
    collection: collectionSlug,
    operation: operation,
    timestamp: new Date().toISOString(),
    // Don't log the token itself!
  });
}
```

### Metrics to Track

- Number of system-level requests per hour
- Failed authentication attempts
- Tool usage by system vs user
- Access patterns and anomalies

## 🔄 Migration from User-Based Auth

### Before (User Required)

```typescript
handler: async (args, context) => {
  if (!context.authInfo?.user) {
    return { error: "Unauthorized" };
  }
  
  return await payload.find({
    collection: 'products',
    user: context.authInfo.user,
  });
}
```

### After (System + User Support)

```typescript
handler: async (args, context) => {
  // Allow system OR user authentication
  if (!context.authInfo?.user && !context.authInfo?.isSuperAdmin) {
    return { error: "Unauthorized" };
  }
  
  return await payload.find({
    collection: 'products',
    user: context.authInfo.user, // undefined for system
    overrideAccess: context.authInfo.isSuperAdmin || false,
  });
}
```

## 🎓 Advanced Topics

### Custom Tool with System Access

```typescript
// In mcpPlugin config
customTools: [
  {
    name: 'bulk_update_status',
    description: 'Update status for multiple products',
    schema: {
      ids: z.array(z.string()),
      status: z.enum(['draft', 'published', 'archived'])
    },
    handler: async (args, context) => {
      // System access required for bulk operations
      if (!context.authInfo.isSuperAdmin) {
        return { error: 'System access required for bulk operations' };
      }
      
      const updates = await Promise.all(
        args.ids.map(id => 
          context.payload.update({
            collection: 'products',
            id,
            data: { status: args.status },
            overrideAccess: true,
          })
        )
      );
      
      return { success: true, updated: updates.length };
    }
  }
]
```

### Rate Limiting by Auth Type

```typescript
// Different rate limits for system vs user
const rateLimit = context.authInfo.isSuperAdmin 
  ? 1000 // requests per hour
  : 100;  // requests per hour
```

## 📖 Related Documentation

- [MCP Plugin Integration](./MCP_PLUGIN_INTEGRATION_SUMMARY.md)
- [AI Chat Tools Integration](./AI_CHAT_TOOLS_INTEGRATION_GUIDE.md)
- [Testing Guide](./TESTING_GUIDE.md)
- [Project Status](./PROJECT_STATUS.md)

## 🤝 Support

For issues or questions about system authentication:

1. Check this documentation
2. Review console logs for authentication messages
3. Test with curl before using in code
4. Verify environment variable is set correctly
