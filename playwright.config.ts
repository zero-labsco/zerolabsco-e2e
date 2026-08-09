import { defineConfig, devices } from '@playwright/test';

// 本地 Windows 把浏览器装到 D:\browsers(避开 C: 盘空间不足);
// CI / Linux 走默认路径,不受影响。已设过全局 PLAYWRIGHT_BROWSERS_PATH 时尊重它。
if (process.platform === 'win32') {
  process.env.PLAYWRIGHT_BROWSERS_PATH ??= 'D:/browsers';
}

// 本地并行 worker 数:1 = 一次只开一个浏览器;想提速就改大这个数字。
// 也可以不改文件,用环境变量临时覆盖:PLAYWRIGHT_WORKERS=4 npm run test:e2e
const WORKERS = Number(process.env.PLAYWRIGHT_WORKERS) || 1;

/**
 * E2E 配置 —— 直接测已部署的线上站点 https://www.zerolabsco.com,
 * 不需要 webServer(不启本地服务)。
 *
 * 若将来想对未部署的代码跑测试,可临时加一段:
 *   webServer: {
 *     command: 'npm run build && npm run start',
 *     url: 'http://localhost:3000',
 *     reuseExistingServer: !process.env.CI,
 *   },
 * 并把 baseURL 换成 http://localhost:3000。
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // CI 固定 1 并发(少对线上站点发请求);本地用上面的 WORKERS(可调)
  workers: process.env.CI ? 1 : WORKERS,
  // 线上站 + framer-motion 动画 → 本地 1 次重试,CI 2 次
  retries: process.env.CI ? 2 : 1,
  // CI 上 serverless 冷启动/网络慢,整页跳转后新页面到达慢,放宽超时预算
  timeout: process.env.CI ? 180_000 : 60_000,
  expect: {
    // 大多数断言会自动轮询重试;线上网络延迟下放宽预算
    timeout: process.env.CI ? 45_000 : 15_000,
  },
  // open:'always' → 每次本地跑完自动打开 HTML 报告;CI 下 Playwright 会自动跳过打开
  // github reporter 只在 GitHub Actions 里生效,把通过数/失败注解打到 run 页面摘要
  reporter: [['list'], ['html', { open: 'always' }], ['github']],
  use: {
    baseURL: 'https://www.zerolabsco.com',
    // 固定 en-US,让根路径重定向测试确定性落在 /en(zh 用例单独 test.use)
    locale: 'en-US',
    // 动作超时(click/fill 等):避免在慢导航上一直挂到测试超时
    actionTimeout: process.env.CI ? 45_000 : 15_000,
    // 站点 TypewriterText / MouseHoverText 用 framer-motion 的 useReducedMotion(),
    // 设 reduce 后立即渲染全文,消除逐字动画带来的 flake
    contextOptions: {
      reducedMotion: 'reduce',
    },
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // 关视频:60 条 × 3 引擎的录像是 CI 最大额外负担;已有每例截图 + trace
    video: 'off',
  },
  projects: [
    // Chromium(Chrome 内核)
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    // Firefox
    { name: 'desktop-firefox', use: { ...devices['Desktop Firefox'] } },
    // WebKit(Safari 内核)。Windows 下 WebKit 内存占用大,
    // 并行开太多实例 + 录视频会 OOM 崩溃,故单 worker + 关视频。
    {
      name: 'desktop-webkit',
      workers: 1,
      use: { ...devices['Desktop Safari'], video: 'off' },
    },
  ],
});
