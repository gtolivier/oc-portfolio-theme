import { test, expect } from '@playwright/test';
import { buildSite, removeDirectory, serveSite, SITE_WITH_THE_SITEMAP_OFF_SITE_WIDE } from './helpers/built-site';
import { firstCharacterBox } from './helpers/character-boxes';
import { headerLogoText } from './helpers/header-logo';
import { EVERY_SCRIPT_URL, holdRequests } from './helpers/held-requests';
import { robotsMetaContents } from './helpers/robots-meta';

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

test("a page whose front matter leaves it out of the sitemap is absent from its language's sitemap, while the language's other pages are listed", async ({
  page,
  request,
}) => {
  /* Hugo writes one sitemap per language. The legal notice declares `[sitemap] disable = true` in
     both languages; the home page, the work list and the long page (French only) do not. */
  for (const { sitemap, absent, listed } of [
    {
      sitemap: '/fr/sitemap.xml',
      absent: '/fr/mentions-legales/',
      listed: ['/fr/', '/fr/realisations/', '/fr/page-longue/'],
    },
    { sitemap: '/en/sitemap.xml', absent: '/en/legal-notice/', listed: ['/en/', '/en/work/'] },
  ]) {
    const response = await request.get(sitemap);
    expect(response.ok(), `the response for ${sitemap}`).toBe(true);
    const xml = await response.text();
    /* The addresses are compared by their path: the example site's baseURL host may differ from
       the origin the tests are served from. */
    const paths = await page.evaluate(
      (source) =>
        Array.from(new DOMParser().parseFromString(source, 'application/xml').getElementsByTagName('loc')).map(
          (loc) => new URL((loc.textContent ?? '').trim()).pathname,
        ),
      xml,
    );
    for (const path of listed) {
      expect(paths, `the paths listed by ${sitemap}`).toContain(path);
    }
    expect(paths, `the paths listed by ${sitemap}`).not.toContain(absent);
  }
});

test.describe('site whose configuration turns the sitemap off for every page', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITH_THE_SITEMAP_OFF_SITE_WIDE);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('a site whose configuration turns its sitemap off for every page still lets search engines index its pages: no meta robots noindex on its home page, its work list or a plain page', async ({
    page,
    context,
  }) => {
    const site = SITE_WITH_THE_SITEMAP_OFF_SITE_WIDE;
    const urls = ['/fr/', '/fr/realisations/', '/fr/page-longue/'];
    await serveSite(context, site, siteDirectory);
    await page.goto(`${site.origin}/fr/`);
    /* What a crawler reads: each document served at its page's own address, fetched, then parsed
       without being run. */
    const documents = await page.evaluate(
      (addresses) =>
        Promise.all(
          ['/fr/sitemap.xml', ...addresses].map(async (address) => {
            const response = await fetch(address);
            return { address, ok: response.ok, text: await response.text() };
          }),
        ),
      urls,
    );
    for (const { address, ok } of documents) {
      expect(ok, `the response for ${address}`).toBe(true);
    }
    const [sitemap, ...pages] = documents.map(({ text }) => text);
    /* The fixture really turns the sitemap off for these pages: the French sitemap lists none of them. */
    const listed = await page.evaluate(
      (source) =>
        Array.from(new DOMParser().parseFromString(source, 'application/xml').getElementsByTagName('loc')).map(
          (loc) => new URL((loc.textContent ?? '').trim()).pathname,
        ),
      sitemap ?? '',
    );
    for (const url of urls) {
      expect(listed, 'the paths listed by /fr/sitemap.xml').not.toContain(url);
    }
    for (const [index, url] of urls.entries()) {
      const robots = await robotsMetaContents(page, pages[index] ?? '');
      expect(
        robots.some((content) =>
          content
            .split(',')
            .map((directive) => directive.trim().toLowerCase())
            .includes('noindex'),
        ),
        `the robots directives of the document served at ${url}: ${JSON.stringify(robots)}`,
      ).toBe(false);
    }
  });
});

test('pages with neither hero, client band nor key figures — a plain page, the work list and the error page — show their content while every script they ask for is held back, as on a very slow connection: no script holds their first paint', async ({
  page,
}) => {
  /* The legal notice (a plain page), the work list and an unknown address, answered by the error
     page. The first two show their content's title as their main heading; the error page's heading
     is the theme's own wording, so only its presence is checked. */
  const pages = [
    { address: PLAIN_PAGE, title: 'Mentions légales' },
    { address: '/fr/realisations/', title: 'Réalisations' },
    { address: '/fr/page-qui-n-existe-pas/', title: undefined },
  ];
  for (const { address, title } of pages) {
    /* Every script request is held, the theme's bundle and any other: nothing on these pages waits
       for a script, so their content shows before any of them arrives. */
    const scripts = await holdRequests(page, EVERY_SCRIPT_URL);
    try {
      await page.goto(address, { waitUntil: 'commit' });
      await scripts.requested;
      const heading = page.getByRole('main').getByRole('heading', { level: 1 });
      await expect(heading, `main heading of ${address} shown while the scripts are held`).toBeVisible();
      if (title !== undefined) {
        await expect(heading, `main heading of ${address} while the scripts are held`).toHaveText(title);
      }
    } finally {
      await scripts.end();
    }
  }
});
