import markdown from './index.md?raw';

export const recallExpress = {
  id: 'recall-express',
  path: '/article/recall-express',
  title: markdown.split('\n', 1)[0].replace(/^# /, '').trim(),
  date: '2026-12-19',
  summary: '我光问发货了能不能通知我，忘记问能不能光通知我了。',
};

export { markdown };
