import { StrictMode } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { fetchCounterData } from '@vercount/core';
import ArticleHeader from './ArticleHeader';

const count = vi.mocked(fetchCounterData);
const stats = { page_pv: 1284, site_pv: 34567, site_uv: 2800 };

function show(path = '/article/mute-upstairs') {
  return render(<StrictMode>
    <MemoryRouter basename="/creatl-s-blog" initialEntries={['/creatl-s-blog' + path]}>
      <Link to="/article/mute-upstairs/?from=home#article-top">第一篇</Link>
      <Link to="/article/breakpoint">第二篇</Link>
      <Routes>
        <Route path="/article" element={<div>文章列表</div>} />
        <Route path="/article/:slug" element={<ArticleHeader date="2026-12-18" />} />
      </Routes>
    </MemoryRouter>
  </StrictMode>);
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  count.mockClear();
});

afterEach(() => { vi.useRealTimers(); });

test('only a new article path counts, keeping the Pages base without query strings or anchors', async () => {
  count.mockResolvedValueOnce(stats).mockResolvedValueOnce({ ...stats, page_pv: 7 });
  show('/article');
  expect(count).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('第一篇'));
  const views = await screen.findByText('1,284 次阅读');
  expect(views.previousElementSibling).toHaveAttribute('datetime', '2026-12-18');
  expect(count).toHaveBeenCalledWith({ url: location.origin + '/creatl-s-blog/article/mute-upstairs' });
  fireEvent.click(screen.getByText('第一篇'));
  fireEvent.click(screen.getByText('第二篇'));
  expect(views).not.toBeInTheDocument();
  expect(await screen.findByText('7 次阅读')).toBeVisible();
  fireEvent.click(screen.getByText('第一篇'));
  expect(await screen.findByText('1,284 次阅读')).toBeVisible();
  expect(count).toHaveBeenCalledTimes(2);
});

test('reloads reuse the count for 30 minutes without extending the window', async () => {
  const start = new Date('2026-12-18T12:00:00Z').getTime();
  vi.useFakeTimers({ toFake: ['Date'] }).setSystemTime(start);
  count.mockResolvedValueOnce(stats).mockResolvedValueOnce({ ...stats, page_pv: 1286 });
  const first = show();
  await screen.findByText('1,284 次阅读');
  first.unmount();

  vi.setSystemTime(start + 30 * 60_000 - 1);
  const reloaded = show('/article/mute-upstairs/?from=home#article-top');
  expect(await screen.findByText('1,284 次阅读')).toBeVisible();
  expect(count).toHaveBeenCalledTimes(1);
  reloaded.unmount();

  vi.setSystemTime(start + 30 * 60_000);
  show();
  expect(await screen.findByText('1,286 次阅读')).toBeVisible();
  expect(count).toHaveBeenCalledTimes(2);
});

test('fast navigation back to the same article shares the unfinished request', async () => {
  let finish!: (data: typeof stats) => void;
  count.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
  const first = show();
  await waitFor(() => expect(count).toHaveBeenCalledOnce());
  first.unmount();
  show();
  await act(async () => { finish(stats); });
  expect(await screen.findByText('1,284 次阅读')).toBeVisible();
  expect(count).toHaveBeenCalledOnce();
});

test('a failed request can retry on the next load', async () => {
  count.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(stats);
  const first = show();
  await waitFor(() => expect(count).toHaveBeenCalledOnce());
  first.unmount();
  show();
  expect(await screen.findByText('1,284 次阅读')).toBeVisible();
  expect(count).toHaveBeenCalledTimes(2);
});

test('a reload interrupted mid-request has a short grace period, not a full view window', async () => {
  const start = Date.now();
  vi.useFakeTimers({ toFake: ['Date'] }).setSystemTime(start);
  localStorage.setItem('creatl.articleViews:/creatl-s-blog/article/mute-upstairs',
    JSON.stringify({ at: start, views: null }));
  count.mockResolvedValueOnce(stats);
  const early = show();
  expect(await screen.findByText('2026.12.18')).toBeVisible();
  expect(count).not.toHaveBeenCalled();
  expect(screen.queryByText(/次阅读/)).not.toBeInTheDocument();
  early.unmount();

  vi.setSystemTime(start + 10_000);
  show();
  expect(await screen.findByText('1,284 次阅读')).toBeVisible();
  expect(count).toHaveBeenCalledOnce();
});

test('falls back to tab storage when local storage is blocked', async () => {
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => { throw new Error('disabled'); });
  count.mockResolvedValueOnce(stats);
  const first = show();
  await screen.findByText('1,284 次阅读');
  first.unmount();
  show();
  expect(await screen.findByText('1,284 次阅读')).toBeVisible();
  expect(count).toHaveBeenCalledOnce();
});

test('a late reply from the previous article cannot replace the current count', async () => {
  let finish!: (data: typeof stats) => void;
  count.mockReturnValueOnce(new Promise(resolve => { finish = resolve; })).mockResolvedValueOnce(stats);
  show();
  await waitFor(() => expect(count).toHaveBeenCalledTimes(1));
  expect(screen.queryByText(/次阅读/)).not.toBeInTheDocument();
  fireEvent.click(screen.getByText('第二篇'));
  await screen.findByText('1,284 次阅读');
  await act(async () => { finish({ ...stats, page_pv: 42 }); });
  expect(screen.getByText('1,284 次阅读')).toBeVisible();
});

test.each([null, { ...stats, page_pv: 0 }, { ...stats, page_pv: NaN }])(
  'keeps the date without a placeholder when there is no valid count (%j)', async data => {
    count.mockResolvedValueOnce(data);
    show();
    await waitFor(() => expect(count).toHaveBeenCalledOnce());
    expect(screen.getByText('2026.12.18')).toBeVisible();
    expect(screen.queryByText(/次阅读/)).not.toBeInTheDocument();
  },
);
