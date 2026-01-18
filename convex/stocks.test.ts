import { test, expect } from "vitest";
import { convexTest } from "convex-test";
import { api } from "./_generated/api";
import schema from "./schema";
import { Doc } from "./_generated/dataModel";

test("add stock - as admin", async () => {
  const t = convexTest(schema);
  
  // Create an admin user
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "admin@example.com",
      displayName: "admin",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: true,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  // Add a stock as admin
  const stockId = await t.mutation(api.stocks.add, {
    symbol: "TSLA",
    companyName: "Tesla Inc.",
    currentPrice: 100,
    openingPrice: 100,
    auctionEndTime: Date.now() + 3600000,
    minBidIncrement: 1,
    totalVolume: 0,
  });

  expect(stockId).toBeDefined();
  
  // Verify the stock was created
  const stock = await t.run(async (ctx) => {
    return await ctx.db.get(stockId) as Doc<"stocks"> | null;
  });
  
  expect(stock?.symbol).toBe("TSLA");
  expect(stock?.auctionStatus).toBe("scheduled");
});

test("add stock - as non-admin", async () => {
  const t = convexTest(schema);
  
  // Create a non-admin user
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "user@example.com",
      displayName: "user",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: false,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  // Try to add a stock as non-admin
  await expect(
    t.mutation(api.stocks.add, {
      symbol: "TSLA",
      companyName: "Tesla Inc.",
      currentPrice: 100,
      openingPrice: 100,
      auctionEndTime: Date.now() + 3600000,
      minBidIncrement: 1,
      totalVolume: 0,
    })
  ).rejects.toThrow("Unauthorized");
});

test("edit stock - as admin, no bids, change price", async () => {
  const t = convexTest(schema);
  
  // Create an admin user
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "admin@example.com",
      displayName: "admin",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: true,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  // Create a stock
  const stockId = await t.run(async (ctx) => {
    return await ctx.db.insert("stocks", {
      symbol: "TSLA",
      companyName: "Tesla Inc.",
      currentPrice: 100,
      openingPrice: 100,
      auctionEndTime: Date.now() + 3600000,
      auctionStatus: "scheduled",
      minBidIncrement: 1,
      totalVolume: 0,
    });
  });

  // Edit the stock price (no bids exist)
  await t.mutation(api.stocks.edit, {
    id: stockId,
    updates: { currentPrice: 110, openingPrice: 105 },
  });

  // Verify the stock was updated
  const updatedStock = await t.run(async (ctx) => {
    return await ctx.db.get(stockId) as Doc<"stocks"> | null;
  });

  expect(updatedStock?.currentPrice).toBe(110);
  expect(updatedStock?.openingPrice).toBe(105);
});

test("edit stock - as admin, with bids, cannot change price", async () => {
  const t = convexTest(schema);
  
  // Create an admin user
  const userId = await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "admin@example.com",
      displayName: "admin",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: true,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  // Create a stock
  const stockId = await t.run(async (ctx) => {
    return await ctx.db.insert("stocks", {
      symbol: "TSLA",
      companyName: "Tesla Inc.",
      currentPrice: 100,
      openingPrice: 100,
      auctionEndTime: Date.now() + 3600000,
      auctionStatus: "active",
      minBidIncrement: 1,
      totalVolume: 0,
    });
  });

  // Create a bid
  await t.run(async (ctx) => {
    return await ctx.db.insert("bids", {
      stockId,
      userId,
      displayName: "admin",
      bidAmount: 105,
      timestamp: Date.now() - 1000,
      status: "active",
      isHighestBid: true,
    });
  });

  // Try to edit the stock price (bids exist)
  await expect(
    t.mutation(api.stocks.edit, {
      id: stockId,
      updates: { currentPrice: 110 },
    })
  ).rejects.toThrow(
    "Cannot edit currentPrice or openingPrice when bids already exist for this stock."
  );
});

test("edit stock - as admin, with bids, can change other fields", async () => {
  const t = convexTest(schema);
  
  // Create an admin user
  const userId = await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "admin@example.com",
      displayName: "admin",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: true,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  // Create a stock
  const stockId = await t.run(async (ctx) => {
    return await ctx.db.insert("stocks", {
      symbol: "TSLA",
      companyName: "Tesla Inc.",
      currentPrice: 100,
      openingPrice: 100,
      auctionEndTime: Date.now() + 3600000,
      auctionStatus: "active",
      minBidIncrement: 1,
      totalVolume: 0,
    });
  });

  // Create a bid
  await t.run(async (ctx) => {
    return await ctx.db.insert("bids", {
      stockId,
      userId,
      displayName: "admin",
      bidAmount: 105,
      timestamp: Date.now() - 1000,
      status: "active",
      isHighestBid: true,
    });
  });

  // Edit other fields (should succeed)
  await t.mutation(api.stocks.edit, {
    id: stockId,
    updates: { companyName: "New Name" },
  });

  // Verify the stock was updated
  const updatedStock = await t.run(async (ctx) => {
    return await ctx.db.get(stockId) as Doc<"stocks"> | null;
  });

  expect(updatedStock?.companyName).toBe("New Name");
});

test("remove stock - as admin", async () => {
  const t = convexTest(schema);
  
  // Create an admin user
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "admin@example.com",
      displayName: "admin",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: true,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  // Create a stock
  const stockId = await t.run(async (ctx) => {
    return await ctx.db.insert("stocks", {
      symbol: "TSLA",
      companyName: "Tesla Inc.",
      currentPrice: 100,
      openingPrice: 100,
      auctionEndTime: Date.now() + 3600000,
      auctionStatus: "scheduled",
      minBidIncrement: 1,
      totalVolume: 0,
    });
  });

  // Remove the stock
  await t.mutation(api.stocks.remove, { id: stockId });

  // Verify the stock was deleted
  const deletedStock = await t.run(async (ctx) => {
    return await ctx.db.get(stockId);
  });

  expect(deletedStock).toBeNull();
});

test("remove stock - as non-admin", async () => {
  const t = convexTest(schema);
  
  // Create a non-admin user
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "user@example.com",
      displayName: "user",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: false,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  // Create a stock (using admin context would be needed in real scenario)
  const stockId = await t.run(async (ctx) => {
    return await ctx.db.insert("stocks", {
      symbol: "TSLA",
      companyName: "Tesla Inc.",
      currentPrice: 100,
      openingPrice: 100,
      auctionEndTime: Date.now() + 3600000,
      auctionStatus: "scheduled",
      minBidIncrement: 1,
      totalVolume: 0,
    });
  });

  // Try to remove the stock as non-admin
  await expect(
    t.mutation(api.stocks.remove, { id: stockId })
  ).rejects.toThrow("Unauthorized");
});