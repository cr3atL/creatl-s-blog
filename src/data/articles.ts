import { breakpoint } from '../articles/breakpoint';
import { muteUpstairs } from '../articles/mute-upstairs';
import { recallExpress } from '../articles/recall-express';

type ArticleEntry = {
  id: string;
  title: string;
  summary: string;
  date: string;
  path?: string;
  content?: string[];
};

export const articles: ArticleEntry[] = [recallExpress, muteUpstairs, breakpoint];

export const published = articles
  .filter((entry): entry is ArticleEntry & { path: string } => Boolean(entry.path))
  .sort((a, b) => b.date.localeCompare(a.date));
