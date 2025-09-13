# Overview

This is a full-stack web application for visualizing and analyzing industrial processes through PDF document analysis and interactive 3D simulation. The application extracts process workflow information from uploaded PDF documents using AI/OpenAI analysis and displays the results in an immersive 3D environment with animated machinery and process steps. It features a React-based frontend with Three.js 3D graphics, an Express.js backend with PDF processing capabilities, and PostgreSQL database integration via Drizzle ORM.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development tooling
- **3D Graphics**: Three.js via @react-three/fiber and @react-three/drei for 3D scene rendering and controls
- **UI Components**: Radix UI primitives with custom shadcn/ui components for consistent design
- **State Management**: Zustand stores for simulation state, process data, and filament machine operations
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Asset Handling**: Support for 3D models (GLTF/GLB), audio files, and GLSL shaders
- **Query Management**: TanStack React Query for server state synchronization
- **Responsive Design**: Mobile-first approach with WebGL fallback UI for unsupported environments

### Backend Architecture  
- **Server Framework**: Express.js with TypeScript running on Node.js
- **API Structure**: RESTful endpoints for PDF upload/analysis and text processing
- **File Upload**: Multer middleware for PDF file handling with 10MB size limits
- **PDF Processing**: pdf-parse library for text extraction from uploaded documents
- **Development Setup**: Hot module replacement via Vite integration in development mode
- **Error Handling**: Centralized error middleware with structured error responses
- **Logging**: Request/response logging with timing and JSON response capture

### Database & ORM
- **Database**: PostgreSQL with connection pooling via Neon Database serverless driver
- **ORM**: Drizzle ORM with type-safe database operations and migrations
- **Schema Management**: Centralized schema definitions in shared directory
- **User Management**: Basic user table with username/password authentication structure
- **Storage Abstraction**: Pluggable storage interface supporting both database and in-memory implementations

### AI Integration
- **AI Service**: OpenAI GPT-5 integration for intelligent process analysis
- **Document Analysis**: Automated extraction of process steps, components, sensors, and timing from PDF content
- **Structured Output**: JSON-formatted process data with step sequences, durations, and component relationships
- **Metadata Processing**: PDF metadata extraction including title, author, and creation details
- **Error Handling**: Robust error handling for AI service failures with fallback responses

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle Kit**: Database migrations and schema management tooling

### AI Services  
- **OpenAI API**: GPT-5 model for document analysis and process extraction
- **PDF Processing**: pdf-parse library for server-side PDF text extraction

### 3D Graphics & Visualization
- **Three.js Ecosystem**: @react-three/fiber, @react-three/drei, @react-three/postprocessing for 3D rendering
- **WebGL Support**: Browser-based 3D graphics with fallback detection
- **GLSL Shaders**: Custom shader support via vite-plugin-glsl

### UI & Styling
- **Radix UI**: Comprehensive set of accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide React**: Icon library for consistent iconography

### Development Tools
- **Vite**: Fast development server with hot module replacement
- **TypeScript**: Type safety across frontend, backend, and shared code
- **ESBuild**: Fast bundling for production builds
- **PostCSS**: CSS processing with Tailwind and Autoprefixer

### File Processing
- **Multer**: Express middleware for multipart/form-data file uploads
- **PDF.js**: Client-side PDF parsing capabilities (via CDN)

### State & Query Management
- **Zustand**: Lightweight state management for React components  
- **TanStack React Query**: Server state management with caching and synchronization