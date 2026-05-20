# Multi-Store App

Next.js + Payload CMS storefront and admin for a multi-tenant e‑commerce and inventory system. Features block-based page rendering, shopping cart, payment processing, and comprehensive tenant management.

## Prerequisites
- Node.js/Bun installed (this repo uses Bun)
- MongoDB for Payload CMS data storage
- Redis for caching (optional but recommended)
- S3-compatible storage for media (MinIO/AWS S3)
- SMTP server for email notifications
- Root `.env` with required configuration

## Quick Start

### 1. Install Dependencies
```bash
# From repository root
bun install
```

### 2. Generate Types
```bash
# From apps/multi-store directory
cd apps/multi-store
bun run gen
```

### 3. Seed Countries (First Time)
```bash
# From repository root
bun run seed:countries
```

### 4. Start Development Server
```bash
# From apps/multi-store directory
bun run dev
```

Access the app at: `http://localhost:3000`

## Available Scripts

### Development
- `bun run dev` - Start Next.js dev server (Turbopack)
- `bun run dev:webpack` - Start with webpack (debugging)
- `bun run build` - Production build (Turbopack)
- `bun run start` - Start production server

### Code Quality
- `bun run gen` - Generate Payload types and import maps
- `bun run lint` - Lint with Biome
- `bun format:fix` - Auto-fix formatting issues

### Data Management
- `bun run seed:countries` - Seed countries collection
- `bun run payload` - Access Payload CLI

## Environment Configuration

### Required Variables
```bash
# Core
PAYLOAD_SECRET=your-secret-key-min-32-chars
NEXT_PUBLIC_SERVER_URL=http://localhost:3000
PAYLOAD_PUBLIC_SERVER_URL=http://localhost:3000

# Database
DATABASE_URI=mongodb://localhost:27017/flash-turbo-cms?authSource=admin

# Redis (optional)
REDIS_URL=redis://localhost:6379

# S3 Storage
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY_ID=minioadmin
S3_SECRET_ACCESS_KEY=minioadmin
S3_BUCKET=flash-turbo-cms
S3_REGION=us-east-1

# Email
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_USER=user
SMTP_PASS=password
SMTP_FROM="Flash Turbo CMS <noreply@flashturbo.com>"

# OpenAI (for AI Chat)
OPENAI_API_KEY=sk-...
```

See root `.env.example` for complete list.

## Key Features

### E-Commerce
- ✅ **Shopping Cart** - Guest and authenticated user carts with session persistence
- ✅ **Payment Processing** - Razorpay integration with order management
- ✅ **PDF Invoices** - Automated invoice generation and email delivery
- ✅ **Order Management** - Complete order lifecycle with status tracking
- ✅ **Address Management** - Countries, States, Cities with cascade dropdowns

### Content Management
- ✅ **Multi-Tenant** - Isolated data per tenant with domain-based routing
- ✅ **Block-Based Pages** - Flexible page builder with custom blocks
- ✅ **Product Catalog** - Products with variants, categories, brands
- ✅ **Media Library** - S3-based storage with image optimization
- ✅ **SEO Management** - Meta tags, sitemaps, structured data

### User Experience
- ✅ **Account Dashboard** - Order history, addresses, profile settings
- ✅ **AI Chat Assistant** - Integrated OpenAI-powered chat with MCP tools
- ✅ **Header/Footer System** - Multiple design variants per tenant
- ✅ **Responsive Design** - Mobile-first with HeroUI components
- ✅ **Cache Optimization** - Strategic caching with granular revalidation

### Manager Tools
- ✅ **Admin Panel** - Full Payload CMS admin interface
- ✅ **Task Management** - Projects and tasks with colored status cells
- ✅ **Docs Portal** - Markdown documentation with Mermaid diagrams
- ✅ **Service Health** - Monitor MongoDB, Redis, S3, Email status

## Project Structure

```
apps/multi-store/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (storefront)/      # Customer-facing pages
│   │   ├── (manager)/         # Manager dashboard
│   │   └── (misc)/            # API routes, auth
│   ├── blocks/                # Payload CMS blocks
│   ├── collections/           # Payload collections
│   ├── components/            # React components
│   │   ├── ai/               # AI chat system
│   │   ├── cart/             # Shopping cart UI
│   │   ├── tenant/           # Tenant-specific components
│   │   └── ui/               # Reusable UI components
│   ├── lib/
│   │   ├── plugins/          # Payload plugins
│   │   │   ├── multiTenantPlugin.ts
│   │   │   └── razorpay/    # Payment integration
│   │   ├── pdf/             # PDF generation
│   │   ├── seed/            # Data seeders
│   │   └── helpers/         # Utility functions
│   └── providers/           # React context providers
├── public/                  # Static assets
├── resources/              # Data files (countries.json)
└── scripts/               # Utility scripts
```

