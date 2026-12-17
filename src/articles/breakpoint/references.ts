import wiki from '../../../wiki/index.html?raw';
import type { ReferenceEntry } from '../../components/ArticleReader';

let references: Map<string, ReferenceEntry> | undefined;

// Use only the text from the local wiki. Its scripts, images and markup stay inert.
export function lookupReference(id: string) {
  if (!references) {
    const template = document.createElement('template');
    template.innerHTML = wiki;
    references = new Map();
    for (const entry of template.content.querySelectorAll('article[id]')) {
      const title = entry.querySelector('h1')?.textContent?.trim();
      const text = entry.querySelector('p')?.textContent?.trim() || entry.querySelector('img')?.alt;
      if (title && text) references.set(entry.id, { title, text });
    }
  }
  return references.get(id);
}
