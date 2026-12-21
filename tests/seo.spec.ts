import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test, expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import {
  type BuiltSite,
  buildSite,
  EXAMPLE_SITE,
  EXAMPLE_SITE_UNDER_PORTFOLIO,
  removeDirectory,
  serveSite,
  SITE_UNDER_PORTFOLIO_WITH_A_SHARING_IMAGE_FROM_THE_ROOT,
  SITE_WITH_A_HERO_TEXT_ON_A_WORK_ENTRY,
  SITE_WITH_A_HERO_WITHOUT_TITLE,
  SITE_WITH_A_SHARING_IMAGE,
  SITE_WITH_DESCRIPTIONS,
  SITE_WITH_PROJECTS_IN_A_SUBSECTION,
  SITE_WITHOUT_HERO,
  SITE_WITHOUT_PROFILES,
} from './helpers/built-site';
import {
  hreflangLinks,
  jsonLdNodes,
  jsonLdNodesOfType,
  linkHrefs,
  namedMetaContents,
  propertyMetaContents,
  sortedByHreflang,
} from './helpers/head-meta';

/* What a crawler reads: the document served at an address of the example site, fetched as text,
   which the tests then parse without running it. */
async function fetchedDocument(request: APIRequestContext, url: string): Promise<string> {
  const response = await request.get(url);
  expect(response.ok(), `the response for ${url}`).toBe(true);
  return response.text();
}

/* The same, for a test site that serveSite serves through the browser context's routes, which
   `request` does not go through: the page navigates to the address instead. */
async function navigatedDocument(page: Page, url: string): Promise<string> {
  const response = await page.goto(url);
  expect(response?.ok(), `the response for ${url}`).toBe(true);
  return (await response?.text()) ?? '';
}

/* Builds a test site, serves it to the browser context and runs the steps on it, then removes the
   built site, however the steps end. */
async function onServedTestSite(context: BrowserContext, site: BuiltSite, steps: () => Promise<void>): Promise<void> {
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    await steps();
  } finally {
    removeDirectory(siteDirectory);
  }
}

/* A line of a robots.txt as a crawler reads it (RFC 9309): its field name, case-insensitive, in lower
   case, and its value, without the comment that '#' starts. */
interface RobotsTxtRecord {
  field: string;
  value: string;
}

function robotsTxtRecords(text: string): RobotsTxtRecord[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/#.*/, '').trim())
    .filter((line) => line.includes(':'))
    .map((line) => {
      const colon = line.indexOf(':');
      return { field: line.slice(0, colon).trim().toLowerCase(), value: line.slice(colon + 1).trim() };
    });
}

/* A group of a robots.txt: a run of user-agent lines followed by its rules, of which only the Disallow
   ones are kept. */
interface RobotsTxtGroup {
  userAgents: string[];
  disallows: string[];
}

/* The groups of a robots.txt, in order; Sitemap lines belong to no group. */
function robotsTxtGroups(records: RobotsTxtRecord[]): RobotsTxtGroup[] {
  const groups: RobotsTxtGroup[] = [];
  let previousField = '';
  for (const { field, value } of records) {
    if (field === 'user-agent') {
      if (previousField !== 'user-agent') groups.push({ userAgents: [], disallows: [] });
      groups.at(-1)?.userAgents.push(value);
    } else if (field === 'disallow') {
      groups.at(-1)?.disallows.push(value);
    }
    if (field === 'user-agent' || field === 'allow' || field === 'disallow') previousField = field;
  }
  return groups;
}

test("a home page's tab title is the site's title followed by its own hero title, in each language", async ({
  page,
}) => {
  /* The example site's title is 'Exemple' (exampleSite/hugo.toml); each home page's hero title is in
     its own language (exampleSite/content/_index.fr.md, _index.en.md). The other pages put their own
     title first instead (tests/not-found.spec.ts). */
  for (const { url, heroTitle } of [
    { url: '/fr/', heroTitle: 'Horloger indépendant' },
    { url: '/en/', heroTitle: 'Independent clockmaker' },
  ]) {
    await page.goto(url);
    await expect(page, `tab title on ${url}`).toHaveTitle(`Exemple | ${heroTitle}`);
  }
});

