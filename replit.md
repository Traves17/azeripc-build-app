# Overview

This is a PC Builder application for the Azerbaijan market that helps users configure and price computer builds with real-time pricing data from local stores. The application is built as a full-stack web app with a React frontend and Express backend, featuring component browsing, build configuration, power consumption calculation, and WhatsApp integration for order placement.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The client is built with **React 18** using **TypeScript** and **Vite** as the build tool. The UI framework is **shadcn/ui** with **Tailwind CSS** for styling, following a component-based architecture pattern.

**State Management**: Uses **Zustand** for build state management with persistence to localStorage, allowing users to maintain their PC builds across sessions.

**Routing**: Implements client-side routing with **wouter** for lightweight navigation between component categories and build pages.

**Data Fetching**: **TanStack Query** (React Query) handles server state management, caching, and data synchronization with 5-minute stale times for component data.

**Key Frontend Components**:
- Component browsing by category (CPU, GPU, RAM, etc.)
- Build configuration with drag-and-drop component selection
- Real-time price and power consumption calculations
- WhatsApp integration for order placement

## Backend Architecture

The server uses **Express.js** with **TypeScript**, implementing a RESTful API pattern. The architecture supports both development and production modes with integrated Vite middleware for development.

**Data Layer**: Currently uses an in-memory storage implementation (`MemStorage`) that can be easily swapped for database persistence. The storage interface (`IStorage`) abstracts data operations for components, builds, and users.

**Services Architecture**:
- **PriceScraper**: Handles real-time price collection from Azerbaijan retail websites
- **PowerCalculator**: Computes power consumption and PSU recommendations
- **Storage Layer**: Abstracted interface for data persistence

**API Endpoints**:
- `GET /api/components` - Component listing with optional type filtering
- `GET /api/components/:id` - Individual component details
- `POST /api/components/update-prices` - Manual price update trigger

## Database Design

The application uses **Drizzle ORM** with **PostgreSQL** as the target database. The schema defines three main entities:

**Components Table**: Stores PC components with specifications, pricing ranges, and availability status. Uses JSONB for flexible specification storage.

**Builds Table**: Stores user build configurations with component selections, total pricing, and power consumption data.

**Users Table**: Basic user authentication structure with username/password.

The schema uses UUID primary keys and JSONB fields for flexible data storage, particularly useful for component specifications that vary significantly between component types.

## Authentication & Authorization

Currently implements a basic user system with username/password authentication. The session management is prepared but not fully implemented in the current codebase.

## Real-time Pricing System

The application features a sophisticated price scraping system that collects real-time pricing data from Azerbaijan retail websites. The scraper handles multiple component categories and normalizes pricing data for consistent display.

**Scraping Strategy**: Uses Axios with realistic browser headers and implements proper rate limiting and error handling. The system can handle both individual component lookups and bulk price updates.

**Price Management**: Components store both minimum and maximum price ranges, allowing users to see price variability across different retailers.

# External Dependencies

## Core Framework Dependencies

- **React 18** with TypeScript for the frontend framework
- **Express.js** for the backend API server
- **Vite** for build tooling and development server
- **Node.js** runtime environment

## Database & ORM

- **PostgreSQL** as the primary database (configured via Drizzle)
- **Drizzle ORM** for type-safe database operations
- **@neondatabase/serverless** for cloud database connectivity

## UI & Styling

- **Tailwind CSS** for utility-first styling
- **shadcn/ui** component library built on Radix UI primitives
- **Radix UI** for accessible component foundations
- **Lucide React** for consistent iconography

## State Management & Data Fetching

- **TanStack Query** for server state management and caching
- **Zustand** for client-side state management with persistence
- **Axios** for HTTP client operations

## Development & Build Tools

- **TypeScript** for type safety across the stack
- **ESBuild** for production server bundling
- **PostCSS** with Autoprefixer for CSS processing

## External Service Integrations

- **WhatsApp Business API** for order placement and customer communication
- **Web Scraping** from Azerbaijan retail websites (tap.az, other local retailers)
- **Cheerio** for HTML parsing in price scraping operations

## Replit-Specific Integration

- **@replit/vite-plugin-runtime-error-modal** for development error handling
- **@replit/vite-plugin-cartographer** for Replit-specific development tools

The application is designed to be deployment-ready on Replit with proper environment variable configuration for database connections and external service credentials.