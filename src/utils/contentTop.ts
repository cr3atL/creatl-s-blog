// Use the same clear space as the browser uses for anchor navigation.
export function contentTop() {
  return parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
}
