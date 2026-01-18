import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('/');

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/BlueChip/);
});

test('auth flow with display name setup', async ({ page }) => {
  await page.goto('/');

  // Click the sign up button
  await page.getByRole('button', { name: 'Sign Up' }).click();

  // Fill out the sign up form (assuming email/password for simplicity in test)
  // These selectors might need to be adjusted based on Clerk's actual DOM
  await page.getByLabel('Email address').fill('testuser@example.com');
  await page.getByLabel('Password', { exact: true }).fill('Password123!');
  await page.getByRole('button', { name: 'Sign Up', exact: true }).click();

  // Wait for navigation or modal to appear
  await page.waitForURL(/\/sso-callback\?ticket=.*/); // Clerk's SSO callback
  await page.waitForURL('/'); // Redirect back to home after sign-up

  // Expect the Display Name modal to appear
  await expect(page.getByRole('heading', { name: 'Set Your Display Name' })).toBeVisible();

  // Fill out the display name form
  await page.getByPlaceholder('Enter your display name').fill('TestUser123');
  await page.getByRole('button', { name: 'Save' }).click();

  // Expect to be on the stock listing page (or dashboard) after setting display name
  await expect(page.getByText('Stock Listing')).toBeVisible(); // Or a more specific element on the dashboard
  await expect(page.getByRole('button', { name: 'User Button' })).toBeVisible(); // Verify user is signed in
});