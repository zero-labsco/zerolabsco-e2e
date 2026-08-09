import { test, expect } from './fixtures';
import { PATHS, UI, SITE } from './helpers';

test.describe('Navbar', () => {
  test.describe('desktop', () => {
    test('Products link navigates to the products page', async ({ page }) => {
      await page.goto(PATHS.home.en);
      await page.getByRole('link', { name: UI.nav.products.en, exact: true }).click();
      await expect(page).toHaveURL(PATHS.products.en);
      // 断言自带轮询等待(CI 下 expect.timeout 放宽到 30s),无需手动等 load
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

    test('drawer theme and language switchers work', async ({ page }) => {
      await page.goto(PATHS.home.en);
      await page.getByRole('button', { name: UI.nav.menu.en, exact: true }).click();
      await expect(page.getByRole('button', { name: UI.nav.closeMenu.en, exact: true })).toBeVisible();

      // 抽屉内主题切换:默认 dark → light
      const themeToggle = page.getByRole('button', { name: UI.theme.switchToLight });
      await expect(themeToggle).toBeVisible();
      await themeToggle.click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

      // 抽屉内语言切换:/en → /zh(整页跳转)
      await page.getByRole('button', { name: UI.language.switchToChinese }).click();
      await expect(page).toHaveURL(/\/zh$/);
    });
  });
});
