import { test, expect, type Locator, type Page } from '@playwright/test';
import {
  EXAMPLE_SITE_UNDER_PORTFOLIO,
  SITE_UNDER_PORTFOLIO_WITH_A_URL_FROM_THE_ROOT,
  SITE_UNDER_PORTFOLIO_WITH_A_URL_STARTING_WITH_THE_SUBPATH,
  SITE_WITHOUT_HERO,
  SITE_WITH_ANOTHER_HERO,
  SITE_WITH_A_BUTTON_WITHOUT_DESTINATION,
  SITE_WITH_A_BUTTON_WITHOUT_LABEL,
  SITE_WITH_A_BUTTON_WITH_URL_AND_PAGE_REF,
  SITE_WITH_A_BUTTON_WITH_URL_AND_EMPTY_PAGE_REF,
  SITE_WITH_A_BUTTON_WITH_URL_AND_FALSE_PAGE_REF,
  SITE_WITH_A_HERO_WITHOUT_AUTHOR,
  SITE_WITH_A_HERO_TAGLINE_AS_A_TEXT,
  SITE_WITH_A_HERO_TAGLINE_AS_AN_EMPTY_TEXT,
  SITE_WITH_A_HERO_TAGLINE_AS_FALSE,
  SITE_WITH_A_HERO_STACK_AS_A_TEXT,
  SITE_WITH_A_HERO_TITLE_AS_A_LIST,
  SITE_WITH_A_HERO_WITH_LONG_WORDS,
  SITE_WITH_A_HERO_WITHOUT_TITLE,
  SITE_WITH_A_HERO_WITHOUT_CLIENTS,
  SITE_WITH_A_LONG_MENU,
  SITE_WITH_A_PAGE_REF_AS_AN_EMPTY_LIST,
  SITE_WITH_A_PAGE_REF_AS_AN_EMPTY_TABLE,
  SITE_WITH_A_PAGE_REF_AS_FALSE,
  SITE_WITH_A_PAGE_REF_AS_NUMBER,
  SITE_WITH_A_PAGE_REF_AS_TABLE,
  SITE_WITH_A_PAGE_REF_AS_ZERO,
  SITE_WITH_A_PAGE_REF_NOT_FOUND,
  SITE_WITH_A_PAGE_REF_TO_AN_UNPUBLISHED_PAGE,
  SITE_WITH_A_PAGE_REF_TO_A_LINK_ONLY_PAGE,
  SITE_WITH_A_PAGE_REF_WITH_A_LEADING_TAB,
  SITE_WITH_A_PAGE_REF_WITH_A_TRAILING_SPACE,
  SITE_WITH_A_SINGLE_LANGUAGE,
  SITE_WITH_A_WHITESPACE_ONLY_PAGE_REF,
  SITE_WITH_AN_EMPTY_PAGE_REF,
  SITE_WITH_AN_ENGLISH_HOME_PAGE_REF_NOT_FOUND,
  SITE_WITH_AN_ENGLISH_HOME_WITH_BAD_BUTTONS,
  SITE_WITH_AN_ENGLISH_HOME_WITH_A_TAGLINE_AND_BUTTONS_NOT_AS_LISTS,
  SITE_WITH_OTHER_CLIENTS,
  SITE_WITH_A_PAGE_REF_AS_TABLE_ON_THE_SECOND_BUTTON,
  SITE_WITH_AN_EMPTY_PAGE_REF_ON_THE_SECOND_BUTTON,
  SITE_WITH_A_PAGE_REF_WITH_A_TRAILING_SPACE_ON_THE_SECOND_BUTTON,
  SITE_WITH_A_PAGE_REF_TO_AN_UNPUBLISHED_PAGE_ON_THE_SECOND_BUTTON,
  SITE_WITH_A_FIRST_BUTTON_WITH_URL_AND_PAGE_REF,
  SITE_WITH_A_FIRST_BUTTON_WITHOUT_DESTINATION,
  SITE_WITH_A_FIRST_BUTTON_WITHOUT_LABEL,
  SITE_WITH_HERO_BUTTONS_AS_NAMED_TABLES,
  SITE_WITH_A_HERO_BUTTON_AS_A_SINGLE_TABLE,
  SITE_WITH_HERO_BUTTONS_AS_AN_EMPTY_TEXT,
  SITE_WITH_HERO_BUTTONS_AS_FALSE,
  SITE_WITH_CLIENTS_AND_WORK_UNDER_HERO_BUTTONS,
  SITE_WITH_A_TEXT_AS_THE_SECOND_HERO_BUTTON,
  SITE_WITH_HERO_BUTTON_URLS_AS_A_NUMBER_AND_A_TABLE,
  SITE_WITH_HERO_BUTTON_LABELS_AS_A_NUMBER_AND_A_TABLE,
  SITE_WITH_HERO_BUTTON_LABELS_WITH_A_LEADING_AND_A_TRAILING_SPACE,
  SITE_WITH_A_SECOND_HERO_BUTTON_WITH_A_WHITESPACE_ONLY_LABEL,
  SITE_WITH_A_SECOND_HERO_BUTTON_WITH_AN_EMPTY_LABEL,
  SITE_WITH_A_SECOND_HERO_BUTTON_WITH_A_LABEL_LEFT_BLANK_IN_YAML,
  SITE_WITH_HERO_BUTTON_URLS_EMPTY_AND_WHITESPACE_ONLY,
  SITE_WITH_A_SECOND_HERO_BUTTON_WITH_AN_EMPTY_URL_AND_A_PAGE_REF,
  SITE_WITH_HERO_BUTTONS_WITH_A_URL_NEXT_TO_A_WRONG_PAGE_REF,
  SITE_WITH_A_SECOND_HERO_BUTTON_WITH_A_NULL_PAGE_REF,
  SITE_WITH_A_SECOND_HERO_BUTTON_WITH_A_NULL_URL,
  SITE_WITH_A_HERO_BUTTON_TO_A_PAGE_WITH_A_BUILD_PARAM_AS_TEXT,
  SITE_WITH_HERO_BUTTON_URLS_AS_FALSE_ZERO_AND_AN_EMPTY_LIST,
  SITE_WITH_HERO_BUTTON_URLS_AS_A_NUMBER_AND_A_TABLE_NEXT_TO_A_PAGE_REF,
  SITE_WITH_HERO_BUTTON_URLS_WITH_A_LEADING_SPACE_AND_A_TRAILING_TAB,
  SITE_WITH_HERO_BUTTON_URLS_WITH_A_LEADING_SPACE_AND_A_TRAILING_TAB_NEXT_TO_A_PAGE_REF,
  SITE_WITH_THE_HERO_STACK_UNDER_THE_LAST_HERO_BUTTON,
  SITE_WITH_A_MISSPELLED_KEY_IN_THE_SECOND_HERO_BUTTON,
  SITE_WITH_THE_HERO_TAGLINE_UNDER_THE_LAST_HERO_BUTTON,
  SITE_WITH_THE_HERO_TITLE_UNDER_THE_LAST_HERO_BUTTON,
  SITE_WITH_HERO_BUTTON_KEYS_WRITTEN_IN_ANOTHER_CASE,
  SITE_WITH_A_HERO_BUTTON_PAGE_REF_WRITTEN_IN_LOWERCASE,
  SITE_WITH_A_HERO_BUTTON_ONLY_LINKED_BY_A_CAPITALIZED_PAGE_REF,
  SITE_WITH_A_HERO_BUTTON_LABEL_WRITTEN_CAPITALIZED,
  SITE_WITH_A_HERO_BUTTON_ONLY_LINKED_BY_A_CAPITALIZED_URL,
  TEMPLATE_EXECUTION_ERROR,
  type BuildAttempt,
  type BuiltSite,
  buildSite,
  languageCodePattern,
  removeDirectory,
  runBuildTestsInOneProjectOnly,
  serveSite,
  tryToBuildSite,
} from './helpers/built-site';
import { clientBandBox, clientList } from './helpers/clients';
import { colorComponents, contrastRatio, isLargeText, textContrast } from './helpers/colors';
import { stopClockBeforeLoad } from './helpers/clock';
import { ONLY_OWN_SCRIPTS_POLICY, serveWithContentSecurityPolicy } from './helpers/content-security-policy';
import { blockRequests, fontFilesUrl, holdRequests, themeScriptUrl } from './helpers/held-requests';
import { heroRegion } from './helpers/hero';
import { tabUntilFocused } from './helpers/keyboard';
import { clickOrTap, middleOfFirstLine } from './helpers/pointer';
import {
  type Rectangle,
  bandsWithoutDrawnPixels,
  meanLuminanceGainedInRectangle,
  brightnessKeptUnderLayerInRectangle,
  canvasOpacityOverBackgroundAt,
  drawnStrokesInRectangle,
  extentOfDrawnTicks,
  pixelsChangedPerColumnInRectangle,
  pixelsNotOfBackgroundPerRow,
} from './helpers/pixels';
import { SIGNS, displayedText, effectiveOpacity, textOnScreen } from './helpers/text-on-screen';

/* Checks that each tagline line is visible in the area, and that each one starts below the
   previous one, in the given order. */
async function expectLinesInOrder(main: Locator, lines: string[]) {
  for (const line of lines) {
    await expect(main.getByText(line)).toBeVisible();
  }
  /* On-screen position of the start and end of each line, however the template separates
     them. A long line may itself wrap on a phone: the start of a line is compared to the end
     of the previous one. */
  const positions = await main.evaluate((root, texts) => {
    return texts.map((text) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const start = (node.textContent ?? '').indexOf(text);
        if (start === -1) continue;
        const range = document.createRange();
        range.setStart(node, start);
        range.setEnd(node, start + text.length);
        const boxes = Array.from(range.getClientRects()).filter((box) => box.height > 0);
        const first = boxes[0];
        const last = boxes[boxes.length - 1];
        return { top: first.top, lastTop: last.top, lastHeight: last.height };
      }
      return null;
    });
  }, lines);
  for (let i = 1; i < lines.length; i++) {
    const previous = positions[i - 1];
    const current = positions[i];
    expect(previous, `line not found: ${lines[i - 1]}`).not.toBeNull();
    expect(current, `line not found: ${lines[i]}`).not.toBeNull();
    expect(current!.top - previous!.lastTop, `"${lines[i]}" starts below "${lines[i - 1]}"`).toBeGreaterThanOrEqual(
      previous!.lastHeight / 2,
    );
  }
}

/* Components of a computed color, rounded so that colors compare exactly: red, green and blue
   to the unit, alpha to the hundredth. */
function roundedColorComponents(color: string) {
  const { red, green, blue, alpha } = colorComponents(color);
  return {
    red: Math.round(red),
    green: Math.round(green),
    blue: Math.round(blue),
    alpha: Math.round(alpha * 100) / 100,
  };
}

/* Computed styles that decide how a button looks: text color, background, underline, and
   border on each side. Colors as components. */
async function buttonStyle(button: Locator) {
  const { color, background, textDecoration, borders } = await button.evaluate((link) => {
    const style = getComputedStyle(link);
    const sides = ['top', 'right', 'bottom', 'left'] as const;
    return {
      color: style.color,
      background: style.backgroundColor,
      textDecoration: style.textDecorationLine,
      borders: sides.map((side) => ({
        side,
        width: style.getPropertyValue(`border-${side}-width`),
        style: style.getPropertyValue(`border-${side}-style`),
        color: style.getPropertyValue(`border-${side}-color`),
      })),
    };
  });
  return {
    color: roundedColorComponents(color),
    background: roundedColorComponents(background),
    textDecoration,
    borders: borders.map((border) => ({ ...border, color: roundedColorComponents(border.color) })),
  };
}

/* Text color of a button and color of its border on each side, as components. */
async function textAndBorderColors(button: Locator) {
  const { color, borders } = await buttonStyle(button);
  return {
    color,
    borders: borders.map(({ side, color: sideColor }) => ({ side, color: sideColor })),
  };
}

/* Displayed horizontal extent of an element, in px from the left edge of the window: the box
   of the element and that of its content (a text that is too long can overflow its box
   without widening it). */
async function displayedExtent(element: Locator): Promise<{ left: number; right: number }> {
  return element.evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const boxes = [el.getBoundingClientRect(), range.getBoundingClientRect()];
    return { left: Math.min(...boxes.map((b) => b.left)), right: Math.max(...boxes.map((b) => b.right)) };
  });
}

/* The hero opens the main content: its action buttons are, in order, the first
   links of the main content. They are looked up there, and not in the whole page, because
   the header has its own links, including a "Contact" one. */
function firstHeroButton(page: Page): Locator {
  return page.getByRole('main').getByRole('link').first();
}

function secondHeroButton(page: Page): Locator {
  return page.getByRole('main').getByRole('link').nth(1);
}

function mainContentHeading(page: Page): Locator {
  return page.getByRole('main').getByRole('heading', { level: 1 });
}

/* Expects the main content heading of the French home page to show the author name and the
   professional title within `timeout`. Each check's message is the text, followed by
   "visible <condition>" when a condition is given. */
async function expectHeroNameAndTitle(
  page: Page,
  { timeout, condition }: { timeout: number; condition?: string },
): Promise<void> {
  const mainHeading = mainContentHeading(page);
  for (const text of ['Jean Exemple', 'Horloger indépendant']) {
    const message = condition === undefined ? text : `${text} visible ${condition}`;
    await expect(mainHeading.getByText(text, { exact: true }), message).toBeVisible({ timeout });
  }
}

/* Waits until the hero heading shows the name and the title in clear. Until then, the decoding
   replaces the elements that hold them, which could vanish between finding a box and reading
   it: a test that measures them on a running clock waits for this first. */
async function waitForHeroHeadingInClear(page: Page): Promise<void> {
  await expect
    .poll(() => textOnScreen(mainContentHeading(page)), 'the name and the title in clear')
    .toBe('Jean Exemple Horloger indépendant'.replace(/\s+/g, ''));
}

/* The two desktop windows the hero's layout is checked at: a wide one, 1280 × 900, and one
   768 px wide, 768 × 1024, where the desktop spacing starts. */
const DESKTOP_VIEWPORTS = [
  { width: 1280, height: 900 },
  { width: 768, height: 1024 },
];

/* The windows tall enough to leave the hero free space around its text, where its height is
   checked against the header's: a tall phone window, 412 × 1100, and the two desktop windows. */
const TALL_VIEWPORTS = [{ width: 412, height: 1100 }, ...DESKTOP_VIEWPORTS];

/* Sizes the window to `viewport`, then opens the French home page and waits for its fonts: that
   of the example site, or of the test site served at `origin`. */
async function openHomeAt(page: Page, viewport: { width: number; height: number }, origin = ''): Promise<void> {
  await page.setViewportSize(viewport);
  await page.goto(`${origin}/fr/`);
  await page.evaluate(() => document.fonts.ready);
}

/* The y, in the window, of the bottom edge of the lowest of `buttons`' boxes. */
async function bottomOfButtons(buttons: Locator[]): Promise<number> {
  return Math.max(
    ...(await Promise.all(
      buttons.map(async (button) => {
        const box = (await button.boundingBox())!;
        return box.y + box.height;
      }),
    )),
  );
}

/* The open home page's hero, with its main heading and its two buttons, all three checked
   visible in the window of the given `size`. */
async function heroHeadingAndButtons(
  page: Page,
  size: string,
): Promise<{ hero: Locator; heading: Locator; buttons: Locator[] }> {
  const hero = heroRegion(page);
  const heading = hero.getByRole('heading', { level: 1 });
  const buttons = [
    hero.getByRole('link', { name: 'Voir les réalisations' }),
    hero.getByRole('link', { name: 'Contact' }),
  ];
  await expect(heading, `heading at ${size}`).toBeVisible();
  for (const button of buttons) await expect(button, `button at ${size}`).toBeVisible();
  return { hero, heading, buttons };
}

/* The height the open home page's hero must have in a window of `viewport` tall enough for its
   content, the window height minus the header height, with that header height. Page scrolled
   to the top: the hero starts right below the header. Checks first that the window is tall
   enough: the hero's text, from the top of its `heading` to the bottom of its `buttons`,
   leaves at least 150 px of free height, so the content does not set the hero's height. */
async function heightBelowHeader(
  page: Page,
  viewport: { width: number; height: number },
  { heading, buttons }: { heading: Locator; buttons: Locator[] },
  size: string,
): Promise<{ expectedHeight: number; headerHeight: number }> {
  const headerBox = (await page.locator('header').boundingBox())!;
  const expectedHeight = viewport.height - headerBox.height;
  const textHeight = (await bottomOfButtons(buttons)) - (await heading.boundingBox())!.y;
  expect(
    textHeight,
    `at ${size}, height of the hero's text, against ${Math.round(expectedHeight)} px`,
  ).toBeLessThanOrEqual(expectedHeight - 150);
  return { expectedHeight, headerHeight: headerBox.height };
}

/* Checks that the open home page's hero, which declares clients, in a window of `viewport` tall
   enough for its content, ends exactly where the client band begins, without passing under it:
   its bottom edge meets the band's top edge, within 1 px. And that the first screen fills the
   window below the header, which a wrong header height would break: the edge named by
   `endsAtWindowBottom` meets the window's bottom edge, within 1 px. With JavaScript, the band's
   bottom edge, the hero and the band filling the window together; without it, the hero's
   bottom edge, the hero alone filling the window and the band starting below the fold. Returns
   the band's box, null when no strip holds the list, and the hero's buttons. */
async function expectHeroToEndAtClientBand(
  page: Page,
  viewport: { width: number; height: number },
  size: string,
  endsAtWindowBottom: 'band' | 'hero' = 'band',
): Promise<{ band: { top: number; bottom: number } | null; buttons: Locator[] }> {
  const { hero, heading, buttons } = await heroHeadingAndButtons(page, size);
  await heightBelowHeader(page, viewport, { heading, buttons }, size);
  const band = await clientBandBox(page);
  expect.soft(band, `at ${size}, a strip holding the list "Ils me font confiance" spans the page width`).not.toBeNull();
  if (!band) return { band, buttons };
  const heroBox = (await hero.boundingBox())!;
  const heroBottom = heroBox.y + heroBox.height;
  expect
    .soft(
      Math.abs(heroBottom - band.top),
      `at ${size}, bottom of the hero (${heroBottom} px) against the top of the client band (${band.top} px)`,
    )
    .toBeLessThanOrEqual(1);
  const [name, bottom] = endsAtWindowBottom === 'band' ? ['the client band', band.bottom] : ['the hero', heroBottom];
  expect
    .soft(
      Math.abs(bottom - viewport.height),
      `at ${size}, bottom of ${name} (${bottom} px) against the bottom of the window (${viewport.height} px)`,
    )
    .toBeLessThanOrEqual(1);
  return { band, buttons };
}

test('on the French home page, the main heading shows the author name, then the professional title on a new line below it', async ({
  page,
}) => {
  await page.goto('/fr/');
  const mainHeading = mainContentHeading(page);
  /* The name comes from params.author, the title from the front matter of
     exampleSite/content/_index.fr.md, [params.hero] block, title key. DOM text, as written there:
     the uppercase display is up to CSS. */
  await expect(mainHeading).toHaveText(/^\s*Jean Exemple/);
  await expect(mainHeading).toHaveText(/^\s*Jean Exemple\s*Horloger indépendant\s*$/);
  /* On a new line: the professional title starts at least half a line below the name. */
  const professionalTitle = mainHeading.getByText('Horloger indépendant', { exact: true });
  await expect(professionalTitle).toBeVisible();
  await waitForHeroHeadingInClear(page);
  const mainHeadingBox = await mainHeading.boundingBox();
  const professionalTitleBox = await professionalTitle.boundingBox();
  expect(professionalTitleBox!.y - mainHeadingBox!.y).toBeGreaterThanOrEqual(professionalTitleBox!.height / 2);
});

test('on the French home page, the hero heading decodes: right after load, its author name and professional title are scrambled, and 1.5 s later both are in clear', async ({
  page,
}) => {
  /* Animations are allowed, and time stands still from before the page loads, until the
     test advances it: animation frames and timers then run as they would in that time. */
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await stopClockBeforeLoad(page);
  await page.goto('/fr/');
  const mainHeading = mainContentHeading(page);
  await expect(mainHeading).toHaveCount(1);
  /* What the visitor sees in the heading, whitespace excluded: the name, from params.author,
     and the title, from the [params.hero] block of exampleSite/content/_index.fr.md. */
  const inClear = 'Jean Exemple Horloger indépendant'.replace(/\s+/g, '');
  /* Right after load, none of their letters is shown: one sign in place of each one. */
  const shown = await textOnScreen(mainHeading);
  expect(Array.from(shown), `"${shown}" shows one sign per letter of the name and the title`).toHaveLength(
    Array.from(inClear).length,
  );
  for (const character of Array.from(shown)) {
    expect(SIGNS, `"${character}", shown in "${shown}" right after load, is one of the signs`).toContain(character);
  }
  /* Design reference: the name and the title decode in about 1.1 s at most, both starting at
     load, so both are in clear well before 1.5 s, and stay so. */
  await page.clock.runFor(1500);
  expect(await textOnScreen(mainHeading), '1.5 s after load').toBe(inClear);
  await page.clock.runFor(2500);
  expect(await textOnScreen(mainHeading), '4 s after load').toBe(inClear);
});

test('on the French home page, the hero displays the tagline, one line per entry: the three lines, in order, each below the previous one', async ({
  page,
}) => {
  await page.goto('/fr/');
  const main = page.getByRole('main');
  /* The tagline comes from the front matter of exampleSite/content/_index.fr.md, [params.hero]
     block, tagline key (a list of strings, one per line). */
  const lines = [
    'Montres mécaniques sur mesure — 20 ans d’atelier.',
    'Conception, réparation et entretien',
    'de pendules et de montres anciennes.',
  ];
  await expectLinesInOrder(main, lines);
});

test('on the French home page, the hero displays the stack on one line, entries separated by "·"', async ({ page }) => {
  await page.goto('/fr/');
  const main = page.getByRole('main');
  /* The stack comes from the front matter of exampleSite/content/_index.fr.md, [params.hero]
     block, stack key (a list of strings: 'Laiton', 'Acier', 'Rubis', 'Émail'). They are
     displayed in one piece, separated by a middle dot surrounded by spaces. */
  await expect(main.getByText('Laiton · Acier · Rubis · Émail', { exact: true })).toBeVisible();
});

test('on the French home page, the hero’s stack contrasts at least 4.5:1 with the ink background behind it', async ({
  page,
}) => {
  await page.goto('/fr/');
  const stack = heroRegion(page).getByText('Laiton · Acier · Rubis · Émail', { exact: true });
  await expect(stack).toBeVisible();
  /* WCAG AA for normal text: 4.5:1. */
  const { color, ratio } = await textContrast(stack);
  expect(ratio, `contrast of the stack (${color}) with what is behind it`).toBeGreaterThanOrEqual(4.5);
});

test('on phone as on desktop, the French home page’s professional title contrasts at least 4.5:1 with the ink behind it, or 3:1 when it is large text', async ({
  page,
}) => {
  await page.goto('/fr/');
  /* Measured once decoded: until then, the decoding replaces the elements that hold it. */
  await waitForHeroHeadingInClear(page);
  const title = mainContentHeading(page).getByText('Horloger indépendant', { exact: true });
  await expect(title).toBeVisible();
  const { fontSize, fontWeight } = await title.evaluate((el) => {
    const style = getComputedStyle(el);
    return { fontSize: parseFloat(style.fontSize), fontWeight: parseFloat(style.fontWeight) };
  });
  /* WCAG AA: 4.5:1 for normal text, 3:1 for large text. */
  const large = isLargeText(fontSize, fontWeight);
  const { color, ratio } = await textContrast(title);
  expect(
    ratio,
    `contrast of the professional title (${color}, ${fontSize}px, weight ${fontWeight}, ${large ? 'large' : 'normal'} text) with what is behind it`,
  ).toBeGreaterThanOrEqual(large ? 3 : 4.5);
});

