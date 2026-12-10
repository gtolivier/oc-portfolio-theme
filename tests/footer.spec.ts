import { test, expect, type Locator, type Page } from '@playwright/test';
import {
  SITE_WITHOUT_FOOTER_MENU,
  SITE_WITH_UNWRITTEN_HOME_PAGES,
  buildSite,
  removeDirectory,
  serveSite,
} from './helpers/built-site';
import { characterWeights } from './helpers/character-weights';
import { textPieceStyles } from './helpers/text-piece-styles';

/* The visible text of the footer logo, hidden from screen readers. */
function footerLogoText(page: Page): Locator {
  return page.locator('footer [aria-hidden="true"]');
}

/* The visible text of the header logo, hidden from screen readers. */
function headerLogoText(page: Page): Locator {
  return page.locator('header').getByRole('link', { name: 'Exemple', exact: true }).locator('[aria-hidden="true"]');
}

/* The footer's © line, for the current year. */
function copyrightLine(page: Page): Locator {
  const year = new Date().getFullYear();
  return page.locator('footer').getByText(`© ${year} Jean Exemple`, { exact: true });
}

/* The French footer note. */
function footerNote(page: Page): Locator {
  return page.locator('footer').getByText('Horloger de démonstration', { exact: true });
}

/* A phone window, narrower than the desktop breakpoint. */
const PHONE_VIEWPORT = { width: 390, height: 844 };

/* A wide window, past the desktop breakpoint. */
const WIDE_VIEWPORT = { width: 1280, height: 800 };

type CharacterBox = { left: number; top: number; right: number };

/* The box of every visible character of the element, as rendered, in text order: they follow its
   text even when an inline element runs over several lines. */
async function characterBoxes(element: Locator): Promise<CharacterBox[]> {
  const boxes = await element.evaluate((root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const found: CharacterBox[] = [];
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      const text = node.textContent!;
      for (let index = 0; index < text.length; index++) {
        if (text[index].trim() === '') continue;
        const range = document.createRange();
        range.setStart(node, index);
        range.setEnd(node, index + 1);
        const { left, top, right } = range.getBoundingClientRect();
        found.push({ left, top, right });
      }
    }
    return found;
  });
  if (boxes.length === 0) throw new Error('the element shows no character');
  return boxes;
}

/* The box of the first visible character of the element: where its text starts. */
async function firstCharacterBox(element: Locator): Promise<CharacterBox> {
  return (await characterBoxes(element))[0];
}

/* The right edge of the last visible character of the element: where its text ends. */
async function lastCharacterRight(element: Locator): Promise<number> {
  return (await characterBoxes(element)).at(-1)!.right;
}

test('on a phone, the footer starts at the page gutter, its logo lined up with the header logo, and the footer note starts on its own line below the © line, lined up with the logo', async ({
  page,
}) => {
  await page.setViewportSize(PHONE_VIEWPORT);
  await page.goto('/fr/');
  const headerLogo = headerLogoText(page);
  const logo = footerLogoText(page);
  const copyright = copyrightLine(page);
  const note = footerNote(page);
  await expect(headerLogo).toHaveText('| E ||| | X |||');
  await expect(logo).toHaveText('| E ||| | X |||');
  await expect(copyright).toBeVisible();
  await expect(note).toBeVisible();

  const headerLogoStart = await firstCharacterBox(headerLogo);
  const logoStart = await firstCharacterBox(logo);
  /* Compared with a 1 px tolerance: rendered box positions may carry sub-pixel rounding. */
  expect(
    Math.abs(logoStart.left - headerLogoStart.left),
    `footer logo starts at ${logoStart.left} px, header logo at ${headerLogoStart.left} px`,
  ).toBeLessThanOrEqual(1);

  const copyrightBox = (await copyright.boundingBox())!;
  const noteStart = await firstCharacterBox(note);
  expect(
    noteStart.top,
    `top of the footer note against the bottom of the © line (${copyrightBox.y + copyrightBox.height} px)`,
  ).toBeGreaterThanOrEqual(copyrightBox.y + copyrightBox.height - 0.5);
  expect(
    Math.abs(noteStart.left - logoStart.left),
    `footer note starts at ${noteStart.left} px, footer logo at ${logoStart.left} px`,
  ).toBeLessThanOrEqual(1);
});

