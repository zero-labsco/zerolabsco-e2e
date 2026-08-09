import type { Locator } from '@playwright/test';

/**
 * 稳健滚动:WebKit 上 React hydration 会在 load 后重渲染 DOM,
 * 目标元素可能短暂脱离 DOM,导致 scrollIntoViewIfNeeded 报
 * "Element is not attached to the DOM"。这里等 attached 并重试。
 */
export async function scrollTo(locator: Locator): Promise<void> {
  await locator.waitFor({ state: 'attached' });
  for (let attempt = 0; ; attempt++) {
    try {
      await locator.scrollIntoViewIfNeeded();
      return;
    } catch (err) {
      if (attempt >= 5) throw err;
      // 等 hydration 重渲染稳定后再试
      await locator.page().waitForTimeout(1000);
    }
  }
}

/**
 * 期望的 URL 与 UI 文案常量 —— 站点文案变化时,只改这一处。
 * 取值已对照 https://github.com/zero-labsco/ZeroLabsCo 源码(src/messages/*.json)。
 */

export const SITE = {
  github: 'https://github.com/zero-labsco',
} as const;

/** 外部链接目标(与 src/lib/utils.ts LINKS 对应) */
export const EXTERNAL = {
  zeroInspectorKit: {
    pub: 'https://pub.dev/packages/zero_inspector_kit',
    github: 'https://github.com/zero-labsco/zero_inspector_kit',
    changelogGithub: 'https://github.com/zero-labsco/zero_inspector_kit/blob/main/CHANGELOG.md',
  },
  flutterAgentKit: 'https://github.com/zero-labsco/flutter-agent-kit',
  invoiceZero: 'https://invoicezero.net',
  email: 'contact@zerolabsco.com',
} as const;

/** 各 locale 下的路径 / Paths under each locale */
export const PATHS = {
  home: { en: '/en', zh: '/zh' },
  products: { en: '/en/products', zh: '/zh/products' },
} as const;

/**
 * 根路径重定向目标(locale 前缀策略 + 浏览器语言检测)。
 * 用正则而非 glob:glob 会被 baseURL 拼接成带 ** 的完整 URL,
 * 匹配不到顶层 /en。
 */
export const ROOT_REDIRECT = {
  en: /\/en$/,
  zh: /\/zh$/,
} as const;

/** 双语文案 / Expected UI strings */
export const UI = {
  nav: {
    github: 'GitHub',
    menu: { en: 'Menu', zh: '菜单' },
    closeMenu: { en: 'Close menu', zh: '关闭菜单' },
    home: { en: 'Home', zh: '首页' },
    products: { en: 'Products', zh: '产品' },
  },
  hero: {
    title: 'Zero Labs',
    subtitle: { en: 'Progressive Development', zh: '渐进式开发' },
    tagline: {
      en: 'Building developer tools and mobile apps for the next generation.',
      zh: '为新一代开发者打造开发工具与移动应用。',
    },
  },
  sections: {
    productsHeading: { en: 'Our Products', zh: '我们的产品' },
    aboutHeading: { en: 'About', zh: '关于' },
    contactHeading: { en: 'Contact', zh: '联系' },
  },
  productsPage: {
    title: { en: 'All Products', zh: '全部产品' },
    searchPlaceholder: { en: 'Search products...', zh: '搜索产品...' },
    noResults: {
      en: 'No products found matching your criteria.',
      zh: '未找到符合条件的产品。',
    },
    filterAll: { en: 'All', zh: '全部' },
    back: { en: 'Back', zh: '返回' },
    viewOnPub: 'View on Pub',
    viewOnGithub: 'View on GitHub',
    viewButton: 'View',
    changelog: 'Changelog',
    categoryTitles: {
      en: { sdks: 'SDKs', aiAgents: 'AI Agents', mobile: 'Mobile Apps' },
      zh: { sdks: 'SDK', aiAgents: 'AI 工具', mobile: '移动应用' },
    },
    // 产品名两个 locale 一致(未翻译),名称列在此处方便单点维护
    productNames: ['Zero Inspector Kit', 'Flutter Agent Kit', 'Invoice Zero'],
  },
  contact: {
    copyButton: 'Copy',
    copied: 'Copied!',
    sendButton: 'Email',
  },
  changelogModal: {
    label: 'Changelog',
    close: 'Close changelog',
    githubLink: 'GitHub',
  },
  theme: {
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    storageKey: 'zerolabsco-theme',
  },
  language: {
    switchToChinese: '切换到中文',
    switchToEnglish: 'Switch to English',
  },
  backToTop: {
    label: { en: 'Back to top', zh: '返回顶部' },
  },
  footer: {
    en: /All rights reserved\./,
    zh: /保留所有权利。/,
  },
} as const;
