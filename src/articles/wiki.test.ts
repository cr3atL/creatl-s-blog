import source from '../../wiki/entries.html?raw';
import { wikiEntries } from './wiki';

test('every wiki hash has a unique entry, sources and a bundled image when illustrated', () => {
  const entries = wikiEntries();
  expect(entries.size).toBe(source.match(/<article\b/g)?.length);
  for (const [id, entry] of entries) {
    expect(entry.querySelector('h1')?.textContent, id).toBeTruthy();
    expect(entry.querySelector('footer a[href]'), id).not.toBeNull();
    for (const image of entry.querySelectorAll('img')) {
      expect(image.alt, id).toBeTruthy();
      expect(image.getAttribute('src'), id).toMatch(/^(?:\/|data:image\/)/);
    }
  }
});
