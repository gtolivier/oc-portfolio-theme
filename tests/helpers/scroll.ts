/* The window's scroll, once the page has stopped moving: the page may scroll smoothly to an
   in-page target. */

import { expect, type Page } from '@playwright/test';

/* The position the window settles at: the same at two reads in a row, 100 ms apart. The first
   read never counts as settled on its own, so that two reads within one animation frame of a
   smooth scroll do not pass for a stop. */
export async function settledScrollPosition(page: Page): Promise<number> {
  let position = Number.NaN;
  await expect
    .poll(
      async () => {
        const previous = position;
        position = await page.evaluate(() => window.scrollY);
        return position === previous;
      },
      { message: 'the window has stopped scrolling', intervals: [100] },
    )
    .toBe(true);
  return position;
}
