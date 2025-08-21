# Validador RIPS - Sistema de Validación de Archivos RIPS

## Overview

This is a RIPS (Registro Individual de Prestación de Servicios de Salud) file validator application for Colombian healthcare billing compliance. The system validates JSON files against RIPS specifications defined in Resoluciones 2275 and 2804 de 2023. It features a React frontend with real-time validation feedback and a Node.js/Express backend for data persistence.

The application provides file upload capabilities, real-time validation with detailed error reporting, a JSON viewer with syntax highlighting, validation history tracking, and export functionality for validation results.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development and building
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent, accessible interfaces
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **State Management**: TanStack Query for server state management and React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation schemas

### Backend Architecture
- **Runtime**: Node.js with Express.js framework using ES modules
- **Database ORM**: Drizzle ORM configured for PostgreSQL with migrations
- **Validation**: Zod schemas for request/response validation and type safety
- **Session Storage**: In-memory storage implementation with interface for easy database integration
- **Development**: Hot reload with Vite integration and structured error handling

### Data Storage Solutions
- **Database**: PostgreSQL configured through Drizzle ORM
- **Connection**: Neon Database serverless connection via environment variable
- **Schema Management**: Drizzle migrations with shared schema definitions
- **Local Storage**: Browser localStorage for validation history and user preferences

### Authentication and Authorization
- **Current Implementation**: Basic user schema defined but not actively used
- **Storage**: User credentials stored with bcrypt-ready structure
- **Session Management**: Connect-pg-simple for PostgreSQL session storage (configured but not implemented)

### RIPS Validation Engine
- **Core Logic**: Custom validation engine implementing Colombian healthcare regulations
- **Validation Rules**: 
  - Mandatory field validation (numeroFactura, fechaEmision, valorNeto, servicios, prestador, usuario)
  - Format validation for invoice numbers, dates, and numeric values
  - RIPS-specific business rules compliance
- **Error Reporting**: Detailed error messages with line numbers and severity levels (error/warning)
- **Real-time Feedback**: Progressive validation with step-by-step feedback

### File Processing System
- **Upload Handling**: Drag-and-drop interface with file type validation
- **JSON Processing**: Parse and validate JSON structure before RIPS validation
- **Viewer Integration**: Syntax-highlighted JSON display with error line highlighting
- **Export Capabilities**: Generate validation reports in multiple formats

## External Dependencies

### Core Framework Dependencies
- **@tanstack/react-query**: Server state management and caching
- **drizzle-orm**: Type-safe SQL query builder and ORM
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **wouter**: Lightweight routing library for React

### UI and Styling Dependencies
- **@radix-ui/***: Headless UI primitives for accessibility and keyboard navigation
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant API for component styling
- **lucide-react**: Icon library for consistent iconography

### Development Dependencies
- **vite**: Fast build tool and development server
- **typescript**: Type safety and enhanced developer experience
- **eslint**: Code linting and quality enforcement
- **@replit/vite-plugin-***: Replit-specific development enhancements

### Validation and Data Processing
- **zod**: Runtime type validation and schema parsing
- **drizzle-zod**: Integration between Drizzle ORM and Zod schemas
- **react-hook-form**: Form state management and validation
- **@hookform/resolvers**: Zod resolver for React Hook Form

### Utility Libraries
- **date-fns**: Date manipulation and formatting
- **clsx**: Conditional className utility
- **nanoid**: Unique ID generation
- **embla-carousel-react**: Carousel/slider functionality