import html from '../../wiki/entries.html?raw';

const photos = import.meta.glob<string>(['./*/previews/p[0-9]*.jpg', './breakpoint/*.webp'], {
  eager: true, import: 'default',
});

let entries: Map<string, HTMLElement>;

// Parse the bundled HTML once. Inert template images only load when a reader opens that entry.
export function wikiEntries() {
  if (entries) return entries;
  const template = document.createElement('template');
  template.innerHTML = html;
  entries = new Map();
  for (const entry of template.content.querySelectorAll<HTMLElement>('article[id]')) {
    const image = entry.querySelector('img');
    const path = image?.getAttribute('src')?.replace('../src/articles/', './');
    if (image && path && photos[path]) image.setAttribute('src', photos[path]);
    entries.set(entry.id, entry);
  }
  return entries;
}
