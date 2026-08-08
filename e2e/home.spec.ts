import { test, expect } from './fixtures';
import { PATHS, UI, scrollTo } from './helpers';

test.describe('Home page', () => {
  test('en: renders hero, sections and footer', async ({ page }) => {
    await page.goto(PATHS.home.en);

    // Hero —— MouseHoverText 用 aria-label 提供标题,reducedMotion 下立即出全文
    await expect(page.getByRole('heading', { name: UI.hero.title })).toBeVisible();
    // exact:true —— 否则子串匹配会撞上 About 段落里的 "…progressive development…"
    await expect(page.getByText(UI.hero.subtitle.en, { exact: true })).toBeVisible();
    await expect(page.getByText(UI.hero.tagline.en)).toBeVisible();

    // 桌面导航 Products 链接指向 /en/products
    const productsLink = page.getByRole('link', { name: UI.nav.products.en, exact: true });
    await expect(productsLink).toHaveAttribute('href', PATHS.products.en);

    // 下方区块由 whileInView 触发,先滚动进视口再断言
    const productsHeading = page.getByRole('heading', { name: UI.sections.productsHeading.en, level: 2 });
    await scrollTo(productsHeading);
    await expect(productsHeading).toBeVisible();

    const aboutHeading = page.getByRole('heading', { name: UI.sections.aboutHeading.en, level: 2 });
    await scrollTo(aboutHeading);
    await expect(aboutHeading).toBeVisible();

    const contactHeading = page.getByRole('heading', { name: UI.sections.contactHeading.en, level: 2 });
    await scrollTo(contactHeading);
    await expect(contactHeading).toBeVisible();

    const footer = page.getByRole('contentinfo');
    await scrollTo(footer);
    await expect(footer).toBeVisible();
    await expect(footer).toContainText(UI.footer.en);
  });

  test('zh: renders localized content', async ({ page }) => {
    await page.goto(PATHS.home.zh);

    await expect(page.getByRole('heading', { name: UI.hero.title })).toBeVisible();
    // exact:true —— 中文 About 段落里也含 "渐进式开发"
    await expect(page.getByText(UI.hero.subtitle.zh, { exact: true })).toBeVisible();

    const productsHeading = page.getByRole('heading', { name: UI.sections.productsHeading.zh, level: 2 });
    await scrollTo(productsHeading);
    await expect(productsHeading).toBeVisible();

    const aboutHeading = page.getByRole('heading', { name: UI.sections.aboutHeading.zh, level: 2 });
    await scrollTo(aboutHeading);
    await expect(aboutHeading).toBeVisible();

    const contactHeading = page.getByRole('heading', { name: UI.sections.contactHeading.zh, level: 2 });
    await scrollTo(contactHeading);
    await expect(contactHeading).toBeVisible();

    const footer = page.getByRole('contentinfo');
    await scrollTo(footer);
    await expect(footer).toBeVisible();
    await expect(footer).toContainText(UI.footer.zh);
  });
});
