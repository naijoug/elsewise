import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const idioms = JSON.parse(
  readFileSync(new URL('../src/data/idioms.json', import.meta.url))
);
const languages = JSON.parse(
  readFileSync(new URL('../src/data/languages.json', import.meta.url))
);
const practical = JSON.parse(
  readFileSync(new URL('../v2/src/data/practical-docs.json', import.meta.url))
);
const conceptual = JSON.parse(
  readFileSync(new URL('../v2/src/data/features.json', import.meta.url))
);
const foundations = JSON.parse(
  readFileSync(new URL('../v2/src/data/foundations.json', import.meta.url))
);
const collections = JSON.parse(
  readFileSync(new URL('../v2/src/data/collections.json', import.meta.url))
);
const paths = JSON.parse(
  readFileSync(new URL('../v2/src/data/paths.json', import.meta.url))
);
const strings = JSON.parse(
  readFileSync(new URL('../v2/src/data/strings.json', import.meta.url))
);
const documents = [
  ...strings,
  ...foundations,
  ...collections,
  ...practical,
  ...paths,
  ...conceptual,
];
const english = JSON.parse(
  readFileSync(new URL('../v2/src/data/english-content.json', import.meta.url))
);
const savedFilter = (page) =>
  page.getByRole('button', { name: '仅看收藏', exact: true });
const base = (process.env.GHP_BASE || '/').replace(/\/$/, '') + '/';
const cards = (page) => page.locator('[data-knowledge-id]');
async function hydrated(page) {
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('astro-island[client="load"]')).every(
      (island) => !island.hasAttribute('ssr')
    )
  );
}
async function expandLanguagePicker(page) {
  const picker = page.locator('details.language-picker');
  if (!(await picker.evaluate((element) => element.open))) {
    await expect(picker.locator('summary')).toBeVisible();
    await picker.locator('summary').click();
  }
  await expect(picker).toHaveAttribute('open', '');
  const availableLanguage = picker
    .locator('.language-options button:not([disabled])')
    .first();
  await expect(availableLanguage).toBeVisible();
  await expect(availableLanguage).toBeEnabled();
  return picker;
}

async function open(page, path = './') {
  const response = await page.goto(path);
  await hydrated(page);
  return response;
}
test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
});

test('static entry has no full content or highlighter payload; search and combined filters work', async ({
  page,
}) => {
  const requests = [];
  const failures = [];
  page.on('request', (request) => requests.push(request.url()));
  page.on('response', (response) => {
    if (response.url().includes('/_astro/') && !response.ok())
      failures.push(response.url());
  });
  const response = await open(page);
  expect(response.status()).toBe(200);
  await expect(page).toHaveTitle('编程知识目录 · 异曲');
  await expect(cards(page)).toHaveCount(53);
  await expect(
    page.getByRole('link', { name: '异曲', exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'GitHub（新窗口）' }).first()
  ).toHaveAttribute('href', 'https://github.com/naijoug/elsewise');
  expect(
    requests.some((url) =>
      /knowledge-index|search-index|idioms.*\.json|prism|highlighter/i.test(url)
    )
  ).toBe(false);
  const initialHTML = await response.text();
  expect(initialHTML).not.toContain('&quot;implementations&quot;');
  expect(initialHTML).not.toContain('code-array-map-javascript');
  await page.getByRole('searchbox', { name: '搜索知识点' }).fill('数组映射');
  await expect(cards(page)).toHaveCount(1);
  expect(requests.some((url) => url.endsWith('/knowledge-index.json'))).toBe(
    true
  );
  await page.getByRole('button', { name: '重置', exact: true }).click();
  await expect(cards(page)).toHaveCount(53);
  await page
    .getByRole('navigation', { name: '知识章节' })
    .getByRole('button', { name: /集合与迭代/ })
    .click();
  await page.locator('.knowledge-language summary').click();
  await page
    .getByRole('group', { name: '按语言筛选' })
    .getByRole('button', { name: 'Python', exact: true })
    .click();
  const expected = [
    ...documents.filter(
      (item) =>
        [
          'sequence-collections',
          'key-value-maps',
          'python-comprehensions',
          'javascript-generators',
        ].includes(item.id) &&
        item.entries.some((entry) => entry.languageId === 'python')
    ),
    ...idioms.filter(
      (item) =>
        [
          'destructuring',
          'array-map',
          'array-filter',
          'iterator-pattern',
          'pipeline-pattern',
        ].includes(item.id) &&
        item.implementations.some((entry) => entry.languageId === 'python')
    ),
  ];
  await expect(cards(page)).toHaveCount(expected.length);
  await page
    .getByRole('searchbox', { name: '搜索知识点' })
    .fill('no-such-idiom-release-test');
  await expect(cards(page)).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: '没有匹配的知识点' })
  ).toBeVisible();
  expect(failures).toEqual([]);
});

test('search index failure preserves summaries and retry restores code search', async ({
  page,
}) => {
  await page.route('**/knowledge-index.json', (route) =>
    route.fulfill({ status: 503, body: 'Unavailable' })
  );
  await open(page);
  await expect(cards(page)).toHaveCount(53);
  const term = 'numbers.map(n => n * 2)';
  await page.getByRole('searchbox', { name: '搜索知识点' }).fill(term);
  await expect(
    page.getByRole('status').filter({ hasText: '全文搜索暂不可用' })
  ).toContainText('全文搜索暂不可用');
  const search = page.locator('#docs-query');
  await search.fill('数组筛选');
  await expect(cards(page).first()).toHaveAttribute(
    'data-knowledge-id',
    'array-filter'
  );
  await search.fill(term);
  await page.unroute('**/knowledge-index.json');
  await page.getByRole('button', { name: '重试', exact: true }).click();
  await expect(
    page.getByRole('status').filter({ hasText: '全文搜索暂不可用' })
  ).toHaveCount(0);
  await expect(cards(page).filter({ hasText: '数组映射' })).toHaveCount(1);
  await expect(cards(page).first()).toHaveAttribute(
    'data-knowledge-id',
    'array-map'
  );
});

test('delayed code index keeps summaries usable and resolves the latest search', async ({
  page,
}) => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await page.route('**/knowledge-index.json', async (route) => {
    await gate;
    await route.continue();
  });
  try {
    await open(page);
    const search = page.getByRole('searchbox', { name: '搜索知识点' });
    await search.fill('数组映射');
    await expect(cards(page)).toHaveCount(1);
    await expect(search).toHaveValue('数组映射');
    await search.fill('no-such-idiom-while-index-pending');
    await expect(cards(page)).toHaveCount(0);
    release();
    await expect(cards(page)).toHaveCount(0);
    await search.fill('numbers.map(n => n * 2)');
    await expect(cards(page).filter({ hasText: '数组映射' })).toHaveCount(1);
    await expect(cards(page).first()).toHaveAttribute(
      'data-knowledge-id',
      'array-map'
    );
  } finally {
    release();
  }
});

test('detail is direct HTTP 200, pre-highlighted source survives refresh and multiple language selection', async ({
  page,
}) => {
  const idiom = idioms.find((item) => item.id === 'array-map');
  const response = await open(page, 'idiom/array-map/');
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('code-array-map-javascript');
  await expect(
    page.getByRole('heading', { name: idiom.title, exact: true })
  ).toBeVisible();
  await expandLanguagePicker(page);
  for (const name of ['PHP', 'C++'])
    await page.getByRole('button', { name, exact: true }).click();
  for (const id of ['javascript', 'python', 'php', 'cpp']) {
    const code = page.locator(`#code-array-map-${id}`);
    await expect(code).toBeVisible();
    expect(await code.textContent()).toBe(
      idiom.implementations.find((impl) => impl.languageId === id).code
    );
    expect(await code.locator('.token').count()).toBeGreaterThan(0);
  }
  await page.reload();
  await hydrated(page);
  await expect(page.locator('#code-array-map-php')).toBeVisible();
  await expect(page.locator('#code-array-map-cpp')).toBeVisible();
});

test('favorites persist, appear in their dedicated scope, and stay removed', async ({
  page,
}) => {
  await open(page, 'idiom/array-map/');
  await page.getByRole('button', { name: '收藏文档', exact: true }).click();
  await page.reload();
  await hydrated(page);
  await expect(
    page.getByRole('button', { name: '已收藏', exact: true })
  ).toBeVisible();
  await page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: '收藏', exact: true })
    .click();
  await hydrated(page);
  expect(new URL(page.url()).pathname).toBe(`${base}favorites/`);
  await expect(cards(page)).toHaveCount(1);
  await page.getByRole('button', { name: '重置', exact: true }).click();
  await expect(cards(page)).toHaveCount(1);
  await cards(page)
    .getByRole('link', { name: /数组映射/ })
    .click();
  await hydrated(page);
  await page.getByRole('button', { name: '已收藏', exact: true }).click();
  await open(page, 'favorites/');
  await expect(cards(page)).toHaveCount(0);
});

