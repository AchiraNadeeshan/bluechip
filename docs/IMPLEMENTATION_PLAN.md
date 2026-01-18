# BlueChip: Implementation Plan

This document outlines the development plan for the BlueChip stock market auction system, based on the Technical Specification Document.

---

## 1. Project Setup & Initialization

1.  **Initialize Next.js Project:**
    -   Use `create-next-app` with TypeScript, Tailwind CSS, App Router, and Turbopack.
    -   Command: `npx create-next-app@latest bluechip --typescript --tailwind --app --turbopack`
2.  **Install Dependencies:**
    -   **Main:** `npm install convex recharts lucide-react date-fns react-hot-toast framer-motion zod`
    -   **Development:** `npm install -D vitest @testing-library/react @testing-library/jest-dom playwright @vitejs/plugin-react`
3.  **Initialize Convex:**
    -   Run `npx convex dev` to set up the Convex backend environment.
    -   This will create the `convex/` directory.
4.  **Define Convex Schema:**
    -   Translate the data models from the technical specification into a Convex schema in `convex/schema.ts`. This includes `users`, `stocks`, `bids`, `priceHistory`, `subscriptions`, and `notifications`.
5.  **Configure Environment:**
    -   Create a `.env.local` file and add the `NEXT_PUBLIC_CONVEX_URL`.

---

## 2. Authentication & User Setup

1.  **Configure Convex Auth:**
    -   Implement both Google OAuth and Email/Password authentication methods.
2.  **Create Display Name Modal:**
    -   Develop a mandatory modal that appears on a user's first login.
    -   Include a form for the user to set their public display name.
    -   Display the warning: "⚠️ DO NOT use your real name - visible in order books and bid history."
3.  **Implement Display Name Logic:**
    -   Add validation for uniqueness, length (3-20 characters), and allowed characters (alphanumeric + underscore).
    -   Create a Convex mutation to handle setting and updating the display name, including a 30-day cooldown period for changes.

---

## 3. Component Library (Atomic Design)

-   Create a well-organized component library within the `components/` directory.

1.  **Atoms (Base Elements):**
    -   `Button`: Standard, primary, and destructive variants.
    -   `Input`: Text, password, and number inputs.
    -   `Badge`: For status indicators (e.g., "Active", "Ended").
    -   `Avatar`: User profile pictures.
2.  **Molecules (Composite UI):**
    -   `SearchBar`: Input with a search icon.
    -   `PriceDisplay`: Formatted price with currency symbol.
    -   `CountdownTimer`: Real-time countdown for auctions.
    -   `DisplayNameBadge`: User's avatar and display name.
3.  **Organisms (Complex Sections):**
    -   `StockCard`: Displays summary information for a single stock on the listing page.
    -   `BidForm`: The form for placing new bids on a stock.
    -   `OrderBook`: Real-time list of bids.
    -   `PriceChart`: Interactive chart showing price history.
    -   `NotificationCenter`: Dropdown for viewing notifications.
4.  **Templates (Page Layouts):**
    -   `DashboardLayout`: The main layout for authenticated users.
    -   `AdminLayout`: The layout for the admin panel.
    -   `AuthLayout`: The layout for login and sign-up pages.

---

## 4. Core Feature Implementation

1.  **Stock Listing Page (`/`)**
    -   Build the UI using a grid of `StockCard` components.
    -   Fetch and display stock data in real-time using a Convex query subscription.
    -   Implement client-side search, filtering (by status), and sorting functionality.
2.  **Stock Detail Page (`/stocks/[id]`)**
    -   Construct the page layout with the price chart, auction info, and order book.
    -   Integrate the `PriceChart` component (e.g., Recharts) to display historical price data.
    -   Implement the real-time `OrderBook` using a Convex query subscription, highlighting the user's own bids and the highest bid.
    -   Integrate the `BidForm`.
3.  **Bidding Logic**
    -   Write a Convex mutation `placeBid` that:
        -   Validates the bid against the auction status and minimum increment.
        -   Prevents a user from outbidding themselves.
        -   Inserts a new `bids` record.
        -   Updates the `stocks` table with the new `currentPrice`.
        -   Sets the previous highest bid's status to "outbid".
        -   Sends a notification to the outbid user.
4.  **Bid Cancellation**
    -   Create a `cancelBid` mutation that enforces the cancellation rules (within 15 mins, no newer bids, not ending in <5 mins).

---

## 5. User Profile & Settings

1.  **Build Profile Page (`/profile`)**
    -   Implement a tabbed navigation structure.
    -   **Bidding History Tab:** Display lists of active and past bids with their status.
    -   **Subscriptions Tab:** Allow users to view and manage their stock subscriptions.
    -   **Settings Tab:** Include the display name editor and notification preferences.
    -   **Statistics Tab:** Show aggregate data like total bids and auctions won.

---

## 6. Admin Panel

1.  **Create Admin Section (`/admin`)**
    -   Protect routes using a check for the `isAdmin` flag on the user object.
2.  **Stock Management**
    -   Build forms to add, edit, and delete stocks.
    -   Enforce the rule that `currentPrice` and `openingPrice` cannot be edited if bids exist.
3.  **System Reset**
    -   Implement a `resetSystem` mutation that clears transactional data (bids, prices) but preserves stock definitions.
    -   Add a confirmation modal to prevent accidental activation.

---

## 7. Backend, Notifications & Automation

1.  **Notification System**
    -   Develop Convex functions to generate notifications for key events (outbid, won, auction ending).
    -   Integrate the `NotificationCenter` organism into the main layout.
    -   Use a library like `react-hot-toast` for real-time toast notifications.
2.  **Auction Ending Cron Job**
    -   Schedule a Convex cron job to run every minute.
    -   The job will query for auctions whose `auctionEndTime` has passed.
    -   For each ended auction, it will mark the highest bid as "won", update the stock's status, and send notifications.

---

## 8. UI/UX & Styling

1.  **Apply Theme:**
    -   Configure `tailwind.config.ts` with the dark orange color palette and custom fonts (Inter, Poppins, JetBrains Mono).
2.  **Add Animations:**
    -   Use `framer-motion` to add subtle animations for price updates, new bids appearing in the order book, and other interactions to create a dynamic feel.

---

## 9. Testing

1.  **Unit & Component Tests (Vitest):**
    -   Write tests for all Convex mutations and queries (especially validation logic).
    -   Test individual React components to ensure they render correctly given different props.
2.  **End-to-End Tests (Playwright):**
    -   Create test suites that simulate full user journeys:
        -   User sign-up, display name creation, and login.
        -   Placing a bid and seeing the order book update.
        -   A second user outbidding the first user in real-time.
        -   Admin creating and managing a stock.

---

## 10. Documentation

1.  **Create `docs/` Directory:**
    -   Populate the directory with markdown files covering setup, testing, user guides, admin guides, and architecture, as specified in the technical document.

---

## 11. Deployment

1.  **Prepare for Production:**
    -   Ensure all environment variables are correctly configured for production.
2.  **Deploy:**
    -   Deploy the frontend to Vercel.
    -   Deploy the backend using Convex Cloud.
3.  **Final Checks:**
    -   Run E2E tests against the production environment.