test('on the French home page, the first hero button, "Voir les réalisations", leads to the French Réalisations page', async ({
  page,
}) => {
  await page.goto('/fr/');
  /* The buttons come from the front matter of exampleSite/content/_index.fr.md,
     [[params.hero.actions]] blocks; the first one has pageRef = '/work'. */
  const firstButton = firstHeroButton(page);
  await expect(firstButton).toHaveText('Voir les réalisations');
  await expect(firstButton).toHaveAttribute('href', '/fr/realisations/');
  await firstButton.click();
  await expect(page).toHaveURL('/fr/realisations/');
});

test('on the French home page, the first hero button displays an arrow "→" after "Voir les réalisations", which screen readers do not read', async ({
  page,
}) => {
  await page.goto('/fr/');
  /* On screen, the arrow follows the label; the accessible name of the link stays the label
     alone. */
  const firstButton = firstHeroButton(page);
  await expect(firstButton).toHaveAccessibleName('Voir les réalisations');
  expect(await displayedText(firstButton)).toMatch(/^Voir les réalisations ?→$/);
});

test('the first hero button is filled, the second outlined', async ({ page }) => {
  await page.goto('/fr/');
  const firstButton = firstHeroButton(page);
  const secondButton = secondHeroButton(page);
  await expect(firstButton).toHaveText(/^\s*Voir les réalisations/);
  await expect(secondButton).toHaveText('Contact');
  const first = await buttonStyle(firstButton);
  const second = await buttonStyle(secondButton);
  /* Filled: an opaque background. */
  expect(first.background.alpha, 'opacity of the first button’s background').toBe(1);
  /* …that stands out from the page: at least the 3:1 contrast WCAG asks of a control. */
  const pageBackground = colorComponents(
    await page.locator('body').evaluate((body) => getComputedStyle(body).backgroundColor),
  );
  expect(
    contrastRatio(first.background, pageBackground),
    'contrast between the first button’s background and the page',
  ).toBeGreaterThanOrEqual(3);
  expect(first.textDecoration, 'underline of the first button').toBe('none');
  const firstFamily = await firstButton.evaluate((el) =>
    getComputedStyle(el).fontFamily.split(',')[0].trim().replace(/["']/g, ''),
  );
  expect(firstFamily, 'font family of the first button').toBe('IBM Plex Mono');
  /* Outlined: no background, a visible border on all four sides. */
  expect(second.background.alpha, 'opacity of the second button’s background').toBe(0);
  expect(second.textDecoration, 'underline of the second button').toBe('none');
  for (const { side, width, style, color } of second.borders) {
    expect.soft(parseFloat(width), `width of the second button’s ${side} border`).toBeGreaterThan(0);
    expect.soft(style, `style of the second button’s ${side} border`).not.toMatch(/^(none|hidden)$/);
    expect.soft(color.alpha, `opacity of the second button’s ${side} border colour`).toBeGreaterThan(0);
  }
});

test('on the French home page, the second hero button, placed after "Voir les réalisations", is "Contact" and leads to #contact', async ({
  page,
}) => {
  await page.goto('/fr/');
  /* The buttons come from the front matter of exampleSite/content/_index.fr.md,
     [[params.hero.actions]] blocks; the second one has url = '#contact'. */
  await expect(firstHeroButton(page)).toHaveText('Voir les réalisations');
  const secondButton = secondHeroButton(page);
  await expect(secondButton).toHaveText('Contact');
  await expect(secondButton).toHaveAttribute('href', '#contact');
});

test('on phone as on desktop, the second hero button, "Contact", reached by keyboard turns accent-colored: text and border on all four sides', async ({
  page,
  browserName,
}) => {
  await page.goto('/fr/');
  /* Design reference: on keyboard focus, as on hover, text and border in accent #2A888D,
     opaque. Focus comes from the Tab key, as for a keyboard visitor. The colors are waited on
     to settle, in case a transition comes with the focus. */
  await expect(firstHeroButton(page)).toHaveText(/^\s*Voir les réalisations/);
  const secondButton = secondHeroButton(page);
  await expect(secondButton).toHaveText('Contact');
  await tabUntilFocused(secondButton, browserName);
  await expect(secondButton).toBeFocused();
  const accent = { red: 42, green: 136, blue: 141, alpha: 1 };
  await expect
    .poll(() => textAndBorderColors(secondButton), {
      message: 'style of the second button reached by keyboard',
    })
    .toEqual({
      color: accent,
      borders: (['top', 'right', 'bottom', 'left'] as const).map((side) => ({ side, color: accent })),
    });
});

test('on phone as on desktop, on a home page with clients, the hero starts right below the header and ends where the client band begins, which it does not cover, and the band, a strip spanning the page width from edge to edge, sits below the hero’s buttons, its bottom edge meeting the bottom of the window', async ({
  page,
}) => {
  await page.goto('/fr/');
  /* The hero groups the heading, the tagline, the stack and the buttons. */
  const hero = heroRegion(page);
  await expect(hero.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(hero.getByText('Montres mécaniques sur mesure — 20 ans d’atelier.')).toBeVisible();
  await expect(hero.getByText('Laiton · Acier · Rubis · Émail', { exact: true })).toBeVisible();
  await expect(hero.getByRole('link', { name: 'Voir les réalisations' })).toBeVisible();
  await expect(hero.getByRole('link', { name: 'Contact' })).toBeVisible();
  /* Page scrolled to the top: the top of the hero touches the bottom of the header. */
  const headerBox = (await page.locator('header').boundingBox())!;
  const heroBox = (await hero.boundingBox())!;
  const headerBottom = headerBox.y + headerBox.height;
  expect(Math.abs(heroBox.y - headerBottom), 'the top of the hero is right below the header').toBeLessThanOrEqual(1);

  /* The French home page declares clients: in a window tall enough for its content, the hero
     ends where the client band begins, and the band, the bottom strip of the first screen,
     full bleed in the design, ends at the window's bottom. The header is two rows on a phone
     and one row from 768 px wide: checked at a phone window and at both desktop ones. */
  for (const viewport of TALL_VIEWPORTS) {
    const size = `${viewport.width} × ${viewport.height}`;
    await openHomeAt(page, viewport);
    const { band, buttons } = await expectHeroToEndAtClientBand(page, viewport, size);
    if (!band) continue;
    /* The hero ending at the band does not keep its buttons out from under the band: they
       could overflow the hero. */
    const buttonsBottom = await bottomOfButtons(buttons);
    expect
      .soft(band.top, `at ${size}, top of the band against the bottom of the hero's buttons (${buttonsBottom} px)`)
      .toBeGreaterThanOrEqual(buttonsBottom);
  }
});

test('on phone as on desktop, the hero’s text block is centred vertically: the free space below that block is at least the one above it, and exceeds it by at most a tenth of the hero’s height', async ({
  page,
}) => {
  /* Windows set whatever the project's own window, all tall enough to leave the hero at least
     150 px of free height around its text, so the centring shows: the two desktop ones and
     three under 768 px wide. */
  const viewports = [
    ...DESKTOP_VIEWPORTS,
    { width: 375, height: 1000 },
    { width: 412, height: 1100 },
    { width: 767, height: 1024 },
  ];
  for (const viewport of viewports) {
    const size = `${viewport.width} × ${viewport.height}`;
    await openHomeAt(page, viewport);
    const { hero, heading, buttons } = await heroHeadingAndButtons(page, size);

    const heroBox = (await hero.boundingBox())!;
    const headingBox = (await heading.boundingBox())!;
    const buttonsBottom = await bottomOfButtons(buttons);
    expect(
      buttonsBottom - headingBox.y,
      `at ${size}, height of the hero's text, against a ${Math.round(heroBox.height)} px hero`,
    ).toBeLessThanOrEqual(heroBox.height - 150);

    /* The design sets the block a little above the exact middle, never below it, and not
       pushed towards the top of the hero. */
    const spaceAbove = headingBox.y - heroBox.y;
    const spaceBelow = heroBox.y + heroBox.height - buttonsBottom;
    const spaces = `free space above (${Math.round(spaceAbove)} px) and below (${Math.round(spaceBelow)} px) the text`;
    expect
      .soft(spaceBelow, `at ${size}, ${spaces}: the space below is at least the one above`)
      .toBeGreaterThanOrEqual(spaceAbove);
    expect
      .soft(spaceBelow - spaceAbove, `at ${size}, ${spaces}: how much more space there is below`)
      .toBeLessThanOrEqual(heroBox.height / 10);
  }
});

test('on a phone, under 768 px wide, when the hero’s content is taller than the room it has, its heading stays below the header and its buttons inside the hero: at 320 × 568 and at 667 × 375 (landscape)', async ({
  page,
}) => {
  /* The two phone windows, set here whatever the project's own window, are too short for the
     hero's text: from the top of its heading to the bottom of its buttons, it is taller than
     the window less the header, so the hero grows past the bottom of the window. */
  const SHORT_PHONE_VIEWPORTS = [
    { width: 320, height: 568 },
    { width: 667, height: 375 },
  ];
  for (const viewport of SHORT_PHONE_VIEWPORTS) {
    const size = `${viewport.width} × ${viewport.height}`;
    await openHomeAt(page, viewport);
    const { hero, heading, buttons } = await heroHeadingAndButtons(page, size);

    /* Page scrolled to the top: the header sits above the hero. */
    const headerBox = (await page.locator('header').boundingBox())!;
    const headerBottom = headerBox.y + headerBox.height;
    const room = viewport.height - headerBottom;
    const headingBox = (await heading.boundingBox())!;
    const buttonsBottom = await bottomOfButtons(buttons);
    expect(
      buttonsBottom - headingBox.y,
      `at ${size}, height of the hero's text, against ${Math.round(room)} px of window below the header`,
    ).toBeGreaterThan(room);

    const heroBox = (await hero.boundingBox())!;
    expect
      .soft(
        headingBox.y,
        `at ${size}, top of the heading, below the bottom of the header (${Math.round(headerBottom)} px)`,
      )
      .toBeGreaterThan(headerBottom);
    for (const button of buttons) {
      const box = (await button.boundingBox())!;
      expect
        .soft(
          box.y >= heroBox.y && box.y + box.height <= heroBox.y + heroBox.height,
          `at ${size}, button "${await button.textContent()}" inside the hero`,
        )
        .toBe(true);
    }
  }
});

test('on phone as on desktop, the hero content lines up on the left with the header logo', async ({ page }) => {
  await page.goto('/fr/');
  /* The logo is the header link named after the site title. */
  const logo = page.locator('header').getByRole('link', { name: 'Exemple', exact: true });
  await expect(logo).toBeVisible();
  const logoLeft = (await logo.boundingBox())!.x;
  /* The hero elements: name and professional title in the h1, tagline, stack and first
     button. */
  const main = page.getByRole('main');
  const mainHeading = mainContentHeading(page);
  const elements = {
    'author name (h1)': mainHeading,
    'professional title': mainHeading.getByText('Horloger indépendant', { exact: true }),
    'tagline': main.getByText('Montres mécaniques sur mesure — 20 ans d’atelier.'),
    'stack': main.getByText('Laiton · Acier · Rubis · Émail', { exact: true }),
    'first button': firstHeroButton(page),
  };
  await expect(elements['first button']).toHaveText(/^\s*Voir les réalisations/);
  await waitForHeroHeadingInClear(page);
  for (const [name, element] of Object.entries(elements)) {
    await expect(element, name).toBeVisible();
    const box = (await element.boundingBox())!;
    expect
      .soft(Math.abs(box.x - logoLeft), `left edge of the ${name} (${box.x} px) against the logo’s (${logoLeft} px)`)
      .toBeLessThanOrEqual(1);
  }
});

test('on a phone, the hero fits within the screen width: no horizontal scrolling, name, title, tagline, stack and buttons fully visible', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'phone-specific behavior');
  await page.goto('/fr/');
  const width = page.viewportSize()!.width;

  const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(pageWidth, 'no horizontal scrolling').toBeLessThanOrEqual(width);

  /* The hero elements: name and professional title in the h1, the three tagline lines, the
     stack and the two buttons. */
  const main = page.getByRole('main');
  const mainHeading = mainContentHeading(page);
  const elements = {
    'author name (h1)': mainHeading,
    'professional title': mainHeading.getByText('Horloger indépendant', { exact: true }),
    'tagline, line 1': main.getByText('Montres mécaniques sur mesure — 20 ans d’atelier.'),
    'tagline, line 2': main.getByText('Conception, réparation et entretien'),
    'tagline, line 3': main.getByText('de pendules et de montres anciennes.'),
    'stack': main.getByText('Laiton · Acier · Rubis · Émail', { exact: true }),
    'first button': firstHeroButton(page),
    'second button': secondHeroButton(page),
  };
  await expect(elements['first button']).toHaveText(/^\s*Voir les réalisations/);
  await expect(elements['second button']).toHaveText('Contact');
  await waitForHeroHeadingInClear(page);
  for (const [name, element] of Object.entries(elements)) {
    await expect(element, name).toBeVisible();
    const { left, right } = await displayedExtent(element);
    expect.soft(left, `left edge within the window: ${name}`).toBeGreaterThanOrEqual(0);
    expect.soft(right, `right edge within the window: ${name}`).toBeLessThanOrEqual(width);
  }
});

test('on phone as on desktop, each hero button offers a target of at least 24 × 24 px (WCAG 2.5.8)', async ({
  page,
}) => {
  await page.goto('/fr/');
  const buttons = {
    'first button, "Voir les réalisations"': firstHeroButton(page),
    'second button, "Contact"': secondHeroButton(page),
  };
  await expect(buttons['first button, "Voir les réalisations"']).toHaveText(/^\s*Voir les réalisations/);
  await expect(buttons['second button, "Contact"']).toHaveText('Contact');
  for (const [name, button] of Object.entries(buttons)) {
    await expect(button, name).toBeVisible();
    const box = (await button.boundingBox())!;
    expect.soft(box.width, `target width: ${name}`).toBeGreaterThanOrEqual(24);
    expect.soft(box.height, `target height: ${name}`).toBeGreaterThanOrEqual(24);
  }
});

test(
  'on phone as on desktop, the hero is a tick field drawn across its whole width, even where its ticks are faintest: 2 s after load, every vertical band of the empty strip below its buttons, from the left edge, whose bottom-left ticks are almost invisible, to the right edge, shows pixels that changed at all since right after load',
  { tag: '@pixels' },
  async ({ page }) => {
    await stopClockBeforeLoad(page);
    await page.goto('/fr/');
    const hero = heroRegion(page);
    await expect(hero).toBeVisible();
    const elements = {
      'heading': hero.getByRole('heading', { level: 1 }),
      'tagline': hero.getByText('Montres mécaniques sur mesure — 20 ans d’atelier.'),
      'stack': hero.getByText('Laiton · Acier · Rubis · Émail', { exact: true }),
      'first button, "Voir les réalisations"': hero.getByRole('link', { name: 'Voir les réalisations' }),
      'second button, "Contact"': hero.getByRole('link', { name: 'Contact' }),
    };
    for (const [name, element] of Object.entries(elements)) await expect(element, name).toBeVisible();

    /* Right after load: the first animation frame has run, before the field starts its reveal.
     Then 2 s, long after the reveal, which sweeps the width in about 1.1 s, has reached the
     right edge. */
    await page.clock.runFor(16);
    const rightAfterLoad = await hero.screenshot();
    await page.clock.runFor(2000 - 16);
    const twoSecondsLater = await hero.screenshot();

    /* The strip of the hero below its buttons, the last of its content, down to its bottom
     edge, across its whole width: no text shows there, and the heading's decoding does not
     reach it, so a pixel that changed there shows the field. Its bottom-left corner is the
     field's faintest, under the veil too: the ticks of the leftmost band change their pixels
     by only a few colour levels, fewer in some renderings than the rounding error other
     comparisons allow. Since the screenshots are lossless and only the field changes between
     them there, any change at all counts as drawn. */
    const heroBox = (await hero.boundingBox())!;
    const buttonsBottom = await bottomOfButtons([
      elements['first button, "Voir les réalisations"'],
      elements['second button, "Contact"'],
    ]);
    const strip = {
      x: 0,
      y: buttonsBottom - heroBox.y + 4,
      width: heroBox.width,
      height: heroBox.y + heroBox.height - buttonsBottom - 4,
    };
    expect(strip.height, 'height of the empty strip of the hero below its buttons').toBeGreaterThanOrEqual(16);
    const ANY_CHANGE = 0;
    const { columns, scale } = await pixelsChangedPerColumnInRectangle(
      hero,
      rightAfterLoad,
      twoSecondsLater,
      strip,
      ANY_CHANGE,
    );
    expect(
      bandsWithoutDrawnPixels(columns, scale, heroBox.width),
      `bands of the ${Math.round(heroBox.width)}px-wide hero, in the strip below its buttons, with no pixel changed at all since right after load`,
    ).toEqual([]);
  },
);

test('on phone as on desktop, the hero’s tick field lies behind its text: at the middle of the heading, the tagline, the stack and each button, the element under the pointer is that element, so a click lands on the button', async ({
  page,
}) => {
  await page.goto('/fr/');
  const hero = heroRegion(page);
  await expect(hero).toBeVisible();
  /* The field's canvas is in place, so the check below does not pass before it exists. */
  await expect(hero.locator('canvas')).toHaveCount(1);
  const elements = {
    'heading': hero.getByRole('heading', { level: 1 }),
    'tagline': hero.getByText('Montres mécaniques sur mesure — 20 ans d’atelier.'),
    'stack': hero.getByText('Laiton · Acier · Rubis · Émail', { exact: true }),
    'first button, "Voir les réalisations"': hero.getByRole('link', { name: 'Voir les réalisations' }),
    'second button, "Contact"': hero.getByRole('link', { name: 'Contact' }),
  };
  for (const [name, element] of Object.entries(elements)) await expect(element, name).toBeVisible();

  /* Behind the text: at the middle of the first line box of each element (rather than of its
     bounding box, so that the point stays on it even if it wraps), the element under the
     pointer is that element or one of its descendants, not the field drawn over the hero. */
  for (const [name, element] of Object.entries(elements)) {
    const isUnderThePointer = await element.evaluate((el) => {
      const firstLineBox = el.getClientRects()[0];
      if (!firstLineBox) return false;
      const hit = document.elementFromPoint(
        firstLineBox.left + firstLineBox.width / 2,
        firstLineBox.top + firstLineBox.height / 2,
      );
      return hit !== null && el.contains(hit);
    });
    expect
      .soft(isUnderThePointer, `at the middle of the ${name}, the element under the pointer is the ${name}`)
      .toBe(true);
  }
});

test(
  'on phone as on desktop, a click (a tap on mobile) on the hero’s professional title starts a ripple around that point: once revealed, 300 ms after the click, zones all around the click point, about 84px from it, got brighter since just before the click, while the zone at the click point did not',
  { tag: '@pixels' },
  async ({ page, hasTouch }) => {
    await stopClockBeforeLoad(page);
    await page.goto('/fr/');
    const hero = heroRegion(page);
    await expect(hero).toBeVisible();
    /* The professional title, below the author name, high in the hero: there, towards the top
     edge of the veil, the veil lets most of the field show, ripple included. */
    const title = hero.getByRole('heading', { level: 1 }).getByText('Horloger indépendant', { exact: true });
    await expect(title).toBeVisible();
    await title.scrollIntoViewIfNeeded();
    /* Long after the field's reveal (about 1.1 s) and the heading's decoding (in clear 4 s after
     load): from then on, nothing but the ripple changes what the hero shows. */
    await page.clock.runFor(5000);

    /* The click point: the middle of the first line box of the title's text, relative to the
     hero. */
    const heroBox = (await hero.boundingBox())!;
    const onScreen = await middleOfFirstLine(title);
    const point = { x: onScreen.x - heroBox.x, y: onScreen.y - heroBox.y };
    const isOnTheTitle = await title.evaluate((el, { x, y }) => {
      const hit = document.elementFromPoint(x, y);
      return hit !== null && el.contains(hit);
    }, onScreen);
    expect(isOnTheTitle, 'the click point is on the professional title’s text').toBe(true);

    /* The middle of the field's highest row of ticks, relative to the hero, whatever margin the
     field leaves along the hero's top edge: on a screenshot of the hero with its text and veil
     hidden, without moving anything, the first run of rows that show drawn pixels over the
     page's background. */
    const hideAllButTheField = (visibility: string) =>
      hero.evaluate((el, value) => {
        for (const child of Array.from(el.children)) {
          if (child.localName !== 'canvas') (child as HTMLElement).style.visibility = value;
        }
      }, visibility);
    await hideAllButTheField('hidden');
    const fieldOnly = await hero.screenshot();
    await hideAllButTheField('');
    const pageBackground = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const { rows, scale } = await pixelsNotOfBackgroundPerRow(hero, fieldOnly, undefined, pageBackground);
    const firstDrawnRow = rows.findIndex((count) => count > 0);
    expect(firstDrawnRow, 'rows of the hero that show ticks').toBeGreaterThanOrEqual(0);
    let lastRowOfHighestTicks = firstDrawnRow;
    while (rows[lastRowOfHighestTicks + 1] > 0) lastRowOfHighestTicks += 1;
    const highestTicksMiddle = (firstDrawnRow + lastRowOfHighestTicks + 1) / 2 / scale;

    /* The ring grows about 0.28px per ms: 300 ms after the click, it is about 84px from the click
     point. Four zones straddle the ring, 20px deep across it and 40px long along it, to its
     right, left, top and bottom; the top one lies straight above the click point, or, where the
     ring passes above the field's highest row of ticks, where the ring crosses that row, up and
     to the right of the click point. One 30px square sits at the click point, well inside the
     ring. All of them are far enough from the click point for the ring alone to light them, not
     the glow of a pointer hovering the click point. Text lies in some of them: what each zone
     gained is measured between two screenshots, where unchanged text adds nothing. */
    const RADIUS = 84;
    const DEPTH = 20;
    const LENGTH = 40;
    const topY = Math.max(point.y - RADIUS, highestTicksMiddle);
    const top = { x: point.x + Math.sqrt(Math.max(0, RADIUS ** 2 - (point.y - topY) ** 2)), y: topY };
    const ringZones = [
      {
        name: 'right',
        rectangle: { x: point.x + RADIUS - DEPTH / 2, y: point.y - LENGTH / 2, width: DEPTH, height: LENGTH },
      },
      {
        name: 'left',
        rectangle: { x: point.x - RADIUS - DEPTH / 2, y: point.y - LENGTH / 2, width: DEPTH, height: LENGTH },
      },
      { name: 'top', rectangle: { x: top.x - LENGTH / 2, y: top.y - DEPTH / 2, width: LENGTH, height: DEPTH } },
      {
        name: 'bottom',
        rectangle: { x: point.x - LENGTH / 2, y: point.y + RADIUS - DEPTH / 2, width: LENGTH, height: DEPTH },
      },
    ];
    for (const zone of ringZones) {
      const { x, y, width, height } = zone.rectangle;
      expect(
        x >= 0 && y >= 0 && x + width <= heroBox.width && y + height <= heroBox.height,
        `the ${zone.name} zone about ${RADIUS}px from the click point lies inside the ${Math.round(heroBox.width)} × ${Math.round(heroBox.height)}px hero`,
      ).toBe(true);
    }
    const HALF_SIDE = 15;
    const centre = { x: point.x - HALF_SIDE, y: point.y - HALF_SIDE, width: 2 * HALF_SIDE, height: 2 * HALF_SIDE };

    /* With a fine pointer, a click first brings the pointer over the click point, which lights
     the ticks under it: the pointer hovers it already before the click, so that both
     screenshots show the same hover and differ by the ripple alone. */
    if (!hasTouch) await page.mouse.move(onScreen.x, onScreen.y);
    await page.clock.runFor(300);
    const before = await hero.screenshot();

    await clickOrTap(page, hasTouch, onScreen);
    await page.clock.runFor(300);
    const after = await hero.screenshot();

    /* Lit by the ring: on average, each pixel of the zone at least 0.15 luma level (out of 255)
     brighter than just before the click; without a click, the zones gain nothing. The gain is
     small: the ring crosses a fifth of each zone's depth, the text over it (the author name's
     bold letters above the title, the tagline below it) hides part of it, and the ring's
     accent, darker than the field's cream, lies there under the hero's dark veil. */
    const MIN_RING_GAIN = 0.15;
    const gains = await Promise.all(
      ringZones.map(async (zone) => ({
        zone,
        gain: await meanLuminanceGainedInRectangle(hero, before, after, zone.rectangle),
      })),
    );
    const dimRingZones = gains
      .filter(({ gain }) => !(gain >= MIN_RING_GAIN))
      .map(
        ({ zone, gain }) =>
          `${zone.name} (${Math.round(zone.rectangle.x)}, ${Math.round(zone.rectangle.y)})px: +${gain.toFixed(2)}`,
      );
    expect(
      dimRingZones,
      `zones about ${RADIUS}px around the click point on the professional title at (${Math.round(point.x)}, ${Math.round(point.y)})px whose pixels did not get, on average, at least ${MIN_RING_GAIN} luma levels brighter, 300 ms after the click`,
    ).toEqual([]);

    /* The click point itself: on average, each pixel at most half a luma level brighter. */
    const centreGain = await meanLuminanceGainedInRectangle(hero, before, after, centre);
    expect(
      centreGain,
      `mean luma gained by the pixels of the 30px square at the click point on the professional title (${Math.round(point.x)}, ${Math.round(point.y)})px, 300 ms after the click`,
    ).toBeLessThanOrEqual(0.5);
  },
);

test(
  'on phone as on desktop, after a click (a tap on mobile) on the hero’s professional title, activating the "Contact" button with the keyboard starts no ripple: once that click’s ripple has faded, no pixel of the hero changes, 300 ms nor 900 ms after the Enter key, from just before it',
  { tag: '@pixels' },
  async ({ page, hasTouch, browserName }) => {
    await stopClockBeforeLoad(page);
    await page.goto('/fr/');
    const hero = heroRegion(page);
    await expect(hero).toBeVisible();
    const title = hero.getByRole('heading', { level: 1 }).getByText('Horloger indépendant', { exact: true });
    await expect(title).toBeVisible();
    /* The "Contact" button leads to #contact, an anchor of the page itself, which scrolls the page
     to the contact section. The test keeps that link from navigating, so that the hero stays
     where it was and only a ripple could change its pixels. */
    const contact = secondHeroButton(page);
    await expect(contact).toHaveText('Contact');
    await expect(contact).toHaveAttribute('href', '#contact');
    /* Long after the field's reveal (about 1.1 s) and the heading's decoding (in clear 4 s after
     load): from then on, nothing but the field's reactions changes what the hero shows. */
    await page.clock.runFor(5000);

    /* A press inside the field: a click (a tap) on the middle of the first line box of the
     professional title's text, which starts a ripple of its own. 2 s later, that ripple (about
     1.6 s long) and the trail of the pointer have faded. */
    const onScreen = await middleOfFirstLine(title);
    await clickOrTap(page, hasTouch, onScreen);
    await page.clock.runFor(2000);

    /* Then the keyboard: Tab until the "Contact" button has the focus, and its focus style shows,
     before the screenshot taken just before the Enter key. */
    await tabUntilFocused(contact, browserName);
    await expect(contact).toBeFocused();
    await page.clock.runFor(100);
    const before = await hero.screenshot();

    await contact.evaluate((link) => link.addEventListener('click', (event) => event.preventDefault()));
    await page.keyboard.press('Enter');

    /* A ripple spreads for about 1.6 s: 300 ms and 900 ms after the Enter key, the pixels of the
     whole hero that differ from just before it by more than a rounding error. */
    const heroBox = (await hero.boundingBox())!;
    const wholeHero = { x: 0, y: 0, width: heroBox.width, height: heroBox.height };
    let elapsed = 0;
    for (const delay of [300, 900]) {
      await page.clock.runFor(delay - elapsed);
      elapsed = delay;
      const after = await hero.screenshot();
      const { columns } = await pixelsChangedPerColumnInRectangle(hero, before, after, wholeHero);
      expect(
        columns.reduce((sum, count) => sum + count, 0),
        `pixels of the ${Math.round(heroBox.width)} × ${Math.round(heroBox.height)}px hero changed ${delay} ms after the Enter key on the focused "Contact" button, following a click on the professional title`,
      ).toBe(0);
    }
  },
);

/* A press at one point of the page, dragged to another and released there, as the device makes
   it: with a mouse, the button goes down at the first point and up at the second, so no click
   lands on an element that holds only one of them; on a touch screen, the finger slides from one
   to the other, which the browser takes for a scroll, not a tap. Playwright's touch screen only
   taps: the slide goes through the Chromium DevTools protocol, which the projects that run pixel
   tests (Chromium only) all offer. */
async function pressAndDrag(
  page: Page,
  hasTouch: boolean,
  from: { x: number; y: number },
  to: { x: number; y: number },
): Promise<void> {
  const STEPS = 10;
  const along = (step: number) => ({
    x: from.x + ((to.x - from.x) * step) / STEPS,
    y: from.y + ((to.y - from.y) * step) / STEPS,
  });
  if (hasTouch) {
    const session = await page.context().newCDPSession(page);
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
    for (let step = 1; step <= STEPS; step += 1) {
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [along(step)] });
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await session.detach();
  } else {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: STEPS });
    await page.mouse.up();
  }
}

