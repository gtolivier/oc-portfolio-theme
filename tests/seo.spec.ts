import { test, expect } from '@playwright/test';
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
