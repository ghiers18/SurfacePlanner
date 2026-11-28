# Surface Planner Monorepo - Project Summary

## Overview
This monorepo contains two distinct projects:
1. **POC (Proof of Concept)** - A web application built with React, TypeScript, and Vite
2. **KMP App** - A Kotlin Multiplatform Mobile application for Android and iOS

## Structure
- `poc/` - The CourtRoutes POC web application with:
  - Modern React frontend with TypeScript
  - Vite build system
  - Material UI (MUI) styling
  - Server-side rendering capabilities
  - Various components for coat checking, weather forecasting, zip code lookup
  - Backend API handlers and server logic

- `kmp-app/` - The Kotlin Multiplatform Mobile application with:
  - Shared Kotlin codebase for both Android and iOS
  - Compose Multiplatform UI
  - Koin dependency injection
  - Database integration (SQLite)
  - Location services and geocoding
  - Navigation components

## Technology Stack

### POC (Web Application)
- Frontend: React, TypeScript, Material UI (MUI)
- Build Tool: Vite
- Testing: Vitest, React Testing Library
- Backend: Node.js with custom server logic
- Deployment: Netlify functions and static site generation

### KMP App (Mobile Application)
- Language: Kotlin
- Frameworks: Compose Multiplatform, Koin
- Platform Support: Android, iOS
- Database: SQLite via SQLDelight
- Location Services: Google Maps SDK, custom location providers
- Testing: JUnit, MockK

## Key Features
1. **POC Features**:
   - Coat checking functionality with weather data integration
   - Zip code lookup and validation
   - Feedback collection system
   - Responsive web design
   - SEO optimization

2. **KMP App Features**:
   - Cross-platform mobile UI
   - Location-based services
   - Database storage for user data
   - Map integration
   - Navigation between screens

## Getting Started
1. Clone the repository
2. For POC: `cd poc && pnpm install` then `pnpm run dev`
3. For KMP App: Open in Android Studio or IntelliJ IDEA

This monorepo structure allows for better code sharing and organization between the two distinct applications while maintaining their separate development environments.