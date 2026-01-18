import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

export const listByUser = query({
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

    const subscriptions = await ctx.db
      .query("subscriptions")
      .withIndex("by_userId_stockId", (q) => q.eq("userId", user._id))
      .collect();

    return await Promise.all(
      subscriptions.map(async (sub) => {
        const stock = await ctx.db.get(sub.stockId);
        return {
          ...sub,
          stock: stock ? {
            _id: stock._id,
            symbol: stock.symbol,
            companyName: stock.companyName,
          } : null,
        };
      })
    );
  },
});

export const toggleSubscription = mutation({
  args: { stockId: v.id("stocks") },
  handler: async (ctx, { stockId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    const existingSubscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_userId_stockId", (q) =>
        q.eq("userId", user._id).eq("stockId", stockId)
      )
      .unique();

    if (existingSubscription) {
      await ctx.db.patch(existingSubscription._id, {
        isActive: !existingSubscription.isActive,
      });
      return existingSubscription._id;
    } else {
      const newSubscriptionId = await ctx.db.insert("subscriptions", {
        userId: user._id,
        stockId,
        isActive: true,
        subscribedAt: Date.now(),
      });
      return newSubscriptionId;
    }
  },
});
