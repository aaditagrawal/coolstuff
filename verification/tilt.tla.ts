// Two mounted cards on a touch device. A timer can fire between taps.
// Tilt is the non-neutral transform set by the 30 ms interval, not hover.
let selected = 0;
let tilted = [false, false];

export function tick() {
  if (selected < 0) return;
  tilted[selected] = true;
}

export function touch(card: 0 | 1) {
  // Changing selection cleans up the previous card's tilt interval.
  if (selected >= 0) tilted[selected] = false;
  selected = selected === card ? -1 : card;
}

export function inactiveCardsAreFlat() {
  return (!tilted[0] || selected === 0) && (!tilted[1] || selected === 1);
}