test('language directory, deep links, direct catalog query/hash and 404 stay inside base', async ({
  page,
}) => {
  await open(page);
  await page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: '语言', exact: true })
    .click();
  await hydrated(page);
  await expect(page.locator('.language-directory > li')).toHaveCount(
    languages.length
  );
  await page
    .locator('.language-directory')
    .getByRole('link', { name: /^Python/ })
    .click();
  await hydrated(page);
  expect(new URL(page.url()).pathname).toBe(`${base}language/python/`);
  await expect(
    page.getByRole('heading', { name: 'Python', exact: true })
  ).toBeVisible();
  expect((await page.reload()).status()).toBe(200);
  await hydrated(page);
  await page.locator('.language-reference summary').click();
  await expect(page.locator('.language-reference')).toContainText(
    languages.find((item) => item.id === 'python').version
  );
  await expect(page.locator('.language-reference')).toContainText(
    '资料记录版本'
  );
  await expect(cards(page)).toHaveCount(
    documents.filter((item) =>
      item.entries.some((entry) => entry.languageId === 'python')
    ).length +
      idioms.filter(
        (item) =>
          item.id !== 'closure' &&
          item.implementations.some((entry) => entry.languageId === 'python')
      ).length
  );
  const hrefs = await page
    .locator('a[href^="/"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  expect(hrefs.every((href) => href.startsWith(base))).toBe(true);
  const catalogResponse = await open(page, 'idioms/?q=python#saved');
  expect(catalogResponse.status()).toBe(200);
  await expect.poll(() => new URL(page.url()).pathname).toBe(`${base}idioms/`);
  await expect(page.getByRole('searchbox', { name: '搜索知识点' })).toHaveValue(
    'python'
  );
  await expect(page.locator('[data-knowledge-id="array-map"]')).toBeVisible();
  expect(new URL(page.url()).search).toBe('?q=python');
  expect(new URL(page.url()).hash).toBe('#saved');
  for (const missing of ['not-a-real-page', 'idiom/missing-idiom/']) {
    const response = await open(page, missing);
    expect(response.status()).toBe(404);
    await expect(
      page.getByRole('heading', { name: '这个页面暂时找不到。' })
    ).toBeVisible();
    await page.getByRole('link', { name: '浏览知识目录', exact: true }).click();
    await hydrated(page);
    expect(new URL(page.url()).pathname).toBe(base);
  }
});

test('ByteBite preferences migrate without losing legacy data or resurrecting removed favorites', async ({
  page,
}) => {
  await open(page);
  const legacy = {
    favoriteIdioms: ['array-map'],
    selectedLanguages: ['python', 'rust'],
    theme: 'dark',
  };
  await page.evaluate((value) => {
    localStorage.clear();
    localStorage.setItem('bytebite_preferences', JSON.stringify(value));
  }, legacy);
  await open(page, 'idiom/array-map/');
  await expect(
    page.getByRole('button', { name: '已收藏', exact: true })
  ).toBeVisible();
  await expect(page.locator('#code-array-map-python')).toBeVisible();
  await expect(page.locator('#code-array-map-rust')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem('elsewise_preferences'))
    )
  ).toEqual(legacy);
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem('bytebite_preferences'))
    )
  ).toEqual(legacy);
  await page.getByRole('button', { name: '已收藏', exact: true }).click();
  await page.reload();
  await hydrated(page);
  await expect(
    page.getByRole('button', { name: '收藏文档', exact: true })
  ).toBeVisible();
});

test('invalid saved preferences do not crash static pages or hydration', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'elsewise_preferences',
      JSON.stringify({ favoriteIdioms: null, selectedLanguages: 42 })
    )
  );
  await open(page);
  await expect(cards(page)).toHaveCount(53);
  await open(page, 'idiom/array-map/');
  await expect(page.locator('#code-array-map-python')).toBeVisible();
});

