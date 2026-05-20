# Tenant theming

Server-side tenant settings and theme application flow:

1. `TenantSettingsProvider` (server component) reads the request host headers, resolves tenant by domain (or optional slug), and fetches minimal settings via the cached helper `getCachedTenantSettings()`.
2. Extracted theme (if any) is passed to the client `ThemeApplier` which synchronously applies it with `useLayoutEffect` to avoid FOUC.
3. Downstream children render already within the correct theme.

Cache invalidation: revalidate by calling `revalidateTag('tenant_settings_<domain|slug>')` after tenant updates.

Legacy `ThemeGate` (client fetch) was removed in favor of this zero-roundtrip approach.

## Debugging
Set `DEBUG_TENANT=1` to log resolved tenant, theme, and maintenance flag in the server console for each request.

## Hooks
The `afterChange` hook on the Tenants collection triggers revalidation for previous and new domain/slug identifiers to ensure fresh settings.