test(
  'on phone as on desktop, after a press on the hero’s professional title dragged out of the hero and released on the header, without a click on the hero, activating the "Contact" button with the keyboard starts no ripple: once the pointer’s trail has faded, no pixel of the hero changes, 300 ms nor 900 ms after the Enter key, from just before it',
  { tag: '@pixels' },
  async ({ page, hasTouch, browserName }) => {
    await stopClockBeforeLoad(page);
    await page.goto('/fr/');
    const hero = heroRegion(page);
    await expect(hero).toBeVisible();
    const title = hero.getByRole('heading', { level: 1 }).getByText('Horloger indépendant', { exact: true });
    await expect(title).toBeVisible();
    const header = page.getByRole('banner');
    await expect(header).toBeVisible();
    /* The "Contact" button leads to #contact, an anchor of the page itself, which scrolls the page
     to the contact section. The test keeps that link from navigating, so that the hero stays
     where it was and only a ripple could change its pixels. */
    const contact = secondHeroButton(page);
    await expect(contact).toHaveText('Contact');
    await expect(contact).toHaveAttribute('href', '#contact');
    /* Long after the field's reveal (about 1.1 s) and the heading's decoding (in clear 4 s after
     load): from then on, nothing but the field's reactions changes what the hero shows. */
    await page.clock.runFor(5000);

    /* A press inside the field, on the middle of the first line box of the professional title's
     text, dragged up out of the hero and released on the middle of the sticky header, which stays
     at the top of the window: no click reaches the hero. 2 s later, the trail of the pointer has
     faded. */
    const onScreen = await middleOfFirstLine(title);
    const headerBox = (await header.boundingBox())!;
    const onHeader = { x: headerBox.x + headerBox.width / 2, y: headerBox.y + headerBox.height / 2 };
    await pressAndDrag(page, hasTouch, onScreen, onHeader);
    await page.clock.runFor(2000);

    /* Then the keyboard: Tab until the "Contact" button has the focus, and its focus style shows,
     before the screenshot taken just before the Enter key. */
    await tabUntilFocused(contact, browserName);
    await expect(contact).toBeFocused();
    await page.clock.runFor(100);
    const before = await hero.screenshot();

    await contact.evaluate((link) => link.addEventListener('click', (event) => event.preventDefault()));
    await page.keyboard.press('Enter');

    /* A ripple spreads for about 1.6 s: 300 ms and 900 ms after the Enter key, the pixels of the
     whole hero that differ from just before it by more than a rounding error. */
    const heroBox = (await hero.boundingBox())!;
    const wholeHero = { x: 0, y: 0, width: heroBox.width, height: heroBox.height };
    let elapsed = 0;
    for (const delay of [300, 900]) {
      await page.clock.runFor(delay - elapsed);
      elapsed = delay;
      const after = await hero.screenshot();
      const { columns } = await pixelsChangedPerColumnInRectangle(hero, before, after, wholeHero);
      expect(
        columns.reduce((sum, count) => sum + count, 0),
        `pixels of the ${Math.round(heroBox.width)} × ${Math.round(heroBox.height)}px hero changed ${delay} ms after the Enter key on the focused "Contact" button, following a press on the professional title released on the header`,
      ).toBe(0);
    }
  },
);

/* The hero of the French home page, still: the visitor asks for reduced motion, so the field is
   drawn once, complete, and stays still; time stands still from before the page loads, then
   runs a few animation frames, which draw the field. With its text (heading, tagline, stack
   and buttons), visible. */
async function stillHero(page: Page): Promise<{ hero: Locator; text: Record<string, Locator> }> {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await stopClockBeforeLoad(page);
  await page.goto('/fr/');
  const hero = heroRegion(page);
  await expect(hero).toBeVisible();
  const text = {
    'heading': hero.getByRole('heading', { level: 1 }),
    'tagline': hero.getByText('Montres mécaniques sur mesure — 20 ans d’atelier.'),
    'stack': hero.getByText('Laiton · Acier · Rubis · Émail', { exact: true }),
    'first button, "Voir les réalisations"': hero.getByRole('link', { name: 'Voir les réalisations' }),
    'second button, "Contact"': hero.getByRole('link', { name: 'Contact' }),
  };
  for (const [name, element] of Object.entries(text)) await expect(element, name).toBeVisible();
  await page.clock.runFor(100);
  return { hero, text };
}

/* What the hero's veil lets show of the field: two screenshots of the still hero, its text
   hidden from them without moving anything, so that only the field and the veil laid over it
   show — `veiled`, as the visitor sees it, and `bare`, the same hero with its veil hidden.
   Both hold the same ticks at the same places: only the veil tells them apart. The share of
   the field's brightness a zone of `veiled` keeps (brightnessKeptUnderLayerInRectangle) is what
   the veil lets through there, whatever the field's own brightness. The hero has no background
   colour of its own: the page's (`background`) shows through it. */
async function heroWithAndWithoutVeil(
  page: Page,
  hero: Locator,
  text: Record<string, Locator>,
): Promise<{ veiled: Buffer; bare: Buffer; background: string }> {
  for (const element of Object.values(text)) {
    await element.evaluate((el) => {
      (el as HTMLElement).style.visibility = 'hidden';
    });
  }
  const veiled = await hero.screenshot();
  /* The veil: decorative, hidden from assistive technologies, it has no role or name. */
  const veil = hero.locator('.veil');
  await expect(veil).toHaveCount(1);
  await veil.evaluate((el) => {
    (el as HTMLElement).style.visibility = 'hidden';
  });
  const bare = await hero.screenshot();
  const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  return { veiled, bare, background };
}

test(
  'on phone as on desktop, the hero’s veil darkens its text zone and fades out towards the hero’s edges: with the field still (reduced motion), compared with the same hero without its veil, the field behind the middle of the text zone keeps at most 0.8 times the share of its brightness it keeps at each edge of the hero, in the same columns at its top and bottom edges and at the same height at its left and right edges',
  { tag: '@pixels' },
  async ({ page }) => {
    /* A window at least 800px high, the project's own when it already is (phones): the hero is
     as high as the window less the header, and its vertically centred content needs room
     above the heading for the strip along the hero's top edge measured below. */
    const { width, height } = page.viewportSize()!;
    await page.setViewportSize({ width, height: Math.max(height, 800) });
    const { hero, text } = await stillHero(page);

    /* The text zone: from the top of the heading to the bottom of the buttons, the last of the
     hero's content, across the heading's width. */
    const heroBox = (await hero.boundingBox())!;
    const headingBox = (await text.heading.boundingBox())!;
    const buttonsBottom = await bottomOfButtons([
      text['first button, "Voir les réalisations"'],
      text['second button, "Contact"'],
    ]);
    const textTop = headingBox.y - heroBox.y;
    const textBottom = buttonsBottom - heroBox.y;
    const textMiddle = headingBox.x - heroBox.x + headingBox.width / 2;
    const textMiddleHeight = (textTop + textBottom) / 2;

    /* A 32px square at the middle of the text zone, and a strip against each edge of the hero,
     in the columns of the text zone's middle or at the height of it. The strips along the top
     and bottom edges are 32px wide; above the heading, the top one is at most 32px high. The
     strip along the bottom edge stops 1px short of it, where the client band's border can show
     on the screenshot's last row of device pixels. The strips along the left and right edges
     are 32px high and 48px wide: the field's outermost column of ticks can stand just past 32px
     from the hero's side (its margin plus the centring of the columns), and a 32px strip would
     hold only a sliver of it. The field is brighter at the top than at the bottom: what each
     zone keeps of the field's brightness is measured against the same hero without its veil. */
    const SIDE = 32;
    const SIDE_STRIP = 48;
    const atText: Rectangle = { x: textMiddle - SIDE / 2, y: textMiddleHeight - SIDE / 2, width: SIDE, height: SIDE };
    const edges: { name: string; rectangle: Rectangle }[] = [
      { name: 'top', rectangle: { x: textMiddle - SIDE / 2, y: 0, width: SIDE, height: Math.min(SIDE, textTop) } },
      {
        name: 'bottom',
        rectangle: { x: textMiddle - SIDE / 2, y: heroBox.height - 1 - SIDE, width: SIDE, height: SIDE },
      },
      { name: 'left', rectangle: { x: 0, y: textMiddleHeight - SIDE / 2, width: SIDE_STRIP, height: SIDE } },
      {
        name: 'right',
        rectangle: { x: heroBox.width - SIDE_STRIP, y: textMiddleHeight - SIDE / 2, width: SIDE_STRIP, height: SIDE },
      },
    ];
    expect(
      edges[0].rectangle.height,
      'height of the strip along the hero’s top edge, above the heading',
    ).toBeGreaterThanOrEqual(24);

    const { veiled, bare, background } = await heroWithAndWithoutVeil(page, hero, text);
    const keptAtText = await brightnessKeptUnderLayerInRectangle(hero, bare, veiled, atText, background);
    expect(
      keptAtText.drawn,
      'brightness above the background of the field behind the middle of the text zone: ticks are drawn there',
    ).toBeGreaterThan(0);
    for (const { name, rectangle } of edges) {
      const keptAtEdge = await brightnessKeptUnderLayerInRectangle(hero, bare, veiled, rectangle, background);
      expect
        .soft(
          keptAtEdge.drawn,
          `brightness above the background of the field at the hero’s ${name} edge: ticks are drawn there`,
        )
        .toBeGreaterThan(0);
      expect
        .soft(
          keptAtText.kept,
          `share of the field’s brightness kept behind the middle of the text zone, at (${Math.round(atText.x)}, ${Math.round(atText.y)})px, at most 0.8 times that kept at the ${name} edge of the ${Math.round(heroBox.width)} × ${Math.round(heroBox.height)}px hero, ${keptAtEdge.kept.toFixed(2)}`,
        )
        .toBeLessThanOrEqual(0.8 * keptAtEdge.kept);
    }
  },
);

/* Leaves only the still hero's field showing: its text and its veil are hidden without moving
   anything, and the hero is given the page's background colour, which shows through it, so
   that the pixels that differ from the hero's background are the ticks'. */
async function showOnlyTheField(hero: Locator, text: Record<string, Locator>): Promise<void> {
  const veil = hero.locator('.veil');
  await expect(veil).toHaveCount(1);
  for (const element of [...Object.values(text), veil]) {
    await element.evaluate((el) => {
      (el as HTMLElement).style.visibility = 'hidden';
    });
  }
  await hero.evaluate((el) => {
    (el as HTMLElement).style.backgroundColor = getComputedStyle(document.body).backgroundColor;
  });
}

/* A screenshot of the hero's box shrunk inward to whole device pixels. The hero sits between
   the site header and the client band at fractional positions, and on a phone its right edge
   falls inside a device pixel of the window's last column: a screenshot rounded out to whole
   device pixels would hold, on its edge rows and columns, the header's bottom border, the band's
   top border or the paint of what lies beyond, which would look like ticks drawn along a whole
   edge. Each side moves inward by less than a device pixel, so that positions read in it stay
   within that of the hero's own. */
async function screenshotInsideTheHero(hero: Locator): Promise<Buffer> {
  const { left, top, right, bottom } = await hero.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const ratio = window.devicePixelRatio;
    return {
      left: Math.ceil(box.left * ratio) / ratio,
      top: Math.ceil(box.top * ratio) / ratio,
      right: Math.floor(Math.min(box.right, document.documentElement.clientWidth) * ratio) / ratio,
      bottom: Math.floor(Math.min(box.bottom, window.innerHeight) * ratio) / ratio,
    };
  });
  return hero.page().screenshot({ clip: { x: left, y: top, width: right - left, height: bottom - top } });
}

/* The bands the still field's leftmost and rightmost columns of ticks are measured in, as for
   any tick-field: each from 6px outside the matching edge of the drawn ticks, `extent`, to 8px
   inside it, over the `heroHeight` px high hero's whole height. */
function outermostColumnBands(
  extent: { left: number; right: number },
  heroHeight: number,
): { left: Rectangle; right: Rectangle } {
  return {
    left: { x: extent.left - 6, y: 0, width: 14, height: heroHeight },
    right: { x: extent.right - 8, y: 0, width: 14, height: heroHeight },
  };
}

/* Where the corner ticks of the still field are, in `screenshot` of the `heroHeight` px high
   hero, at the window `size`. The field's ticks, measured as for any tick-field, give the
   left edge of its leftmost column. Its rightmost column, whose ticks are among the most
   opaque at the top as at the bottom, is found tick by tick in a band from 6px outside its
   edge to 8px inside it: its first and last ticks give the field's first and last rows, the
   ticks of a row all starting at the same height. */
async function cornerTicks(
  hero: Locator,
  screenshot: Buffer,
  heroHeight: number,
  size: string,
): Promise<{ columns: { left: number; right: number }; firstRow: number; lastRow: number; tickWidth: number }> {
  const extent = await extentOfDrawnTicks(hero, screenshot);
  expect(extent.left, `drawn ticks in the ${size}px hero`).not.toBeNaN();
  const rightColumn = await drawnStrokesInRectangle(hero, screenshot, outermostColumnBands(extent, heroHeight).right);
  expect(rightColumn.length, `ticks drawn whole in the rightmost column of the ${size}px hero`).toBeGreaterThanOrEqual(
    2,
  );
  return {
    columns: { left: extent.left, right: rightColumn[0].x },
    firstRow: rightColumn[0].y,
    lastRow: rightColumn[rightColumn.length - 1].y,
    tickWidth: rightColumn[0].width,
  };
}

/* The points a corner tick is read at, the tick `tickWidth` px wide and its top left corner at
   (x, y): 2px down the tick, inside even the shortest, across it every quarter of a CSS pixel,
   so that at least one falls on a pixel the tick covers fully. */
function pointsAcrossTick(x: number, y: number, tickWidth: number): { x: number; y: number }[] {
  const STEP = 0.25;
  return Array.from({ length: Math.ceil(tickWidth / STEP) }, (_, step) => ({ x: x + (step + 0.5) * STEP, y: y + 2.5 }));
}

test(
  'on a phone, the hero’s tick field is faintest at the top left and most opaque at the bottom right: at 412 × 849, with the field still (reduced motion), of its four corner ticks, the top left one shows the least of its colour over the background, and the bottom right one the most',
  { tag: '@pixels' },
  async ({ page }) => {
    /* A phone window, set whatever the project's own window: under 768 px wide, the hero's
     diagonal runs down to the bottom right, where the desktop one, any tick-field's, runs up
     to the top right. */
    const viewport = { width: 412, height: 849 };
    const size = `${viewport.width} × ${viewport.height}`;
    await page.setViewportSize(viewport);
    const { hero, text } = await stillHero(page);
    await showOnlyTheField(hero, text);

    const box = (await hero.boundingBox())!;
    expect(box.width, `width of the hero in a ${size}px window`).toBeCloseTo(viewport.width, 0);
    const screenshot = await screenshotInsideTheHero(hero);
    const { columns, firstRow, lastRow, tickWidth } = await cornerTicks(hero, screenshot, box.height, size);

    /* A tick's opacity, read as in the opacity test of any tick-field: a pixel the tick covers
     fully shows the background plus the tick's opacity times (its colour − the background),
     whichever colour the tick has. Of the points across the tick, the most opaque reading is
     that of a fully covered pixel. */
    const opacityOfTick = async (x: number, y: number): Promise<number> => {
      const measures = await canvasOpacityOverBackgroundAt(hero, screenshot, pointsAcrossTick(x, y, tickWidth));
      return Math.max(...measures.map(({ opacity }) => opacity).filter((opacity) => !Number.isNaN(opacity)));
    };
    const corners = {
      'top left': await opacityOfTick(columns.left, firstRow),
      'top right': await opacityOfTick(columns.right, firstRow),
      'bottom left': await opacityOfTick(columns.left, lastRow),
      'bottom right': await opacityOfTick(columns.right, lastRow),
    };
    const measured = `share of its colour each corner tick of the hero shows over the background at ${size}px: ${Object.entries(
      corners,
    )
      .map(([corner, opacity]) => `${corner} ${(100 * opacity).toFixed(1)}%`)
      .join(', ')}`;
    const others = (corner: keyof typeof corners): number[] =>
      Object.entries(corners)
        .filter(([name]) => name !== corner)
        .map(([, opacity]) => opacity);
    expect
      .soft(
        others('top left').every((opacity) => corners['top left'] < opacity),
        `the top left tick is the faintest (${measured})`,
      )
      .toBe(true);
    expect
      .soft(
        others('bottom right').every((opacity) => corners['bottom right'] > opacity),
        `the bottom right tick is the most opaque (${measured})`,
      )
      .toBe(true);
  },
);

test('served under /portfolio/, the first hero button of the French home page, "Voir les réalisations", leads to /portfolio/fr/realisations/', async ({
  page,
}) => {
  await page.goto(`${EXAMPLE_SITE_UNDER_PORTFOLIO}fr/`);
  const firstButton = firstHeroButton(page);
  await expect(firstButton).toHaveText('Voir les réalisations');
  await expect(firstButton).toHaveAttribute('href', '/portfolio/fr/realisations/');
  await firstButton.click();
  await expect(page).toHaveURL(`${EXAMPLE_SITE_UNDER_PORTFOLIO}fr/realisations/`);
});

test('served under /portfolio/, the second hero button of the French home page, declared by the anchor "#contact", still leads to "#contact", without a prefix', async ({
  page,
}) => {
  await page.goto(`${EXAMPLE_SITE_UNDER_PORTFOLIO}fr/`);
  /* The second button of exampleSite/content/_index.fr.md declares url = '#contact': an anchor
     of the current page, which the site publication path must not prefix. */
  await expect(firstHeroButton(page)).toHaveText('Voir les réalisations');
  const secondButton = secondHeroButton(page);
  await expect(secondButton).toHaveText('Contact');
  await expect(secondButton).toHaveAttribute('href', '#contact');
});

test('on the English home page, the hero shows the English title, tagline and stack, and its first button, "View work", leads to the English Work page', async ({
  page,
}) => {
  await page.goto('/en/');
  const main = page.getByRole('main');
  /* The hero comes from the front matter of exampleSite/content/_index.en.md, [params.hero]
     block: title, tagline (one line per entry) and stack. DOM text, as written there: the
     uppercase display is up to CSS. */
  await expect(mainContentHeading(page).getByText('Independent clockmaker', { exact: true })).toBeVisible();
  await expectLinesInOrder(main, [
    'Custom mechanical watches — 20 years at the bench.',
    'Design, repair and servicing',
    'of antique clocks and watches.',
  ]);
  await expect(main.getByText('Brass · Steel · Ruby · Enamel', { exact: true })).toBeVisible();
  /* The English Work page is at /en/work/, from its folder's name,
     exampleSite/content/work/; only the French _index.fr.md carries slug = 'realisations', so that
     the French addresses are /fr/realisations/. */
  const firstButton = firstHeroButton(page);
  await expect(firstButton).toHaveText('View work');
  await expect(firstButton).toHaveAttribute('href', '/en/work/');
  await firstButton.click();
  await expect(page).toHaveURL('/en/work/');
});

