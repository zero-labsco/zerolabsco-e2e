import { test, expect } from './fixtures';
import { PATHS, UI } from './helpers';

test.describe('Back to top', () => {
  test('appears after scrolling and scrolls back to the top', async ({ page }) => {
    await page.goto(PATHS.home.en);

    const backToTop = page.getByRole('button', { name: UI.backToTop.label.en });
    // 未滚动时不出现(阈值 scrollY > 400,元素此时不在 DOM)
    await expect(backToTop).toBeHidden();

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(backToTop).toBeVisible();

    // 平滑滚动需要时间,轮询等待 scrollY 归位
    await backToTop.click();
    await page.waitForFunction(() => window.scrollY < 10, { timeout: 8000 });
  });
});
