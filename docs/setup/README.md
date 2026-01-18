# Setup Guide

This section provides instructions for setting up the BlueChip project, including Convex configuration, environment variables, and the first run process.

## Table of Contents
- [Installation](#installation)
- [Convex Configuration](#convex-configuration)
- [Environment Variables](#environment-variables)
- [First Run](#first-run)

## Installation

To get started, clone the repository and install the dependencies:

```bash
git clone https://github.com/your-repo/bluechip.git
cd bluechip
npm install
```

## Convex Configuration

Follow these steps to configure Convex for your project:

1.  **Initialize Convex:**
    Run `npx convex dev` in your project root. This will set up the Convex backend environment and create the `convex/` directory.

2.  **Deploy Schema:**
    Ensure your `convex/schema.ts` is correctly defined according to the project's data models. Convex will automatically deploy the schema when you run `npx convex dev` or `npx convex deploy`.

3.  **Authentication Setup:**
    Configure Google OAuth and Email/Password authentication in your Convex dashboard.

## Environment Variables

Create a `.env.local` file in your project root with the following variables:

```
NEXT_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_your_clerk_publishable_key
CLERK_SECRET_KEY=sk_live_your_clerk_secret_key
```

Replace `your-deployment.convex.cloud`, `pk_live_your_clerk_publishable_key`, and `sk_live_your_clerk_secret_key` with your actual Convex deployment URL and Clerk API keys.

## First Run

After completing the installation and configuration, start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.
