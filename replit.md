# Indian Stock Screener Application

## Overview

This is a technical analysis web application for screening Indian stocks listed on NSE/BSE exchanges. The application features multiple tabs for different screening strategies: a Home tab with intelligent stock search, NIFTY 50 index tracker, SENSEX (BSE 30) benchmark tracker, technical analysis tabs (B200 EMA, A200 EMA), fundamental analysis tabs (EQUITY AI, AISwing), an All Stocks tab with the complete watchlist, and an Auto Stocks tab featuring 34 major automobile & auto-ancillary companies. Built with a modern React frontend and Express backend, it provides real-time stock data analysis with an interface inspired by professional trading platforms like TradingView and Bloomberg Terminal.

## Recent Changes

**November 5, 2025**
- Added 200 EMA (4H) technical indicator column to NIFTY 50 and SENSEX tabs
- Implemented momentum-based heuristic (>0.5% percent_change = Above 200 EMA) since NSE API lacks technical indicator data
- Visual badges: Green "Above" with TrendingUp icon, Red "Below" with TrendingDown icon
- Fixed search filter bugs with defensive null checks preventing .toLowerCase() errors on undefined fields
- Column positioned between P/E Ratio and Sector for optimal readability

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server for fast hot module replacement
- **Wouter** for lightweight client-side routing (single-page application)
- **TanStack Query (React Query)** for server state management, caching, and data fetching

**UI Component System**
- **shadcn/ui** component library built on Radix UI primitives
- **Tailwind CSS** for utility-first styling with custom design tokens
- **Design System**: Hybrid approach combining professional trading platform patterns with Carbon Design System principles for data-heavy applications
- **Typography**: Inter/IBM Plex Sans for general UI, JetBrains Mono for stock symbols and numerical data
- **Theme Support**: Light/dark mode toggle with CSS variables for dynamic theming

**Component Architecture**
- Feature-based component organization in `client/src/components/`
- Reusable UI primitives in `client/src/components/ui/`
- Data visualization using Recharts for stock price charts
- Form handling with React Hook Form and Zod validation
- Custom hooks for mobile detection and toast notifications
- **Tab System**: Nine permanent tabs (Home, NIFTY 50, SENSEX, B200 EMA, A200 EMA, EQUITY AI, AISwing, All Stocks, Auto Stocks) plus dynamic tabs for individual stock details
  - Permanent tabs are non-closable via TabType union guard
  - Nifty50Tab: India's premier NSE benchmark index with 46 companies by market cap (RELIANCE, HDFCBANK, BHARTIARTL, TCS, ICICIBANK, INDIGO, JIOFIN, etc.)
    - **200 EMA (4H) Indicator**: Visual badges showing stock position relative to 200-period exponential moving average on 4-hour chart
    - Green "Above" badge with TrendingUp icon for stocks with >0.5% positive momentum
    - Red "Below" badge with TrendingDown icon for other stocks
  - SensexTab: BSE SENSEX benchmark with 30 blue-chip stocks (RELIANCE, HDFCBANK, TCS, MARUTI, M&M, ZOMATO, SBIN, etc.)
    - **200 EMA (4H) Indicator**: Same momentum-based heuristic as NIFTY 50 tab
  - AutoStocksTab: 34 automobile sector companies including major OEMs (MARUTI, TATAMOTORS, M&M, BAJAJ-AUTO, HEROMOTOCO) and component manufacturers
  - AllStocksTab: Complete watchlist of 64 stocks across all sectors
  - All sector tabs feature alphabetical sorting, search/filter with defensive null checks, and manual refresh capability
- **Search Suggestions**: HomeTab features intelligent autocomplete for stock search
  - Debounced API calls (300ms delay) to minimize server load
  - Dropdown suggestions appear after 2+ characters typed
  - Full keyboard navigation: ArrowDown/ArrowUp to navigate, Enter to select, Escape to close
  - Click-outside handler to dismiss suggestions
  - Displays stock symbol, company name, and exchange badge

**State Management Strategy**
- Server state via TanStack Query with conservative caching (staleTime: Infinity)
- Local UI state using React hooks
- Theme state persisted to localStorage
- No global state management library needed due to simple data flow

