import { test, expect, type Locator, type Page } from '@playwright/test';
import {
  SITE_WITH_A_CONDENSED_CV,
  SITE_WITH_A_CV_DECLARING_A_LONG_LANGUAGE,
  SITE_WITH_A_CV_DECLARING_LANGUAGES_WITHOUT_EDUCATION,
  SITE_WITH_A_CV_DECLARING_SHORT_LANGUAGES,
  SITE_WITH_A_LONG_CV,
  SITE_WITH_A_LONG_EDUCATION_ON_THE_CV,
  SITE_WITH_A_MISSION_WITHOUT_HIGHLIGHTS_ON_THE_CV,
  SITE_WITH_SKILL_GROUPS_WITH_AND_WITHOUT_DETAILS,
  buildSite,
  removeDirectory,
  runBuildTestsInOneProjectOnly,
  serveSite,
} from './helpers/built-site';
import {
  A4_PORTRAIT,
  comparable,
  readPrintedPdf,
  type PrintedPage,
  type PrintedTextPiece,
} from './helpers/printed-pdf';

/* The width of the text of the printed A4 page: 210 mm, less the 17 mm margins on each side that
   cv.css asks for, at 96 px per inch. */
const PRINTED_TEXT_WIDTH = Math.floor(((210 - 2 * 17) / 25.4) * 96);

/* The layouts where the complete CV sets its parts as on the A4 sheet. */
const WIDE_SCREEN_AND_PRINTED_LAYOUTS = [
  /* On screen, wide enough for the A4 sheet. */
  { name: 'wide screen', media: 'screen' as const, width: 1280 },
  /* Printed as on paper: the print styles, on a page as wide as the text of the printed A4 page. */
  { name: 'printed', media: 'print' as const, width: PRINTED_TEXT_WIDTH },
];

/* The CV printed the way its PDFs are made: by Chromium, through page.pdf, with preferCSSPageSize,
   so that the size the page asks for (CSS @page size) wins over Playwright's default paper format,
   Letter. Playwright's margins are left at their default. Like the command, it waits for the web
   fonts first: page.pdf does not, and a font still loading would print in a fallback face. */
async function printAsTheCvPdfs(page: Page): Promise<PrintedPage[]> {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  return readPrintedPdf(await page.pdf({ preferCSSPageSize: true }));
}

