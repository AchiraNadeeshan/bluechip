import { query, internalMutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return [];
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .unique();

    if (!user) {
      return [];
    }

    return await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .order("desc")
      .collect();
  },
});

export const sendNotification = internalMutation({
  args: {
    userId: v.id("users"),
    type: v.union(
      v.literal("outbid"),
      v.literal("won"),
      v.literal("cancelled"),
      v.literal("auction_ending")
    ),
    stockId: v.id("stocks"),
    message: v.string(),
  },
  handler: async (ctx, { userId, type, stockId, message }) => {
    await ctx.db.insert("notifications", {
      userId,
      type,
      stockId,
      message,
      isRead: false,
      createdAt: Date.now(),
    });
  },
});