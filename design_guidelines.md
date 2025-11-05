# Stock Filtering Application - Design Guidelines

## Design Approach

**Reference-Based + System Hybrid**: Drawing from professional trading platforms (TradingView, Bloomberg Terminal, Webull) with Carbon Design System principles for data-heavy applications. This is a utility-focused financial tool where clarity, speed, and information density are paramount.

## Core Design Elements

### Typography
- **Primary Font**: Inter or IBM Plex Sans via Google Fonts CDN
- **Headings**: Font weight 600-700, sizes ranging from text-2xl (page titles) to text-lg (section headers)
- **Body Text**: Font weight 400, text-sm to text-base for optimal data readability
- **Data/Numbers**: Font weight 500 (medium), tabular-nums for aligned numeric columns
- **Monospace**: JetBrains Mono for stock symbols and precise numerical data

### Layout System
**Spacing Primitives**: Use Tailwind units of 2, 4, 6, and 8 (p-2, m-4, gap-6, py-8)
- Compact data density with breathing room
- Section padding: py-6 to py-8
- Component spacing: gap-4 between cards, gap-2 within components
- Container: max-w-7xl with px-4 for edge padding

### Component Library

**Navigation**
- Fixed top navbar with logo, main navigation, and watchlist quick-add
- Compact height (h-14) to maximize screen real estate for data
- Breadcrumb navigation for multi-step filtering workflows

**Data Display**
- **Results Table**: Sortable columns with sticky header, alternating row treatments, hover states for row selection
  - Columns: Symbol, Current Price, 200 EMA, % Below EMA, Candle Pattern, Volume, Action buttons
  - Density toggle (compact/comfortable views)
- **Metric Cards**: Dashboard-style cards showing aggregate data (Total Stocks Screened, Matches Found, Market Status)
- **Stock Detail Panels**: Expandable rows or side drawer showing additional technical data and mini-chart visualization

**Filters & Controls**
- **Filter Sidebar**: Collapsible left panel (w-64) with watchlist input, pattern selection checkboxes, and EMA threshold slider
- **Search Bar**: Prominent stock symbol search with autocomplete dropdown
- **Toggle Switches**: For real-time updates, notification preferences
- **Action Buttons**: Primary (scan/filter), Secondary (export, save watchlist), Icon buttons for refresh/settings

**Forms**
- **Watchlist Input**: Textarea with comma-separated symbol entry, validation feedback, bulk import option
- **Pattern Selection**: Checkbox group for bullish patterns (Engulfing, Hammer, Morning Star, Doji)
- **Threshold Controls**: Range slider for EMA deviation percentage with numeric input fallback

**Data Visualization**
- **Mini Charts**: Sparkline-style 4hr price action embedded in table rows
- **Status Indicators**: Pill badges for candle patterns, icon indicators for price movement direction
- **Progress Bars**: Scanning progress indicator with percentage

**Overlays**
- **Stock Detail Modal**: Full-screen modal with comprehensive technical data, larger chart, and related metrics
- **Settings Panel**: Slide-out panel for API key configuration, update frequency, notification preferences
- **Toast Notifications**: Bottom-right positioned for scan completion, errors, or real-time alerts

### Animations
- Minimal, performance-focused: Smooth transitions on table sorting (150ms), subtle hover states, loading skeleton screens
- Real-time data: Gentle pulse on newly matched stocks, smooth number transitions

## Application Structure

**Dashboard Layout**
- Top: Navigation bar (fixed)
- Left: Filter sidebar (collapsible, default expanded on desktop)
- Center: Results table with search bar and view controls above
- Right: Quick metrics panel (shows scan statistics)
- Bottom: Status bar showing last update time, API rate limits

**Data Density Philosophy**
- Maximize information per viewport: Tables should show 10-15 rows without scrolling on standard desktop
- Collapsible sections to manage complexity without hiding critical data
- Progressive disclosure: Core data immediately visible, details on interaction

**Responsive Strategy**
- Desktop (lg): Full multi-column layout with sidebar
- Tablet (md): Collapsible sidebar, stacked metrics
- Mobile: Single column, hamburger menu, swipeable table rows for actions

## Professional Trading Aesthetics
- Information hierarchy through typography weight and size, not decorative elements
- Consistent alignment and grid system for tabular data
- Subtle borders and dividers to organize dense information
- Icons from Heroicons via CDN for consistent, professional iconography
- Emphasis on readability: high contrast text, generous line height (leading-relaxed for paragraphs)

## Images
This application is data-centric and does not require hero imagery. All visuals are functional: charts, graphs, and technical indicators rendered via charting libraries (Chart.js or Lightweight Charts via CDN).