# Admin Guide

This guide provides information for administrators on managing the BlueChip stock market auction platform.

## Table of Contents
- [Admin Panel Access](#admin-panel-access)
- [Stock Management](#stock-management)
- [System Reset](#system-reset)
- [Monitoring (Analytics)](#monitoring-analytics)

## Admin Panel Access

The Admin Panel is accessible only to users with `isAdmin` privileges. If you are an administrator, you can navigate to the `/admin` route directly after logging in. The system will automatically redirect non-admin users away from this page.

## Stock Management

The Stock Management section allows administrators to add, edit, and delete stocks available for auction.

### Add New Stock

1.  Navigate to the Admin Panel.
2.  Click the "Add New Stock" button.
3.  Fill in the required details:
    -   **Symbol:** Unique stock ticker symbol (e.g., "TSLA").
    -   **Company Name:** Full name of the company (e.g., "Tesla Inc.").
    -   **Current Price:** The initial price of the stock. This will be updated by bids.
    -   **Opening Price:** The starting price of the stock for the auction.
    -   **Auction End Time:** The date and time when the auction for this stock will conclude.
    -   **Min Bid Increment:** The minimum amount by which a new bid must exceed the current price.
    -   **Total Volume:** Initial trading volume (usually 0 for new stocks).
4.  Click "Create Stock" to add it to the platform. The `auctionStatus` will default to "scheduled."

### Edit Existing Stock

1.  In the Admin Panel, locate the stock you wish to edit in the "Existing Stocks" table.
2.  Click the "Edit" button next to the stock entry.
3.  Modify the desired fields.
    -   **Restriction:** You cannot change the `Current Price` or `Opening Price` of a stock if any bids have already been placed on it. This is to maintain auction integrity. You can, however, change other fields like `Company Name`, `Auction End Time`, etc.
4.  Click "Update Stock" to save your changes.

### Delete Stock

1.  In the Admin Panel, locate the stock you wish to delete.
2.  Click the "Delete" button next to the stock entry.
3.  A confirmation dialog will appear. Confirm to proceed with deletion.
    -   **Important:** Deleting a stock is a permanent action. All associated bids, price history, subscriptions, and notifications for that stock will also be removed.

## System Reset

The System Reset feature is a powerful tool to clear transactional data from the platform.

1.  Navigate to the Admin Panel.
2.  Locate the "System Reset" section.
3.  Read the warning carefully: This action will clear all bids, price history, subscriptions, and notifications. Stock definitions will be preserved, but their current prices will be reset to their opening prices, and their auction status will be set to "scheduled."
4.  Click the "Reset System" button.
5.  A confirmation dialog will appear. Confirm to proceed. This action cannot be undone.

## Monitoring (Analytics)

*(This section is currently a placeholder for future analytics and monitoring features.)*

-   Future implementations may include:
    -   Total auctions, bids today, most active stock, user count.
    -   Detailed logs and performance metrics.
    -   User activity tracking.
