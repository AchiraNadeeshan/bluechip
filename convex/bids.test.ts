import { test, expect } from "vitest";
import { type API } from "./_generated/api";
import { MockConvexClient } from "convex-test";
import { GenericId } from "convex/values";
import { UserIdentity } from "convex/server";
import { Id } from "./_generated/dataModel";

const mockConvex = MockConvexClient();

const user1Identity: UserIdentity = {
  tokenIdentifier: "test|1",
  email: "user1@example.com",
  issuer: "test",
  _tokenIdentifier: "test",
  _email: "user1@example.com",
};

const user2Identity: UserIdentity = {
  tokenIdentifier: "test|2",
  email: "user2@example.com",
  issuer: "test",
  _tokenIdentifier: "test",
  _email: "user2@example.com",
};

const mockStockId = "stock1" as Id<"stocks">;
const mockUser1Id = "user1" as Id<"users">;
const mockUser2Id = "user2" as Id<"users">;
const mockBidId = "bid1" as Id<"bids">;

test("placeBid - successful bid", async () => {
  const t = mockConvex.with.mutation("bids:placeBid");
  t.context.auth.getUserIdentity.returns(user1Identity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockUser1Id, email: "user1@example.com", displayName: "user1" });
  t.context.db.get.returns((id) => {
    if (id === mockStockId)
      return {
        _id: mockStockId,
        currentPrice: 100,
        minBidIncrement: 10,
        auctionStatus: "active",
      };
    return null;
  });
  t.context.db.query.withIndex("by_stockId_timestamp").returns(null); // No previous bids

  const bidId = await t("bids:placeBid", {
    stockId: mockStockId,
    bidAmount: 120,
  });
  expect(bidId).toBeDefined();
});

test("placeBid - not authenticated", async () => {
  const t = mockConvex.with.mutation("bids:placeBid");
  t.context.auth.getUserIdentity.returns(null);
  await expect(
    t("bids:placeBid", { stockId: mockStockId, bidAmount: 120 })
  ).rejects.toThrow("Not authenticated");
});

test("placeBid - auction not active", async () => {
  const t = mockConvex.with.mutation("bids:placeBid");
  t.context.auth.getUserIdentity.returns(user1Identity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockUser1Id, email: "user1@example.com", displayName: "user1" });
  t.context.db.get.returns((id) => {
    if (id === mockStockId)
      return { _id: mockStockId, currentPrice: 100, auctionStatus: "ended" };
    return null;
  });
  await expect(
    t("bids:placeBid", { stockId: mockStockId, bidAmount: 120 })
  ).rejects.toThrow("Auction is not active");
});

test("placeBid - bid too low", async () => {
  const t = mockConvex.with.mutation("bids:placeBid");
  t.context.auth.getUserIdentity.returns(user1Identity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockUser1Id, email: "user1@example.com", displayName: "user1" });
  t.context.db.get.returns((id) => {
    if (id === mockStockId)
      return {
        _id: mockStockId,
        currentPrice: 100,
        minBidIncrement: 10,
        auctionStatus: "active",
      };
    return null;
  });
  await expect(
    t("bids:placeBid", { stockId: mockStockId, bidAmount: 105 })
  ).rejects.toThrow(
    "Bid must be higher than the current price by at least $10"
  );
});

test("placeBid - user outbidding themselves", async () => {
  const t = mockConvex.with.mutation("bids:placeBid");
  t.context.auth.getUserIdentity.returns(user1Identity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockUser1Id, email: "user1@example.com", displayName: "user1" });
  t.context.db.get.returns((id) => {
    if (id === mockStockId)
      return {
        _id: mockStockId,
        currentPrice: 100,
        minBidIncrement: 10,
        auctionStatus: "active",
      };
    return null;
  });
  t.context.db.query.withIndex("by_stockId_timestamp").returns({
    _id: "prevBid" as Id<"bids">,
    userId: mockUser1Id,
    bidAmount: 100,
    timestamp: Date.now() - 1000,
  });

  await expect(
    t("bids:placeBid", { stockId: mockStockId, bidAmount: 120 })
  ).rejects.toThrow("You are already the highest bidder.");
});

test("cancelBid - successful cancellation", async () => {
  const t = mockConvex.with.mutation("bids:cancelBid");
  t.context.auth.getUserIdentity.returns(user1Identity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockUser1Id, email: "user1@example.com", displayName: "user1" });
  t.context.db.get.returns((id) => {
    if (id === mockBidId)
      return {
        _id: mockBidId,
        userId: mockUser1Id,
        stockId: mockStockId,
        status: "active",
        timestamp: Date.now() - 1000,
        isHighestBid: false,
      };
    if (id === mockStockId)
      return {
        _id: mockStockId,
        currentPrice: 110,
        openingPrice: 100,
        auctionStatus: "active",
      };
    return null;
  });
  t.context.db.query.withIndex("by_stockId_timestamp").returns([]); // No newer bids

  await t("bids:cancelBid", { bidId: mockBidId });
  // Expect no error to be thrown
});

test("cancelBid - bid not found", async () => {
  const t = mockConvex.with.mutation("bids:cancelBid");
  t.context.auth.getUserIdentity.returns(user1Identity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockUser1Id, email: "user1@example.com", displayName: "user1" });
  t.context.db.get.returns(null);
  await expect(t("bids:cancelBid", { bidId: mockBidId })).rejects.toThrow(
    "Bid not found"
  );
});