test.describe('printed CV', () => {
  /* page.pdf exists in Chromium only, and prints the same in each Chromium project: one project is
     enough, like the build tests. */
  runBuildTestsInOneProjectOnly();

  test('every page of the printed CV is A4, portrait, for the complete and the condensed CV, in French and in English', async ({
    page,
    context,
  }) => {
    /* tests/fixtures/condensed-cv (see SITE_WITH_A_CONDENSED_CV) gives the example site's CV pages,
       exampleSite/content/cv/_index.{fr,en}.md, their condensed version too. */
    const addresses = ['/fr/cv/', '/en/cv/', '/fr/cv/condensed.html', '/en/cv/condensed.html'];
    const site = SITE_WITH_A_CONDENSED_CV;
    const siteDirectory = buildSite(site);
    try {
      await serveSite(context, site, siteDirectory);
      for (const address of addresses) {
        const response = await page.goto(`${site.origin}${address}`);
        expect(response?.status(), address).toBe(200);
        const printedPages = await printAsTheCvPdfs(page);
        expect(printedPages.length, `${address}: printed pages`).toBeGreaterThan(0);
        printedPages.forEach(({ width, height }, index) => {
          /* Within half a point of A4: 595.28 × 841.89 points. */
          expect(width, `${address}, page ${index + 1}: width in points`).toBeCloseTo(A4_PORTRAIT.width, 0);
          expect(height, `${address}, page ${index + 1}: height in points`).toBeCloseTo(A4_PORTRAIT.height, 0);
        });
      }
    } finally {
      removeDirectory(siteDirectory);
    }
  });

  test('the printed CV keeps its text about 1 cm away from every edge of every page, where one page ends and the next begins too', async ({
    page,
    context,
  }) => {
    /* About 1 cm, in PostScript points: a coarse floor, not the design's margin. Playwright's own
       margins are zero, so the margin must come from the CV's styles. */
    const minimumMargin = 28;
    /* tests/fixtures/long-cv (see SITE_WITH_A_LONG_CV) gives the French CV several printed pages. */
    const site = SITE_WITH_A_LONG_CV;
    const siteDirectory = buildSite(site);
    try {
      await serveSite(context, site, siteDirectory);
      const response = await page.goto(`${site.origin}/fr/cv/`);
      expect(response?.status()).toBe(200);
      const printedPages = await printAsTheCvPdfs(page);
      expect(printedPages.length, 'printed pages').toBeGreaterThan(1);
      /* For each page and each edge, the piece of text closest to it, when closer than the floor. */
      const textTooCloseToAnEdge: string[] = [];
      printedPages.forEach(({ width, height, pieces }, index) => {
        expect(pieces.length, `page ${index + 1}: pieces of text`).toBeGreaterThan(0);
        const edges = {
          left: (piece: PrintedTextPiece) => piece.left,
          top: (piece: PrintedTextPiece) => piece.top,
          right: (piece: PrintedTextPiece) => width - piece.right,
          bottom: (piece: PrintedTextPiece) => height - piece.bottom,
        };
        for (const [edge, distanceTo] of Object.entries(edges)) {
          const closest = pieces.reduce((nearest, piece) =>
            distanceTo(piece) < distanceTo(nearest) ? piece : nearest,
          );
          if (distanceTo(closest) < minimumMargin) {
            textTooCloseToAnEdge.push(
              `page ${index + 1}, ${edge} edge: "${closest.text}" at ${distanceTo(closest).toFixed(1)} pt`,
            );
          }
        }
      });
      expect(textTooCloseToAnEdge).toEqual([]);
    } finally {
      removeDirectory(siteDirectory);
    }
  });

  test('the printed CV never splits a client entry or a highlight across two pages, complete or condensed', async ({
    page,
    context,
  }) => {
    /* tests/fixtures/long-cv (see SITE_WITH_A_LONG_CV) gives the French CV, complete and condensed,
       several printed pages, missions of several highlights and a forfait block of clients. */
    const addresses = ['/fr/cv/', '/fr/cv/condensed.html'];
    const site = SITE_WITH_A_LONG_CV;
    const siteDirectory = buildSite(site);
    try {
      await serveSite(context, site, siteDirectory);
      const splitAcrossPages: string[] = [];
      for (const address of addresses) {
        const response = await page.goto(`${site.origin}${address}`);
        expect(response?.status(), address).toBe(200);
        const blocks = await blocksKeptWhole(page.getByRole('main'));
        expect(blocks.length, `${address}: client entries and highlights`).toBeGreaterThan(0);
        const printedPages = await printAsTheCvPdfs(page);
        expect(printedPages.length, `${address}: printed pages`).toBeGreaterThan(1);
        const pageTexts = printedPages.map(({ text }) => comparable(text));
        for (const block of blocks) {
          /* Whole on one page: some page holds the block's text from its start to its end. A block
             split across two pages leaves its start on one and its end on the next, so that no page
             holds it all. */
          if (!pageTexts.some((pageText) => pageText.includes(comparable(block)))) {
            splitAcrossPages.push(`${address}: "${block}"`);
          }
        }
      }
      expect(splitAcrossPages).toEqual([]);
    } finally {
      removeDirectory(siteDirectory);
    }
  });

  test('the printed CV never splits an education entry across two pages, complete or condensed', async ({
    page,
    context,
  }) => {
    /* tests/fixtures/cv-with-long-education (see SITE_WITH_A_LONG_EDUCATION_ON_THE_CV) gives the
       French CV, complete and condensed, through its CV page, ten education entries of four to seven
       printed lines each,
       which run across the end of the first printed page: in the complete CV, the fourth entry
       comes to the bottom of that page; in the condensed one, the fifth. */
    const addresses = ['/fr/cv/', '/fr/cv/condensed.html'];
    const site = SITE_WITH_A_LONG_EDUCATION_ON_THE_CV;
    const siteDirectory = buildSite(site);
    try {
      await serveSite(context, site, siteDirectory);
      const splitAcrossPages: string[] = [];
      for (const address of addresses) {
        const response = await page.goto(`${site.origin}${address}`);
        expect(response?.status(), address).toBe(200);
        const entries = await educationEntries(page.getByRole('main'));
        expect(entries.length, `${address}: education entries`).toBe(10);
        const printedPages = await printAsTheCvPdfs(page);
        expect(printedPages.length, `${address}: printed pages`).toBeGreaterThan(1);
        const pageTexts = printedPages.map(({ text }) => comparable(text));
        for (const entry of entries) {
          /* Whole on one page: some page holds the entry's text from its start to its end. */
          if (!pageTexts.some((pageText) => pageText.includes(comparable(entry)))) {
            splitAcrossPages.push(`${address}: "${entry}"`);
          }
        }
      }
      expect(splitAcrossPages).toEqual([]);
    } finally {
      removeDirectory(siteDirectory);
    }
  });

  test('the printed CV keeps each experience heading on the page of its first highlight or client, complete or condensed', async ({
    page,
    context,
  }) => {
    /* tests/fixtures/long-cv (see SITE_WITH_A_LONG_CV) gives the French CV, complete and condensed,
       several printed pages, missions of several highlights and a forfait block of clients, and in
       the complete CV a mission, 'work/pendules-hotel-de-ville', whose heading comes so low on its
       page that its first highlight does not fit below it. */
    const addresses = ['/fr/cv/', '/fr/cv/condensed.html'];
    const site = SITE_WITH_A_LONG_CV;
    const siteDirectory = buildSite(site);
    try {
      await serveSite(context, site, siteDirectory);
      const headingsLeftBehind: string[] = [];
      for (const address of addresses) {
        const response = await page.goto(`${site.origin}${address}`);
        expect(response?.status(), address).toBe(200);
        const experiences = await headingsWithTheirFirstBlock(page.getByRole('main'));
        expect(experiences.length, `${address}: experiences`).toBeGreaterThan(0);
        const printedPages = await printAsTheCvPdfs(page);
        expect(printedPages.length, `${address}: printed pages`).toBeGreaterThan(1);
        const pageTexts = printedPages.map(({ text }) => comparable(text));
        for (const { heading, firstBlock } of experiences) {
          /* Some page holds both the heading and the whole first highlight or client entry: a page
             break between them leaves the heading alone at the bottom of a page. */
          if (
            !pageTexts.some(
              (pageText) => pageText.includes(comparable(heading)) && pageText.includes(comparable(firstBlock)),
            )
          ) {
            headingsLeftBehind.push(`${address}: "${heading}", apart from "${firstBlock}"`);
          }
        }
      }
      expect(headingsLeftBehind).toEqual([]);
    } finally {
      removeDirectory(siteDirectory);
    }
  });

  test('the printed CV keeps each skill group title on the page of its first skill, soft skills included, complete or condensed', async ({
    page,
    context,
  }) => {
    /* tests/fixtures/long-cv (see SITE_WITH_A_LONG_CV) gives the French CV, complete and condensed,
       several printed pages, six skill groups from its home page, the last of them its seven soft
       skills, with cvOnly = true, and in the
       complete CV a first skill group, 'Mécanique', whose title comes so low on its page that its
       first skill, two lines long, does not fit below it. */
    const addresses = ['/fr/cv/', '/fr/cv/condensed.html'];
    const site = SITE_WITH_A_LONG_CV;
    const siteDirectory = buildSite(site);
    try {
      await serveSite(context, site, siteDirectory);
      const titlesLeftBehind: string[] = [];
      for (const address of addresses) {
        const response = await page.goto(`${site.origin}${address}`);
        expect(response?.status(), address).toBe(200);
        const groups = await skillGroupsWithTheirFirstSkill(page.getByRole('main'));
        expect(groups.length, `${address}: skill groups`).toBeGreaterThan(1);
        const printedPages = await printAsTheCvPdfs(page);
        expect(printedPages.length, `${address}: printed pages`).toBeGreaterThan(1);
        const pageTexts = printedPages.map(({ text }) => comparable(text));
        for (const { title, firstSkill } of groups) {
          /* Some page holds the title followed by its first skill: a page break between them leaves
             the title alone at the bottom of a page, and the title then ends one page while the skill
             starts the next. A short title may show elsewhere in the CV too: followed by its first
             skill, it shows only where the group starts. */
          if (!pageTexts.some((pageText) => pageText.includes(comparable(`${title} ${firstSkill}`)))) {
            titlesLeftBehind.push(`${address}: "${title}", apart from "${firstSkill}"`);
          }
        }
      }
      expect(titlesLeftBehind).toEqual([]);
    } finally {
      removeDirectory(siteDirectory);
    }
  });

  test('the printed CV starts an experience longer than the room left on its first page on that page', async ({
    page,
    context,
  }) => {
    /* tests/fixtures/long-cv (see SITE_WITH_A_LONG_CV) gives the complete French CV a second mission,
       'work/carillon-cathedrale', whose heading block and first highlight fit on the first page below
       the first mission, but whose eight highlights do not: it is the experience the first page
       ends in. */
    const site = SITE_WITH_A_LONG_CV;
    const siteDirectory = buildSite(site);
    try {
      await serveSite(context, site, siteDirectory);
      const response = await page.goto(`${site.origin}/fr/cv/`);
      expect(response?.status()).toBe(200);
      const experiences = await headingsWithTheirLastBlock(page.getByRole('main'));
      expect(experiences.length, 'experiences').toBeGreaterThan(1);
      const printedPages = await printAsTheCvPdfs(page);
      expect(printedPages.length, 'printed pages').toBeGreaterThan(1);
      const firstPageText = comparable(printedPages[0].text);
      /* The first experience the first page does not hold to its end: the one too long for the room
         left on it, whether it starts there or is pushed whole to the next page. */
      const unfinished = experiences.find(({ lastBlock }) => !firstPageText.includes(comparable(lastBlock)));
      expect(unfinished, 'an experience the first page does not hold to its end').toBeDefined();
      expect(
        firstPageText.includes(comparable(unfinished!.heading)),
        `"${unfinished!.heading}" starts on the first page`,
      ).toBe(true);
    } finally {
      removeDirectory(siteDirectory);
    }
  });

  test('the printed CV keeps an experience without highlights or clients on the page where the experience before it ends, rather than with the next one', async ({
    page,
    context,
  }) => {
    /* tests/fixtures/cv-with-a-mission-without-highlights (see
       SITE_WITH_A_MISSION_WITHOUT_HIGHLIGHTS_ON_THE_CV) gives the French CV three missions: a first
       one of twelve highlights, a second one without highlights, whose heading block is all the CV
       shows of it and fits on the first page below the first mission, and a third one, whose heading
       block and first highlight do not fit below the second: the third starts on the next page. The
       second, which has no highlight to be kept with, is not pushed there with it. */
    const site = SITE_WITH_A_MISSION_WITHOUT_HIGHLIGHTS_ON_THE_CV;
    const siteDirectory = buildSite(site);
    try {
      await serveSite(context, site, siteDirectory);
      const response = await page.goto(`${site.origin}/fr/cv/`);
      expect(response?.status()).toBe(200);
      const [previous, withoutHighlights, next] = await page.getByRole('main').getByRole('article').all();
      const previousLastHighlight = shownText(
        await previous.getByRole('list').last().getByRole('listitem').last().textContent(),
      );
      const headingWithoutHighlights = shownText(
        await withoutHighlights.getByRole('heading', { level: 2 }).textContent(),
      );
      const nextHeading = shownText(await next.getByRole('heading', { level: 2 }).textContent());
      const printedPages = await printAsTheCvPdfs(page);
      const pageTexts = printedPages.map(({ text }) => comparable(text));
      const pageHolding = (text: string) => pageTexts.findIndex((pageText) => pageText.includes(comparable(text)));
      const pageWherePreviousEnds = pageHolding(previousLastHighlight);
      expect(pageWherePreviousEnds, `the page that holds "${previousLastHighlight}"`).toBeGreaterThanOrEqual(0);
      expect(pageHolding(nextHeading), `the page "${nextHeading}" starts on`).toBeGreaterThan(pageWherePreviousEnds);
      expect(
        pageHolding(headingWithoutHighlights),
        `the page "${headingWithoutHighlights}" is on, against page ${pageWherePreviousEnds + 1}, where the experience before it ends`,
      ).toBe(pageWherePreviousEnds);
    } finally {
      removeDirectory(siteDirectory);
    }
  });
});

