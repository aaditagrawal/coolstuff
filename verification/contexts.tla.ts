// Seven visible owners are fixed. Two mounted shaders compete for the last
// slot. With only one candidate to evict or admit, recency cannot break ties.
let near = [false, false];
let screen = [false, false];
let active = [false, false];

function request(i: number) {
  if (active[i]) return;
  const other = 1 - i;
  if (active[other]) {
    if (!screen[i] || screen[other]) return;
    active[other] = false;
  }
  active[i] = true;
}

function release(i: number) {
  if (!active[i]) return;
  active[i] = false;
  if (near[1 - i]) active[1 - i] = true;
}

// The two observers deliver independently, including in the opposite order.
export function proximity(i: 0 | 1, value: boolean) {
  near[i] = value;
  if (value) request(i);
  else release(i);
}

export function visibility(i: 0 | 1, value: boolean) {
  screen[i] = value;
  const other = 1 - i;
  if (value && near[i]) request(i);
  else if (!value && active[i] && screen[other] && near[other]) release(i);
}

export function respectsBudget() {
  return !(active[0] && active[1]) && (!active[0] || near[0]) && (!active[1] || near[1]);
}

export function visibleWaiterHasVisibleOwner() {
  return (
    (!near[0] || !screen[0] || active[0] || (active[1] && screen[1])) &&
    (!near[1] || !screen[1] || active[1] || (active[0] && screen[0]))
  );
}
