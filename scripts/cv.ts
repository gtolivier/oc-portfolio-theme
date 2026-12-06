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

const [siteArgument, ...hugoOptions] = process.argv.slice(2);
if (!siteArgument) {
  console.error('Usage: npm run cv -- <site> [hugo options]');
  process.exit(1);
}
const site = path.resolve(siteArgument);
const origin = 'http://cv.invalid';
const outputDirectory = path.join(site, 'cv');
const MAX_COMPLETE_CV_PAGES = 2;
const MAX_CONDENSED_CV_PAGES = 1;
const cvs: { page: string; file: string; maxPages: number }[] = [
  { page: '/fr/cv/', file: 'cv-fr.pdf', maxPages: MAX_COMPLETE_CV_PAGES },
  { page: '/en/cv/', file: 'cv-en.pdf', maxPages: MAX_COMPLETE_CV_PAGES },
  { page: '/fr/cv/condensed.html', file: 'cv-fr-condensed.pdf', maxPages: MAX_CONDENSED_CV_PAGES },
  { page: '/en/cv/condensed.html', file: 'cv-en-condensed.pdf', maxPages: MAX_CONDENSED_CV_PAGES },
];
const buildDirectory = mkdtempSync(path.join(tmpdir(), 'cv-'));

try {
  buildSite();
  const browser = await chromium.launch();
  try {
    mkdirSync(outputDirectory, { recursive: true });
    for (const { page, file, maxPages } of cvs) {
      if (!builtFileAt(page)) {
        // A language the site builds has its condensed CV too: its absence is an error.
        if (buildsLanguageOf(page)) {
          console.error(`${file} cannot be printed: the page ${page} is not built`);
          process.exitCode = 1;
        }
        continue;
      }
      const pdf = await printCv(browser, page);
      writeFileSync(path.join(outputDirectory, file), pdf);
      const pageCount = countPdfPages(pdf);
      if (pageCount > maxPages) {
        console.error(`${file} is printed on ${pageCount} pages, more than the ${maxPages} allowed`);
        process.exitCode = 1;
      }
    }
  } finally {
    await browser.close();
  }
} finally {
  rmSync(buildDirectory, { recursive: true, force: true });
}

// Builds the site into the build directory, for the origin the browser
// requests it from; exits with Hugo's errors if the build fails. The build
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
  if (build.status !== 0) {
    console.error(build.stderr || build.error);
    process.exit(1);
  }
}

// Prints a CV page of the built site; exits if the page does not load.
async function printCv(browser: Browser, cvPage: string): Promise<Buffer> {
  const context = await browser.newContext();
  await context.route(`${origin}/**`, async (route) => {
    const file = builtFileAt(new URL(route.request().url()).pathname);
    if (file) await route.fulfill({ path: file });
    else await route.fulfill({ status: 404, body: 'Not found' });
  });
  const page = await context.newPage();
  const response = await page.goto(`${origin}${cvPage}`);
  if (response?.status() !== 200) {
    console.error(`The CV page ${cvPage} answered ${response?.status()}`);
    process.exit(1);
  }
  const pdf = await page.pdf({ preferCSSPageSize: true });
  await context.close();
  return pdf;
}

// The number of pages of a PDF, read from its page objects (`/Type /Page`, not the
// `/Type /Pages` tree nodes) rather than through a PDF library: the script adds no dependency.
function countPdfPages(pdf: Buffer): number {
  return pdf.toString('latin1').match(/\/Type\s*\/Page(?![a-zA-Z])/g)?.length ?? 0;
}

// Whether the site builds the language of a CV page (/<language>/cv/…): it does when that
// language's complete CV page is built.
function buildsLanguageOf(cvPage: string): boolean {
  const language = cvPage.split('/')[1];
  return builtFileAt(`/${language}/cv/`) !== undefined;
}

// The file of the built site that a request for <pathname> gets, as a web
// server would serve it: a folder's index.html, nothing outside the build.
function builtFileAt(pathname: string): string | undefined {
  let file = path.join(buildDirectory, decodeURIComponent(pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!file.startsWith(buildDirectory + path.sep) || !existsSync(file)) return undefined;
  return file;
}
