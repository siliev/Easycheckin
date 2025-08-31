# Overview

BG Host Manager is an AirBnB property management application designed for Bulgarian hosts to manage bookings, collect guest data for ESTI compliance, and generate required export reports. The system provides a complete booking lifecycle management solution with guest self-service forms and automated data collection workflows.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React + TypeScript**: Modern React application with TypeScript for type safety
- **Vite**: Fast build tool and development server for optimized performance
- **Wouter**: Lightweight client-side routing solution (34kb vs React Router's larger footprint)
- **TanStack Query**: Server state management with caching, synchronization, and background updates
- **shadcn/ui**: Comprehensive component library built on Radix UI primitives with Tailwind CSS
- **React Hook Form + Zod**: Form management with schema validation

## Backend Architecture
- **Express.js**: Node.js web framework handling API routes and middleware
- **TypeScript**: Type-safe server-side development
- **In-Memory Storage**: Currently uses MemStorage class for development/testing
- **RESTful API**: Clean API design with proper error handling and request logging
- **Shared Schema**: Common data types and validation schemas shared between frontend and backend

## Data Storage Solutions
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL dialect configuration
- **PostgreSQL**: Production database (configured but not yet implemented)
- **Neon Database**: Cloud PostgreSQL provider integration via `@neondatabase/serverless`
- **Session Management**: Prepared for PostgreSQL session storage using `connect-pg-simple`

## Database Schema Design
- **Bookings Table**: Core booking information including provider details, guest counts, pricing, dates, and unique guest link tokens
- **Guests Table**: Individual guest information for ESTI compliance including nationality-specific fields (citizenship for Bulgarians, passport details for internationals)
- **Foreign Key Relations**: Guests linked to bookings via `bookingId` reference

## Authentication & Authorization
- **Token-Based Access**: Guest forms accessed via unique, secure tokens
- **No Traditional Auth**: Current system doesn't require user accounts - focuses on booking/guest workflows
- **Session Storage Ready**: Infrastructure prepared for session management when needed

## Key Features & Workflows
- **Booking Management**: Create, view, and track AirBnB bookings with financial details
- **Guest Data Collection**: Self-service forms for guests to submit required information
- **ESTI Compliance**: Structured data collection meeting Bulgarian tourism requirements
- **Export Functionality**: Generate reports for regulatory submission
- **Responsive Design**: Mobile-friendly interface for guest form completion

## UI/UX Architecture
- **Design System**: Consistent styling using CSS custom properties and Tailwind CSS
- **Accessibility**: Built on Radix UI primitives ensuring ARIA compliance
- **Component Composition**: Reusable UI components with proper prop interfaces
- **Theme Support**: Light/dark mode ready with CSS variable architecture

# External Dependencies

## Database & Storage
- **Neon Database**: Serverless PostgreSQL hosting (`@neondatabase/serverless`)
- **Drizzle**: Database ORM and migration toolkit (`drizzle-orm`, `drizzle-kit`)

## UI & Styling
- **Radix UI**: Accessible component primitives (multiple `@radix-ui/*` packages)
- **Tailwind CSS**: Utility-first CSS framework with PostCSS processing
- **Lucide Icons**: Modern icon library for consistent iconography
- **Google Fonts**: Custom font loading (Inter, Architects Daughter, DM Sans, Fira Code, Geist Mono)

## Development & Build Tools
- **Vite**: Frontend build tool with React plugin
- **ESBuild**: Fast JavaScript bundler for production builds
- **TypeScript**: Language support and type checking
- **PostCSS**: CSS processing with Autoprefixer

## Form & Data Management
- **React Hook Form**: Form state management (`react-hook-form`)
- **Hookform Resolvers**: Schema validation integration (`@hookform/resolvers`)
- **Zod**: Runtime type validation and schema parsing
- **TanStack Query**: Server state management and caching

## Utility Libraries
- **date-fns**: Date manipulation and formatting
- **clsx & class-variance-authority**: Conditional CSS class management
- **nanoid**: Unique ID generation for secure tokens

## Replit Integration
- **Development Tools**: Replit-specific plugins for error handling and project mapping
- **Banner Integration**: Development environment indicators