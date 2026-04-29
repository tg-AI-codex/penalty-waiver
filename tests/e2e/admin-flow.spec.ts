import { test, expect, type Page } from '@playwright/test';

const ADMIN_EMAIL = 'admin@demo.com';
const ADMIN_PASSWORD = 'Demo1234!';

// Warm up: hit the landing page so the dev server compiles routes before tests.
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await page.goto('/zh-CN', { waitUntil: 'networkidle', timeout: 60_000 });
  await page.close();
});

async function loginAsAdmin(page: Page): Promise<void> {
  await page.goto('/zh-CN/login', { waitUntil: 'domcontentloaded' });
  const submitBtn = page.locator('button[type="submit"]');
  await submitBtn.waitFor({ state: 'visible', timeout: 30_000 });
  await expect(submitBtn).not.toBeDisabled({ timeout: 10_000 });
  await page.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => {});

  await page.locator('input[name="email"]').fill(ADMIN_EMAIL);
  await page.locator('input[name="password"]').fill(ADMIN_PASSWORD);
  await Promise.all([
    page.waitForURL(/\/zh-CN\/dashboard/, { timeout: 40_000 }),
    submitBtn.click(),
  ]);
}

test('admin can log in and sees Admin link in the dashboard header', async ({
  page,
}: {
  page: Page;
}) => {
  await loginAsAdmin(page);
  await expect(page.getByRole('link', { name: /Admin/i })).toBeVisible({ timeout: 10_000 });
});

test('admin overview page shows expected stat labels', async ({ page }: { page: Page }) => {
  await loginAsAdmin(page);
  await page.goto('/zh-CN/dashboard/admin', { waitUntil: 'domcontentloaded' });

  // Target the stat label divs specifically (uppercase tracking label inside the stat card).
  // Use a filter that matches the exact text within the text-ink-500 label divs.
  await expect(
    page.locator('div.text-xs.font-medium.uppercase', { hasText: /^Users$/ }),
  ).toBeVisible({ timeout: 10_000 });
  await expect(
    page.locator('div.text-xs.font-medium.uppercase', { hasText: /^Appeals$/ }),
  ).toBeVisible();
  await expect(
    page.locator('div.text-xs.font-medium.uppercase', { hasText: /^Revenue · 30d$/ }),
  ).toBeVisible();
  await expect(
    page.locator('div.text-xs.font-medium.uppercase', { hasText: /^Pending orders$/ }),
  ).toBeVisible();
});

test('admin can open Appeals tab, view seeded citation, and override status to info_complete', async ({
  page,
}: {
  page: Page;
}) => {
  await loginAsAdmin(page);
  await page.goto('/zh-CN/dashboard/admin', { waitUntil: 'domcontentloaded' });

  // ── 1. Click the Appeals tab ──────────────────────────────────────────────
  // Use the admin nav link specifically (it's inside an aria-label="Admin navigation" nav).
  await page.locator('nav[aria-label="Admin navigation"]').getByRole('link', { name: 'Appeals' }).click();
  await page.waitForURL(/\/zh-CN\/dashboard\/admin\/citations/, { timeout: 10_000 });

  // At least 1 row from the seeded sample citation
  const openLinks = page.getByRole('link', { name: 'Open' });
  await expect(openLinks.first()).toBeVisible({ timeout: 10_000 });

  // ── 2. Open the first citation ────────────────────────────────────────────
  await openLinks.first().click();
  await page.waitForURL(/\/zh-CN\/dashboard\/admin\/citations\/[^/]+$/, { timeout: 10_000 });

  // ── 3. Use the Override form — wait for React hydration ───────────────────
  const overrideBtn = page.getByRole('button', { name: 'Override status' });
  await overrideBtn.waitFor({ state: 'visible', timeout: 20_000 });
  await expect(overrideBtn).not.toBeDisabled({ timeout: 10_000 });
  await page.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => {});

  const statusSelect = page.locator('select[name="status"]');
  await expect(statusSelect).toBeVisible();
  await statusSelect.selectOption('info_complete');

  const noteInput = page.locator('input[name="note"]');
  await noteInput.fill('E2E override test');

  await overrideBtn.click();

  // After router.refresh() the status badge in the page header should update.
  // The badge is a <span> with the raw status value (admin detail page).
  await expect(
    page.locator('span.border.border-ink-300', { hasText: 'info_complete' }),
  ).toBeVisible({ timeout: 20_000 });
});

test('admin audit log shows citation.status_override action after the override', async ({
  page,
}: {
  page: Page;
}) => {
  await loginAsAdmin(page);
  await page.goto('/zh-CN/dashboard/admin/audit', { waitUntil: 'domcontentloaded' });

  // The action is rendered inside a <code> element.
  // Use .first() because multiple override entries may exist from prior test runs.
  await expect(page.locator('code', { hasText: 'citation.status_override' }).first()).toBeVisible({
    timeout: 10_000,
  });
});
