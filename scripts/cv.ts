// Makes the CV's PDFs: `npm run cv -- <site> [hugo options]` builds the Hugo
// site at <site>, passing it the Hugo options that follow, and prints its CV
// page into the site's cv/ folder. The built site is served to the browser
// through route interception: no local port is used.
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
const frenchCvPage = '/fr/cv/';
const outputDirectory = path.join(site, 'cv');
const frenchCvFile = 'cv-fr.pdf';
const buildDirectory = mkdtempSync(path.join(tmpdir(), 'cv-'));

try {
  buildSite();
  const browser = await chromium.launch();
  try {
    const pdf = await printFrenchCv(browser);
    mkdirSync(outputDirectory, { recursive: true });
    writeFileSync(path.join(outputDirectory, frenchCvFile), pdf);
  } finally {
    await browser.close();
  }
} finally {
  rmSync(buildDirectory, { recursive: true, force: true });
}

// Builds the site into the build directory, for the origin the browser
// requests it from; exits with Hugo's errors if the build fails.
function buildSite(): void {
  const build = spawnSync(
    'hugo',
    ['--source', site, '--destination', buildDirectory, '--baseURL', `${origin}/`, ...hugoOptions],
    { encoding: 'utf8' },
  );
  if (build.status !== 0) {
    console.error(build.stderr || build.error);
    process.exit(1);
  }
}

// Prints the built site's French CV page; exits if the page does not load.
async function printFrenchCv(browser: Browser): Promise<Buffer> {
  const context = await browser.newContext();
  await context.route(`${origin}/**`, async (route) => {
    const file = builtFileAt(new URL(route.request().url()).pathname);
    if (file) await route.fulfill({ path: file });
    else await route.fulfill({ status: 404, body: 'Not found' });
  });
  const page = await context.newPage();
  const response = await page.goto(`${origin}${frenchCvPage}`);
  if (response?.status() !== 200) {
    console.error(`The French CV page answered ${response?.status()}`);
    process.exit(1);
  }
  return page.pdf({ preferCSSPageSize: true });
}

// The file of the built site that a request for <pathname> gets, as a web
// server would serve it: a folder's index.html, nothing outside the build.
function builtFileAt(pathname: string): string | undefined {
  let file = path.join(buildDirectory, decodeURIComponent(pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!file.startsWith(buildDirectory + path.sep) || !existsSync(file)) return undefined;
  return file;
}
