# Bigasan Inventory System

## Overview

This is a full-stack inventory management system for a rice (bigasan) trading business. The application tracks stock movements (purchases and sales), calculates profits, and manages profit distribution among three business partners (Bea, Steven, and PM). Built with React frontend and Express backend, using PostgreSQL for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system (CSS variables for theming)
- **Form Handling**: React Hook Form with Zod validation
- **Charts**: Recharts for dashboard visualizations

The frontend follows a pages-based structure with shared components. Key pages include:
- Dashboard (Home) - KPI cards and profit charts
- Stock Card - Transaction ledger with CRUD operations
- Settings - System configuration (initial budget)

### Backend Architecture
- **Framework**: Express 5 on Node.js
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints defined in shared route definitions
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Validation**: Zod schemas shared between client and server

The backend uses a storage abstraction layer (`IStorage` interface) implemented by `DatabaseStorage` class, allowing for potential swapping of data sources.

### Data Model
Core tables:
- `transactions` - Stock movements with cost/price tracking, profit calculations, and partner disbursement status
- `settings` - Key-value store for system configuration

### Build System
- **Development**: Vite dev server with HMR, proxied through Express
- **Production**: Vite builds static assets, esbuild bundles server code
- **Database Migrations**: Drizzle Kit with `db:push` command

### Shared Code
The `shared/` directory contains code used by both client and server:
- `schema.ts` - Drizzle table definitions and Zod insert schemas
- `routes.ts` - API route definitions with input/output types

## External Dependencies

### Database
- **PostgreSQL** - Primary data store, connected via `DATABASE_URL` environment variable
- **Drizzle ORM** - Type-safe database queries and schema management

### UI Libraries
- **Radix UI** - Accessible, unstyled component primitives
- **shadcn/ui** - Pre-styled component collection using Radix
- **Lucide React** - Icon library
- **Recharts** - Charting library for dashboard visualizations

### Key NPM Packages
- `@tanstack/react-query` - Async state management
- `react-hook-form` + `@hookform/resolvers` - Form state and validation
- `date-fns` - Date formatting utilities
- `zod` - Runtime type validation
- `class-variance-authority` + `clsx` + `tailwind-merge` - Styling utilities

### Development Tools
- **Vite** - Frontend build tool and dev server
- **esbuild** - Server bundling for production
- **TypeScript** - Type checking across the stack
- **Drizzle Kit** - Database migration tooling