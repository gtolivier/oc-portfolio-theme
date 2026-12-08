import { test, expect, type Locator, type Page } from '@playwright/test';
import {
  SITE_WITH_A_CONDENSED_CV,
  SITE_WITH_A_CV_DECLARING_A_LONG_LANGUAGE,
  SITE_WITH_A_CV_DECLARING_A_WRAPPING_EDUCATION,
  SITE_WITH_A_CV_DECLARING_LANGUAGES_WITHOUT_EDUCATION,
  SITE_WITH_A_CV_DECLARING_SHORT_LANGUAGES,
  SITE_WITH_A_LONG_CV,
  SITE_WITH_A_LONG_EDUCATION_ON_THE_CV,
  SITE_WITH_A_MISSION_WITHOUT_HIGHLIGHTS_ON_THE_CV,
  SITE_WITH_AN_ENGLISH_CV_DECLARING_AN_EDUCATION_AND_LANGUAGES_JUST_FITTING_THE_LINE,
  SITE_WITH_AN_ENGLISH_CV_DECLARING_SHORT_LANGUAGES_BESIDE_A_LONG_EDUCATION,
  SITE_WITH_AN_EXPERIENCE_ACROSS_THE_FIRST_PRINTED_PAGE,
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
       printed lines each, which run across the end of the first printed page, whether the CV places
       them before or after its experiences. */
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
        /* The fixture's premise: the education runs across the end of the first page, its first
           entry printed on the first page and its last one on a later page. */
        const [firstEntry, lastEntry] = [entries[0], entries[entries.length - 1]];
        expect(pageTexts[0].includes(comparable(firstEntry)), `${address}: "${firstEntry}" on the first page`).toBe(
          true,
        );
        expect(
          pageTexts.slice(1).some((pageText) => pageText.includes(comparable(lastEntry))),
          `${address}: "${lastEntry}" on a later page than the first`,
        ).toBe(true);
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
       several printed pages and six skill groups from its home page, the last of them its seven soft
       skills, with cvOnly = true. */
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

  test('on the printed CVs, complete and condensed, each skill group is one line of the printed text: its title, an em dash, then its items separated by middle dots', async ({
    page,
    context,
  }) => {
    /* tests/fixtures/condensed-cv (see SITE_WITH_A_CONDENSED_CV) gives the example site's CV pages,
       exampleSite/content/cv/_index.{fr,en}.md, their condensed version too. Each CV shows the three
       skill groups of its home page, exampleSite/content/_index.{fr,en}.md, the last of them its soft
       skills, with cvOnly = true; each group is short enough to fit on one printed line. The layout is
       read in the PDF the CV prints to, whose text must show the punctuation the group reads with, not
       only hold it hidden. The same groups on screen are measured by the test of the same layout
       outside 'printed CV', which runs in every project. */
    const languages = [
      {
        addresses: ['/fr/cv/', '/fr/cv/condensed.html'],
        skillGroups: [
          { title: 'Mécanique', items: ['Restauration de mouvements', 'Taillage d’engrenages'] },
          { title: 'Finitions', items: ['Anglage', 'Perlage', 'Dorure à la feuille'] },
          { title: 'Savoir-être', items: ['Patience', 'Minutie', 'Sens de l’écoute', 'Goût de la transmission'] },
        ],
      },
      {
        addresses: ['/en/cv/', '/en/cv/condensed.html'],
        skillGroups: [
          { title: 'Mechanics', items: ['Movement restoration', 'Gear cutting'] },
          { title: 'Finishing', items: ['Bevelling', 'Circular graining', 'Gold leaf gilding'] },
          {
            title: 'Soft skills',
            items: ['Steadiness', 'Painstaking care', 'Attentive listening', 'Eagerness to pass on the craft'],
          },
        ],
      },
    ];
    const site = SITE_WITH_A_CONDENSED_CV;
    const siteDirectory = buildSite(site);
    try {
      await serveSite(context, site, siteDirectory);
      const misplaced: string[] = [];
      for (const { addresses, skillGroups } of languages) {
        for (const address of addresses) {
          /* Printed: each group is one line of the printed text, alone on it: its title, an em dash,
             then its items separated by middle dots, the same in both languages. A dash or a middle
             dot hidden by the styles is not printed: the line must show them. */
          await page.emulateMedia({ media: 'screen' });
          const response = await page.goto(`${site.origin}${address}`);
          expect(response?.status(), `${address}, printed`).toBe(200);
          const lines = (await printAsTheCvPdfs(page)).flatMap(({ pieces }) => printedLines(pieces));
          for (const group of skillGroups) {
            const expected = `${group.title} — ${group.items.join(' · ')}`;
            if (!lines.some((pieces) => lineText(pieces) === withPunctuation(expected))) {
              misplaced.push(`${address}, printed: no line reads "${expected}"`);
            }
          }
        }
      }
      expect(misplaced).toEqual([]);
    } finally {
      removeDirectory(siteDirectory);
    }
  });

  test('the printed CV starts an experience longer than the room left on its first page on that page', async ({
    page,
    context,
  }) => {
    /* tests/fixtures/cv-with-an-experience-across-the-first-page (see
       SITE_WITH_AN_EXPERIENCE_ACROSS_THE_FIRST_PRINTED_PAGE) gives the complete French CV, which shows
       no education, languages nor skill groups, a second mission, 'work/carillon-cathedrale', whose
       heading block and first highlight fit on the first page below the first mission, but whose eight
       highlights do not: it is the experience the first page ends in. */
    const site = SITE_WITH_AN_EXPERIENCE_ACROSS_THE_FIRST_PRINTED_PAGE;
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
       SITE_WITH_A_MISSION_WITHOUT_HIGHLIGHTS_ON_THE_CV) gives the French CV, which shows no
       education, languages nor skill groups, three missions: a first one of twelve highlights, a
       second one without highlights, whose heading block is all the CV shows of it and fits on the
       first page below the first mission, and a third one, whose heading block and first highlight
       do not fit below the second: the third starts on the next page. The second, which has no
       highlight to be kept with, is not pushed there with it. */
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

/* Outside 'printed CV': it measures the layout in the browser, on screen, without page.pdf, so like
   any layout test it runs in every project. */
test('on the CVs, complete and condensed, on screen at a phone width and a wide one, a skill group’s items start on its title’s line, right of the title, and the groups stand one under the other at the same left edge', async ({
  page,
  context,
}) => {
  /* tests/fixtures/condensed-cv (see SITE_WITH_A_CONDENSED_CV) gives the example site's CV pages,
     exampleSite/content/cv/_index.{fr,en}.md, their condensed version too. Each CV shows the three
     skill groups of its home page, exampleSite/content/_index.{fr,en}.md, the last of them its soft
     skills, with cvOnly = true; each group is short enough to fit on one line on a wide screen. The
     printed groups are checked in the PDF by the test of the same layout in 'printed CV'. */
  const languages = [
    {
      addresses: ['/fr/cv/', '/fr/cv/condensed.html'],
      skillGroups: [
        { title: 'Mécanique', items: ['Restauration de mouvements', 'Taillage d’engrenages'] },
        { title: 'Finitions', items: ['Anglage', 'Perlage', 'Dorure à la feuille'] },
        { title: 'Savoir-être', items: ['Patience', 'Minutie', 'Sens de l’écoute', 'Goût de la transmission'] },
      ],
    },
    {
      addresses: ['/en/cv/', '/en/cv/condensed.html'],
      skillGroups: [
        { title: 'Mechanics', items: ['Movement restoration', 'Gear cutting'] },
        { title: 'Finishing', items: ['Bevelling', 'Circular graining', 'Gold leaf gilding'] },
        {
          title: 'Soft skills',
          items: ['Steadiness', 'Painstaking care', 'Attentive listening', 'Eagerness to pass on the craft'],
        },
      ],
    },
  ];
  /* A phone and a wide screen, where the complete CV shows as an A4 sheet. */
  const screenWidths = [390, 1280];
  const site = SITE_WITH_A_CONDENSED_CV;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const misplaced: string[] = [];
    for (const { addresses, skillGroups } of languages) {
      for (const address of addresses) {
        for (const width of screenWidths) {
          const layout = `${address}, screen (${width} px)`;
          await page.setViewportSize({ width, height: 1000 });
          await page.emulateMedia({ media: 'screen' });
          const response = await page.goto(`${site.origin}${address}`);
          expect(response?.status(), layout).toBe(200);
          const groups: SkillGroupBoxes[] = [];
          for (const group of skillGroups) {
            groups.push(await skillGroupBoxes(page.getByRole('main'), group, layout));
          }
          misplaced.push(...skillGroupsNotOneLineEach(layout, groups));
        }
      }
    }
    expect(misplaced).toEqual([]);
  } finally {
    removeDirectory(siteDirectory);
  }
});

/* Outside 'printed CV' too: it measures the layout in the browser, on screen and with print media
   emulated, without page.pdf, so like any layout test it runs in every project. */
test('on a wide screen and printed, a CV showing education and languages sets the languages to the right of the education, side by side, their headings level, each entry on one line, the education as wide as its longest entry and the languages taking the rest of the line, about 1.5em after it, up to the right edge of the text; on a phone, the languages come below the education, at the same left edge', async ({
  page,
  context,
  isMobile,
}) => {
  /* tests/fixtures/cv-with-short-languages (see SITE_WITH_A_CV_DECLARING_SHORT_LANGUAGES) replaces the
     French CV page with the example site's plus three languages of one word each; its education
     entries come from that CV page, [params] block, education key, the same as the example site's,
     under the heading “Formation”, and the languages come under the heading “Langues”. Each education
     entry is too long to fit on one line in two thirds of the text's width, and short enough to leave
     room, on one line, beside the longest language. */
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
          ? languagesNotBesideEducation(
              name,
              educationPart,
              languagesPart,
              await textRightEdge(main),
              await mainEm(main),
            )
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
test('on a wide screen and printed, when the education’s longest entry is too long to fit on one line beside the languages, it wraps and its longest line still stops about 1.5em before the languages column', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-with-a-wrapping-education (see SITE_WITH_A_CV_DECLARING_A_WRAPPING_EDUCATION)
     replaces the French CV page with the example site's plus two languages, under the heading
     “Langues”, and two education entries, under the heading “Formation”, the first one too long to
     fit on one line beside the languages: it wraps, its first line reaching close to the languages
     column. */
  const longEntry = 'CFC d’horloger rhabilleur — École d’horlogerie, Porrentruy, 2001, mention restauration';
  const education = {
    heading: 'Formation',
    entries: [longEntry, 'Brevet de restaurateur de pendules — Lycée Victor-Bérard, Morez, 2003'],
  };
  const languages = {
    heading: 'Langues',
    entries: ['Français — langue maternelle', 'Allemand — courant'],
  };
  const site = SITE_WITH_A_CV_DECLARING_A_WRAPPING_EDUCATION;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const misplaced: string[] = [];
    for (const { name, media, width } of WIDE_SCREEN_AND_PRINTED_LAYOUTS) {
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ media });
      const response = await page.goto(`${site.origin}/fr/cv/`);
      expect(response?.status(), name).toBe(200);
      const main = page.getByRole('main');
      const educationPart = await entriesPartBoxes(main, education, name);
      const languagesPart = await entriesPartBoxes(main, languages, name);
      /* The fixture's premise: the long entry wraps, at least one and a half times as tall as a
         language, which takes one line. */
      const long = educationPart.entries.find((entry) => entry.text === longEntry);
      expect(long, `${name}: the education entry "${longEntry}"`).toBeDefined();
      const oneLine = languagesPart.entries[0];
      expect(long!.bottom - long!.top, `${name}: the height of "${longEntry}", which wraps`).toBeGreaterThanOrEqual(
        1.5 * (oneLine.bottom - oneLine.top),
      );
      /* The em of the CV's text: main's font size. */
      const em = await mainEm(main);
      const roomAfterEducation = languagesPart.column.left - educationPart.entriesTextRight;
      if (roomAfterEducation < 1.2 * em) {
        misplaced.push(
          `${name}: ${Math.round(roomAfterEducation)} px between the education's longest line and the languages column, less than 1.2em (${Math.round(1.2 * em)} px)`,
        );
      }
    }
    expect(misplaced).toEqual([]);
  } finally {
    removeDirectory(siteDirectory);
  }
});