test("a home page without a hero title, with no hero or a hero without title, keeps the site's title alone as its tab title", async ({
  page,
  context,
}) => {
  /* tests/fixtures/without-hero replaces the French home page with one without a hero;
     tests/fixtures/untitled-hero, with one whose hero has no title. Both keep the example site's
     title, 'Exemple' (exampleSite/hugo.toml): with no hero title to follow it, it stands alone, without
     a trailing separator. */
  for (const site of [SITE_WITHOUT_HERO, SITE_WITH_A_HERO_WITHOUT_TITLE]) {
    await onServedTestSite(context, site, async () => {
      const url = `${site.origin}/fr/`;
      await page.goto(url);
      await expect(page, `tab title on ${url}`).toHaveTitle('Exemple');
    });
  }
});

test("a page other than the home page whose hero parameter is a text, not a table, still builds and keeps its own title followed by the site's title as its tab title", async ({
  page,
  context,
}) => {
  /* tests/fixtures/hero-as-text-on-a-work-entry gives the French page of the work entry
     regulateur-noyer, titled 'Régulateur de parquet en noyer', hero = 'Featured': only the home page
     reads the hero. The example site's title is 'Exemple' (exampleSite/hugo.toml). */
  const site = SITE_WITH_A_HERO_TEXT_ON_A_WORK_ENTRY;
  await onServedTestSite(context, site, async () => {
    const url = `${site.origin}/fr/realisations/regulateur-noyer/`;
    await page.goto(url);
    await expect(page, `tab title on ${url}`).toHaveTitle('Régulateur de parquet en noyer | Exemple');
  });
});

test('a page that has a description carries it in its meta description', async ({ page, request }) => {
  /* regulateur-noyer, a work entry of the example site, declares a front matter `description` in
     both languages. */
  for (const { url, description } of [
    {
      url: '/fr/realisations/regulateur-noyer/',
      description: 'Régulateur à balancier compensé, logé dans une caisse en noyer massif sculptée à la main.',
    },
    {
      url: '/en/work/regulateur-noyer/',
      description: 'A regulator with a compensated pendulum, housed in a hand-carved solid walnut case.',
    },
  ]) {
    const descriptions = await namedMetaContents(page, await fetchedDocument(request, url), 'description');
    expect(descriptions, `the meta descriptions of the document served at ${url}`).toEqual([description]);
  }
});

test("a page without a description carries its language's site description in its meta description", async ({
  page,
  context,
}) => {
  /* The home pages declare no description in their front matter; the site declares one per language
     (tests/fixtures/site-descriptions/hugo.toml). */
  const site = SITE_WITH_DESCRIPTIONS;
  await onServedTestSite(context, site, async () => {
    for (const { url, description } of [
      {
        url: `${site.origin}/fr/`,
        description:
          'Atelier fictif d’horlogerie : restauration de pendules et de régulateurs, montres à complications.',
      },
      {
        url: `${site.origin}/en/`,
        description: 'A fictional clockmaking workshop: clocks and regulators restored, complicated watches made.',
      },
    ]) {
      const descriptions = await namedMetaContents(page, await navigatedDocument(page, url), 'description');
      expect(descriptions, `the meta descriptions of the document served at ${url}`).toEqual([description]);
    }
  });
});

test('a page without a description, on a site without one, has no meta description at all', async ({
  page,
  request,
}) => {
  /* Neither the example site (exampleSite/hugo.toml) nor its home pages declare a description. */
  for (const url of ['/fr/', '/en/']) {
    const descriptions = await namedMetaContents(page, await fetchedDocument(request, url), 'description');
    expect(descriptions, `the meta descriptions of the document served at ${url}`).toEqual([]);
  }
});

test('an indexable page carries its own absolute address as its canonical link, at the root and under /portfolio/', async ({
  page,
  request,
}) => {
  /* The example site is served twice: at the root of its origin, and under /portfolio/, like a
     deployment in a subdirectory (playwright.config.ts). A home page, a list and a work entry, in
     both languages, are indexable pages. */
  const paths = [
    'fr/',
    'en/',
    'fr/realisations/',
    'en/work/',
    'fr/realisations/regulateur-noyer/',
    'en/work/regulateur-noyer/',
  ];
  for (const siteRoot of [`${EXAMPLE_SITE}/`, EXAMPLE_SITE_UNDER_PORTFOLIO]) {
    for (const pagePath of paths) {
      const url = new URL(pagePath, siteRoot).href;
      const canonicals = await linkHrefs(page, await fetchedDocument(request, url), 'canonical');
      expect(canonicals, `the canonical links of the document served at ${url}`).toEqual([url]);
    }
  }
});

