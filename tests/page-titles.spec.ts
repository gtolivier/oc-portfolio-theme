import { test, expect, type Page } from '@playwright/test';

/* A project page of the example site, whose title the other pages' titles are compared with. */
const PROJECT_PAGE = '/fr/realisations/montre-grande-complication/';

/* Pages that open with the same hero as a project page: the work list (a section list page) and
   the error page. */
const OTHER_PAGES = ['/fr/realisations/', '/fr/404.html'];

/* The computed font size, in CSS pixels, of the page's title: the level-1 heading of its main
   content. */
async function titleFontSize(page: Page, url: string): Promise<number> {
  await page.goto(url);
  const title = page.getByRole('main').getByRole('heading', { level: 1 });
  await expect(title, `title of ${url}`).toHaveCount(1);
  return title.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
}

test('on a phone as on a desktop, the title of the work list and that of the error page have the same font size as the title of a project page', async ({
  page,
}) => {
  const projectSize = await titleFontSize(page, PROJECT_PAGE);
  for (const url of OTHER_PAGES) {
    const size = await titleFontSize(page, url);
    /* Within about a pixel: the same size, whatever the screen width, not an exact value. */
    expect(
      Math.abs(size - projectSize),
      `font size of the title of ${url} (${size}px) against a project page's (${projectSize}px)`,
    ).toBeLessThanOrEqual(1);
  }
});

test("on a phone as on a desktop, the home page's main heading, the author name, has the same font size as the title of a project page", async ({
  page,
}) => {
  const projectSize = await titleFontSize(page, PROJECT_PAGE);
  /* The heading's own size is the author name's: the professional title nested in it has its own,
     smaller size. */
  const homeSize = await titleFontSize(page, '/fr/');
  /* Within about a pixel: the same size, whatever the screen width, not an exact value. */
  expect(
    Math.abs(homeSize - projectSize),
    `font size of the home page's main heading (${homeSize}px) against a project page's title (${projectSize}px)`,
  ).toBeLessThanOrEqual(1);
});