test('dark and light stay synchronized through back navigation and reload', async ({
  page,
}) => {
  await open(page);
  await page.getByRole('button', { name: '切换明暗主题' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await cards(page).first().getByRole('link').click();
  await hydrated(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: '切换明暗主题' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.goBack();
  await hydrated(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await hydrated(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('copy sends exact visible source to the clipboard', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page, 'idiom/array-map/');
  const implementation = page.locator('[data-language-card="javascript"]');
  await implementation
    .getByRole('button', { name: '复制代码', exact: true })
    .click();
  const expected = idioms
    .find((item) => item.id === 'array-map')
    .implementations.find((impl) => impl.languageId === 'javascript').code;
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe(expected);
});

test('every shipped implementation preserves exact highlighted source and mobile width', async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(
    (ids) =>
      localStorage.setItem(
        'elsewise_preferences',
        JSON.stringify({ selectedLanguages: ids })
      ),
    languages.map((language) => language.id)
  );
  for (const idiom of idioms) {
    await open(page, `idiom/${idiom.id}/`);
    await expect(
      page.getByRole('heading', { name: idiom.title, exact: true })
    ).toBeVisible();
    for (const impl of idiom.implementations) {
      const code = page.locator(`#code-${idiom.id}-${impl.languageId}`);
      await expect(code).toBeVisible();
      expect(await code.textContent()).toBe(impl.code);
      expect(await code.locator('.token').count()).toBeGreaterThan(0);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      )
    ).toBe(true);
  }
});

test('without JavaScript, complete detail source and links remain available', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    const response = await page.goto(new URL('idiom/array-map/', baseURL).href);
    expect(response.status()).toBe(200);
    const idiom = idioms.find((item) => item.id === 'array-map');
    await expect(
      page.getByRole('heading', { name: idiom.title, exact: true })
    ).toBeVisible();
    for (const impl of idiom.implementations) {
      const code = page.locator(`#code-${idiom.id}-${impl.languageId}`);
      await expect(code).toBeVisible();
      expect(await code.textContent()).toBe(impl.code);
    }
    await page
      .getByRole('navigation', { name: '主导航' })
      .getByRole('link', { name: '知识目录', exact: true })
      .click();
    await expect(cards(page)).toHaveCount(53);
  } finally {
    await context.close();
  }
});

test('catalog bookmarks persist across detail navigation and reload without changing learned records', async ({
  page,
}) => {
  await open(page);
  const first = cards(page).first();
  const title = (await first.locator('.knowledge-title').innerText())
    .replace(/[↗→]/g, '')
    .trim();
  await expect(
    page.getByRole('button', { name: '未学会', exact: true })
  ).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: '已学会', exact: true })
  ).toHaveCount(0);
  await first
    .getByRole('button', { name: `收藏: ${title}`, exact: true })
    .click();
  await expect(
    first.getByRole('button', { name: `取消收藏: ${title}`, exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
  await savedFilter(page).click();
  await expect(cards(page)).toHaveCount(1);
  await expect
    .poll(() => new URL(page.url()).searchParams.get('saved'))
    .toBe('1');
  await cards(page).first().locator('.knowledge-title').click();
  await hydrated(page);
  await expect(
    page.getByRole('button', { name: '已收藏', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.getByRole('button', { name: '标记学会', exact: true })
  ).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: '标记学会', exact: true }).click();
  await page.reload();
  await hydrated(page);
  await expect(
    page.getByRole('button', { name: '已学会', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
  const learned = await page.evaluate(() =>
    localStorage.getItem('elsewise_learned_v1')
  );
  await page.goBack();
  await hydrated(page);
  await expect(savedFilter(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(cards(page)).toHaveCount(1);
  await cards(page)
    .first()
    .getByRole('button', { name: `取消收藏: ${title}`, exact: true })
    .click();
  await expect(cards(page)).toHaveCount(0);
  expect(
    await page.evaluate(() => localStorage.getItem('elsewise_learned_v1'))
  ).toBe(learned);
  await page.getByRole('button', { name: '全部', exact: true }).click();
  await expect(cards(page)).toHaveCount(53);
  await open(page, 'favorites/');
  await expect(cards(page)).toHaveCount(0);
  await page.getByRole('button', { name: '重置', exact: true }).click();
  await expect(cards(page)).toHaveCount(0);
});

test('legacy learning URL falls back to all topics without deleting learned records', async ({
  page,
}) => {
  await open(page);
  const saved = JSON.stringify({
    version: 1,
    ids: ['array-map', 'feature:variables', 'unknown-future-topic'],
  });
  await page.evaluate(
    (value) => localStorage.setItem('elsewise_learned_v1', value),
    saved
  );
  for (const learning of ['learned', 'unlearned']) {
    await open(page, `?learning=${learning}`);
    await expect(cards(page)).toHaveCount(53);
    await expect
      .poll(() => new URL(page.url()).searchParams.has('learning'))
      .toBe(false);
    expect(
      await page.evaluate(() => localStorage.getItem('elsewise_learned_v1'))
    ).toBe(saved);
  }
  await open(page, 'idiom/array-map/');
  await expect(
    page.getByRole('button', { name: '已学会', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
});

test('learned state synchronizes another tab and ignores malformed data without affecting favorites', async ({
  page,
  context,
}) => {
  await open(page, './idiom/array-map/');
  await page.evaluate(() => {
    localStorage.setItem('elsewise_learned_v1', '{bad');
  });
  await page.reload();
  await hydrated(page);
  await expect(
    page.getByText('已保存的学习记录格式异常', { exact: false })
  ).toBeVisible();
  const second = await context.newPage();
  await open(second, './idiom/array-map/');
  await expect(
    second.getByRole('button', { name: '标记学会', exact: true })
  ).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: '标记学会', exact: true }).click();
  await expect(
    second.getByRole('button', { name: '已学会', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: '收藏文档' })).toHaveAttribute(
    'aria-pressed',
    'false'
  );
  await page.getByRole('button', { name: '已学会', exact: true }).click();
  await expect(
    second.getByRole('button', { name: '标记学会', exact: true })
  ).toHaveAttribute('aria-pressed', 'false');
  await second.close();
});

test('documents retain learning/favorites, related idioms and language navigation', async ({
  page,
}) => {
  await open(page, 'features/');
  await expect(cards(page)).toHaveCount(53);
  await page.getByLabel('搜索知识点').fill('所有权');
  // Full-text search also finds discussions of ownership in other topics.
  const ownership = cards(page).filter({
    has: page.locator('a[href$="/feature/rust-ownership/"]'),
  });
  await expect(ownership).toHaveCount(1);
  await ownership.locator('.knowledge-title').click();
  await hydrated(page);
  await expect(
    page.getByRole('heading', { name: 'Rust 所有权', exact: true })
  ).toBeVisible();
  await page.getByRole('button', { name: '标记学会', exact: true }).click();
  await page.getByRole('button', { name: '收藏文档', exact: true }).click();
  await open(page, 'favorites/');
  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page).first()).toContainText('Rust 所有权');
  await expect(
    cards(page)
      .first()
      .getByRole('button', { name: '取消收藏: Rust 所有权', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.knowledge-language summary').click();
  await page
    .getByRole('group', { name: '按语言筛选' })
    .getByRole('button', { name: 'Rust', exact: true })
    .click();
  await expect(cards(page)).toHaveCount(1);
  await page
    .getByRole('group', { name: '按语言筛选' })
    .getByRole('button', { name: 'Python', exact: true })
    .click();
  await expect(cards(page)).toHaveCount(0);
  await page.getByRole('button', { name: '重置', exact: true }).click();
  await expect(cards(page)).toHaveCount(1);
  await open(page, 'feature/polymorphism/');
  await expandLanguagePicker(page);
  const go = page.getByRole('button', { name: 'Go', exact: true });
  if ((await go.getAttribute('aria-pressed')) === 'true') await go.click();
  await go.click();
  await expect(page.locator('[data-language-card="go"]')).toBeVisible();
  await expect(
    page
      .locator('.related-docs')
      .getByRole('link', { name: '依赖注入', exact: true })
  ).toBeVisible();
  await open(page, 'language/rust/');
  // Language-directory links include the document title AND its summary.
  const ownershipLink = page.locator(
    '[data-knowledge-id] a[href$="/feature/rust-ownership/"]'
  );
  await expect(ownershipLink).toBeVisible();
  await expect(ownershipLink).toContainText('Rust 所有权');
  await ownershipLink.click();
  await hydrated(page);
  expect(new URL(page.url()).pathname).toBe(`${base}feature/rust-ownership/`);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Rust 所有权', exact: true })
  ).toBeVisible();
});

async function expectNoHorizontalOverflow(page, expectedWidth = 375) {
  expect(
    await page.evaluate(() => ({
      viewport: window.innerWidth,
      width: document.documentElement.scrollWidth,
    }))
  ).toEqual({ viewport: expectedWidth, width: expectedWidth });
}

async function expectEnglishProse(page) {
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  // UTF-8 demonstration strings intentionally contain non-English characters.
  // Exclude code samples and the Chinese locale link, never explanatory prose.
  const prose = await page.locator('body').evaluate((body) => {
    const copy = body.cloneNode(true);
    copy
      .querySelectorAll('pre, code, script, style, .locale-switch')
      .forEach((node) => node.remove());
    return copy.textContent;
  });
  expect(prose).not.toMatch(/\p{Script=Han}/u);
}

test('home unifies documentation and patterns into an ordered searchable curriculum', async ({
  page,
}) => {
  const response = await open(page);
  expect(response.status()).toBe(200);
  await expect(
    page.getByRole('heading', { name: '编程知识目录' })
  ).toBeVisible();
  await expect(cards(page)).toHaveCount(53);
  await expect(page.locator('.knowledge-chapter')).toHaveCount(10);
  const mainNav = page.getByRole('navigation', { name: '主导航' });
  await expect(
    mainNav.getByRole('link', { name: '模式与习语', exact: true })
  ).toHaveCount(0);
  await expect(
    mainNav.getByRole('link', { name: '知识目录', exact: true })
  ).toBeVisible();
  await expect(
    page
      .getByRole('region', { name: '集合与迭代', exact: true })
      .locator('[data-knowledge-id]')
  ).toHaveCount(9);
  await expect(
    page
      .getByRole('region', { name: '对象与协作', exact: true })
      .locator('[data-knowledge-id="builder-pattern"]')
  ).toBeVisible();
  const query = page.getByLabel('搜索知识点');
  await query.fill('no-such-document-release-test');
  await expect(cards(page)).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: '没有匹配的知识点' })
  ).toBeVisible();
  await query.fill('');
  await expect(cards(page)).toHaveCount(53);
  for (const alias of ['features/', 'idioms/']) {
    await open(page, alias);
    await expect(cards(page)).toHaveCount(53);
  }
});

test('all four practical tasks expose twelve sourced implementations in both locales and themes at 375px', async ({
  page,
}) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 375, height: 812 });
  expect(practical.map((doc) => doc.id).sort()).toEqual([
    'http-get',
    'json',
    'read-text-file',
    'write-text-file',
  ]);
  expect(languages).toHaveLength(12);
  await page.addInitScript(
    (ids) => {
      localStorage.setItem(
        'elsewise_preferences',
        JSON.stringify({ selectedLanguages: ids })
      );
    },
    languages.map((language) => language.id)
  );
  for (const locale of ['zh', 'en']) {
    for (const doc of practical) {
      expect(doc.entries.map((entry) => entry.languageId).sort()).toEqual(
        languages.map((language) => language.id).sort()
      );
      const response = await open(
        page,
        `${locale === 'en' ? 'en/' : ''}feature/${doc.id}/`
      );
      expect(response.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        locale === 'en' ? doc.en.title : doc.title
      );
      await expect(page.locator('[data-language-card]')).toHaveCount(12);
      for (const entry of doc.entries) {
        const localized = locale === 'en' ? { ...entry, ...entry.en } : entry;
        const card = page.locator(`[data-language-card="${entry.languageId}"]`);
        await expect(card).toBeVisible();
        await expect(card.locator('.runtime-label')).toHaveText(
          localized.baseline
        );
        await expect(card).toContainText(localized.summary);
        await expect(card).toContainText(localized.versionNotes);
        const code = card.locator('pre code');
        expect(await code.textContent()).toBe(localized.code);
        expect(await code.locator('.token').count()).toBeGreaterThan(0);
        await card.locator('.source-details summary').click();
        await expect(card.locator('.source-details a')).toHaveCount(
          localized.sources.length
        );
        for (let i = 0; i < localized.sources.length; i++) {
          await expect(
            card.locator('.source-details a').nth(i)
          ).toHaveAttribute('href', localized.sources[i].url);
          await expect(card.locator('.source-details')).toContainText(
            localized.sources[i].checkedAt
          );
        }
      }
      for (const theme of ['light', 'dark']) {
        if ((await page.locator('html').getAttribute('data-theme')) !== theme)
          await page.locator('#theme-toggle').click();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expectNoHorizontalOverflow(page);
        if (locale === 'en') await expectEnglishProse(page);
      }
    }
  }
});

test('document language selection and learned/favorite IDs survive Chinese to English navigation and reload', async ({
  page,
}) => {
  await open(page, 'feature/read-text-file/');
  await page.getByRole('button', { name: '标记学会', exact: true }).click();
  await page.getByRole('button', { name: '收藏文档', exact: true }).click();
  await expandLanguagePicker(page);
  for (const name of ['Rust', 'C++'])
    await page.getByRole('button', { name, exact: true }).click();
  const before = await page
    .locator('[data-language-card]:visible')
    .evaluateAll((cards) =>
      cards.map((card) => card.dataset.languageCard).sort()
    );
  expect(before).toContain('rust');
  expect(before).toContain('cpp');
  await page.getByRole('link', { name: '切换至英文' }).click();
  await hydrated(page);
  expect(new URL(page.url()).pathname).toBe(
    `${base}en/feature/read-text-file/`
  );
  await expect(
    page.getByRole('button', { name: 'Learned', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.getByRole('button', { name: 'Favorited', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await hydrated(page);
  expect(
    await page
      .locator('[data-language-card]:visible')
      .evaluateAll((cards) =>
        cards.map((card) => card.dataset.languageCard).sort()
      )
  ).toEqual(before);
  for (const id of before) {
    await expect(
      page.locator('details.language-picker > summary')
    ).toContainText(languages.find((language) => language.id === id).name);
  }
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('elsewise_learned_v1')).ids
    )
  ).toEqual(['feature:read-text-file']);
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('elsewise_preferences')).favoriteIdioms
    )
  ).toEqual(['feature:read-text-file']);
  await page.getByRole('button', { name: 'Learned', exact: true }).click();
  await page.getByRole('link', { name: 'Switch to Chinese' }).click();
  await hydrated(page);
  await expect(
    page.getByRole('button', { name: '标记学会', exact: true })
  ).toHaveAttribute('aria-pressed', 'false');
  await expect(
    page.getByRole('button', { name: '已收藏', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
});

test('English navigation, collections and every document and idiom have English prose at 375px', async ({
  page,
}) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 375, height: 812 });
  const routes = [
    '',
    'features/',
    'idioms/',
    'favorites/',
    'languages/',
    ...languages.map((item) => `language/${item.id}/`),
    ...documents.map((item) => `feature/${item.id}/`),
    ...idioms.map((item) => `idiom/${item.id}/`),
  ];
  for (const route of routes) {
    const response = await open(page, `en/${route}`);
    expect(response.status()).toBe(200);
    await expectEnglishProse(page);
    await expectNoHorizontalOverflow(page);
    const hrefs = await page
      .locator('a[href^="/"]:not(.locale-switch)')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect(hrefs.every((href) => href.startsWith(`${base}en/`))).toBe(true);
  }
  await open(page, 'en/idiom/array-map/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    english.idioms['array-map'].title
  );
});

