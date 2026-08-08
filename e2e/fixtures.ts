import { test as base, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * 扩展 test:每个用例结束后存一张全页截图(无论通过/失败)。
 * 截图落在 <项目根>/screenshots/<project>/<用例标题>.png。
 * 失败时的内置 trace 截图(only-on-failure)仍照常生成,互不冲突。
 */
export const test = base.extend({
  page: async ({ page }, use, testInfo) => {
    await use(page);
    try {
      const dir = join('screenshots', testInfo.project.name);
      mkdirSync(dir, { recursive: true });
      // 去掉 Windows 文件名非法字符
      const safeName = testInfo.title.replace(/[\\/:*?"<>|]/g, '_');
      const shotPath = join(dir, `${safeName}.png`);
      await page.screenshot({ path: shotPath, fullPage: true });
      // 同时挂到 HTML 报告里:每个用例都能在报告中直接看到这张全页截图
      await testInfo.attach('final-screenshot', {
        path: shotPath,
        contentType: 'image/png',
      });
    } catch {
      // 截图失败(如页面已被导航/关闭)不阻塞用例结果
    }
  },
});

export { expect };
