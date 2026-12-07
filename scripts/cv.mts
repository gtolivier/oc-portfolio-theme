// Makes the CV's PDFs: `npm run cv -- <site> [hugo options]` builds the Hugo
// site at <site>, passing it the Hugo options that follow, and prints its CV
// pages — French and English, complete and condensed, for the languages the
// site builds — into the site's cv/ folder. The built site is served to the
// browser through route interception: no local port is used.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium, type Browser } from '@playwright/test';
// The legacy build of pdf.js is the one meant for Node.
import { getDocument, type PDFDocumentProxy, type PDFPageProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';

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
// The vertical margin of a printed page (@page in assets/css/cv.css: 18 mm), in points.
const PAGE_MARGIN_IN_POINTS = (18 / 25.4) * 72;
// Two pieces of text whose baselines are closer than this, in points, lie on the same printed line.
const SAME_LINE_TOLERANCE_IN_POINTS = 1;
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
      const { pdf, skillGroups } = await printCv(browser, page);
      writeFileSync(path.join(outputDirectory, file), pdf);
      reportPrintProblems(file, condensed, await measurePdf(pdf, skillGroups));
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
  { pageCount, lastPageFill, wrappedGroupTitles }: PdfMeasures,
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

// A skill group of a CV page: its title, and the last word of its last item, which tells where
// the group ends once printed.
type SkillGroup = { title: string; lastWord: string };

// Prints a CV page of the built site, and reads its skill groups; fails if the page does not load.
async function printCv(browser: Browser, cvPage: string): Promise<{ pdf: Buffer; skillGroups: SkillGroup[] }> {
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
  const skillGroups = await page.evaluate(() =>
    [...document.querySelectorAll('.skills')].map((group) => ({
      title: group.querySelector('h3')?.textContent?.trim() ?? '',
      lastWord:
        (group.querySelector('li:last-child')?.textContent ?? '').replace(/,$/, '').trim().split(/\s+/).pop() ?? '',
    })),
  );
  await context.close();
  return { pdf, skillGroups };
}

// The page count of a PDF, how far its last page is filled (see measureFill), and the titles of the
// skill groups whose last word is not on the line of their title.
type PdfMeasures = { pageCount: number; lastPageFill: number; wrappedGroupTitles: string[] };

async function measurePdf(pdf: Buffer, skillGroups: SkillGroup[]): Promise<PdfMeasures> {
  // pdf.js may take over the buffer it reads: it gets a copy.
  const loading = getDocument({ data: new Uint8Array(pdf) });
  try {
    const document = await loading.promise;
    const lastPage = await document.getPage(document.numPages);
    return {
      pageCount: document.numPages,
      lastPageFill: await measureFill(lastPage),
      wrappedGroupTitles: findWrappedGroupTitles(await readPrintedTexts(document), skillGroups),
    };
  } finally {
    await loading.destroy();
  }
}

// A piece of text of a printed PDF, as pdf.js reports it (often a line or part of a line): the
// page it lies on, and the height of its baseline on that page.
type PrintedText = { text: string; page: number; baseline: number };

// The pieces of text of a PDF, page after page, in reading order.
async function readPrintedTexts(document: PDFDocumentProxy): Promise<PrintedText[]> {
  const texts: PrintedText[] = [];
  for (let number = 1; number <= document.numPages; number++) {
    const content = await (await document.getPage(number)).getTextContent();
    for (const item of content.items) {
      if ('str' in item) texts.push({ text: item.str, page: number, baseline: (item.transform as number[])[5] });
    }
  }
  return texts;
}

// The titles of the skill groups whose last word is not printed on the line of their title. A
// group's title is a piece of text of its own, printed after the previous group's: it is looked
// for from there, whole, so that an earlier text that starts with the same letters (a highlight,
// a client's name) is not taken for it.
function findWrappedGroupTitles(texts: PrintedText[], skillGroups: SkillGroup[]): string[] {
  const wrappedGroupTitles: string[] = [];
  let searchStart = 0;
  for (const { title, lastWord } of skillGroups) {
    const titleIndex = texts.findIndex(
      (piece, index) => index >= searchStart && sameText(piece.text.trim().replace(/\s*:$/, ''), title),
    );
    if (titleIndex === -1) continue;
    searchStart = titleIndex + 1;
    const titleText = texts[titleIndex];
    const isOnTitleLine = texts.some(
      ({ text, page, baseline }) =>
        endsWithWord(text, lastWord) &&
        page === titleText.page &&
        Math.abs(baseline - titleText.baseline) < SAME_LINE_TOLERANCE_IN_POINTS,
    );
    if (!isOnTitleLine) wrappedGroupTitles.push(title);
  }
  return wrappedGroupTitles;
}

// Whether a text holds a word as a word of its own, not inside a longer one ("Go" in "Django").
function endsWithWord(text: string, word: string): boolean {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'iu').test(text);
}

// Whether two texts are the same but for their case: the CV prints some titles in capitals.
function sameText(first: string, second: string): boolean {
  return first.toLocaleLowerCase() === second.toLocaleLowerCase();
}

// How far down its text area (the page inside its top and bottom margins) the
// text of a PDF page reaches, from 0 to 1.
async function measureFill(page: PDFPageProxy): Promise<number> {
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  let textBottom = PAGE_MARGIN_IN_POINTS;
  for (const item of content.items) {
    if (!('str' in item) || item.str.trim() === '') continue;
    const style = content.styles[item.fontName];
    const [, , , , x, y] = item.transform as number[];
    const [, bottom] = viewport.convertToViewportPoint(x, y + (style?.descent || 0) * item.height) as [number, number];
    textBottom = Math.max(textBottom, bottom);
  }
  const textAreaHeight = viewport.height - 2 * PAGE_MARGIN_IN_POINTS;
  return (textBottom - PAGE_MARGIN_IN_POINTS) / textAreaHeight;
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
