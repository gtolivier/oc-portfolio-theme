import { test, expect } from '@playwright/test';
import {
  SITE_WITH_A_CONDENSED_CV,
  buildSite,
  removeDirectory,
  runBuildTestsInOneProjectOnly,
  serveSite,
} from './helpers/built-site';
import { A4_PORTRAIT, readPrintedPdf } from './helpers/printed-pdf';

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
});