/* Outside 'printed CV' too: it measures the layout in the browser, on screen and with print media
   emulated, without page.pdf. */
test('from 600 px and printed, the education and languages headings each take one line, level with each other, their words whole, even when the languages are short and the education fills the line', async ({
  page,
  context,
}) => {
  /* tests/fixtures/english-cv-with-short-languages-beside-a-long-education (see
     SITE_WITH_AN_ENGLISH_CV_DECLARING_SHORT_LANGUAGES_BESIDE_A_LONG_EDUCATION) replaces the English CV
     page with the example site's plus two languages of four letters each, narrower than their
     heading “Languages” in capitals, even with the least room their column leaves after them, and two education entries, under the heading “Education”, the
     first one too long to fit on one line beside the languages: the education fills the line. */
  const education = {
    heading: 'Education',
    entries: [
      'Federal certificate in watch repair — Porrentruy School of Watchmaking, 2001, with distinction in the restoration of antique clocks',
      'Clock restoration diploma — Lycée Victor-Bérard, Morez, 2003',
    ],
  };
  const languages = { heading: 'Languages', entries: ['Thai', 'Urdu'] };
  const site = SITE_WITH_AN_ENGLISH_CV_DECLARING_SHORT_LANGUAGES_BESIDE_A_LONG_EDUCATION;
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
      const response = await page.goto(`${site.origin}/en/cv/`);
      expect(response?.status(), name).toBe(200);
      const main = page.getByRole('main');
      const educationPart = await entriesPartBoxes(main, education, name);
      const languagesPart = await entriesPartBoxes(main, languages, name);
      const educationHeading = await headingTextLines(main, education.heading);
      const languagesHeading = await headingTextLines(main, languages.heading);
      for (const [heading, { lines }] of [
        [education.heading, educationHeading],
        [languages.heading, languagesHeading],
      ] as const) {
        if (lines !== 1) {
          misplaced.push(`${name}: the heading "${heading}" takes ${lines} lines, not one`);
        }
      }
      if (
        Math.abs(languagesHeading.top - educationHeading.top) > 2 ||
        Math.abs(languagesHeading.bottom - educationHeading.bottom) > 2
      ) {
        misplaced.push(`${name}: the languages heading's text is not level with the education heading's`);
      }
      /* The languages heading opens the languages part: it starts where the languages do. */
      const languagesList = languagesPart.entries.reduce((left, entry) => Math.min(left, entry.left), Infinity);
      if (Math.abs(languagesPart.heading.left - languagesList) > 1) {
        misplaced.push(`${name}: the languages heading does not start at the languages column`);
      }
      if (languagesPart.heading.left < educationPart.column.right - 1) {
        misplaced.push(`${name}: the languages heading is not to the right of the education column`);
      }
    }
    expect(misplaced).toEqual([]);
  } finally {
    removeDirectory(siteDirectory);
  }
});