test('neither the error page nor a page in noindex carries a canonical link', async ({ page, request }) => {
  /* The error pages, and the example site's legal notice, whose front matter leaves it out of the
     sitemap, in both languages: none of them is meant to be indexed. */
  for (const url of ['/fr/404.html', '/en/404.html', '/fr/mentions-legales/', '/en/legal-notice/']) {
    const canonicals = await linkHrefs(page, await fetchedDocument(request, url), 'canonical');
    expect(canonicals, `the canonical links of the document served at ${url}`).toEqual([]);
  }
});

test("robots.txt lets every robot crawl everything and gives the sitemap index's absolute address, which serves the index, at the root and under /portfolio/", async ({
  page,
  request,
}) => {
  /* The example site enables its robots.txt (enableRobotsTXT = true, exampleSite/hugo.toml), a setting
     of the site, not of the theme: Hugo then writes it at the site root, next to the sitemap index,
     which points to each language's sitemap. The file is read as a crawler reads it (RFC 9309), line by
     line, without pinning its text (robotsTxtRecords, robotsTxtGroups). */
  for (const siteRoot of [`${EXAMPLE_SITE}/`, EXAMPLE_SITE_UNDER_PORTFOLIO]) {
    const url = new URL('robots.txt', siteRoot).href;
    const records = robotsTxtRecords(await fetchedDocument(request, url));

    const groups = robotsTxtGroups(records);
    const everyRobot = groups.filter(({ userAgents }) => userAgents.includes('*'));
    expect(everyRobot, `the 'User-agent: *' groups of ${url}`).toHaveLength(1);
    /* An empty Disallow value blocks nothing. */
    expect(
      everyRobot[0]?.disallows.filter((value) => value !== ''),
      `the Disallow rules that block something in the 'User-agent: *' group of ${url}`,
    ).toEqual([]);

    const sitemapIndex = new URL('sitemap.xml', siteRoot).href;
    const sitemaps = records.filter(({ field }) => field === 'sitemap').map(({ value }) => value);
    expect(sitemaps, `the Sitemap lines of ${url}`).toEqual([sitemapIndex]);

    /* What a crawler fetches next: the address serves the sitemap index, listing each language's sitemap. */
    const index = await page.evaluate(
      (source) => {
        const document = new DOMParser().parseFromString(source, 'application/xml');
        return {
          root: document.documentElement.localName,
          locations: Array.from(document.getElementsByTagName('loc'), (loc) => (loc.textContent ?? '').trim()).sort(),
        };
      },
      await fetchedDocument(request, sitemapIndex),
    );
    expect(index, `the document served at ${sitemapIndex}`).toEqual({
      root: 'sitemapindex',
      locations: [new URL('en/sitemap.xml', siteRoot).href, new URL('fr/sitemap.xml', siteRoot).href],
    });
  }
});

test("a translated page links every language's version, itself included, by its locale and absolute address", async ({
  page,
  request,
}) => {
  /* regulateur-noyer, a work entry of the example site, exists in both languages, at addresses that
     differ beyond their language prefix. Its alternate links carry each language's locale
     (exampleSite/hugo.toml), the same codes Hugo's sitemap uses. */
  const french = `${EXAMPLE_SITE}/fr/realisations/regulateur-noyer/`;
  const english = `${EXAMPLE_SITE}/en/work/regulateur-noyer/`;
  const expected = [
    { hreflang: 'en-US', href: english },
    { hreflang: 'fr-FR', href: french },
  ];
  for (const url of [french, english]) {
    const sorted = sortedByHreflang(await hreflangLinks(page, await fetchedDocument(request, url)));
    expect(sorted, `the hreflang alternate links of the document served at ${url}`).toEqual(expected);
  }
});