/* Outside 'printed CV': it emulates print media and measures the layout in the browser, without
   page.pdf, so like any layout test it runs in every project. */
test('printed, the condensed CV shows each skill group, soft skills included, its title on a line of its own and its items side by side on the line below, from the title’s left edge, while the complete CV keeps them under the title, one per line', async ({
  page,
  context,
}) => {
  /* tests/fixtures/condensed-cv (see SITE_WITH_A_CONDENSED_CV) gives the example site's CV pages,
     exampleSite/content/cv/_index.{fr,en}.md, their condensed version too. Each CV shows the three
     skill groups of its home page, exampleSite/content/_index.{fr,en}.md, the last of them its soft
     skills, with cvOnly = true: short items, which fit side by side on a printed line. */
  const versions = [
    { address: '/fr/cv/', condensed: false },
    { address: '/en/cv/', condensed: false },
    { address: '/fr/cv/condensed.html', condensed: true },
    { address: '/en/cv/condensed.html', condensed: true },
  ];
  /* Printed as on paper: the print styles, on a page as wide as the text of the printed A4 page. */
  await page.setViewportSize({ width: PRINTED_TEXT_WIDTH, height: 1000 });
  await page.emulateMedia({ media: 'print' });
  const site = SITE_WITH_A_CONDENSED_CV;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const misplaced: string[] = [];
    for (const { address, condensed } of versions) {
      const response = await page.goto(`${site.origin}${address}`);
      expect(response?.status(), address).toBe(200);
      const groups = await skillGroupsWithTheirItems(page.getByRole('main'));
      /* Two skill groups and the soft skills. */
      expect(groups.length, `${address}: skill groups`).toBe(3);
      const misplacedItems = condensed ? itemsNotSideBySideBelowTheirTitle : itemsNotUnderOneAnother;
      for (const { title, items } of groups) {
        expect(items.length, `${address}, "${title.text}": items`).toBeGreaterThan(1);
        misplaced.push(...misplacedItems(address, { title, items }));
      }
    }
    expect(misplaced).toEqual([]);
  } finally {
    removeDirectory(siteDirectory);
  }
});

