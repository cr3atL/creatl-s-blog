import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { muteUpstairs } from '../articles/mute-upstairs';
import { lookup } from '../articles/mute-upstairs/references';
import { published } from '../data/articles';
import { pageTitle } from '../utils/pageTitle';
import MuteUpstairsArticle from './MuteUpstairsArticle';

vi.mock('../components/ResponsiveLayout', () => ({ default: ({ children }: { children: React.ReactNode }) => children }));

function showPost() {
  return render(<MemoryRouter initialEntries={[muteUpstairs.path]}><MuteUpstairsArticle /></MemoryRouter>);
}

test('the upstairs post includes all photographs, local notes and the author’s own final link', () => {
  expect(published).toContainEqual(muteUpstairs);
  expect(pageTitle(muteUpstairs.path)).toContain(muteUpstairs.title);
  showPost();
  const article = screen.getByRole('article');
  const post = within(article);
  expect(post.getByRole('heading', { level: 1 })).toHaveTextContent(muteUpstairs.title);
  expect(article.textContent).toContain('最后我把耳机摘了，，');
  expect(post.getAllByRole('img')).toHaveLength(5);
  for (const img of post.getAllByRole('img')) {
    expect(img.getAttribute('src')).toMatch(/\.jpg$/);
    expect(img.closest('figure')?.querySelector('figcaption')).not.toBeEmptyDOMElement();
  }
  const notes = Array.from(article.querySelectorAll<HTMLAnchorElement>('a[data-reference]'));
  for (const link of notes) expect(lookup(link.dataset.reference!)?.title).toBeTruthy();
  const wiki = notes.filter(link => link.pathname.endsWith('/wiki/'));
  expect(wiki.length).toBeGreaterThan(50);
  expect(new Set(wiki.map(a => a.hash)).size).toEqual(wiki.length);
  expect(wiki.every(a => new URL(a.href).searchParams.get('from') === muteUpstairs.id)).toBe(true);
  const author = post.getByRole('link', { name: '我' });
  expect(author.getAttribute('href')).toMatch(/\/#profile-bio$/);
  expect(author.closest('p')).toHaveTextContent('我也是个傻逼。');
  expect(post.getByRole('link', { name: '笔者自己' })).toHaveAttribute('href', author.getAttribute('href'));
  fireEvent.click(author);
  expect(post.getByText(/桔子酱是一名旅游专业的学生/)).toBeInTheDocument();
  fireEvent.click(author);

  const locate = post.getByRole('link', { name: '自动索敌' });
  fireEvent.click(locate);
  expect(locate).toHaveAccessibleDescription('回声定位');
  fireEvent.click(post.getByRole('link', { name: '第五下' }));
  expect(post.getByRole('link', { name: '休止符' })).toBeInTheDocument();
  expect(locate).toHaveAttribute('aria-expanded', 'false');
  const scratch = post.getByRole('link', { name: '打碟' });
  expect(scratch).toHaveAttribute('data-reference', 'p1564441');
  fireEvent.click(scratch);
  expect(scratch).toHaveAccessibleDescription('beatmania IIDX');
});

test('the gag links have distinct targets, locally served pictures and photo credits', () => {
  showPost();
  const article = screen.getByRole('article');
  const notes = Array.from(article.querySelectorAll<HTMLAnchorElement>('a[data-reference]'));
  const pictures = notes.filter(link => lookup(link.dataset.reference!)?.photo);
  expect(pictures.length).toBeGreaterThanOrEqual(34);
  expect(article.querySelectorAll('details a[href^="https://commons.wikimedia.org/"]').length)
    .toBeGreaterThanOrEqual(33);
  for (const [word, title] of [
    ['音游', '音乐游戏'], ['打碟', 'beatmania IIDX'], ['关了', 'Windows 任务管理器'],
    ['bug', '海森堡 bug'], ['复现', '薛定谔的猫'], ['0.67 秒', '67（Six Seven）'], ['中国元', '元朝'],
  ]) {
    const link = notes.find(a => a.textContent === word)!;
    const note = lookup(link.dataset.reference!);
    expect(note?.title).toBe(title);
    expect(note?.photo).toMatch(/\.jpg$/);
    fireEvent.click(link);
    expect(link.parentElement?.querySelector('img')).toHaveAttribute('src', note?.photo);
  }
});

test('only a user action plays a recording, switching clips and leaving the page stop playback', () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) {
    this.dispatchEvent(new Event('pause'));
  });
  const { unmount } = showPost();
  const audio = Array.from(document.querySelectorAll('audio'));
  expect(new Set(audio.map(item => item.src)).size).toBe(4);
  expect(audio.every(item => item.src.endsWith('.mp3') && item.preload === 'none')).toBe(true);
  expect(audio[2].src).toBe(audio[4].src);
  expect(play).not.toHaveBeenCalled();
  const clips = screen.getAllByRole('button', { name: /现场录音/ });
  expect(clips).toHaveLength(5);
  fireEvent.click(clips[0]);
  fireEvent.click(clips[2]);
  expect(clips[0]).toHaveAttribute('aria-pressed', 'false');
  expect(clips[2]).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(clips[2]);
  expect(clips[2]).toHaveAttribute('aria-pressed', 'false');
  fireEvent.click(clips[4]);
  expect(play).toHaveBeenCalledTimes(3);
  unmount();
  expect(pause).toHaveBeenCalledTimes(3);
});
