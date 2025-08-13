# Overview

GTA HomeDirect is a commission-free real estate marketplace designed specifically for the Greater Toronto Area (GTA). The platform enables direct connections between property buyers, sellers, landlords, and tenants without traditional brokerage services. Built as a full-stack web application, it features property listings management, real-time messaging, AI-powered price analysis, interactive mapping, and comprehensive admin controls. The application emphasizes cost savings by eliminating commission fees while providing modern tools for property transactions.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React 18** with TypeScript for type safety and modern development practices
- **Component Library**: Shadcn/ui components built on Radix UI primitives for consistent design
- **Styling**: Tailwind CSS with custom CSS variables for theming and responsive design
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for type-safe form processing
- **Real-time Features**: Socket.IO client for WebSocket connections and live messaging
- **Maps**: Leaflet.js integration with OpenStreetMap for property location visualization
- **Charts**: Chart.js for price analysis and market trend visualizations

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript throughout for consistent typing
- **API Design**: RESTful endpoints with JWT-based authentication
- **Real-time Communication**: WebSocket server using 'ws' library for live messaging
- **Security**: bcrypt for password hashing, JWT tokens for session management
- **Middleware**: Custom authentication middleware and request/response logging

## Data Storage
- **Primary Database**: Configured for PostgreSQL via Drizzle ORM
- **ORM**: Drizzle ORM with schema-first approach and type generation
- **Database Client**: Neon serverless PostgreSQL connector
- **Session Management**: PostgreSQL session store with connect-pg-simple
- **Schema Design**: Normalized relational structure for users, properties, messages, and conversations
- **Migrations**: Drizzle Kit for database schema migrations

## Authentication & Authorization
- **Strategy**: JWT-based authentication with Bearer tokens
- **Password Security**: bcrypt hashing with salt rounds
- **Role-based Access**: User and admin role differentiation
- **Session Storage**: Server-side session management
- **Route Protection**: Middleware-based authentication guards

## Development & Build Architecture
- **Build Tool**: Vite for fast development and optimized production builds
- **Module System**: ESM (ES Modules) throughout the application
- **Path Mapping**: Absolute imports with @ and @shared aliases
- **Development Server**: Hot module replacement with Vite middleware
- **Production Build**: esbuild for server bundling, Vite for client assets

# External Dependencies

## Database Services
- **Neon PostgreSQL**: Serverless PostgreSQL database hosting
- **Connection Pooling**: Built-in connection management via Neon serverless client

## Mapping & Location Services
- **OpenStreetMap**: Free tile service for interactive maps
- **Leaflet.js**: Open-source mapping library for map rendering and interaction
- **Geocoding**: Manual coordinate storage (lat/lng) for property locations

## Real-time Communication
- **WebSocket Protocol**: Native WebSocket implementation for real-time messaging
- **Socket.IO**: Fallback and enhanced WebSocket functionality

## Data Visualization
- **Chart.js**: Open-source charting library for price analysis and market trends
- **CDN Delivery**: Chart.js loaded via public CDN

## Development Tools
- **Replit Integration**: Replit-specific development tools and error handling
- **Vite Plugins**: Runtime error overlay and cartographer for development

## UI Components
- **Radix UI**: Headless component primitives for accessibility
- **Tailwind CSS**: Utility-first CSS framework
- **Embla Carousel**: Carousel functionality for image galleries
- **Lucide Icons**: Icon library for consistent iconography

## Validation & Forms
- **Zod**: Runtime type validation and schema definition
- **React Hook Form**: Form state management and validation
- **Date-fns**: Date manipulation and formatting utilities