/* Outside 'printed CV' too: it measures the layout in the browser, on screen, without page.pdf. */
test('on a screen at least 860 px wide, the condensed CV shows each skill group as printed, its items side by side on the line below its title; on a phone, it keeps them under the title, one per line', async ({
  page,
  context,
  isMobile,
}) => {
  /* tests/fixtures/condensed-cv (see SITE_WITH_A_CONDENSED_CV) gives the example site's CV pages,
     exampleSite/content/cv/_index.{fr,en}.md, their condensed version too. Each CV shows the three
     skill groups of its home page, exampleSite/content/_index.{fr,en}.md, the last of them its soft
     skills, with cvOnly = true: short items, which fit side by side on a line of the A4 sheet. */
  const addresses = ['/fr/cv/condensed.html', '/en/cv/condensed.html'];
  /* On mobile projects, the device's own screen counts as a phone too. */
  const phoneWidths = isMobile ? [page.viewportSize()!.width, 390] : [390];
  const layouts = [
    /* On screen, wide enough for the A4 sheet: from 860 px, and well beyond. */
    { name: 'screen (860 px)', width: 860, sideBySide: true },
    { name: 'screen (1280 px)', width: 1280, sideBySide: true },
    ...phoneWidths.map((width) => ({ name: `phone (${width} px)`, width, sideBySide: false })),
  ];
  await page.emulateMedia({ media: 'screen' });
  const site = SITE_WITH_A_CONDENSED_CV;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const misplaced: string[] = [];
    for (const { name, width, sideBySide } of layouts) {
      await page.setViewportSize({ width, height: 1000 });
      for (const address of addresses) {
        const where = `${name}, ${address}`;
        const response = await page.goto(`${site.origin}${address}`);
        expect(response?.status(), where).toBe(200);
        const groups = await skillGroupsWithTheirItems(page.getByRole('main'));
        /* Two skill groups and the soft skills. */
        expect(groups.length, `${where}: skill groups`).toBe(3);
        const misplacedItems = sideBySide ? itemsNotSideBySideBelowTheirTitle : itemsNotUnderOneAnother;
        for (const { title, items } of groups) {
          expect(items.length, `${where}, "${title.text}": items`).toBeGreaterThan(1);
          misplaced.push(...misplacedItems(where, { title, items }));
        }
      }
    }
    expect(misplaced).toEqual([]);
  } finally {
    removeDirectory(siteDirectory);
  }
});

/* Outside 'printed CV' too: it measures the layout in the browser, on screen and with print media
   emulated, without page.pdf. */
test('from 600 px wide and printed, the complete CV sets its skill groups in two columns, two groups side by side; on a phone, each group below the one before it, at the same left edge', async ({
  page,
  context,
  isMobile,
}) => {
  /* tests/fixtures/know-how-with-and-without-details (see SITE_WITH_SKILL_GROUPS_WITH_AND_WITHOUT_DETAILS)
     gives the French CV, exampleSite/content/cv/_index.fr.md, three skill groups: two whose skills each
     have a detail, then the soft skills, with cvOnly = true, without any detail. */
  /* On mobile projects, the device's own screen counts as a phone too. */
  const phoneWidths = isMobile ? [page.viewportSize()!.width, 390] : [390];
  const layouts = [
    /* From the width where the groups move into two columns, before the A4 sheet. */
    { name: 'screen (600 px)', media: 'screen' as const, width: 600, twoColumns: true },
    ...WIDE_SCREEN_AND_PRINTED_LAYOUTS.map((layout) => ({ ...layout, twoColumns: true })),
    ...phoneWidths.map((width) => ({
      name: `phone (${width} px)`,
      media: 'screen' as const,
      width,
      twoColumns: false,
    })),
  ];
  const site = SITE_WITH_SKILL_GROUPS_WITH_AND_WITHOUT_DETAILS;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const misplaced: string[] = [];
    for (const { name, media, width, twoColumns } of layouts) {
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ media });
      const response = await page.goto(`${site.origin}/fr/cv/`);
      expect(response?.status(), name).toBe(200);
      const groups = await skillGroupsWithTheirItems(page.getByRole('main'));
      /* Two skill groups and the soft skills. */
      expect(groups.length, `${name}: skill groups`).toBe(3);
      misplaced.push(...(twoColumns ? noTwoGroupsSideBySide(name, groups) : groupsNotInOneColumn(name, groups)));
    }
    expect(misplaced).toEqual([]);
  } finally {
    removeDirectory(siteDirectory);
  }
});

/* Outside 'printed CV' too: it measures the layout in the browser, on screen and with print media
   emulated, without page.pdf. */
