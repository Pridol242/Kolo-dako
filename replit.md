# TikTok-Style Video Feed Application

## Overview

This is a modern full-stack web application that creates a TikTok-style vertical video feed experience. The application features a React frontend with TypeScript, an Express.js backend, and uses Drizzle ORM with PostgreSQL for data management. The UI is built with shadcn/ui components and styled with Tailwind CSS.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **UI Components**: shadcn/ui component library based on Radix UI primitives

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API structure with `/api` prefix
- **Development**: tsx for TypeScript execution during development
- **Build**: esbuild for production bundling

### Database Architecture
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL (configured for Neon serverless)
- **Schema**: Centralized schema definition in `/shared/schema.ts`
- **Migrations**: Drizzle Kit for database migrations

## Key Components

### Video Feed System
- **VideoFeed**: Main component managing the vertical scrolling video experience
- **VideoCard**: Individual video containers with user information and engagement buttons
- **VideoPlayer**: Custom video player with auto-play/pause functionality based on viewport intersection
- **EngagementButtons**: Like, comment, share, and save interactions

### Media Playback Management
- **MediaPlaybackContext**: React context for global video playback state
- **Auto-pause System**: Intelligent video pausing based on scroll position and viewport visibility
- **Intersection Observer**: Custom hook for detecting video visibility

### UI Components
- **Comprehensive shadcn/ui Library**: 30+ pre-built components including buttons, dialogs, forms, navigation
- **Custom Components**: Video-specific components for the TikTok-like experience
- **Responsive Design**: Mobile-first approach with responsive breakpoints

### Data Layer
- **Schema Design**: Users, videos, likes, and comments tables with proper relationships
- **Type Safety**: Shared TypeScript types between frontend and backend
- **Storage Interface**: Abstracted storage layer supporting both memory and database implementations

## Data Flow

1. **Video Feed Loading**: Frontend requests video feed data through TanStack Query
2. **Auto-play Logic**: Intersection Observer detects visible videos and triggers playback
3. **Engagement Actions**: User interactions (likes, comments) are optimistically updated and synced with backend
4. **State Management**: Global playback state ensures only one video plays at a time
5. **Database Operations**: Drizzle ORM handles all database interactions with type safety

## External Dependencies

### Frontend Dependencies
- **React Ecosystem**: React, React DOM, React Query for state management
- **UI Libraries**: Radix UI primitives, Lucide icons, date-fns for utilities
- **Form Handling**: React Hook Form with Zod validation
- **Media**: Embla Carousel for potential carousel features

### Backend Dependencies
- **Server**: Express.js with session management (connect-pg-simple)
- **Database**: Neon serverless PostgreSQL with Drizzle ORM
- **Development**: tsx for TypeScript execution, esbuild for bundling

### Development Tools
- **Build Tools**: Vite, esbuild, PostCSS, Autoprefixer
- **TypeScript**: Strict configuration with path mapping
- **Replit Integration**: Custom plugins for Replit development environment

## Deployment Strategy

### Development Environment
- **Hot Reload**: Vite HMR for instant frontend updates
- **TypeScript Compilation**: Real-time type checking with tsx
- **Database**: Drizzle Kit for schema changes and migrations
- **Replit Integration**: Optimized for Replit development with custom plugins

### Production Build
- **Frontend**: Vite builds optimized static assets to `/dist/public`
- **Backend**: esbuild bundles server code to `/dist/index.js`
- **Static Serving**: Express serves built frontend assets in production
- **Database**: PostgreSQL connection via environment variables

### Key Design Decisions

1. **Monorepo Structure**: Shared TypeScript types between frontend and backend ensure consistency
2. **Memory Storage Fallback**: Development can run without database using in-memory storage
3. **Intersection Observer**: Chosen over scroll events for better performance in video auto-play
4. **Context-based State**: Media playback state managed globally to prevent multiple videos playing
5. **Component Composition**: shadcn/ui provides flexibility while maintaining consistency
6. **Type-first Approach**: Drizzle and Zod ensure end-to-end type safety

The application is designed to be easily extensible for additional features like user authentication, video uploads, real-time comments, and social features while maintaining performance and type safety throughout the stack.