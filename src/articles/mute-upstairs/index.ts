import markdown from './index.md?raw';

export const muteUpstairs = {
  id: 'mute-upstairs',
  path: '/article/mute-upstairs',
  title: markdown.split('\n', 1)[0].replace(/^# /, '').trim(),
  date: '2026-12-18',
  summary: '我们工作室在一楼。我抱着显示器从工作室这头走到那头，这一路上面全是他家。',
};

export { markdown };