test('from 600 px wide and printed, on the complete CV, a skill group none of whose skills has a detail spans both columns of the skill groups, wider than a group with details, and shows its skills side by side', async ({
  page,
  context,
}) => {
  /* tests/fixtures/know-how-with-and-without-details (see SITE_WITH_SKILL_GROUPS_WITH_AND_WITHOUT_DETAILS)
     gives the French CV, exampleSite/content/cv/_index.fr.md, three skill groups: "Mécanique" and
     "Finitions", whose skills each have a detail, then the soft skills, "Savoir-être", with
     cvOnly = true, four short skills without any detail. */
  const withoutDetails = 'Savoir-être';
  const layouts = [
    /* From the width where the groups move into two columns, before the A4 sheet. */
    { name: 'screen (600 px)', media: 'screen' as const, width: 600 },
    ...WIDE_SCREEN_AND_PRINTED_LAYOUTS,
  ];
  const site = SITE_WITH_SKILL_GROUPS_WITH_AND_WITHOUT_DETAILS;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const misplaced: string[] = [];
    for (const { name, media, width } of layouts) {
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ media });
      const response = await page.goto(`${site.origin}/fr/cv/`);
      expect(response?.status(), name).toBe(200);
      const main = page.getByRole('main');
      const groups = await skillGroupsWithTheirItems(main);
      const boxes = await skillGroupBoxes(main);
      /* Two skill groups with details and the soft skills. */
      expect(groups.length, `${name}: skill groups`).toBe(3);
      const index = groups.findIndex(({ title }) => title.text === withoutDetails);
      expect(index, `${name}: the group "${withoutDetails}"`).toBeGreaterThanOrEqual(0);
      const spanning = boxes[index];
      const withDetails = boxes.filter((_, other) => other !== index);
      const columnsLeft = Math.min(...withDetails.map((group) => group.left));
      const columnsRight = Math.max(...withDetails.map((group) => group.right));
      const where = `${name}: "${withoutDetails}"`;
      if (Math.abs(spanning.left - columnsLeft) > 1) {
        misplaced.push(`${where} does not start at the left edge of the left column`);
      }
      if (Math.abs(spanning.right - columnsRight) > 1) {
        misplaced.push(`${where} does not reach the right edge of the right column`);
      }
      for (const group of withDetails) {
        if (spanning.right - spanning.left <= group.right - group.left + 1) {
          misplaced.push(`${where} is not wider than "${group.text}"`);
        }
      }
      misplaced.push(...itemsSharingNoLine(name, groups[index]));
    }
    expect(misplaced).toEqual([]);
  } finally {
    removeDirectory(siteDirectory);
  }
});

/* Outside 'printed CV' too: it measures the layout in the browser, on screen and with print media
   emulated, without page.pdf. */
test('on a wide screen and printed, a CV showing education and languages sets the languages in a column to the right of the education, side by side, their headings level, the languages column as wide as its longest language, each language on one line, and the education taking the rest of the width, where an entry too long for two thirds of it fits on one line; on a phone, the languages come below the education, at the same left edge', async ({
  page,
  context,
  isMobile,
}) => {
  /* tests/fixtures/cv-with-short-languages (see SITE_WITH_A_CV_DECLARING_SHORT_LANGUAGES) replaces the
     French CV page with the example site's plus three languages of one word each; its education
     entries come from that CV page, [params] block, education key, the same as the example site's,
     under the heading “Formation”, and the languages come under the heading “Langues”. Each education
     entry is too long to fit on one line in two thirds of the text's width, and short enough to fit
     beside a column no wider than the longest language. */
  const education = {
    heading: 'Formation',
    entries: [
      'CFC d’horloger rhabilleur — École d’horlogerie de Porrentruy, 2001',
      'Brevet de restaurateur de pendules — Lycée Victor-Bérard, Morez, 2003',
    ],
  };
  const languages = {
    heading: 'Langues',
    entries: ['Français', 'Allemand', 'Anglais'],
  };
  /* On mobile projects, the device's own screen counts as a phone too. */
  const phoneWidths = isMobile ? [page.viewportSize()!.width, 390] : [390];
  const site = SITE_WITH_A_CV_DECLARING_SHORT_LANGUAGES;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const misplaced: string[] = [];
    const layouts = [
      ...WIDE_SCREEN_AND_PRINTED_LAYOUTS.map((layout) => ({ ...layout, sideBySide: true })),
      ...phoneWidths.map((width) => ({
        name: `phone (${width} px)`,
        media: 'screen' as const,
        width,
        sideBySide: false,
      })),
    ];
    for (const { name, media, width, sideBySide } of layouts) {
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ media });
      const response = await page.goto(`${site.origin}/fr/cv/`);
      expect(response?.status(), name).toBe(200);
      const main = page.getByRole('main');
      const educationPart = await entriesPartBoxes(main, education, name);
      const languagesPart = await entriesPartBoxes(main, languages, name);
      misplaced.push(
        ...(sideBySide
          ? languagesNotBesideEducation(name, educationPart, languagesPart)
          : languagesNotBelowEducation(name, educationPart, languagesPart)),
      );
    }
    expect(misplaced).toEqual([]);
  } finally {
    removeDirectory(siteDirectory);
  }
});

/* Outside 'printed CV' too: it measures the layout in the browser, on screen and with print media
   emulated, without page.pdf. */
test('on a wide screen and printed, a language too long to fit beside the education wraps within its column, to the right of the education and never wider than it, and the page does not overflow horizontally', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-with-a-long-language (see SITE_WITH_A_CV_DECLARING_A_LONG_LANGUAGE) replaces the
     French CV page with the example site's plus three languages, the last one wider on one line than
     the text, under the heading “Langues”; its education entries are the example site's, under the
     heading “Formation”. */
  const education = {
    heading: 'Formation',
    entries: [
      'CFC d’horloger rhabilleur — École d’horlogerie de Porrentruy, 2001',
      'Brevet de restaurateur de pendules — Lycée Victor-Bérard, Morez, 2003',
    ],
  };
  const longLanguage =
    'Anglais — courant, certifié C1 (TOEIC 945), trois ans de mission à Londres auprès de clients anglophones';
  const languages = {
    heading: 'Langues',
    entries: ['Français — langue maternelle', 'Allemand — notions', longLanguage],
  };
  const site = SITE_WITH_A_CV_DECLARING_A_LONG_LANGUAGE;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const misplaced: string[] = [];
    const layouts = [
      /* Just past the width where the languages move beside the education, before the A4 sheet. */
      { name: 'wide screen (640 px)', media: 'screen' as const, width: 640 },
      ...WIDE_SCREEN_AND_PRINTED_LAYOUTS,
    ];
    for (const { name, media, width } of layouts) {
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ media });
      const response = await page.goto(`${site.origin}/fr/cv/`);
      expect(response?.status(), name).toBe(200);
      const main = page.getByRole('main');
      const educationPart = await entriesPartBoxes(main, education, name);
      const languagesPart = await entriesPartBoxes(main, languages, name);

      const { pageWidth, viewportWidth } = await page.evaluate(() => ({
        pageWidth: document.documentElement.scrollWidth,
        viewportWidth: document.documentElement.clientWidth,
      }));
      if (pageWidth > viewportWidth) {
        misplaced.push(`${name}: the page is ${pageWidth} px wide, wider than the ${viewportWidth} px viewport`);
      }
      /* The text's box: main's, less its padding and border (the A4 sheet's margins on a wide screen). */
      const text = await main.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return {
          left: box.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft),
          right: box.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight),
        };
      });
      const languagesRight = Math.max(languagesPart.column.right, ...languagesPart.entries.map(({ right }) => right));
      if (languagesRight > text.right + 1) {
        misplaced.push(`${name}: the languages run past the right edge of the text`);
      }
      if (languagesPart.column.left < educationPart.column.right - 1) {
        misplaced.push(`${name}: the languages column is not to the right of the education column`);
      }
      const languagesWidth = languagesPart.column.right - languagesPart.column.left;
      const educationWidth = educationPart.column.right - educationPart.column.left;
      if (languagesWidth > educationWidth + 1) {
        misplaced.push(
          `${name}: the languages column (${Math.round(languagesWidth)} px) is wider than the education column (${Math.round(educationWidth)} px)`,
        );
      }
      const oneLine = languagesPart.entries.reduce((shortest, entry) =>
        entry.text.length < shortest.text.length ? entry : shortest,
      );
      const long = languagesPart.entries.find((entry) => entry.text === longLanguage);
      expect(long, `${name}: the language "${longLanguage}"`).toBeDefined();
      if (long!.bottom - long!.top < 1.5 * (oneLine.bottom - oneLine.top)) {
        misplaced.push(`${name}: the language "${longLanguage}" is on one line`);
      }
    }
    expect(misplaced).toEqual([]);
  } finally {
    removeDirectory(siteDirectory);
  }
});

