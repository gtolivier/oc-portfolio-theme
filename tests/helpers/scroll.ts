/* The window's scroll, once the page has stopped moving: the page may scroll smoothly to an
   in-page target. */

import { expect, type Page } from '@playwright/test';

/* The position the window settles at: the same at three reads in a row, 100 ms apart. A single
   read never counts as settled, so that two reads within one animation frame of a smooth scroll
   do not pass for a stop; and the window has to stay still for 200 ms, so that one frame drawn
   slowly in the middle of a busy browser's smooth scroll does not either. */
export async function settledScrollPosition(page: Page): Promise<number> {
  const positions: number[] = [];
  await expect
    .poll(
      async () => {
        positions.push(await page.evaluate(() => window.scrollY));
        const lastThree = positions.slice(-3);
        return lastThree.length === 3 && lastThree.every((position) => position === lastThree[0]);
      },
      { message: 'the window has stopped scrolling', intervals: [100] },
    )
    .toBe(true);
  return positions[positions.length - 1];
}
