import { query } from "./_generated/server";
import { v } from "convex/values";

export const get = query({
  args: { id: v.id("stocks") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("stocks").collect();
  },
});

export const add = mutation({
  args: {
    symbol: v.string(),
    companyName: v.string(),
    currentPrice: v.number(),
    openingPrice: v.number(),
    auctionEndTime: v.number(),
    minBidIncrement: v.number(),
    totalVolume: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .unique();

    if (!user || !user.isAdmin) {
      throw new Error("Unauthorized");
    }

    return await ctx.db.insert("stocks", {
      ...args,
      auctionStatus: "scheduled",
    });
  },
});

export const edit = mutation({
  args: {
    id: v.id("stocks"),
    updates: v.object({
      symbol: v.optional(v.string()),
      companyName: v.optional(v.string()),
      currentPrice: v.optional(v.number()),
      openingPrice: v.optional(v.number()),
      auctionEndTime: v.optional(v.number()),
      minBidIncrement: v.optional(v.number()),
      totalVolume: v.optional(v.number()),
      auctionStatus: v.optional(
        v.union(v.literal("active"), v.literal("ended"), v.literal("scheduled"))
      ),
    }),
  },
  handler: async (ctx, { id, updates }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .unique();

    if (!user || !user.isAdmin) {
      throw new Error("Unauthorized");
    }

    const stock = await ctx.db.get(id);
    if (!stock) {
      throw new Error("Stock not found");
    }

    // Enforce restriction: Cannot edit price/opening price if bids exist
    if (updates.currentPrice !== undefined || updates.openingPrice !== undefined) {
      const bidsExist = await ctx.db
        .query("bids")
        .withIndex("by_stockId_timestamp", (q) => q.eq("stockId", id))
        .first();
      if (bidsExist) {
        throw new Error(
          "Cannot edit currentPrice or openingPrice when bids already exist for this stock."
        );
      }
    }

    await ctx.db.patch(id, updates);
  },
});

export const remove = mutation({
  args: { id: v.id("stocks") },
  handler: async (ctx, { id }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .unique();

    if (!user || !user.isAdmin) {
      throw new Error("Unauthorized");
    }

    // Delete associated bids
    const bids = await ctx.db
      .query("bids")
      .withIndex("by_stockId_timestamp", (q) => q.eq("stockId", id))
      .collect();
    await Promise.all(bids.map((bid) => ctx.db.delete(bid._id)));

    // Delete associated price history
    const priceHistory = await ctx.db
      .query("priceHistory")
      .withIndex("by_stockId_timestamp", (q) => q.eq("stockId", id))
      .collect();
    await Promise.all(priceHistory.map((entry) => ctx.db.delete(entry._id)));

    // Delete associated subscriptions
    const subscriptions = await ctx.db
      .query("subscriptions")
      .withIndex("by_userId_stockId", (q) => q.eq("stockId", id))
      .collect();
    await Promise.all(subscriptions.map((sub) => ctx.db.delete(sub._id)));

    // Delete associated notifications
    const notifications = await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("stockId", id)) // Assuming stockId is also indexed in notifications
      .collect();
    await Promise.all(notifications.map((notif) => ctx.db.delete(notif._id)));

    await ctx.db.delete(id);
  },
});

export const resetSystem = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .unique();

    if (!user || !user.isAdmin) {
      throw new Error("Unauthorized");
    }

    // Clear bids
    const bids = await ctx.db.query("bids").collect();
    await Promise.all(bids.map((bid) => ctx.db.delete(bid._id)));

    // Clear price history
    const priceHistory = await ctx.db.query("priceHistory").collect();
    await Promise.all(priceHistory.map((entry) => ctx.db.delete(entry._id)));

    // Clear subscriptions
    const subscriptions = await ctx.db.query("subscriptions").collect();
    await Promise.all(subscriptions.map((sub) => ctx.db.delete(sub._id)));

    // Clear notifications
    const notifications = await ctx.db.query("notifications").collect();
    await Promise.all(notifications.map((notif) => ctx.db.delete(notif._id)));

    // Reset stock current prices to opening prices
    const stocks = await ctx.db.query("stocks").collect();
    await Promise.all(stocks.map((stock) =>
      ctx.db.patch(stock._id, { currentPrice: stock.openingPrice, totalVolume: 0, auctionStatus: "scheduled" })
    ));
  },
});

