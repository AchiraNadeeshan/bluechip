import { test, expect } from "vitest";
import { convexTest } from "convex-test";
import { api } from "./_generated/api";
import schema from "./schema";

test("placeBid - successful bid", async () => {
  const t = convexTest(schema);
  
  // Create a user
  const userId = await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "user1@example.com",
      displayName: "user1",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: false,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  // Create a stock
  const stockId = await t.run(async (ctx) => {
    return await ctx.db.insert("stocks", {
      symbol: "TEST",
      companyName: "Test Company",
      currentPrice: 100,
      openingPrice: 100,
      auctionEndTime: Date.now() + 60 * 60 * 1000,
      auctionStatus: "active",
      minBidIncrement: 10,
      totalVolume: 0,
    });
  });

  // Place a bid
  await t.mutation(api.bids.placeBid, {
    stockId,
    bidAmount: 120,
  });

  // Verify the bid was created
  const bids = await t.run(async (ctx) => {
    return await ctx.db.query("bids").collect();
  });

  expect(bids).toHaveLength(1);
  expect(bids[0].bidAmount).toBe(120);
  expect(bids[0].userId).toBe(userId);
});

test("placeBid - auction not active", async () => {
  const t = convexTest(schema);
  
  // Create a user
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "user1@example.com",
      displayName: "user1",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: false,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  // Create an ended stock
  const stockId = await t.run(async (ctx) => {
    return await ctx.db.insert("stocks", {
      symbol: "TEST",
      companyName: "Test Company",
      currentPrice: 100,
      openingPrice: 100,
      auctionEndTime: Date.now() - 60 * 60 * 1000,
      auctionStatus: "ended",
      minBidIncrement: 10,
      totalVolume: 0,
    });
  });

  // Try to place a bid
  await expect(
    t.mutation(api.bids.placeBid, {
      stockId,
      bidAmount: 120,
    })
  ).rejects.toThrow("Auction is not active");
});

test("placeBid - bid too low", async () => {
  const t = convexTest(schema);
  
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "user1@example.com",
      displayName: "user1",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: false,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  const stockId = await t.run(async (ctx) => {
    return await ctx.db.insert("stocks", {
      symbol: "TEST",
      companyName: "Test Company",
      currentPrice: 100,
      openingPrice: 100,
      auctionEndTime: Date.now() + 60 * 60 * 1000,
      auctionStatus: "active",
      minBidIncrement: 10,
      totalVolume: 0,
    });
  });

  await expect(
    t.mutation(api.bids.placeBid, {
      stockId,
      bidAmount: 105,
    })
  ).rejects.toThrow("Bid must be higher than the current price by at least $10");
});

test("placeBid - user outbidding themselves", async () => {
  const t = convexTest(schema);
  
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "user1@example.com",
      displayName: "user1",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: false,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  const stockId = await t.run(async (ctx) => {
    return await ctx.db.insert("stocks", {
      symbol: "TEST",
      companyName: "Test Company",
      currentPrice: 100,
      openingPrice: 100,
      auctionEndTime: Date.now() + 60 * 60 * 1000,
      auctionStatus: "active",
      minBidIncrement: 10,
      totalVolume: 0,
    });
  });

  // Place first bid
  await t.mutation(api.bids.placeBid, {
    stockId,
    bidAmount: 120,
  });

  // Try to place another bid
  await expect(
    t.mutation(api.bids.placeBid, {
      stockId,
      bidAmount: 140,
    })
  ).rejects.toThrow("You are already the highest bidder.");
});

test("cancelBid - successful cancellation", async () => {
  const t = convexTest(schema);
  
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "user1@example.com",
      displayName: "user1",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: false,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  const stockId = await t.run(async (ctx) => {
    return await ctx.db.insert("stocks", {
      symbol: "TEST",
      companyName: "Test Company",
      currentPrice: 100,
      openingPrice: 100,
      auctionEndTime: Date.now() + 60 * 60 * 1000,
      auctionStatus: "active",
      minBidIncrement: 10,
      totalVolume: 0,
    });
  });

  // Place a bid
  await t.mutation(api.bids.placeBid, {
    stockId,
    bidAmount: 120,
  });

  // Get the bid ID
  const bid = await t.run(async (ctx) => {
    const bids = await ctx.db.query("bids").collect();
    return bids[0];
  });

  // Cancel the bid
  await t.mutation(api.bids.cancelBid, {
    bidId: bid._id,
  });

  // Verify the bid was cancelled
  const cancelledBid = await t.run(async (ctx) => {
    return await ctx.db.get(bid._id);
  });

  expect(cancelledBid?.status).toBe("cancelled");
});

test("cancelBid - bid older than 15 minutes", async () => {
  const t = convexTest(schema);
  
  const userId = await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "user1@example.com",
      displayName: "user1",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: false,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  const stockId = await t.run(async (ctx) => {
    return await ctx.db.insert("stocks", {
      symbol: "TEST",
      companyName: "Test Company",
      currentPrice: 100,
      openingPrice: 100,
      auctionEndTime: Date.now() + 60 * 60 * 1000,
      auctionStatus: "active",
      minBidIncrement: 10,
      totalVolume: 0,
    });
  });

  // Create an old bid manually
  const bidId = await t.run(async (ctx) => {
    return await ctx.db.insert("bids", {
      stockId,
      userId,
      displayName: "user1",
      bidAmount: 120,
      timestamp: Date.now() - 20 * 60 * 1000, // 20 minutes ago
      status: "active",
      isHighestBid: true,
    });
  });

  // Try to cancel the old bid
  await expect(
    t.mutation(api.bids.cancelBid, { bidId })
  ).rejects.toThrow("Bids can only be cancelled within 15 minutes.");
});