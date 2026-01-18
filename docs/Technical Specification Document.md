# BlueChip - Stock Market Auction System
## Technical Specification Document

---

## 1. Overview

**BlueChip** is a real-time stock auction platform with crypto exchange-inspired UI. Users bid on stocks in time-bound auctions with live order book updates.

**Design Aesthetic:** Dark orange (#FF8C00), white (#FFFFFF), black (#0A0A0A) - crypto exchange style

---

## 2. Technology Stack

**Backend:**
- Convex (real-time database, serverless functions, WebSocket subscriptions, authentication)

**Frontend:**
- Next.js 15 (App Router, Turbopack, TypeScript)
- TailwindCSS (styling)
- Recharts or Lightweight Charts (price graphs)
- Lucide React (icons)

**Testing:**
- Vitest (unit/component tests)
- Playwright (E2E tests)

**Deployment:**
- Vercel (frontend)
- Convex Cloud (backend)

---

## 3. Data Schema (Convex)

**users**
- email, displayName (public, NOT real name), authProvider (google/email), avatarUrl, portfolioBalance, isAdmin, createdAt, lastActive

**stocks**
- symbol, companyName, currentPrice, openingPrice, auctionEndTime, auctionStatus (active/ended/scheduled), minBidIncrement, totalVolume, createdAt

**bids**
- stockId, userId, displayName (denormalized), bidAmount, timestamp, status (active/cancelled/outbid/won), cancellableUntil, isHighestBid

**priceHistory**
- stockId, price, timestamp, type (bid/auction_start/auction_end)

**subscriptions**
- userId, stockId, subscribedAt, isActive

**notifications**
- userId, type (outbid/won/cancelled/auction_ending), stockId, message, isRead, createdAt

---

## 4. Authentication

**Methods:** Google OAuth + Email/Password (via Convex Auth)

**Display Name Setup (Mandatory):**
- After first login, modal requires display name entry
- Show warning: "⚠️ DO NOT use your real name - visible in order books and bid history"
- Validation: 3-20 chars, alphanumeric + underscore, unique, no profanity
- Can change once per 30 days

---

## 5. Core Features

### 5.1 Stock Listing Page (/)
- Grid of stock cards with real-time prices
- Search by symbol/company name
- Filter by status (active/ended/scheduled)
- Sort by price/time/volume/alphabet
- Shows: symbol, company name, current price, time remaining, bid count

### 5.2 Stock Detail Page (/stocks/[id])
**Components:**
- Price chart (1m/5m/15m/1h/1d intervals, line/candlestick)
- Current auction info (highest bid, countdown, total bids)
- Bid placement form (input + quick bid buttons +$10/+$50/+$100)
- Order book (real-time scrollable list of last 50-100 bids)
- Subscription toggle

**Order Book Display:**
- Columns: Display Name, Bid Amount, Timestamp
- Highlight: Highest bid (orange), Own bids (special indicator)
- Real-time updates via Convex subscriptions
- Crypto exchange styling (dark, monospace numbers)

### 5.3 Bidding Logic
**Validation:**
- Bid > currentPrice + minBidIncrement
- Auction must be active
- User cannot outbid themselves

**On Successful Bid:**
- Insert bid record with displayName denormalized
- Update stock currentPrice
- Mark previous highest bid as "outbid"
- Create price history entry
- Auto-subscribe user to stock
- Send notification to previous highest bidder

**Bid Cancellation:**
- Allowed within 15 minutes IF no newer bids placed after yours
- Cannot cancel if highest bidder and auction ending <5 min
- Reverts stock price to previous highest bid

### 5.4 Auction Lifecycle
**Ending:** Time-based (fixed duration, ends when auctionEndTime reached)
- Cron job checks every 1 minute for expired auctions
- Mark highest bid as "won", update stock status to "ended"
- Send winner notification + "auction lost" to others

### 5.5 User Profile Page (/profile)
**Tabs:**
1. **Bidding History:** Active bids (winning/outbid status), past bids (filter by won/lost/cancelled), won auctions
2. **Subscriptions:** List subscribed stocks, toggle notifications, unsubscribe
3. **Settings:** Display name editor (30-day cooldown), notification preferences, account deletion
4. **Statistics:** Total bids, auctions won, success rate, total amount bid

### 5.6 Admin Panel (/admin)
**Access:** Only isAdmin=true users

**Features:**
- Add/edit/delete stocks
- **Restriction:** Cannot edit price/opening price if bids exist (only time editable)
- View all bid history for any stock
- Reset system button (clears all bids/prices/notifications, keeps stock definitions)
- Analytics: total auctions, bids today, most active stock, user count

### 5.7 Notification System
**Triggers:**
- Outbid (another user bid higher)
- Won (auction ended, you had highest bid)
- Auction ending (subscribed stock ends in 5 min)
- Bid cancelled

**UI:** Bell icon with unread count + dropdown + real-time toasts

---

## 6. Component Architecture (Atomic Design)

**Structure:**
```
app/ (Next.js pages)
components/
  ├── atoms/ (Button, Input, Badge, Avatar)
  ├── molecules/ (SearchBar, PriceDisplay, CountdownTimer, DisplayNameBadge)
  ├── organisms/ (StockCard, BidForm, OrderBook, PriceChart, NotificationCenter)
  └── templates/ (DashboardLayout, AdminLayout, AuthLayout)
```

**Rules:**
- Mark components using Convex hooks with "use client"
- Each component folder: Component.tsx, Component.test.tsx, index.ts
- Reusable, testable, single responsibility

---

## 7. Real-time Communication

**Method:** Convex subscriptions (NOT REST polling)
- Components subscribe to Convex queries
- Automatic updates pushed to all connected clients
- Optimistic updates for instant UI feedback
- No manual WebSocket management

---

## 8. Testing Requirements

**Unit Tests (Vitest):**
- Bid validation logic
- Display name validation
- Component rendering
- Price calculations

**E2E Tests (Playwright):**
- Auth flow with display name setup
- Bidding flow with order book updates
- Multi-user real-time updates
- Admin restrictions (cannot change price after bids)
- Profile page bid history

---

## 9. UI/UX Specifications

**Color Palette:**
- Background: #0A0A0A
- Cards: #1A1A1A
- Primary: #FF8C00
- Hover/accent: #FFA500
- Text: #FFFFFF, #CCCCCC (secondary)
- Borders: #333333

**Typography:**
- Headings: Inter/Poppins (bold)
- Body: Inter
- Monospace: JetBrains Mono (prices, bids)

**Animations:**
- Price change: Pulse orange
- New bid: Slide-in from right
- Countdown <5min: Orange color shift

---

## 10. Setup Instructions

```bash
# Create Next.js 15 project
npx create-next-app@latest bluechip --typescript --tailwind --app --turbopack

# Install Convex
npm install convex
npx convex dev

# Install dependencies
npm install recharts lucide-react date-fns react-hot-toast framer-motion zod

# Install dev dependencies
npm install -D vitest @testing-library/react @testing-library/jest-dom playwright @vitejs/plugin-react
```

**Environment Variables (.env.local):**
```
NEXT_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud
```

---

## 11. Implementation Order

1. Setup Next.js 15 + Convex with schema
2. Implement authentication (Google + Email/Password)
3. Create display name setup modal
4. Build component library (atoms → molecules → organisms)
5. Stock listing page with real-time updates
6. Stock detail page with order book
7. Implement bid placement mutation
8. Add price chart
9. User profile page
10. Subscription system
11. Notification system
12. Admin panel with restrictions
13. Bid cancellation (15-min window)
14. Auction ending cron job
15. Admin reset functionality
16. Apply dark orange theme
17. Write tests (Vitest + Playwright)
18. Deploy to Vercel

---

## 12. Documentation Folder Structure

Create `docs/` with markdown files:
- `setup/` - Installation, Convex config, environment variables, first run
- `testing/` - Running tests, writing tests, coverage
- `user-guides/` - Getting started, bidding, subscriptions, FAQ
- `admin-guides/` - Stock management, system reset, monitoring
- `deployment/` - Production checklist, CI/CD setup
- `architecture/` - System overview, real-time architecture, security, database design

---

## 13. Critical Rules

**Privacy:**
- Display names shown publicly (order book, leaderboards)
- Real names and emails NEVER shown publicly
- Email only visible in user's own profile

**Admin Restrictions:**
- Cannot change stock price/opening price after ANY bid placed
- Can only change auction end time
- Confirmation required for system reset

**Bid Rules:**
- Must exceed current price + minimum increment
- 15-minute cancellation window
- Cannot cancel if newer bids exist or auction ending <5 min

**Real-time:**
- All price updates via Convex subscriptions
- Order book updates instantly for all users
- No polling or REST for live data

---

## 14. Key Technical Points

- Use Next.js 15 App Router with file-based routing
- Convex handles real-time subscriptions (no manual WebSockets)
- Display names denormalized in bids table for order book performance
- Cron job runs every 1 minute to end expired auctions
- Turbopack enabled by default for faster dev builds
- Deploy frontend to Vercel, backend to Convex Cloud
- All components tested with Vitest
- E2E tests verify multi-user real-time updates

---