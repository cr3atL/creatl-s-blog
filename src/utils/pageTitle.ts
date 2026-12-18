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

function pageName(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/';
  const route = path.toLowerCase();
  if (route === '/' || route === '/home') return '主页';
  if (route === '/wiki' || route === '/wiki/index.html') return '随笔参考资料';
  const game = getGameByPath(route);
  if (game) return game.label;
  return pageNames.get(route) ?? published.find(post => post.path === path)?.title ?? '404';
}

export function pageTitle(pathname: string) {
  return `[${pageName(pathname)}]creatL'sblog`;
}
