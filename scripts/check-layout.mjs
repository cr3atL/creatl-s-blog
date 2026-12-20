import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';

// Walk public links as well as bookmarked, unlisted and error routes.
const seeds = [
  '', 'home', 'article', 'archive', 'about', 'games', 'tools', 'randomssiba',
  'songs', 'songs/maimai', 'songs/chunithm', 'songs/sdvx',
  'wiki/', 'wiki/#p1396233', 'wiki/?from=mute-upstairs#p524762', 'wiki/index.html#upstairs',
  '?folder=tools', 'home?folder=games', '?folder=catalog', '?ui=legacy',
  'missing-route', 'article/unknown', '404.html',
];
const backgrounds = { light: 'rgb(255, 254, 251)', dark: 'rgb(25, 26, 28)' };
const server = await preview({ preview: { host: '127.0.0.1', port: 0, strictPort: true } });
const base = server.resolvedUrls.local[0];
const basePath = new URL(base).pathname;

async function openPage(browser, width) {
  const page = await browser.newPage({
    viewport: { width, height: 844 }, locale: 'zh-CN', colorScheme: 'light',
    isMobile: width < 640, hasTouch: width < 640, reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(8000);
  // Keep CI deterministic and never register page views.
  await page.route('**/*', route => {
    const url = route.request().url();
    if (url.startsWith(base)) return route.continue();
    if (url.endsWith('/data.json')) return route.fulfill({ json: { songs: [{
      songId: 'test', title: '曲库布局测试', artist: 'creatl', category: 'TEST', version: 'TEST',
      sheets: [{ difficulty: 'MASTER', level: '13', levelValue: 13 }],
    }] } });
    return route.abort();
  });
  return page;
}

async function checkFrame(page, mode, reference) {
  const frame = await page.evaluate(() => {
    const find = selector => document.querySelector(selector);
    const bounds = node => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return [x, y, width, height].map(Math.round);
    };
    const header = find('.blog-header');
    const main = find('main');
    const site = find('.blog-site');
    const toggle = find('.blog-mode');
    const outside = [...document.querySelectorAll('.blog-header a, .blog-mode, main h1, main button, main input, main img')]
      .filter(node => {
        const rect = node.getBoundingClientRect();
        return rect.width && (rect.left < -1 || rect.right > innerWidth + 1);
      }).map(node => node.className || node.tagName);
    return {
      mode: site.dataset.mode, button: toggle.getAttribute('aria-label'),
      colors: [document.documentElement, document.body, site].map(node => getComputedStyle(node).backgroundColor),
      header: bounds(header), toggle: bounds(toggle),
      navigation: [...header.querySelectorAll('nav a')].map(link => link.innerText),
      counts: ['.blog-site', '.blog-header', '.blog-mode', 'main.blog-main'].map(s => document.querySelectorAll(s).length),
      width: document.documentElement.scrollWidth, viewport: innerWidth, outside,
      main: bounds(main), active: header.querySelector('[aria-current="page"]')?.innerText,
    };
  });
  assert.equal(frame.mode, mode);
  assert.equal(frame.button, mode === 'light' ? '切换至深色' : '切换至浅色');
  assert.deepEqual(frame.colors, Array(3).fill(backgrounds[mode]));
  assert.deepEqual(frame.counts, [1, 1, 1, 1]);
  assert.deepEqual(frame.navigation, ['主页', '文章', '归档', '作品', '关于']);
  assert.deepEqual(frame.outside, [], 'Controls or content outside viewport');
  assert.equal(frame.width, frame.viewport);
  assert.ok(Math.abs(frame.main[0] * 2 + frame.main[2] - frame.viewport) <= 2, 'Main column is off center');
  assert.ok(frame.toggle[2] >= 44 && frame.toggle[3] >= 44);
  if (reference) {
    assert.deepEqual(frame.header, reference.header);
    assert.deepEqual(frame.toggle, reference.toggle);
  }
  return frame;
}

async function checkStickyHeader(page) {
  const result = await page.evaluate(() => {
    const header = document.querySelector('.blog-header');
    const link = header.querySelector('nav a');
    const target = document.querySelector('.article-reader figure');
    target.scrollIntoView({ block: 'start' });
    const gap = target.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
    window.scrollTo(0, document.documentElement.scrollHeight);
    const rect = link.getBoundingClientRect();
    return {
      gap, scroll: window.scrollY, top: header.getBoundingClientRect().top,
      reachable: link.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)),
    };
  });
  assert.ok(result.scroll > 0);
  assert.equal(result.top, 0, 'Navigation left the viewport while scrolling');
  assert.ok(result.reachable, 'Navigation is covered by the page');
  assert.ok(result.gap > 0, 'Scroll target is behind the header');
}