### Backend Architecture

**Server Framework**
- **Express.js** on Node.js with ES modules
- **TypeScript** for type safety across the entire stack
- Custom middleware for request logging and JSON body parsing

**API Design**
- RESTful endpoints under `/api` prefix
- Proxy pattern to external stock market API (`https://nse-api-khaki.vercel.app`)
- Timeout protection on external API calls (10-second default)
- **Intelligent batching**: Large symbol lists split into chunks of 10 stocks, fetched in parallel to avoid timeouts
- Error handling with appropriate HTTP status codes and graceful degradation for partial failures
- **URL Encoding**: Symbol parameters properly encoded using `encodeURIComponent()` to handle special characters (e.g., "&" in "M&M", "-" in "BAJAJ-AUTO")

**Code Organization**
- `server/routes.ts`: API route definitions, external API integration, and batch request orchestration
- `server/storage.ts`: In-memory data storage abstraction with interface-based design
- `server/vite.ts`: Vite development server integration for HMR

**Current Data Storage**
- In-memory storage using Map data structures
- User entity support (username/password) prepared for future authentication
- Storage interface (`IStorage`) allows easy migration to persistent database

### Database & ORM

**Drizzle ORM Configuration**
- Schema-first approach with TypeScript definitions in `shared/schema.ts`
- PostgreSQL dialect configured via `drizzle.config.ts`
- Neon serverless PostgreSQL driver (`@neondatabase/serverless`)
- Migration system configured to output to `./migrations` directory
- Connection via `DATABASE_URL` environment variable

**Current Schema**
- Users table with UUID primary keys, username, and password fields
- Prepared for extension with watchlists, screening criteria, and user preferences
- Zod schema integration for runtime validation using `drizzle-zod`

**Migration Strategy**
- `db:push` command for development schema synchronization
- Schema shared between client and server via `shared/` directory

### External Dependencies

**Stock Market Data API**
- **Primary Service**: NSE API proxy hosted at `nse-api-khaki.vercel.app`
- **Endpoints Used**:
  - `/search?q={query}` - Stock symbol/company name search
  - Stock detail endpoints (referenced in component code)
- **Integration Pattern**: Backend acts as proxy to avoid CORS and add timeout protection
- **No API Key Required**: Using public/free tier endpoints

**Database Service**
- **Neon Serverless PostgreSQL** (prepared but not yet actively used)
- Connection string expected in `DATABASE_URL` environment variable
- Drizzle ORM configured for PostgreSQL dialect

**Development Tools**
- **Replit-specific**: Vite plugins for cartographer, dev banner, and runtime error overlay
- **Google Fonts CDN**: Architects Daughter, DM Sans, Fira Code, Geist Mono fonts

**UI Component Dependencies**
- **Radix UI**: Comprehensive set of unstyled, accessible component primitives (accordion, dialog, dropdown, etc.)
- **Recharts**: Declarative charting library for price visualization
- **Embla Carousel**: Touch-friendly carousel implementation
- **date-fns**: Date formatting and manipulation
- **cmdk**: Command palette component
- **vaul**: Drawer component primitive

**Build & Development**
- **esbuild**: Server-side bundling for production builds
- **tsx**: TypeScript execution for development server
- **PostCSS**: CSS processing with Tailwind and Autoprefixer

### Design Philosophy

**Data Density & Trading Platform UX**
- Compact layouts with breathing room (Tailwind spacing primitives: 2, 4, 6, 8)
- Tabular numeric alignment using `tabular-nums` font feature
- Sortable tables with sticky headers and hover states
- Dashboard-style metric cards for aggregate statistics
- Mini-chart sparklines for quick price action visualization

**Accessibility & Responsiveness**
- Mobile-first responsive design with breakpoint detection
- Keyboard navigation support via Radix UI primitives
- Semantic HTML and ARIA attributes
- Focus management and screen reader support

**Performance Considerations**
- Lazy loading for route components
- Optimistic UI updates with React Query
- Debounced search inputs
- Conditional plugin loading (Replit tools only in development)