# Header & Footer Design System

A modular header and footer system for the multi-store application that allows tenants to select from multiple design variants through the admin interface.

## Architecture

### Design Components

**Header Designs** (`/components/tenant/header/designs/`)
- `modern.tsx` - NextUI Navbar with responsive menu, brand logo, and navigation items
- `simple.tsx` - Clean header with backdrop blur and horizontal navigation
- `minimal.tsx` - Text-only header with basic navigation links

**Footer Designs** (`/components/tenant/footer/designs/`)
- `lessLinks.tsx` - Feature-rich footer with social links, contact info, and navigation
- `fullColumns.tsx` - Grid-based footer with multiple content columns
- `simple.tsx` - Minimal footer with basic links and copyright

### Configuration Fields

**Modular Field Configuration** (`/collections/Tenants/fields/`)
- `siteSettings.ts` - Site name, description, logo, theme, and maintenance mode
- `headerSettings.ts` - Header design selection and conditional field rendering
- `footerSettings.ts` - Footer design selection with design-specific options
- `pageSettings.ts` - SEO settings and layout preferences

### Main Components

**TenantHeader** (`/components/tenant/TenantHeader.tsx`)
- Renders the appropriate header design based on tenant configuration
- Passes tenant data and header settings to selected design component

**TenantFooter** (`/components/tenant/TenantFooter.tsx`) 
- Renders the appropriate footer design based on tenant configuration
- Passes tenant data and footer settings to selected design component

## Usage

### Admin Configuration
1. Navigate to Tenants collection in admin panel
2. Select "Header" tab to configure header design and settings
3. Select "Footer" tab to configure footer design and settings
4. Design-specific fields are shown/hidden based on selected design

### Design Selection
- Header designs: `"modern"`, `"simple"`, `"minimal"`
- Footer designs: `"lessLinks"`, `"fullColumns"`, `"simple"`

### Component Props Interface

```typescript
interface HeaderProps {
  header: HeaderSettings;
  tenant: TenantConfig;
}

interface FooterProps {
  footer: FooterSettings;
  tenant: TenantConfig;
}
```

## Features

- **Conditional Fields**: Admin fields are shown/hidden based on design selection
- **Type Safety**: Full TypeScript support with proper interfaces
- **Responsive Design**: All designs work across desktop and mobile
- **NextUI Integration**: Modern designs use NextUI components
- **Modular Architecture**: Easy to add new designs or modify existing ones
- **Tenant Isolation**: Each tenant can have different header/footer configurations

## Adding New Designs

1. Create new design component in appropriate `designs/` folder
2. Add design option to field configuration in `fields/` folder
3. Add conditional fields for design-specific options
4. Update the main component to handle the new design case
5. Export from `index.ts` file

## Dependencies

- `@heroui/navbar`, `@heroui/button` - UI components
- `next/image` - Optimized images
- `react` - Component framework
- Custom `linkGroup` utility for link field configuration