test('without JavaScript, both locales retain the docs directory and all practical source bodies', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
  });
  try {
    const page = await context.newPage();
    for (const locale of ['zh', 'en']) {
      const prefix = locale === 'en' ? 'en/' : '';
      expect(
        (await page.goto(new URL(prefix || './', baseURL).href)).status()
      ).toBe(200);
      await expect(cards(page)).toHaveCount(53);
      for (const doc of practical) {
        expect(
          (
            await page.goto(
              new URL(`${prefix}feature/${doc.id}/`, baseURL).href
            )
          ).status()
        ).toBe(200);
        for (const entry of doc.entries) {
          const code = page.locator(`#code-${doc.id}-${entry.languageId}`);
          await expect(code).toBeVisible();
          expect(await code.textContent()).toBe(
            locale === 'en' ? (entry.en?.code ?? entry.code) : entry.code
          );
        }
        await expectNoHorizontalOverflow(page);
        if (locale === 'en') await expectEnglishProse(page);
      }
    }
  } finally {
    await context.close();
  }
});

test('language picker defaults match viewport and mobile disclosure supports repeated selection, collapse and reload', async ({
  page,
}) => {
  for (const locale of ['zh', 'en']) {
    const prefix = locale === 'en' ? 'en/' : '';
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page, `${prefix}feature/read-text-file/`);
    await expect(page.locator('details.language-picker')).not.toHaveAttribute(
      'open'
    );
    await page.setViewportSize({ width: 375, height: 812 });
    await page.reload();
    await hydrated(page);
    const picker = page.locator('details.language-picker');
    const summary = picker.locator('summary');
    const search = picker.getByRole('searchbox');
    await expect(picker).not.toHaveAttribute('open');
    await expect(summary).toContainText(
      locale === 'en' ? 'Choose languages' : '选择语言'
    );
    await expect(search).toBeHidden();
    await expect(
      page.locator('[data-language-card]:visible').first()
    ).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await expandLanguagePicker(page);
    await expect(search).toBeVisible();
    await search.fill('Rust');
    const rust = picker.getByRole('button', { name: 'Rust', exact: true });
    await expect(rust).toBeVisible();
    if ((await rust.getAttribute('aria-pressed')) === 'true')
      await rust.click();
    await rust.click();
    await expect(rust).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-language-card="rust"]')).toBeVisible();
    await expect(summary).toContainText('Rust');
    await expectNoHorizontalOverflow(page);
    await summary.click();
    await expect(picker).not.toHaveAttribute('open');
    await expect(search).toBeHidden();
    await expect(page.locator('[data-language-card="rust"]')).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await expandLanguagePicker(page);
    await search.fill('');
    await expect(picker.locator('.language-options button')).toHaveCount(12);
    await summary.click();
    await page.reload();
    await hydrated(page);
    await expect(picker).not.toHaveAttribute('open');
    await expect(summary).toContainText('Rust');
    await expect(page.locator('[data-language-card="rust"]')).toBeVisible();
    await expectNoHorizontalOverflow(page);
  }
});

test('foundation-first directory opens the same eight beginner chapters in both locales', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({
    width: testInfo.project.name === 'mobile' ? 375 : 1280,
    height: 900,
  });
  for (const locale of ['zh', 'en']) {
    const prefix = locale === 'en' ? 'en/' : '';
    await open(page, prefix || './');
    const rows = page.locator('[data-knowledge-id] .knowledge-title');
    for (const [index, doc] of foundations.slice(0, 7).entries()) {
      await expect(rows.nth(index)).toHaveAttribute(
        'href',
        `${base}${prefix}feature/${doc.id}/`
      );
    }
    await expect(
      page.locator('[data-knowledge-id="feature:functions"] .knowledge-title')
    ).toHaveAttribute('href', `${base}${prefix}feature/functions/`);
    await rows.first().click();
    await hydrated(page);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      locale === 'en' ? foundations[0].en.title : foundations[0].title
    );
    await expect(
      page.locator('.docs-sidebar [aria-current="page"]')
    ).toHaveAttribute('href', `${base}${prefix}feature/syntax-basics/`);
    await expectNoHorizontalOverflow(page, page.viewportSize().width);
  }
});

test('all eight beginner chapters deliver twelve complete sourced examples in both locales', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({
    width: testInfo.project.name === 'mobile' ? 375 : 1280,
    height: 900,
  });
  test.setTimeout(180000);
  await page.addInitScript(
    (ids) =>
      localStorage.setItem(
        'elsewise_preferences',
        JSON.stringify({ selectedLanguages: ids })
      ),
    languages.map((language) => language.id)
  );
  for (const locale of ['zh', 'en']) {
    for (const doc of foundations) {
      const response = await open(
        page,
        `${locale === 'en' ? 'en/' : ''}feature/${doc.id}/`
      );
      expect(response.status()).toBe(200);
      await expect(page.locator('[data-language-card]')).toHaveCount(12);
      for (const entry of doc.entries) {
        const card = page.locator(`[data-language-card="${entry.languageId}"]`);
        await expect(card).toBeVisible();
        expect(await card.locator('pre code').textContent()).toBe(entry.code);
        await expect(card).toContainText(
          locale === 'en' ? entry.en.summary : entry.summary
        );
        await expect(card.locator('.source-details a')).toHaveCount(
          entry.sources.length
        );
      }
      for (const theme of ['light', 'dark']) {
        if ((await page.locator('html').getAttribute('data-theme')) !== theme)
          await page.locator('#theme-toggle').click();
        await expectNoHorizontalOverflow(page, page.viewportSize().width);
        if (locale === 'en') await expectEnglishProse(page);
      }
    }
  }
});

test('basic types, conditions and loops navigate as one beginner sequence without losing locale or selection', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({
    width: testInfo.project.name === 'mobile' ? 375 : 1280,
    height: 900,
  });
  for (const locale of ['zh', 'en']) {
    const prefix = locale === 'en' ? 'en/' : '';
    await open(page, `${prefix}feature/basic-types/`);
    const picker = await expandLanguagePicker(page);
    const python = picker.getByRole('button', { name: 'Python', exact: true });
    if ((await python.getAttribute('aria-pressed')) !== 'true')
      await python.click();
    for (const id of ['conditions', 'loops']) {
      await page
        .locator(`.related-docs a[href="${base}${prefix}feature/${id}/"]`)
        .click();
      await hydrated(page);
      await expect(page.locator('[data-language-card="python"]')).toBeVisible();
      await expect(
        page.locator('.docs-sidebar [aria-current="page"]')
      ).toHaveAttribute('href', `${base}${prefix}feature/${id}/`);
      await expectNoHorizontalOverflow(page, page.viewportSize().width);
      if (locale === 'en') await expectEnglishProse(page);
    }
  }
});

test('collections keep twelve examples, sources and selected languages across related chapters and locales', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({
    width: testInfo.project.name === 'mobile' ? 375 : 1280,
    height: 900,
  });
  await page.addInitScript(
    (ids) =>
      localStorage.setItem(
        'elsewise_preferences',
        JSON.stringify({ selectedLanguages: ids })
      ),
    languages.map((language) => language.id)
  );
  for (const locale of ['zh', 'en']) {
    const prefix = locale === 'en' ? 'en/' : '';
    await open(page, `${prefix}feature/sequence-collections/`);
    for (const [index, doc] of collections.entries()) {
      if (index) {
        await page
          .locator(`.related-docs a[href="${base}${prefix}feature/${doc.id}/"]`)
          .click();
        await hydrated(page);
      }
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        locale === 'en' ? doc.en.title : doc.title
      );
      await expect(page.locator('[data-language-card]:visible')).toHaveCount(
        12
      );
      for (const entry of doc.entries) {
        const card = page.locator(`[data-language-card="${entry.languageId}"]`);
        expect(await card.locator('pre code').textContent()).toBe(entry.code);
        await expect(card).toContainText(
          locale === 'en' ? entry.en.summary : entry.summary
        );
        await expect(card.locator('.source-details a')).toHaveCount(
          entry.sources.length
        );
      }
      for (const theme of ['light', 'dark']) {
        if ((await page.locator('html').getAttribute('data-theme')) !== theme)
          await page.locator('#theme-toggle').click();
        await expectNoHorizontalOverflow(page, page.viewportSize().width);
        if (locale === 'en') await expectEnglishProse(page);
      }
    }
  }
});

