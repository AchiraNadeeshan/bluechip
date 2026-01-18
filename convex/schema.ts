import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    email: v.string(),
    displayName: v.optional(v.string()),
    authProvider: v.string(),
    avatarUrl: v.optional(v.string()),
    portfolioBalance: v.number(),
    isAdmin: v.boolean(),
    lastDisplayNameChange: v.optional(v.number()),
    emailNotificationsEnabled: v.boolean(),
    inAppNotificationsEnabled: v.boolean(),
  })
    .index("by_email", ["email"])
    .index("by_displayName", ["displayName"]),

  stocks: defineTable({
    symbol: v.string(),
    companyName: v.string(),
    currentPrice: v.number(),
    openingPrice: v.number(),
    auctionEndTime: v.number(),
    auctionStatus: v.union(
      v.literal("active"),
      v.literal("ended"),
      v.literal("scheduled")
    ),
    minBidIncrement: v.number(),
    totalVolume: v.number(),
  }).index("by_symbol", ["symbol"]),

  bids: defineTable({
    stockId: v.id("stocks"),
    userId: v.id("users"),
    displayName: v.string(),
    bidAmount: v.number(),
    timestamp: v.number(),
    status: v.union(
      v.literal("active"),
      v.literal("cancelled"),
      v.literal("outbid"),
      v.literal("won")
    ),
    cancellableUntil: v.optional(v.number()),
    isHighestBid: v.boolean(),
  })
    .index("by_stockId_timestamp", ["stockId", "timestamp"])
    .index("by_userId_stockId", ["userId", "stockId"])
    .index("by_userId_timestamp", ["userId", "timestamp"]),

  priceHistory: defineTable({
    stockId: v.id("stocks"),
    price: v.number(),
    timestamp: v.number(),
    type: v.union(
      v.literal("bid"),
      v.literal("auction_start"),
      v.literal("auction_end")
    ),
  }).index("by_stockId_timestamp", ["stockId", "timestamp"]),

  subscriptions: defineTable({
    userId: v.id("users"),
    stockId: v.id("stocks"),
    isActive: v.boolean(),
    subscribedAt: v.number(),
  })
    .index("by_userId_stockId", ["userId", "stockId"])
    .index("by_stockId", ["stockId"])
    .index("by_userId", ["userId"]),

  notifications: defineTable({
    userId: v.id("users"),
    type: v.union(
      v.literal("outbid"),
      v.literal("won"),
      v.literal("cancelled"),
      v.literal("auction_ending")
    ),
    stockId: v.id("stocks"),
    message: v.string(),
    isRead: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_isRead", ["userId", "isRead"])
    .index("by_stockId", ["stockId"]), // Add this line
});
