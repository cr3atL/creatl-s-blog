import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { recallExpress } from '../articles/recall-express';
import credits from '../articles/recall-express/photos.json';
import { lookup } from '../articles/recall-express/references';
import { published } from '../data/articles';
import { pageTitle } from '../utils/pageTitle';
import RecallExpressArticle from './RecallExpressArticle';

function post() {
  render(<MemoryRouter initialEntries={[recallExpress.path]}><RecallExpressArticle /></MemoryRouter>);
  return screen.getByRole('article');
}

test('the delivery essay preserves the author’s wording and resolves each inline preview separately', () => {
  expect(published).toContainEqual(recallExpress);
  expect(pageTitle(recallExpress.path)).toContain(recallExpress.title);
  const article = post();
  expect(article).toHaveTextContent('实际上笔者已经等待了90个小时以上了。');
  expect(article).toHaveTextContent('矿工和dj真的把主播的模型参数调掉了2b吧。');
  const links = Array.from(article.querySelectorAll<HTMLAnchorElement>('a[data-reference]'));
  expect(links).toHaveLength(90);
  expect(new Set(links.map(link => link.href)).size).toBe(links.length);
  for (const link of links) expect(lookup(link.dataset.reference!)?.text).toBeTruthy();
  const reader = within(article);
  expect(reader.getByRole('link', { name: '笔者自己' })).toHaveAttribute('href', import.meta.env.BASE_URL + '#profile-bio');
  expect(reader.getByRole('link', { name: '上篇文章' })).toHaveAttribute('href', import.meta.env.BASE_URL + 'article/mute-upstairs');
  const cavalry = reader.getByRole('link', { name: '马赛克' });
  fireEvent.click(cavalry);
  expect(cavalry).toHaveAccessibleDescription('骑兵');
  expect(cavalry.parentElement).toHaveTextContent('乘马作战的兵士。');
  expect(cavalry.parentElement?.querySelector('img')?.src).toContain('column');
  const pencil = reader.getByRole('link', { name: '2b' });
  fireEvent.click(pencil);
  expect(pencil).toHaveAccessibleDescription('2B 铅笔');
  expect(pencil.parentElement).toHaveTextContent('如果手指表面乌黑有光泽，说明石墨品质较好。');
  expect(pencil.parentElement?.querySelector('img')?.src).toContain('pencil');
  expect(cavalry).toHaveAttribute('aria-expanded', 'false');
  const ai = reader.getByRole('link', { name: 'AI' });
  fireEvent.click(ai);
  expect(ai).toHaveAccessibleDescription('人工智障');
  expect(decodeURI(ai.getAttribute('href')!)).toBe('https://zh.moegirl.org.cn/绊爱');
  expect(ai.parentElement?.querySelector('img')?.src).toContain('kizuna-ai.png');
  expect(article.querySelector('figure img[src*="kizuna-ai"]')).toBeNull();
  const meme = reader.getByRole('link', { name: '棍母' });
  fireEvent.click(meme);
  expect(meme.parentElement?.querySelector('img')?.src).toContain('gunmu.png');
});

test('terms link to the specific sources quoted in their notes', () => {
  const reader = within(post());
  for (const [name, source, excerpt] of [
    ['菜鸟', 'https://www.runoob.com/', '菜鸟教程'],
    ['含金量', 'https://www.sge.com.cn/cpfw/Au9999', '成色不低于 99.99％的金锭'],
    ['撤回', 'https://zdic.net/hans/撤回', '将所设信局一律撤回。'],
    ['三分钟', 'https://zh.moegirl.org.cn/彩色计时器', '一些奥特曼有可能不受到三分钟的时限'],
  ]) {
    const term = reader.getByRole('link', { name });
    expect(decodeURI((term as HTMLAnchorElement).href)).toBe(source);
    fireEvent.click(term);
    expect(term.parentElement).toHaveTextContent(excerpt);
    expect(term.parentElement?.querySelector('a.reading-word-note')?.getAttribute('href')).toBe(term.getAttribute('href'));
  }
});

test('redacted excerpts, photographs and supporting images are local and captioned', () => {
  const article = post();
  const images = article.querySelectorAll('figure img');
  expect(images).toHaveLength(17);
  expect(article.querySelector('figure img[src*="model.jpg"]')).toBeNull();
  expect(article.querySelectorAll('.recall-shot')).toHaveLength(13);
  for (const img of images) {
    expect(img.getAttribute('src')).toMatch(/\.(jpg|png)$/);
    expect(img.closest('figure')?.querySelector('figcaption')).not.toBeEmptyDOMElement();
  }
  const shots = Array.from(article.querySelectorAll<HTMLButtonElement>('button[data-zoom]'));
  expect(new Set(shots.map(button => button.dataset.zoom)).size).toBe(19);
  const previews = Array.from(article.querySelectorAll('a[data-reference]'), link =>
    lookup(link.getAttribute('data-reference')!)?.photo).filter(Boolean);
  const thumbnails = credits.filter(credit => credit.name.startsWith('previews/'));
  expect(thumbnails).toHaveLength(34);
  expect(new Set(previews).size).toBe(thumbnails.length);
  for (const credit of thumbnails) {
    expect(previews.some(src => src?.includes('/' + credit.name + '.'))).toBe(true);
    expect(article.querySelector(`details a[href="${credit.source}"]`)).not.toBeNull();
  }
  expect(article.textContent).not.toMatch(/\d{11,}/);
});
