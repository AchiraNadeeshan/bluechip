import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

export const placeBid = mutation({
  args: {
    stockId: v.id("stocks"),
    bidAmount: v.number(),
  },
  handler: async (ctx, { stockId, bidAmount }) => {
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

    const stock = await ctx.db.get(stockId);
    if (!stock) {
      throw new Error("Stock not found");
    }

    if (stock.auctionStatus !== "active") {
      throw new Error("Auction is not active");
    }

    // Check if the user is trying to outbid themselves
    const currentHighestBid = await ctx.db
      .query("bids")
      .withIndex("by_stockId_timestamp", (q) => q.eq("stockId", stockId))
      .order("desc")
      .first();

    if (currentHighestBid && currentHighestBid.userId === user._id) {
      throw new Error("You are already the highest bidder.");
    }

    if (bidAmount <= stock.currentPrice + stock.minBidIncrement) {
      throw new Error(
        `Bid must be higher than the current price by at least $${stock.minBidIncrement}`
      );
    }

    // Update previous highest bid to "outbid"
    if (currentHighestBid) {
      await ctx.db.patch(currentHighestBid._id, { status: "outbid" });

      // Notify previous highest bidder
      const previousHighestBidder = await ctx.db.get(currentHighestBid.userId);
      if (previousHighestBidder) {
        await ctx.scheduler.runAfter(
          0,
          internal.notifications.sendNotification,
          {
            userId: previousHighestBidder._id,
            type: "outbid",
            stockId: stock._id,
            message: `You have been outbid on ${stock.symbol} by $${bidAmount.toFixed(2)}`,
          }
        );
      }
    }

    // Insert new bid
    const newBidId = await ctx.db.insert("bids", {
      stockId,
      userId: user._id,
      displayName: user.displayName!,
      bidAmount,
      timestamp: Date.now(),
      status: "active",
      isHighestBid: true,
    });

    // Update stock currentPrice and totalVolume
    await ctx.db.patch(stock._id, {
      currentPrice: bidAmount,
      totalVolume: stock.totalVolume + 1,
    });

    // Create price history entry
    await ctx.db.insert("priceHistory", {
      stockId,
      price: bidAmount,
      timestamp: Date.now(),
      type: "bid",
    });

    // Auto-subscribe user to stock
    const existingSubscription = await ctx.db
      .query("subscriptions")
      .withIndex("by_userId_stockId", (q) =>
        q.eq("userId", user._id).eq("stockId", stockId)
      )
      .unique();

    if (!existingSubscription) {
      await ctx.db.insert("subscriptions", {
        userId: user._id,
        stockId,
        isActive: true,
        subscribedAt: Date.now(),
      });
    } else {
      await ctx.db.patch(existingSubscription._id, { isActive: true });
    }

    return newBidId;
  },
});

export const listByStock = query({
  args: {
    stockId: v.id("stocks"),
  },
  handler: async (ctx, { stockId }) => {
    return await ctx.db
      .query("bids")
      .withIndex("by_stockId_timestamp", (q) => q.eq("stockId", stockId))
      .order("desc")
      .take(100);
  },
});

export const cancelBid = mutation({
  args: {
    bidId: v.id("bids"),
  },
  handler: async (ctx, { bidId }) => {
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

    const bidToCancel = await ctx.db.get(bidId);
    if (!bidToCancel) {
      throw new Error("Bid not found");
    }

    if (bidToCancel.userId !== user._id) {
      throw new Error("You can only cancel your own bids.");
    }

    if (bidToCancel.status !== "active") {
      throw new Error("Only active bids can be cancelled.");
    }

    const stock = await ctx.db.get(bidToCancel.stockId);
    if (!stock) {
      throw new Error("Stock not found.");
    }

    // Rule 1: Allowed within 15 minutes IF no newer bids placed after yours
    const fifteenMinutesAgo = Date.now() - 15 * 60 * 1000;
    if (bidToCancel.timestamp < fifteenMinutesAgo) {
      throw new Error("Bids can only be cancelled within 15 minutes.");
    }

    const newerBids = await ctx.db
      .query("bids")
      .withIndex("by_stockId_timestamp", (q) =>
        q
          .eq("stockId", bidToCancel.stockId)
          .gt("timestamp", bidToCancel.timestamp)
      )
      .collect();

    if (newerBids.length > 0) {
      throw new Error("Cannot cancel bid, newer bids have been placed.");
    }

    // Rule 2: Cannot cancel if highest bidder and auction ending <5 min
    const fiveMinutesFromNow = Date.now() + 5 * 60 * 1000;
    if (bidToCancel.isHighestBid && stock.auctionEndTime < fiveMinutesFromNow) {
      throw new Error(
        "Cannot cancel: you are the highest bidder and auction ends in less than 5 minutes."
      );
    }

    await ctx.db.patch(bidId, { status: "cancelled", isHighestBid: false });

    // If the cancelled bid was the highest, revert stock price to previous highest bid
    if (bidToCancel.isHighestBid) {
      const previousHighestBid = await ctx.db
        .query("bids")
        .withIndex("by_stockId_timestamp", (q) =>
          q.eq("stockId", stock._id).lt("timestamp", bidToCancel.timestamp)
        )
        .order("desc")
        .first();

      await ctx.db.patch(stock._id, {
        currentPrice: previousHighestBid?.bidAmount || stock.openingPrice,
      });

      if (previousHighestBid) {
        await ctx.db.patch(previousHighestBid._id, { isHighestBid: true });
      }
    }
  },
});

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

    return await ctx.db
      .query("bids")
      .withIndex("by_userId_timestamp", (q) => q.eq("userId", user._id))
      .order("desc")
      .collect()
      .then(async (bids) => {
        return await Promise.all(
          bids.map(async (bid) => {
            const stock = await ctx.db.get(bid.stockId);
            return {
              ...bid,
              stock: stock
                ? {
                    _id: stock._id,
                    symbol: stock.symbol,
                    companyName: stock.companyName,
                    auctionEndTime: stock.auctionEndTime,
                    auctionStatus: stock.auctionStatus,
                  }
                : null,
            };
          })
        );
      });
  },
});

export const getAdminBidStats = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (
      !identity ||
      !(
        await ctx.db
          .query("users")
          .withIndex("by_email", (q) => q.eq("email", identity.email!))
          .unique()
      )?.isAdmin
    ) {
      throw new Error("Unauthorized");
    }

    const allBids = await ctx.db.query("bids").collect();
    const totalBids = allBids.length;

    const today = new Date();
    today.setHours(0, 0, 0, 0); // Start of today

    const bidsToday = allBids.filter(
      (bid) => bid.timestamp >= today.getTime()
    ).length;

    return {
      totalBids,
      bidsToday,
    };
  },
});
