import { test, expect, type Page } from '@playwright/test';
import { PATHS, UI, scrollTo } from './helpers';

/**
 * 补充的导航/深链交互:主页 "More" 跳转、URL 直连预筛选/预搜索、zh 搜索。
 * 放在独立文件,不提交,供审阅。
 */
test.describe('Navigation & deep links', () => {
  const heading = (page: Page, name: string) => page.getByRole('heading', { name, level: 3 });

  test('home "More" link opens products page pre-filtered by category', async ({ page }) => {
    await page.goto(PATHS.home.en);
    // 主页每个分类一个 "More →" 链接,href 形如 /en/products?category=mobile
    const more = page.locator('a[href*="category=mobile"]');
    await scrollTo(more);
    await more.click();

    await expect(page).toHaveURL(/category=mobile/);
    await expect(heading(page, 'Invoice Zero')).toBeVisible();
    await expect(heading(page, 'Zero Inspector Kit')).toBeHidden();
    await expect(heading(page, 'Flutter Agent Kit')).toBeHidden();
  });

  test('products page pre-filters from ?category in URL', async ({ page }) => {
    await page.goto(`${PATHS.products.en}?category=sdks`);
    await expect(heading(page, 'Zero Inspector Kit')).toBeVisible();
    await expect(heading(page, 'Flutter Agent Kit')).toBeHidden();
    await expect(heading(page, 'Invoice Zero')).toBeHidden();
  });

  test('products page pre-filters from ?q in URL', async ({ page }) => {
    await page.goto(`${PATHS.products.en}?q=Invoice`);
    await expect(heading(page, 'Invoice Zero')).toBeVisible();
    await expect(heading(page, 'Zero Inspector Kit')).toBeHidden();
    await expect(heading(page, 'Flutter Agent Kit')).toBeHidden();
  });

  test('zh products search filters results', async ({ page }) => {
    await page.goto(PATHS.products.zh);

    const search = page.getByRole('textbox', { name: UI.productsPage.searchPlaceholder.zh });
    await expect(search).toBeVisible();
    // 等 hydration(主题按钮 hydrate 后 aria-label 才变化),避免 fill 落空
    await expect(page.getByRole('button', { name: UI.theme.switchToLight })).toBeVisible();

    // Invoice Zero 的 zh 描述含 "发票",其余产品不匹配
    await search.fill('发票');
    await expect(heading(page, 'Invoice Zero')).toBeVisible();
    await expect(heading(page, 'Zero Inspector Kit')).toBeHidden();
    await expect(heading(page, 'Flutter Agent Kit')).toBeHidden();
  });
});
