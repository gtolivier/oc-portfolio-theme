import { test, expect, type Locator } from '@playwright/test';
import {
  SITE_WITH_LINKS_IN_A_WORK_BODY,
  SITE_WITH_LINKS_ON_THE_INK,
  buildSite,
  removeDirectory,
  serveSite,
  type BuiltSite,
} from './helpers/built-site';
import { backgroundChain, colorComponents, contrastRatio, effectiveBackground, paintOver } from './helpers/colors';
import { tabUntilFocused } from './helpers/keyboard';

test('on a work page, a link written in a paragraph and a link written in a list item of the body are underlined at rest, their text drawn in the colour of the text around them, with a contrast of at least 4.5:1 against the paper behind them', async ({
  page,
  context,
}) => {
  /* tests/fixtures/links-in-the-body/content/work/carillon-beffroi.md (see
     SITE_WITH_LINKS_IN_A_WORK_BODY): one link in a paragraph, one in a list item. */
  const site = SITE_WITH_LINKS_IN_A_WORK_BODY;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const url = `${site.origin}/fr/realisations/carillon-beffroi/`;
    await page.goto(url);
    const main = page.getByRole('main');
    /* The links' names are the fixture's content, not copy: the only handle they have. */
    const links: { name: string; link: Locator; around: string }[] = [
      {
        name: 'link in a paragraph',
        link: main.getByRole('paragraph').getByRole('link', { name: 'la société d’histoire locale' }),
        around: 'p',
      },
      {
        name: 'link in a list item',
        link: main.getByRole('listitem').getByRole('link', { name: 'le cahier du dernier carillonneur' }),
        around: 'li',
      },
    ];
    for (const { name, link } of links) await expect(link, `${name} on ${url}`).toBeVisible();

    for (const { name, link, around } of links) {
      /* Underlined: a visible bottom border or a text underline, however it is drawn. A thickness
         left to the browser (auto, from-font) still draws a line. */
      const lines = await link.evaluate((el) => {
        const style = getComputedStyle(el);
        const drawn: { width: string; color: string }[] = [];
        if (!['none', 'hidden'].includes(style.borderBottomStyle))
          drawn.push({ width: style.borderBottomWidth, color: style.borderBottomColor });
        if (style.textDecorationLine.includes('underline'))
          drawn.push({ width: style.textDecorationThickness, color: style.textDecorationColor || style.color });
        return drawn;
      });
      const visible = lines.filter(
        ({ width, color }) =>
          (Number.isNaN(parseFloat(width)) || parseFloat(width) > 0) && colorComponents(color).alpha > 0,
      );
      expect
        .soft(visible.length, `${name}: visible underline at rest (lines found: ${JSON.stringify(lines)})`)
        .toBeGreaterThan(0);

      /* Its text, as seen on the paper, against the text of the paragraph or list item around it. */
      const { color, aroundColor } = await link.evaluate(
        (el, selector) => ({
          color: getComputedStyle(el).color,
          aroundColor: getComputedStyle(el.parentElement!.closest(selector)!).color,
        }),
        around,
      );
      const background = effectiveBackground(await backgroundChain(link));
      const seen = paintOver(color, background);
      const aroundSeen = paintOver(aroundColor, background);
      const gap = Math.max(
        Math.abs(seen.red - aroundSeen.red),
        Math.abs(seen.green - aroundSeen.green),
        Math.abs(seen.blue - aroundSeen.blue),
      );
      expect
        .soft(gap, `${name}: its colour (${color}) against the colour of the text around it (${aroundColor})`)
        .toBeLessThanOrEqual(2);

      /* WCAG AA for normal text: 4.5:1. */
      expect
        .soft(contrastRatio(seen, background), `${name}: contrast of its text (${color}) with the paper behind it`)
        .toBeGreaterThanOrEqual(4.5);
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('on the ink, a link written in a paragraph and a link written in a list item of a plain page body, a section intro and the home page content are underlined at rest, their text drawn in the colour of the text around them, with a contrast of at least 4.5:1 against the ink behind them', async ({
  page,
  context,
}) => {
  /* tests/fixtures/links-on-the-ink/content (see SITE_WITH_LINKS_ON_THE_INK): in each place, one
     link in a paragraph, one in a list item. */
  const site = SITE_WITH_LINKS_ON_THE_INK;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    /* The links' names are the fixture's content, not copy: the only handle they have. */
    const places: { place: string; path: string; inParagraph: string; inListItem: string }[] = [
      {
        place: 'plain page body',
        path: '/fr/page-avec-liens/',
        inParagraph: 'l’association des amis du cadran',
        inListItem: 'le catalogue du fournisseur',
      },
      {
        place: 'section intro',
        path: '/fr/carnet/',
        inParagraph: 'les registres de la corporation',
        inListItem: 'le journal des réglages',
      },
      {
        place: 'home page content',
        path: '/fr/',
        inParagraph: 'le musée de l’horlogerie de Vallorbe',
        inListItem: 'l’inventaire de l’atelier',
      },
    ];

    for (const { place, path, inParagraph, inListItem } of places) {
      const url = `${site.origin}${path}`;
      await page.goto(url);
      const main = page.getByRole('main');
      const links: { name: string; link: Locator; around: string }[] = [
        {
          name: `${place}, link in a paragraph`,
          link: main.getByRole('paragraph').getByRole('link', { name: inParagraph }),
          around: 'p',
        },
        {
          name: `${place}, link in a list item`,
          link: main.getByRole('listitem').getByRole('link', { name: inListItem }),
          around: 'li',
        },
      ];
      for (const { name, link } of links) await expect(link, `${name} on ${url}`).toBeVisible();

      for (const { name, link, around } of links) {
        /* Underlined: a visible bottom border or a text underline, however it is drawn. A
           thickness left to the browser (auto, from-font) still draws a line. */
        const lines = await link.evaluate((el) => {
          const style = getComputedStyle(el);
          const drawn: { width: string; color: string }[] = [];
          if (!['none', 'hidden'].includes(style.borderBottomStyle))
            drawn.push({ width: style.borderBottomWidth, color: style.borderBottomColor });
          if (style.textDecorationLine.includes('underline'))
            drawn.push({ width: style.textDecorationThickness, color: style.textDecorationColor || style.color });
          return drawn;
        });
        const visible = lines.filter(
          ({ width, color }) =>
            (Number.isNaN(parseFloat(width)) || parseFloat(width) > 0) && colorComponents(color).alpha > 0,
        );
        expect
          .soft(visible.length, `${name}: visible underline at rest (lines found: ${JSON.stringify(lines)})`)
          .toBeGreaterThan(0);

        /* Its text, as seen on the ink, against the text of the paragraph or list item around it. */
        const { color, aroundColor } = await link.evaluate(
          (el, selector) => ({
            color: getComputedStyle(el).color,
            aroundColor: getComputedStyle(el.parentElement!.closest(selector)!).color,
          }),
          around,
        );
        const background = effectiveBackground(await backgroundChain(link));
        const seen = paintOver(color, background);
        const aroundSeen = paintOver(aroundColor, background);
        const gap = Math.max(
          Math.abs(seen.red - aroundSeen.red),
          Math.abs(seen.green - aroundSeen.green),
          Math.abs(seen.blue - aroundSeen.blue),
        );
        expect
          .soft(gap, `${name}: its colour (${color}) against the colour of the text around it (${aroundColor})`)
          .toBeLessThanOrEqual(2);

        /* WCAG AA for normal text: 4.5:1. */
        expect
          .soft(contrastRatio(seen, background), `${name}: contrast of its text (${color}) with the ink behind it`)
          .toBeGreaterThanOrEqual(4.5);
      }
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('a link written in a paragraph and a link written in a list item, on a work page body (paper) and in a plain page body (ink), show while hovered with a fine pointer and while reached by keyboard their underline in the accent colour, as the header’s and a work page’s own links do, their text still contrasting at least 4.5:1 with what is behind it', async ({
  page,
  context,
  hasTouch,
  browserName,
}) => {
  /* tests/fixtures/links-in-the-body/content/work/carillon-beffroi.md (see
     SITE_WITH_LINKS_IN_A_WORK_BODY) and tests/fixtures/links-on-the-ink/content/page-avec-liens.md
     (see SITE_WITH_LINKS_ON_THE_INK): in each body, one link in a paragraph, one in a list item. The
     links' names are the fixtures' content, not copy: the only handle they have. */
  const places: { place: string; site: BuiltSite; path: string; inParagraph: string; inListItem: string }[] = [
    {
      place: 'work page body',
      site: SITE_WITH_LINKS_IN_A_WORK_BODY,
      path: '/fr/realisations/carillon-beffroi/',
      inParagraph: 'la société d’histoire locale',
      inListItem: 'le cahier du dernier carillonneur',
    },
    {
      place: 'plain page body',
      site: SITE_WITH_LINKS_ON_THE_INK,
      path: '/fr/page-avec-liens/',
      inParagraph: 'l’association des amis du cadran',
      inListItem: 'le catalogue du fournisseur',
    },
  ];

  /* A link's underline: the visible lines drawn under its text, whether a bottom border or a text
     underline. A thickness left to the browser (auto, from-font) still draws a line. */
  const underlinesOf = async (link: Locator) => {
    const lines = await link.evaluate((el) => {
      const style = getComputedStyle(el);
      const drawn: { width: string; color: string }[] = [];
      if (!['none', 'hidden'].includes(style.borderBottomStyle))
        drawn.push({ width: style.borderBottomWidth, color: style.borderBottomColor });
      if (style.textDecorationLine.includes('underline'))
        drawn.push({ width: style.textDecorationThickness, color: style.textDecorationColor || style.color });
      return drawn;
    });
    return lines.filter(
      ({ width, color }) =>
        (Number.isNaN(parseFloat(width)) || parseFloat(width) > 0) && colorComponents(color).alpha > 0,
    );
  };

  for (const { place, site, path, inParagraph, inListItem } of places) {
    const siteDirectory = buildSite(site);
    try {
      await serveSite(context, site, siteDirectory);
      const url = `${site.origin}${path}`;
      await page.goto(url);
      const main = page.getByRole('main');
      /* In the order a keyboard visitor reaches them: the paragraph comes before the list. */
      const links: { name: string; link: Locator }[] = [
        {
          name: `${place}, link in a paragraph`,
          link: main.getByRole('paragraph').getByRole('link', { name: inParagraph }),
        },
        {
          name: `${place}, link in a list item`,
          link: main.getByRole('listitem').getByRole('link', { name: inListItem }),
        },
      ];
      for (const { name, link } of links) await expect(link, `${name} on ${url}`).toBeVisible();

      /* The accent colour, as the page defines it, resolved to a computed colour. */
      const accent = colorComponents(
        await page.evaluate(() => {
          const probe = document.createElement('span');
          probe.style.color = 'var(--color-accent)';
          document.body.append(probe);
          const color = getComputedStyle(probe).color;
          probe.remove();
          return color;
        }),
      );
      const isAccent = (color: string) => {
        const { red, green, blue, alpha } = colorComponents(color);
        return (
          alpha === 1 &&
          Math.abs(red - accent.red) <= 1 &&
          Math.abs(green - accent.green) <= 1 &&
          Math.abs(blue - accent.blue) <= 1
        );
      };

      /* Its underline in the accent colour, and its text still readable. WCAG AA for normal text:
         4.5:1. */
      const expectHighlighted = async (name: string, link: Locator, state: string) => {
        const underlines = await underlinesOf(link);
        expect
          .soft(
            underlines.some(({ color }) => isAccent(color)),
            `${name}: an underline ${state} in the accent colour (${JSON.stringify(accent)}) (lines found: ${JSON.stringify(underlines)})`,
          )
          .toBe(true);
        const color = await link.evaluate((el) => getComputedStyle(el).color);
        const background = effectiveBackground(await backgroundChain(link));
        expect
          .soft(
            contrastRatio(paintOver(color, background), background),
            `${name}: contrast of its text (${color}) ${state} with what is behind it`,
          )
          .toBeGreaterThanOrEqual(4.5);
      };

      /* Hovering needs a fine pointer; touch screens have none. */
      if (!hasTouch) {
        for (const { name, link } of links) {
          await link.hover();
          expect(await link.evaluate((el) => el.matches(':hover')), `${name}: it is hovered`).toBe(true);
          await expectHighlighted(name, link, 'while hovered');
        }
        /* The pointer leaves the links, so that only the focus remains below. */
        await page.mouse.move(0, 0);
      }

      /* A keyboard visitor tabs from one link to the next. */
      for (const { name, link } of links) {
        await tabUntilFocused(link, browserName);
        expect(await link.evaluate((el) => el.matches(':focus-visible')), `${name}: it shows the keyboard focus`).toBe(
          true,
        );
        await expectHighlighted(name, link, 'while focused by keyboard');
      }
    } finally {
      removeDirectory(siteDirectory);
    }
  }
});
