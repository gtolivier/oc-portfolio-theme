import { test, expect, type Locator, type Page } from '@playwright/test';
import { EXAMPLE_SITE_UNDER_PORTFOLIO } from './helpers/built-site';

function isAFont(resourceType: string, url: string): boolean {
  return resourceType === 'font' || /\.(woff2?|ttf|otf)(\?|#|$)/i.test(url);
}

/* The symbol ("Pi") faces, declared under the IBM Plex Mono family for a few arrows only,
   have their own unicode-range and their files end in -Pi.woff2. They do not count as the
   latin IBM Plex files the checks below look for. */
function isASymbolFile(url: string): boolean {
  return /-Pi\.woff2(\?|#|$)/i.test(url);
}

/* The latin @font-face rules declare no unicode-range, so the browser reports the default,
   full range for them: keeping only that range leaves out the symbol faces, whatever range
   the CSS gives them. */
const FULL_UNICODE_RANGE = 'U+0-10FFFF';

/* Families of the latin fonts the browser actually loaded, without the symbol faces. */
async function loadedFamilies(page: Page): Promise<string[]> {
  return page.evaluate(async (fullRange) => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((face) => face.status === 'loaded' && face.unicodeRange.replace(/\s/g, '').toUpperCase() === fullRange)
      .map((face) => face.family.replace(/["']/g, ''));
  }, FULL_UNICODE_RANGE);
}

/* Weights of the latin IBM Plex Mono faces the browser actually loaded, without the symbol faces. */
async function loadedMonoWeights(page: Page): Promise<string[]> {
  return page.evaluate(async (fullRange) => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter(
        (face) =>
          face.status === 'loaded' &&
          face.family.replace(/["']/g, '') === 'IBM Plex Mono' &&
          face.unicodeRange.replace(/\s/g, '').toUpperCase() === fullRange,
      )
      .map((face) => face.weight);
  }, FULL_UNICODE_RANGE);
}

const ARROW_MARK = 'data-arrow-under-test';

type DrawingFont = { familyName: string; postScriptName: string; isCustomFont: boolean };
type DrawnArrow = { arrow: string; fonts: DrawingFont[] };

/* The arrow of each link or button (its decorative, aria-hidden part), in the order of `owners`,
   with the fonts that actually draw its glyphs, as only Chromium reports them
   (CSS.getPlatformFontsForNode of the DevTools Protocol). */
async function fontsDrawingArrowsOf(page: Page, owners: Locator[]): Promise<DrawnArrow[]> {
  /* Mark each arrow so that the DevTools Protocol can find it. */
  for (const [index, owner] of owners.entries()) {
    await owner.evaluate(
      (element, { attribute, mark }) => {
        element.querySelector('[aria-hidden="true"]')!.setAttribute(attribute, String(mark));
      },
      { attribute: ARROW_MARK, mark: index },
    );
  }
  await page.evaluate(() => document.fonts.ready);

  const session = await page.context().newCDPSession(page);
  try {
    await session.send('DOM.enable');
    await session.send('CSS.enable');
    const { root } = await session.send('DOM.getDocument');
    const { nodeIds } = await session.send('DOM.querySelectorAll', {
      nodeId: root.nodeId,
      selector: `[${ARROW_MARK}]`,
    });
    expect(nodeIds).toHaveLength(owners.length);

    /* The DevTools Protocol returns the nodes in document order: each one's mark says its owner. */
    const arrows: DrawnArrow[] = new Array(owners.length);
    for (const nodeId of nodeIds) {
      const { attributes } = await session.send('DOM.getAttributes', { nodeId });
      const mark = Number(attributes[attributes.indexOf(ARROW_MARK) + 1]);
      const { outerHTML } = await session.send('DOM.getOuterHTML', { nodeId });
      const { fonts } = await session.send('CSS.getPlatformFontsForNode', { nodeId });
      arrows[mark] = {
        arrow: outerHTML.replace(/<[^>]*>/g, '').trim(),
        fonts: fonts
          .filter((font) => font.glyphCount > 0)
          .map(({ familyName, postScriptName, isCustomFont }) => ({ familyName, postScriptName, isCustomFont })),
      };
    }
    return arrows;
  } finally {
    await session.detach();
  }
}

test('body text is in IBM Plex Sans and the header text (logo and navigation) in IBM Plex Mono, fonts actually loaded from the site itself and never from another domain', async ({
  page,
  baseURL,
}) => {
  const requestedFonts: string[] = [];
  const receivedFonts: string[] = [];
  page.on('request', (request) => {
    if (isAFont(request.resourceType(), request.url())) requestedFonts.push(request.url());
  });
  page.on('response', (response) => {
    const request = response.request();
    if (response.ok() && isAFont(request.resourceType(), response.url())) receivedFonts.push(response.url());
  });

  await page.goto('/fr/');
  const origin = new URL(page.url()).origin;
  expect(origin).toBe(new URL(baseURL!).origin);

  const textFamily = await page.locator('body').evaluate((body) => getComputedStyle(body).fontFamily);
  expect(textFamily.split(',')[0].trim().replace(/["']/g, '')).toBe('IBM Plex Sans');

  /* The logo and the navigation links, without the language switch link. */
  const headerLinks = page
    .locator('header')
    .getByRole('link', { name: 'Exemple', exact: true })
    .or(page.locator('header nav').getByRole('link'));
  await expect(headerLinks).toHaveCount(4);
  const headerFamilies = await headerLinks.evaluateAll((links) =>
    links.map((link) => getComputedStyle(link).fontFamily.split(',')[0].trim().replace(/["']/g, '')),
  );
  expect(headerFamilies).toEqual(['IBM Plex Mono', 'IBM Plex Mono', 'IBM Plex Mono', 'IBM Plex Mono']);

  const loadedFonts = await loadedFamilies(page);
  expect(loadedFonts).toContain('IBM Plex Sans');
  expect(loadedFonts).toContain('IBM Plex Mono');

  await expect
    .poll(() => receivedFonts.filter((url) => /sans/i.test(url) && new URL(url).origin === origin).length)
    .toBeGreaterThan(0);
  await expect
    .poll(
      () =>
        receivedFonts.filter((url) => /mono/i.test(url) && !isASymbolFile(url) && new URL(url).origin === origin)
          .length,
    )
    .toBeGreaterThan(0);
  expect(requestedFonts.filter((url) => new URL(url).origin !== origin)).toEqual([]);
});

test('served under a subpath (baseURL /portfolio/), the site still loads its IBM Plex Sans and IBM Plex Mono fonts, with no font file not found', async ({
  page,
}) => {
  const failedFonts: string[] = [];
  page.on('response', (response) => {
    const request = response.request();
    if (!response.ok() && isAFont(request.resourceType(), response.url())) {
      failedFonts.push(`${response.status()} ${response.url()}`);
    }
  });

  await page.goto(`${EXAMPLE_SITE_UNDER_PORTFOLIO}fr/`);

  const loadedFonts = await loadedFamilies(page);
  expect(failedFonts).toEqual([]);
  expect(loadedFonts).toEqual(expect.arrayContaining(['IBM Plex Sans', 'IBM Plex Mono']));
});

test('the page title (IBM Plex Mono bold, 700) and the header language switcher (IBM Plex Mono semibold, 600) use weights actually loaded from the site, not synthesized or replaced by the browser', async ({
  page,
}) => {
  await page.goto('/fr/realisations/');

  const title = page.locator('h1');
  await expect(title).toHaveText('Réalisations');
  const titleStyle = await title.evaluate((h1) => {
    const style = getComputedStyle(h1);
    return {
      family: style.fontFamily.split(',')[0].trim().replace(/["']/g, ''),
      weight: style.fontWeight,
    };
  });
  expect(titleStyle).toEqual({ family: 'IBM Plex Mono', weight: '700' });
  expect(await loadedMonoWeights(page)).toContain('700');

  await page.goto('/fr/');

  const group = page.locator('header').getByRole('group', { name: 'Langue', exact: true });
  const entries = group.getByText('FR', { exact: true }).or(group.getByRole('link', { name: 'EN', exact: true }));
  await expect(entries).toHaveCount(2);
  const styles = await entries.evaluateAll((elements) =>
    elements.map((element) => {
      const style = getComputedStyle(element);
      return {
        family: style.fontFamily.split(',')[0].trim().replace(/["']/g, ''),
        weight: style.fontWeight,
      };
    }),
  );
  const expected = { family: 'IBM Plex Mono', weight: '600' };
  expect(styles).toEqual([expected, expected]);
  expect(await loadedMonoWeights(page)).toContain('600');
});

test('on a work page, the arrows of the work links and of the contact form (the regular "←" of the link back to all the work and "→" of the link to the contact section, the semibold "→" of the contact form’s send button) are each drawn with one of the theme’s IBM Plex Mono web fonts, never a system fallback font, the send button’s with another face than the regular arrows', async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== 'chromium',
    'only Chromium reports which font actually draws a text (CSS.getPlatformFontsForNode of the DevTools Protocol)',
  );

  await page.goto('/fr/realisations/horloge-astronomique/');
  const main = page.locator('main');
  const backLinks = main.getByRole('link', { name: /^(←\s*)?Toutes les réalisations$/ });
  /* Inside main: the header's Contact link leads to #contact as well. */
  const contactLink = main.locator('a[href="#contact"]');
  const sendButton = main.getByRole('form').getByRole('button');
  await expect(contactLink).toHaveCount(1);
  await expect(sendButton).toHaveCount(1);
  const backLinkCount = await backLinks.count();
  expect(backLinkCount).toBeGreaterThan(0);

  /* The send button's arrow last. */
  const arrows = await fontsDrawingArrowsOf(page, [...(await backLinks.all()), contactLink, sendButton]);

  /* Each arrow is drawn by a single font, a web font of the IBM Plex Mono family: the family
     name a font file stores varies with its weight ("IBM Plex Mono", "IBM Plex Mono SmBld"…). */
  const plexMonoWebFont = {
    familyName: expect.stringMatching(/^IBM Plex Mono/),
    postScriptName: expect.any(String),
    isCustomFont: true,
  };
  expect(arrows).toEqual([
    ...Array.from({ length: backLinkCount }, () => ({ arrow: '←', fonts: [plexMonoWebFont] })),
    { arrow: '→', fonts: [plexMonoWebFont] },
    { arrow: '→', fonts: [plexMonoWebFont] },
  ]);

  /* The regular arrows share one face; the send button's semibold arrow is drawn by its own. */
  const faces = arrows.map(({ fonts }) => fonts[0].postScriptName);
  const regularFaces = [...new Set(faces.slice(0, -1))];
  expect(regularFaces).toHaveLength(1);
  expect(faces.at(-1)).not.toBe(regularFaces[0]);
});
