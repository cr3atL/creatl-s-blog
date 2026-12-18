export type Mode = 'light' | 'dark';
export const preferenceKey = 'creatl.blog.appearance';
export const systemDark = '(prefers-color-scheme: dark)';

export function readPreference(): Mode | null {
  try {
    const saved = localStorage.getItem(preferenceKey);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch { /* Private browsing may block storage. */ }
  return null;
}
