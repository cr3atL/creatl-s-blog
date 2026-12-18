import { wikiEntries } from '../wiki';
import type { ReferenceEntry } from '../../components/ArticleReader';
import { breakpoint } from './index';
import { previewPhotos } from './previewPhotos';

let references: Map<string, ReferenceEntry> | undefined;
const credits = new Map<string, { source: string; subject: string; byline: string; license?: string; terms?: string }>();

export function illustrationCredit(id: string) {
  if (!references) lookupReference(id);
  return credits.get(id);
}

// The destination is the punchline. Keep previews local, including for external links.
const sites = new Map([
  ['www.12306.cn', '铁路12306'],
  ['www.lego.com', '乐高'],
  ['www.python.org', 'Python'],
  ['www.alipay.com', '支付宝'],
  ['http.cat', 'HTTP 猫 · 200 OK'],
  ['www.deepseek.com', 'DeepSeek'],
  ['www.10086.cn', '中国移动 10086'],
  ['www.intel.cn', '英特尔'],
  ['docs.python.org', 'Python 3 文档'],
  ['www.rolls-royce.com', '罗尔斯·罗伊斯'],
  ['jimeng.jianying.com', '即梦 AI'],
  ['www.baidu.com', '百度'],
  ['www.dingtalk.com', '钉钉'],
  ['weixin.qq.com', '微信'],
  ['www.jianying.com', '剪映'],
  ['www.bilibili.com', '哔哩哔哩'],
  ['www.sogou.com', '搜狗'],
  ['creativecommons.org', '知识共享许可'],
]);

export function referenceId(href: string) {
  const wikiId = href.match(/^https:\/\/cr3atl\.github\.io\/creatl-s-blog\/wiki\/#([\w-]+)$/i)?.[1];
  if (wikiId) return wikiId;
  if (/^https?:\/\//i.test(href)) {
    try { return 'site:' + new URL(href).hostname; } catch { return; }
  }
}

// Use only the text from the local wiki. Its scripts, images and markup stay inert.
export function lookupReference(id: string) {
  if (id === 'self') return { title: '本文', text: breakpoint.title };
  if (id.startsWith('site:')) {
    const host = id.slice(5);
    return { title: sites.get(host) ?? host, text: host, photo: previewPhotos.get(host) };
  }
  if (!references) {
    references = new Map();
    for (const entry of wikiEntries().values()) {
      const title = entry.querySelector('h1')?.textContent?.trim();
      const text = entry.querySelector('p')?.textContent?.trim() || entry.querySelector('img')?.alt;
      const photo = entry.querySelector('img.term-photo')?.getAttribute('src') ?? previewPhotos.get(entry.id);
      const source = entry.querySelector<HTMLAnchorElement>('.term-credit a');
      if (photo && source) {
        const license = source.nextElementSibling as HTMLAnchorElement | null;
        credits.set(entry.id, {
          source: source.href, subject: source.textContent || title || '',
          byline: source.nextSibling?.textContent ?? '', license: license?.href, terms: license?.textContent ?? '',
        });
      }
      if (title && text) references.set(entry.id, { title, text, photo });
    }
  }
  return references.get(id);
}
