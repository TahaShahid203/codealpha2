# Music Streaming Application

## Overview

This is a full-stack music streaming application built with React and Express. The application allows users to upload, organize, and play audio files with features like playlist management, search functionality, and a modern music player interface. It uses a PostgreSQL database with Drizzle ORM for data persistence and provides both in-memory and database storage options.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and dark mode support
- **State Management**: 
  - React Context API for music player state and theme management
  - TanStack Query for server state management and caching
- **Routing**: Wouter for client-side routing (lightweight React Router alternative)
- **File Structure**: Component-based architecture with shared UI components and custom hooks

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful API with routes for tracks, playlists, and file operations
- **File Upload**: Multer middleware for handling audio file uploads with validation
- **Storage Pattern**: Interface-based storage abstraction supporting both in-memory and database implementations
- **Development Tools**: Vite integration for hot module replacement in development

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Design**: 
  - Users table for authentication
  - Tracks table storing metadata and file information
  - Playlists table with array-based track relationships
- **File Storage**: Local filesystem storage for uploaded audio files
- **Fallback Storage**: In-memory storage implementation for development/testing

### Authentication and Authorization
- **Current State**: Basic user schema prepared but authentication not fully implemented
- **Planned**: Username/password based authentication with session management
- **Session Storage**: Connect-pg-simple for PostgreSQL-backed sessions

### External Dependencies
- **Database**: Neon Database serverless PostgreSQL
- **UI Components**: Comprehensive Radix UI component library
- **Audio Handling**: Native HTML5 audio API through React refs
- **Development Tools**: 
  - Replit-specific plugins for development environment integration
  - PostCSS with autoprefixer for CSS processing
- **File Processing**: Multer for multipart form data and file uploads
- **Validation**: Zod for runtime type validation and Drizzle-Zod integration

The architecture follows a clean separation of concerns with the frontend handling user interface and playback logic, while the backend manages data persistence, file storage, and API endpoints. The storage abstraction allows for flexible data persistence strategies, and the component-based frontend architecture promotes reusability and maintainability.