/* Outside 'printed CV' too: it measures the layout in the browser, on screen and with print media
   emulated, without page.pdf. */
test('on a wide screen and printed, a CV showing its education without languages gives the education the whole width of the text, and a CV showing its languages without education gives the languages the whole width of the text, from its left edge', async ({
  page,
  context,
}) => {
  /* The French CV of the example site, exampleSite/content/cv/_index.fr.md, declares no languages and
     its education entries, [params] block, education key, under the heading “Formation”.
     tests/fixtures/cv-with-languages-without-education (see
     SITE_WITH_A_CV_DECLARING_LANGUAGES_WITHOUT_EDUCATION) gives the French CV three languages, under
     the heading “Langues”, and no education entries. Both CVs show experiences, which take the whole
     width of the text. */
  const education = {
    heading: 'Formation',
    entries: [
      'CFC d’horloger rhabilleur — École d’horlogerie de Porrentruy, 2001',
      'Brevet de restaurateur de pendules — Lycée Victor-Bérard, Morez, 2003',
    ],
  };
  const languages = {
    heading: 'Langues',
    entries: ['Français — langue maternelle', 'Allemand — notions', 'Anglais — courant'],
  };
  const site = SITE_WITH_A_CV_DECLARING_LANGUAGES_WITHOUT_EDUCATION;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const cvs = [
      { name: 'education without languages', address: '/fr/cv/', shown: education, leftOut: languages },
      { name: 'languages without education', address: `${site.origin}/fr/cv/`, shown: languages, leftOut: education },
    ];
    const misplaced: string[] = [];
    for (const { name: cv, address, shown, leftOut } of cvs) {
      for (const { name: layoutName, media, width } of WIDE_SCREEN_AND_PRINTED_LAYOUTS) {
        const layout = `${cv}, ${layoutName}`;
        await page.setViewportSize({ width, height: 1000 });
        await page.emulateMedia({ media });
        const response = await page.goto(address);
        expect(response?.status(), layout).toBe(200);
        const main = page.getByRole('main');
        await expect(
          main.getByRole('heading', { level: 2, name: leftOut.heading, exact: true }),
          `${layout}: heading "${leftOut.heading}"`,
        ).toHaveCount(0);
        const part = await entriesPartBoxes(main, shown, layout);
        const text = await shownBox(main.getByRole('article').first());
        misplaced.push(...partNotAcrossTheText(layout, part, text));
      }
    }
    expect(misplaced).toEqual([]);
  } finally {
    removeDirectory(siteDirectory);
  }
});

/* Each experience of the CV (an article) as the text of its heading (level 2) and the text of its
   last block: its last client entry, for a forfait block (an article with client headings, level 3),
   from the client's heading to its stack; its last highlight, for a mission, the last item of its
   last list. */
async function headingsWithTheirLastBlock(main: Locator): Promise<{ heading: string; lastBlock: string }[]> {
  const experiences: { heading: string; lastBlock: string }[] = [];
  for (const article of await main.getByRole('article').all()) {
    const clientHeadings = article.getByRole('heading', { level: 3 });
    const lastBlock =
      (await clientHeadings.count()) > 0
        ? clientHeadings.last().locator('xpath=..')
        : article.getByRole('list').last().getByRole('listitem').last();
    experiences.push({
      heading: shownText(await article.getByRole('heading', { level: 2 }).textContent()),
      lastBlock: shownText(await lastBlock.textContent()),
    });
  }
  return experiences;
}

/* Each skill group of the CV, soft skills included, as the text of its title (a level 3 heading
   outside the experiences, whose client headings are level 3 too) and the text of its first item. */
async function skillGroupsWithTheirFirstSkill(main: Locator): Promise<{ title: string; firstSkill: string }[]> {
  const groups: { title: string; firstSkill: string }[] = [];
  for (const heading of await main.getByRole('heading', { level: 3 }).all()) {
    if ((await heading.locator('xpath=ancestor::article').count()) > 0) continue;
    groups.push({
      title: shownText(await heading.textContent()),
      firstSkill: shownText(await heading.locator('xpath=..').getByRole('listitem').first().textContent()),
    });
  }
  return groups;
}

/* A text the page shows, with the box it takes, in CSS pixels from the page's top left corner. */
interface ShownBox {
  text: string;
  left: number;
  top: number;
  right: number;
  bottom: number;
}

async function shownBox(element: Locator): Promise<ShownBox> {
  const box = await element.boundingBox();
  expect(box, `the box of "${await element.textContent()}"`).not.toBeNull();
  const { x, y, width, height } = box!;
  return { text: shownText(await element.textContent()), left: x, top: y, right: x + width, bottom: y + height };
}