test("each language's sitemap lists, for a translated page, every language's version, itself included, by the locale and absolute address its head gives", async ({
  page,
  request,
}) => {
  /* regulateur-noyer, a work entry of the example site, exists in both languages, at addresses that
     differ beyond their language prefix. Each language's sitemap lists the entry at its own address,
     with one alternate per language, under the same locale codes as the pages' head
     (exampleSite/hugo.toml). The XML is read as a search engine reads it, by its namespaces, without
     pinning its text. */
  const french = `${EXAMPLE_SITE}/fr/realisations/regulateur-noyer/`;
  const english = `${EXAMPLE_SITE}/en/work/regulateur-noyer/`;
  const expected = [
    { hreflang: 'en-US', href: english },
    { hreflang: 'fr-FR', href: french },
  ];
  for (const { sitemap, address } of [
    { sitemap: `${EXAMPLE_SITE}/fr/sitemap.xml`, address: french },
    { sitemap: `${EXAMPLE_SITE}/en/sitemap.xml`, address: english },
  ]) {
    const entries = await page.evaluate(
      ({ source, pageAddress }) => {
        const sitemapNamespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';
        const xhtmlNamespace = 'http://www.w3.org/1999/xhtml';
        const document = new DOMParser().parseFromString(source, 'application/xml');
        return Array.from(document.getElementsByTagNameNS(sitemapNamespace, 'url'))
          .filter((url) =>
            Array.from(url.getElementsByTagNameNS(sitemapNamespace, 'loc')).some(
              (loc) => (loc.textContent ?? '').trim() === pageAddress,
            ),
          )
          .map((url) =>
            Array.from(url.getElementsByTagNameNS(xhtmlNamespace, 'link'))
              .filter((link) => (link.getAttribute('rel') ?? '').toLowerCase().split(/\s+/).includes('alternate'))
              .map((link) => ({
                hreflang: link.getAttribute('hreflang') ?? '',
                href: link.getAttribute('href') ?? '',
              })),
          );
      },
      { source: await fetchedDocument(request, sitemap), pageAddress: address },
    );
    expect(entries, `the entries of ${sitemap} at ${address}`).toHaveLength(1);
    const sorted = sortedByHreflang(entries[0] ?? []);
    expect(sorted, `the hreflang alternates of ${address} in ${sitemap}`).toEqual(expected);
  }
});

test('the home pages, and no other page, add an x-default link to the site root, at the root and under /portfolio/', async ({
  page,
  request,
}) => {
  /* The site root is a redirect page, which the production server answers by Accept-Language: it is
     the version for a visitor whose language has none. The home pages alone point to it; the work
     list, translated too, links its two languages only. */
  for (const siteRoot of [`${EXAMPLE_SITE}/`, EXAMPLE_SITE_UNDER_PORTFOLIO]) {
    const french = new URL('fr/', siteRoot).href;
    const english = new URL('en/', siteRoot).href;
    const frenchList = new URL('fr/realisations/', siteRoot).href;
    const englishList = new URL('en/work/', siteRoot).href;
    for (const { urls, expected } of [
      {
        urls: [french, english],
        expected: [
          { hreflang: 'en-US', href: english },
          { hreflang: 'fr-FR', href: french },
          { hreflang: 'x-default', href: siteRoot },
        ],
      },
      {
        urls: [frenchList, englishList],
        expected: [
          { hreflang: 'en-US', href: englishList },
          { hreflang: 'fr-FR', href: frenchList },
        ],
      },
    ]) {
      for (const url of urls) {
        const sorted = sortedByHreflang(await hreflangLinks(page, await fetchedDocument(request, url)));
        expect(sorted, `the hreflang alternate links of the document served at ${url}`).toEqual(expected);
      }
    }
  }
});

test('neither the error page nor a page in noindex carries an hreflang link', async ({ page, request }) => {
  /* The error pages, and the example site's legal notice, translated in both languages, whose front
     matter leaves it out of the sitemap: none of them is meant to be indexed, so none points search
     engines to another language's version. */
  for (const url of ['/fr/404.html', '/en/404.html', '/fr/mentions-legales/', '/en/legal-notice/']) {
    const links = await hreflangLinks(page, await fetchedDocument(request, url));
    expect(links, `the hreflang alternate links of the document served at ${url}`).toEqual([]);
  }
});

test('a page with no translation carries no hreflang link, as in the sitemap', async ({ page, request }) => {
  /* The example site's long page exists in French only (exampleSite/content/page-longue.fr.md): like
     Hugo's sitemap, which lists alternates only for translated pages, its head has none to give. */
  const url = '/fr/page-longue/';
  const links = await hreflangLinks(page, await fetchedDocument(request, url));
  expect(links, `the hreflang alternate links of the document served at ${url}`).toEqual([]);
});