test('catalog chapter, language, saved and query survive detail back, reload and locale switch', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({
    width: testInfo.project.name === 'mobile' ? 375 : 1280,
    height: 900,
  });
  await open(page);
  await page
    .getByRole('navigation', { name: '知识章节' })
    .getByRole('button', { name: /集合与迭代/ })
    .click();
  const languagePicker = page.locator('.knowledge-language');
  await languagePicker.locator('summary').click();
  const python = page
    .getByRole('group', { name: '按语言筛选' })
    .getByRole('button', { name: 'Python', exact: true });
  await python.click();
  await python.click();
  await expect(python).toHaveAttribute('aria-pressed', 'true');
  await languagePicker.locator('summary').click();
  await expect(languagePicker).not.toHaveAttribute('open');
  await page.getByRole('searchbox', { name: '搜索知识点' }).fill('map');
  await page
    .locator('[data-knowledge-id="array-map"]')
    .getByRole('button', { name: /^收藏:/ })
    .click();
  await savedFilter(page).click();
  const checkParams = () => {
    const params = new URL(page.url()).searchParams;
    expect(Object.fromEntries(params)).toEqual({
      chapter: 'collections',
      language: 'python',
      q: 'map',
      saved: '1',
    });
  };
  await expect
    .poll(() => new URL(page.url()).searchParams.get('q'))
    .toBe('map');
  checkParams();
  await expect(page.locator('[data-knowledge-id="array-map"]')).toBeVisible();
  await page
    .locator('[data-knowledge-id="array-map"] .knowledge-title')
    .click();
  await hydrated(page);
  await page.goBack();
  await hydrated(page);
  checkParams();
  await expect(page.getByRole('searchbox', { name: '搜索知识点' })).toHaveValue(
    'map'
  );
  await expect(languagePicker.locator('summary')).toHaveText('Python');
  await page.reload();
  await hydrated(page);
  checkParams();
  await page.getByRole('link', { name: '切换至英文' }).click();
  await hydrated(page);
  checkParams();
  await expect(
    page.getByRole('searchbox', { name: 'Search knowledge' })
  ).toHaveValue('map');
  await expectEnglishProse(page);
  await expect(
    page.getByRole('button', { name: 'Show saved only', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page
      .locator('[data-knowledge-id="array-map"]')
      .getByRole('button', { name: /^Unsave:/ })
  ).toHaveAttribute('aria-pressed', 'true');
  for (const theme of ['dark', 'light']) {
    if ((await page.locator('html').getAttribute('data-theme')) !== theme)
      await page.locator('#theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await expectNoHorizontalOverflow(page, page.viewportSize().width);
  }
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(cards(page)).toHaveCount(53);
  expect(new URL(page.url()).search).toBe('');
});

test('canonical closure topic preserves legacy progress, favorites, examples and deliberate removal', async ({
  page,
}) => {
  await open(page);
  await page.evaluate(() => {
    localStorage.setItem(
      'elsewise_learned_v1',
      JSON.stringify({
        version: 1,
        ids: ['closure', 'feature:closures', 'unknown-future-topic'],
      })
    );
    localStorage.setItem(
      'elsewise_preferences',
      JSON.stringify({
        favoriteIdioms: ['closure', 'feature:closures', 'array-map'],
        selectedLanguages: ['python', 'cpp'],
        theme: 'dark',
      })
    );
  });
  await open(page, 'favorites/');
  await expect(cards(page)).toHaveCount(2);
  const closure = page.locator('[data-knowledge-id="feature:closures"]');
  await expect(closure).toBeVisible();
  await expect(page.locator('[data-knowledge-id="closure"]')).toHaveCount(0);
  await expect(closure).toContainText('12 种语言可对照');
  await expect(
    closure.getByRole('button', { name: '取消收藏: 闭包与捕获', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
  await closure
    .getByRole('link', { name: '有状态闭包示例', exact: true })
    .click();
  await hydrated(page);
  await expect(page).toHaveURL(new RegExp('/idiom/closure/$'));
  await expect(page.locator('#code-closure-python')).toBeVisible();
  await expect(
    page.getByRole('button', { name: '已学会', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.getByRole('button', { name: '已收藏', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: '已学会', exact: true }).click();
  await page.getByRole('button', { name: '已收藏', exact: true }).click();
  await open(page, 'feature/closures/');
  await expect(
    page.getByRole('button', { name: '标记学会', exact: true })
  ).toHaveAttribute('aria-pressed', 'false');
  await expect(
    page.getByRole('button', { name: '收藏文档', exact: true })
  ).toHaveAttribute('aria-pressed', 'false');
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('elsewise_learned_v1')).ids
    )
  ).toEqual(['unknown-future-topic']);
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('elsewise_preferences')).favoriteIdioms
    )
  ).toEqual(['array-map']);
  await page.getByRole('button', { name: '标记学会', exact: true }).click();
  await open(page, 'idiom/closure/');
  await expect(
    page.getByRole('button', { name: '已学会', exact: true })
  ).toHaveAttribute('aria-pressed', 'true');
});

test('directory visual acceptance in both locales and themes with dismissible language filter', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({
    width: testInfo.project.name === 'mobile' ? 375 : 1280,
    height: 900,
  });
  for (const locale of ['', 'en/']) {
    await open(page, locale);
    for (const theme of ['light', 'dark']) {
      const toggle = page.getByRole('button', {
        name: locale ? 'Toggle light and dark theme' : '切换明暗主题',
      });
      const current = await page.locator('html').getAttribute('data-theme');
      if (current !== theme) await toggle.click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await page.locator('.knowledge-language summary').click();
      await expect(page.locator('.knowledge-language')).toHaveAttribute(
        'open',
        ''
      );
      await page.locator('.knowledge-language summary').press('Escape');
      await expect(page.locator('.knowledge-language')).not.toHaveAttribute(
        'open',
        ''
      );
      await page.locator('.knowledge-language summary').click();
      await page.locator('.knowledge-heading h1').click();
      await expect(page.locator('.knowledge-language')).not.toHaveAttribute(
        'open',
        ''
      );
      await expectNoHorizontalOverflow(
        page,
        testInfo.project.name === 'mobile' ? 375 : 1280
      );
      await page.screenshot({
        path: testInfo.outputPath(
          `directory-${locale ? 'en' : 'zh'}-${theme}.png`
        ),
      });
    }
  }
});

test('reading theme keeps navigation aligned, controls named and text readable', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({
    width: testInfo.project.name === 'mobile' ? 375 : 1280,
    height: 900,
  });
  await open(page);
  for (const theme of ['light', 'dark']) {
    const toggle = page.getByRole('button', { name: '切换明暗主题' });
    if ((await page.locator('html').getAttribute('data-theme')) !== theme)
      await toggle.click();
    await toggle.focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(toggle).toBeFocused();
    const measured = await page.evaluate(() => {
      const color = (value) =>
        value
          .match(/[\d.]+/g)
          .slice(0, 3)
          .map(Number)
          .map((n) => {
            const v = n / 255;
            return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
          })
          .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
      const root = getComputedStyle(document.documentElement);
      const bg = color(root.backgroundColor);
      const nodes = [
        '.knowledge-title',
        '.knowledge-row-text p',
        '.knowledge-meta',
        '.locale-switch',
      ];
      const ratios = nodes.map((selector) => {
        const foreground = color(
          getComputedStyle(document.querySelector(selector)).color
        );
        return (
          (Math.max(bg, foreground) + 0.05) / (Math.min(bg, foreground) + 0.05)
        );
      });
      const main = document.querySelector('main').getBoundingClientRect();
      const header = document
        .querySelector('.site-header')
        .getBoundingClientRect();
      const button = document
        .querySelector('#theme-toggle')
        .getBoundingClientRect();
      return {
        ratios,
        aligned:
          Math.abs(main.left - header.left) < 1 &&
          Math.abs(main.width - header.width) < 1,
        target: button.width >= 44 && button.height >= 44,
        focus: getComputedStyle(document.activeElement).outlineStyle,
      };
    });
    expect(measured.aligned).toBe(true);
    expect(measured.target).toBe(true);
    expect(measured.focus).not.toBe('none');
    for (const ratio of measured.ratios)
      expect(ratio).toBeGreaterThanOrEqual(4.5);
  }
  await page.locator('#docs-query').fill('变量');
  await page.locator('.knowledge-language summary').click();
  await page
    .getByRole('group', { name: '按语言筛选' })
    .getByRole('button', { name: 'Python', exact: true })
    .click();
  await page.locator('.knowledge-language summary').press('Escape');
  await page.screenshot({
    path: testInfo.outputPath('reading-search-selected.png'),
  });
  await page.getByRole('link', { name: '变量与赋值', exact: true }).click();
  await hydrated(page);
  await page.screenshot({
    path: testInfo.outputPath('reading-comparison-dark.png'),
  });
  await expectNoHorizontalOverflow(
    page,
    testInfo.project.name === 'mobile' ? 375 : 1280
  );
});

