export function isInView(entries: readonly { isIntersecting: boolean }[]): boolean {
  return entries[0]?.isIntersecting ?? false;
}