test("on a wide screen, the footer note shares the line of the logo and the © text, and ends at the page's right gutter, lined up with the right edge of the header's content", async ({
  page,
}) => {
  await page.setViewportSize(WIDE_VIEWPORT);
  await page.goto('/fr/');
  /* With a language switcher, it is the header's last item: it ends at the page's right gutter. */
  const switcher = page.locator('header').getByRole('group', { name: 'Langue', exact: true });
  const logo = footerLogoText(page);
  const copyright = copyrightLine(page);
  const note = footerNote(page);
  await expect(switcher).toBeVisible();
  await expect(logo).toHaveText('| E ||| | X |||');
  await expect(copyright).toBeVisible();
  await expect(note).toBeVisible();

  /* On the same line: the middle of the note's box lies within the logo's box and the © line's box. */
  const noteBox = (await note.boundingBox())!;
  const noteMiddle = noteBox.y + noteBox.height / 2;
  for (const [name, box] of [
    ['footer logo', (await logo.boundingBox())!],
    ['© line', (await copyright.boundingBox())!],
  ] as const) {
    expect(noteMiddle, `middle of the footer note against the top of the ${name} (${box.y} px)`).toBeGreaterThanOrEqual(
      box.y,
    );
    expect(
      noteMiddle,
      `middle of the footer note against the bottom of the ${name} (${box.y + box.height} px)`,
    ).toBeLessThanOrEqual(box.y + box.height);
  }

  const switcherBox = (await switcher.boundingBox())!;
  const noteEnd = await lastCharacterRight(note);
  /* Compared with a 1 px tolerance: rendered box positions may carry sub-pixel rounding. */
  expect(
    Math.abs(noteEnd - (switcherBox.x + switcherBox.width)),
    `footer note ends at ${noteEnd} px, header content at ${switcherBox.x + switcherBox.width} px`,
  ).toBeLessThanOrEqual(1);
});

test('the footer displays the site logo followed by "© <current year> <site author>"', async ({ page }) => {
  await page.goto('/fr/');
  const year = new Date().getFullYear();
  const footer = page.locator('footer');
  await expect(footer).toHaveText(new RegExp(`\\| E \\|\\|\\| \\| X \\|\\|\\|\\s*(—\\s*)?© ${year} Jean Exemple`));
});

test('screen readers do not read the decorative bars of the footer logo', async ({ page }) => {
  await page.goto('/fr/');
  const year = new Date().getFullYear();
  const accessibilityTree = await page.locator('footer').ariaSnapshot();
  expect(accessibilityTree).toContain(`© ${year} Jean Exemple`);
  expect(accessibilityTree).not.toContain('|');
});

test("the footer logo is plain footer text: in the header logo's font, with the size, letter-spacing, color and weight of the © line, and no bold bar", async ({
  page,
}) => {
  await page.goto('/fr/');
  const headerLogo = headerLogoText(page);
  const logo = footerLogoText(page);
  const copyright = copyrightLine(page);
  await expect(headerLogo).toHaveText('| E ||| | X |||');
  await expect(logo).toHaveText('| E ||| | X |||');
  await expect(copyright).toBeVisible();

  const [copyrightStyle] = await textPieceStyles(copyright);
  const headerFontFamilies = new Set((await textPieceStyles(headerLogo)).map(({ fontFamily }) => fontFamily));
  expect(headerFontFamilies.size).toBe(1);
  const [headerFontFamily] = headerFontFamilies;

  /* Every piece of the footer logo's text, the bars included, looks like the © line, in the header logo's font. */
  const pieces = await textPieceStyles(logo);
  expect(pieces.length).toBeGreaterThan(0);
  expect(
    pieces.map(({ text, fontFamily, fontSize, letterSpacing, color }) => ({
      text,
      fontFamily,
      fontSize,
      letterSpacing,
      color,
    })),
  ).toEqual(
    pieces.map(({ text }) => ({
      text,
      fontFamily: headerFontFamily,
      fontSize: copyrightStyle.fontSize,
      letterSpacing: copyrightStyle.letterSpacing,
      color: copyrightStyle.color,
    })),
  );
  /* No character stands out in bold: each has the weight of the © line. */
  const visibleCharacters = [...'| E ||| | X |||'].filter((character) => character.trim() !== '');
  expect(await characterWeights(logo)).toEqual(
    visibleCharacters.map((character) => `${character} ${copyrightStyle.fontWeight}`),
  );
});

