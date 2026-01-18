import { query } from "./_generated/server";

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

export const sendNotification = mutation({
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
    // In a real application, you might want more sophisticated authorization
    // to ensure only trusted sources can send notifications.
    // For now, we'll allow any authenticated user to send notifications,
    // but typically this would be restricted to backend functions or admin.

    // No authentication check here as this might be called by internal cron jobs or mutations
    // which already have their own auth checks or run as system processes.
    // The userId passed in args will ensure notification goes to the correct user.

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
