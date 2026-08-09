import { test, expect } from './fixtures';
import type { Locator } from '@playwright/test';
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

  test('product card external links open the right page', async ({ page }) => {
    // 3 个外部跳转,放宽测试超时
    test.setTimeout(90_000);
    // 拦截被测站点之外的请求,立即响应,避免依赖外部站点响应/存活
    await page.route('**/*', (route) => {
      const host = new URL(route.request().url()).hostname;
      if (host === 'www.zerolabsco.com') return route.continue();
      return route.fulfill({ status: 200, contentType: 'text/html', body: '<html></html>' });
    });
    await page.goto(PATHS.products.en);

    // 用 context 的 request 事件等外部请求发出(请求一发出即命中,不依赖外部响应,
    // 也不依赖各引擎对 popup URL 的上报)——验证点击确实跳去了对的地址
    async function openExternal(linkLocator: Locator, urlPart: string) {
      await Promise.all([
        page.context().waitForEvent('request', (req) => req.url().includes(urlPart)),
        linkLocator.click(),
      ]);
    }

    // Zero Inspector Kit 默认 "View on Pub" → pub.dev
    await openExternal(page.getByRole('link', { name: UI.productsPage.viewOnPub }), 'zero_inspector_kit');

    // Flutter Agent Kit 的 "GitHub" 链接 → 仓库(限定卡片,页面里还有 navbar/footer 的同名 GitHub)
    const flutterCard = page.locator('.product-card').filter({ hasText: 'Flutter Agent Kit' });
    await openExternal(flutterCard.getByRole('link', { name: UI.nav.github }), 'flutter-agent-kit');

    // Invoice Zero 的 "View" 链接 → invoicezero.net
    const invoiceCard = page.locator('.product-card').filter({ hasText: 'Invoice Zero' });
    await openExternal(invoiceCard.getByRole('link', { name: UI.productsPage.viewButton }), 'invoicezero');
  });
});
