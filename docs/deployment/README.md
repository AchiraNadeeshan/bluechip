# Deployment Guide

This guide provides instructions for deploying the BlueChip stock market auction system to production environments.

## Table of Contents
- [Production Checklist](#production-checklist)
- [Frontend Deployment (Vercel)](#frontend-deployment-vercel)
- [Backend Deployment (Convex Cloud)](#backend-deployment-convex-cloud)
- [Continuous Integration/Continuous Deployment (CI/CD)](#continuous-integrationcontinuous-deployment-cicd)

## Production Checklist

Before deploying to production, ensure the following:

-   All environment variables (`NEXT_PUBLIC_CONVEX_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`) are correctly configured for your production environment.
-   All required Convex indexes are deployed.
-   All necessary cron jobs are enabled on Convex.
-   Run all tests (unit, component, and E2E) and ensure they pass.
-   Review security best practices, especially for Clerk and Convex configurations.
-   Ensure all dependencies are up-to-date.
-   Optimize frontend assets for production builds.

## Frontend Deployment (Vercel)

The BlueChip frontend is built with Next.js and can be easily deployed to Vercel.

1.  **Link your Git Repository:** Connect your project's Git repository (GitHub, GitLab, Bitbucket) to Vercel.
2.  **Project Configuration:**
    -   Vercel will usually auto-detect Next.js.
    -   Ensure your `NEXT_PUBLIC_CONVEX_URL` and `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` environment variables are set in your Vercel project settings.
3.  **Deploy:** Vercel will automatically build and deploy your application on every push to the main branch.

## Backend Deployment (Convex Cloud)

The BlueChip backend is powered by Convex and deployed to Convex Cloud.

1.  **Login to Convex:** Ensure you are logged in to your Convex account from your terminal:
    ```bash
    npx convex login
    ```
2.  **Deploy Functions:** Deploy your Convex functions and schema:
    ```bash
    npx convex deploy
    ```
    This command will deploy all functions in your `convex/` directory and apply any schema changes defined in `convex/schema.ts`.
3.  **Environment Variables:** Set your `CLERK_SECRET_KEY` in your Convex project settings.
4.  **Cron Jobs:** Ensure the `convex/crons.ts` is deployed and the cron jobs (e.g., `end-auctions`) are enabled in your Convex dashboard.

## Continuous Integration/Continuous Deployment (CI/CD)

For automated deployments, you can set up CI/CD pipelines.

-   **Example with GitHub Actions:**
    -   You can configure GitHub Actions to:
        -   Run `npm install`
        -   Run `npm run lint`
        -   Run `npm run test` (Vitest)
        -   Run `npm run test:e2e` (Playwright)
        -   Build the Next.js application (`npm run build`)
        -   Deploy the frontend to Vercel
        -   Deploy the Convex backend (`npx convex deploy --cmd=<deploy-command>`)

*(Further details on specific CI/CD pipeline configurations can be added here.)*