test('a page carries its own title, description, absolute address, type and site name in its Open Graph tags', async ({
  page,
  request,
}) => {
  /* regulateur-noyer, a work entry of the example site, declares a front matter title and description
     in both languages; the example site's title is 'Exemple' (exampleSite/hugo.toml). A link preview
     shows the site name apart, so the page's title comes without it. */
  for (const { url, title } of [
    { url: `${EXAMPLE_SITE}/fr/realisations/regulateur-noyer/`, title: 'Régulateur de parquet en noyer' },
    { url: `${EXAMPLE_SITE}/en/work/regulateur-noyer/`, title: 'Walnut floor regulator' },
  ]) {
    const html = await fetchedDocument(request, url);
    const descriptions = await namedMetaContents(page, html, 'description');
    expect(descriptions, `the meta descriptions of the document served at ${url}`).toHaveLength(1);
    const openGraph = {
      title: await propertyMetaContents(page, html, 'og:title'),
      description: await propertyMetaContents(page, html, 'og:description'),
      url: await propertyMetaContents(page, html, 'og:url'),
      type: await propertyMetaContents(page, html, 'og:type'),
      siteName: await propertyMetaContents(page, html, 'og:site_name'),
    };
    expect(openGraph, `the Open Graph tags of the document served at ${url}`).toEqual({
      title: [title],
      description: descriptions,
      url: [url],
      type: ['website'],
      siteName: ['Exemple'],
    });
  }
});

test("a home page's og:title is its tab title, the site's title followed by its hero title if it has one, not its front matter title", async ({
  page,
  context,
}) => {
  /* The example site's title is 'Exemple' (exampleSite/hugo.toml); its home pages are titled 'Accueil'
     and 'Home' in their front matter, which a link preview would show alone, and each has a hero title
     in its own language (exampleSite/content/_index.fr.md, _index.en.md). tests/fixtures/without-hero
     replaces the French home page with one without a hero; tests/fixtures/untitled-hero, with one whose
     hero has no title: the site's title then stands alone, as in their tab title. */
  for (const { site, path: homePath, title } of [
    { site: undefined, path: '/fr/', title: 'Exemple | Horloger indépendant' },
    { site: undefined, path: '/en/', title: 'Exemple | Independent clockmaker' },
    { site: SITE_WITHOUT_HERO, path: '/fr/', title: 'Exemple' },
    { site: SITE_WITH_A_HERO_WITHOUT_TITLE, path: '/fr/', title: 'Exemple' },
  ]) {
    const expectOgTitle = async (origin: string): Promise<void> => {
      const url = `${origin}${homePath}`;
      const titles = await propertyMetaContents(page, await navigatedDocument(page, url), 'og:title');
      expect(titles, `the og:title of the document served at ${url}`).toEqual([title]);
    };
    if (site) await onServedTestSite(context, site, () => expectOgTitle(site.origin));
    else await expectOgTitle(EXAMPLE_SITE);
  }
});

test("a page carries its language's locale in Open Graph, and one alternate locale per translation", async ({
  page,
  request,
}) => {
  /* Open Graph writes a locale with an underscore (fr_FR), where the example site declares it with a
     hyphen (fr-FR, en-US: exampleSite/hugo.toml). regulateur-noyer, a work entry of the example site,
     exists in both languages; the long page exists in French only
     (exampleSite/content/page-longue.fr.md), so it has no alternate locale to give. */
  for (const { url, locale, alternates } of [
    { url: '/fr/realisations/regulateur-noyer/', locale: 'fr_FR', alternates: ['en_US'] },
    { url: '/en/work/regulateur-noyer/', locale: 'en_US', alternates: ['fr_FR'] },
    { url: '/fr/page-longue/', locale: 'fr_FR', alternates: [] },
  ]) {
    const html = await fetchedDocument(request, url);
    const openGraph = {
      locale: await propertyMetaContents(page, html, 'og:locale'),
      alternates: await propertyMetaContents(page, html, 'og:locale:alternate'),
    };
    expect(openGraph, `the Open Graph locales of the document served at ${url}`).toEqual({
      locale: [locale],
      alternates,
    });
  }
});

