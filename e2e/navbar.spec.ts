import { test, expect } from './fixtures';
import { PATHS, UI, SITE } from './helpers';

test.describe('Navbar', () => {
  test.describe('desktop', () => {
    test('Products link navigates to the products page', async ({ page }) => {
      await page.goto(PATHS.home.en);
      await page.getByRole('link', { name: UI.nav.products.en, exact: true }).click();
      await expect(page).toHaveURL(PATHS.products.en);
      // 整页跳转后等新页面加载完成再断言(CI 上冷启动较慢)
      await page.waitForLoadState('load');
      await expect(page.getByRole('heading', { name: UI.productsPage.title.en })).toBeVisible();
    });

    test('GitHub link points to the org repo', async ({ page }) => {
      await page.goto(PATHS.home.en);
      // 限定 header:footer 里还有一个同名 GitHub 链接
      const github = page.locator('header').getByRole('link', { name: UI.nav.github });
      await expect(github).toHaveAttribute('href', SITE.github);
    });
  });

  test.describe('mobile', () => {
    // 视口 < 640px 时汉堡菜单 + 抽屉 overlay 生效
    test.use({ viewport: { width: 390, height: 844 } });

    test('hamburger opens the drawer and the close button closes it', async ({ page }) => {
      await page.goto(PATHS.home.en);

      const hamburger = page.getByRole('button', { name: UI.nav.menu.en, exact: true });
      await expect(hamburger).toBeVisible();

      await hamburger.click();
      const close = page.getByRole('button', { name: UI.nav.closeMenu.en, exact: true });
      await expect(close).toBeVisible();
      // 打开时锁定 body 滚动(移动端抽屉的防穿透)
      await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('hidden');

      await close.click();
      await expect(close).toBeHidden();
    });

    test('drawer links navigate to the right pages', async ({ page }) => {
      await page.goto(PATHS.home.en);
      await page.getByRole('button', { name: UI.nav.menu.en, exact: true }).click();
      await page.getByRole('link', { name: UI.nav.home.en, exact: true }).click();
      await expect(page).toHaveURL(PATHS.home.en);

      await page.goto(PATHS.home.en);
      await page.getByRole('button', { name: UI.nav.menu.en, exact: true }).click();
      await page.getByRole('link', { name: UI.nav.products.en, exact: true }).click();
      await expect(page).toHaveURL(PATHS.products.en);
    });

    test('Escape closes the drawer', async ({ page }) => {
      await page.goto(PATHS.home.en);
      await page.getByRole('button', { name: UI.nav.menu.en, exact: true }).click();

      const close = page.getByRole('button', { name: UI.nav.closeMenu.en, exact: true });
      await expect(close).toBeVisible();

      await page.keyboard.press('Escape');
      await expect(close).toBeHidden();
    });
  });
});