/* A skill group as its title and its items, in order, each with its box. */
interface SkillGroupBoxes {
  title: ShownBox;
  items: ShownBox[];
}

/* Each skill group of the CV, soft skills included, as its title (a level 3 heading outside the
   experiences, whose client headings are level 3 too) and its items, in order, each with its box. */
async function skillGroupsWithTheirItems(main: Locator): Promise<SkillGroupBoxes[]> {
  const groups: SkillGroupBoxes[] = [];
  for (const heading of await main.getByRole('heading', { level: 3 }).all()) {
    if ((await heading.locator('xpath=ancestor::article').count()) > 0) continue;
    const items: ShownBox[] = [];
    for (const item of await heading.locator('xpath=..').getByRole('listitem').all()) {
      items.push(await shownBox(item));
    }
    groups.push({ title: await shownBox(heading), items });
  }
  return groups;
}

/* What is wrong with the place of the group's items, at the given address, if they must stand side
   by side on the lines below the title, which keeps a line of its own: the first item below the
   title, starting at the title's left edge (within 2 px), and at least two items sharing a line,
   an item whose middle lies within the height of the item before it, to its right. */
function itemsNotSideBySideBelowTheirTitle(address: string, { title, items }: SkillGroupBoxes): string[] {
  const misplaced: string[] = [];
  const [first] = items;
  const where = `${address}, "${title.text}"`;
  if (first.top < title.bottom - 1) misplaced.push(`${where}: "${first.text}" is not below the title`);
  if (Math.abs(first.left - title.left) > 2) {
    misplaced.push(`${where}: "${first.text}" does not start at the title's left edge`);
  }
  misplaced.push(...itemsSharingNoLine(address, { title, items }));
  return misplaced;
}

/* What is wrong with the group's items, at the given address, if at least two of them must share a
   line: an item whose middle lies within the height of the item before it, to its right. */
function itemsSharingNoLine(address: string, { title, items }: SkillGroupBoxes): string[] {
  const sharesALine = items.some((item, index) => {
    if (index === 0) return false;
    const previous = items[index - 1];
    const middle = (item.top + item.bottom) / 2;
    return middle > previous.top && middle < previous.bottom && item.left >= previous.right - 1;
  });
  return sharesALine ? [] : [`${address}, "${title.text}": no two items share a line`];
}

/* The box each skill group of the CV takes, soft skills included, in the order of
   skillGroupsWithTheirItems: the block that holds its title (a level 3 heading outside the
   experiences) and its list, named after its title. */
async function skillGroupBoxes(main: Locator): Promise<ShownBox[]> {
  const boxes: ShownBox[] = [];
  for (const heading of await main.getByRole('heading', { level: 3 }).all()) {
    if ((await heading.locator('xpath=ancestor::article').count()) > 0) continue;
    const box = await shownBox(heading.locator('xpath=..'));
    boxes.push({ ...box, text: shownText(await heading.textContent()) });
  }
  return boxes;
}

/* What is wrong with the place of each item of the group, at the given address, if the items must
   stand under the title, one per line: each under the title, or under the item before it. */
function itemsNotUnderOneAnother(address: string, { title, items }: SkillGroupBoxes): string[] {
  const misplaced: string[] = [];
  items.forEach((item, index) => {
    const previous = index === 0 ? title : items[index - 1];
    const where = `${address}, "${title.text}": "${item.text}"`;
    if (item.top < previous.bottom - 1) misplaced.push(`${where} is not under "${previous.text}"`);
  });
  return misplaced;
}

/* What is wrong with the place of each skill group, in the given layout, if the groups must stand
   in a single column: each group's title below the whole group before it (its title and its items),
   at the left edge of the first group's title. */
function groupsNotInOneColumn(layout: string, groups: SkillGroupBoxes[]): string[] {
  const misplaced: string[] = [];
  groups.forEach(({ title }, index) => {
    if (index === 0) return;
    const previous = groups[index - 1];
    const previousBottom = Math.max(previous.title.bottom, ...previous.items.map((item) => item.bottom));
    const where = `${layout}: "${title.text}"`;
    if (title.top < previousBottom - 1) misplaced.push(`${where} is not below the group "${previous.title.text}"`);
    if (Math.abs(title.left - groups[0].title.left) > 1) {
      misplaced.push(`${where} does not start at the left edge of "${groups[0].title.text}"`);
    }
  });
  return misplaced;
}

/* What is wrong, in the given layout, if the skill groups must stand in two columns: at least two
   groups side by side, in the same vertical band (their boxes, from the title to the last item,
   overlapping in height) and one to the left of the other. */
function noTwoGroupsSideBySide(layout: string, groups: SkillGroupBoxes[]): string[] {
  const boxes = groups.map(({ title, items }) => ({
    text: title.text,
    left: Math.min(title.left, ...items.map((item) => item.left)),
    top: Math.min(title.top, ...items.map((item) => item.top)),
    right: Math.max(title.right, ...items.map((item) => item.right)),
    bottom: Math.max(title.bottom, ...items.map((item) => item.bottom)),
  }));
  const sideBySide = boxes.some((group, index) =>
    boxes.slice(index + 1).some((other) => {
      const sameBand = group.top < other.bottom - 1 && other.top < group.bottom - 1;
      const oneLeftOfTheOther = group.right <= other.left + 1 || other.right <= group.left + 1;
      return sameBand && oneLeftOfTheOther;
    }),
  );
  return sideBySide ? [] : [`${layout}: no two skill groups stand side by side`];
}

/* A part of the CV made of short entries, the education or the languages: its heading's box, the
   column it takes, the smallest box holding its heading and its list, and the box of each entry, in
   order. */
interface EntriesPartBoxes {
  heading: ShownBox;
  column: ShownBox;
  entries: ShownBox[];
}

/* The part of the CV whose level-2 heading and list of entries are given: the heading found by its
   text, the list as the one list that holds every entry. */