## Documentation

### Implementation Guides
- [Cart & Payment System](../../docs/implementation/CART_PAYMENT_IMPLEMENTATION_v1.3.0.md)
- [Country Seeder & Admin Emails](../../docs/implementation/COUNTRIES_AND_ADMIN_EMAILS.md)
- [AI Chat System](../../docs/implementation/AI_CHAT_SYSTEM.md)
- [Cache Revalidation](../../docs/implementation/multi-host-cache-revalidation.md)
- [Migration Guide v1.3.0](../../docs/implementation/MIGRATION_GUIDE_v1.3.0.md)

### Configuration Guides
- [Multi-Host Cache Setup](../../docs/implementation/multi-host-cache-revalidation-setup.md)
- [Service Management](../../docs/implementation/service-management-complete.md)
- [Container Management](../../docs/CONTAINER_MANAGEMENT.md)
- [S3 Management](../../docs/S3_MANAGEMENT.md)

### Architecture
- [Project Overview](../../docs/project-overview.md)
- [Architecture Inventory](../../docs/architecture/architecture-inventory-overview.md)
- [Purchasing Flow](../../docs/architecture/architecture-purchasing-flow.md)
- [Stock Availability](../../docs/architecture/architecture-stock-availability.md)

## Current Release: v1.3.0

### Major Features
- Shopping cart with guest and authenticated user support
- Razorpay payment integration with order management
- PDF invoice generation with email delivery
- Admin email notifications for new orders
- Country, State, City collections with seeder
- Address management with cascade dropdowns
- Account settings with order history
- Complete cart migration from deprecated package

See [CHANGELOG.md](../../CHANGELOG.md) for complete release notes.

## Inventory CMS Roadmap

### Completed Phases
- ✅ Phase 0: Schema foundations (Products, Categories, Brands)
- ✅ Phase 1: E-commerce (Cart, Orders, Payments)
- ✅ Phase 2: Address Management (Countries, States, Cities)

### Upcoming Phases
- 🔄 Phase 3: Inventory Management (Stock, Warehouses, Bins)
- 🔄 Phase 4: Purchasing (Vendors, POs, GRN)
- 🔄 Phase 5: Stock Operations (Transfers, Adjustments)
- 🔄 Phase 6: Advanced Features (Serials, Batches, Reservations)

See [../../todo.md](../../todo.md) for detailed roadmap.

## Troubleshooting

### Build Errors
```bash
# Clear Next.js cache
rm -rf .next

# Regenerate types
bun run gen

# Rebuild
bun run build
```

### Database Connection Issues
```bash
# Test MongoDB connection
bun run test:mongo

# Check MongoDB is running
podman ps | grep mongo
```

### Service Health Check
```bash
# Test all services
bun run test:services
```

### Clear Cache
```bash
# Clear Redis cache
redis-cli FLUSHALL

# Or restart Redis
podman restart flash-turbo-redis
```

## Contributing

1. Create feature branch from `main`
2. Make changes with clear commit messages
3. Run `bun format:fix` before committing
4. Ensure `bun run build` succeeds
5. Update documentation as needed
6. Create pull request with description

## Support

- **Issues**: [GitHub Issues](https://github.com/crazytweeks/flash-turbo-cms/issues)
- **Documentation**: `docs/` directory
- **Examples**: `storage/` directory

## License

See [LICENSE](../../LICENSE) file for details.

## Project structure (high level)
- src/app/(frontend)/[slug]/(shop)/shop
- src/blocks (ShopBlocks, ProductBlocks, RenderBlocks)
- src/collections (Products, Inventory, etc.)
- src/globals (Shop)
- src/lib (collections registry, admin config, plugins)

## Dev notes
- Keep interactive UI in client components to avoid RSC boundary issues
- Payload queries use status filters (avoid deprecated fields)
- Prefer HeroUI components
- After editing collections/globals, run bun run gen to refresh types

## Docs
- Project documentation is located in the `../../docs` directory.
- See the [Documentation Index](../../README_INDEX.md) for a complete list of documents.

Docs portal UI:
- Browse all docs at http://localhost:3000/docs
- Mermaid supported for diagrams

Changelog: see ../../CHANGELOG.md

## Getting started quickly
1) bun run gen
2) bun run dev
3) Open http://localhost:3000 and Payload admin at /admin
4) Configure Shop global and add some Products/Items