async function checkPages(page) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const paths = new Set(seeds);
  let reference;
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') await page.locator('.blog-mode').click();
    for (const path of paths) {
      await page.goto(base + path, { waitUntil: 'domcontentloaded' });
      await page.locator('main h1').first().waitFor();
      const current = new URL(page.url());
      const route = current.pathname.slice(basePath.length);
      const folder = new URL(base + path).searchParams.get('folder');
      if (folder) assert.equal(route, folder === 'catalog' ? 'songs' : folder);
      if (route.startsWith('songs/')) await page.locator('.song-catalog-page__body').waitFor();
      if (route === 'randomssiba') await page.locator('.random-image-controls button:last-child:enabled').waitFor();
      if (route.startsWith('wiki/') && current.hash) {
        await page.locator('article' + current.hash + ' footer a').first().waitFor();
        const target = current.searchParams.has('from') ? 'mute-upstairs' : 'breakpoint';
        assert.equal(await page.locator('.back').evaluate(a => a.href), base + 'article/' + target);
        if (current.hash !== '#p1396233') await page.waitForFunction(() => document.querySelector('article img')?.naturalWidth);
      }
      assert.equal(await page.locator('.route-error').count(), 0);
      assert.equal(await page.locator('.not-found-page').count(), ['missing-route', 'article/unknown', '404.html'].includes(path) ? 1 : 0);
      const frame = await checkFrame(page, mode, reference);
      reference ??= frame;
      if (route === 'article/mute-upstairs') await checkStickyHeader(page);
      if (/^(tools|games|songs|randomssiba)/.test(route)) assert.equal(frame.active, '作品');
      if (route.startsWith('wiki/')) assert.equal(frame.active, '文章');
      if (mode === 'light') {
        const links = await page.locator('a[href]').evaluateAll(anchors => anchors.map(a => a.href));
        for (const href of links) {
          if (href.startsWith(base)) paths.add(new URL(href).pathname.slice(basePath.length));
        }
      }
      assert.deepEqual(errors, []);
    }
  }
  console.log(page.viewportSize().width + 'px · ' + paths.size + ' URLs · light + dark');
}

// A slow or failed dynamic import must not bring back a blank light page or hide navigation.
async function checkLoading(page) {
  await page.goto(base);
  await page.locator('.blog-mode').click();
  const entry = await page.locator('script[type=module][src]').first().evaluate(script => script.src);
  const hold = async pattern => {
    let resume;
    const pending = new Promise(resolve => { resume = resolve; });
    await page.route(pattern, route => pending.then(action => action(route)), { times: 1 });
    return resume;
  };
  const boot = await hold(entry);
  const tools = await hold('**/assets/Tools-*.js');
  await page.goto(base + 'tools', { waitUntil: 'commit' });
  await page.waitForSelector('html[data-mode=dark]', { state: 'attached' });
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor), backgrounds.dark);
  assert.equal(await page.locator('.blog-site').count(), 0);
  boot(route => route.continue());
  await page.locator('.route-loading').waitFor();
  const loading = await checkFrame(page, 'dark');
  tools(route => route.abort());
  await page.locator('.route-error').waitFor();
  await checkFrame(page, 'dark', loading);
  await page.locator('.blog-brand').click();
  await page.locator('.calling-card').waitFor();
  await checkFrame(page, 'dark', loading);
}

let browser;
let page;
try {
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
  for (const width of [1366, 768, 390, 320]) {
    page = await openPage(browser, width);
    await checkPages(page);
    await page.close();
  }
  page = await openPage(browser, 390);
  await checkLoading(page);
  console.log('First paint, loading, failure and recovery passed');
} catch (error) {
  if (page && !page.isClosed()) {
    console.error(page.url(), page.viewportSize());
    await page.screenshot({ path: 'test-results/layout.png' }).catch(() => {});
  }
  throw error;
} finally {
  await browser?.close();
  await server.close();
}
