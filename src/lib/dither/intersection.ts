export function isInView(entries: readonly { isIntersecting: boolean }[]): boolean {
  // Each observer watches one target and may deliver several crossings together.
  return entries[entries.length - 1]?.isIntersecting ?? false;
}