test("on every page but the home page, the footer has a link back to the home page of its language; the home page's footer has none", async ({
  page,
}) => {
  /* The link's arrow may be decorative: its name is the word alone, or the word after the arrow. */
  const homeLinkNames = { fr: /^(←\s*)?Accueil$/, en: /^(←\s*)?Home$/ };
  for (const { url, lang } of [
    { url: '/fr/realisations/', lang: 'fr' },
    { url: '/en/work/', lang: 'en' },
    { url: '/fr/realisations/horloge-astronomique/', lang: 'fr' },
    { url: '/en/work/astronomical-clock/', lang: 'en' },
    { url: '/fr/page-longue/', lang: 'fr' },
  ] as const) {
    await page.goto(url);
    const homeLink = page.locator('footer').getByRole('link', { name: homeLinkNames[lang] });
    await expect(homeLink, `footer home link on ${url}`).toBeVisible();
    await expect(homeLink, `footer home link on ${url}`).toHaveAttribute('href', `/${lang}/`);
  }

  for (const lang of ['fr', 'en'] as const) {
    await page.goto(`/${lang}/`);
    await expect(
      page.locator('footer').getByRole('link', { name: homeLinkNames[lang] }),
      `footer home link on /${lang}/`,
    ).toHaveCount(0);
  }
});

test("on a French page, the footer shows a link for each entry of the site's French footer menu, with its name, and following it opens its page", async ({
  page,
  baseURL,
}) => {
  /* The example site's French footer menu holds one entry, leading to a plain content page. */
  const entry = { name: 'Mentions légales', href: '/fr/mentions-legales/' };
  for (const url of ['/fr/', '/fr/realisations/', '/fr/page-longue/']) {
    await page.goto(url);
    const link = page.locator('footer').getByRole('link', { name: entry.name, exact: true });
    await expect(link, `footer "${entry.name}" link on ${url}`).toBeVisible();
    await expect(link, `footer "${entry.name}" link on ${url}`).toHaveAttribute('href', entry.href);
  }

  /* Following the link, from the last page, opens the entry's page: it exists, it is not the error page. */
  const target = new URL(entry.href, baseURL).href;
  const response = page.waitForResponse(
    (received) => received.url() === target && received.request().isNavigationRequest(),
  );
  await page.locator('footer').getByRole('link', { name: entry.name, exact: true }).click();
  expect((await response).status()).toBe(200);
  await expect(page).toHaveURL(target);
});

test("on an English page, the footer shows the entry of the site's English footer menu, with its name, not the French one, and following it opens its page", async ({
  page,
  baseURL,
}) => {
  /* The example site's English footer menu holds one entry, leading to the English plain content page. */
  const entry = { name: 'Legal notice', href: '/en/legal-notice/' };
  for (const url of ['/en/', '/en/work/']) {
    await page.goto(url);
    const footer = page.locator('footer');
    const link = footer.getByRole('link', { name: entry.name, exact: true });
    await expect(link, `footer "${entry.name}" link on ${url}`).toBeVisible();
    await expect(link, `footer "${entry.name}" link on ${url}`).toHaveAttribute('href', entry.href);
    await expect(
      footer.getByRole('link', { name: 'Mentions légales', exact: true }),
      `French footer menu entry on ${url}`,
    ).toHaveCount(0);
  }

  /* Following the link, from the last page, opens the entry's page: it exists, it is not the error page. */
  const target = new URL(entry.href, baseURL).href;
  const response = page.waitForResponse(
    (received) => received.url() === target && received.request().isNavigationRequest(),
  );
  await page.locator('footer').getByRole('link', { name: entry.name, exact: true }).click();
  expect((await response).status()).toBe(200);
  await expect(page).toHaveURL(target);
});

test("on the page a footer menu entry leads to, in French and in English, that entry's footer link is marked as the current page; on other pages it is not", async ({
  page,
}) => {
  /* The example site's footer menus hold one entry per language, leading to its plain content page. */
  for (const { url, name, current } of [
    { url: '/fr/mentions-legales/', name: 'Mentions légales', current: true },
    { url: '/fr/', name: 'Mentions légales', current: false },
    { url: '/fr/realisations/', name: 'Mentions légales', current: false },
    { url: '/en/legal-notice/', name: 'Legal notice', current: true },
    { url: '/en/work/', name: 'Legal notice', current: false },
  ]) {
    await page.goto(url);
    const link = page.locator('footer').getByRole('link', { name, exact: true });
    await expect(link, `footer "${name}" link on ${url}`).toBeVisible();
    if (current) await expect(link, `footer "${name}" link on ${url}`).toHaveAttribute('aria-current', 'page');
    else await expect(link, `footer "${name}" link on ${url}`).not.toHaveAttribute('aria-current');
  }
});

