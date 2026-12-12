import { test, expect } from '@playwright/test';

test('the home page declares an SVG icon whose address answers with an SVG image', async ({ page, request }) => {
  await page.goto('/fr/');

  /* Every icon the head declares as SVG, its address resolved against the page's. */
  const svgIcons = await page.evaluate(() =>
    Array.from(document.head.querySelectorAll('link[rel~="icon" i]'))
      .filter((link) => (link.getAttribute('type') ?? '').trim().toLowerCase() === 'image/svg+xml')
      .map((link) => new URL(link.getAttribute('href') ?? '', document.baseURI).href),
  );
  expect(svgIcons, 'link rel="icon" of type image/svg+xml in the head').not.toEqual([]);

  const response = await request.get(svgIcons[0]);
  expect(response.ok(), `status of ${svgIcons[0]}`).toBe(true);
  expect(response.headers()['content-type'] ?? '').toMatch(/^image\/svg\+xml\b/i);

  /* The body, parsed as an SVG document: a root svg element in the SVG namespace, without a parsing error. */
  const body = await response.text();
  const root = await page.evaluate((source) => {
    const document = new DOMParser().parseFromString(source, 'image/svg+xml');
    return {
      name: document.documentElement.localName,
      namespace: document.documentElement.namespaceURI,
      parseError: document.getElementsByTagName('parsererror').length > 0,
    };
  }, body);
  expect(root).toEqual({ name: 'svg', namespace: 'http://www.w3.org/2000/svg', parseError: false });
});
