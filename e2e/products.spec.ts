import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';
import { PATHS, UI } from './helpers';

test.describe('Products page', () => {
  const names = UI.productsPage.productNames;
  const heading = (page: Page, name: string) => page.getByRole('heading', { name, level: 3 });

  async function expectOnlyVisible(page: Page, visible: string[], hidden: string[]) {
    for (const name of visible) await expect(heading(page, name)).toBeVisible();
    for (const name of hidden) await expect(heading(page, name)).toBeHidden();
  }

  test('renders all products; search filters and shows no-results state', async ({ page }) => {
    await page.goto(PATHS.products.en);
    await expect(page.getByRole('heading', { name: UI.productsPage.title.en, level: 1 })).toBeVisible();
    for (const name of names) await expect(heading(page, name)).toBeVisible();

    const search = page.getByRole('textbox', { name: UI.productsPage.searchPlaceholder.en });

    // WebKit 上 hydration 慢:fill 落在尚未挂 onChange 的输入框会导致 URL 不更新。
    // 用主题按钮 hydration 后的 aria-label 作为"已 hydrate"的同步点。
    await expect(page.getByRole('button', { name: UI.theme.switchToLight })).toBeVisible();

    await search.fill('Invoice');
    // 先等过滤结果生效(说明 onChange 已触发),URL 再轮询等 router.push 落定
    await expectOnlyVisible(page, ['Invoice Zero'], ['Zero Inspector Kit', 'Flutter Agent Kit']);
    await expect.poll(async () => new URL(page.url()).searchParams.get('q')).toBe('Invoice');

    await search.fill('zzzzzz');
    await expect(page.getByText(UI.productsPage.noResults.en)).toBeVisible();

    await search.fill('');
    for (const name of names) await expect(heading(page, name)).toBeVisible();
  });

  test('category filters update the URL and the grid', async ({ page }) => {
    await page.goto(PATHS.products.en);

    await page.getByRole('button', { name: UI.productsPage.categoryTitles.en.aiAgents, exact: true }).click();
    await expect(page).toHaveURL(/category=aiAgents/);
    await expectOnlyVisible(page, ['Flutter Agent Kit'], ['Zero Inspector Kit', 'Invoice Zero']);

    await page.getByRole('button', { name: UI.productsPage.categoryTitles.en.sdks, exact: true }).click();
    await expect(page).toHaveURL(/category=sdks/);
    await expectOnlyVisible(page, ['Zero Inspector Kit'], ['Flutter Agent Kit', 'Invoice Zero']);

    await page.getByRole('button', { name: UI.productsPage.categoryTitles.en.mobile, exact: true }).click();
    await expect(page).toHaveURL(/category=mobile/);
    await expectOnlyVisible(page, ['Invoice Zero'], ['Zero Inspector Kit', 'Flutter Agent Kit']);

    await page.getByRole('button', { name: UI.productsPage.filterAll.en, exact: true }).click();
    for (const name of names) await expect(heading(page, name)).toBeVisible();
  });

  test('back link returns to home', async ({ page }) => {
    await page.goto(PATHS.products.en);
    const back = page.getByRole('link', { name: UI.productsPage.back.en, exact: true });
    await expect(back).toHaveAttribute('href', PATHS.home.en);
    await back.click();
    await expect(page).toHaveURL(PATHS.home.en);
  });
});
