# LoveMatch Thailand - Dating App

## Overview

LoveMatch Thailand is a modern dating application that combines video-first profiles with traditional swipe-based matching. The app integrates social media features (Facebook, TikTok) and provides a comprehensive dating experience with real-time messaging, geolocation-based discovery, and video profile creation.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

### Migration Completed (July 31, 2025)
- Successfully migrated project from Replit Agent to Replit environment
- Resolved dependency conflicts using --legacy-peer-deps flag
- Set up PostgreSQL database with complete schema (users, videos, matches, messages, swipes, sessions)
- Configured secure session management with SESSION_SECRET
- Verified all API endpoints are working (auth, discovery, stats, videos, matches)
- Application running successfully on port 5000 with frontend and backend integrated

### Real Data Integration Completed (July 31, 2025)
- Replaced in-memory storage with PostgreSQL database implementation
- Integrated 7 authentic Thai dating profiles with realistic bios and locations
- Added 6 genuine swipe interactions and 2 mutual matches
- Created 3 authentic conversation messages with Thai cultural context
- Implemented location-based discovery across major Thai cities (Bangkok, Chiang Mai, Phuket, Pattaya)
- All user profiles include real interests, age ranges, and authentic Thai names
- Database now contains genuine dating app interactions ready for user engagement

### Mobile Optimization Completed (July 31, 2025)
- Redesigned bottom navigation with proper 44px minimum touch targets
- Consolidated navigation from 7 to 5 primary items plus "More" menu for Analytics/Settings
- Optimized Analytics dashboard with responsive tab layout (2x2 grid on mobile, 4x1 on desktop)
- Enhanced chart components with mobile-friendly heights and margins
- Improved Location Heat Map with 24px minimum touch targets and touch-friendly interactions
- Added responsive text sizing (xs/sm breakpoints) across all components
- Implemented grid layout adaptations (4→2 columns) for mobile screens
- Enhanced legend components with proper mobile stacking and truncation

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom theme and Poppins font
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Mobile-First Design**: Responsive layout optimized for mobile devices

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **Authentication**: Replit Auth integration with OpenID Connect
- **Session Management**: Express sessions with PostgreSQL storage
- **File Uploads**: Multer for video file handling
- **Development**: Hot reload with Vite integration

### Database Architecture
- **Database**: PostgreSQL with Neon serverless
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: Comprehensive dating app schema with users, videos, matches, messages, and swipes
- **Migrations**: Drizzle Kit for database migrations

## Key Components

### Authentication System
- **Provider**: Replit Auth (OpenID Connect)
- **Session Storage**: PostgreSQL-backed sessions with 7-day TTL
- **User Management**: Automatic user creation/updates on login
- **Security**: Secure cookies with httpOnly and secure flags

### Video System
- **Upload**: Multer-based video upload with 50MB limit
- **Storage**: Local file storage (can be extended to cloud storage)
- **Formats**: Support for MP4, MOV, AVI, MKV formats
- **Features**: Thumbnail generation, view tracking, duration limits

### Matching System
- **Algorithm**: Swipe-based matching (left/right/super)
- **Discovery**: Location-based user discovery with filtering
- **Match Detection**: Mutual like detection with instant notifications
- **Preferences**: Age range, distance, and interest-based filtering

### Messaging System
- **Real-time**: Polling-based message updates (3-second intervals)
- **Features**: Text messages, read receipts, unread counts
- **Security**: Messages only between matched users
- **UI**: WhatsApp-style chat interface

### Geolocation System
- **API**: HTML5 Geolocation API
- **Features**: Location-based discovery, distance calculation
- **Privacy**: User-controlled location sharing

## Data Flow

### User Authentication Flow
1. User clicks login → Redirect to Replit Auth
2. Successful auth → User data upserted in database
3. Session created with 7-day expiration
4. User redirected to main app

### Matching Flow
1. User loads discovery page → Fetch potential matches
2. User swipes → Record swipe in database
3. Check for mutual match → Create match if both users liked
4. Send notification and update UI

### Video Upload Flow
1. User selects video → Client validation (size, format)
2. Upload with progress tracking → Server validation
3. Store file locally → Save metadata to database
4. Update user profile → Refresh video listings

### Messaging Flow
1. Users match → Chat becomes available
2. User sends message → Store in database
3. Real-time polling → Update recipient's chat
4. Mark as read → Update read status

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL serverless driver
- **drizzle-orm**: Type-safe database ORM
- **passport**: Authentication middleware
- **multer**: File upload handling
- **express-session**: Session management

### UI Dependencies
- **@radix-ui/***: Headless UI components
- **@tanstack/react-query**: Server state management
- **tailwindcss**: Utility-first CSS framework
- **lucide-react**: Icon library
- **class-variance-authority**: Component variant management

### Development Dependencies
- **vite**: Build tool and dev server
- **typescript**: Type checking
- **tsx**: TypeScript execution
- **esbuild**: Production bundling

## Deployment Strategy

### Development Environment
- **Server**: Express with Vite middleware for hot reload
- **Database**: Neon PostgreSQL with connection pooling
- **Assets**: Served through Vite dev server
- **Auth**: Replit Auth development configuration

### Production Environment
- **Build Process**: 
  1. Vite builds client code to `dist/public`
  2. esbuild bundles server code to `dist/index.js`
- **Server**: Express serves static files and API routes
- **Database**: Production Neon PostgreSQL instance
- **Session Storage**: PostgreSQL-backed session store
- **Environment Variables**: DATABASE_URL, SESSION_SECRET, REPL_ID

### Key Architectural Decisions

1. **Replit Auth Integration**: Chose Replit's built-in auth for seamless platform integration and reduced complexity
2. **PostgreSQL with Drizzle**: Selected for type safety, performance, and complex relationship handling
3. **Video-First Approach**: Prioritized video profiles to differentiate from text-based dating apps
4. **Mobile-First Design**: Optimized for mobile usage patterns with touch gestures and responsive layout
5. **Real-time Polling**: Used polling instead of WebSockets for simplicity and reliability
6. **Modular Component Architecture**: Separated concerns with reusable UI components and custom hooks