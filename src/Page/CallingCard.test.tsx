import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Home from './Home';
import BlogLayout from '../components/BlogLayout';
import ThemeProvider from '../theme/ThemeProvider';
import Archive from './Archive';
import BreakpointArticle from './BreakpointArticle';
import Tools from './Tools';
import Games from './Games';
import SongCatalogHome from '../features/song-catalog/components/SongCatalogHome';
import SongCatalogPage from '../features/song-catalog/components/SongCatalogPage';
import games from '../features/song-catalog/config/games';
import { published } from '../data/articles';
import socialLinks from '../data/socialLinks';

function show(path = '/') {
  return render(<MemoryRouter initialEntries={[path]}><ThemeProvider><BlogLayout><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/tools" element={<Tools />} />
    <Route path="/games" element={<Games />} />
    <Route path="/songs" element={<SongCatalogHome />} />
    {games.map(game => <Route key={game.id} path={game.path} element={<SongCatalogPage game={game} />} />)}
    <Route path="/archive" element={<Archive />} />
    <Route path="/article/breakpoint" element={<BreakpointArticle />} />
  </Routes></BlogLayout></ThemeProvider></MemoryRouter>);
}

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test('December gifts cycle through greetings and stay open when switching appearance', () => {
  vi.useFakeTimers({ toFake: ['Date'] }).setSystemTime(new Date(2026, 11, 1));
  show();
  const gift = screen.getByRole('button', { name: '拆开圣诞礼物' });
  expect(gift).toHaveAttribute('aria-expanded', 'false');
  fireEvent.click(gift);
  const note = screen.getByRole('status');
  expect(gift).toHaveAttribute('aria-controls', note.id);
  expect(note).toHaveTextContent('圣诞快乐！(≧▽≦)ノ');
  expect(gift).toHaveAccessibleDescription('圣诞快乐！(≧▽≦)ノ');
  fireEvent.click(screen.getByRole('button', { name: '切换至深色' }));
  expect(note).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: '收起圣诞礼物' }));
  expect(note).not.toBeVisible();
  expect(gift).not.toHaveAccessibleDescription();
  fireEvent.click(gift);
  expect(note).toHaveTextContent('平安喜乐 ( ´ ▽ ｀ )');
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(gift).toHaveAttribute('aria-expanded', 'false');
  fireEvent.click(gift);
  expect(note).toBeVisible();
  fireEvent.click(screen.getByRole('main'));
  expect(note).not.toBeVisible();
});

test('the regular profile returns in January', () => {
  vi.useFakeTimers({ toFake: ['Date'] }).setSystemTime(new Date(2027, 0, 1));
  const { container } = show();
  expect(screen.queryByRole('button', { name: '拆开圣诞礼物' })).not.toBeInTheDocument();
  const images = container.querySelectorAll('.character-sticker__figure image');
  expect(images).toHaveLength(1);
  expect(images[0].getAttribute('href')).toContain('creatl-sticker.webp');
  expect(container.querySelector('.blog-brand .orange-mark g')).not.toBeInTheDocument();
});

test('the first visit follows the system and an explicit appearance persists on reload', () => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({
    matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn(),
  })));
  const home = show();
  fireEvent.click(screen.getByRole('button', { name: '切换至浅色' }));
  home.unmount();
  show('/archive');
  expect(screen.getByRole('button', { name: '切换至深色' })).toBeInTheDocument();
});

test('home presents the identity first, then only the latest two published articles', () => {
  show();
  expect(screen.getByRole('heading', { name: /桔子ちゃん/ })).toBeInTheDocument();
  expect(screen.queryByText('最近更新')).not.toBeInTheDocument();
  expect(screen.getByRole('main').lastElementChild).toBe(screen.getByRole('region', { name: '最近文章' }));
  const list = within(screen.getByRole('list'));
  expect(list.getAllByRole('link').map(link => link.getAttribute('href'))).toEqual(published.slice(0, 2).map(post => post.path));
  expect(screen.getByRole('link', { name: '查看全部' })).toHaveAttribute('href', '/article');
  for (const profile of socialLinks.slice(0, 3)) {
    const link = screen.getByRole('link', { name: new RegExp(profile.label, 'i') });
    expect(link).toHaveAttribute('href', profile.url);
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  }
});

test('appearance survives navigation, games and tools share one section and the catalog is reachable', () => {
  show();
  fireEvent.click(screen.getByRole('button', {name: '切换至深色'}));
  fireEvent.click(screen.getByRole('link', {name: '小游戏'}));
  expect(screen.getByRole('button', {name: '切换至浅色'})).toBeInTheDocument();
  expect(screen.getByRole('link', {name: '作品'})).toHaveAttribute('aria-current', 'page');
  fireEvent.click(screen.getByRole('link', {name: '工具'}));
  expect(screen.getByRole('link', {name: /音游曲库/})).toHaveAttribute('href', '/songs');
  fireEvent.click(screen.getByRole('link', {name: '主页'}));
  expect(screen.getByRole('link', {name: '小工具'})).toHaveAttribute('href', '/tools');
});

test('catalog and game pages share the blog navigation, appearance and original game URLs', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ songs: [] }) })));
  show('/tools');
  fireEvent.click(screen.getByRole('button', { name: '切换至深色' }));
  fireEvent.click(screen.getByRole('link', { name: /音游曲库/ }));
  for (const game of games) {
    const name = `打开 ${game.label} 曲库`;
    const link = screen.getByRole('link', { name });
    expect(link).toHaveAttribute('href', game.path);
    fireEvent.click(link);
    expect(screen.getByRole('heading', { name: game.label })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '作品' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: '切换至浅色' })).toBeInTheDocument();
    expect(screen.getByRole('main').closest('.blog-site--wide')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '返回曲库' }));
    expect(screen.getByRole('link', { name })).toHaveFocus();
  }
  await screen.findAllByText('0', { selector: '.song-catalog-home__count b' });
});

test('archive combines updates and published articles, preserving return destination', () => {
  show('/archive');
  expect(screen.getByText('个人主页改版').closest('details')).not.toBeNull();
  fireEvent.click(screen.getByRole('link', {name: /楼上的电钻/}));
  const note = within(screen.getByRole('article'));
  expect(note.getByRole('heading', { level: 1 })).toHaveTextContent('楼上的电钻');
  fireEvent.click(note.getByRole('link', {name: '归档'}));
  expect(screen.getByRole('heading', {name: '归档'})).toBeInTheDocument();
});