/* Outside 'printed CV' too: it measures the layout in the browser, on screen and with print media
   emulated, without page.pdf. */
test('from 600 px and printed, the languages heading’s text never runs past the right edge of the text, and the page does not overflow horizontally, even when the languages are short and the education fills the line', async ({
  page,
  context,
}) => {
  /* tests/fixtures/english-cv-with-short-languages-beside-a-long-education (see
     SITE_WITH_AN_ENGLISH_CV_DECLARING_SHORT_LANGUAGES_BESIDE_A_LONG_EDUCATION) replaces the English CV
     page with the example site's plus two languages of four letters each, narrower than their
     heading “Languages” in capitals, and two education entries, under the heading “Education”, the
     first one too long to fit on one line beside the languages: the education fills the line, and
     leaves the languages heading the least room. */
  const languagesHeading = 'Languages';
  const site = SITE_WITH_AN_ENGLISH_CV_DECLARING_SHORT_LANGUAGES_BESIDE_A_LONG_EDUCATION;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const misplaced: string[] = [];
    const layouts = [
      /* At the width where the languages move beside the education, where the line is the
         narrowest, before the A4 sheet. */
      { name: 'wide screen (600 px)', media: 'screen' as const, width: 600 },
      ...WIDE_SCREEN_AND_PRINTED_LAYOUTS,
    ];
    for (const { name, media, width } of layouts) {
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ media });
      const response = await page.goto(`${site.origin}/en/cv/`);
      expect(response?.status(), name).toBe(200);
      const main = page.getByRole('main');
      const { right } = await headingTextLines(main, languagesHeading);
      const textRight = await textRightEdge(main);
      if (right > textRight + 1) {
        misplaced.push(
          `${name}: the languages heading's text ends at ${right.toFixed(1)} px, past the right edge of the text at ${textRight.toFixed(1)} px`,
        );
      }
      const { pageWidth, viewportWidth } = await page.evaluate(() => ({
        pageWidth: document.documentElement.scrollWidth,
        viewportWidth: document.documentElement.clientWidth,
      }));
      if (pageWidth > viewportWidth) {
        misplaced.push(`${name}: the page is ${pageWidth} px wide, wider than the ${viewportWidth} px viewport`);
      }
    }
    expect(misplaced).toEqual([]);
  } finally {
    removeDirectory(siteDirectory);
  }
});

