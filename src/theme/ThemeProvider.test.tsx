import { act, fireEvent, render, screen } from '@testing-library/react';
import ThemeProvider, { useAppearance } from './ThemeProvider';
import { preferenceKey } from './appearance';

function Toggle() {
  const { mode, toggleMode } = useAppearance();
  return <button type="button" onClick={toggleMode}>{mode}</button>;
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('matchMedia', () => media);
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete document.documentElement.dataset.mode;
});

const media = Object.assign(new EventTarget(), { matches: false });

function changeSystem(matches: boolean) {
  act(() => { media.dispatchEvent(Object.assign(new Event('change'), { matches })); });
}

test('follows system changes until an explicit choice and syncs other tabs', () => {
  localStorage.setItem(preferenceKey, 'invalid');
  render(<ThemeProvider><Toggle /></ThemeProvider>);
  expect(document.documentElement.dataset.mode).toBe('light');
  changeSystem(true);
  fireEvent.click(screen.getByRole('button', { name: 'dark' }));
  expect(localStorage.getItem(preferenceKey)).toBe('light');
  changeSystem(false);
  changeSystem(true);
  expect(document.documentElement.dataset.mode).toBe('light');
  localStorage.removeItem(preferenceKey);
  fireEvent(window, new StorageEvent('storage', { key: preferenceKey }));
  expect(document.documentElement.dataset.mode).toBe('dark');
});

test('a blocked localStorage still allows switching appearance', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
  render(<ThemeProvider><Toggle /></ThemeProvider>);
  fireEvent.click(screen.getByRole('button', { name: 'light' }));
  expect(document.documentElement.dataset.mode).toBe('dark');
});
