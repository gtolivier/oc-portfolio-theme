import { test, expect, type Page } from '@playwright/test';
import { firstCharacterBox } from './helpers/character-boxes';
import { headerLogoText } from './helpers/header-logo';

/* A plain page of the example site: neither the home page, a section list, a work entry nor the
   error page, it shows only its title and its body. */
const PLAIN_PAGE = '/fr/mentions-legales/';

/* A phone window, narrower than the desktop breakpoint, and a wide one, past it. */
const VIEWPORTS = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'wide screen', width: 1280, height: 800 },
];

test("on a phone as on a wide screen, a plain page's title and body text start at the page gutter, lined up with the header logo", async ({
  page,
}) => {
  for (const { name, width, height } of VIEWPORTS) {
    await page.setViewportSize({ width, height });
    await page.goto(PLAIN_PAGE);
    const headerLogo = headerLogoText(page);
    const main = page.getByRole('main');
    const title = main.getByRole('heading', { level: 1 });
    const paragraphs = main.getByRole('paragraph');
    await expect(headerLogo).toBeVisible();
    await expect(title).toHaveCount(1);
    await expect(paragraphs.first()).toBeVisible();

    const headerLogoStart = (await firstCharacterBox(headerLogo)).left;
    for (const [what, element] of [
      ['title', title],
      ...(await paragraphs.all()).map((paragraph, index) => [`paragraph ${index + 1}`, paragraph] as const),
    ] as const) {
      const start = (await firstCharacterBox(element)).left;
      /* Compared with a 1 px tolerance: rendered box positions may carry sub-pixel rounding. */
      expect(
        Math.abs(start - headerLogoStart),
        `on a ${name}, the ${what} starts at ${start} px, the header logo at ${headerLogoStart} px`,
      ).toBeLessThanOrEqual(1);
    }
  }
});

/* The content of every robots meta tag in the head of an HTML document, parsed in the browser without being run. */
async function robotsMetaContents(page: Page, html: string): Promise<string[]> {
  return page.evaluate((source) => {
    const document = new DOMParser().parseFromString(source, 'text/html');
    return Array.from(
      document.querySelectorAll('head meta[name="robots" i]'),
      (meta) => meta.getAttribute('content') ?? '',
    );
  }, html);
}

test('a page whose front matter leaves it out of the sitemap asks search engines not to index it (meta robots noindex), unlike other plain pages', async ({
  page,
  request,
}) => {
  /* The legal notice declares `[sitemap] disable = true` in both languages; the long page does not. */
  for (const [url, expectedNoindex] of [
    ['/fr/mentions-legales/', true],
    ['/en/legal-notice/', true],
    ['/fr/page-longue/', false],
  ] as const) {
    /* What a crawler reads: the document served at the page's own address, parsed without being run. */
    const response = await request.get(url);
    expect(response.ok(), `the response for ${url}`).toBe(true);
    const robots = await robotsMetaContents(page, await response.text());
    expect(
      robots.some((content) =>
        content
          .split(',')
          .map((directive) => directive.trim().toLowerCase())
          .includes('noindex'),
      ),
      `the robots directives of the document served at ${url}: ${JSON.stringify(robots)}`,
    ).toBe(expectedNoindex);
  }
});
