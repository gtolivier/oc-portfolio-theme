import { test, expect, type Locator } from '@playwright/test';
import {
  SITE_WITH_LINKS_IN_A_WORK_BODY,
  SITE_WITH_LINKS_ON_THE_INK,
  buildSite,
  removeDirectory,
  serveSite,
} from './helpers/built-site';
import { backgroundChain, colorComponents, contrastRatio, effectiveBackground, paintOver } from './helpers/colors';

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
