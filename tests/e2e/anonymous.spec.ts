import { test, expect, type Page } from '@playwright/test';

// Warm up: ensure the dev server has compiled the landing route before tests run.
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await page.goto('/zh-CN', { waitUntil: 'networkidle', timeout: 60_000 });
  await page.close();
});

test('zh-CN landing page returns 200 and contains 申诉', async ({ page }: { page: Page }) => {
  const response = await page.goto('/zh-CN', { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(200);
  await expect(page.locator('h1').first()).toBeVisible();
  await expect(page.locator('h1').first()).toContainText('申诉');
});

test('zh-CN landing page headline block is rendered', async ({ page }: { page: Page }) => {
  await page.goto('/zh-CN', { waitUntil: 'domcontentloaded' });
  const h1 = page.locator('h1').first();
  await expect(h1).toBeVisible();
  await expect(h1).toContainText('申诉');
});

test('en landing page returns 200 and h1 contains appeal (case-insensitive)', async ({
  page,
}: {
  page: Page;
}) => {
  const response = await page.goto('/en', { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(200);
  const h1Text = await page.locator('h1').first().innerText();
  expect(h1Text.toLowerCase()).toContain('appeal');
});

/**
 * Get a locale switcher button scoped to the site header to avoid matching
 * the Next.js Dev Tools button which has an accessible name containing 'EN'.
 */
function localeSwitcherButton(page: Page, label: string) {
  return page.locator('header').locator('button', { hasText: label });
}

test('locale switcher: clicking EN navigates to /en', async ({ page }: { page: Page }) => {
  await page.goto('/zh-CN', { waitUntil: 'domcontentloaded' });
  // networkidle ensures React has hydrated and attached event listeners
  await page.waitForLoadState('networkidle', { timeout: 30_000 });
  const enButton = localeSwitcherButton(page, 'EN');
  await enButton.waitFor({ state: 'visible', timeout: 10_000 });
  await enButton.click();
  await page.waitForURL(/\/en(\/|$)/, { timeout: 15_000 });
  expect(page.url()).toMatch(/\/en(\/|$)/);
});

test('locale switcher: clicking 简 navigates to /zh-CN', async ({ page }: { page: Page }) => {
  await page.goto('/en', { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle', { timeout: 30_000 });
  const zhCNButton = localeSwitcherButton(page, '简');
  await zhCNButton.waitFor({ state: 'visible', timeout: 10_000 });
  await zhCNButton.click();
  await page.waitForURL(/\/zh-CN(\/|$)/, { timeout: 15_000 });
  expect(page.url()).toContain('/zh-CN');
});

test('locale switcher: clicking 繁 navigates to /zh-TW', async ({ page }: { page: Page }) => {
  await page.goto('/zh-CN', { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle', { timeout: 30_000 });
  const zhTWButton = localeSwitcherButton(page, '繁');
  await zhTWButton.waitFor({ state: 'visible', timeout: 10_000 });
  await zhTWButton.click();
  await page.waitForURL(/\/zh-TW(\/|$)/, { timeout: 15_000 });
  expect(page.url()).toContain('/zh-TW');
});

test('unauthenticated access to /zh-CN/dashboard redirects to /zh-CN/login', async ({
  page,
}: {
  page: Page;
}) => {
  await page.goto('/zh-CN/dashboard', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(/\/zh-CN\/login/, { timeout: 10_000 });
});
