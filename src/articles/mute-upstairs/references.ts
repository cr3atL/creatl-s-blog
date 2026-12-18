import { breakpoint } from '../breakpoint';
import type { ReferenceEntry } from '../../components/ArticleReader';
import wedding from '../breakpoint/episode-48.webp';
import { lookupReference, referenceId } from '../breakpoint/references';
import { markdown, muteUpstairs } from './index';

const blog = 'https://cr3atl.github.io/creatl-s-blog/';
const destinations = new Map([
  [blog + '#profile-bio', {
    title: '桔子ちゃん',
    text: '桔子酱是一名旅游专业的学生，不过他更喜欢的貌似是计算机科学。因为专业不对口，他正借助 AI 自学编程，目前还只能算个 AI coder。'
  }],
  [blog + 'article/breakpoint', { title: breakpoint.title, text: breakpoint.summary }],
  [blog + 'archive', { title: '归档', text: 'creatL’s blog' }],
  ['https://cr3atl.github.io/engine-start-random/', { title: '再来一脚', text: 'creatL 的小游戏' }],
  ['https://cr3atl.github.io/trash-vs-garbage/', { title: '垃圾 vs 垃圾', text: 'creatL 的小游戏' }],
  ['https://map.baidu.com/', { title: '百度地图', text: 'map.baidu.com' }],
]);

export function referenceFor(href: string) {
  if (destinations.has(href)) return href;
  if (href.startsWith('https://commons.wikimedia.org/')) return;
  return referenceId(href);
}

export function localHref(href: string) {
  if (!href.startsWith(blog)) return href;
  const path = href.slice(blog.length).replace('wiki/#', 'wiki/?from=' + muteUpstairs.id + '#');
  return import.meta.env.BASE_URL + path;
}

export function lookup(id: string): ReferenceEntry | undefined {
  if (destinations.has(id)) return destinations.get(id);
  const entry = lookupReference(id);
  if (id === 'episode-48' && entry) return { ...entry, photo: wedding };
  return entry;
}

export const photoCredits = new Set(
  [...markdown.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(([, href]) => {
    const url = new URL(href);
    return url.hash ? url.hash.slice(1) : url.hostname;
  }),
);
