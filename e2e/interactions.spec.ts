import { test, expect } from './fixtures';
import { PATHS, UI, EXTERNAL, scrollTo } from './helpers';

/**
 * 交互功能测试:之前只覆盖了导航/主题/搜索等基础交互,
 * 这里补上联系区复制、产品卡链接下拉、Changelog 弹窗等。
 */
test.describe('Interactive features', () => {
  test('contact copy button copies the email and shows feedback', async ({ page, context }) => {
    // 剪贴板权限各浏览器支持不一(Firefox 不支持 clipboard-read),尽力授予,失败不阻塞
    try {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    } catch {
      // ignore:引擎不支持某权限
    }
    await page.goto(PATHS.home.en);

    const copyBtn = page.getByRole('button', { name: UI.contact.copyButton });
    await scrollTo(copyBtn);
    await expect(copyBtn).toBeVisible();

    await copyBtn.click();
    // 核心断言:点击后按钮文案/aria-label 变为 "Copied!"
    await expect(page.getByRole('button', { name: UI.contact.copied })).toBeVisible();

    // 剪贴板内容尽力校验:能读到才断言,读不到(权限/引擎不支持)跳过
    const clipboardText = await page.evaluate(async () => {
      try {
        return await navigator.clipboard.readText();
      } catch {
        return '';
      }
    });
    if (clipboardText) expect(clipboardText).toBe(EXTERNAL.email);
  });

  test('contact email link opens a mailto', async ({ page }) => {
    await page.goto(PATHS.home.en);
    const mailto = page.getByRole('link', { name: UI.contact.sendButton });
    await scrollTo(mailto);
    await expect(mailto).toHaveAttribute('href', `mailto:${EXTERNAL.email}`);
  });

  test('product card link dropdown switches between Pub.dev and GitHub', async ({ page }) => {
    await page.goto(PATHS.products.en);

    // 初始选中 Pub.dev,跳转按钮指向 pub URL
    const viewOnPub = page.getByRole('link', { name: UI.productsPage.viewOnPub });
    await expect(viewOnPub).toHaveAttribute('href', EXTERNAL.zeroInspectorKit.pub);

    // 打开下拉,切到 GitHub
    await page.getByRole('button', { name: 'Pub.dev', exact: true }).click();
    await page.getByRole('menuitem', { name: 'GitHub', exact: true }).click();

    // 跳转按钮随之切换
    const viewOnGithub = page.getByRole('link', { name: UI.productsPage.viewOnGithub });
    await expect(viewOnGithub).toHaveAttribute('href', EXTERNAL.zeroInspectorKit.github);
  });

  test('changelog modal opens and closes', async ({ page }) => {
    await page.goto(PATHS.products.en);

    // 只有 Zero Inspector Kit 卡有 Changelog 按钮
    await page.getByRole('button', { name: UI.productsPage.changelog }).first().click();

    const close = page.getByRole('button', { name: UI.changelogModal.close });
    await expect(close).toBeVisible();

    // Esc 关闭(弹窗内监听 keydown)
    await page.keyboard.press('Escape');
    await expect(close).toBeHidden();
  });
});
