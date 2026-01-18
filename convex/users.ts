import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

/**
 * Gets the user record for the currently authenticated user.
 * Returns null if the user is not authenticated.
 */
export const currentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .unique();
    return user;
  },
});

/**
 * Creates a new user record or returns the existing one.
 * Called after a user signs up.
 */
export const createUser = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Called createUser without authentication present");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .unique();

    if (user !== null) {
      return user._id;
    }

    const newUserId = await ctx.db.insert("users", {
      email: identity.email!,
      authProvider: identity.issuer.replace("https://", "").replace(".com", ""),
      isAdmin: false,
      portfolioBalance: 100000, // Starting balance
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });

    return newUserId;
  },
});

/**
 * Updates the user's display name.
 */
export const updateDisplayName = mutation({
  args: { displayName: v.string() },
  handler: async (ctx, { displayName }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    // Add validation for display name (length, characters, uniqueness) here
    if (displayName.length < 3 || displayName.length > 20) {
      throw new Error("Display name must be between 3 and 20 characters.");
    }
    if (!/^[a-zA-Z0-9_]+$/.test(displayName)) {
      throw new Error("Display name can only contain letters, numbers, and underscores.");
    }
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_displayName", (q) => q.eq("displayName", displayName))
      .unique();
    if (existingUser) {
      throw new Error("Display name is already taken.");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    if (user.lastDisplayNameChange && user.lastDisplayNameChange > thirtyDaysAgo) {
      throw new Error("Display name can only be changed once every 30 days.");
    }

    await ctx.db.patch(user._id, { displayName, lastDisplayNameChange: Date.now() });
  },
});

export const getUserStatistics = query({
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

    if (!user) {
      throw new Error("User not found");
    }

    const userBids = await ctx.db
      .query("bids")
      .withIndex("by_userId_timestamp", (q) => q.eq("userId", user._id))
      .collect();

    const totalBids = userBids.length;
    const auctionsWon = userBids.filter((bid) => bid.status === "won").length;
    const totalAmountBid = userBids.reduce((sum, bid) => sum + bid.bidAmount, 0);

    const uniqueAuctionsParticipated = new Set(userBids.map(bid => bid.stockId.toString()));
    const successRate = totalBids > 0 ? (auctionsWon / uniqueAuctionsParticipated.size) * 100 : 0;

    return {
      totalBids,
      auctionsWon,
      totalAmountBid,
      successRate: successRate.toFixed(2),
    };
  },
});

export const isAdmin = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return false;
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .unique();

    return user?.isAdmin || false;
  },
});

export const updateNotificationPreferences = mutation({
  args: {
    emailNotificationsEnabled: v.optional(v.boolean()),
    inAppNotificationsEnabled: v.optional(v.boolean()),
  },
  handler: async (ctx, { emailNotificationsEnabled, inAppNotificationsEnabled }) => {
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

    const updates: {
      emailNotificationsEnabled?: boolean;
      inAppNotificationsEnabled?: boolean;
    } = {};

    if (emailNotificationsEnabled !== undefined) {
      updates.emailNotificationsEnabled = emailNotificationsEnabled;
    }
    if (inAppNotificationsEnabled !== undefined) {
      updates.inAppNotificationsEnabled = inAppNotificationsEnabled;
    }

    await ctx.db.patch(user._id, updates);
  },
});

export const deleteUser = mutation({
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

    if (!user) {
      throw new Error("User not found");
    }

    // Delete associated bids - use by_userId_timestamp index
    const userBids = await ctx.db
      .query("bids")
      .withIndex("by_userId_timestamp", (q) => q.eq("userId", user._id))
      .collect();
    await Promise.all(userBids.map((bid) => ctx.db.delete(bid._id)));

    // Delete associated subscriptions - use by_userId index
    const userSubscriptions = await ctx.db
      .query("subscriptions")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .collect();
    await Promise.all(userSubscriptions.map((sub) => ctx.db.delete(sub._id)));

    // Delete associated notifications
    const userNotifications = await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .collect();
    await Promise.all(userNotifications.map((notif) => ctx.db.delete(notif._id)));

    // Finally, delete the user record
    await ctx.db.delete(user._id);
  },
});

export const getAdminUserStats = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || !(await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", identity.email!)).unique())?.isAdmin) {
      throw new Error("Unauthorized");
    }

    const totalUsers = await ctx.db.query("users").collect();

    return {
      totalUsers: totalUsers.length,
    };
  },
});