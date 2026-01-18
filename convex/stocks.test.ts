import { test, expect } from "vitest";
import { type API } from "./_generated/api";
import { MockConvexClient } from "convex-test";
import { GenericId } from "convex/values";
import { UserIdentity } from "convex/server";
import { Id } from "./_generated/dataModel";

const mockConvex = MockConvexClient();

const adminIdentity: UserIdentity = {
  tokenIdentifier: "test|admin",
  email: "admin@example.com",
  issuer: "test",
  _tokenIdentifier: "test",
  _email: "admin@example.com",
};

const nonAdminIdentity: UserIdentity = {
  tokenIdentifier: "test|user",
  email: "user@example.com",
  issuer: "test",
  _tokenIdentifier: "test",
  _email: "user@example.com",
};

const mockAdminUserId = "adminUser" as Id<"users">;
const mockNonAdminUserId = "nonAdminUser" as Id<"users">;
const mockStockId = "stock1" as Id<"stocks">;
const mockBidId = "bid1" as Id<"bids">;

test("add stock - as admin", async () => {
  const t = mockConvex.with.mutation("stocks:add");
  t.context.auth.getUserIdentity.returns(adminIdentity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockAdminUserId, email: "admin@example.com", isAdmin: true });

  const stockId = await t("stocks:add", {
    symbol: "TSLA",
    companyName: "Tesla Inc.",
    currentPrice: 100,
    openingPrice: 100,
    auctionEndTime: Date.now() + 3600000,
    minBidIncrement: 1,
    totalVolume: 0,
  });
  expect(stockId).toBeDefined();
});

test("add stock - as non-admin", async () => {
  const t = mockConvex.with.mutation("stocks:add");
  t.context.auth.getUserIdentity.returns(nonAdminIdentity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockNonAdminUserId, email: "user@example.com", isAdmin: false });

  await expect(
    t("stocks:add", {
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
  const t = mockConvex.with.mutation("stocks:edit");
  t.context.auth.getUserIdentity.returns(adminIdentity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockAdminUserId, email: "admin@example.com", isAdmin: true });
  t.context.db.get.returns((id) => {
    if (id === mockStockId)
      return {
        _id: mockStockId,
        currentPrice: 100,
        openingPrice: 100,
        auctionStatus: "scheduled",
      };
    return null;
  });
  t.context.db.query.withIndex("by_stockId_timestamp").returns(null); // No bids

  await t("stocks:edit", {
    id: mockStockId,
    updates: { currentPrice: 110, openingPrice: 105 },
  });
  // Expect no error to be thrown
});

test("edit stock - as admin, with bids, cannot change price", async () => {
  const t = mockConvex.with.mutation("stocks:edit");
  t.context.auth.getUserIdentity.returns(adminIdentity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockAdminUserId, email: "admin@example.com", isAdmin: true });
  t.context.db.get.returns((id) => {
    if (id === mockStockId)
      return {
        _id: mockStockId,
        currentPrice: 100,
        openingPrice: 100,
        auctionStatus: "active",
      };
    return null;
  });
  t.context.db.query.withIndex("by_stockId_timestamp").returns({
    _id: mockBidId,
    stockId: mockStockId,
    bidAmount: 105,
    timestamp: Date.now() - 1000,
  }); // Bids exist

  await expect(
    t("stocks:edit", { id: mockStockId, updates: { currentPrice: 110 } })
  ).rejects.toThrow(
    "Cannot edit currentPrice or openingPrice when bids already exist for this stock."
  );
});

test("edit stock - as admin, with bids, can change other fields", async () => {
  const t = mockConvex.with.mutation("stocks:edit");
  t.context.auth.getUserIdentity.returns(adminIdentity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockAdminUserId, email: "admin@example.com", isAdmin: true });
  t.context.db.get.returns((id) => {
    if (id === mockStockId)
      return {
        _id: mockStockId,
        currentPrice: 100,
        openingPrice: 100,
        auctionStatus: "active",
      };
    return null;
  });
  t.context.db.query.withIndex("by_stockId_timestamp").returns({
    _id: mockBidId,
    stockId: mockStockId,
    bidAmount: 105,
    timestamp: Date.now() - 1000,
  }); // Bids exist

  await t("stocks:edit", { id: mockStockId, updates: { companyName: "New Name" } });
  // Expect no error to be thrown
});

test("remove stock - as admin", async () => {
  const t = mockConvex.with.mutation("stocks:remove");
  t.context.auth.getUserIdentity.returns(adminIdentity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockAdminUserId, email: "admin@example.com", isAdmin: true });
  t.context.db.query.withIndex("by_stockId_timestamp").returns([]); // No bids

  await t("stocks:remove", { id: mockStockId });
  // Expect no error to be thrown
});

test("remove stock - as non-admin", async () => {
  const t = mockConvex.with.mutation("stocks:remove");
  t.context.auth.getUserIdentity.returns(nonAdminIdentity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: mockNonAdminUserId, email: "user@example.com", isAdmin: false });

  await expect(t("stocks:remove", { id: mockStockId })).rejects.toThrow(
    "Unauthorized"
  );
});