async function entriesPartBoxes(
  main: Locator,
  { heading, entries }: { heading: string; entries: string[] },
  layout: string,
): Promise<EntriesPartBoxes> {
  const headingElement = main.getByRole('heading', { level: 2, name: heading, exact: true });
  await expect(headingElement, `${layout}: heading "${heading}"`).toHaveCount(1);
  const list = entries.reduce((lists, entry) => lists.filter({ hasText: entry }), main.getByRole('list'));
  await expect(list, `${layout}: the list under "${heading}"`).toHaveCount(1);
  const headingBox = await shownBox(headingElement);
  const listBox = await shownBox(list);
  const entryBoxes: ShownBox[] = [];
  for (const entry of await list.getByRole('listitem').all()) {
    entryBoxes.push(await shownBox(entry));
  }
  return {
    heading: headingBox,
    column: {
      text: heading,
      left: Math.min(headingBox.left, listBox.left),
      top: Math.min(headingBox.top, listBox.top),
      right: Math.max(headingBox.right, listBox.right),
      bottom: Math.max(headingBox.bottom, listBox.bottom),
    },
    entries: entryBoxes,
  };
}

/* What is wrong, in the given layout, if the languages must stand in a column to the right of the
   education, side by side with it, as wide as the longest language, the education taking the rest of
   the width: the languages column starting at or after the education column's right edge, the two
   headings' bottom edges (where their text sits) level, and every entry, of the languages and of the
   education, on one line — its box less than one and a half times as tall as the shortest language's,
   which fits on one line in any of these layouts, in the same font. Each language thus fits its
   column, and each education entry, which the fixture makes too long for two thirds of the width,
   fits in what the languages leave. */
function languagesNotBesideEducation(
  layout: string,
  education: EntriesPartBoxes,
  languages: EntriesPartBoxes,
): string[] {
  const misplaced: string[] = [];
  if (languages.column.left < education.column.right - 1) {
    misplaced.push(`${layout}: the languages column is not to the right of the education column`);
  }
  if (Math.abs(languages.heading.bottom - education.heading.bottom) > 2) {
    misplaced.push(`${layout}: the languages heading is not level with the education heading`);
  }
  const oneLine = languages.entries.reduce((shortest, entry) =>
    entry.text.length < shortest.text.length ? entry : shortest,
  );
  const oneLineHeight = oneLine.bottom - oneLine.top;
  for (const [part, entries] of [
    ['language', languages.entries],
    ['education entry', education.entries],
  ] as const) {
    for (const entry of entries) {
      if (entry.bottom - entry.top >= 1.5 * oneLineHeight) {
        misplaced.push(`${layout}: the ${part} "${entry.text}" is not on one line`);
      }
    }
  }
  return misplaced;
}

/* What is wrong, in the given layout, if the languages must come below the education: the languages
   heading below the whole education column, at its left edge. */
function languagesNotBelowEducation(
  layout: string,
  education: EntriesPartBoxes,
  languages: EntriesPartBoxes,
): string[] {
  const misplaced: string[] = [];
  if (languages.heading.top < education.column.bottom - 1) {
    misplaced.push(`${layout}: the languages heading is not below the education entries`);
  }
  if (Math.abs(languages.column.left - education.column.left) > 1) {
    misplaced.push(`${layout}: the languages do not start at the left edge of the education`);
  }
  return misplaced;
}

/* What is wrong, in the given layout, if the part must take the whole width of the text, as an
   experience does: the part's column starting at the experience's left edge, and at least 90% as
   wide. */
function partNotAcrossTheText(layout: string, part: EntriesPartBoxes, experience: ShownBox): string[] {
  const misplaced: string[] = [];
  if (Math.abs(part.column.left - experience.left) > 1) {
    misplaced.push(`${layout}: "${part.column.text}" does not start at the left edge of the text`);
  }
  const share = (part.column.right - part.column.left) / (experience.right - experience.left);
  if (share < 0.9) {
    misplaced.push(
      `${layout}: "${part.column.text}" takes ${Math.round(share * 100)}% of the text's width, not all of it`,
    );
  }
  return misplaced;
}

/* Each experience of the CV (an article) as the text of its heading (level 2) and the text of the
   block that follows its heading block: its first client entry, for a forfait block (an article with
   client headings, level 3), from the client's heading to its stack; its first highlight, for a
   mission, the first item of its last list (the stack of its heading block comes before its
   highlights). */
async function headingsWithTheirFirstBlock(main: Locator): Promise<{ heading: string; firstBlock: string }[]> {
  const experiences: { heading: string; firstBlock: string }[] = [];
  for (const article of await main.getByRole('article').all()) {
    const clientHeadings = article.getByRole('heading', { level: 3 });
    const firstBlock =
      (await clientHeadings.count()) > 0
        ? clientHeadings.first().locator('xpath=..')
        : article.getByRole('list').last().getByRole('listitem').first();
    experiences.push({
      heading: shownText(await article.getByRole('heading', { level: 2 }).textContent()),
      firstBlock: shownText(await firstBlock.textContent()),
    });
  }
  return experiences;
}

/* The education entries of the CV, each as the text it shows: the items of the list that follows
   the experiences (articles) in the CV's main region, unlike the contact list before them and the
   skill lists, which each sit in a group under its title. */
async function educationEntries(main: Locator): Promise<string[]> {
  const entries: string[] = [];
  for (const entry of await main.locator('xpath=./ul[preceding-sibling::article]/li').all()) {
    entries.push(shownText(await entry.textContent()));
  }
  return entries;
}

function shownText(text: string | null): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

/* The blocks of the CV a page break must not split, each as the text it shows, from start to end:
   each client entry of a forfait block (an article with client headings, level 3), from its heading
   to its stack, and each list item of a mission (an article without them): its highlights, and its
   stack items, which take a single line anyway. */
async function blocksKeptWhole(main: Locator): Promise<string[]> {
  const blocks: string[] = [];
  for (const article of await main.getByRole('article').all()) {
    const clientHeadings = article.getByRole('heading', { level: 3 });
    const parts =
      (await clientHeadings.count()) > 0
        ? /* The client entry: the part of the block that holds the client's heading and what follows it. */
          (await clientHeadings.all()).map((heading) => heading.locator('xpath=..'))
        : await article.getByRole('listitem').all();
    for (const part of parts) {
      blocks.push(shownText(await part.textContent()));
    }
  }
  return blocks;
}