/* Outside 'printed CV' too: it measures the layout in the browser, on screen and with print media
   emulated, without page.pdf. */
test('on a wide screen and printed, an education and languages that together just fit the line stand side by side, each entry on one line', async ({
  page,
  context,
}) => {
  /* tests/fixtures/english-cv-with-an-education-and-languages-just-fitting-the-line (see
     SITE_WITH_AN_ENGLISH_CV_DECLARING_AN_EDUCATION_AND_LANGUAGES_JUST_FITTING_THE_LINE) replaces the
     English CV page with the example site's plus two education entries, under the heading
     “Education”, and two languages, under the heading “Languages”: the longest education entry, the
     1.5em gap and the longest language, each on one line, take most of the width of the text. */
  const education = {
    heading: 'Education',
    entries: [
      'Engineering degree in Microtechnology — Neuchâtel School, 2004',
      'Clock restoration diploma — Morez, 2001',
    ],
  };
  const languages = { heading: 'Languages', entries: ['German — native', 'Italian — professional'] };
  const site = SITE_WITH_AN_ENGLISH_CV_DECLARING_AN_EDUCATION_AND_LANGUAGES_JUST_FITTING_THE_LINE;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const misplaced: string[] = [];
    for (const { name, media, width } of WIDE_SCREEN_AND_PRINTED_LAYOUTS) {
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ media });
      const response = await page.goto(`${site.origin}/en/cv/`);
      expect(response?.status(), name).toBe(200);
      const main = page.getByRole('main');
      const educationPart = await entriesPartBoxes(main, education, name);
      const languagesPart = await entriesPartBoxes(main, languages, name);
      /* The fixture's premise: the longest education entry, the 1.5em gap and the longest language,
         each entry as wide as it would be on one line — its '>' marker and the gap after it, as
         laid out, then its text set on one line in its own font — take between 90% and all of the
         width of the text (main's box, less its padding and border). */
      const { oneLineWidths, textWidth } = await main.evaluate((element) => {
        const context2d = document.createElement('canvas').getContext('2d')!;
        const style = getComputedStyle(element);
        return {
          oneLineWidths: Array.from(element.querySelectorAll('li'), (item) => {
            context2d.font = getComputedStyle(item).font;
            const text = (item.textContent ?? '').replace(/\s+/g, ' ').trim();
            const range = document.createRange();
            range.selectNodeContents(item);
            const markerAndGap = range.getClientRects()[0].left - item.getBoundingClientRect().left;
            return { text, width: markerAndGap + context2d.measureText(text).width };
          }),
          textWidth:
            element.getBoundingClientRect().width -
            parseFloat(style.borderLeftWidth) -
            parseFloat(style.paddingLeft) -
            parseFloat(style.paddingRight) -
            parseFloat(style.borderRightWidth),
        };
      });
      const widest = (entries: string[]) =>
        Math.max(...oneLineWidths.filter(({ text }) => entries.includes(text)).map(({ width }) => width));
      const share = (widest(education.entries) + 1.5 * (await mainEm(main)) + widest(languages.entries)) / textWidth;
      expect(
        share,
        `${name}: the share of the text's width the longest entries and the gap take`,
      ).toBeGreaterThanOrEqual(0.9);
      expect(share, `${name}: the share of the text's width the longest entries and the gap take`).toBeLessThan(1);
      if (languagesPart.column.left < educationPart.column.right - 1) {
        misplaced.push(`${name}: the languages column is not to the right of the education column`);
      }
      /* One line: an entry's box less than one and a half times as tall as the shortest language's,
         which fits on one line in either layout, in the same font. */
      const oneLine = languagesPart.entries.reduce((shortest, entry) =>
        entry.text.length < shortest.text.length ? entry : shortest,
      );
      for (const [part, entries] of [
        ['language', languagesPart.entries],
        ['education entry', educationPart.entries],
      ] as const) {
        for (const entry of entries) {
          if (entry.bottom - entry.top >= 1.5 * (oneLine.bottom - oneLine.top)) {
            misplaced.push(`${name}: the ${part} "${entry.text}" is not on one line`);
          }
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
test('on a wide screen and printed, a language too long to fit beside the education wraps between its words, never within one, to the right of the education and within the text, and the page does not overflow horizontally', async ({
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
      const oneLine = languagesPart.entries.reduce((shortest, entry) =>
        entry.text.length < shortest.text.length ? entry : shortest,
      );
      const long = languagesPart.entries.find((entry) => entry.text === longLanguage);
      expect(long, `${name}: the language "${longLanguage}"`).toBeDefined();
      if (long!.bottom - long!.top < 1.5 * (oneLine.bottom - oneLine.top)) {
        misplaced.push(`${name}: the language "${longLanguage}" is on one line`);
      }
      /* It wraps between its words only: its column is never narrower than its longest word. */
      for (const word of await wordsBrokenAcrossLines(main.getByRole('listitem').filter({ hasText: longLanguage }))) {
        misplaced.push(`${name}: the word "${word}" of the language "${longLanguage}" is broken across two lines`);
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
   outside the experiences, whose client headings are level 3 too) and the text of its first item:
   in the text the group shows (the smallest part of the CV holding more than its title), what
   follows the title and the dash after it, up to the end of its line or the middle dot that
   separates it from the next item. */
async function skillGroupsWithTheirFirstSkill(main: Locator): Promise<{ title: string; firstSkill: string }[]> {
  const groups: { title: string; firstSkill: string }[] = [];
  for (const heading of await main.getByRole('heading', { level: 3 }).all()) {
    if ((await heading.locator('xpath=ancestor::article').count()) > 0) continue;
    const afterTitle = await heading.evaluate((title: HTMLElement) => {
      const titleText = (title.textContent ?? '').trim();
      let group = title.parentElement;
      while (group && (group.textContent ?? '').trim() === titleText) group = group.parentElement;
      const groupText = group?.innerText ?? '';
      const titleShown = title.innerText;
      return groupText.slice(groupText.indexOf(titleShown) + titleShown.length);
    });
    const title = shownText(await heading.textContent());
    const firstSkill = afterTitle
      .replace(/^[\s—]+/, '')
      .split(/[·\n]/)[0]
      .trim();
    expect(firstSkill, `the first skill of "${title}"`).not.toBe('');
    groups.push({ title, firstSkill });
  }
  return groups;
}

/* A skill group as the boxes of its texts, in CSS pixels from the viewport's top left corner: its
   title's, its first item's (the box of its first line), and the group's whole, from the start of
   its title to the end of its last item. */
interface SkillGroupBoxes {
  title: ShownBox;
  firstItem: ShownBox;
  whole: ShownBox;
}

/* The boxes of the skill group whose title and items are given: in the smallest part of the CV
   holding its title, a level-3 heading, and every one of its items, the boxes of the texts
   themselves, whatever elements hold them. */
async function skillGroupBoxes(
  main: Locator,
  { title, items }: { title: string; items: string[] },
  layout: string,
): Promise<SkillGroupBoxes> {
  /* From the page: a locator given to `has` is matched within each candidate part. */
  const heading = main.page().getByRole('heading', { level: 3, name: title, exact: true });
  const part = items
    .reduce((parts, item) => parts.filter({ hasText: item }), main.locator('*'))
    .filter({
      has: heading,
    });
  await expect(part.last(), `${layout}: the skill group "${title}"`).toBeVisible();
  const boxes = await part.last().evaluate(
    (element, { title, firstItem, lastItem }) => {
      const texts: Text[] = [];
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) texts.push(walker.currentNode as Text);
      /* The range of the first text node, from the given one on, that holds the given text. */
      const rangeOf = (text: string, from: number) => {
        const index = texts.findIndex((node, position) => position >= from && node.data.includes(text));
        if (index < 0) return null;
        const range = document.createRange();
        const start = texts[index].data.indexOf(text);
        range.setStart(texts[index], start);
        range.setEnd(texts[index], start + text.length);
        return { index, range };
      };
      const box = (rect: DOMRect, text: string) => ({
        text,
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
      });
      const titleRange = rangeOf(title, 0);
      if (!titleRange) return null;
      const firstRange = rangeOf(firstItem, titleRange.index);
      const lastRange = rangeOf(lastItem, titleRange.index);
      if (!firstRange || !lastRange) return null;
      const whole = document.createRange();
      whole.setStart(titleRange.range.startContainer, titleRange.range.startOffset);
      whole.setEnd(lastRange.range.endContainer, lastRange.range.endOffset);
      return {
        title: box(titleRange.range.getBoundingClientRect(), title),
        firstItem: box(firstRange.range.getClientRects()[0], firstItem),
        whole: box(whole.getBoundingClientRect(), title),
      };
    },
    { title, firstItem: items[0], lastItem: items[items.length - 1] },
  );
  expect(boxes, `${layout}: the texts of the skill group "${title}"`).not.toBeNull();
  return boxes!;
}

/* What is wrong, in the given layout, if each skill group must show its items from its title's line
   on, the groups one under the other: a group's first item not at its title's line (its top more
   than half the title's height away from the title's) or not to the right of the title, a group not
   below the whole group before it, or not at its left edge. */
function skillGroupsNotOneLineEach(layout: string, groups: SkillGroupBoxes[]): string[] {
  const misplaced: string[] = [];
  groups.forEach(({ title, firstItem, whole }, index) => {
    if (Math.abs(firstItem.top - title.top) > (title.bottom - title.top) / 2) {
      misplaced.push(`${layout}: "${firstItem.text}" does not start on the line of "${title.text}"`);
    }
    if (firstItem.left < title.right - 1) {
      misplaced.push(`${layout}: "${firstItem.text}" is not to the right of "${title.text}"`);
    }
    if (index === 0) return;
    const previous = groups[index - 1];
    if (whole.top < previous.whole.bottom - 1) {
      misplaced.push(`${layout}: the group "${title.text}" is not below the group "${previous.title.text}"`);
    }
    if (Math.abs(title.left - previous.title.left) > 1) {
      misplaced.push(
        `${layout}: the group "${title.text}" does not start at the left edge of the group "${previous.title.text}"`,
      );
    }
  });
  return misplaced;
}

/* The lines of a printed page: its pieces of text grouped by line, those whose vertical middle is
   within half a piece's height of each other, top to bottom, each line's pieces left to right. */
function printedLines(pieces: PrintedTextPiece[]): PrintedTextPiece[][] {
  const middle = (piece: PrintedTextPiece) => (piece.top + piece.bottom) / 2;
  const lines: PrintedTextPiece[][] = [];
  for (const piece of [...pieces].sort((a, b) => a.top - b.top)) {
    const line = lines.find(
      (candidate) => Math.abs(middle(candidate[0]) - middle(piece)) < (piece.bottom - piece.top) / 2,
    );
    if (line) line.push(piece);
    else lines.push([piece]);
  }
  return lines.map((line) => line.sort((a, b) => a.left - b.left));
}

/* A text in a form a printed line and the text it comes from can be compared in, punctuation
   included: ligatures undone, in lower case, since the styles may write some texts in capitals,
   letters, digits, colons, commas, em dashes (U+2014) and middle dots (U+00B7) only, without the
   spaces, which the page and pdf.js place differently, nor the bullets and markers the styles may
   add. */
function withPunctuation(text: string): string {
  return text
    .normalize('NFKC')
    .toLocaleLowerCase('fr')
    .replace(/[^\p{L}\p{N}:,—·]+/gu, '');
}

/* The text of a printed line, its pieces left to right, in the form withPunctuation gives. */
function lineText(pieces: PrintedTextPiece[]): string {
  return withPunctuation(pieces.map(({ text }) => text).join(''));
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

/* A part of the CV made of short entries, the education or the languages: its heading's box, the
   column it takes, the smallest box holding its heading and its list, the box of each entry, in
   order, and where the text of its longest entry ends — an entry's box spans its column, its text
   only as far as it reaches. */
interface EntriesPartBoxes {
  heading: ShownBox;
  column: ShownBox;
  entries: ShownBox[];
  entriesTextRight: number;
}

/* The text of the level-2 heading found by its text: how many lines it takes — a word broken across
   two lines makes two — where its first line starts and its last line ends, top and bottom, in CSS
   pixels from the page's top, and where its text ends on the right, in CSS pixels from the page's
   left. */
async function headingTextLines(
  main: Locator,
  heading: string,
): Promise<{ lines: number; top: number; bottom: number; right: number }> {
  return main.getByRole('heading', { level: 2, name: heading, exact: true }).evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const lineTops = new Set(
      Array.from(range.getClientRects())
        .filter(({ width, height }) => width > 0 && height > 0)
        .map(({ top }) => Math.round(top)),
    );
    const { top, bottom, right } = range.getBoundingClientRect();
    return { lines: lineTops.size, top, bottom, right };
  });
}

/* The words of the element's text (runs of characters between white space) that do not sit on one
   line: a word broken across two lines draws on both. */
async function wordsBrokenAcrossLines(element: Locator): Promise<string[]> {
  return element.evaluate((root) => {
    const broken: string[] = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      const text = node.textContent ?? '';
      for (const match of text.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const lineTops = new Set(
          Array.from(range.getClientRects())
            .filter(({ width, height }) => width > 0 && height > 0)
            .map(({ top }) => Math.round(top)),
        );
        if (lineTops.size > 1) {
          broken.push(match[0]);
        }
      }
    }
    return broken;
  });
}

/* The em of the CV's text: main's font size, in CSS pixels. */
async function mainEm(main: Locator): Promise<number> {
  return main.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
}

/* The right edge of the text of the CV: that of main's box, less its padding and border (the A4
   sheet's margins on a wide screen). */
async function textRightEdge(main: Locator): Promise<number> {
  return main.evaluate((element) => {
    const style = getComputedStyle(element);
    return element.getBoundingClientRect().right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
  });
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
  const entriesTextRight = await list.evaluate((element) =>
    Math.max(
      ...Array.from(element.querySelectorAll('li'), (item) => {
        const range = document.createRange();
        range.selectNodeContents(item);
        return range.getBoundingClientRect().right;
      }),
    ),
  );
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
    entriesTextRight,
  };
}

/* What is wrong, in the given layout, if the languages must stand in a column to the right of the
   education, side by side with it, the education as wide as its longest entry and the languages
   taking the rest of the line: the languages column starting at or after the education column's
   right edge; the room between the end of the education's longest entry and the languages column
   about 1.5em of main's font size (em), between 1.2em and 2em; the languages heading reaching the
   right edge of the text (textRight); the two headings' bottom edges (where their text sits) level;
   and every entry, of the languages and of the education, on one line — its box less than one and a
   half times as tall as the shortest language's, which fits on one line in any of these layouts, in
   the same font. Each language thus fits its column, and each education entry, which the fixture
   makes too long for two thirds of the width, fits in its own. */
function languagesNotBesideEducation(
  layout: string,
  education: EntriesPartBoxes,
  languages: EntriesPartBoxes,
  textRight: number,
  em: number,
): string[] {
  const misplaced: string[] = [];
  if (languages.column.left < education.column.right - 1) {
    misplaced.push(`${layout}: the languages column is not to the right of the education column`);
  }
  const roomAfterEducation = languages.column.left - education.entriesTextRight;
  if (roomAfterEducation < 1.2 * em || roomAfterEducation > 2 * em) {
    misplaced.push(
      `${layout}: ${Math.round(roomAfterEducation)} px between the education's longest entry and the languages column, not about 1.5em (${Math.round(1.5 * em)} px)`,
    );
  }
  if (Math.abs(languages.heading.right - textRight) > 1) {
    misplaced.push(`${layout}: the languages heading does not reach the right edge of the text`);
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

/* The education entries of a French CV, each as the text it shows: the items of the list right
   after its level-2 heading “Formation”, wherever the CV places that part among the others. */
async function educationEntries(main: Locator): Promise<string[]> {
  const entries: string[] = [];
  const educationHeading = main.getByRole('heading', { level: 2, name: 'Formation', exact: true });
  for (const entry of await educationHeading.locator('xpath=following-sibling::*[1][self::ul]/li').all()) {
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
