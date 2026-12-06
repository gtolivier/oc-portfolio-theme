import { test, expect, type Locator } from '@playwright/test';
import {
  SITE_WITH_A_CONDENSED_CV,
  SITE_WITH_A_LONG_CV,
  buildSite,
  removeDirectory,
  runBuildTestsInOneProjectOnly,
  serveSite,
} from './helpers/built-site';
import { A4_PORTRAIT, readPrintedPdf, type PrintedTextPiece } from './helpers/printed-pdf';

/* The CV printed the way its PDFs are made: by Chromium, through page.pdf, with preferCSSPageSize,
   so that the size the page asks for (CSS @page size) wins over Playwright's default paper format,
   Letter. Playwright's margins are left at their default. */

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
        const printedPages = await readPrintedPdf(await page.pdf({ preferCSSPageSize: true }));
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
      const printedPages = await readPrintedPdf(await page.pdf({ preferCSSPageSize: true }));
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
        const printedPages = await readPrintedPdf(await page.pdf({ preferCSSPageSize: true }));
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
});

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
      blocks.push(((await part.textContent()) ?? '').replace(/\s+/g, ' ').trim());
    }
  }
  return blocks;
}

/* A text in a form the page's text and the PDF's can be compared in: ligatures undone, in lower
   case, since the styles may write some texts in capitals, letters and digits only, without the
   spaces and line breaks, which the page and pdf.js place differently, nor the bullets and
   separators the styles add. */
function comparable(text: string): string {
  return text
    .normalize('NFKC')
    .toLocaleLowerCase('fr')
    .replace(/[^\p{L}\p{N}]+/gu, '');
}