test("on a site with a default sharing image, a page carries that image's absolute address in og:image, with a large Twitter card", async ({
  page,
  context,
}) => {
  /* The site declares params.images = ['images/sharing.png'], Hugo's convention for a default sharing
     image: a list of paths of static files, the first one used (tests/fixtures/site-sharing-image/).
     Neither the home page nor regulateur-noyer, a work entry, declares an image of its own. */
  const site = SITE_WITH_A_SHARING_IMAGE;
  const image = readFileSync(path.join(site.fixture ?? '', 'static', 'images', 'sharing.png'));
  await onServedTestSite(context, site, async () => {
    for (const url of [`${site.origin}/fr/`, `${site.origin}/en/work/regulateur-noyer/`]) {
      const html = await navigatedDocument(page, url);
      const images = await propertyMetaContents(page, html, 'og:image');
      expect(images, `the og:image tags of the document served at ${url}`).toHaveLength(1);
      expect(images[0], `the og:image of the document served at ${url}, an absolute address`).toMatch(
        new RegExp(`^${site.origin}/`),
      );
      const twitterCards = await namedMetaContents(page, html, 'twitter:card');
      expect(twitterCards, `the twitter:card tags of the document served at ${url}`).toEqual(['summary_large_image']);

      /* What a link preview fetches: the file served at that address is the site's image. */
      const imageResponse = await page.goto(images[0]);
      expect(imageResponse?.ok(), `the response for ${images[0]}`).toBe(true);
      const served = (await imageResponse?.body()) ?? Buffer.alloc(0);
      expect(served.equals(image), `${images[0]} serves the site's sharing image`).toBe(true);
    }
  });
});

test("a page whose front matter gives images carries its first one in og:image, instead of the site's default image, even an image of its own bundle", async ({
  page,
  context,
}) => {
  /* The site declares a default sharing image, params.images = ['images/sharing.png']; its work entry
     tableau-de-reglage, a page bundle in both languages (tests/fixtures/site-sharing-image/content/),
     declares images = ['capture.png'], Hugo's convention for a page's sharing images: a screenshot
     next to its index.md, different from the site's image. */
  const site = SITE_WITH_A_SHARING_IMAGE;
  const capture = readFileSync(path.join(site.fixture ?? '', 'content', 'work', 'tableau-de-reglage', 'capture.png'));
  await onServedTestSite(context, site, async () => {
    for (const url of [
      `${site.origin}/fr/realisations/tableau-de-reglage/`,
      `${site.origin}/en/work/clock-setting-board/`,
    ]) {
      const html = await navigatedDocument(page, url);
      const images = await propertyMetaContents(page, html, 'og:image');
      expect(images, `the og:image tags of the document served at ${url}`).toHaveLength(1);
      expect(images[0], `the og:image of the document served at ${url}, an absolute address`).toMatch(
        new RegExp(`^${site.origin}/`),
      );

      /* What a link preview fetches: the file served at that address is the page's screenshot. */
      const imageResponse = await page.goto(images[0]);
      expect(imageResponse?.ok(), `the response for ${images[0]}`).toBe(true);
      const served = (await imageResponse?.body()) ?? Buffer.alloc(0);
      expect(served.equals(capture), `${images[0]} serves the page's own screenshot`).toBe(true);
    }
  });
});

test("a page without images of its own carries the site's default image in og:image, even when its bundle holds a different file at the same path", async ({
  page,
  context,
}) => {
  /* The site declares a default sharing image, params.images = ['images/sharing.png'], a static file;
     its work entry coucou-de-la-foret, a page bundle (tests/fixtures/site-sharing-image/content/),
     declares no images but holds a different PNG at that same path, images/sharing.png: only the
     page's own images are looked up in its bundle. */
  const site = SITE_WITH_A_SHARING_IMAGE;
  const image = readFileSync(path.join(site.fixture ?? '', 'static', 'images', 'sharing.png'));
  await onServedTestSite(context, site, async () => {
    const url = `${site.origin}/fr/realisations/coucou-de-la-foret/`;
    const images = await propertyMetaContents(page, await navigatedDocument(page, url), 'og:image');
    expect(images, `the og:image tags of the document served at ${url}`).toHaveLength(1);

    /* What a link preview fetches: the file served at that address is the site's image, not the
       bundle's file. */
    const imageResponse = await page.goto(images[0]);
    expect(imageResponse?.ok(), `the response for ${images[0]}`).toBe(true);
    const served = (await imageResponse?.body()) ?? Buffer.alloc(0);
    expect(served.equals(image), `${images[0]} serves the site's sharing image`).toBe(true);
  });
});

