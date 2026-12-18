import { StrictMode } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, test, vi } from 'vitest';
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

beforeEach(() => { count.mockClear(); });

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
  expect(count).toHaveBeenCalledTimes(2);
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