test('directory remains operable with enlarged text', async ({
  page,
}, testInfo) => {
  const width = testInfo.project.name === 'mobile' ? 375 : 1280;
  await page.setViewportSize({ width, height: 900 });
  await open(page, 'en/');
  // Enlarge computed font sizes once, including px-based labels, to test text-only reflow.
  await page.evaluate(() => {
    const entries = [...document.querySelectorAll('body *')].map((element) => [
      element,
      parseFloat(getComputedStyle(element).fontSize),
    ]);
    for (const [element, size] of entries)
      element.style.fontSize = `${size * 2}px`;
  });
  await expectNoHorizontalOverflow(page, width);
  await expect(
    page.getByRole('button', { name: 'Toggle light and dark theme' })
  ).toBeVisible();
  await page.locator('#docs-query').fill('variables');
  await expect(
    page.getByRole('link', { name: 'Variables and assignment', exact: true })
  ).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath('reading-enlarged-text.png'),
  });
});

test('HTTP documentation icon actions retain tooltips, names and touch targets', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({
    width: testInfo.project.name === 'mobile' ? 375 : 1280,
    height: 900,
  });
  for (const locale of ['', 'en/']) {
    await open(page, `${locale}feature/http-get/`);
    const theme = page.getByRole('button', {
      name: locale ? 'Toggle light and dark theme' : '切换明暗主题',
    });
    if ((await page.locator('html').getAttribute('data-theme')) !== 'dark')
      await theme.click();
    await expandLanguagePicker(page);
    await page.screenshot({
      path: testInfo.outputPath(
        `http-controls-${locale ? 'en' : 'zh'}-dark.png`
      ),
    });
    for (const name of locale
      ? ['Favorite', 'Mark as learned', 'Reset selection', 'Copy code']
      : ['收藏文档', '标记学会', '恢复默认', '复制代码']) {
      const picker = page.locator('details.language-picker');
      if (name === 'Reset selection' || name === '恢复默认')
        await expandLanguagePicker(page);
      else if (await picker.evaluate((element) => element.open))
        await picker.locator('summary').click();
      const button = page.getByRole('button', { name, exact: true }).first();
      await expect(button.locator('svg')).toHaveAttribute(
        'aria-hidden',
        'true'
      );
      const size = await button.boundingBox();
      expect(size.width).toBeGreaterThanOrEqual(44);
      expect(size.height).toBeGreaterThanOrEqual(44);
      await button.hover();
      await expect(button.locator('.action-tip')).toHaveCSS(
        'visibility',
        'visible'
      );
      await expect(button.locator('.action-tip')).toHaveText(name);
      await page.mouse.move(0, 0);
      await button.focus();
      await page.keyboard.press('Tab');
      await page.keyboard.press('Shift+Tab');
      await expect(button).toBeFocused();
      await expect(button.locator('.action-tip')).toHaveCSS(
        'visibility',
        'visible'
      );
    }
    await page.screenshot({
      path: testInfo.outputPath(`http-icons-${locale ? 'en' : 'zh'}-dark.png`),
    });
    await expectNoHorizontalOverflow(
      page,
      testInfo.project.name === 'mobile' ? 375 : 1280
    );
  }
});