test.describe('home page without JavaScript', () => {
  /* The theme rule: no JavaScript is required to read the content. Animations (the decoding
     heading, the tick field behind the hero) are an enhancement. */
  test.use({ javaScriptEnabled: false });

  test('without JavaScript, the hero of the French home page is complete and readable: the heading shows the author name and the professional title in clear, with the tagline, the stack and both buttons, nothing left transparent', async ({
    page,
  }) => {
    await page.goto('/fr/');
    const hero = heroRegion(page);
    const mainHeading = hero.getByRole('heading', { level: 1 });
    /* In clear: the heading displays the name and the title themselves, not scrambled signs,
       whether in its text or in generated content. */
    await expect(mainHeading).toHaveText(/^\s*Jean Exemple\s*Horloger indépendant\s*$/);
    expect(await displayedText(mainHeading), 'text displayed by the heading').toBe('Jean Exemple Horloger indépendant');
    const elements = {
      'author name (h1)': mainHeading,
      'professional title': mainHeading.getByText('Horloger indépendant', { exact: true }),
      'tagline, line 1': hero.getByText('Montres mécaniques sur mesure — 20 ans d’atelier.'),
      'tagline, line 2': hero.getByText('Conception, réparation et entretien'),
      'tagline, line 3': hero.getByText('de pendules et de montres anciennes.'),
      'stack': hero.getByText('Laiton · Acier · Rubis · Émail', { exact: true }),
      'first button': hero.getByRole('link', { name: 'Voir les réalisations' }),
      'second button': hero.getByRole('link', { name: 'Contact' }),
    };
    for (const [name, element] of Object.entries(elements)) {
      await expect(element, name).toBeVisible();
      /* Readable: no element is left transparent, waiting for a script to reveal it. */
      const opacity = await effectiveOpacity(element);
      expect.soft(opacity, `effective opacity: ${name}`).toBe(1);
    }
  });
});

test('with JavaScript on but the theme’s script blocked, the hero heading of the French home page still shows the author name and the professional title after a short wait, instead of staying hidden', async ({
  page,
}) => {
  /* JavaScript is on, but the theme's bundle fails to load, as when a network or an extension
     blocks it: the inline head script still sets the class that hides the heading, and the
     script that would reveal it never runs. */
  const blockedScripts = await blockRequests(page, themeScriptUrl());
  await page.goto('/fr/');
  expect(blockedScripts, 'theme script request blocked').not.toEqual([]);
  /* A generous wait, not an exact delay: the visitor sees the heading after a short while. */
  await expectHeroNameAndTitle(page, { timeout: 5000 });
});

test("under a Content-Security-Policy allowing only the site's own scripts (script-src 'self'), with the theme’s script blocked, the hero heading of the French home page still shows the author name and the professional title after a short wait, well before the fallback for a script that never arrives", async ({
  page,
  baseURL,
}) => {
  /* The production server forbids inline scripts: only the site's own script files run. The
     theme's bundle fails to load, as when a network or an extension blocks it: the visitor
     must not wait for the long fallback meant for a script that never arrives. */
  await serveWithContentSecurityPolicy(page, baseURL!, ONLY_OWN_SCRIPTS_POLICY);
  const blockedScripts = await blockRequests(page, themeScriptUrl());
  await page.goto('/fr/');
  expect(blockedScripts, 'theme script request blocked').not.toEqual([]);
  /* A generous wait, well under the long fallback, not an exact delay: the visitor sees the
     heading after a short while. */
  await expectHeroNameAndTitle(page, { timeout: 5000 });
});

test('while the theme’s script is slow to load, the hero heading of the French home page keeps the author name and the professional title hidden, instead of showing them in clear before the script arrives', async ({
  page,
}) => {
  /* The theme's bundle is held back, as on a very slow connection: it does arrive, but late.
     Until it runs, the heading must not flash in clear before being scrambled. */
  const script = await holdRequests(page, themeScriptUrl());
  try {
    await page.goto('/fr/', { waitUntil: 'commit' });
    await script.requested;
    const mainHeading = mainContentHeading(page);
    const texts = ['Jean Exemple', 'Horloger indépendant'];
    for (const text of texts) {
      await expect(mainHeading.getByText(text, { exact: true }), text).toHaveCount(1);
    }
    /* Long enough for a timer meant to reveal the heading to have fired, not an exact delay:
       the script is still on its way. */
    await page.waitForTimeout(3000);
    for (const text of texts) {
      expect(
        await mainHeading.getByText(text, { exact: true }).isVisible(),
        `${text} visible while the script is held`,
      ).toBe(false);
    }
  } finally {
    await script.end();
  }
});

test("under a Content-Security-Policy allowing only the site's own scripts (script-src 'self'), while the theme’s script is slow to load, the hero heading of the French home page keeps the author name and the professional title hidden, instead of showing them in clear before the script arrives", async ({
  page,
  baseURL,
}) => {
  /* The production server forbids inline scripts: only the site's own script files run. The
     theme's bundle is held back, as on a very slow connection: until it runs, the heading must
     not show in clear before being scrambled, under that policy as without it. */
  await serveWithContentSecurityPolicy(page, baseURL!, ONLY_OWN_SCRIPTS_POLICY);
  const script = await holdRequests(page, themeScriptUrl());
  try {
    await page.goto('/fr/', { waitUntil: 'commit' });
    await script.requested;
    const mainHeading = mainContentHeading(page);
    const texts = ['Jean Exemple', 'Horloger indépendant'];
    for (const text of texts) {
      await expect(mainHeading.getByText(text, { exact: true }), text).toHaveCount(1);
    }
    /* Long enough for a timer meant to reveal the heading to have fired, not an exact delay:
       the script is still on its way. */
    await page.waitForTimeout(3000);
    for (const text of texts) {
      expect(
        await mainHeading.getByText(text, { exact: true }).isVisible(),
        `${text} visible while the script is held`,
      ).toBe(false);
    }
  } finally {
    await script.end();
  }
});

test('when the request for the theme’s script never completes, the hero heading of the French home page still shows the author name and the professional title after a long wait, well past the slow-load case, instead of staying hidden', async ({
  page,
}) => {
  /* The theme's bundle is requested but never arrives, nor fails, as on a connection that
     stalls: the page is never fully parsed, since a deferred script holds DOMContentLoaded,
     so the page's check for a failed script never runs. The request stays held for the whole
     test. */
  const script = await holdRequests(page, themeScriptUrl());
  try {
    await page.goto('/fr/', { waitUntil: 'commit' });
    await script.requested;
    /* A generous wait, longer than the one during which a slow script keeps the heading hidden,
       not an exact delay: the visitor sees the heading eventually. */
    await expectHeroNameAndTitle(page, { timeout: 15000, condition: 'while the script is held' });
  } finally {
    await script.end();
  }
});

/* How a custom element of the theme fails, as in a browser lacking an API it relies on: its
   definition throws, which stops the theme's script there, before the element is defined, or
   the element is defined but each of its instances throws while starting up. */
type ElementFailure = 'on definition' | 'on start-up';

/* Makes the custom elements the theme's script defines, on the pages `page` opens next, fail
   as `failure` says: every one of them, or with `only`, the element of that name alone; any
   other element is defined as usual. */
async function failCustomElements(page: Page, failure: ElementFailure, only?: string): Promise<void> {
  await page.addInitScript(
    ([failure, only]) => {
      const define = customElements.define.bind(customElements);
      customElements.define = (name, constructor, options) => {
        if (only !== null && name !== only) {
          define(name, constructor, options);
          return;
        }
        if (failure === 'on definition') {
          throw new Error(`theme script failed before defining ${name}`);
        }
        define(
          name,
          class extends constructor {
            constructor() {
              super();
              throw new Error(`${name} element failed while starting up`);
            }
          },
          options,
        );
      };
    },
    [failure, only ?? null] as const,
  );
}

test('when the theme’s script loads but fails before defining its elements, the hero heading of the French home page still shows the author name and the professional title after a short wait, instead of staying hidden', async ({
  page,
}) => {
  /* The theme's bundle loads and passes its integrity check, but throws while running.
     Replacing the bundle's body instead would fail the integrity check, a load failure like
     the blocked-script case above. It throws before any element is defined. */
  await failCustomElements(page, 'on definition');
  const scriptErrors: string[] = [];
  page.on('pageerror', (error) => scriptErrors.push(error.message));
  await page.goto('/fr/');
  expect(scriptErrors, 'theme script raised an error').not.toEqual([]);
  /* A short wait, well under the long fallback for a script that never arrives, not an exact
     delay: the visitor sees the heading soon after the script fails. */
  await expectHeroNameAndTitle(page, { timeout: 5000 });
});

test('when the theme’s script loads but fails while a font of the page is still loading, the hero heading of the French home page shows the author name and the professional title after a short wait, without waiting for that font', async ({
  page,
}) => {
  /* The theme's bundle loads, then throws before defining any element, as in the test above,
     while the page's font files are held back, as on a slow connection: the page itself has not
     finished loading. The visitor must not wait for a font to read the heading. */
  await failCustomElements(page, 'on definition');
  /* Listening before the page opens, so as not to miss the error. */
  const scriptError = page.waitForEvent('pageerror');
  const fonts = await holdRequests(page, fontFilesUrl());
  try {
    await page.goto('/fr/', { waitUntil: 'commit' });
    await fonts.requested;
    await scriptError;
    /* A short wait, not an exact delay: the fonts stay held all along, so the heading must
       appear without the page having finished loading. */
    await expectHeroNameAndTitle(page, { timeout: 5000, condition: 'while the fonts are held' });
  } finally {
    await fonts.end();
  }
});

test('when the theme’s script defines its scrambled-text element but that element fails while starting up, the hero heading of the French home page still shows the author name and the professional title after a short wait, without waiting for the long fallback', async ({
  page,
}) => {
  /* The theme's bundle loads and registers the element, but every element of the page fails
     while starting up, as when its setup throws in some browser: the element is registered,
     yet the heading's text never gets upgraded nor decoded. */
  await failCustomElements(page, 'on start-up', 'scramble-text');
  const scriptErrors: string[] = [];
  page.on('pageerror', (error) => scriptErrors.push(error.message));
  await page.goto('/fr/');
  expect(scriptErrors, 'scrambled-text element raised an error').not.toEqual([]);
  /* A short wait, well under the long fallback for a script that never arrives, not an exact
     delay: the visitor sees the heading soon after the element fails. */
  await expectHeroNameAndTitle(page, { timeout: 5000 });
});

test.describe('home page without a hero', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITHOUT_HERO);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('a home page whose front matter has no [params.hero] block displays no main heading, no tagline and no action buttons: only the header and its content', async ({
    page,
    context,
  }) => {
    await serveSite(context, SITE_WITHOUT_HERO, siteDirectory);
    await page.goto(`${SITE_WITHOUT_HERO.origin}/fr/`);
    /* The header is displayed as usual. */
    await expect(page.locator('header').getByRole('link', { name: 'Exemple', exact: true })).toBeVisible();
    /* The home page content (tests/fixtures/without-hero/content/_index.md) is displayed… */
    const main = page.getByRole('main');
    const homePageText = 'Accueil fictif sans hero : seul ce texte occupe le corps de la page.';
    await expect(main.getByText(homePageText)).toBeVisible();
    /* …without a hero: no main heading (h1, not even the author name), no tagline, no action
       buttons. The main content displays only the home page text. */
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(0);
    await expect(main.getByText('Jean Exemple')).toHaveCount(0);
    await expect(main.getByRole('link')).toHaveCount(0);
    await expect(main).toHaveText(homePageText);
  });

  test('on a home page without a hero and on another page, the theme’s script runs to its end without raising any error', async ({
    page,
    context,
  }) => {
    await serveSite(context, SITE_WITHOUT_HERO, siteDirectory);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(`${page.url()}: ${error.message}`));
    for (const address of ['/fr/', '/fr/page-longue/']) {
      await page.goto(`${SITE_WITHOUT_HERO.origin}${address}`);
      /* The script defines its two custom elements last: once both are defined, it has run
         to its end, so the absence of errors does not come from a script that did not run. */
      await page.waitForFunction(
        () => customElements.get('scramble-text') !== undefined && customElements.get('tick-field') !== undefined,
      );
    }
    expect(errors).toEqual([]);
  });
});

test.describe('home page without a hero, with or without clients', () => {
  let directoryWithoutClients: string;
  let directoryWithClients: string;
  test.beforeAll(() => {
    directoryWithoutClients = buildSite(SITE_WITHOUT_HERO);
    directoryWithClients = buildSite(SITE_WITH_OTHER_CLIENTS);
  });
  test.afterAll(() => {
    removeDirectory(directoryWithoutClients);
    removeDirectory(directoryWithClients);
  });

  test('on a home page without a hero, the page content comes right below the header, or right below a client band itself right below the header: no empty first screen, on a phone as on desktop', async ({
    page,
    context,
  }) => {
    await serveSite(context, SITE_WITHOUT_HERO, directoryWithoutClients);
    await serveSite(context, SITE_WITH_OTHER_CLIENTS, directoryWithClients);
    /* "Right below" is a relation, not an exact spacing: each gap stays under a quarter of the
       window's height, far from the window-high gap an empty first screen leaves. */
    for (const viewport of [{ width: 390, height: 844 }, ...DESKTOP_VIEWPORTS]) {
      const size = `${viewport.width} × ${viewport.height}`;
      const closeGap = viewport.height / 4;

      /* Without clients (tests/fixtures/without-hero/content/_index.md): the home page text
         starts right below the header. */
      await openHomeAt(page, viewport, SITE_WITHOUT_HERO.origin);
      const headerBox = (await page.locator('header').boundingBox())!;
      const headerBottom = headerBox.y + headerBox.height;
      const textWithoutClients = page.getByRole('main').getByText('Accueil fictif sans hero');
      await expect(textWithoutClients, `text without clients at ${size}`).toBeVisible();
      const textTopWithoutClients = (await textWithoutClients.boundingBox())!.y;
      expect(textTopWithoutClients, `text below the header, without clients, at ${size}`).toBeGreaterThanOrEqual(
        headerBottom - 1,
      );
      expect(
        textTopWithoutClients - headerBottom,
        `gap between the header and the text, without clients, at ${size}`,
      ).toBeLessThan(closeGap);

      /* With clients (tests/fixtures/other-clients/content/_index.md): the client band starts
         right below the header, and the home page text right below the band. */
      await openHomeAt(page, viewport, SITE_WITH_OTHER_CLIENTS.origin);
      const headerBoxWithClients = (await page.locator('header').boundingBox())!;
      const headerBottomWithClients = headerBoxWithClients.y + headerBoxWithClients.height;
      const band = await clientBandBox(page);
      expect(band, `client band at ${size}`).not.toBeNull();
      expect(band!.top, `client band below the header at ${size}`).toBeGreaterThanOrEqual(headerBottomWithClients - 1);
      expect(band!.top - headerBottomWithClients, `gap between the header and the client band at ${size}`).toBeLessThan(
        closeGap,
      );
      const textWithClients = page.getByRole('main').getByText('Accueil fictif d’un site qui déclare d’autres clients');
      await expect(textWithClients, `text with clients at ${size}`).toBeVisible();
      const textTopWithClients = (await textWithClients.boundingBox())!.y;
      expect(textTopWithClients, `text below the client band at ${size}`).toBeGreaterThanOrEqual(band!.bottom - 1);
      expect(textTopWithClients - band!.bottom, `gap between the client band and the text at ${size}`).toBeLessThan(
        closeGap,
      );
    }
  });
});

test.describe('home page with a hero and no clients', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITH_A_HERO_WITHOUT_CLIENTS);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('on phone as on desktop, on a home page with a hero and no clients, in a window tall enough for its content, the hero alone fills the window below the header: it starts right below the header and its bottom edge meets the bottom of the window', async ({
    page,
    context,
  }) => {
    await serveSite(context, SITE_WITH_A_HERO_WITHOUT_CLIENTS, siteDirectory);
    /* Checked at a tall phone window and at both desktop ones, where the hero's content does
       not set its height. */
    for (const viewport of TALL_VIEWPORTS) {
      const size = `${viewport.width} × ${viewport.height}`;
      await openHomeAt(page, viewport, SITE_WITH_A_HERO_WITHOUT_CLIENTS.origin);
      const { hero, heading, buttons } = await heroHeadingAndButtons(page, size);
      /* The home page (tests/fixtures/hero-without-clients/content/_index.md) declares no
         clients: no client band shares the first screen with the hero. */
      await expect(clientList(page), `client list at ${size}`).toHaveCount(0);
      await heightBelowHeader(page, viewport, { heading, buttons }, size);
      const headerBox = (await page.locator('header').boundingBox())!;
      const headerBottom = headerBox.y + headerBox.height;
      const heroBox = (await hero.boundingBox())!;
      const heroBottom = heroBox.y + heroBox.height;
      expect
        .soft(
          Math.abs(heroBox.y - headerBottom),
          `at ${size}, top of the hero (${heroBox.y} px) against the bottom of the header (${headerBottom} px)`,
        )
        .toBeLessThanOrEqual(1);
      expect
        .soft(
          Math.abs(heroBottom - viewport.height),
          `at ${size}, bottom of the hero (${heroBottom} px) against the bottom of the window (${viewport.height} px)`,
        )
        .toBeLessThanOrEqual(1);
    }
  });
});

/* Sizes the window to `viewport`, then opens the French home page of the test site served at
   `origin`, JavaScript off, and waits for its fonts. Not through `document.fonts.ready`: with
   JavaScript off, Firefox can leave it pending, whether the font files are served or blocked.
   Waits instead until the page has asked for IBM Plex Mono and none of its web fonts is still
   loading: each one ended loaded or in error, and the fonts displayed are the final ones. */
async function openHomeWithoutScriptAt(
  page: Page,
  viewport: { width: number; height: number },
  origin: string,
): Promise<void> {
  const size = `${viewport.width} × ${viewport.height}`;
  await page.setViewportSize(viewport);
  await page.goto(`${origin}/fr/`);
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const faces = [...document.fonts];
          return {
            monoAskedFor: faces.some((face) => /mono/i.test(face.family) && face.status !== 'unloaded'),
            stillLoading: faces.filter((face) => face.status === 'loading').map((face) => face.family),
          };
        }),
      { message: `web fonts settled at ${size}`, timeout: 10_000 },
    )
    .toEqual({ monoAskedFor: true, stillLoading: [] });
}

test.describe('home page of a single-language site', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITH_A_SINGLE_LANGUAGE);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test.describe('without JavaScript and with the fallback font', () => {
    /* Without JavaScript, the hero's height relies on CSS alone: the header's estimated
       height, which must also hold when the web fonts never arrive. */
    test.use({ javaScriptEnabled: false });

    test('on a single-language site, without JavaScript and with the web font files blocked, in a window tall enough for its content, the hero ends exactly where the client band begins and its bottom edge meets the bottom of the window, the band starting below the fold, within 1 px, on a phone as on desktop', async ({
      page,
      context,
    }) => {
      await serveSite(context, SITE_WITH_A_SINGLE_LANGUAGE, siteDirectory);
      /* The browser then renders the fallback fonts of the stacks. */
      const blockedFonts = await blockRequests(page, fontFilesUrl(SITE_WITH_A_SINGLE_LANGUAGE.origin));
      for (const viewport of TALL_VIEWPORTS) {
        const size = `${viewport.width} × ${viewport.height}`;
        await openHomeWithoutScriptAt(page, viewport, SITE_WITH_A_SINGLE_LANGUAGE.origin);
        /* The fonts really were blocked: the page asked for IBM Plex Mono, used by the
           header and the heading, and no web font ended up loaded. */
        expect(
          blockedFonts.some((url) => /mono/i.test(url)),
          `blocked font requests at ${size}: ${blockedFonts.join(', ')}`,
        ).toBe(true);
        const loadedFonts = await page.evaluate(() =>
          [...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family),
        );
        expect(loadedFonts, `web fonts loaded at ${size}`).toEqual([]);
        /* The site is single-language: the header shows no language switcher. */
        await expect(
          page.locator('header').getByRole('group', { name: 'Langue' }),
          `language switcher at ${size}`,
        ).toHaveCount(0);
        /* Without JavaScript the hero alone fills the window: the band starts below the fold. */
        await expectHeroToEndAtClientBand(page, viewport, size, 'hero');
      }
    });
  });
});

/* The top edge of each link of the header menu, in document order, and the number of lines
   they sit on: the distinct top edges, rounded to the pixel. All the links are measured in a
   single round trip to the page, which keeps a measure taken at many widths fast on every
   browser. */
async function menuLines(links: Locator): Promise<{ linkTops: number[]; lineCount: number }> {
  const linkTops = await links.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().y));
  return { linkTops, lineCount: new Set(linkTops.map((top) => Math.round(top))).size };
}

test.describe('home page of a site with a long menu', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITH_A_LONG_MENU);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('on a phone, when the menu wraps onto two lines, in a window tall enough for its content, the hero still ends exactly where the client band begins and the band’s bottom edge meets the bottom of the window: at 412 × 1100, within 1 px', async ({
    page,
    context,
  }) => {
    await serveSite(context, SITE_WITH_A_LONG_MENU, siteDirectory);
    const viewport = { width: 412, height: 1100 };
    const size = `${viewport.width} × ${viewport.height}`;
    await openHomeAt(page, viewport, SITE_WITH_A_LONG_MENU.origin);

    /* The menu is too long for a single line at 412 px: its links sit on two lines (three
       at 320 px). */
    const links = page.locator('header nav').getByRole('link');
    await expect(links).toHaveText(['Accueil', 'Réalisations', 'Parcours', 'Compétences', 'Publications', 'Contact']);
    const { linkTops, lineCount } = await menuLines(links);
    expect(lineCount, `at ${size}, lines of the menu (top edges of its links: ${linkTops.join(', ')})`).toBe(2);

    await expectHeroToEndAtClientBand(page, viewport, size);
  });
});

test.describe('home page of another site, with a different hero', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITH_ANOTHER_HERO);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('the hero shows this site’s author, title and only button, "Écrire à Camille", to its mailto: address, and not those of the example site', async ({
    page,
    context,
  }) => {
    await serveSite(context, SITE_WITH_ANOTHER_HERO, siteDirectory);
    await page.goto(`${SITE_WITH_ANOTHER_HERO.origin}/fr/`);
    /* The author comes from params.author (tests/fixtures/other-hero/hugo.toml), the title and
       the single [[params.hero.actions]] block from tests/fixtures/other-hero/content/_index.md.
       DOM text, as written there: the uppercase display is up to CSS. */
    await expect(mainContentHeading(page)).toHaveText(/^\s*Camille Fictive\s*Relieuse d’art\s*$/);
    /* The text of this home page has no link: the only link of the main content is this
       button (the header has its own links). */
    const main = page.getByRole('main');
    const links = main.getByRole('link');
    await expect(links).toHaveCount(1);
    await expect(links.first()).toHaveText('Écrire à Camille');
    await expect(links.first()).toHaveAttribute('href', 'mailto:camille@example.org');
    await expect(main.getByRole('link', { name: 'Voir les réalisations' })).toHaveCount(0);
    await expect(main.getByRole('link', { name: 'Contact' })).toHaveCount(0);
  });
});

test.describe('home page of a site whose hero has no title', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITH_A_HERO_WITHOUT_TITLE);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('the hero heading, which holds the author name only, decodes: right after load, the name is scrambled, and 4 s later it is in clear', async ({
    page,
    context,
  }) => {
    /* Animations are allowed, and time stands still from before the page loads, until the
       test advances it: animation frames and timers then run as they would in 4 s. */
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await stopClockBeforeLoad(page);
    await serveSite(context, SITE_WITH_A_HERO_WITHOUT_TITLE, siteDirectory);
    await page.goto(`${SITE_WITH_A_HERO_WITHOUT_TITLE.origin}/fr/`);
    const mainHeading = mainContentHeading(page);
    await expect(mainHeading).toHaveCount(1);
    /* What the visitor sees in the heading, whitespace excluded: the name, from params.author,
       alone, since the [params.hero] block of tests/fixtures/untitled-hero/content/_index.md
       has no title. */
    const inClear = 'Jean Exemple'.replace(/\s+/g, '');
    /* Right after load, none of its letters is shown: one sign in place of each one. */
    const shown = await textOnScreen(mainHeading);
    expect(Array.from(shown), `"${shown}" shows one sign per letter of the name`).toHaveLength(
      Array.from(inClear).length,
    );
    for (const character of Array.from(shown)) {
      expect(SIGNS, `"${character}", shown in "${shown}" right after load, is one of the signs`).toContain(character);
    }
    /* 4 s after load, the name is in clear. */
    await page.clock.runFor(4000);
    expect(await textOnScreen(mainHeading), '4 s after load').toBe(inClear);
  });
});

