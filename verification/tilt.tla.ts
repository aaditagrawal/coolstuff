// Two mounted cards on a touch device. A timer can fire between taps.
// Tilt is the non-neutral transform set by the 30 ms interval, not hover.
let selected = 0;
let tilted = [false, false];

export function tick() {
  if (selected < 0) return;
  tilted[selected] = true;
}

export function touch(card: 0 | 1) {
  if (selected === card) {
    selected = -1;
    tilted[card] = false;
  } else {
    selected = card;
  }
}

export function inactiveCardsAreFlat() {
  return (!tilted[0] || selected === 0) && (!tilted[1] || selected === 1);
}
