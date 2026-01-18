# BlueChip - Real-time Stock Market Auction System

![BlueChip Logo/Banner](public/next.svg) <!-- Placeholder for a project banner/logo -->

## Overview

**BlueChip** is a sophisticated, real-time stock auction platform designed with a modern, crypto exchange-inspired user interface. Users can bid on stocks in time-bound auctions, benefiting from live order book updates and a dynamic trading experience. The platform emphasizes real-time data, robust authentication, and administrative control, ensuring a secure and engaging environment for participants.

## Table of Contents

1.  [Features](#features)
2.  [Technology Stack](#technology-stack)
3.  [Getting Started (Setup)](#getting-started-setup)
4.  [Running Tests](#running-tests)
5.  [Deployment](#deployment)
6.  [Documentation](#documentation)
7.  [Contributing](#contributing)
8.  [License](#license)

## Features

BlueChip offers a comprehensive set of features for both users and administrators:

-   **Real-time Stock Listings:** Browse stocks with live price updates, search, filter, and sort capabilities.
-   **Interactive Stock Detail Pages:**
    -   Dynamic price charts (Recharts) visualizing historical data.
    -   Live auction information with countdown timers and highest bid display.
    -   Real-time, scrollable order book showing recent bids.
    -   Bid placement form with quick bid options.
-   **Secure Bidding Logic:**
    -   Validation for bid amounts, auction status, and minimum increments.
    -   Prevention of self-outbidding.
    -   Bid cancellation with specific time and condition-based rules.
-   **Comprehensive User Profiles:**
    -   Personalized bidding history (active, won, outbid, cancelled bids).
    -   Stock subscription management for notifications.
    -   User settings including display name editor (with 30-day cooldown) and notification preferences.
    -   Personalized trading statistics.
-   **Robust Notification System:**
    -   Real-time notifications for outbids, auction wins, and upcoming auction endings.
    -   In-app toast notifications.
-   **Admin Panel:**
    -   Secure access restricted to administrators.
    -   Full stock management: add, edit (with price protection), and delete stocks.
    -   System reset functionality to clear transactional data with confirmation.
    -   Overview analytics (total stocks, active auctions, total bids, bids today, total users).
-   **Authentication:** Integrated with Clerk for Google OAuth and Email/Password sign-in/sign-up.
-   **Dynamic UI/UX:** Dark orange theme, custom typography (Inter, Poppins, JetBrains Mono), and subtle animations powered by `framer-motion`.

## Technology Stack

-   **Frontend:**
    -   [Next.js 15](https://nextjs.org/) (App Router, Turbopack, TypeScript)
    -   [React](https://react.dev/)
    -   [TailwindCSS](https://tailwindcss.com/)
    -   [Recharts](https://recharts.org/en-US/) (for price graphs)
    -   [Lucide React](https://lucide.dev/) (icons)
    -   [Framer Motion](https://www.framer.com/motion/) (animations)
    -   [react-hot-toast](https://react-hot-toast.com/) (toast notifications)
-   **Backend:**
    -   [Convex](https://www.convex.dev/) (real-time database, serverless functions, WebSocket subscriptions, authentication)
-   **Authentication:**
    -   [Clerk](https://clerk.com/)
-   **Testing:**
    -   [Vitest](https://vitest.dev/) (Unit/Component Tests)
    -   [Playwright](https://playwright.dev/) (End-to-End Tests)

## Getting Started (Setup)

To set up the BlueChip project locally, follow these steps:

1.  **Clone the Repository:**
    ```bash
    git clone https://github.com/your-repo/bluechip.git
    cd bluechip
    ```
2.  **Install Dependencies:**
    ```bash
    npm install
    ```
3.  **Convex Setup:**
    -   If you haven't already, install the Convex CLI: `npm i -g convex-cli`
    -   Initialize your Convex project: `npx convex dev`
    -   Configure your project in the Convex dashboard.
4.  **Environment Variables:**
    -   Create a `.env.local` file in the project root.
    -   Add your Convex and Clerk environment variables. Refer to `docs/setup/README.md` for details.
    ```
    NEXT_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_your_clerk_publishable_key
    CLERK_SECRET_KEY=sk_live_your_clerk_secret_key
    ```
5.  **Run the Development Server:**
    ```bash
    npm run dev
    ```
    Open your browser to [http://localhost:3000](http://localhost:3000).

For more detailed setup instructions, please see the [Setup Guide](docs/setup/README.md).

## Running Tests

BlueChip includes both unit/component tests and end-to-end tests.

-   **Unit and Component Tests (Vitest):**
    ```bash
    npm run test
    ```
-   **End-to-End Tests (Playwright):**
    ```bash
    npm run test:e2e
    ```
For comprehensive testing instructions, refer to the [Testing Guide](docs/testing/README.md).

## Deployment

The application can be deployed to Vercel for the frontend and Convex Cloud for the backend.

-   **Frontend Deployment (Vercel):** Connect your GitHub repository to Vercel and ensure environment variables are configured.
-   **Backend Deployment (Convex Cloud):** Use `npx convex deploy` to deploy your Convex functions and schema.

For detailed deployment steps, consult the [Deployment Guide](docs/deployment/README.md).

## Documentation

All project documentation is located in the `docs/` directory.

-   [**Setup Guide**](docs/setup/README.md)
-   [**Testing Guide**](docs/testing/README.md)
-   [**User Guides**](docs/user-guides/README.md)
-   [**Admin Guides**](docs/admin-guides/README.md)
-   [**Deployment Guide**](docs/deployment/README.md)
-   [**Architecture Overview**](docs/architecture/README.md)

## Contributing

We welcome contributions to BlueChip! Please refer to our [Contributing Guidelines](CONTRIBUTING.md) (coming soon) for more information.

## License

This project is licensed under the [MIT License](LICENSE) (coming soon).