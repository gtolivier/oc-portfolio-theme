// Makes the CV's PDFs: `npm run cv -- <site> [hugo options]` builds the Hugo
// site at <site>, passing it the Hugo options that follow, and prints its CV
// pages — French and English, complete and condensed, for the languages the
// site builds — into the site's cv/ folder. The built site is served to the
// browser through route interception: no local port is used.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium, type Browser, type Page } from '@playwright/test';
// The legacy build of pdf.js is the one meant for Node.
import { getDocument, type PDFPageProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';

const [siteArgument, ...hugoOptions] = process.argv.slice(2);
if (!siteArgument) {
  console.error('Usage: npm run cv -- <site> [hugo options]');
  process.exit(1);
}
const site = path.resolve(siteArgument);
const origin = 'http://cv.invalid';
const outputDirectory = path.join(site, 'cv');
const MAX_COMPLETE_CV_PAGES = 3;
const MAX_CONDENSED_CV_PAGES = 1;
// The share of its text area a complete CV's last page must be filled to, when
// the CV prints on several pages.
const MIN_LAST_PAGE_FILL = 0.75;
// The width of the A4 page a CV prints on (@page in assets/css/cv.css), 210 mm, in CSS pixels (96
// per inch).
const PRINTED_PAGE_WIDTH_IN_PX = (210 / 25.4) * 96;
// A PDF measures in points, 72 per inch, where CSS lays out 96 pixels.
const POINTS_PER_CSS_PIXEL = 72 / 96;
const cvs: { page: string; file: string; condensed: boolean }[] = [
  { page: '/fr/cv/', file: 'cv-fr.pdf', condensed: false },
  { page: '/en/cv/', file: 'cv-en.pdf', condensed: false },
  { page: '/fr/cv/condensed.html', file: 'cv-fr-condensed.pdf', condensed: true },
  { page: '/en/cv/condensed.html', file: 'cv-en-condensed.pdf', condensed: true },
];
const buildDirectory = mkdtempSync(path.join(tmpdir(), 'cv-'));

// A failure that stops the command, thrown rather than exiting at once so that
// the browser and the build directory are still cleaned up.
class CvCommandFailure extends Error {}

try {
  await makeCvs();
} catch (error) {
  if (!(error instanceof CvCommandFailure)) throw error;
  console.error(error.message);
  process.exitCode = 1;
} finally {
  rmSync(buildDirectory, { recursive: true, force: true });
}

// Builds the site and prints its CVs, reporting each CV that cannot be
// printed or does not print as it should.
async function makeCvs(): Promise<void> {
  buildSite();
  const browser = await chromium.launch();
  try {
    mkdirSync(outputDirectory, { recursive: true });
    // The PDFs of an earlier run that this one does not print no longer reflect the site.
    for (const { file } of cvs) rmSync(path.join(outputDirectory, file), { force: true });
    // A site that builds no CV page at all has nothing to print: say which pages were looked for.
    const completeCvs = cvs.filter(({ condensed }) => !condensed);
    if (!completeCvs.some(({ page }) => builtFileAt(page))) {
      for (const { page, file } of completeCvs) reportUnbuiltCv(file, page);
      return;
    }
    for (const { page, file, condensed } of cvs) {
      if (!builtFileAt(page)) {
        // A language the site builds has its CVs too: their absence is an error.
        if (buildsLanguageOf(page)) reportUnbuiltCv(file, page);
        continue;
      }
      const { pdf, pageMargins, wrappedGroupTitles } = await printCv(browser, page);
      writeFileSync(path.join(outputDirectory, file), pdf);
      reportPrintProblems(file, condensed, { ...(await measurePdf(pdf, pageMargins)), wrappedGroupTitles });
    }
  } finally {
    await browser.close();
  }
}

// Fails the command, naming the CV file, for each way its PDF does not print as it should: a
// skill group on more than one line, more pages than allowed, or a complete CV's last page
// filled too little.
function reportPrintProblems(
  file: string,
  condensed: boolean,
  { pageCount, lastPageFill, wrappedGroupTitles }: PdfMeasures & { wrappedGroupTitles: string[] },
): void {
  for (const title of wrappedGroupTitles) {
    console.error(`${file}: the skill group "${title}" does not fit on one printed line`);
    process.exitCode = 1;
  }
  const maxPages = condensed ? MAX_CONDENSED_CV_PAGES : MAX_COMPLETE_CV_PAGES;
  if (pageCount > maxPages) {
    console.error(`${file} is printed on ${pageCount} pages, more than the ${maxPages} allowed`);
    process.exitCode = 1;
  } else if (!condensed && pageCount > 1 && lastPageFill < MIN_LAST_PAGE_FILL) {
    console.error(
      `${file}: the last of its ${pageCount} pages is filled to ${Math.round(lastPageFill * 100)} % of its text area, under the ${MIN_LAST_PAGE_FILL * 100} % required`,
    );
    process.exitCode = 1;
  }
}

// Fails the command, naming the CV file that cannot be printed for want of its page.
function reportUnbuiltCv(file: string, cvPage: string): void {
  console.error(`${file} cannot be printed: the page ${cvPage} is not built`);
  process.exitCode = 1;
}

// Builds the site into the build directory, for the origin the browser
// requests it from; fails with Hugo's errors if the build fails. The build
// runs in Hugo's development environment, not the production one of a plain
// build, so that a site keeping its CV off its production build still has the
// CV pages to print; a --environment option of the site overrides it.
function buildSite(): void {
  const build = spawnSync(
    'hugo',
    [
      '--source',
      site,
      '--destination',
      buildDirectory,
      '--baseURL',
      `${origin}/`,
      '--environment',
      'development',
      ...hugoOptions,
    ],
    { encoding: 'utf8' },
  );
  if (build.status !== 0) throw new CvCommandFailure(build.stderr || String(build.error));
}

// Prints a CV page of the built site, reads the margins it prints with, and finds its skill groups
// that do not fit on one printed line; fails if the page does not load.
async function printCv(
  browser: Browser,
  cvPage: string,
): Promise<{ pdf: Buffer; pageMargins: PageMargins; wrappedGroupTitles: string[] }> {
  const context = await browser.newContext();
  await context.route(`${origin}/**`, async (route) => {
    const file = builtFileAt(new URL(route.request().url()).pathname);
    if (file) await route.fulfill({ path: file });
    else await route.fulfill({ status: 404, body: 'Not found' });
  });
  const page = await context.newPage();
  const response = await page.goto(`${origin}${cvPage}`);
  if (response?.status() !== 200) {
    throw new CvCommandFailure(`The CV page ${cvPage} answered ${response?.status()}`);
  }
  // page.pdf does not wait for the web fonts: one still loading would print in a fallback face,
  // with other line breaks and page count.
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const pdf = await page.pdf({ preferCSSPageSize: true });
  const pageMargins = await readPageMargins(page);
  const wrappedGroupTitles = await findWrappedGroupTitles(page, pageMargins);
  await context.close();
  return { pdf, pageMargins, wrappedGroupTitles };
}

// The margins of a printed page, in CSS pixels.
type PageMargins = { top: number; right: number; bottom: number; left: number };

// The margins a CV page prints with, read from the @page rule of its stylesheet, their one source.
async function readPageMargins(page: Page): Promise<PageMargins> {
  return page.evaluate(() => {
    const pageRule = [...document.styleSheets]
      .flatMap((sheet) => [...sheet.cssRules])
      .find((rule): rule is CSSPageRule => rule instanceof CSSPageRule && rule.selectorText === '');
    if (!pageRule) throw new Error('The CV page has no @page rule to read its printed margins from');
    const inPixels = (length: string): number => CSSNumericValue.parse(length).to('px').value;
    const { marginTop, marginRight, marginBottom, marginLeft } = pageRule.style;
    return {
      top: inPixels(marginTop),
      right: inPixels(marginRight),
      bottom: inPixels(marginBottom),
      left: inPixels(marginLeft),
    };
  });
}

// The titles of the skill groups of a CV page that take more than one line once printed. The page
// is laid out as it prints — in print media, as wide as a printed page's text area — and a group
// wraps when one of the boxes its text is laid out in lies below the line of its topmost box.
async function findWrappedGroupTitles(page: Page, pageMargins: PageMargins): Promise<string[]> {
  await page.emulateMedia({ media: 'print' });
  // Rounded down to the whole width a viewport takes: a group that only just fits is judged on a
  // line a fraction of a pixel narrower.
  const textWidth = Math.floor(PRINTED_PAGE_WIDTH_IN_PX - pageMargins.left - pageMargins.right);
  await page.setViewportSize({ width: textWidth, height: page.viewportSize()!.height });
  return page.evaluate(() =>
    [...document.querySelectorAll('.skills')]
      .filter((group) => {
        const range = document.createRange();
        range.selectNodeContents(group);
        const boxes = [...range.getClientRects()].filter(({ width }) => width > 0);
        const topmost = boxes.reduce((top, box) => (box.top < top.top ? box : top), boxes[0]);
        // The boxes of a line, in fonts of different sizes, do not share a top, but each one's
        // middle lies above the bottom of the line's topmost box.
        return boxes.some((box) => box.top + box.height / 2 > topmost.bottom);
      })
      .map((group) => group.querySelector('h3')?.textContent?.trim() ?? ''),
  );
}

// The page count of a PDF, and how far its last page is filled (see measureFill).
type PdfMeasures = { pageCount: number; lastPageFill: number };

async function measurePdf(pdf: Buffer, pageMargins: PageMargins): Promise<PdfMeasures> {
  // pdf.js may take over the buffer it reads: it gets a copy.
  const loading = getDocument({ data: new Uint8Array(pdf) });
  try {
    const document = await loading.promise;
    const lastPage = await document.getPage(document.numPages);
    return { pageCount: document.numPages, lastPageFill: await measureFill(lastPage, pageMargins) };
  } finally {
    await loading.destroy();
  }
}

// How far down its text area (the page inside its top and bottom margins) the
// text of a PDF page reaches, from 0 to 1.
async function measureFill(page: PDFPageProxy, pageMargins: PageMargins): Promise<number> {
  const topMargin = pageMargins.top * POINTS_PER_CSS_PIXEL;
  const bottomMargin = pageMargins.bottom * POINTS_PER_CSS_PIXEL;
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  let textBottom = topMargin;
  for (const item of content.items) {
    if (!('str' in item) || item.str.trim() === '') continue;
    const style = content.styles[item.fontName];
    const [, , , , x, y] = item.transform as number[];
    const [, bottom] = viewport.convertToViewportPoint(x, y + (style?.descent || 0) * item.height) as [number, number];
    textBottom = Math.max(textBottom, bottom);
  }
  const textAreaHeight = viewport.height - topMargin - bottomMargin;
  return (textBottom - topMargin) / textAreaHeight;
}

// Whether the site builds the language of a CV page (/<language>/cv/…): it does when that
// language's home page is built.
function buildsLanguageOf(cvPage: string): boolean {
  const language = cvPage.split('/')[1];
  return builtFileAt(`/${language}/`) !== undefined;
}

// The file of the built site that a request for <pathname> gets, as a web
// server would serve it: a folder's index.html, nothing outside the build.
function builtFileAt(pathname: string): string | undefined {
  let file = path.join(buildDirectory, decodeURIComponent(pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!file.startsWith(buildDirectory + path.sep) || !existsSync(file)) return undefined;
  return file;
}
