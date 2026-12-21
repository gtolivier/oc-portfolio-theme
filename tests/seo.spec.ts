import { test, expect } from '@playwright/test';
import { buildSite, removeDirectory, serveSite, SITE_WITH_DESCRIPTIONS } from './helpers/built-site';
import { namedMetaContents } from './helpers/head-meta';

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
    /* What a crawler reads: the document served at the page's own address, parsed without being run. */
    const response = await request.get(url);
    expect(response.ok(), `the response for ${url}`).toBe(true);
    const descriptions = await namedMetaContents(page, await response.text(), 'description');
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
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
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
      /* What a crawler reads: the document served at the page's own address, parsed without being run. */
      const response = await page.goto(url);
      expect(response?.ok(), `the response for ${url}`).toBe(true);
      const descriptions = await namedMetaContents(page, (await response?.text()) ?? '', 'description');
      expect(descriptions, `the meta descriptions of the document served at ${url}`).toEqual([description]);
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('a page without a description, on a site without one, has no meta description at all', async ({
  page,
  request,
}) => {
  /* Neither the example site (exampleSite/hugo.toml) nor its home pages declare a description. */
  for (const url of ['/fr/', '/en/']) {
    /* What a crawler reads: the document served at the page's own address, parsed without being run. */
    const response = await request.get(url);
    expect(response.ok(), `the response for ${url}`).toBe(true);
    const descriptions = await namedMetaContents(page, await response.text(), 'description');
    expect(descriptions, `the meta descriptions of the document served at ${url}`).toEqual([]);
  }
});
