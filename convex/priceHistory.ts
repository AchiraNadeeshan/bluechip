import { query } from "./_generated/server";
import { v } from "convex/values";

export const listByStock = query({
  args: {
    stockId: v.id("stocks"),
  },
  handler: async (ctx, { stockId }) => {
    return await ctx.db
      .query("priceHistory")
      .withIndex("by_stockId_timestamp", (q) => q.eq("stockId", stockId))
      .order("asc")
      .collect();
  },
});
