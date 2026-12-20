import { StrictMode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import PageContent from './PageContent';
import { playArticleMotion } from './articleMotion';
import { chooseTitleMotion, viewportBounds } from './articleTitle';

const viewport = { left: 0, top: 0, right: 390, bottom: 520 };
const title = { left: 21, top: 184, right: 358, bottom: 215 };

test('only nearby, entirely visible titles share a transition, in both directions', () => {
  const near = { left: 21, right: 353, top: 295, bottom: 351 };
  const far = { left: 21, right: 245, top: 445, bottom: 465 };
  expect(chooseTitleMotion(title, near, viewport)).toBe('shared');
  expect(chooseTitleMotion(near, title, viewport)).toBe('shared');
  expect(chooseTitleMotion(far, title, viewport)).toBe('short');
  expect(chooseTitleMotion(title, far, viewport)).toBe('short');
});

test.each([
  undefined, { ...title, top: -98, bottom: -67 }, { ...title, top: 727, bottom: 747 },
  { ...title, bottom: 521 }, { ...title, top: -1 }, { ...title, left: -1 },
  { ...title, right: 391 }, { ...title, right: title.left },
])('a missing or clipped endpoint only fades (%j)', endpoint => {
  expect(chooseTitleMotion(title, endpoint, viewport)).toBe('fade');
  expect(chooseTitleMotion(endpoint, title, viewport)).toBe('fade');
});

test('accounts for an offset visual viewport under zoom', () => {
  expect(chooseTitleMotion(title, title, { ...viewport, left: 30, top: 10 })).toBe('fade');
});

test('titles under the sticky navigation or its fade do not travel on entry or return', () => {
  const root = document.documentElement;
  const previous = root.style.scrollPaddingTop;
  root.style.scrollPaddingTop = '116px';
  vi.stubGlobal('visualViewport', { offsetTop: 0, offsetLeft: 0, width: 390, height: 520 });
  try {
    const partlyCovered = { ...title, top: 105, bottom: 136 };
    const visible = viewportBounds();
    expect(chooseTitleMotion(partlyCovered, title, visible)).toBe('fade');
    expect(chooseTitleMotion(title, partlyCovered, visible)).toBe('fade');
    expect(chooseTitleMotion({ ...partlyCovered, top: 116 }, title, visible)).toBe('shared');
  } finally {
    root.style.scrollPaddingTop = previous;
    vi.unstubAllGlobals();
  }
});

test('a queued scrollbar resize preserves the transition, but a new viewport cancels it', () => {
  const view = Object.assign(new EventTarget(), { offsetLeft: 0, offsetTop: 0, width: 985, height: 780 });
  vi.stubGlobal('visualViewport', view);
  const site = document.createElement('div');
  const main = document.createElement('main');
  const previous = document.createElement('div');
  site.append(main);
  const cancel = vi.fn();
  main.animate = previous.animate = () => ({ finished: new Promise(() => {}), cancel } as unknown as Animation);
  const stop = playArticleMotion(main, { path: '/article/story', returning: false, previous });
  try {
    view.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new Event('resize'));
    expect(site.contains(previous)).toBe(true);
    expect(cancel).not.toHaveBeenCalled();
    view.width = 720;
    view.dispatchEvent(new Event('resize'));
    expect(site.contains(previous)).toBe(false);
    expect(cancel).toHaveBeenCalledTimes(2);
  } finally {
    stop?.();
    vi.unstubAllGlobals();
  }
});

function Navigation() {
  const navigate = useNavigate();
  return <>
    <button onClick={() => navigate(-1)}>后退</button>
    <button onClick={() => navigate(1)}>前进</button>
    <PageContent className="blog-main">
      <Routes>
        <Route path="/archive" element={<div className="blog-archive">
          <details><summary>更新</summary>旧记录</details>
          <Link to="/article/story"><span data-post-path="/article/story">文章标题</span></Link>
        </div>} />
        <Route path="/article/story" element={<article className="article-reader">
          <Link to="/archive">归档</Link><h1>文章标题</h1>
        </article>} />
      </Routes>
    </PageContent>
  </>;
}

test('restore each entry and expanded archive rows on Back, Forward and the reader return link', async () => {
  let scroll = 416;
  vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scroll);
  vi.spyOn(window, 'scrollTo').mockImplementation((x, y) => { scroll = y ?? 0; });
  render(<StrictMode><MemoryRouter initialEntries={['/archive']}><Navigation /></MemoryRouter></StrictMode>);
  fireEvent.click(screen.getByText('更新'));
  fireEvent.click(screen.getByRole('link', { name: '文章标题' }));
  await screen.findByRole('heading');
  expect(scroll).toBe(0);
  scroll = 1480;
  fireEvent.click(screen.getByText('后退'));
  expect((await screen.findByText('更新')).parentElement).toHaveAttribute('open');
  expect(scroll).toBe(416);
  fireEvent.click(screen.getByText('前进'));
  await screen.findByRole('heading');
  expect(scroll).toBe(1480);
  fireEvent.click(screen.getByRole('link', { name: '归档' }));
  expect((await screen.findByText('更新')).parentElement).toHaveAttribute('open');
  expect(scroll).toBe(416);
});
