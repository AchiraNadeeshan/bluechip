import { test, expect } from "vitest";
import { convexTest } from "convex-test";
import { api } from "./_generated/api";
import schema from "./schema";

test("updateDisplayName - valid display name", async () => {
  const t = convexTest(schema);
  
  // Create a user
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "test1@example.com",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: false,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  // Update display name
  await t.mutation(api.users.updateDisplayName, { displayName: "test_user" });

  // Verify the display name was updated
  const user = await t.run(async (ctx) => {
    return await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", "test1@example.com"))
      .unique();
  });

  expect(user?.displayName).toBe("test_user");
  expect(user?.lastDisplayNameChange).toBeDefined();
});

test("updateDisplayName - display name too short", async () => {
  const t = convexTest(schema);
  
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "test1@example.com",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: false,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  await expect(
    t.mutation(api.users.updateDisplayName, { displayName: "a" })
  ).rejects.toThrow("Display name must be between 3 and 20 characters.");
});

test("updateDisplayName - display name too long", async () => {
  const t = convexTest(schema);
  
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "test1@example.com",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: false,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  await expect(
    t.mutation(api.users.updateDisplayName, { displayName: "thisisareallylongdisplayname" })
  ).rejects.toThrow("Display name must be between 3 and 20 characters.");
});

test("updateDisplayName - invalid characters", async () => {
  const t = convexTest(schema);
  
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "test1@example.com",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: false,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  await expect(
    t.mutation(api.users.updateDisplayName, { displayName: "test-user" })
  ).rejects.toThrow(
    "Display name can only contain letters, numbers, and underscores."
  );
});

test("updateDisplayName - display name already taken", async () => {
  const t = convexTest(schema);
  
  // Create first user
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "test1@example.com",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: false,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  // Create second user with existing display name
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "test2@example.com",
      displayName: "existing_user",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: false,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
    });
  });

  await expect(
    t.mutation(api.users.updateDisplayName, { displayName: "existing_user" })
  ).rejects.toThrow("Display name is already taken.");
});

test("updateDisplayName - 30-day cooldown enforced", async () => {
  const t = convexTest(schema);
  
  const now = Date.now();
  const twentyDaysAgo = now - 20 * 24 * 60 * 60 * 1000;

  // Create a user with a recent display name change
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "test1@example.com",
      displayName: "old_name",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: false,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
      lastDisplayNameChange: twentyDaysAgo,
    });
  });

  await expect(
    t.mutation(api.users.updateDisplayName, { displayName: "new_name" })
  ).rejects.toThrow("Display name can only be changed once every 30 days.");
});

test("updateDisplayName - 30-day cooldown not enforced if older than 30 days", async () => {
  const t = convexTest(schema);
  
  const now = Date.now();
  const fortyDaysAgo = now - 40 * 24 * 60 * 60 * 1000;

  // Create a user with an old display name change
  await t.run(async (ctx) => {
    return await ctx.db.insert("users", {
      email: "test1@example.com",
      displayName: "old_name",
      authProvider: "test",
      portfolioBalance: 100000,
      isAdmin: false,
      emailNotificationsEnabled: true,
      inAppNotificationsEnabled: true,
      lastDisplayNameChange: fortyDaysAgo,
    });
  });

  // Update display name (should succeed)
  await t.mutation(api.users.updateDisplayName, { displayName: "new_name_allowed" });

  // Verify the display name was updated
  const user = await t.run(async (ctx) => {
    return await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", "test1@example.com"))
      .unique();
  });

  expect(user?.displayName).toBe("new_name_allowed");
});