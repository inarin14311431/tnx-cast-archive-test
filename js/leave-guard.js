const CONFIRMED_WINDOW_MS = 1000;
let confirmedUntil = 0;

// The link confirm stays because iOS Safari never shows a beforeunload prompt. Once the user accepts it,
// every beforeunload handler skips its own prompt for that navigation. The time limit restores the guard
// when the click ends up not leaving the page.
export function markLeaveConfirmed() {
  confirmedUntil = Date.now() + CONFIRMED_WINDOW_MS;
}

export function isLeaveConfirmed() {
  return Date.now() < confirmedUntil;
}
