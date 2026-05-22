import { test, expect } from '@playwright/test';
import { LoginPage } from '../utils/LoginPage';
import { ProjectPage } from '../utils/ProjectPage';
import testData from './testData.json';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

interface Credentials {
  email: string;
  password: string;
}

interface TestCase {
  id: string;
  description: string;
  project: string;
  taskName: string;
  expectedColumn: string;
  expectedTags: string[];
}

const { credentials, testCases } = testData as {
  credentials: Credentials;
  testCases: TestCase[];
};

// ─────────────────────────────────────────────────────────────
// Shared login fixture
// ─────────────────────────────────────────────────────────────

/**
 * Reusable helper that logs into the demo app and returns
 * an initialised ProjectPage ready for assertions.
 */
async function loginAndGetProjectPage(
  page: Parameters<Parameters<typeof test>[1]>[0]['page'],
): Promise<ProjectPage> {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(credentials.email, credentials.password);

  // Sanity-check: confirm we are past the login screen
  await expect(page).not.toHaveURL(/login|sign-in|auth/, { timeout: 8_000 });

  return new ProjectPage(page);
}

// ─────────────────────────────────────────────────────────────
// Login smoke test
// ─────────────────────────────────────────────────────────────

test('Login - should authenticate successfully with valid credentials', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(credentials.email, credentials.password);

  // After login the URL should no longer contain login-related paths
  await expect(page).not.toHaveURL(/login|sign-in|auth/, { timeout: 8_000 });
});

// ─────────────────────────────────────────────────────────────
// Data-driven test cases
// ─────────────────────────────────────────────────────────────

/**
 * Iterate over every entry in testData.json and generate a
 * self-contained Playwright test.  Adding a new scenario only
 * requires a new JSON object — no code changes needed.
 */
for (const tc of testCases) {
  test(`[${tc.id}] ${tc.description}`, async ({ page }) => {
    // ── Step 1: Login ──────────────────────────────────────────
    const projectPage = await loginAndGetProjectPage(page);

    // ── Step 2: Navigate to the target project ─────────────────
    await projectPage.navigateToProject(tc.project);

    // ── Step 3: Assert the task is in the correct column ───────
    await projectPage.assertTaskInColumn(tc.taskName, tc.expectedColumn);

    // ── Step 4: Assert every expected tag is present ───────────
    await projectPage.assertTaskTags(tc.taskName, tc.expectedTags);
  });
}
