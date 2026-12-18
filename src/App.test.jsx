import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';
import { breakpoint } from './articles/breakpoint';

vi.hoisted(() => {
  // Vitest serves tests from / while the deployed app lives in a subdirectory.
  vi.stubEnv('BASE_URL', '/creatl-s-blog/');
});

vi.mock('./Page/Home', () => ({ default: () => <div>home-page</div> }));
vi.mock('./Page/About', () => ({ default: () => <div>about-page</div> }));
vi.mock('./Page/Article', () => ({ default: () => <div>article-page</div> }));
vi.mock('./Page/Archive', () => ({ default: () => <div>archive-page</div> }));
vi.mock('./Page/Tools', () => ({ default: () => <div>tools-page</div> }));
vi.mock('./Page/Games', () => ({ default: () => <div>games-page</div> }));
vi.mock('./Page/Randomssiba', () => ({ default: () => <div>random-image-page</div> }));
vi.mock('./Page/NotFound', () => ({ default: () => <div>not-found-page</div> }));

vi.mock('./Page/BreakpointArticle', () => ({ default: () => <div>post-page</div> }));
vi.mock('./features/song-catalog/components/SongCatalogHome', () => ({ default: () => <div>catalog-home</div> }));
vi.mock('./features/song-catalog/components/SongCatalogPage', () => ({ default: () => <div>catalog-page</div> }));

const routeCases = [
  [breakpoint.path, 'post-page', breakpoint.title],
  ['/article/unknown', 'not-found-page', '404'],
  ['/songs/maimai?search=foo', 'catalog-page', 'MAIMAI DX'],
  ['/songs/chunithm/', 'catalog-page', 'CHUNITHM'],
  ['/songs/sdvx', 'catalog-page', 'SOUND VOLTEX EG'],
  ['/songs', 'catalog-home', '音游曲库'],
  ['/', 'home-page', '主页'],
  ['/home', 'home-page', '主页'],
  ['/about', 'about-page', '关于'],
  ['/article', 'article-page', '文章'],
  ['/archive', 'archive-page', '归档'],
  ['/tools', 'tools-page', '工具'],
  ['/games', 'games-page', '游戏'],
  ['/randomssiba', 'random-image-page', '随机兔子图片'],
  ['/race-signon', 'not-found-page', '404'],
  ['/missing-route', 'not-found-page', '404'],
];

describe('application routes', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  test.each(routeCases)('renders %s with its browser title', async (path, expectedPage, name) => {
    window.history.pushState({}, '', `/creatl-s-blog${path}`);

    render(<App />);

    expect(await screen.findByText(expectedPage)).toBeInTheDocument();
    expect(document.title).toBe(`[${name}]creatL'sblog`);
  });

  test.each([
    ['tools', 'tools-page', 'tools'],
    ['games', 'games-page', 'games'],
    ['catalog', 'catalog-home', 'songs'],
  ])('redirects the old %s folder while keeping query and hash', async (folder, page, path) => {
    window.history.pushState({}, '', '/creatl-s-blog/home?folder=' + folder + '&search=A%26B#bookmark');
    render(<App />);
    expect(await screen.findByText(page)).toBeInTheDocument();
    expect(location.pathname + location.search + location.hash).toBe('/creatl-s-blog/' + path + '?search=A%26B#bookmark');
    expect(screen.getByRole('link', { name: '作品' })).toHaveAttribute('aria-current', 'page');
  });

  test('keeps one navigation, basename and appearance across route changes with old theme parameters', async () => {
    window.history.pushState({}, '', '/creatl-s-blog/?ui=legacy');
    render(<App />);
    const nav = screen.getByRole('navigation', { name: '主导航' });
    const works = screen.getByRole('link', { name: '作品' });
    expect(works).toHaveAttribute('href', '/creatl-s-blog/tools');
    fireEvent.click(screen.getByRole('button', { name: '切换至深色' }));
    fireEvent.click(works);
    expect(await screen.findByText('tools-page')).toBeInTheDocument();
    expect(document.title).toBe("[工具]creatL'sblog");
    expect(screen.getByRole('navigation')).toBe(nav);
    expect(document.documentElement.dataset.mode).toBe('dark');
    expect(screen.getByRole('button', { name: '切换至浅色' })).toBeInTheDocument();
  });

  test('wiki entries keep their source, title, fragment and return destination', async () => {
    window.history.pushState({}, '', '/creatl-s-blog/wiki/?from=mute-upstairs#p365905');
    render(<App />);
    await waitFor(() => expect(screen.getByRole('heading')).toHaveTextContent('侏罗纪公园'));
    expect(document.title).toBe("[侏罗纪公园]creatL'sblog");
    expect(screen.getByRole('link', { name: '文章' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /返回随笔/ })).toHaveAttribute('href', '/creatl-s-blog/article/mute-upstairs');
    expect(screen.getByRole('link', { name: '维基百科原文' })).toHaveAttribute('href', expect.stringContaining('oldid=95506225'));
    fireEvent.click(screen.getByRole('link', { name: '跳到正文' }));
    expect(location.hash).toBe('#p365905');
    expect(screen.getByRole('main')).toHaveFocus();
  });
});
