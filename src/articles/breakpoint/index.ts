import markdown from './index.md?raw';

export const breakpoint = {
  id: 'breakpoint',
  path: '/article/breakpoint',
  title: markdown.split('\n', 1)[0].replace(/^# /, '').trim(),
  date: '2026-12-17',
  summary: '很显然三分钟是笔者的性能参数。但是他是怎么知道我想起来了的？',
};

export { markdown };
