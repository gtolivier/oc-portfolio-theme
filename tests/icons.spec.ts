import { test, expect, type Page } from '@playwright/test';

/* Every icon the head declares: its type, lowercased, and its address resolved against the page's. */
function declaredIcons(page: Page) {
  return page.evaluate(() =>
    Array.from(document.head.querySelectorAll('link[rel~="icon" i]')).map((link) => ({
      type: (link.getAttribute('type') ?? '').trim().toLowerCase(),
      href: new URL(link.getAttribute('href') ?? '', document.baseURI).href,
    })),
  );
}

test('the home page declares an SVG icon whose address answers with an SVG image', async ({ page, request }) => {
  await page.goto('/fr/');

  const svgIcons = (await declaredIcons(page)).filter((icon) => icon.type === 'image/svg+xml').map((icon) => icon.href);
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

test('the home page declares a fallback ICO icon whose address answers with an ICO image', async ({
  page,
  request,
}) => {
  await page.goto('/fr/');

  /* An ICO icon needs no type attribute: recognise it by its address or by an ICO type. */
  const icoIcons = (await declaredIcons(page))
    .filter(
      (icon) =>
        new URL(icon.href).pathname.endsWith('/favicon.ico') ||
        ['image/x-icon', 'image/vnd.microsoft.icon'].includes(icon.type),
    )
    .map((icon) => icon.href);
  expect(icoIcons, 'link rel="icon" to favicon.ico in the head').not.toEqual([]);

  const response = await request.get(icoIcons[0]);
  expect(response.ok(), `status of ${icoIcons[0]}`).toBe(true);

  /* The ICO header: reserved 0, then image type 1 (icon), little-endian. */
  const body = await response.body();
  expect([...body.subarray(0, 4)], `first bytes of ${icoIcons[0]}`).toEqual([0x00, 0x00, 0x01, 0x00]);
});