for (const pathDoc of [...paths, ...strings]) {
  test(`${pathDoc.id} keeps language coverage accurate and preserves bilingual saved progress`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({
      width: testInfo.project.name === 'mobile' ? 375 : 1280,
      height: 900,
    });
    await open(page, `feature/${pathDoc.id}/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      pathDoc.title
    );
    await expect(page.locator('[data-language-card]')).toHaveCount(pathDoc.entries.length);
    await expect(page.locator('.doc-context')).toContainText(
      '不代表语言不支持'
    );
    await page.getByRole('button', { name: '标记学会', exact: true }).click();
    await page.getByRole('button', { name: '收藏文档', exact: true }).click();
    await expandLanguagePicker(page);
    const go = page.getByRole('button', { name: 'Go', exact: true });
    if ((await go.getAttribute('aria-pressed')) !== 'true') await go.click();
    const selected = await page
      .locator('[data-language-card]:visible')
      .evaluateAll((cards) => cards.map((card) => card.dataset.languageCard));
    for (const locale of ['zh', 'en']) {
      if (locale === 'en') {
        await page.getByRole('link', { name: '切换至英文' }).click();
        await hydrated(page);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(
          pathDoc.en.title
        );
        await expect(
          page.getByRole('button', { name: 'Learned', exact: true })
        ).toHaveAttribute('aria-pressed', 'true');
        await expect(
          page.getByRole('button', { name: 'Favorited', exact: true })
        ).toHaveAttribute('aria-pressed', 'true');
        await expectEnglishProse(page);
      }
      for (const theme of ['light', 'dark']) {
        if ((await page.locator('html').getAttribute('data-theme')) !== theme)
          await page.locator('#theme-toggle').click();
        await expectNoHorizontalOverflow(page, page.viewportSize().width);
        await page.screenshot({
          path: testInfo.outputPath(`${pathDoc.id}-${locale}-${theme}.png`),
          fullPage: true,
        });
      }
    }
    await page.reload();
    await hydrated(page);
    expect(
      await page
        .locator('[data-language-card]:visible')
        .evaluateAll((cards) => cards.map((card) => card.dataset.languageCard))
    ).toEqual(selected);
    expect(
      await page.evaluate(
        () => JSON.parse(localStorage.getItem('elsewise_learned_v1')).ids
      )
    ).toContain(`feature:${pathDoc.id}`);
    expect(
      await page.evaluate(
        () =>
          JSON.parse(localStorage.getItem('elsewise_preferences'))
            .favoriteIdioms
      )
    ).toContain(`feature:${pathDoc.id}`);
  });
}

test('Unicode string length is discoverable in foundations with stable back navigation', async ({
  page,
}) => {
  for (const locale of ['zh', 'en']) {
    const prefix = locale === 'en' ? 'en/' : '';
    await open(page, `${prefix}?chapter=basics&q=RuneCountInString`);
    const row = page.locator('[data-knowledge-id="feature:string-length"]');
    await expect(row).toBeVisible();
    await expect(cards(page)).toHaveCount(1);
    await row.locator('.knowledge-title').click();
    await hydrated(page);
    await expect(page).toHaveURL(/\/feature\/string-length\/$/);
    await expect(
      page.locator('.docs-sidebar [aria-current="page"]')
    ).toHaveAttribute('href', `${base}${prefix}feature/string-length/`);
    await page.goBack();
    await hydrated(page);
    await expect(row).toBeVisible();
    await expect(
      page.getByRole('searchbox', {
        name: locale === 'en' ? 'Search knowledge' : '搜索知识点',
      })
    ).toHaveValue('RuneCountInString');
    expect(new URL(page.url()).searchParams.get('chapter')).toBe('basics');
    await page.reload();
    await hydrated(page);
    await expect(row).toBeVisible();
  }
});

test('topic artwork stays outside bilingual titles and summaries in both themes', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({
    width: testInfo.project.name === 'mobile' ? 375 : 1280,
    height: 900,
  });
  for (const route of [
    'feature/string-length/',
    'feature/variables/',
    'idiom/array-map/',
  ]) {
    for (const prefix of ['', 'en/']) {
      await open(page, `${prefix}${route}`);
      for (const theme of ['light', 'dark']) {
        if ((await page.locator('html').getAttribute('data-theme')) !== theme)
          await page.locator('#theme-toggle').click();
        const artwork = page.locator('.topic-heading .topic-art');
        await expect(artwork).toBeVisible();
        const art = await artwork.boundingBox();
        for (const selector of ['.topic-heading > h1', '.topic-heading > p']) {
          const text = await page.locator(selector).boundingBox();
          expect(text).not.toBeNull();
          const overlapWidth =
            Math.min(art.x + art.width, text.x + text.width) -
            Math.max(art.x, text.x);
          const overlapHeight =
            Math.min(art.y + art.height, text.y + text.height) -
            Math.max(art.y, text.y);
          expect(
            overlapWidth > 1 && overlapHeight > 1,
            `${prefix}${route} ${theme}: artwork overlaps ${selector}`
          ).toBe(false);
        }
        await expectNoHorizontalOverflow(page, page.viewportSize().width);
      }
    }
  }
});

test('Unicode input comparison has localized static evidence and checks native editing', async ({
  page,
}) => {
  for (const [path, title, value] of [
    [
      'feature/string-length/',
      '实用对照：Web 和 Flutter 的输入长度限制',
      'UTF-16 码元',
    ],
    [
      'en/feature/string-length/',
      'In practice: Web and Flutter input limits',
      'UTF-16 code units',
    ],
  ]) {
    await open(page, `${path}?compare=javascript,python`);
    const section = page.getByRole('region', { name: title });
    const { sources } = JSON.parse(
      readFileSync(new URL('../v2/src/data/text-input-limits.json', import.meta.url))
    );
    expect(
      await section.getByRole('link').evaluateAll((links) => links.map((link) => link.href))
    ).toEqual(sources.map((source) => source.url));
    await expect(
      page.locator('[data-reading-links] a').first()
    ).toHaveAttribute('href', /[?]compare=javascript%2Cpython$/);
    await expect(section.getByText(value, { exact: true })).toBeVisible();
    await expect(
      section.getByRole('link', { name: 'WHATWG HTML — maxlength' })
    ).toBeVisible();
    await expect(
      section.getByRole('link', { name: 'Flutter — TextField.maxLength' })
    ).toBeVisible();
  }

  const mixedTitle = '汉👍🏽e\u0301';
  await page.setContent('<input maxlength="3" aria-label="Title">');
  const input = page.getByRole('textbox', { name: 'Title' });
  await input.focus();
  await page.keyboard.insertText(mixedTitle);
  const edited = await input.inputValue();
  expect(edited.length).toBeGreaterThan(0);
  expect(edited.length).toBeLessThanOrEqual(3);
  const assigned = await input.evaluate((element, value) => {
    element.value = value;
    return { text: element.value, tooLong: element.validity.tooLong };
  }, mixedTitle);
  expect(assigned).toEqual({ text: mixedTitle, tooLong: false });
});

test('Chromium composition keeps temporary Pinyin distinct from the committed title', async ({
  context,
  page,
}) => {
  const session = await context.newCDPSession(page);
  try {
    for (const markup of [
      '<input maxlength="2" aria-label="Title">',
      '<textarea maxlength="2" aria-label="Title"></textarea>',
    ]) {
      await page.setContent(markup);
      const input = page.getByRole('textbox', { name: 'Title' });
      await input.focus();
      await session.send('Input.imeSetComposition', {
        text: 'nihao',
        selectionStart: 5,
        selectionEnd: 5,
      });
      await expect(input).toHaveValue('nihao');
      await session.send('Input.insertText', { text: '你好' });
      await expect(input).toHaveValue('你好');
    }
  } finally {
    await session.detach();
  }
});

test('ordered comparison survives sharing, navigation and filters without overwriting preferences', async ({
  page,
  browser,
}, testInfo) => {
  const width = testInfo.project.name === 'mobile' ? 375 : 1280;
  await page.setViewportSize({ width, height: 900 });
  await page.addInitScript(() =>
    localStorage.setItem(
      'elsewise_preferences',
      JSON.stringify({
        selectedLanguages: ['rust'],
        favoriteIdioms: ['array-filter'],
        theme: 'dark',
      })
    )
  );
  await open(page);
  const picker = page.locator('.knowledge-language');
  await picker.locator('summary').click();
  await picker.getByRole('button', { name: 'JavaScript', exact: true }).click();
  await picker.locator('summary').press('Escape');
  const target = page.getByRole('combobox', { name: '对照语言' });
  await target.press('p');
  await expect(target).toHaveValue('python');
  const count = [
    ...documents,
    ...idioms.filter((item) => item.id !== 'closure'),
  ].filter((item) =>
    ['javascript', 'python'].every((lang) =>
      (item.entries || item.implementations).some(
        (entry) => entry.languageId === lang
      )
    )
  ).length;
  await expect(cards(page)).toHaveCount(count);
  await expect(page.locator('.knowledge-status')).toContainText(
    `${count} 个共同知识点`
  );
  await expect(
    page.locator('[data-knowledge-id="feature:generics"]')
  ).toContainText('JavaScript · 该机制不适用');
  await page.getByRole('button', { name: '交换对照顺序' }).click();
  await expect(cards(page)).toHaveCount(count);
  await expect(target).toHaveValue('javascript');
  await expectNoHorizontalOverflow(page, width);
  await page.screenshot({
    path: testInfo.outputPath('comparison-directory.png'),
  });
  await savedFilter(page).click();
  await page.locator('#docs-query').fill('数组过滤');
  await expect(cards(page)).toHaveCount(1);
  await page.reload();
  await hydrated(page);
  await expect(target).toHaveValue('javascript');
  await expect(page.locator('.knowledge-language summary')).toHaveText(
    'Python'
  );
  await expect(cards(page)).toHaveCount(1);
  await page.locator('.knowledge-title').click();
  await hydrated(page);
  const assertOrder = async (view) => {
    await expect(view.locator('[data-language-card]:visible')).toHaveCount(2);
    const python = await view
      .locator('[data-language-card="python"]')
      .boundingBox();
    const js = await view
      .locator('[data-language-card="javascript"]')
      .boundingBox();
    expect(python.x).toBeGreaterThanOrEqual(0);
    expect(python.x).toBeLessThan(js.x);
    expect(new URL(view.url()).searchParams.get('compare')).toBe(
      'python,javascript'
    );
  };
  await assertOrder(page);
  await expect(page.locator('.example-contract')).toContainText(
    '不在原集合中删除元素'
  );
  await expect(
    page.locator('[data-language-card="php"] .implementation-body')
  ).toContainText('array_values');
  await expect(page.locator('.execution-note:visible')).toHaveCount(2);
  await expectNoHorizontalOverflow(page, width);
  await page.screenshot({ path: testInfo.outputPath('comparison-filter.png') });
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('elsewise_preferences'))
          .selectedLanguages
    )
  ).toEqual(['rust']);
  const context = await browser.newContext();
  try {
    const guest = await context.newPage();
    await open(guest, page.url());
    await assertOrder(guest);
    await guest.locator('.locale-switch').click();
    await hydrated(guest);
    await assertOrder(guest);
    await expect(guest.locator('.example-contract')).toContainText(
      'even numbers'
    );
    await expect(
      guest.locator('[data-language-card="rust"] .implementation-body')
    ).toContainText('ownership');
    await guest.locator('.docs-sidebar summary').click();
    await guest
      .locator('.docs-sidebar li a[href*="/feature/sequence-collections/"]')
      .click();
    await hydrated(guest);
    await assertOrder(guest);
    await expect(
      guest.locator('.execution-note:visible').first()
    ).toContainText('Not run here');
    await guest.locator('.topic-path > a').click();
    await hydrated(guest);
    await expect(guest.locator('.catalog-comparison select')).toHaveValue(
      'javascript'
    );
    await expect(guest.locator('.knowledge-status')).toContainText(
      'shared topics'
    );
  } finally {
    await context.close();
  }
  await page.goBack();
  await hydrated(page);
  await expect(cards(page)).toHaveCount(1);
  await expect(target).toHaveValue('javascript');
  await page.getByRole('button', { name: '重置', exact: true }).click();
  await expect(target).toHaveCount(0);
  await expect(cards(page)).toHaveCount(documents.length + idioms.length - 1);
});

test('language pages carry the pair to incomplete examples and recover on the next topic', async ({
  page,
}) => {
  await open(page, 'language/go/?language=python');
  await page
    .locator('[data-knowledge-id="feature:closures"] .knowledge-meta a')
    .click();
  await hydrated(page);
  await expect(page.locator('.comparison-missing')).toContainText('Go');
  await expect(page.locator('[data-language-card]:visible')).toHaveCount(1);
  await expect(page.locator('[data-language-card="python"]')).toBeVisible();
  await page.locator('.docs-sidebar summary').click();
  await page.locator('.docs-sidebar li a[href*="/feature/closures/"]').click();
  await hydrated(page);
  await expect(page.locator('[data-language-card]:visible')).toHaveCount(2);
  await expect(page.locator('.comparison-missing')).toHaveCount(0);
  await open(page, 'feature/rust-ownership/?compare=go,python');
  await expect(page.locator('.comparison-missing')).toContainText(
    '当前显示默认示例'
  );
  await expect(page.locator('[data-language-card="rust"]')).toBeVisible();
  await open(page, 'en/idiom/array-map/?compare=python,python,unknown,go');
  await expect(page.locator('.example-contract')).toContainText(
    'Double each number'
  );
  await page.getByRole('button', { name: 'Remove Go' }).click();
  await expect(
    page.getByRole('button', { name: 'Remove Python' })
  ).toBeDisabled();
  expect(new URL(page.url()).searchParams.get('compare')).toBe('python');
  await expandLanguagePicker(page);
  await page.getByRole('button', { name: 'Reset selection' }).click();
  expect(new URL(page.url()).searchParams.has('compare')).toBe(false);
});

test('ranked topic search keeps the pair and offers a scoped way out of empty results', async ({
  page,
}, testInfo) => {
  const width = testInfo.project.name === 'mobile' ? 375 : 1280;
  await page.setViewportSize({ width, height: 900 });
  const requests = [];
  page.on('request', (request) => {
    if (request.url().endsWith('/knowledge-index.json'))
      requests.push(request.url());
  });
  await open(page, '?language=javascript&with=python');
  const input = page.locator('#docs-query');
  for (const [term, id] of [
    ['筛偶数', 'array-filter'],
    ['数组筛选', 'array-filter'],
    ['Array.filter', 'array-filter'],
    ['读文件', 'feature:read-text-file'],
    ['读取文件', 'feature:read-text-file'],
    ['HTTP 请求', 'feature:http-get'],
    ['map', 'array-map'],
  ]) {
    await input.fill(term);
    await expect(cards(page).first()).toHaveAttribute('data-knowledge-id', id);
  }
  await expect(cards(page).first().locator('.search-match')).toContainText(
    '别名匹配'
  );
  await expect(cards(page).filter({ hasText: '记忆化' })).toHaveCount(1);
  await expect(cards(page).first().locator('.knowledge-title')).toHaveAttribute(
    'href',
    /compare=javascript%2Cpython/
  );
  expect(requests).toHaveLength(1);
  await expectNoHorizontalOverflow(page, width);
  await page.screenshot({ path: testInfo.outputPath('ranked-map.png') });
  await input.fill('数组筛选');
  await page
    .getByRole('navigation', { name: '知识章节' })
    .getByRole('button', { name: /基础语法/ })
    .click();
  await expect(cards(page)).toHaveCount(0);
  await page.getByRole('button', { name: /查看其他章节/ }).click();
  await expect(cards(page).first()).toHaveAttribute(
    'data-knowledge-id',
    'array-filter'
  );
  await input.fill('absent-term-12345');
  await page.getByRole('button', { name: '仅清除搜索词' }).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('');
  await expect(page.locator('.catalog-comparison select')).toHaveValue(
    'python'
  );
  await expect(
    page.locator('.knowledge-chapter').first().locator('h2')
  ).toHaveText('基础语法');
  await input.fill('filter');
  await page.locator('.locale-switch').click();
  await hydrated(page);
  await expect(cards(page).first()).toHaveAttribute(
    'data-knowledge-id',
    'array-filter'
  );
  await expectEnglishProse(page);
});

test('language name jumps to a readable example without removing it or changing the source', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await open(page, 'idiom/array-filter/?compare=javascript,python');
  const before = page.url();
  const grid = page.locator('.code-grid');
  const py = grid.locator('[data-language-card="python"]');
  await page.getByRole('button', { name: '查看 Python 示例' }).click();
  await expect(py.locator('h2 a')).toBeFocused();
  await expect
    .poll(() => grid.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(100);
  await expect(grid.locator('[data-language-card]:visible')).toHaveCount(2);
  expect(page.url()).toBe(before);
  for (const card of await grid
    .locator('[data-language-card]:visible > pre')
    .all()) {
    expect(
      await card.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)
    ).toBe(true);
  }
  const source = idioms
    .find((item) => item.id === 'array-filter')
    .implementations.find((entry) => entry.languageId === 'python').code;
  expect(await py.locator('pre code').first().textContent()).toBe(source);
  await expectNoHorizontalOverflow(page);
  await page.screenshot({ path: testInfo.outputPath('jump-python.png') });
  await page
    .getByRole('button', { name: '查看 JavaScript 示例' })
    .press('Enter');
  await expect.poll(() => grid.evaluate((el) => el.scrollLeft)).toBe(0);
  await page.getByRole('button', { name: '移除 JavaScript' }).click();
  await expect(grid.locator('[data-language-card]:visible')).toHaveCount(1);
  await expect(py).toBeVisible();
});

test('scoped code search distinguishes source languages and opens the actual match', async ({
  page,
}) => {
  await open(page, '?language=javascript&with=python');
  const input = page.locator('#docs-query');
  await input.fill('numbers.map(n => n * 2)');
  await expect(page.locator('.example-hit').first()).toContainText(
    'JavaScript'
  );
  for (const query of ['RuneCountInString', 'array_values', 'read_to_string']) {
    await input.fill(query);
    await expect(cards(page)).toHaveCount(0);
  }
  await open(page, '?language=go&q=RuneCountInString');
  const hit = page.locator('.example-hit').first();
  await expect(hit).toContainText('Go');
  await expect(hit).toContainText('RuneCountInString');
  await hit.click();
  await hydrated(page);
  await expect(page.locator('[data-language-card]:visible')).toHaveCount(1);
  await expect(page.locator('[data-language-card="go"]')).toBeVisible();
});

test('common route, progress and alternatives respect the pair and learning identity', async ({
  page,
}) => {
  await open(page, 'idiom/array-map/?compare=python,javascript');
  const nav = page.locator('.study-navigation');
  await expect(nav).toContainText('Python → JavaScript');
  await expect(nav.locator('[rel=next]')).toContainText('数组过滤');
  await page.getByRole('button', { name: '标记学会', exact: true }).click();
  await expect(nav).toContainText('已学会 1 项');
  await nav.locator('[rel=next]').click();
  await hydrated(page);
  await expect(nav.locator('[rel=prev]')).toContainText('数组映射');
  await expect(nav.locator('[rel=next]')).not.toContainText('列表推导式');
  const alt = page.locator(
    '[data-language-card="python"] .alternative-example'
  );
  await alt.locator('summary').click();
  await expect(alt).toContainText('list(filter');
  await expect(alt).toContainText('迭代器');
  await page.locator('.locale-switch').click();
  await hydrated(page);
  await expect(nav).toContainText('1 learned');
  await expectEnglishProse(page);
  await page.getByRole('button', { name: 'Remove JavaScript' }).click();
  await expect(nav.locator('[rel=next]')).toHaveAttribute(
    'href',
    /compare=python$/
  );
  await open(page, '?language=python&with=javascript&chapter=collections');
  await expect(page.locator('.study-progress')).toContainText('已学会 1/');
  await page.locator('.study-progress a').click();
  await hydrated(page);
  await expect(nav).toContainText('Python → JavaScript');
});

test('paired cheat sheet works offline, prints expanded code and keeps filters', async ({
  page,
}, testInfo) => {
  const width = testInfo.project.name === 'mobile' ? 375 : 1280;
  await page.setViewportSize({ width, height: 900 });
  await open(page, '?chapter=collections&language=javascript&with=python');
  await page.getByRole('button', { name: '速查表' }).click();
  const sheet = page.locator('#print-sheet');
  await expect(sheet).toContainText('numbers.map');
  await expect(sheet).toContainText('n * 2 for n in numbers');
  await expectNoHorizontalOverflow(page, width);
  await page.screenshot({ path: testInfo.outputPath('sheet.png') });
  await page.locator('#docs-query').fill('数组过滤');
  await expect(sheet.locator('tbody tr')).toHaveCount(1);
  await page.reload();
  await hydrated(page);
  await expect(sheet.locator('tbody tr')).toHaveCount(1);
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await expect(sheet.locator('details[open]')).toHaveCount(2);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await expect(sheet.locator('details[open]')).toHaveCount(0);
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: '下载离线 HTML' }).click();
  const download = await downloadPromise;
  const html = readFileSync(await download.path(), 'utf8');
  expect(html).not.toMatch(
    /<script|href=|elsewise_preferences|elsewise_learned_v1/i
  );
  expect(html).toContain('数组过滤');
  expect(html).not.toContain('数组映射');
  await page.context().setOffline(true);
  try {
    await page.setContent(html);
    await expect(page.locator('details[open] pre').first()).toBeVisible();
    await expect(page.locator('body')).toContainText('numbers.filter');
    await expectNoHorizontalOverflow(page, width);
  } finally {
    await page.context().setOffline(false);
  }
});

test('saved review hides answers between cards and never auto-marks learning', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.addInitScript(() =>
    localStorage.setItem(
      'elsewise_preferences',
      JSON.stringify({
        theme: 'dark',
        favoriteIdioms: ['array-map', 'array-filter', 'feature:generics'],
      })
    )
  );
  await open(page, 'en/favorites/?language=javascript&with=python');
  await page.getByRole('button', { name: 'Review saved' }).click();
  const card = page.locator('.review-card');
  await expect(card).toContainText('Skipped 1');
  await expect(card.locator('pre')).toHaveCount(1);
  await card.getByRole('button', { name: /Reveal answer/ }).click();
  await expect(card.locator('pre')).toHaveCount(2);
  await expect(card).toContainText('n * 2 for n in numbers');
  await expectNoHorizontalOverflow(page);
  await expectEnglishProse(page);
  await page.screenshot({ path: testInfo.outputPath('review.png') });
  await card.getByRole('button', { name: 'Next' }).click();
  await expect(card.locator('pre')).toHaveCount(1);
  await expect(card).toContainText('numbers.filter');
  expect(
    await page.evaluate(() => localStorage.getItem('elsewise_learned_v1'))
  ).toBeNull();
  await page.locator('#docs-query').fill('generics');
  await expect(
    page.getByText('No saved topics have usable examples in both languages.')
  ).toBeVisible();
});
