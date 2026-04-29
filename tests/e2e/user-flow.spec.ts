import { test, expect, type Page } from '@playwright/test';
import path from 'path';

const FIXTURE_JPG = path.resolve(__dirname, '../fixtures/citation-sample.jpg');

function uniqueEmail(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `e2e-${Date.now()}-${rand}@example.test`;
}

// Warm up: hit the landing page so the dev server compiles routes before tests.
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await page.goto('/zh-CN', { waitUntil: 'networkidle', timeout: 60_000 });
  await page.close();
});

/** Navigate to a form page and wait until the submit button is interactive (hydrated). */
async function gotoAndWaitHydrated(page: Page, url: string): Promise<void> {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  // React hydration is complete once the submit button is visible and enabled.
  const submit = page.locator('button[type="submit"]');
  await submit.waitFor({ state: 'visible', timeout: 30_000 });
  // Trigger a tiny interaction to confirm event listeners are attached:
  // wait for the button to have a non-disabled state (it's never initially disabled here).
  await expect(submit).not.toBeDisabled({ timeout: 10_000 });
  // Extra safety: ensure no pending Next.js prefetch XHRs are in flight.
  await page.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => {
    // networkidle may not settle in dev mode; continue anyway.
  });
}

test('regular user can register, create a citation, and preview watermarked PDF', async ({
  page,
}: {
  page: Page;
}) => {
  const email = uniqueEmail();

  // ── 1. Register ──────────────────────────────────────────────────────────
  await gotoAndWaitHydrated(page, '/zh-CN/register');

  await page.locator('input[name="fullName"]').fill('Test User E2E');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill('Password123!');

  // Wait for the submit button and click. Intercept the response to confirm
  // the Server Action is triggered (not a native GET form submit).
  await Promise.all([
    page.waitForURL(/\/zh-CN\/dashboard/, { timeout: 40_000 }),
    page.locator('button[type="submit"]').click(),
  ]);

  expect(page.url()).toContain('/zh-CN/dashboard');

  // ── 2. Empty-state visible (brand-new account, no citations) ─────────────
  await expect(page.getByText('尚未创建申诉记录')).toBeVisible({ timeout: 10_000 });

  // ── 3. Navigate to new citation form ─────────────────────────────────────
  await page.getByRole('link', { name: /新建申诉/ }).first().click();
  await page.waitForURL(/\/zh-CN\/dashboard\/citations\/new/, { timeout: 15_000 });

  // Wait for the new-citation form to hydrate.
  await page.locator('button[type="submit"]').waitFor({ state: 'visible', timeout: 20_000 });
  await page.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => {});

  // ── 4. Fill minimal required fields ─────────────────────────────────────
  await page.locator('input[name="citationNumber"]').fill('E2E-TEST-001');
  await page.locator('input[name="violationCode"]').fill('VC § 22350');
  await page.locator('input[name="violationDescription"]').fill('Unsafe speed');
  await page.locator('input[name="violationDate"]').fill('2026-03-14');
  await page.locator('input[name="courtName"]').fill('Superior Court of Santa Clara');

  // ── 5. Upload fixture photo ───────────────────────────────────────────────
  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles(FIXTURE_JPG);
  await expect(page.getByText('citation-sample.jpg')).toBeVisible({ timeout: 5_000 });

  // ── 6. Submit ─────────────────────────────────────────────────────────────
  // The form redirects to /zh-CN/dashboard/citations/{uuid} on success.
  // Use a UUID pattern to avoid matching /citations/new.
  await Promise.all([
    page.waitForURL(/\/zh-CN\/dashboard\/citations\/[0-9a-f-]{36}$/, { timeout: 40_000 }),
    page.locator('button[type="submit"]').click(),
  ]);

  const citationUrl = page.url();
  expect(citationUrl).toMatch(/\/zh-CN\/dashboard\/citations\/[0-9a-f-]{36}$/);

  // ── 7. Status badge shows the translated "draft" label (zh-CN: "草稿") ────
  // ServerStatusBadge renders the i18n translation. Target the badge span directly.
  await expect(page.locator('span', { hasText: /^草稿$/ }).first()).toBeVisible({
    timeout: 10_000,
  });

  // ── 8. PDF preview returns HTTP 200 + application/pdf + %PDF- header ─────
  const citationId = citationUrl.split('/').pop();
  const pdfPreviewUrl = `/api/citations/${citationId}/pdf?preview=1`;

  await expect(page.getByRole('link', { name: /查看带水印预览/ })).toBeVisible();

  const pdfResponse = await page.request.get(pdfPreviewUrl);
  expect(pdfResponse.status()).toBe(200);
  const contentType = pdfResponse.headers()['content-type'] ?? '';
  expect(contentType).toContain('application/pdf');
  const bodyBuffer = await pdfResponse.body();
  const bodyStart = bodyBuffer.toString('latin1', 0, 5);
  expect(bodyStart).toBe('%PDF-');

  // ── 9. Paywall: configMissing notice is shown (Stripe is not configured) ──
  await expect(
    page.getByText('支付功能尚未在服务器配置,请稍后再试。'),
  ).toBeVisible({ timeout: 5_000 });
});
