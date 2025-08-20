# HelloBump - Smart Pregnancy Assistant

## Overview

HelloBump is a comprehensive pregnancy management application designed to support expectant mothers throughout their pregnancy journey. The app features a mobile-first design with a pink and white theme, providing a calm and nurturing experience. It includes an AI assistant called "SuperMom" that offers personalized pregnancy advice, along with comprehensive tracking tools for medications, sleep, diet, and health metrics.

The application supports two user types: patients (expectant mothers) and bystanders (partners, family members), each with tailored interfaces and functionality. The app emphasizes ease of use with a collapsible profile-based navigation system instead of traditional navigation bars.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom pink-themed color palette and CSS variables
- **State Management**: TanStack React Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Authentication**: Replit Auth integration with OpenID Connect
- **Session Management**: Express sessions with PostgreSQL storage
- **AI Integration**: OpenAI GPT-4o for the SuperMom assistant
- **File Handling**: Multer for document uploads with local storage

### Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless database
- **ORM**: Drizzle ORM with schema-first approach
- **Schema Design**: 
  - User management (users, patient_profiles, bystander_profiles)
  - Health tracking (medications, sleep_logs, diary_entries)
  - Communication (doctor_messages, ai_conversations)
  - Document storage (documents table with file metadata)
  - Session storage for authentication

### Authentication and Authorization
- **Provider**: Replit Auth with OIDC
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **User Types**: Differentiated access for patients vs bystanders
- **Profile Management**: User-type specific onboarding and profile creation

### Key Features Architecture
- **AI Assistant**: OpenAI integration for pregnancy advice with context awareness
- **Document Management**: File upload system supporting images and PDFs
- **Health Tracking**: Medication reminders, sleep logging, symptom tracking
- **Communication**: Doctor messaging system with real-time capabilities
- **Personalization**: Tailored content based on pregnancy week and user profile

## External Dependencies

### Core Services
- **Neon Database**: Serverless PostgreSQL hosting
- **OpenAI**: GPT-4o model for AI assistant functionality
- **Replit Auth**: Authentication and user management service

### Development Tools
- **Vite**: Development server and build tool with hot module replacement
- **Replit Integration**: Development environment with cartographer and error modal plugins

### UI/UX Libraries
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first styling framework
- **Lucide React**: Icon library
- **React Hook Form**: Form handling and validation
- **TanStack React Query**: Server state management

### Utilities
- **Date-fns**: Date manipulation and formatting
- **Zod**: Schema validation
- **Class Variance Authority**: Component variant management
- **Drizzle Kit**: Database migration and schema management tools

The application is designed for deployment on Replit with environment-specific configurations for development and production modes.