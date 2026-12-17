import { published } from '../data/articles';
import { getGameByPath } from '../features/song-catalog/config/games';

const pageNames = new Map([
  ['/about', '关于'],
  ['/article', '文章'],
  ['/archive', '归档'],
  ['/tools', '工具'],
  ['/games', '游戏'],
  ['/songs', '音游曲库'],
  ['/randomssiba', '随机兔子图片'],
]);

const folders = new Map([['tools', '工具'], ['games', '游戏'], ['catalog', '音游曲库']]);

function pageName(pathname: string, search: string) {
  const path = pathname.replace(/\/+$/, '') || '/';
  const route = path.toLowerCase();
  if (route === '/' || route === '/home') {
    const folder = new URLSearchParams(search).get('folder');
    return folders.get(folder ?? '') ?? '主页';
  }
  const game = getGameByPath(route);
  if (game) return game.label;
  return pageNames.get(route) ?? published.find(post => post.path === path)?.title ?? '404';
}

export function pageTitle(pathname: string, search = '') {
  return `[${pageName(pathname, search)}]creatL'sblog`;
}
