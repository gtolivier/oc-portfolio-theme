import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test, expect, type Page } from '@playwright/test';
import {
  buildSite,
  EXAMPLE_SITE_UNDER_PORTFOLIO,
  removeDirectory,
  serveSite,
  SITE_WITH_ITS_OWN_ICONS,
} from './helpers/built-site';

/* Every link of the given rel the head declares: its type, lowercased, and its address resolved against the page's. */
function declaredIcons(page: Page, rel = 'icon') {
  return page.evaluate(
    (rel) =>
      Array.from(document.head.querySelectorAll(`link[rel~="${rel}" i]`)).map((link) => ({
        type: (link.getAttribute('type') ?? '').trim().toLowerCase(),
        href: new URL(link.getAttribute('href') ?? '', document.baseURI).href,
      })),
    rel,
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

test('the home page declares an Apple touch icon whose address answers with a 180×180 PNG image', async ({
  page,
  request,
}) => {
  await page.goto('/fr/');

  const touchIcons = (await declaredIcons(page, 'apple-touch-icon')).map((icon) => icon.href);
  expect(touchIcons, 'link rel="apple-touch-icon" in the head').not.toEqual([]);

  const response = await request.get(touchIcons[0]);
  expect(response.ok(), `status of ${touchIcons[0]}`).toBe(true);

  /* The PNG signature, then the IHDR chunk's width and height, big-endian. */
  const body = await response.body();
  expect([...body.subarray(0, 8)], `first bytes of ${touchIcons[0]}`).toEqual([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ]);
  expect({ width: body.readUInt32BE(16), height: body.readUInt32BE(20) }).toEqual({ width: 180, height: 180 });
});

test('every kind of page, from any depth, declares the same icons as the home page, at addresses that answer', async ({
  page,
  request,
}) => {
  /* The icon and apple-touch-icon addresses the head declares, sorted so that their order does not matter. */
  async function iconAddresses() {
    const icons = [...(await declaredIcons(page)), ...(await declaredIcons(page, 'apple-touch-icon'))];
    return icons.map((icon) => icon.href).sort();
  }

  await page.goto('/fr/');
  const homeIcons = await iconAddresses();
  expect(homeIcons, 'icons declared on the home page').not.toEqual([]);

  for (const path of [
    '/fr/realisations/',
    '/fr/realisations/horloge-astronomique/',
    '/fr/page-longue/',
    '/fr/page-qui-n-existe-pas/',
    '/fr/cv/',
  ]) {
    await page.goto(path);
    expect(await iconAddresses(), `icons declared on ${path}`).toEqual(homeIcons);
  }

  for (const href of homeIcons) {
    expect((await request.get(href)).ok(), `status of ${href}`).toBe(true);
  }
});

test('on a site served under a subpath, the home page declares the same icons under that subpath, at addresses that answer', async ({
  page,
  request,
}) => {
  /* The paths of the icon and apple-touch-icon addresses the head declares, sorted so that their order does not matter. */
  async function iconPaths() {
    const icons = [...(await declaredIcons(page)), ...(await declaredIcons(page, 'apple-touch-icon'))];
    return icons.map((icon) => new URL(icon.href).pathname).sort();
  }

  await page.goto('/fr/');
  const rootPaths = await iconPaths();
  expect(rootPaths, 'icons declared on the home page of the site served at the root').not.toEqual([]);

  const subpathHome = `${EXAMPLE_SITE_UNDER_PORTFOLIO}fr/`;
  await page.goto(subpathHome);
  const subpath = new URL(EXAMPLE_SITE_UNDER_PORTFOLIO).pathname;
  expect(await iconPaths(), `icons declared on ${subpathHome}`).toEqual(
    rootPaths.map((path) => `${subpath}${path.replace(/^\//, '')}`).sort(),
  );

  for (const icon of [...(await declaredIcons(page)), ...(await declaredIcons(page, 'apple-touch-icon'))]) {
    expect((await request.get(icon.href)).ok(), `status of ${icon.href}`).toBe(true);
  }
});

test("a site with its own icons in its static folder serves its own files at the addresses the head declares, not the theme's", async ({
  page,
  context,
}) => {
  const site = SITE_WITH_ITS_OWN_ICONS;
  const iconNames = ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png'];
  const siteFile = (name: string) => readFileSync(path.join(site.fixture ?? '', 'static', name));
  const themeFile = (name: string) => readFileSync(path.join(__dirname, '..', 'static', name));
  /* The fixture's files really differ from the theme's, so that serving the theme's cannot pass. */
  for (const name of iconNames) {
    expect(siteFile(name).equals(themeFile(name)), `the fixture's ${name} is the theme's`).toBe(false);
  }

  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    await page.goto(`${site.origin}/fr/`);
    const declared = [...(await declaredIcons(page)), ...(await declaredIcons(page, 'apple-touch-icon'))].map(
      (icon) => icon.href,
    );
    const fileName = (href: string) => path.posix.basename(new URL(href).pathname);
    expect(declared.map(fileName).sort(), 'icons declared in the head').toEqual([...iconNames].sort());

    /* The file the build publishes at each declared address, read from the built directory as
       serveSite would serve it: Chromium does not route its requests for /favicon.ico. */
    for (const href of declared) {
      const published = path.join(siteDirectory, new URL(href).pathname);
      expect(existsSync(published), `a file published at ${href}`).toBe(true);
      expect(readFileSync(published).equals(siteFile(fileName(href))), `${href} is the site's own file`).toBe(true);
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});