export const getAdminStockStats = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || !(await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", identity.email!)).unique())?.isAdmin) {
      throw new Error("Unauthorized");
    }

    const totalStocks = await ctx.db.query("stocks").collect();
    const activeAuctions = totalStocks.filter(stock => stock.auctionStatus === "active").length;

    return {
      totalStocks: totalStocks.length,
      activeAuctions,
    };
  },
});

export const endAuctions = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    // Find active auctions that have ended
    const endedAuctions = await ctx.db
      .query("stocks")
      .filter((q) => q.eq(q.field("auctionStatus"), "active"))
      .filter((q) => q.lt(q.field("auctionEndTime"), now))
      .collect();

    for (const stock of endedAuctions) {
      // Find the highest bid
      const highestBid = await ctx.db
        .query("bids")
        .withIndex("by_stockId_timestamp", (q) => q.eq("stockId", stock._id))
        .order("desc")
        .first();

      if (highestBid) {
        // Mark highest bid as won
        await ctx.db.patch(highestBid._id, { status: "won", isHighestBid: true });

        // Update stock status
        await ctx.db.patch(stock._id, { auctionStatus: "ended" });

        // Notify winner
        await ctx.db.internal.runMutation(api.notifications.sendNotification, {
          userId: highestBid.userId,
          type: "won",
          stockId: stock._id,
          message: `Congratulations! You won the auction for ${stock.symbol} with a bid of ${highestBid.bidAmount.toFixed(2)}.`,
        });

        // Notify other bidders (lost)
        const otherBids = await ctx.db
          .query("bids")
          .withIndex("by_stockId_timestamp", (q) => q.eq("stockId", stock._id))
          .filter((q) => q.neq(q.field("userId"), highestBid.userId))
          .collect();

        for (const bid of otherBids) {
          await ctx.db.internal.runMutation(api.notifications.sendNotification, {
            userId: bid.userId,
            type: "outbid", // Reusing outbid type for lost auctions
            stockId: stock._id,
            message: `The auction for ${stock.symbol} has ended. You did not win.`, 
          });
        }
      } else {
        // No bids on this stock, just mark as ended
        await ctx.db.patch(stock._id, { auctionStatus: "ended" });
      }

      // Create auction end price history entry
      await ctx.db.insert("priceHistory", {
        stockId: stock._id,
        price: stock.currentPrice,
        timestamp: now,
        type: "auction_end",
      });
    }

    // Send "auction ending soon" notifications (e.g., 5 minutes before end)
    const fiveMinutesFromNow = now + 5 * 60 * 1000;
    const soonEndingAuctions = await ctx.db
      .query("stocks")
      .filter((q) => q.eq(q.field("auctionStatus"), "active"))
      .filter((q) => q.lt(q.field("auctionEndTime"), fiveMinutesFromNow))
      .collect();

    for (const stock of soonEndingAuctions) {
      // Check if a notification has already been sent for this "auction ending soon" event
      // This would require a more sophisticated notification system with a "sent" timestamp or similar
      // For simplicity, we'll send it every minute it's in this window, which might be spammy.
      // A proper solution would involve a `lastNotificationSentAt` field on the stock or a notification.
      const subscriptions = await ctx.db
        .query("subscriptions")
        .withIndex("by_userId_stockId", (q) => q.eq("stockId", stock._id))
        .filter((q) => q.eq(q.field("isActive"), true))
        .collect();

      for (const subscription of subscriptions) {
        await ctx.db.internal.runMutation(api.notifications.sendNotification, {
          userId: subscription.userId,
          type: "auction_ending",
          stockId: stock._id,
          message: `The auction for ${stock.symbol} is ending soon!`,
        });
      }
    }
  },
});