test.describe('site whose home pages are not written', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITH_UNWRITTEN_HOME_PAGES);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test("when a language's home page is not written (render = 'never' or 'link'), the footer of its other pages has no link back to it", async ({
    page,
    context,
  }) => {
    await serveSite(context, SITE_WITH_UNWRITTEN_HOME_PAGES, siteDirectory);
    /* Same names as the link of the site whose home pages are written. */
    const homeLinkNames = { fr: /^(←\s*)?Accueil$/, en: /^(←\s*)?Home$/ };
    for (const { url, lang } of [
      { url: '/fr/realisations/', lang: 'fr' },
      { url: '/fr/realisations/horloge-astronomique/', lang: 'fr' },
      { url: '/fr/page-longue/', lang: 'fr' },
      { url: '/en/work/', lang: 'en' },
      { url: '/en/work/astronomical-clock/', lang: 'en' },
    ] as const) {
      await page.goto(`${SITE_WITH_UNWRITTEN_HOME_PAGES.origin}${url}`);
      const footer = page.locator('footer');
      /* The page and its footer are displayed… */
      await expect(copyrightLine(page), `footer on ${url}`).toBeVisible();
      /* …without a link to the home page, which does not exist. */
      const homeLink = footer.getByRole('link', { name: homeLinkNames[lang] });
      await expect(homeLink, `footer home link on ${url}`).toHaveCount(0);
    }
  });
});

test.describe('site that declares no footer menu', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITHOUT_FOOTER_MENU);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('when the site declares no footer menu, the footer holds no extra link, list or navigation: only the logo, the © line, the footer note and, but on the home page, the home link', async ({
    page,
    context,
  }) => {
    await serveSite(context, SITE_WITHOUT_FOOTER_MENU, siteDirectory);
    for (const { url, homeLink } of [
      { url: '/fr/', homeLink: false },
      { url: '/fr/realisations/', homeLink: true },
    ]) {
      await page.goto(`${SITE_WITHOUT_FOOTER_MENU.origin}${url}`);
      const footer = page.locator('footer');
      /* The footer shows what it shows without a footer menu… */
      await expect(footerLogoText(page), `footer logo on ${url}`).toHaveText('| E ||| | X |||');
      await expect(copyrightLine(page), `footer © line on ${url}`).toBeVisible();
      await expect(footerNote(page), `footer note on ${url}`).toBeVisible();
      /* …and nothing for the menu it lacks: no navigation, no list, no link but the home link. */
      await expect(footer.getByRole('navigation'), `footer navigation on ${url}`).toHaveCount(0);
      await expect(footer.getByRole('list'), `footer list on ${url}`).toHaveCount(0);
      const links = footer.getByRole('link');
      if (homeLink) {
        await expect(links, `footer links on ${url}`).toHaveCount(1);
        await expect(links, `footer home link on ${url}`).toHaveAttribute('href', '/fr/');
      } else {
        await expect(links, `footer links on ${url}`).toHaveCount(0);
      }
    }
  });
});

test("on a page shorter than the screen, the error page, the footer sits at the bottom of the screen, not right below the page's content", async ({
  page,
}) => {
  /* Run on every project, at its own window size: a phone's and a desktop's. */
  await page.goto('/fr/page-qui-n-existe-pas/');
  await expect(footerNote(page)).toBeVisible();

  const viewportHeight = await page.evaluate(() => window.innerHeight);
  /* The page is shorter than the screen: the whole of it fits without scrolling. */
  const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  expect(pageHeight, `page height against the screen height (${viewportHeight} px)`).toBeLessThanOrEqual(
    viewportHeight + 1,
  );

  /* Compared with a 1 px tolerance: rendered box positions may carry sub-pixel rounding. */
  const footerBox = (await page.locator('footer').boundingBox())!;
  const footerBottom = footerBox.y + footerBox.height;
  expect(
    Math.abs(footerBottom - viewportHeight),
    `footer ends at ${footerBottom} px, the screen at ${viewportHeight} px`,
  ).toBeLessThanOrEqual(1);
});

test('the footer displays the site footer note in the page language', async ({ page }) => {
  await page.goto('/fr/');
  const frenchFooter = page.locator('footer');
  await expect(frenchFooter).toContainText('Horloger de démonstration');
  await expect(frenchFooter).not.toContainText('Sample clockmaker');

  await page.goto('/en/');
  const englishFooter = page.locator('footer');
  await expect(englishFooter).toContainText('Sample clockmaker');
  await expect(englishFooter).not.toContainText('Horloger de démonstration');
});