test('on a site under /portfolio/, a default sharing image written from the site root still gives og:image the absolute address that serves it, under the subpath', async ({
  page,
  context,
}) => {
  /* The site is served under /portfolio/, like a deployment in a subdirectory, and declares
     params.images = ['/images/sharing.png']: a path with a leading slash, read from the site root,
     not from the origin's (tests/fixtures/sharing-image-from-the-root/). Neither the home page nor
     regulateur-noyer, a work entry, declares an image of its own. */
  const site = SITE_UNDER_PORTFOLIO_WITH_A_SHARING_IMAGE_FROM_THE_ROOT;
  const siteRoot = `${site.origin}${site.subpath}`;
  const image = readFileSync(path.join(site.fixture ?? '', 'static', 'images', 'sharing.png'));
  await onServedTestSite(context, site, async () => {
    for (const url of [new URL('fr/', siteRoot).href, new URL('en/work/regulateur-noyer/', siteRoot).href]) {
      const images = await propertyMetaContents(page, await navigatedDocument(page, url), 'og:image');
      expect(images, `the og:image tags of the document served at ${url}`).toHaveLength(1);
      expect(images[0], `the og:image of the document served at ${url}, an absolute address under the subpath`).toMatch(
        new RegExp(`^${siteRoot}`),
      );

      /* What a link preview fetches: the file served at that address is the site's image. */
      const imageResponse = await page.goto(images[0]);
      expect(imageResponse?.ok(), `the response for ${images[0]}`).toBe(true);
      const served = (await imageResponse?.body()) ?? Buffer.alloc(0);
      expect(served.equals(image), `${images[0]} serves the site's sharing image`).toBe(true);
    }
  });
});

test('on a site without any sharing image, a page carries no og:image, with a small Twitter card', async ({
  page,
  request,
}) => {
  /* The example site declares no params.images (exampleSite/hugo.toml), and neither its home pages
     nor regulateur-noyer, a work entry, declare images in their front matter: a link preview has no
     image to show, so the card is the small one, which needs none. */
  for (const url of ['/fr/', '/en/', '/fr/realisations/regulateur-noyer/', '/en/work/regulateur-noyer/']) {
    const html = await fetchedDocument(request, url);
    const sharing = {
      images: await propertyMetaContents(page, html, 'og:image'),
      twitterCards: await namedMetaContents(page, html, 'twitter:card'),
    };
    expect(sharing, `the og:image and twitter:card tags of the document served at ${url}`).toEqual({
      images: [],
      twitterCards: ['summary'],
    });
  }
});

test("a home page describes its author as a schema.org Person in its JSON-LD: name, the hero's title, the home page's address and the profiles", async ({
  page,
  request,
}) => {
  /* The example site's author is 'Jean Exemple', with three profiles (exampleSite/hugo.toml); each home
     page's hero title is in its own language. Other structured data may sit next to the Person: it is
     looked for among every node the page carries. */
  const profiles = [
    'https://www.linkedin.example/in/jean-exemple',
    'https://github.example/jean-exemple',
    'https://github.example/atelier-exemple',
  ];
  for (const { url, jobTitle } of [
    { url: `${EXAMPLE_SITE}/fr/`, jobTitle: 'Horloger indépendant' },
    { url: `${EXAMPLE_SITE}/en/`, jobTitle: 'Independent clockmaker' },
  ]) {
    const people = jsonLdNodesOfType(await jsonLdNodes(page, await fetchedDocument(request, url)), 'Person');
    expect(people, `the Person nodes of the JSON-LD of the document served at ${url}`).toHaveLength(1);
    const [{ context, node: person }] = people;
    expect(String(context), `the @context of the Person of ${url}`).toMatch(/^https?:\/\/schema\.org\/?$/);
    expect(
      { name: person.name, jobTitle: person.jobTitle, url: person.url, sameAs: person.sameAs },
      `the Person of the JSON-LD of the document served at ${url}`,
    ).toEqual({ name: 'Jean Exemple', jobTitle, url, sameAs: profiles });
  }
});

test("a home page's Person leaves out jobTitle without a hero title and sameAs without profiles, with neither an empty value nor an empty list, and still gives its name and url", async ({
  page,
  context,
}) => {
  /* tests/fixtures/untitled-hero replaces the French home page with one whose hero has no title;
     tests/fixtures/without-profiles empties params.profiles, the closest to a site that declares none.
     Both keep the example site's author, 'Jean Exemple'. A property left out is absent from the node:
     neither an empty text, nor null, nor an empty list. */
  for (const { site, url, leftOut } of [
    { site: SITE_WITH_A_HERO_WITHOUT_TITLE, url: `${SITE_WITH_A_HERO_WITHOUT_TITLE.origin}/fr/`, leftOut: 'jobTitle' },
    { site: SITE_WITHOUT_PROFILES, url: `${SITE_WITHOUT_PROFILES.origin}/fr/`, leftOut: 'sameAs' },
    { site: SITE_WITHOUT_PROFILES, url: `${SITE_WITHOUT_PROFILES.origin}/en/`, leftOut: 'sameAs' },
  ]) {
    await onServedTestSite(context, site, async () => {
      const people = jsonLdNodesOfType(await jsonLdNodes(page, await navigatedDocument(page, url)), 'Person');
      expect(people, `the Person nodes of the JSON-LD of the document served at ${url}`).toHaveLength(1);
      const [{ node: person }] = people;
      expect(
        { name: person.name, url: person.url, [`has ${leftOut}`]: Object.hasOwn(person, leftOut) },
        `the Person of the JSON-LD of the document served at ${url}`,
      ).toEqual({ name: 'Jean Exemple', url, [`has ${leftOut}`]: false });
    });
  }
});

