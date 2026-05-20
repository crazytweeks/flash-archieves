# Changelog

All notable changes to this project will be documented in this file.

## [0.0.1+beta.6] - 2026-01-24

### Changed
- **Repository Restructure**: Preparing for monorepo migration to Nx workspace
- **Development Workflow**: Updated development setup for multi-platform architecture
- **Documentation**: Updated README for upcoming monorepo structure

### Technical
- Version bump in preparation for Nx monorepo conversion
- Repository cleanup and branch archival process initiated

## [0.0.1+beta.5] - 2026-01-22

### Added
- **Legal & Policy Management System**: Complete CMS-driven policy pages at `/static/multisofts/policies/[slug]`
  - Privacy Policy
  - Terms & Conditions
  - Warranty Policy
  - Return Policy
  - Delivery Policy
  - Payment Policy
  - Cookie Policy
  - Grievance Redressal
- **Policies Collection**: New Payload CMS collection for managing legal documents
- **Policy Seeding Script**: `seedPolicies.ts` for initial content population
- **Contact Leads Collection**: New collection for storing contact form submissions
- **New Components**:
  - `ContactFunnel`: Multi-step contact form
  - `HoursBlock`: Business hours display
  - `LocationBlock`: Location information with map
  - `TeamGrid`: Team member showcase
  - `GoogleMap`: Embedded Google Maps component

### Changed
- **RichText Component**: Temporarily disabled with TODO comments due to Lexical compatibility issues
  - Policy pages now use plain HTML/JSX components
  - Marked for future implementation with better compatibility
- **Turbopack Disabled**: Switched to webpack for better module resolution
- **CMSLink Simplified**: Removed HeroUI Button dependency, now uses only Next.js Link
- **Footer Links**: Updated to point to new dynamic policy routes
- **Component Architecture**: Improved server/client component separation

### Fixed
- **Build Errors**: Resolved 'client-only' import errors by properly marking client components
- **Module Resolution**: Fixed ESM/CJS interop issues with Payload libraries

### Removed
- **Temporary Files**: Cleaned up instruction markdown files from project root
- **Old Static Policy Pages**: Removed deprecated static policy folders

## [0.0.1+beta.4] - 2026-01-22

### Fixed
- **RichText Runtime Error**: Resolved "Element type is invalid" error in the Lexical renderer by refactoring naming conflicts and ensuring explicit imports.
- **Content Rendering**: Correctly integrated the `RichTextRenderer` in `ContentBlock` and Policy pages.

### Changed
- **Consolidated Policy Routing**: Moved policy routes to `/static/multisofts/policies/[slug]` for better structure.
- **Footer Updates**: Re-routed all policy links to the new CMS-driven paths.

### Removed
- **Project Bloat**: Deleted all temporary instruction and plan markdown files from the project root.

## [0.0.1+beta.3] - 2026-01-22

### Added
- **Legal & Policy Engine**: Implemented a dynamic policy management system using Payload CMS.
- **Dynamic Policy Routes**: New routes at `/static/multisofts/policies/[slug]` that render CMS-driven blocks.
- **Contact Funnel**: High-conversion, intent-aware contact funnel with conditional lead capture and auto-routing via query parameters.
- **CMS Seeding**: Automated script to migrate archive policies into Payload CMS.
- **RichText Renderer**: Integrated a robust renderer for Lexical JSON content from Payload.

### Changed
- **Footer Navigation**: Updated all legal links to use the new CMS-driven dynamic routes.
- **Project Structure**: Consolidated policy routes under the `static/multisofts` group.

### Removed
- **Deprecated Docs**: Removed temporary implementation plans, absolute markdown files, and submission reports to keep the production repo clean.

## [0.0.1+beta.2] - 2026-01-21

### Changed
- **Linting & UI Fixes**: Major cleanup of codebase with extensive linting and UI refinements across the application.
- **RBAC Plugin**: Improved configuration and type safety for the `payloadRBAC` plugin.
- **Dependencies**: Updated `better-auth`, `framer-motion`, and other core dependencies.
- **Project Rules**: Added `PROJECT_RULES.md` for better development standards.

## [0.0.1-beta.1] - 2026-01-15

### Added
- **Multisoft Solutions Branding**: Completely transformed the site with corporate branding, including Tech Blue and Flush Orange color schemes.
- **Shop Product Pages**: Implemented dynamic routes at `/static/multisofts/shop/[slug]` for refurbished hardware stock.
- **Centralized Product Data**: Added `src/data/products.data.ts` to manage inventory specs and pricing.
- **Product Detail Component**: New premium component for hardware specifications and trust signals.
- **UI Animations**: Integrated `animate-slide-up` transitions across core site sections.
- **Legal Pages**: Added Privacy Policy, Terms of Service, and Return Policy.

### Changed
- **Metadata Migration**: Moved from placeholder `SEOHead` component to Next.js Metadata API for improved production SEO.
- **Header & Footer**: Refactored for Multisoft-specific navigation and contact info.
- **Contact Page**: Redesigned for better alignment and mobile responsiveness.
- **Hero Section**: Cleaned up technical status placeholders to focus on service-oriented CTAs.

### Fixed
- Contact page responsiveness and element overlap on mobile devices.
- CTA button navigation in the Hero section.
- Fixed missing React import in the shop page causing build failures.

## [0.0.1-alpha] - 2026-01-01
- Initial template setup with Payload 3.0 and HeroUI.