test.describe('home page of a site whose hero has long words, on a 320 px wide phone', () => {
  /* 320 px: the smallest common phone width (WCAG 1.4.10, reflow). */
  test.use({ viewport: { width: 320, height: 640 } });
  /* Only the mobile-chrome and mobile-safari projects emulate a phone (mobile viewport, touch
     screen, phone user agent): on the desktop projects, a 320 px window would only be a
     shrunken desktop browser. The condition reads the project's isMobile option rather than
     the isMobile fixture, which belongs to each test: without a test fixture, Playwright
     evaluates it before the beforeAll, and the desktop projects do not build the site for
     nothing. */
  test.skip(() => !test.info().project.use.isMobile, 'phone-specific behavior');
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITH_A_HERO_WITH_LONG_WORDS);
  });
  /* The test.skip above skips the beforeAll, but not the afterAll: on desktop, no site was
     built. */
  test.afterAll(() => {
    if (siteDirectory) removeDirectory(siteDirectory);
  });

  test('on a 320 px wide phone, a hero whose author name and title each contain a word of 12 characters or more never scrolls horizontally: every 250 ms while its heading decodes, then in clear, within 6 s, the name and the title stay within the width', async ({
    page,
    context,
  }) => {
    /* Animations are allowed, and time stands still from before the page loads, until the
       test advances it, step by step. */
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await stopClockBeforeLoad(page);
    await serveSite(context, SITE_WITH_A_HERO_WITH_LONG_WORDS, siteDirectory);
    await page.goto(`${SITE_WITH_A_HERO_WITH_LONG_WORDS.origin}/fr/`);
    const width = page.viewportSize()!.width;
    expect(width, 'window width').toBe(320);

    /* The author comes from params.author (tests/fixtures/hero-with-long-words/hugo.toml), the
       title from the [params.hero] block, title key, of
       tests/fixtures/hero-with-long-words/content/_index.md. "Vanderkerckhove-Fictive" and
       "Horlogère-restauratrice" have more than 12 characters. Both are in clear within 6 s
       of load. */
    const mainHeading = mainContentHeading(page);
    await expect(mainHeading).toHaveCount(1);
    const elements = {
      'author name (h1)': mainHeading,
      /* While it decodes, the title shows signs: it is found by the name it keeps for
         assistive technologies. */
      'professional title': mainHeading.getByLabel('Horlogère-restauratrice', { exact: true }),
    };
    const inClear = 'Apolline Vanderkerckhove-Fictive Horlogère-restauratrice'.replace(/\s+/g, '');
    const holdsASign = (text: string) => Array.from(text).some((character) => SIGNS.includes(character));
    /* Every 250 ms from load, while the heading still shows a sign, and at the first moment
       it shows none, the page does not scroll horizontally and the name and the title stay
       within the width. */
    let shown = '';
    let elapsedMs = 0;
    for (; elapsedMs <= 6000; elapsedMs += 250) {
      if (elapsedMs > 0) await page.clock.runFor(250);
      const moment = `${elapsedMs} ms after load`;
      shown = await textOnScreen(mainHeading);
      /* Right after load, the heading is scrambled: the test sees it while it decodes. */
      if (elapsedMs === 0) expect(holdsASign(shown), `"${shown}", shown right after load, holds a sign`).toBe(true);

      const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect.soft(pageWidth, `no horizontal scrolling ${moment}`).toBeLessThanOrEqual(width);
      for (const [name, element] of Object.entries(elements)) {
        const { left, right } = await displayedExtent(element);
        expect.soft(left, `left edge within the window ${moment}: ${name}`).toBeGreaterThanOrEqual(0);
        expect.soft(right, `right edge within the window ${moment}: ${name}`).toBeLessThanOrEqual(width);
      }
      if (!holdsASign(shown)) break;
    }
    /* The decoding ends: the heading is in clear, within 6 s of load, and fully visible. */
    expect(shown, `heading shown ${elapsedMs} ms after load, in clear`).toBe(inClear);
    await expect(mainHeading).toHaveText(/^\s*Apolline Vanderkerckhove-Fictive\s*Horlogère-restauratrice\s*$/);
    await expect(mainHeading, 'author name (h1)').toBeVisible();
    await expect(mainHeading.getByText('Horlogère-restauratrice', { exact: true }), 'professional title').toBeVisible();
  });
});

test.describe('home page of a site served under /portfolio/, with a button declared by a url from the site root', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_UNDER_PORTFOLIO_WITH_A_URL_FROM_THE_ROOT);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('served under /portfolio/, a hero button declared by url = "/fr/page-longue/", relative to the site root, leads to /portfolio/fr/page-longue/', async ({
    page,
    context,
  }) => {
    const site = SITE_UNDER_PORTFOLIO_WITH_A_URL_FROM_THE_ROOT;
    await serveSite(context, site, siteDirectory);
    await page.goto(`${site.origin}/portfolio/fr/`);
    /* The single button of tests/fixtures/url-from-the-root/content/_index.md declares
       url = '/fr/page-longue/': the page exampleSite/content/page-longue.fr.md, from the site
       root. Served under /portfolio/, this site publishes it at /portfolio/fr/page-longue/. */
    const button = firstHeroButton(page);
    await expect(button).toHaveText('Lire la page longue');
    await expect(button).toHaveAttribute('href', '/portfolio/fr/page-longue/');
    await button.click();
    await expect(page).toHaveURL(`${site.origin}/portfolio/fr/page-longue/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page longue');
  });
});

test.describe('home page of a site served under /portfolio/, with a button declared by a url from the site root that starts with the same word as the subpath', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_UNDER_PORTFOLIO_WITH_A_URL_STARTING_WITH_THE_SUBPATH);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('served under /portfolio/, a hero button declared by url = "/portfolio/galerie/", relative to the site root and starting with the same word as the subpath, still gets the prefix: it leads to /portfolio/portfolio/galerie/', async ({
    page,
    context,
  }) => {
    const site = SITE_UNDER_PORTFOLIO_WITH_A_URL_STARTING_WITH_THE_SUBPATH;
    await serveSite(context, site, siteDirectory);
    await page.goto(`${site.origin}/portfolio/fr/`);
    /* The single button of tests/fixtures/url-starting-with-the-subpath/content/_index.md
       declares url = '/portfolio/galerie/': the galerie.md page of the same fixture, published
       at /portfolio/galerie/ from the site root. Served under /portfolio/, this site publishes
       it at /portfolio/portfolio/galerie/. */
    const button = firstHeroButton(page);
    await expect(button).toHaveText('Voir la galerie');
    await expect(button).toHaveAttribute('href', '/portfolio/portfolio/galerie/');
    await button.click();
    await expect(page).toHaveURL(`${site.origin}/portfolio/portfolio/galerie/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Galerie');
  });
});

/* The number of hero error messages in a failed build's output: Hugo logs each one once, on
   its own line, and each starts with "hero:". */
function heroErrorCount(errors: string): number {
  return (errors.match(/\bhero:/g) ?? []).length;
}

/* The lines of the build's errors that are hero error messages. */
function heroMessages(errors: string): string[] {
  return errors.split('\n').filter((line) => /\bhero:/.test(line));
}

/* The lines of the build's errors that are hero error messages and contain this text, such as
   a pageRef as written in the front matter or as quoted by the message. */
function heroMessagesContaining(errors: string, text: string): string[] {
  return heroMessages(errors).filter((line) => line.includes(text));
}

/* The lines of the build's errors that are hero error messages saying a url must be a text,
   whatever the rest of the wording. */
function heroMessagesSayingUrlMustBeAText(errors: string): string[] {
  return heroMessages(errors).filter(
    (line) => /\burl\b/.test(line) && /\b(?:must|should)\s+be\b.*\btext\b/i.test(line),
  );
}

/* The lines of the build's errors that are hero error messages saying a url has whitespace,
   whatever the rest of the wording. */
function heroMessagesSayingUrlHasWhitespace(errors: string): string[] {
  return heroMessages(errors).filter((line) => /\burl\b/.test(line) && /\bwhitespace\b/i.test(line));
}

/* A message naming a hero button by its position, as "button 2" or "button #2", in any case. */
function namesButton(position: number): RegExp {
  return new RegExp(`\\bbutton\\s+#?${position}\\b`, 'i');
}

/* A message saying a button has neither of its two destination fields, whatever the wording:
   "neither a url nor a pageRef", "no url and no pageRef", "both fields are missing"… */
const BOTH_FIELDS_MISSING =
  /\bneither\b.*\bnor\b|\bno\s+url\b.*\b(?:and|or|nor)\s+(?:no\s+)?pageRef\b|\bno\s+pageRef\b.*\b(?:and|or|nor)\s+(?:no\s+)?url\b|\bboth\b.*\b(?:missing|absent)\b|\b(?:missing|lacks|lacking)\b.*\bboth\b/i;

/* A message saying a button declares both of its two destination fields, whatever the
   wording: "declares both a url and a pageRef", "needs only one", "not both"… */
const BOTH_FIELDS_DECLARED = /\bboth\b|\b(?:only|just|exactly)\s+one\b|\bone or the other\b/i;

/* A hero message saying, on its own line, that the pageRef must be a page reference, whatever the
   rest of the wording. */
const PAGE_REF_MUST_BE_A_PAGE_REFERENCE = /\bhero:.*\bpageRef\b.*\b(?:must|should)\s+be\b.*\bpage\s+reference\b/i;

/* A hero message saying, on its own line, how to write the buttons: as a list of tables,
   [[params.hero.actions]], whatever the rest of the wording. */
const BUTTONS_MUST_BE_WRITTEN_AS_A_LIST = /\bhero:.*\[\[params\.hero\.actions\]\]/;

/* A hero message saying, on its own line, that the pageRef is empty or blank. */
const PAGE_REF_IS_EMPTY = /\bhero:.*\bpageRef\b.*\b(?:empty|blank)\b/i;

/* A hero message saying, on its own line, that the url is empty or blank. */
const URL_IS_EMPTY = /\bhero:.*\burl\b.*\b(?:empty|blank)\b/i;

/* A message saying that the label is empty or blank, whatever the rest of the wording. */
const LABEL_IS_EMPTY = /\blabel\b.*\b(?:empty|blank)\b/i;

/* The lines of the build's errors that match this message pattern and name both of a
   button's destination fields, url and pageRef, on that same line. */
function destinationFieldMessages(errors: string, message: RegExp): string[] {
  return errors.split('\n').filter((line) => message.test(line) && /\burl\b/.test(line) && /\bpageRef\b/.test(line));
}

