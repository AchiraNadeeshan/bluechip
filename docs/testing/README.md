# Testing Guide

This section outlines how to run and write tests for the BlueChip project using Vitest for unit/component tests and Playwright for end-to-end (E2E) tests.

## Table of Contents
- [Running Tests](#running-tests)
- [Writing Unit/Component Tests](#writing-unitcomponent-tests)
- [Writing End-to-End Tests](#writing-end-to-end-tests)
- [Test Coverage](#test-coverage)

## Running Tests

### Unit and Component Tests (Vitest)

To run all unit and component tests:

```bash
npm run test
```

This command will execute tests located in files ending with `.test.ts` or `.test.tsx` within your project.

### End-to-End Tests (Playwright)

To run all end-to-end tests:

```bash
npm run test:e2e
```

This command will launch a browser (or browsers, depending on your Playwright configuration) and execute the E2E test scenarios defined in your `tests/` directory.

### Running with UI Mode

To run tests in UI mode (for Vitest or Playwright, if supported by your setup):

For Vitest (if configured):
```bash
vitest --ui
```

For Playwright (using Playwright's test runner UI):
```bash
npx playwright test --ui
```

## Writing Unit/Component Tests

Unit tests focus on individual functions, components, or modules in isolation.

-   **Framework:** Vitest
-   **Location:** Create `.test.ts` or `.test.tsx` files alongside the code they test (e.g., `my-component.tsx` would have `my-component.test.tsx`).
-   **Mocking:** Use `convex-test` for mocking Convex backend interactions.
-   **Example:** See `convex/users.test.ts` and `convex/bids.test.ts` for examples of testing Convex mutations/queries.

## Writing End-to-End Tests

E2E tests simulate real user scenarios across the entire application.

-   **Framework:** Playwright
-   **Location:** Test files are typically located in the `tests/` directory and end with `.spec.ts`.
-   **Scenario Design:** Think about critical user flows, such as authentication, bidding, stock browsing, and admin actions.
-   **Example:** See `tests/example.spec.ts` for a basic authentication flow test.

## Test Coverage

To generate a test coverage report (for Vitest):

```bash
vitest run --coverage
```

This will output a coverage report to the console and often generate an HTML report in a `coverage/` directory, providing insights into which parts of your codebase are covered by tests.