test("a home page also describes the site as a schema.org WebSite in its JSON-LD: the site's title, the home page's address and its language's locale", async ({
  page,
  request,
}) => {
  /* The example site's title is 'Exemple', its locales fr-FR and en-US (exampleSite/hugo.toml). The
     WebSite sits next to the Person of the home page: it is looked for among every node the page
     carries. */
  for (const { url, inLanguage } of [
    { url: `${EXAMPLE_SITE}/fr/`, inLanguage: 'fr-FR' },
    { url: `${EXAMPLE_SITE}/en/`, inLanguage: 'en-US' },
  ]) {
    const websites = jsonLdNodesOfType(await jsonLdNodes(page, await fetchedDocument(request, url)), 'WebSite');
    expect(websites, `the WebSite nodes of the JSON-LD of the document served at ${url}`).toHaveLength(1);
    const [{ context, node: website }] = websites;
    expect(String(context), `the @context of the WebSite of ${url}`).toMatch(/^https?:\/\/schema\.org\/?$/);
    expect(
      { name: website.name, url: website.url, inLanguage: website.inLanguage },
      `the WebSite of the JSON-LD of the document served at ${url}`,
    ).toEqual({ name: 'Exemple', url, inLanguage });
  }
});

test('a page other than the home page carries no JSON-LD structured data at all', async ({ page, request }) => {
  /* The example site declares an author and profiles (exampleSite/hugo.toml), which its home pages
     describe in their JSON-LD. The work list, regulateur-noyer (a work entry), the legal notice (a plain
     page) and the error page, in both languages, are not the home page: they carry none. */
  for (const url of [
    '/fr/realisations/',
    '/en/work/',
    '/fr/realisations/regulateur-noyer/',
    '/en/work/regulateur-noyer/',
    '/fr/mentions-legales/',
    '/en/legal-notice/',
    '/fr/404.html',
    '/en/404.html',
  ]) {
    const nodes = await jsonLdNodes(page, await fetchedDocument(request, url));
    expect(nodes, `the JSON-LD nodes of the document served at ${url}`).toEqual([]);
  }
});

test("a subsection of the work section, in noindex and redirecting to the work list, is absent from its language's sitemap, while the work list and the entries it holds stay listed", async ({
  page,
  context,
}) => {
  /* tests/fixtures/entries-in-a-subsection/content/work/horlogerie/ adds, in French only, a
     subsection of the work section, published at /fr/realisations/horlogerie/, holding two
     projects. Its page asks search engines not to index it and sends the visitor to the work list
     (layouts/_partials/head.html): listing it in the sitemap would invite them to a page they must
     not index. The work list (the example site's content/work/) and the subsection's projects are
     meant to be indexed. */
  const site = SITE_WITH_PROJECTS_IN_A_SUBSECTION;
  await onServedTestSite(context, site, async () => {
    const sitemap = `${site.origin}/fr/sitemap.xml`;
    const xml = await navigatedDocument(page, sitemap);
    /* The addresses are compared by their path: the site's baseURL host may differ from the origin
       the tests are served from. */
    const paths = await page.evaluate(
      (source) =>
        Array.from(new DOMParser().parseFromString(source, 'application/xml').getElementsByTagName('loc')).map(
          (loc) => new URL((loc.textContent ?? '').trim()).pathname,
        ),
      xml,
    );
    for (const listed of [
      '/fr/realisations/',
      '/fr/realisations/horlogerie/pendule-de-voyage/',
      '/fr/realisations/horlogerie/horloge-comtoise/',
    ]) {
      expect(paths, `the paths listed by ${sitemap}`).toContain(listed);
    }
    expect(paths, `the paths listed by ${sitemap}`).not.toContain('/fr/realisations/horlogerie/');
  });
});
