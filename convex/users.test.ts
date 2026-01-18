import { test, expect } from "vitest";
import { strict as assert } from "assert";
import { type API, type API as _API } from "./_generated/api";
import { Convex, MockConvex, MockConvexClient } from "convex-test";
import { GenericId } from "convex/values";
import { UserIdentity } from "convex/server";

// Mock the API for testing
const mockConvex = MockConvexClient();
const user1Identity: UserIdentity = {
  tokenIdentifier: "test|123",
  email: "test1@example.com",
  issuer: "test",
  _tokenIdentifier: "test",
  _email: "test1@example.com",
};

test("updateDisplayName - valid display name", async () => {
  const t = mockConvex.with.mutation("users:updateDisplayName");
  // Mock `ctx.auth.getUserIdentity`
  t.context.auth.getUserIdentity.returns(user1Identity);
  // Mock `ctx.db.query("users").withIndex("by_email").unique()`
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: "user1" as GenericId<"users">, email: "test1@example.com" });
  // Mock `ctx.db.query("users").withIndex("by_displayName").unique()`
  t.context.db.query.withIndex("by_displayName").returns(null);

  await t("users:updateDisplayName", { displayName: "test_user" });
  // Expect no error to be thrown
});

test("updateDisplayName - display name too short", async () => {
  const t = mockConvex.with.mutation("users:updateDisplayName");
  t.context.auth.getUserIdentity.returns(user1Identity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: "user1" as GenericId<"users">, email: "test1@example.com" });
  t.context.db.query.withIndex("by_displayName").returns(null);

  await expect(
    t("users:updateDisplayName", { displayName: "a" })
  ).rejects.toThrow("Display name must be between 3 and 20 characters.");
});

test("updateDisplayName - display name too long", async () => {
  const t = mockConvex.with.mutation("users:updateDisplayName");
  t.context.auth.getUserIdentity.returns(user1Identity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: "user1" as GenericId<"users">, email: "test1@example.com" });
  t.context.db.query.withIndex("by_displayName").returns(null);

  await expect(
    t("users:updateDisplayName", { displayName: "thisisareallylongdisplayname" })
  ).rejects.toThrow("Display name must be between 3 and 20 characters.");
});

test("updateDisplayName - invalid characters", async () => {
  const t = mockConvex.with.mutation("users:updateDisplayName");
  t.context.auth.getUserIdentity.returns(user1Identity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: "user1" as GenericId<"users">, email: "test1@example.com" });
  t.context.db.query.withIndex("by_displayName").returns(null);

  await expect(
    t("users:updateDisplayName", { displayName: "test-user" })
  ).rejects.toThrow(
    "Display name can only contain letters, numbers, and underscores."
  );
});

test("updateDisplayName - display name already taken", async () => {
  const t = mockConvex.with.mutation("users:updateDisplayName");
  t.context.auth.getUserIdentity.returns(user1Identity);
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: "user1" as GenericId<"users">, email: "test1@example.com" });
  t.context.db.query
    .withIndex("by_displayName")
    .returns({ _id: "user2" as GenericId<"users">, displayName: "existing_user" });

  await expect(
    t("users:updateDisplayName", { displayName: "existing_user" })
  ).rejects.toThrow("Display name is already taken.");
});

test("updateDisplayName - 30-day cooldown enforced", async () => {
  const t = mockConvex.with.mutation("users:updateDisplayName");
  t.context.auth.getUserIdentity.returns(user1Identity);
  const now = Date.now();
  const twentyDaysAgo = now - 20 * 24 * 60 * 60 * 1000;
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: "user1" as GenericId<"users">, email: "test1@example.com", lastDisplayNameChange: twentyDaysAgo });
  t.context.db.query.withIndex("by_displayName").returns(null);

  await expect(
    t("users:updateDisplayName", { displayName: "new_name" })
  ).rejects.toThrow("Display name can only be changed once every 30 days.");
});

test("updateDisplayName - 30-day cooldown not enforced if older than 30 days", async () => {
  const t = mockConvex.with.mutation("users:updateDisplayName");
  t.context.auth.getUserIdentity.returns(user1Identity);
  const now = Date.now();
  const fortyDaysAgo = now - 40 * 24 * 60 * 60 * 1000;
  t.context.db.query
    .withIndex("by_email")
    .returns({ _id: "user1" as GenericId<"users">, email: "test1@example.com", lastDisplayNameChange: fortyDaysAgo });
  t.context.db.query.withIndex("by_displayName").returns(null);

  await t("users:updateDisplayName", { displayName: "new_name_allowed" });
  // Expect no error to be thrown
});