# Architecture Overview

This document provides a high-level overview of the BlueChip stock market auction system's architecture, covering its various components and how they interact.

## Table of Contents
- [System Overview](#system-overview)
- [Real-time Architecture](#real-time-architecture)
- [Security Considerations](#security-considerations)
- [Database Design](#database-design)

## System Overview

The BlueChip application is a real-time stock auction platform designed to provide a dynamic bidding experience. It leverages a modern full-stack architecture with a focus on real-time data flow and a responsive user interface.

**Key Components:**

-   **Frontend:** Built with **Next.js 15 (App Router, Turbopack, TypeScript)** and styled using **TailwindCSS**. It provides the user interface for stock listings, detail pages, bidding forms, user profiles, and an admin panel.
-   **Backend:** Powered by **Convex**, which acts as a real-time database, serverless functions platform, and handles WebSocket subscriptions and authentication.
-   **Authentication:** Managed by **Clerk** for user identity, integrated seamlessly with Convex.
-   **Real-time Capabilities:** Achieved primarily through **Convex subscriptions**, eliminating the need for manual WebSocket management.
-   **Scheduled Tasks:** Handled by **Convex Cron Jobs** for events like auction endings.

## Real-time Architecture

The core of BlueChip's real-time functionality is built around Convex's capabilities:

-   **Convex Database:** Stores all application data (users, stocks, bids, price history, notifications, subscriptions).
-   **Convex Queries:** Frontend components subscribe to Convex queries. Whenever data relevant to a subscribed query changes in the database, Convex automatically pushes updates to all connected clients in real-time. This is used for:
    -   Live order book updates.
    -   Real-time stock price changes.
    -   Instant notification delivery.
-   **Convex Mutations:** Used for all data modifications (e.g., placing bids, updating display names, managing stocks). These mutations trigger the real-time updates through subscribed queries.
-   **Optimistic Updates:** The frontend can implement optimistic updates, providing immediate UI feedback to users while waiting for the backend to confirm the change.

## Security Considerations

Security is paramount in a financial application. BlueChip addresses security through:

-   **Authentication (Clerk & Convex Auth):**
    -   Leverages Clerk for robust user authentication (Google OAuth, Email/Password).
    -   Convex's built-in authentication system secures backend mutations and queries, ensuring only authenticated and authorized users can access or modify data.
-   **Authorization:**
    -   Role-based access control (e.g., `isAdmin` flag for admin panel access).
    -   Permissions are enforced within Convex mutations and queries based on the authenticated user's identity.
-   **Data Privacy:**
    -   Only display names are public (visible in order books). Real names and emails are never exposed publicly.
-   **Input Validation:**
    -   Strict validation on user inputs (e.g., display name, bid amounts) on both frontend and backend to prevent malicious data or errors.

## Database Design

The Convex database schema is designed to support the real-time auction system efficiently.

**Key Tables:**

-   **`users`**: Stores user profiles, authentication details (via Clerk integration), and roles (`isAdmin`). Includes `lastDisplayNameChange` for cooldown enforcement.
-   **`stocks`**: Contains information about each stock, including its current price, auction status, and timing.
-   **`bids`**: Records all bids made, linking to users and stocks. Denormalizes `displayName` for efficient order book display.
-   **`priceHistory`**: Tracks historical price changes for stocks, used for charts.
-   **`subscriptions`**: Manages user subscriptions to stocks for notifications.
-   **`notifications`**: Stores notifications for users (e.g., outbid, won, auction ending).

**Indexing:**
-   Strategic indexing (e.g., `by_email`, `by_displayName`, `by_stockId_timestamp`, `by_userId_stockId`) is used to optimize query performance and ensure real-time responsiveness.