test("cancelBid - not authorized to cancel", async () => {
  const t = mockConvex.with.mutation("bids:cancelBid");
  t.context.auth.getUserIdentity.returns(user2Identity); // Different user
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockUser2Id, email: "user2@example.com", displayName: "user2" });
  t.context.db.get.returns((id) => {
    if (id === mockBidId)
      return {
        _id: mockBidId,
        userId: mockUser1Id,
        stockId: mockStockId,
        status: "active",
        timestamp: Date.now() - 1000,
      };
    return null;
  });
  await expect(t("bids:cancelBid", { bidId: mockBidId })).rejects.toThrow(
    "You can only cancel your own bids."
  );
});

test("cancelBid - bid older than 15 minutes", async () => {
  const t = mockConvex.with.mutation("bids:cancelBid");
  t.context.auth.getUserIdentity.returns(user1Identity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockUser1Id, email: "user1@example.com", displayName: "user1" });
  t.context.db.get.returns((id) => {
    if (id === mockBidId)
      return {
        _id: mockBidId,
        userId: mockUser1Id,
        stockId: mockStockId,
        status: "active",
        timestamp: Date.now() - 20 * 60 * 1000, // 20 minutes ago
        isHighestBid: false,
      };
    if (id === mockStockId)
      return {
        _id: mockStockId,
        currentPrice: 110,
        openingPrice: 100,
        auctionStatus: "active",
      };
    return null;
  });
  t.context.db.query.withIndex("by_stockId_timestamp").returns([]);
  await expect(t("bids:cancelBid", { bidId: mockBidId })).rejects.toThrow(
    "Bids can only be cancelled within 15 minutes."
  );
});

test("cancelBid - newer bids exist", async () => {
  const t = mockConvex.with.mutation("bids:cancelBid");
  t.context.auth.getUserIdentity.returns(user1Identity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockUser1Id, email: "user1@example.com", displayName: "user1" });
  t.context.db.get.returns((id) => {
    if (id === mockBidId)
      return {
        _id: mockBidId,
        userId: mockUser1Id,
        stockId: mockStockId,
        status: "active",
        timestamp: Date.now() - 10000,
        isHighestBid: false,
      };
    if (id === mockStockId)
      return {
        _id: mockStockId,
        currentPrice: 110,
        openingPrice: 100,
        auctionStatus: "active",
      };
    return null;
  });
  t.context.db.query.withIndex("by_stockId_timestamp").returns([
    {
      _id: "newerBid" as Id<"bids">,
      userId: mockUser2Id,
      stockId: mockStockId,
      status: "active",
      timestamp: Date.now() - 5000,
    },
  ]);
  await expect(t("bids:cancelBid", { bidId: mockBidId })).rejects.toThrow(
    "Cannot cancel bid, newer bids have been placed."
  );
});

test("cancelBid - highest bidder, auction ending soon", async () => {
  const t = mockConvex.with.mutation("bids:cancelBid");
  t.context.auth.getUserIdentity.returns(user1Identity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockUser1Id, email: "user1@example.com", displayName: "user1" });
  t.context.db.get.returns((id) => {
    if (id === mockBidId)
      return {
        _id: mockBidId,
        userId: mockUser1Id,
        stockId: mockStockId,
        status: "active",
        timestamp: Date.now() - 1000,
        isHighestBid: true,
      };
    if (id === mockStockId)
      return {
        _id: mockStockId,
        currentPrice: 110,
        openingPrice: 100,
        auctionStatus: "active",
        auctionEndTime: Date.now() + 3 * 60 * 1000, // 3 minutes from now
      };
    return null;
  });
  t.context.db.query.withIndex("by_stockId_timestamp").returns([]);
  await expect(t("bids:cancelBid", { bidId: mockBidId })).rejects.toThrow(
    "Cannot cancel: you are the highest bidder and auction ends in less than 5 minutes."
  );
});

test("cancelBid - highest bid, reverts price", async () => {
  const t = mockConvex.with.mutation("bids:cancelBid");
  t.context.auth.getUserIdentity.returns(user1Identity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockUser1Id, email: "user1@example.com", displayName: "user1" });
  t.context.db.get.returns((id) => {
    if (id === mockBidId)
      return {
        _id: mockBidId,
        userId: mockUser1Id,
        stockId: mockStockId,
        status: "active",
        timestamp: Date.now() - 1000,
        bidAmount: 120,
        isHighestBid: true,
      };
    if (id === "prevHighestBid" as Id<"bids">)
      return {
        _id: "prevHighestBid" as Id<"bids">,
        userId: mockUser2Id,
        stockId: mockStockId,
        status: "outbid",
        timestamp: Date.now() - 5000,
        bidAmount: 110,
        isHighestBid: false,
      };
    if (id === mockStockId)
      return {
        _id: mockStockId,
        currentPrice: 120,
        openingPrice: 100,
        auctionStatus: "active",
        auctionEndTime: Date.now() + 10 * 60 * 1000,
      };
    return null;
  });
  t.context.db.query.withIndex("by_stockId_timestamp").returns([]); // No newer bids
  t.context.db.query
    .withIndex("by_stockId_timestamp", (q) =>
      q.eq("stockId", mockStockId).lt("timestamp", Date.now() - 1000)
    )
    .order("desc")
    .first()
    .returns({
      _id: "prevHighestBid" as Id<"bids">,
      userId: mockUser2Id,
      stockId: mockStockId,
      status: "outbid",
      timestamp: Date.now() - 5000,
      bidAmount: 110,
      isHighestBid: false,
    });

  await t("bids:cancelBid", { bidId: mockBidId });
  // Verify that patch was called with correct arguments
  expect(t.context.db.patch).toHaveBeenCalledWith(mockStockId, {
    currentPrice: 110,
  });
  expect(t.context.db.patch).toHaveBeenCalledWith("prevHighestBid", {
    isHighestBid: true,
  });
});