test.describe('hero content errors: build failure', () => {
  runBuildTestsInOneProjectOnly();

  test.describe('a site whose hero button declares a pageRef that matches no page', () => {
    /* The tests below check the same build: run one after the other in one worker, rather than in
       parallel, they share a single build of the site. */
    test.describe.configure({ mode: 'default' });
    let pageRefNotFoundBuild: BuildAttempt;
    test.beforeAll(() => {
      pageRefNotFoundBuild = tryToBuildSite(SITE_WITH_A_PAGE_REF_NOT_FOUND);
    });

    test('a home page where a hero button declares a pageRef that matches no page makes the site build fail with a single hero error message, which cites this pageRef and gives the possible causes: a missing translation, a draft, a future date or an expired page', () => {
      /* The first button of tests/fixtures/page-ref-not-found/content/_index.md declares
         pageRef = '/page-fictive-introuvable', which the site does not contain. Rather than a
         button without a destination, the person building the site must get a failure that names
         this pageRef. A message that only says the pageRef matches no page would send them looking
         for a missing file, while the page may be right there, in another language or left out of
         the build: as the projects error does for a page that cannot be found, the message must
         give as possible causes a missing translation (translation, translated…), a draft, a date
         in the future (future, scheduled) and an expiry date passed (expired), whatever the rest of
         the wording. Any other hero message, such as blaming the button for having no destination
         at all, would mislead them: this one must be the only one. */
      const build = pageRefNotFoundBuild;
      expect(build.succeeded, 'the site build should fail').toBe(false);
      expect(heroErrorCount(build.errors), 'number of hero error messages').toBe(1);
      expect(build.errors, 'the error message should name the pageRef').toContain('/page-fictive-introuvable');
      expect(build.errors, 'the error message should name a missing translation as a possible cause').toMatch(
        /translat/i,
      );
      expect(build.errors, 'the error message should name a draft as a possible cause').toMatch(/\bdraft\b/i);
      expect(build.errors, 'the error message should name a future date as a possible cause').toMatch(
        /future|scheduled/i,
      );
      expect(build.errors, 'the error message should name an expired page as a possible cause').toMatch(/expir/i);
    });

    test("a home page where a hero button's pageRef matches no page makes the site build fail with an error message that names the home page's language, for a French and for an English home page", () => {
      /* The first button of tests/fixtures/page-ref-not-found/content/_index.md, a French home
         page, declares pageRef = '/page-fictive-introuvable', and that of
         tests/fixtures/english-home-page-ref-not-found/content/_index.en.md, an English home
         page, pageRef = '/imaginary-missing-page': neither page exists. The page may exist in
         the other language only, so that the person building the site must know in which
         language the pageRef was looked for: as the projects error does, the hero message that
         names this pageRef must name, on that same line, the home page's language by its code,
         as written in the site's configuration and in the content file names (fr, en), whatever
         the rest of the wording. The code is looked for as a word that no other word follows, so
         that the letters "en" or "fr" met as a word inside the message's prose do not pass for
         it. Both languages, so that a message naming a language written in the template does
         not pass. */
      const cases: { name: string; attemptBuild: () => BuildAttempt; pageRef: string; language: string }[] = [
        {
          name: 'a French home page',
          attemptBuild: () => pageRefNotFoundBuild,
          pageRef: '/page-fictive-introuvable',
          language: 'fr',
        },
        {
          name: 'an English home page',
          attemptBuild: () => tryToBuildSite(SITE_WITH_AN_ENGLISH_HOME_PAGE_REF_NOT_FOUND),
          pageRef: '/imaginary-missing-page',
          language: 'en',
        },
      ];
      for (const { name, attemptBuild, pageRef, language } of cases) {
        const build = attemptBuild();
        expect(build.succeeded, `with ${name}, the site build should fail`).toBe(false);
        const messages = heroMessagesContaining(build.errors, pageRef);
        expect(messages, `with ${name}, hero error messages that name the pageRef, in:\n${build.errors}`).not.toEqual(
          [],
        );
        expect(
          messages.filter((line) => new RegExp(languageCodePattern(language), 'u').test(line)),
          `with ${name}, hero error messages that name the pageRef and the home page's language, ${language}`,
        ).not.toEqual([]);
      }
    });

    test("a home page where a hero button's pageRef matches no page makes the site build fail with an error message that gives a page that does not exist, or a typo in the reference, as a possible cause", () => {
      /* The first button of tests/fixtures/page-ref-not-found/content/_index.md declares
         pageRef = '/page-fictive-introuvable', which the site does not contain. The message
         already names causes where the page exists but is left out (a missing translation, a
         draft, a future date, an expired page); the most common cause, though, is a page that
         does not exist at all or a reference typed wrong. A message that leaves it out would
         send the person building the site looking at the page's front matter rather than at the
         reference: the hero message that names this pageRef must, on that same line, give as a
         possible cause a page that does not exist (does not exist, nonexistent) or a typo
         (typo, misspelled), whatever the rest of the wording. */
      const build = pageRefNotFoundBuild;
      expect(build.succeeded, 'the site build should fail').toBe(false);
      const messages = heroMessagesContaining(build.errors, '/page-fictive-introuvable');
      expect(messages, `hero error messages that name the pageRef, in:\n${build.errors}`).not.toEqual([]);
      expect(
        messages.filter((line) => /\b(does not|doesn't) exist|\bnon-?existent\b|\btypo|\bmisspel/i.test(line)),
        'hero error messages that name the pageRef and give a page that does not exist or a typo as a possible cause',
      ).not.toEqual([]);
    });
  });

  test('a home page where a hero button declares a pageRef to a page with [build] render = "never" makes the site build fail, with an error message that cites this pageRef and says the page is not published', () => {
    /* The first button of tests/fixtures/never-rendered-ref/content/_index.md declares
       pageRef = '/atelier-ferme', a page of the same fixture that exists but declares
       [build] render = 'never': Hugo finds it, but publishes nothing for it. Rather than a
       button with an empty address, the person building the site must get a failure that
       names this pageRef and says that the page is not published, whatever exact
       wording is chosen. */
    const build = tryToBuildSite(SITE_WITH_A_PAGE_REF_TO_AN_UNPUBLISHED_PAGE);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(build.errors, 'the error message should name the pageRef').toContain('/atelier-ferme');
    expect(build.errors, 'the error message should say the page is not published').toMatch(/\bnot\s+published\b/i);
  });

  test('a home page where a hero button declares a pageRef to a page with [build] render = "link" makes the site build fail, with an error message that cites this pageRef and says the page is not published', () => {
    /* The first button of tests/fixtures/link-rendered-ref/content/_index.md declares
       pageRef = '/atelier-vitrine', a page of the same fixture that declares
       [build] render = 'link': Hugo gives it an address, but writes no page there. Rather than
       a button leading to a missing page, the person building the site must get a failure that
       names this pageRef and says that the page is not published, whatever exact
       wording is chosen. */
    const build = tryToBuildSite(SITE_WITH_A_PAGE_REF_TO_A_LINK_ONLY_PAGE);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(build.errors, 'the error message should name the pageRef').toContain('/atelier-vitrine');
    expect(build.errors, 'the error message should say the page is not published').toMatch(/\bnot\s+published\b/i);
  });

  test('a home page where a hero button has no label makes the site build fail, with an error message that cites the missing label field', () => {
    /* The second button of tests/fixtures/unlabeled-button/content/_index.md has a valid
       url = '#contact' but no label. Rather than an empty link, the person building the site
       must get a failure whose message names the label field of the front matter, whatever
       wording is chosen. */
    const build = tryToBuildSite(SITE_WITH_A_BUTTON_WITHOUT_LABEL);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(build.errors).toMatch(/\blabel\b/);
  });

  test('a home page where a hero button has neither url nor pageRef makes the site build fail, with an error message that cites both fields and, on that same line, says both are missing', () => {
    /* The second button of tests/fixtures/button-without-destination/content/_index.md has a
       label but neither url nor pageRef. Rather than a link that leads nowhere, the person
       building the site must get a failure whose message names the url and pageRef fields of
       the front matter and, on that same line, says that both are missing, whatever wording is
       chosen: "neither … nor …", "no url and no pageRef", "both … missing"… */
    const build = tryToBuildSite(SITE_WITH_A_BUTTON_WITHOUT_DESTINATION);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(
      destinationFieldMessages(build.errors, BOTH_FIELDS_MISSING),
      `error messages that name the url and pageRef fields and say both are missing, in:\n${build.errors}`,
    ).not.toEqual([]);
  });

  test('a home page where a hero button declares both a url and a pageRef makes the site build fail with a single hero error message, which cites both fields and, on that same line, says both are declared', () => {
    /* The second button of tests/fixtures/button-with-two-destinations/content/_index.md has a
       label and declares both url = '#contact' and pageRef = '/work', two valid
       destinations. Rather than a link where one of the two destinations would be silently
       ignored, the person building the site must get a failure whose message names the url
       and pageRef fields of the front matter and, on that same line, says that both are
       declared, whatever wording is chosen: "declares both …", "needs only one"… Any other
       hero message, such as blaming them for having neither, would mislead them: this one
       must be the only one, and must not say that both are missing either. */
    const build = tryToBuildSite(SITE_WITH_A_BUTTON_WITH_URL_AND_PAGE_REF);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(heroErrorCount(build.errors), 'number of hero error messages').toBe(1);
    expect(
      destinationFieldMessages(build.errors, BOTH_FIELDS_DECLARED),
      `error messages that name the url and pageRef fields and say both are declared, in:\n${build.errors}`,
    ).not.toEqual([]);
    expect(build.errors, 'the error message should not say both fields are missing').not.toMatch(BOTH_FIELDS_MISSING);
  });

  test("a home page where a hero button declares a url next to a pageRef that Hugo reads as false (an empty text, and false) makes the site build fail with a single hero error message, the pageRef's own one (empty, or must be a page reference), and no message saying both fields are declared", () => {
    /* The second button of tests/fixtures/address-and-unfilled-target/content/_index.md has
       a label and declares url = '#contact' and pageRef = '', an empty text, and that of
       tests/fixtures/address-and-false-target/content/_index.md url = '#contact' and
       pageRef = false. Hugo reads both pageRef values as false, and the pageRef itself is
       wrong: the person building the site must first fix it, so that they get only the
       pageRef's own error, whatever the rest of the wording: for the empty text, that the
       pageRef is empty; for false, that the pageRef must be a page reference. A message
       saying that both fields are declared would send them removing one of the two before
       they know what is wrong with the pageRef: this one must be the only hero message, and
       no hero message must say both are declared. An empty text and false, so that a check
       made for a single value Hugo reads as false does not pass. */
    const cases: { name: string; site: BuiltSite; pageRefError: RegExp; pageRefErrorDescription: string }[] = [
      {
        name: 'an empty text as pageRef',
        site: SITE_WITH_A_BUTTON_WITH_URL_AND_EMPTY_PAGE_REF,
        pageRefError: PAGE_REF_IS_EMPTY,
        pageRefErrorDescription: 'the pageRef is empty',
      },
      {
        name: 'false as pageRef',
        site: SITE_WITH_A_BUTTON_WITH_URL_AND_FALSE_PAGE_REF,
        pageRefError: PAGE_REF_MUST_BE_A_PAGE_REFERENCE,
        pageRefErrorDescription: 'the pageRef must be a page reference',
      },
    ];
    for (const { name, site, pageRefError, pageRefErrorDescription } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with ${name}, the site build should fail`).toBe(false);
      expect(heroErrorCount(build.errors), `with ${name}, number of hero error messages, in:\n${build.errors}`).toBe(1);
      expect(build.errors, `with ${name}, the error message should say ${pageRefErrorDescription}`).toMatch(
        pageRefError,
      );
      expect(
        heroMessages(build.errors).filter((line) => BOTH_FIELDS_DECLARED.test(line)),
        `with ${name}, no hero error message should say both fields are declared, in:\n${build.errors}`,
      ).toEqual([]);
    }
  });

  test('a home page where a hero button declares a pageRef that is not a text but a table or a number makes the site build fail with a single hero error message that says the pageRef must be a page reference, without a template execution error after it', () => {
    /* The first button of tests/fixtures/table-as-button-target/content/_index.md declares
       pageRef = { path = '/work' }, a table, and that of
       tests/fixtures/number-as-button-target/content/_index.md pageRef = 42, a number, rather
       than a page reference, a text. Rather than a Go template execution error about a function
       called with a table, or a message saying that the page "42" cannot be found, the person
       building the site must get a single hero error message that names the pageRef field and
       says, on that same line, that it must be a page reference, whatever the rest of the
       wording, and no Go template execution error that would follow it and bury it in technical
       jargon. Two fixtures, so that a check, or a message, made for a single type does not
       pass. */
    const cases: { name: string; site: BuiltSite }[] = [
      { name: 'a table as pageRef', site: SITE_WITH_A_PAGE_REF_AS_TABLE },
      { name: 'a number as pageRef', site: SITE_WITH_A_PAGE_REF_AS_NUMBER },
    ];
    for (const { name, site } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with ${name}, the site build should fail`).toBe(false);
      expect(heroErrorCount(build.errors), `with ${name}, number of hero error messages`).toBe(1);
      expect(build.errors, `with ${name}, the error message should say the pageRef must be a page reference`).toMatch(
        PAGE_REF_MUST_BE_A_PAGE_REFERENCE,
      );
      expect(build.errors, `with ${name}, no template execution error should follow the error message`).not.toMatch(
        TEMPLATE_EXECUTION_ERROR,
      );
    }
  });

  test('a home page where a hero button declares a pageRef that is not a text and that Hugo reads as false (an empty table, an empty list, the number 0 or false) makes the site build fail with a single hero error message that says the pageRef must be a page reference, without a template execution error after it', () => {
    /* The first button of tests/fixtures/empty-table-as-button-target/content/_index.md
       declares pageRef = {}, an empty table, that of
       tests/fixtures/empty-list-as-button-target/content/_index.md pageRef = [], an empty list,
       that of tests/fixtures/zero-as-button-target/content/_index.md pageRef = 0, and that of
       tests/fixtures/false-as-button-target/content/_index.md pageRef = false. None is a page
       reference, a text, and Hugo reads all four as false: rather than a Go template execution
       error, or a message saying the button has neither a url nor a pageRef when it does
       declare one, the person building the site must get a single hero error message that
       names the pageRef field and says, on that same line, that it must be a page reference,
       whatever the rest of the wording, and no Go template execution error that would follow it
       and bury it in technical jargon. Four fixtures, so that a check made for a single empty
       or false value does not pass. */
    const cases: { name: string; site: BuiltSite }[] = [
      { name: 'an empty table as pageRef', site: SITE_WITH_A_PAGE_REF_AS_AN_EMPTY_TABLE },
      { name: 'an empty list as pageRef', site: SITE_WITH_A_PAGE_REF_AS_AN_EMPTY_LIST },
      { name: 'the number 0 as pageRef', site: SITE_WITH_A_PAGE_REF_AS_ZERO },
      { name: 'false as pageRef', site: SITE_WITH_A_PAGE_REF_AS_FALSE },
    ];
    for (const { name, site } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with ${name}, the site build should fail`).toBe(false);
      expect(heroErrorCount(build.errors), `with ${name}, number of hero error messages`).toBe(1);
      expect(build.errors, `with ${name}, the error message should say the pageRef must be a page reference`).toMatch(
        PAGE_REF_MUST_BE_A_PAGE_REFERENCE,
      );
      expect(build.errors, `with ${name}, no template execution error should follow the error message`).not.toMatch(
        TEMPLATE_EXECUTION_ERROR,
      );
    }
  });

  test('a home page whose hero buttons are not a list (named tables such as [params.hero.actions.a] and [params.hero.actions.b], and a single button written [params.hero.actions] with single brackets) makes the site build fail with a single hero error message that says to write the buttons as [[params.hero.actions]], without a template execution error after it', () => {
    /* tests/fixtures/named-button-tables/content/_index.md writes its two hero buttons as named
       tables, [params.hero.actions.a] and [params.hero.actions.b], and
       tests/fixtures/lone-button-table/content/_index.md its only button as
       [params.hero.actions], with single brackets: in both, Hugo reads the buttons as a table
       rather than a list. Rather than a Go template execution error from numbering the buttons
       as if they were a list, the person building the site must get a single hero error message
       that says, on its own line, to write the buttons as [[params.hero.actions]], whatever the
       rest of the wording, and no Go template execution error that would follow it and bury it in
       technical jargon. Two fixtures, so that a check made for a single shape (a table of tables,
       or a table of texts) does not pass. */
    const cases: { name: string; site: BuiltSite }[] = [
      { name: 'buttons as named tables', site: SITE_WITH_HERO_BUTTONS_AS_NAMED_TABLES },
      { name: 'a single button with single brackets', site: SITE_WITH_A_HERO_BUTTON_AS_A_SINGLE_TABLE },
    ];
    for (const { name, site } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with ${name}, the site build should fail`).toBe(false);
      expect(heroErrorCount(build.errors), `with ${name}, number of hero error messages, in:\n${build.errors}`).toBe(1);
      expect(
        build.errors,
        `with ${name}, the error message should say to write the buttons as [[params.hero.actions]]`,
      ).toMatch(BUTTONS_MUST_BE_WRITTEN_AS_A_LIST);
      expect(build.errors, `with ${name}, no template execution error should follow the error message`).not.toMatch(
        TEMPLATE_EXECUTION_ERROR,
      );
    }
  });

  test('a home page whose hero buttons are an empty text or false instead of a list makes the site build fail with the same error message as a single button written with single brackets, alone, without a template execution error after it', () => {
    /* tests/fixtures/empty-text-instead-of-links declares actions = '' in its hero and
       tests/fixtures/false-instead-of-links actions = false: an empty value written where a list
       of buttons belongs. Unlike a hero that leaves out the actions key, which shows no buttons,
       this is a content mistake: rather than buttons that quietly disappear, the person building
       the site must get the failure a button written with single brackets gets,
       tests/fixtures/lone-button-table, with the same message: one hero error message, the very
       line that button gets, whatever its wording, and no Go template execution error that would
       follow it and bury it in technical jargon. All three home pages are French. Two fixtures,
       so that rejecting only one of the two empty values does not pass. */
    const tableBuild = tryToBuildSite(SITE_WITH_A_HERO_BUTTON_AS_A_SINGLE_TABLE);
    expect(tableBuild.succeeded, 'with a single button with single brackets, the site build should fail').toBe(false);
    const expectedMessages = heroMessages(tableBuild.errors);
    expect(
      expectedMessages,
      `with a single button with single brackets, one hero error message, in:\n${tableBuild.errors}`,
    ).toHaveLength(1);
    const cases: { name: string; site: BuiltSite }[] = [
      { name: 'buttons as an empty text', site: SITE_WITH_HERO_BUTTONS_AS_AN_EMPTY_TEXT },
      { name: 'buttons as false', site: SITE_WITH_HERO_BUTTONS_AS_FALSE },
    ];
    for (const { name, site } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with ${name}, the site build should fail`).toBe(false);
      expect(
        heroMessages(build.errors),
        `with ${name}, the error message of a single button with single brackets, alone, in:\n${build.errors}`,
      ).toEqual(expectedMessages);
      expect(build.errors, `with ${name}, no template execution error should follow the error message`).not.toMatch(
        TEMPLATE_EXECUTION_ERROR,
      );
    }
  });

  test('a home page where a hero button declares a pageRef with whitespace at its start or end makes the site build fail with a single hero error message that quotes this pageRef and says it has whitespace, which Hugo does not trim', () => {
    /* The first button of tests/fixtures/button-target-with-trailing-space/content/_index.md
       declares pageRef = '/work ', with a trailing space, and that of
       tests/fixtures/button-target-with-leading-tab/content/_index.md pageRef = "\t/work",
       with a leading tab: '/work' exists, but Hugo does not trim the whitespace, so that it
       finds no page. A message that only says the pageRef matches no page would show the person
       building the site a reference that looks right, the whitespace being invisible in it: the
       message must quote the pageRef as Go's %q does, which shows the whitespace ("/work ",
       "\t/work"), and say, on that same line, that it has whitespace, whatever the rest of
       the wording. Any other hero message, such as one saying the page cannot be found, would
       send them looking elsewhere: this one must be the only one. A trailing space and a leading
       tab, so that checking only one end, or only the space character, does not pass. */
    const cases: { name: string; site: BuiltSite; quoted: string }[] = [
      { name: 'a trailing space', site: SITE_WITH_A_PAGE_REF_WITH_A_TRAILING_SPACE, quoted: '"/work "' },
      { name: 'a leading tab', site: SITE_WITH_A_PAGE_REF_WITH_A_LEADING_TAB, quoted: '"\\t/work"' },
    ];
    for (const { name, site, quoted } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with ${name}, the site build should fail`).toBe(false);
      expect(heroErrorCount(build.errors), `with ${name}, number of hero error messages`).toBe(1);
      const messages = heroMessagesContaining(build.errors, quoted).filter((line) => /\bwhitespace\b/i.test(line));
      expect(
        messages,
        `with ${name}, hero error messages that quote the pageRef as ${quoted} and say it has whitespace, in:\n${build.errors}`,
      ).not.toEqual([]);
    }
  });

  test('a home page where a hero button declares a pageRef made only of whitespace makes the site build fail with a single hero error message that says the pageRef is empty', () => {
    /* The first button of tests/fixtures/button-target-of-spaces-only/content/_index.md
       declares pageRef = " \t ": a space, a tab and a space, and no page reference at all. A
       message saying this pageRef has whitespace at its start or end, to be trimmed, would send
       the person building the site looking for a reference inside it that is not there: the
       message must name the pageRef field and say, on that same line, that it is empty (or
       blank), whatever the rest of the wording. Any other hero message, such as one saying the
       page cannot be found or that the button has no destination, would mislead them: this one
       must be the only one. A tab between two spaces, so that checking only the space
       character does not pass. */
    const build = tryToBuildSite(SITE_WITH_A_WHITESPACE_ONLY_PAGE_REF);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(heroErrorCount(build.errors), 'number of hero error messages').toBe(1);
    expect(build.errors, 'the error message should say the pageRef is empty').toMatch(PAGE_REF_IS_EMPTY);
  });

  test("a home page where a hero button's pageRef is an empty text makes the site build fail with a single hero error message that says the pageRef is empty", () => {
    /* The first button of tests/fixtures/button-target-left-unfilled/content/_index.md
       declares pageRef = '', an empty text, and no url. The button does declare a pageRef: a
       message saying it has neither a url nor a pageRef would send the person building the
       site looking for a field that is right there. The message must name the pageRef field
       and say, on that same line, that it is empty (or blank), whatever the rest of the
       wording. Any other hero message, such as one saying the button has no destination,
       would mislead them: this one must be the only one. */
    const build = tryToBuildSite(SITE_WITH_AN_EMPTY_PAGE_REF);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(heroErrorCount(build.errors), 'number of hero error messages').toBe(1);
    expect(build.errors, 'the error message should say the pageRef is empty').toMatch(PAGE_REF_IS_EMPTY);
  });

  test("a home page where a hero button's pageRef is not a text, is empty, is padded, references an unpublished page, or where a button has both a url and a pageRef, neither, or no label, makes the site build fail with an error message that names the home page's language, for French home pages and for an English one", () => {
    /* A bilingual site has a home page per language, each with its own hero buttons: an error
       message that does not say which language's home page holds the bad button leaves the person
       building the site to look for it in every content/_index.<language>.md file. The message for
       a pageRef that matches no page already names the home page's language by its code (fr, en);
       the messages for a pageRef that is not a text, an empty one, one with whitespace at its
       start or end, one that references a page that is not published, and for a button with both
       a url and a pageRef, with neither or without a label must name it too, whatever the rest of
       the wording. Each French home page comes from the fixture of the test of its message above
       and holds a single bad button; the English one, from
       tests/fixtures/english-home-bad-buttons/content/_index.en.md, holds a bad button of each
       kind, seven in all. Every hero error message must be there, one per bad button, and each
       must name, on its own line, the home page's language, looked for, as in the test on a
       pageRef that matches no page, as a word that no other word follows. A French home page and
       an English one, so that a language written in the template does not pass. */
    const cases: { name: string; site: BuiltSite; language: string; badButtons: number }[] = [
      {
        name: 'a French home page with a table as pageRef',
        site: SITE_WITH_A_PAGE_REF_AS_TABLE,
        language: 'fr',
        badButtons: 1,
      },
      {
        name: 'a French home page with an empty pageRef',
        site: SITE_WITH_AN_EMPTY_PAGE_REF,
        language: 'fr',
        badButtons: 1,
      },
      {
        name: 'a French home page with a pageRef with a trailing space',
        site: SITE_WITH_A_PAGE_REF_WITH_A_TRAILING_SPACE,
        language: 'fr',
        badButtons: 1,
      },
      {
        name: 'a French home page with a pageRef to an unpublished page',
        site: SITE_WITH_A_PAGE_REF_TO_AN_UNPUBLISHED_PAGE,
        language: 'fr',
        badButtons: 1,
      },
      {
        name: 'a French home page with a button with both a url and a pageRef',
        site: SITE_WITH_A_BUTTON_WITH_URL_AND_PAGE_REF,
        language: 'fr',
        badButtons: 1,
      },
      {
        name: 'a French home page with a button with neither url nor pageRef',
        site: SITE_WITH_A_BUTTON_WITHOUT_DESTINATION,
        language: 'fr',
        badButtons: 1,
      },
      {
        name: 'a French home page with a button without a label',
        site: SITE_WITH_A_BUTTON_WITHOUT_LABEL,
        language: 'fr',
        badButtons: 1,
      },
      {
        name: 'an English home page with a bad button of each kind',
        site: SITE_WITH_AN_ENGLISH_HOME_WITH_BAD_BUTTONS,
        language: 'en',
        badButtons: 7,
      },
    ];
    for (const { name, site, language, badButtons } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with ${name}, the site build should fail`).toBe(false);
      const messages = heroMessages(build.errors);
      expect(messages, `with ${name}, hero error messages, one per bad button, in:\n${build.errors}`).toHaveLength(
        badButtons,
      );
      expect(
        messages.filter((line) => !new RegExp(languageCodePattern(language), 'u').test(line)),
        `with ${name}, hero error messages that do not name the home page's language, ${language}`,
      ).toEqual([]);
    }
  });

  test('a home page where a hero button is badly filled — its pageRef is not a text, is empty, is padded, references an unpublished page, or the button has both a url and a pageRef, neither, or no label — makes the site build fail with an error message that gives the position of that button, for the first and the second button', () => {
    /* A hero holds several buttons, often with the same fields: a message that does not say which
       button is badly filled leaves the person building the site to check each of them. The hero
       message for each kind of bad button must give its position among the hero's buttons,
       counted from 1 ("button 1", "button 2"), as the projects messages give an entry's position,
       whatever the rest of the wording. Each kind is checked with the bad button first, the
       second well filled in, and with the bad button second, the first well filled in: the
       fixtures of the tests of these messages above, and those of the sites declared last in
       tests/helpers/built-site.ts, which put the bad button at the other position. Two positions
       for each kind, so that a position written in the template does not pass. Each home page
       holds a single bad button, so that the position is looked for on the hero message's line. */
    const cases: { name: string; site: BuiltSite; position: number }[] = [
      { name: 'a table as the first pageRef', site: SITE_WITH_A_PAGE_REF_AS_TABLE, position: 1 },
      {
        name: 'a table as the second pageRef',
        site: SITE_WITH_A_PAGE_REF_AS_TABLE_ON_THE_SECOND_BUTTON,
        position: 2,
      },
      { name: 'an empty first pageRef', site: SITE_WITH_AN_EMPTY_PAGE_REF, position: 1 },
      { name: 'an empty second pageRef', site: SITE_WITH_AN_EMPTY_PAGE_REF_ON_THE_SECOND_BUTTON, position: 2 },
      {
        name: 'a first pageRef with a trailing space',
        site: SITE_WITH_A_PAGE_REF_WITH_A_TRAILING_SPACE,
        position: 1,
      },
      {
        name: 'a second pageRef with a trailing space',
        site: SITE_WITH_A_PAGE_REF_WITH_A_TRAILING_SPACE_ON_THE_SECOND_BUTTON,
        position: 2,
      },
      {
        name: 'a first pageRef to an unpublished page',
        site: SITE_WITH_A_PAGE_REF_TO_AN_UNPUBLISHED_PAGE,
        position: 1,
      },
      {
        name: 'a second pageRef to an unpublished page',
        site: SITE_WITH_A_PAGE_REF_TO_AN_UNPUBLISHED_PAGE_ON_THE_SECOND_BUTTON,
        position: 2,
      },
      {
        name: 'a first button with both a url and a pageRef',
        site: SITE_WITH_A_FIRST_BUTTON_WITH_URL_AND_PAGE_REF,
        position: 1,
      },
      {
        name: 'a second button with both a url and a pageRef',
        site: SITE_WITH_A_BUTTON_WITH_URL_AND_PAGE_REF,
        position: 2,
      },
      {
        name: 'a first button with neither url nor pageRef',
        site: SITE_WITH_A_FIRST_BUTTON_WITHOUT_DESTINATION,
        position: 1,
      },
      {
        name: 'a second button with neither url nor pageRef',
        site: SITE_WITH_A_BUTTON_WITHOUT_DESTINATION,
        position: 2,
      },
      { name: 'a first button without a label', site: SITE_WITH_A_FIRST_BUTTON_WITHOUT_LABEL, position: 1 },
      { name: 'a second button without a label', site: SITE_WITH_A_BUTTON_WITHOUT_LABEL, position: 2 },
    ];
    for (const { name, site, position } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with ${name}, the site build should fail`).toBe(false);
      const messages = heroMessages(build.errors);
      expect(messages, `with ${name}, hero error messages, in:\n${build.errors}`).not.toEqual([]);
      expect
        .soft(
          messages.filter((line) => new RegExp(`\\bbutton\\s+${position}\\b`).test(line)),
          `with ${name}, the error message should give the position of that button, button ${position}, in:\n${messages.join('\n')}`,
        )
        .not.toEqual([]);
    }
  });

  test('a site whose home page declares a hero without params.author being set makes the site build fail, with an error message that cites the author field', () => {
    /* tests/fixtures/authorless-hero/hugo.toml empties the example site's params.author,
       and its home page declares a complete hero. Rather than a hero heading without a name,
       the person building the site must get a failure whose message names the author
       parameter of the configuration, whatever wording is chosen. */
    const build = tryToBuildSite(SITE_WITH_A_HERO_WITHOUT_AUTHOR);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(build.errors).toMatch(/\bauthor\b/);
  });

  test('a home page whose hero tagline is written as a text rather than a list makes the site build fail, with an error message that says the tagline must be a list, without a template execution error after it', () => {
    /* tests/fixtures/motto-as-text/content/_index.md writes its hero tagline as a single text,
       'Dorure à la feuille et restauration de cadres anciens, à Avignon.', rather than a list of
       lines: ranging over a text in a Go template may raise an execution error, or none, and the
       hero would show anything but the tagline. Rather than that, the person building the site
       must get an error message that says, on its own line, that the tagline must be a list,
       whatever the rest of the wording, and no Go template execution error that would follow it
       and bury it in technical jargon. */
    const build = tryToBuildSite(SITE_WITH_A_HERO_TAGLINE_AS_A_TEXT);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(build.errors, 'the error message should say the tagline must be a list').toMatch(
      /\bhero:.*\btagline\b.*\blist\b/,
    );
    expect(build.errors, 'no template execution error should follow the error message').not.toMatch(
      TEMPLATE_EXECUTION_ERROR,
    );
  });

  test('a home page whose hero tagline is an empty text or false instead of a list makes the site build fail with the same error message as a tagline written as a text, alone, without a template execution error after it', () => {
    /* tests/fixtures/empty-text-instead-of-motto declares tagline = '' in its hero and
       tests/fixtures/false-instead-of-motto tagline = false: an empty value written where a list
       of lines belongs. Unlike a hero that leaves out the tagline key, which shows no tagline,
       this is a content mistake: rather than a tagline that quietly disappears, the person
       building the site must get the failure a tagline written as a text gets,
       tests/fixtures/motto-as-text, with the same message: one hero error message, the very line
       that tagline gets, whatever its wording, and no Go template execution error that would
       follow it and bury it in technical jargon. All three home pages are French. Two fixtures,
       so that rejecting only one of the two empty values does not pass. */
    const textBuild = tryToBuildSite(SITE_WITH_A_HERO_TAGLINE_AS_A_TEXT);
    expect(textBuild.succeeded, 'with a tagline written as a text, the site build should fail').toBe(false);
    const expectedMessages = heroMessages(textBuild.errors);
    expect(
      expectedMessages,
      `with a tagline written as a text, one hero error message, in:\n${textBuild.errors}`,
    ).toHaveLength(1);
    const cases: { name: string; site: BuiltSite }[] = [
      { name: 'a tagline as an empty text', site: SITE_WITH_A_HERO_TAGLINE_AS_AN_EMPTY_TEXT },
      { name: 'a tagline as false', site: SITE_WITH_A_HERO_TAGLINE_AS_FALSE },
    ];
    for (const { name, site } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with ${name}, the site build should fail`).toBe(false);
      expect(
        heroMessages(build.errors),
        `with ${name}, the error message of a tagline written as a text, alone, in:\n${build.errors}`,
      ).toEqual(expectedMessages);
      expect(build.errors, `with ${name}, no template execution error should follow the error message`).not.toMatch(
        TEMPLATE_EXECUTION_ERROR,
      );
    }
  });

  test("a home page whose hero tagline or hero buttons are not a list makes the site build fail with an error message that names the home page's language, for French home pages and for an English one", () => {
    /* A bilingual site has a home page per language, each with its own hero: a message saying the
       tagline must be a list, or that the buttons must be written as [[params.hero.actions]],
       that does not say which language's home page is at fault leaves the person building the
       site to look for it in every content/_index.<language>.md file. The hero messages about a
       button already name the home page's language by its code (fr, en); these two must name it
       too, whatever the rest of the wording. The French home pages come from the fixtures of the
       tests of these messages above, tests/fixtures/motto-as-text/content/_index.md (a tagline
       written as a text) and tests/fixtures/lone-button-table/content/_index.md (a button written
       with single brackets); the English one, from
       tests/fixtures/english-home-text-and-table/content/_index.en.md, has both mistakes, hence
       two messages. Every hero error message must be there and each must name, on its own line,
       the home page's language, looked for, as in the test on the button messages, as a word that
       no other word follows. A French home page and an English one, so that a language written in
       the template does not pass. */
    const cases: { name: string; site: BuiltSite; language: string; messageCount: number }[] = [
      {
        name: 'a French home page with a tagline written as a text',
        site: SITE_WITH_A_HERO_TAGLINE_AS_A_TEXT,
        language: 'fr',
        messageCount: 1,
      },
      {
        name: 'a French home page with a button written with single brackets',
        site: SITE_WITH_A_HERO_BUTTON_AS_A_SINGLE_TABLE,
        language: 'fr',
        messageCount: 1,
      },
      {
        name: 'an English home page with a tagline written as a text and a button written with single brackets',
        site: SITE_WITH_AN_ENGLISH_HOME_WITH_A_TAGLINE_AND_BUTTONS_NOT_AS_LISTS,
        language: 'en',
        messageCount: 2,
      },
    ];
    for (const { name, site, language, messageCount } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with ${name}, the site build should fail`).toBe(false);
      const messages = heroMessages(build.errors);
      expect(messages, `with ${name}, hero error messages, one per mistake, in:\n${build.errors}`).toHaveLength(
        messageCount,
      );
      expect(
        messages.filter((line) => !new RegExp(languageCodePattern(language), 'u').test(line)),
        `with ${name}, hero error messages that do not name the home page's language, ${language}`,
      ).toEqual([]);
    }
  });

  test("a home page whose hero stack is written as a text rather than a list makes the site build fail, with an error message that says the stack must be a list and names the home page's language, without a template execution error after it", () => {
    /* tests/fixtures/materials-as-text/content/_index.md, a French home page, writes its hero
       stack as a single text, 'Laiton, Acier', rather than a list of entries: joining a text in a
       Go template may raise an execution error, or none, and the hero would show the text as it
       is. Rather than that, the person building the site must get an error message that says, on
       its own line, that the hero stack must be a list and names the home page's language, fr,
       whatever the rest of the wording, and no Go template execution error that would follow it
       and bury it in technical jargon. */
    const build = tryToBuildSite(SITE_WITH_A_HERO_STACK_AS_A_TEXT);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const stackMessages = heroMessages(build.errors).filter((line) => /\bstack\b.*\blist\b/.test(line));
    expect(stackMessages, `one hero error message saying the stack must be a list, in:\n${build.errors}`).toHaveLength(
      1,
    );
    expect(stackMessages[0], "the error message should name the home page's language, fr").toMatch(
      new RegExp(languageCodePattern('fr'), 'u'),
    );
    expect(build.errors, 'no template execution error should follow the error message').not.toMatch(
      TEMPLATE_EXECUTION_ERROR,
    );
  });

  test('a home page whose hero title is written as a list rather than a text makes the site build fail, with an error message that says the title must be a text, without a template execution error after it', () => {
    /* tests/fixtures/two-trades-heading/content/_index.md, a French home page, writes its hero
       title, the professional title shown in the h1 next to the author name, as a list of two
       texts, ['Horloger', 'Graveur'], rather than a single text: counting the letters of a list in
       a Go template raises an execution error, or the heading would show the list as it is.
       Rather than that, the person building the site must get an error message that says, on its
       own line, that the hero title must be a text, whatever the rest of the wording, and no Go
       template execution error that would follow it and bury it in technical jargon. */
    const build = tryToBuildSite(SITE_WITH_A_HERO_TITLE_AS_A_LIST);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const titleMessages = heroMessages(build.errors).filter((line) => /\btitle\b.*\btext\b/.test(line));
    expect(titleMessages, `one hero error message saying the title must be a text, in:\n${build.errors}`).toHaveLength(
      1,
    );
    expect(build.errors, 'no template execution error should follow the error message').not.toMatch(
      TEMPLATE_EXECUTION_ERROR,
    );
  });

  test("a home page whose clients or work key is written under a hero button makes the site build fail, with one error message per such key that names the button by its position, says the key belongs to [params], before [params.hero], and names the home page's language", () => {
    /* tests/fixtures/lists-under-the-links/content/_index.md, a French home page, writes
       clients = [...] after its first [[params.hero.actions]] header and work = [...] after
       its second one, so that TOML puts them in the first and second buttons' tables rather than
       in params.clients and params.work, where the theme reads them. Rather than a home page
       whose client band and featured projects silently disappear, the person building the site
       must get, for each such key, an error message that says, on one line, which button holds it
       by its position (button 1, button 2), that this key belongs to [params], written before
       [params.hero], and names the home page's language, as the other button messages do,
       whatever the rest of the wording. Each line must name its own button and key only, so that
       a message that names both buttons or both keys at once does not pass for either; and no Go
       template execution error should follow them. [params] is looked for as written, so that
       [params.hero] alone does not count for it; the language as a word that no other word
       follows. */
    const build = tryToBuildSite(SITE_WITH_CLIENTS_AND_WORK_UNDER_HERO_BUTTONS);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const cases = [
      { position: 1, key: 'clients', otherPosition: 2, otherKey: 'work' },
      { position: 2, key: 'work', otherPosition: 1, otherKey: 'clients' },
    ];
    for (const { position, key, otherPosition, otherKey } of cases) {
      const messages = build.errors
        .split('\n')
        .filter(
          (line) =>
            namesButton(position).test(line) &&
            new RegExp(`\\b${key}\\b`).test(line) &&
            line.includes('[params]') &&
            /\bbefore\s+\[params\.hero\]/.test(line),
        );
      expect(
        messages,
        `one error message should say that button ${position}'s ${key} belongs to [params], before [params.hero], in:\n${build.errors}`,
      ).toHaveLength(1);
      expect(
        messages.filter((line) => namesButton(otherPosition).test(line) || new RegExp(`\\b${otherKey}\\b`).test(line)),
        `the error message about button ${position}'s ${key} should name neither button ${otherPosition} nor ${otherKey}`,
      ).toEqual([]);
      expect(
        messages.filter((line) => !new RegExp(languageCodePattern('fr'), 'u').test(line)),
        `the error message about button ${position}'s ${key} should name the home page's language, fr`,
      ).toEqual([]);
    }
    expect(build.errors, 'no template execution error should follow the error messages').not.toMatch(
      TEMPLATE_EXECUTION_ERROR,
    );
  });

  test('a home page whose hero stack key is written under the last hero button makes the site build fail, with an error message that names that button by its position and the stack key', () => {
    /* tests/fixtures/materials-under-the-last-link/content/_index.md, a French home page, writes
       stack = [...] after its last [[params.hero.actions]] header rather than under [params.hero],
       so that TOML puts it in the second button's table rather than in params.hero.stack, where
       the theme reads it. Rather than a hero whose stack silently disappears, the person building
       the site must get an error message that says, on one line, which button holds it by its
       position, button 2, and names the stack key, whatever the rest of the wording; that line
       must not name the well filled-in first button, so that a message naming both buttons at
       once does not pass. */
    const build = tryToBuildSite(SITE_WITH_THE_HERO_STACK_UNDER_THE_LAST_HERO_BUTTON);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const messages = build.errors.split('\n').filter((line) => namesButton(2).test(line) && /\bstack\b/.test(line));
    expect(
      messages,
      `one error message should name button 2 and the stack key it holds, in:\n${build.errors}`,
    ).toHaveLength(1);
    expect(messages[0], 'the error message about button 2 should not name button 1').not.toMatch(namesButton(1));
  });

  test('a home page whose hero tagline key is written under the last hero button makes the site build fail, with an error message that names that button by its position, the tagline key and the [params.hero] table it belongs to', () => {
    /* tests/fixtures/motto-under-the-last-link/content/_index.md, a French home page, writes
       tagline = [...] after its last [[params.hero.actions]] header rather than under
       [params.hero], so that TOML puts it in the second button's table rather than in
       params.hero.tagline, where the theme reads it. Rather than a mere unknown-key error that
       leaves the person building the site to guess where the key goes, that person must get an
       error message that says, on one line, which button holds it by its position, button 2,
       names the tagline key and the table it belongs to, [params.hero], whatever the rest of the
       wording; that line must not name the well filled-in first button, so that a message naming
       both buttons at once does not pass. */
    const build = tryToBuildSite(SITE_WITH_THE_HERO_TAGLINE_UNDER_THE_LAST_HERO_BUTTON);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const messages = build.errors
      .split('\n')
      .filter((line) => namesButton(2).test(line) && /\btagline\b/.test(line) && line.includes('[params.hero]'));
    expect(
      messages,
      `one error message should name button 2, the tagline key it holds and the [params.hero] table it belongs to, in:\n${build.errors}`,
    ).toHaveLength(1);
    expect(messages[0], 'the error message about button 2 should not name button 1').not.toMatch(namesButton(1));
  });

  test('a home page whose hero title key is written under the last hero button makes the site build fail, with an error message that names that button by its position, the title key and the [params.hero] table it belongs to', () => {
    /* tests/fixtures/trade-under-the-last-link/content/_index.md, a French home page, writes
       the hero's title = '...' after its last [[params.hero.actions]] header rather than under
       [params.hero], so that TOML puts it in the second button's table rather than in
       params.hero.title, where the theme reads it; the page's own title, before [params], stays
       where it belongs. Rather than a mere unknown-key error that leaves the person building the
       site to guess where the key goes, that person must get an error message that says, on one
       line, which button holds it by its position, button 2, names the title key and the table it
       belongs to, [params.hero], whatever the rest of the wording; that line must not name the
       well filled-in first button, so that a message naming both buttons at once does not pass. */
    const build = tryToBuildSite(SITE_WITH_THE_HERO_TITLE_UNDER_THE_LAST_HERO_BUTTON);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const messages = build.errors
      .split('\n')
      .filter((line) => namesButton(2).test(line) && /\btitle\b/.test(line) && line.includes('[params.hero]'));
    expect(
      messages,
      `one error message should name button 2, the title key it holds and the [params.hero] table it belongs to, in:\n${build.errors}`,
    ).toHaveLength(1);
    expect(messages[0], 'the error message about button 2 should not name button 1').not.toMatch(namesButton(1));
  });

  test('a home page whose hero button holds a misspelled key makes the site build fail, with an error message that names that button by its position and the misspelled key', () => {
    /* tests/fixtures/misspelled-caption/content/_index.md, a French home page, writes its second
       hero button's label under the key lable, misspelled, next to a well filled-in url. A button
       may only hold label, url and pageRef: rather than a lone missing-label error that leaves the
       person building the site to guess why, that person must get an error message that says, on
       one line, which button holds the unknown key by its position, button 2, and names that key,
       lable, whatever the rest of the wording; that line must not name the well filled-in first
       button, so that a message naming both buttons at once does not pass. */
    const build = tryToBuildSite(SITE_WITH_A_MISSPELLED_KEY_IN_THE_SECOND_HERO_BUTTON);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const messages = build.errors.split('\n').filter((line) => namesButton(2).test(line) && /\blable\b/.test(line));
    expect(
      messages,
      `one error message should name button 2 and the misspelled key lable it holds, in:\n${build.errors}`,
    ).toHaveLength(1);
    expect(messages[0], 'the error message about button 2 should not name button 1').not.toMatch(namesButton(1));
  });

  test('a home page whose hero buttons hold a key written in another case than the one the theme reads (PageRef, Tagline) makes the build fail, with one error message per such key that names its button by its position and the key as written', () => {
    /* tests/fixtures/misplaced-capitals/content/_index.md, a French home page, has three hero
       buttons, each with a label: the first is well filled in, with pageRef = '/work'; the
       second writes PageRef = '/work', capitalized, without a url; the third, well filled in
       with a url, holds Tagline = [...], capitalized. The theme reads label, url and pageRef in
       exactly that case, and the hero's tagline under [params.hero]: a key written in another case
       is neither read nor, today, reported as a wrong key. The person building the site must get,
       for each such key, an error message that says, on one line, which button holds it by its
       position (button 2, button 3) and names that key in the case written (PageRef, Tagline),
       whatever the rest of the wording; a message that names pageRef or tagline only, as the
       theme writes them, does not tell them which key to fix. Each line must name its own button
       and key only, so that a message that names both buttons or both keys at once does not pass
       for either. */
    const build = tryToBuildSite(SITE_WITH_HERO_BUTTON_KEYS_WRITTEN_IN_ANOTHER_CASE);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const cases = [
      { position: 2, key: 'PageRef', otherPosition: 3, otherKey: 'Tagline' },
      { position: 3, key: 'Tagline', otherPosition: 2, otherKey: 'PageRef' },
    ];
    for (const { position, key, otherPosition, otherKey } of cases) {
      const messages = build.errors
        .split('\n')
        .filter((line) => namesButton(position).test(line) && new RegExp(`\\b${key}\\b`).test(line));
      expect(
        messages,
        `one error message should name button ${position} and the ${key} key it holds, as written, in:\n${build.errors}`,
      ).toHaveLength(1);
      expect(
        messages.filter(
          (line) =>
            namesButton(1).test(line) ||
            namesButton(otherPosition).test(line) ||
            new RegExp(`\\b${otherKey}\\b`).test(line),
        ),
        `the error message about button ${position}'s ${key} should name neither button 1, button ${otherPosition} nor ${otherKey}`,
      ).toEqual([]);
    }
  });

  test('a home page whose hero button holds a pageref key written all in lowercase makes the build fail, with an error message that names that button by its position and the key as written', () => {
    /* tests/fixtures/lowercase-target/content/_index.md, a French home page, has two hero buttons,
       each with a label: the first is well filled in, with pageRef = '/work'; the second writes
       pageref = '/work', all in lowercase, without a url. The theme reads pageRef in exactly
       that case: a key written all in lowercase is neither read nor, today, reported as a key
       written in another case. The person building the site must get an error message that says,
       on one line, which button holds it by its position, button 2, and names that key in the case
       written, pageref, whatever the rest of the wording; a message that names pageRef only, as
       the theme writes it, does not tell them which key to fix. That line must not name the well
       filled-in first button, so that a message naming both buttons at once does not pass. */
    const build = tryToBuildSite(SITE_WITH_A_HERO_BUTTON_PAGE_REF_WRITTEN_IN_LOWERCASE);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const messages = build.errors.split('\n').filter((line) => namesButton(2).test(line) && /\bpageref\b/.test(line));
    expect(
      messages,
      `one error message should name button 2 and the pageref key it holds, as written, in:\n${build.errors}`,
    ).toHaveLength(1);
    expect(messages[0], 'the error message about button 2 should not name button 1').not.toMatch(namesButton(1));
  });

  test('a home page whose hero button is linked only by a PageRef key, written in another case than the one the theme reads, without a url, makes the build fail with an error message that names that button by its position and the key as written, and no error message saying the button has neither a url nor a pageRef', () => {
    /* tests/fixtures/capitalized-target-alone/content/_index.md, a French home page, has two hero
       buttons, each with a label: the first is well filled in, with pageRef = '/work'; the
       second writes PageRef = '/work', capitalized, and declares no url. The person building
       the site must get an error message that says, on one line, which button holds that key by
       its position, button 2, and names it in the case written, PageRef, whatever the rest of the
       wording, and that line must not name the well filled-in first button. The button does
       declare a page reference, only in the wrong case: a message saying it has neither a url nor
       a pageRef would contradict that one and send them adding a field rather than fixing the
       key's case, so that no error message must say both fields are missing. */
    const build = tryToBuildSite(SITE_WITH_A_HERO_BUTTON_ONLY_LINKED_BY_A_CAPITALIZED_PAGE_REF);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const messages = build.errors.split('\n').filter((line) => namesButton(2).test(line) && /\bPageRef\b/.test(line));
    expect(
      messages,
      `one error message should name button 2 and the PageRef key it holds, as written, in:\n${build.errors}`,
    ).toHaveLength(1);
    expect(messages[0], 'the error message about button 2 should not name button 1').not.toMatch(namesButton(1));
    expect(build.errors, 'no error message should say both fields are missing').not.toMatch(BOTH_FIELDS_MISSING);
  });

  test('a home page whose hero button writes its label under a Label key, in another case than the one the theme reads, with a well filled-in url, makes the build fail with an error message that names that button by its position and the key as written, and no error message saying the button has no label field', () => {
    /* tests/fixtures/capitalized-caption/content/_index.md, a French home page, has two hero
       buttons: the first is well filled in, with label = 'Voir les réalisations' and
       pageRef = '/work'; the second writes Label = 'Contact', capitalized, next to a well
       filled-in url = '#contact'. The person building the site must get an error message that
       says, on one line, which button holds that key by its position, button 2, and names it in
       the case written, Label, whatever the rest of the wording, and that line must not name the
       well filled-in first button. The button does declare a label, only in the wrong case: a
       message saying it has no label field, or that its label is missing, would contradict that
       one and send them adding a field rather than fixing the key's case, so that no error
       message about button 2 must say so. The label field is looked for in lowercase, as the
       theme writes it, so that the line naming the Label key does not count. */
    const build = tryToBuildSite(SITE_WITH_A_HERO_BUTTON_LABEL_WRITTEN_CAPITALIZED);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const messages = build.errors.split('\n').filter((line) => namesButton(2).test(line) && /\bLabel\b/.test(line));
    expect(
      messages,
      `one error message should name button 2 and the Label key it holds, as written, in:\n${build.errors}`,
    ).toHaveLength(1);
    expect(messages[0], 'the error message about button 2 should not name button 1').not.toMatch(namesButton(1));
    expect(
      build.errors
        .split('\n')
        .filter(
          (line) =>
            namesButton(2).test(line) &&
            /\bno\s+label\b|\blabel\b.*\b(?:missing|absent)\b|\b(?:missing|lacks|lacking|without)\b.*\blabel\b/.test(
              line,
            ),
        ),
      `no error message should say that button 2 has no label field, in:\n${build.errors}`,
    ).toEqual([]);
  });

  test('a home page whose hero button is linked only by a Url key, written in another case than the one the theme reads, without a pageRef, makes the build fail with an error message that names that button by its position and the key as written, and no error message saying the button has neither a url nor a pageRef', () => {
    /* tests/fixtures/capitalized-address-alone/content/_index.md, a French home page, has two hero
       buttons, each with a label: the first is well filled in, with pageRef = '/work'; the
       second writes Url = '#contact', capitalized, and declares no pageRef. The person building
       the site must get an error message that says, on one line, which button holds that key by
       its position, button 2, and names it in the case written, Url, whatever the rest of the
       wording, and that line must not name the well filled-in first button. The button does
       declare an address, only in the wrong case: a message saying it has neither a url nor a
       pageRef would contradict that one and send them adding a field rather than fixing the key's
       case, so that no error message must say both fields are missing. */
    const build = tryToBuildSite(SITE_WITH_A_HERO_BUTTON_ONLY_LINKED_BY_A_CAPITALIZED_URL);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const messages = build.errors.split('\n').filter((line) => namesButton(2).test(line) && /\bUrl\b/.test(line));
    expect(
      messages,
      `one error message should name button 2 and the Url key it holds, as written, in:\n${build.errors}`,
    ).toHaveLength(1);
    expect(messages[0], 'the error message about button 2 should not name button 1').not.toMatch(namesButton(1));
    expect(build.errors, 'no error message should say both fields are missing').not.toMatch(BOTH_FIELDS_MISSING);
  });

  test("a home page where a hero button is not a table but a text, in a list whose other button is a table, makes the site build fail with a single hero error message that names that button by its position, says a button must be a table and names the home page's language, without a template execution error after it", () => {
    /* tests/fixtures/link-written-without-braces/content/_index.md, a French home page, writes its
       hero buttons as an inline TOML array whose first entry is a well filled-in button, a table,
       and whose second entry is a mere text, 'Contact': reading the url or the label of a text in
       a Go template raises an execution error. Rather than that, the person building the site
       must get a single error message that says, on one line, which button is at fault by its
       position, button 2, that a button must be a table, and names the home page's language, fr,
       whatever the rest of the wording; and no Go template execution error that would follow it
       and bury it in technical jargon. The language is looked for as a word that no other word
       follows. */
    const build = tryToBuildSite(SITE_WITH_A_TEXT_AS_THE_SECOND_HERO_BUTTON);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const messages = heroMessages(build.errors).filter(
      (line) => namesButton(2).test(line) && /\b(?:must|should)\s+be\b.*\btable\b/i.test(line),
    );
    expect(
      messages,
      `one hero error message should say that button 2 must be a table, in:\n${build.errors}`,
    ).toHaveLength(1);
    expect(messages[0], "the error message should name the home page's language, fr").toMatch(
      new RegExp(languageCodePattern('fr'), 'u'),
    );
    expect(build.errors, 'no template execution error should follow the error message').not.toMatch(
      TEMPLATE_EXECUTION_ERROR,
    );
  });

  test("a home page where a hero button's url is not a text, a number or a table, makes the site build fail with one error message per such button, which names that button by its position, says its url must be a text and names the home page's language, without a template execution error after it", () => {
    /* tests/fixtures/address-as-figure-or-dict/content/_index.md, a French home page, has three
       hero buttons, each with a label: the first is well filled in, with pageRef = '/work'; the
       second declares a number, url = 42; the third a table, url = { href = '/contact' }. Neither
       is an address: rather than a link to "42", or a Go template execution error on the table,
       the person building the site must get, for each of these two buttons, a single error
       message that says, on one line, which button is at fault by its position, that its url must
       be a text, and names the home page's language, fr, whatever the rest of the wording; none
       about the well filled-in first button; and no Go template execution error that would follow
       them and bury them in technical jargon. The language is looked for as a word that no other
       word follows. */
    const build = tryToBuildSite(SITE_WITH_HERO_BUTTON_URLS_AS_A_NUMBER_AND_A_TABLE);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const urlMustBeTextMessages = heroMessages(build.errors).filter(
      (line) => /\burl\b/.test(line) && /\b(?:must|should)\s+be\b.*\btext\b/i.test(line),
    );
    for (const position of [2, 3]) {
      const messages = urlMustBeTextMessages.filter((line) => namesButton(position).test(line));
      expect(
        messages,
        `one hero error message should say that button ${position}'s url must be a text, in:\n${build.errors}`,
      ).toHaveLength(1);
      expect(
        messages[0],
        `the error message about button ${position} should name the home page's language, fr`,
      ).toMatch(new RegExp(languageCodePattern('fr'), 'u'));
    }
    expect(
      urlMustBeTextMessages.filter((line) => namesButton(1).test(line)),
      'no error message should say that the well filled-in button 1 has a url that must be a text',
    ).toEqual([]);
    expect(build.errors, 'no template execution error should follow the error messages').not.toMatch(
      TEMPLATE_EXECUTION_ERROR,
    );
  });

  test("a home page where a hero button's label is not a text, a number or a table, makes the site build fail with one error message per such button, which names that button by its position, says its label must be a text and names the home page's language, without a template execution error after it", () => {
    /* tests/fixtures/caption-as-figure-or-dict/content/_index.md, a French home page, has three
       hero buttons, each with a destination that is a text: the first is well filled in, with
       label = 'Voir les réalisations'; the second declares a number, label = 42; the third a table,
       label = { text = 'Contact' }. Neither is a text a visitor can read: rather than a button
       reading "42", or one showing the table's raw content, the person building the site must
       get, for each of these two buttons, a single error message that says, on one line, which
       button is at fault by its position, that its label must be a text, and names the home
       page's language, fr, whatever the rest of the wording; none about the well filled-in first
       button; and no Go template execution error that would follow them and bury them in
       technical jargon. The language is looked for as a word that no other word follows. */
    const build = tryToBuildSite(SITE_WITH_HERO_BUTTON_LABELS_AS_A_NUMBER_AND_A_TABLE);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const labelMustBeTextMessages = heroMessages(build.errors).filter(
      (line) => /\blabel\b/.test(line) && /\b(?:must|should)\s+be\b.*\btext\b/i.test(line),
    );
    for (const position of [2, 3]) {
      const messages = labelMustBeTextMessages.filter((line) => namesButton(position).test(line));
      expect(
        messages,
        `one hero error message should say that button ${position}'s label must be a text, in:\n${build.errors}`,
      ).toHaveLength(1);
      expect(
        messages[0],
        `the error message about button ${position} should name the home page's language, fr`,
      ).toMatch(new RegExp(languageCodePattern('fr'), 'u'));
    }
    expect(
      labelMustBeTextMessages.filter((line) => namesButton(1).test(line)),
      'no error message should say that the well filled-in button 1 has a label that must be a text',
    ).toEqual([]);
    expect(build.errors, 'no template execution error should follow the error messages').not.toMatch(
      TEMPLATE_EXECUTION_ERROR,
    );
  });

  test("a home page where a hero button's label has whitespace at its start or at its end makes the site build fail with one error message per such button, which names that button by its position, says its label has whitespace and names the home page's language", () => {
    /* tests/fixtures/caption-with-blank-edges/content/_index.md, a French home page, has three
       hero buttons, each with a destination that is a text: the first is well filled in, with
       label = 'Voir les paniers'; the second's label has a leading space, ' Voir les réalisations';
       the third's a trailing space, 'Contact '. The whitespace is invisible in the front matter
       and the visitor would see a button whose text is off-centre: the person building the site
       must get, for each of these two buttons, a single error message that says, on one line,
       which button is at fault by its position, that its label has whitespace, and names the
       home page's language, fr, whatever the rest of the wording; none about the well filled-in
       first button. A leading and a trailing space, so that checking only one end does not pass.
       The language is looked for as a word that no other word follows. */
    const build = tryToBuildSite(SITE_WITH_HERO_BUTTON_LABELS_WITH_A_LEADING_AND_A_TRAILING_SPACE);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const paddedLabelMessages = heroMessages(build.errors).filter(
      (line) => /\blabel\b/.test(line) && /\bwhitespace\b/i.test(line),
    );
    for (const position of [2, 3]) {
      const messages = paddedLabelMessages.filter((line) => namesButton(position).test(line));
      expect(
        messages,
        `one hero error message should say that button ${position}'s label has whitespace, in:\n${build.errors}`,
      ).toHaveLength(1);
      expect(
        messages[0],
        `the error message about button ${position} should name the home page's language, fr`,
      ).toMatch(new RegExp(languageCodePattern('fr'), 'u'));
    }
    expect(
      paddedLabelMessages.filter((line) => namesButton(1).test(line)),
      'no error message should say that the well filled-in button 1 has a label with whitespace',
    ).toEqual([]);
  });

  test("a home page where a hero button's label is made only of whitespace makes the site build fail with a single hero error message, which names that button by its position, says its label is empty and names the home page's language", () => {
    /* tests/fixtures/caption-of-spaces-only/content/_index.md, a French home page, has two hero
       buttons, each with a destination that is a text: the first is well filled in, with
       label = 'Voir les réalisations'; the second declares label = " \t ", a space, a tab and a space,
       with a valid url = '#contact'. A visitor would see a button with no text to read: the
       person building the site must get a single hero error message that says, on one line,
       which button is at fault by its position, that its label is empty (or blank), and names the
       home page's language, fr, whatever the rest of the wording. A message saying the label has
       whitespace at its ends would send them trimming a text that is not there, so that this one
       must be the only hero message. A tab between two spaces, so that checking only the space
       character does not pass. The language is looked for as a word that no other word follows. */
    const build = tryToBuildSite(SITE_WITH_A_SECOND_HERO_BUTTON_WITH_A_WHITESPACE_ONLY_LABEL);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(heroErrorCount(build.errors), `number of hero error messages, in:\n${build.errors}`).toBe(1);
    const messages = heroMessages(build.errors).filter(
      (line) => LABEL_IS_EMPTY.test(line) && namesButton(2).test(line),
    );
    expect(
      messages,
      `one hero error message should say that button 2's label is empty, in:\n${build.errors}`,
    ).toHaveLength(1);
    expect(messages[0], "the error message about button 2 should name the home page's language, fr").toMatch(
      new RegExp(languageCodePattern('fr'), 'u'),
    );
  });

  test("a home page where a hero button's label is an empty text makes the site build fail with a single hero error message, which names that button by its position, says its label is empty and names the home page's language, rather than saying the button has no label field", () => {
    /* tests/fixtures/caption-left-unfilled/content/_index.md, a French home page, has two hero
       buttons, each with a destination that is a text: the first is well filled in, with
       label = 'Voir les réalisations'; the second declares label = '', an empty text, with a valid
       url = '#contact'. A visitor would see a button with no text to read: the person building
       the site must get a single hero error message that says, on one line, which button is at
       fault by its position, that its label is empty (or blank), and names the home page's
       language, fr, whatever the rest of the wording. The button does declare a label field: a
       message saying it has none, or that it is missing, would send them looking for a field
       that is right there, so that this one must be the only hero message. The language is
       looked for as a word that no other word follows. */
    const build = tryToBuildSite(SITE_WITH_A_SECOND_HERO_BUTTON_WITH_AN_EMPTY_LABEL);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(heroErrorCount(build.errors), `number of hero error messages, in:\n${build.errors}`).toBe(1);
    const messages = heroMessages(build.errors).filter(
      (line) => LABEL_IS_EMPTY.test(line) && namesButton(2).test(line),
    );
    expect(
      messages,
      `one hero error message should say that button 2's label is empty, in:\n${build.errors}`,
    ).toHaveLength(1);
    expect(messages[0], "the error message about button 2 should name the home page's language, fr").toMatch(
      new RegExp(languageCodePattern('fr'), 'u'),
    );
  });

  test("a home page written with a YAML front matter where a hero button's label is left without a value makes the site build fail with a single hero error message, which names that button by its position, says its label is empty and names the home page's language, rather than saying it must be a text", () => {
    /* tests/fixtures/caption-without-a-yaml-value/content/_index.md, a French home page written
       with a YAML front matter, has two hero buttons, each with a destination that is a text: the
       first is well filled in, with label: Voir les réalisations; the second declares a label: line
       left without a value, which YAML reads as null, with a valid url: '#contact'. The person
       building the site wrote the label field but left it unfilled, as with label = '' in TOML:
       they must get the same error, a single hero message that says, on one line, which button
       is at fault by its position, that its label is empty (or blank), and names the home page's
       language, fr, whatever the rest of the wording. A message saying the label must be a text
       would make them look for a value of the wrong type that is not there, and one saying the
       button has no label field would send them looking for a field that is right there: this
       one must be the only hero message. The language is looked for as a word that no other
       word follows. */
    const build = tryToBuildSite(SITE_WITH_A_SECOND_HERO_BUTTON_WITH_A_LABEL_LEFT_BLANK_IN_YAML);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(heroErrorCount(build.errors), `number of hero error messages, in:\n${build.errors}`).toBe(1);
    const messages = heroMessages(build.errors).filter(
      (line) => LABEL_IS_EMPTY.test(line) && namesButton(2).test(line),
    );
    expect(
      messages,
      `one hero error message should say that button 2's label is empty, in:\n${build.errors}`,
    ).toHaveLength(1);
    expect(messages[0], "the error message about button 2 should name the home page's language, fr").toMatch(
      new RegExp(languageCodePattern('fr'), 'u'),
    );
  });

  test("a home page where a hero button's url is an empty text or made only of whitespace, without a pageRef, makes the site build fail with a single error message per such button, which names that button by its position, says its url is empty and names the home page's language, rather than saying the button has neither a url nor a pageRef", () => {
    /* tests/fixtures/addresses-unfilled-and-of-spaces/content/_index.md, a French home page, has
       three hero buttons, each with a label: the first is well filled in, with
       pageRef = '/work'; the second declares url = '', an empty text, and the third
       url = " \t ", a space, a tab and a space, both without a pageRef. Neither is an address:
       rather than a link that leads nowhere, the person building the site must get, for each of
       these two buttons, a single error message that says, on one line, which button is at
       fault by its position, that its url is empty (or blank), and names the home page's
       language, fr, whatever the rest of the wording. The button does declare a url: a message
       saying it has neither a url nor a pageRef, or no destination at all, would send them
       looking for a field that is right there, so that these two messages must be the only hero
       messages, none about the well filled-in first button, and none must say both fields are
       missing. An empty text and one of whitespace only, a tab between two spaces, so that
       checking only Hugo's falsy empty text, or only the space character, does not pass. The
       language is looked for as a word that no other word follows. */
    const build = tryToBuildSite(SITE_WITH_HERO_BUTTON_URLS_EMPTY_AND_WHITESPACE_ONLY);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(heroErrorCount(build.errors), `number of hero error messages, in:\n${build.errors}`).toBe(2);
    const urlIsEmptyMessages = heroMessages(build.errors).filter((line) => URL_IS_EMPTY.test(line));
    for (const position of [2, 3]) {
      const messages = urlIsEmptyMessages.filter((line) => namesButton(position).test(line));
      expect(
        messages,
        `one hero error message should say that button ${position}'s url is empty, in:\n${build.errors}`,
      ).toHaveLength(1);
      expect(
        messages[0],
        `the error message about button ${position} should name the home page's language, fr`,
      ).toMatch(new RegExp(languageCodePattern('fr'), 'u'));
    }
    expect(build.errors, 'no error message should say both fields are missing').not.toMatch(BOTH_FIELDS_MISSING);
  });

  test("a home page where a hero button declares an empty url next to a valid pageRef makes the site build fail with a single hero error message, which names that button by its position, cites both fields and, on that same line, says both are declared and names the home page's language", () => {
    /* tests/fixtures/unfilled-address-and-target/content/_index.md, a French home page, has two
       hero buttons, each with a label: the first is well filled in, with pageRef = '/work';
       the second declares url = '', an empty text, next to a valid pageRef = '/work'. Hugo
       reads the url as false, but the button does declare a url next to its pageRef: the person
       building the site must get a single hero error message that says, on one line, which
       button is at fault by its position, names the url and pageRef fields of the front matter,
       says that both are declared, whatever wording is chosen, and names the home page's
       language, fr, so that they remove one of the two rather than fill in the url. Any other
       hero message, such as saying the url is empty or that the button has neither field, would
       mislead them: this one must be the only one, and must not say that both are missing. The
       language is looked for as a word that no other word follows. */
    const build = tryToBuildSite(SITE_WITH_A_SECOND_HERO_BUTTON_WITH_AN_EMPTY_URL_AND_A_PAGE_REF);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(heroErrorCount(build.errors), `number of hero error messages, in:\n${build.errors}`).toBe(1);
    const messages = destinationFieldMessages(build.errors, BOTH_FIELDS_DECLARED).filter(
      (line) => /\bhero:/.test(line) && namesButton(2).test(line),
    );
    expect(
      messages,
      `one hero error message should name button 2's url and pageRef fields and say both are declared, in:\n${build.errors}`,
    ).toHaveLength(1);
    expect(messages[0], "the error message about button 2 should name the home page's language, fr").toMatch(
      new RegExp(languageCodePattern('fr'), 'u'),
    );
    expect(build.errors, 'the error message should not say both fields are missing').not.toMatch(BOTH_FIELDS_MISSING);
  });

  test("a home page where hero buttons declare a url next to a wrong pageRef (with whitespace at its end, a table, a number, one that matches no page, one to a page that is not published) makes the site build fail with a single hero error message per such button, the pageRef's own one, and no message saying both fields are declared", () => {
    /* tests/fixtures/address-next-to-broken-targets/content/_index.md, a French home page, has
       six hero buttons, each with a label: the first is well filled in, with
       pageRef = '/work'; each of the others declares a valid url = '#contact' next to a wrong
       pageRef: the second '/work ', with a trailing space; the third { path = '/work' }, a
       table; the fourth 42, a number, neither of which Hugo reads as false; the fifth
       '/page-fictive-introuvable', which matches no page; the sixth '/atelier-ferme', a page that
       declares [build] render = 'never'. The person building the site must first fix the
       pageRef, so that they get, for each of these five buttons, a single hero message that
       names that button by its position and gives the pageRef's own error, whatever the rest of
       the wording: that it has whitespace, that it must be a page reference, that it matches no
       page (quoting it and giving a draft among the possible causes), or that its page is not
       published (quoting it). A message saying that both fields are declared would send them
       removing one of the two before they know what is wrong with the pageRef: these five must
       be the only hero messages, and none must say both are declared. One button per kind of
       wrong pageRef, so that a check made for a single kind does not pass. */
    const build = tryToBuildSite(SITE_WITH_HERO_BUTTONS_WITH_A_URL_NEXT_TO_A_WRONG_PAGE_REF);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(heroErrorCount(build.errors), `number of hero error messages, in:\n${build.errors}`).toBe(5);
    const cases: { position: number; isPageRefError: (line: string) => boolean; description: string }[] = [
      {
        position: 2,
        isPageRefError: (line) => line.includes('"/work "') && /\bwhitespace\b/i.test(line),
        description: 'quote the pageRef and say it has whitespace',
      },
      {
        position: 3,
        isPageRefError: (line) => PAGE_REF_MUST_BE_A_PAGE_REFERENCE.test(line),
        description: 'say the pageRef must be a page reference',
      },
      {
        position: 4,
        isPageRefError: (line) => PAGE_REF_MUST_BE_A_PAGE_REFERENCE.test(line),
        description: 'say the pageRef must be a page reference',
      },
      {
        position: 5,
        isPageRefError: (line) => line.includes('"/page-fictive-introuvable"') && /\bdraft\b/i.test(line),
        description: 'quote the pageRef and give a draft among the possible causes',
      },
      {
        position: 6,
        isPageRefError: (line) => line.includes('"/atelier-ferme"') && /\bnot\s+published\b/i.test(line),
        description: 'quote the pageRef and say its page is not published',
      },
    ];
    for (const { position, isPageRefError, description } of cases) {
      const messages = heroMessages(build.errors).filter((line) => namesButton(position).test(line));
      expect(messages, `one hero error message should name button ${position}, in:\n${build.errors}`).toHaveLength(1);
      expect(
        isPageRefError(messages[0]),
        `the error message about button ${position} should ${description}, in:\n${messages[0]}`,
      ).toBe(true);
    }
    expect(
      heroMessages(build.errors).filter((line) => BOTH_FIELDS_DECLARED.test(line)),
      `no hero error message should say both fields are declared, in:\n${build.errors}`,
    ).toEqual([]);
  });

  test("a home page written with a YAML front matter where a hero button's pageRef is null, without a url, makes the site build fail with a single hero error message, which names that button by its position, says its pageRef is empty and names the home page's language, rather than saying the button has neither a url nor a pageRef", () => {
    /* tests/fixtures/target-left-unset-in-yaml/content/_index.md, a French home page written
       with a YAML front matter, has two hero buttons, each with a label and no url: the first is
       well filled in, with pageRef: /work; the second declares pageRef: null, the YAML way of
       leaving a field without a value. The person building the site wrote the pageRef field but
       left it unfilled, as with pageRef = '' in TOML: they must get the same error, a single hero
       message that says, on one line, which button is at fault by its position, that its pageRef
       is empty (or blank), and names the home page's language, fr, whatever the rest of the
       wording. A message saying the button has neither a url nor a pageRef would send them
       looking for a field that is right there: this one must be the only hero message, and must
       not say both fields are missing. The language is looked for as a word that no other word
       follows. */
    const build = tryToBuildSite(SITE_WITH_A_SECOND_HERO_BUTTON_WITH_A_NULL_PAGE_REF);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(heroErrorCount(build.errors), `number of hero error messages, in:\n${build.errors}`).toBe(1);
    const messages = heroMessages(build.errors).filter(
      (line) => PAGE_REF_IS_EMPTY.test(line) && namesButton(2).test(line),
    );
    expect(
      messages,
      `one hero error message should say that button 2's pageRef is empty, in:\n${build.errors}`,
    ).toHaveLength(1);
    expect(messages[0], "the error message about button 2 should name the home page's language, fr").toMatch(
      new RegExp(languageCodePattern('fr'), 'u'),
    );
    expect(build.errors, 'the error message should not say both fields are missing').not.toMatch(BOTH_FIELDS_MISSING);
  });

  test("a home page written with a YAML front matter where a hero button's url is null, without a pageRef, makes the site build fail with a single hero error message, which names that button by its position, says its url is empty and names the home page's language, rather than saying it must be a text or that the button has neither a url nor a pageRef", () => {
    /* tests/fixtures/address-left-unset-in-yaml/content/_index.md, a French home page written
       with a YAML front matter, has two hero buttons, each with a label: the first is well filled
       in, with pageRef: /work; the second declares url: null, the YAML way of leaving a field
       without a value, and no pageRef. The person building the site wrote the url field but left
       it unfilled, as with url = '' in TOML: they must get the same error, a single hero message
       that says, on one line, which button is at fault by its position, that its url is empty (or
       blank), and names the home page's language, fr, whatever the rest of the wording. A message
       saying the url must be a text would make them look for a value of the wrong type that is
       not there, and one saying the button has neither a url nor a pageRef would send them
       looking for a field that is right there: this one must be the only hero message, and must
       not say both fields are missing. The language is looked for as a word that no other word
       follows. */
    const build = tryToBuildSite(SITE_WITH_A_SECOND_HERO_BUTTON_WITH_A_NULL_URL);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(heroErrorCount(build.errors), `number of hero error messages, in:\n${build.errors}`).toBe(1);
    const messages = heroMessages(build.errors).filter((line) => URL_IS_EMPTY.test(line) && namesButton(2).test(line));
    expect(
      messages,
      `one hero error message should say that button 2's url is empty, in:\n${build.errors}`,
    ).toHaveLength(1);
    expect(messages[0], "the error message about button 2 should name the home page's language, fr").toMatch(
      new RegExp(languageCodePattern('fr'), 'u'),
    );
    expect(build.errors, 'the error message should not say both fields are missing').not.toMatch(BOTH_FIELDS_MISSING);
  });

  test("a home page where a hero button's pageRef points to a page that declares a custom param build = \"2020\", a text rather than a table, makes the site build fail with a single hero error message, which names that button by its position, quotes its pageRef, says the theme reads the page's build param as Hugo's build options and to rename it, and names the home page's language, without a template execution error after it", () => {
    /* tests/fixtures/target-with-a-year-option/content/_index.md, a French home page, has two
       hero buttons, each with a label and no url: the first is well filled in, with
       pageRef = '/work'; the second declares pageRef = '/atelier-millesime', a page of the same
       fixture that sets no [build] options but declares under [params] a custom param
       build = '2020'. The theme reads the page's build param as Hugo's build options, the [build]
       front matter, to know whether Hugo publishes the page: a custom build param hides them, so
       the theme cannot tell. As for a featured project whose page makes the same mistake, the
       person building the site must get a failure rather than a button to a page that may not be
       published: a single hero message that says, on one line, which button is at fault by its
       position, quotes its pageRef, names the build param, says the theme reads it as Hugo's
       build options, tells them to rename it, and names the home page's language, fr, whatever
       the rest of the wording, and no Go template execution error that would follow it and bury
       it in technical jargon. The language is looked for as a word that no other word follows. */
    const build = tryToBuildSite(SITE_WITH_A_HERO_BUTTON_TO_A_PAGE_WITH_A_BUILD_PARAM_AS_TEXT);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(build.errors, 'no template execution error should follow the error message').not.toMatch(
      TEMPLATE_EXECUTION_ERROR,
    );
    expect(heroErrorCount(build.errors), `number of hero error messages, in:\n${build.errors}`).toBe(1);
    const messages = heroMessages(build.errors).filter(
      (line) => namesButton(2).test(line) && line.includes('"/atelier-millesime"') && /\bbuild\b/.test(line),
    );
    expect(
      messages,
      `one hero error message should name button 2, quote its pageRef and name the build param, in:\n${build.errors}`,
    ).toHaveLength(1);
    expect(messages[0], 'the error message should say the theme reads build as Hugo’s build options').toMatch(
      /\btheme\b/,
    );
    expect(messages[0], 'the error message should name Hugo').toMatch(/\bHugo\b/);
    expect(messages[0], 'the error message should say to rename the param').toMatch(/\brename\b/i);
    expect(messages[0], "the error message about button 2 should name the home page's language, fr").toMatch(
      new RegExp(languageCodePattern('fr'), 'u'),
    );
  });

  test("a home page where a hero button's url is a value Hugo reads as false (false, 0, an empty list), without a pageRef, makes the site build fail with a single hero error message per such button, which names that button by its position and says its url must be a text, rather than saying the button has neither a url nor a pageRef", () => {
    /* tests/fixtures/addresses-read-as-false/content/_index.md, a French home page, has four hero
       buttons, each with a label: the first is well filled in, with pageRef = '/work'; the
       others declare no pageRef and a url Hugo reads as false: the second false, the third 0, the
       fourth [], an empty list. None is an address, but each button does declare a url: the person
       building the site must get, for each of these three buttons, a single hero message that
       says, on one line, which button is at fault by its position and that its url must be a text,
       whatever the rest of the wording. A message saying the button has neither a url nor a
       pageRef would send them looking for a field that is right there: these three messages must
       be the only hero messages, and none must say both fields are missing. False, 0 and an empty
       list, so that a check made for a single value Hugo reads as false does not pass. */
    const build = tryToBuildSite(SITE_WITH_HERO_BUTTON_URLS_AS_FALSE_ZERO_AND_AN_EMPTY_LIST);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(heroErrorCount(build.errors), `number of hero error messages, in:\n${build.errors}`).toBe(3);
    const urlMustBeTextMessages = heroMessagesSayingUrlMustBeAText(build.errors);
    for (const position of [2, 3, 4]) {
      expect(
        urlMustBeTextMessages.filter((line) => namesButton(position).test(line)),
        `one hero error message should say that button ${position}'s url must be a text, in:\n${build.errors}`,
      ).toHaveLength(1);
    }
    expect(build.errors, 'no error message should say both fields are missing').not.toMatch(BOTH_FIELDS_MISSING);
  });

  test("a home page where a hero button's url is not a text, a number or a table, next to a valid pageRef, makes the site build fail with a single hero error message per such button, which names that button by its position and says its url must be a text, and no message saying both fields are declared", () => {
    /* tests/fixtures/figure-or-dict-address-and-target/content/_index.md, a French home page, has
       three hero buttons, each with a label: the first is well filled in, with
       pageRef = '/work'; the second declares a number, url = 42, and the third a table,
       url = { href = '/contact' }, each next to a valid pageRef = '/work'. The url is wrong in
       itself: the person building the site must first fix it, so that they get, for each of these
       two buttons, a single hero message that says, on one line, which button is at fault by its
       position and that its url must be a text, whatever the rest of the wording. A message
       saying that both fields are declared would send them removing one of the two before they
       know what is wrong with the url: these two messages must be the only hero messages, and
       none must say both are declared. A number and a table, so that a check made for a single
       type does not pass. */
    const build = tryToBuildSite(SITE_WITH_HERO_BUTTON_URLS_AS_A_NUMBER_AND_A_TABLE_NEXT_TO_A_PAGE_REF);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(heroErrorCount(build.errors), `number of hero error messages, in:\n${build.errors}`).toBe(2);
    const urlMustBeTextMessages = heroMessagesSayingUrlMustBeAText(build.errors);
    for (const position of [2, 3]) {
      expect(
        urlMustBeTextMessages.filter((line) => namesButton(position).test(line)),
        `one hero error message should say that button ${position}'s url must be a text, in:\n${build.errors}`,
      ).toHaveLength(1);
    }
    expect(
      heroMessages(build.errors).filter((line) => BOTH_FIELDS_DECLARED.test(line)),
      `no hero error message should say both fields are declared, in:\n${build.errors}`,
    ).toEqual([]);
  });

  test("a home page where a hero button's url has whitespace at its start or at its end, without a pageRef, makes the site build fail with a single error message per such button, which names that button by its position, says its url has whitespace and names the home page's language", () => {
    /* tests/fixtures/addresses-padded-at-the-edges/content/_index.md, a French home page, has
       three hero buttons, each with a label: the first is well filled in, with
       pageRef = '/work'; the second declares url = ' #contact', with a leading space, and the
       third url = "/contact/\t", with a trailing tab, both without a pageRef. Hugo does not trim
       the whitespace, which ends up in the link's address, and it is invisible in the front
       matter: rather than a link that may lead elsewhere, the person building the site must get,
       for each of these two buttons, a single error message that says, on one line, which button
       is at fault by its position, that its url has whitespace, and names the home page's
       language, fr, whatever the rest of the wording. These two messages must be the only hero
       messages, none about the well filled-in first button. A leading space and a trailing tab,
       so that checking only one end, or only the space character, does not pass. The language is
       looked for as a word that no other word follows. */
    const build = tryToBuildSite(SITE_WITH_HERO_BUTTON_URLS_WITH_A_LEADING_SPACE_AND_A_TRAILING_TAB);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(heroErrorCount(build.errors), `number of hero error messages, in:\n${build.errors}`).toBe(2);
    const paddedUrlMessages = heroMessagesSayingUrlHasWhitespace(build.errors);
    for (const position of [2, 3]) {
      const messages = paddedUrlMessages.filter((line) => namesButton(position).test(line));
      expect(
        messages,
        `one hero error message should say that button ${position}'s url has whitespace, in:\n${build.errors}`,
      ).toHaveLength(1);
      expect(
        messages[0],
        `the error message about button ${position} should name the home page's language, fr`,
      ).toMatch(new RegExp(languageCodePattern('fr'), 'u'));
    }
  });

  test("a home page where a hero button's url has whitespace at its start or at its end, next to a valid pageRef, makes the site build fail with a single hero error message per such button, the one a padded url alone gets, which names that button by its position, says its url has whitespace and names the home page's language, and no message saying both fields are declared", () => {
    /* tests/fixtures/padded-addresses-beside-targets/content/_index.md, a French home page, has
       three hero buttons, each with a label: the first is well filled in, with
       pageRef = '/work'; the second declares url = ' #contact', with a leading space, and the
       third url = "/contact/\t", with a trailing tab, each next to a valid pageRef = '/work'.
       The url is wrong in itself, as it is without a pageRef: the person building the site must
       first fix it, so that they get, for each of these two buttons, the single hero message a
       padded url alone gets, which says, on one line, which button is at fault by its position,
       that its url has whitespace, and names the home page's language, fr, whatever the rest of
       the wording. A message saying that both fields are declared would send them removing one
       of the two before they know what is wrong with the url: these two messages must be the
       only hero messages, and none must say both are declared. A leading space and a trailing
       tab, so that checking only one end, or only the space character, does not pass. The
       language is looked for as a word that no other word follows. */
    const build = tryToBuildSite(SITE_WITH_HERO_BUTTON_URLS_WITH_A_LEADING_SPACE_AND_A_TRAILING_TAB_NEXT_TO_A_PAGE_REF);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    expect(heroErrorCount(build.errors), `number of hero error messages, in:\n${build.errors}`).toBe(2);
    const paddedUrlMessages = heroMessagesSayingUrlHasWhitespace(build.errors);
    for (const position of [2, 3]) {
      const messages = paddedUrlMessages.filter((line) => namesButton(position).test(line));
      expect(
        messages,
        `one hero error message should say that button ${position}'s url has whitespace, in:\n${build.errors}`,
      ).toHaveLength(1);
      expect(
        messages[0],
        `the error message about button ${position} should name the home page's language, fr`,
      ).toMatch(new RegExp(languageCodePattern('fr'), 'u'));
    }
    expect(
      heroMessages(build.errors).filter((line) => BOTH_FIELDS_DECLARED.test(line)),
      `no hero error message should say both fields are declared, in:\n${build.errors}`,
    ).toEqual([]);
  });
});
