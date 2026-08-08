import { test, expect } from './fixtures';
import { ROOT_REDIRECT, PATHS, UI } from './helpers';

test.describe('Locale', () => {
  // 默认 context locale 为 en-US(playwright.config.ts),根路径应落到 /en
  test('root redirects to /en for en-US context', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(ROOT_REDIRECT.en);
    await expect(page.getByRole('heading', { name: UI.hero.title })).toBeVisible();
  });

  test.describe('with zh-CN browser context', () => {
    test.use({ locale: 'zh-CN' });

    test('root redirects to /zh', async ({ page }) => {
      await page.goto('/');
      await expect(page).toHaveURL(ROOT_REDIRECT.zh);
      await expect(page.getByRole('heading', { name: UI.hero.title })).toBeVisible();
    });
  });

  // 语言切换走 window.location.href 整页跳转,用 toHaveURL 等导航完成
  test('language switcher toggles en -> zh', async ({ page }) => {
    await page.goto(PATHS.home.en);
    await page.getByRole('button', { name: UI.language.switchToChinese }).click();
    await expect(page).toHaveURL(ROOT_REDIRECT.zh);
    // 整页跳转后显式等新页面加载完成(CI 上冷启动较慢),再断言 zh 文案
    await page.waitForLoadState('load');
    await expect(page.getByRole('link', { name: UI.nav.products.zh, exact: true })).toBeVisible();
  });

  test('language switcher toggles zh -> en', async ({ page }) => {
    await page.goto(PATHS.home.zh);
    await page.getByRole('button', { name: UI.language.switchToEnglish }).click();
    await expect(page).toHaveURL(ROOT_REDIRECT.en);
    // 同上:等新页面加载完成再断言 en 文案
    await page.waitForLoadState('load');
    await expect(page.getByRole('link', { name: UI.nav.products.en, exact: true })).toBeVisible();
  });
});
