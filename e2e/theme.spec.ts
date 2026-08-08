import { test, expect } from './fixtures';
import { PATHS, UI } from './helpers';

test.describe('Theme', () => {
  test('defaults to dark, toggles to light and persists across reload', async ({ page }) => {
    await page.goto(PATHS.home.en);

    // hydrate 后 aria-label 才变为 "Switch to light mode";先等它出现再断言
    const toggle = page.getByRole('button', { name: UI.theme.switchToLight });
    await expect(toggle).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.getByRole('button', { name: UI.theme.switchToDark })).toBeVisible();

    const stored = await page.evaluate((key) => localStorage.getItem(key), UI.theme.storageKey);
    expect(stored).toBe('light');

    // 刷新后仍是 light —— 验证 localStorage 持久化
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.getByRole('button', { name: UI.theme.switchToDark })).toBeVisible();
  });
});
