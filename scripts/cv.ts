// Makes the CV's PDFs: `npm run cv -- <site> [hugo options]` builds the Hugo
// site at <site>, passing it the Hugo options that follow, and prints its CV
// page into the site's cv/ folder. The built site is served to the browser
// through route interception: no local port is used.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from '@playwright/test';

const [siteArgument, ...hugoOptions] = process.argv.slice(2);
if (!siteArgument) {
  console.error('Usage: npm run cv -- <site> [hugo options]');
  process.exit(1);
}
const site = path.resolve(siteArgument);
const origin = 'http://cv.invalid';
const buildDirectory = mkdtempSync(path.join(tmpdir(), 'cv-'));

try {
  const build = spawnSync(
    'hugo',
    ['--source', site, '--destination', buildDirectory, '--baseURL', `${origin}/`, ...hugoOptions],
    { encoding: 'utf8' },
  );
  if (build.status !== 0) {
    console.error(build.stderr || build.error);
    process.exit(1);
  }

  const browser = await chromium.launch();
  try {
    const context = await browser.newContext();
    await context.route(`${origin}/**`, async (route) => {
      const address = decodeURIComponent(new URL(route.request().url()).pathname);
      let file = path.join(buildDirectory, address);
      if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
      if (!file.startsWith(buildDirectory + path.sep) || !existsSync(file)) {
        await route.fulfill({ status: 404, body: 'Not found' });
        return;
      }
      await route.fulfill({ path: file });
    });
    const page = await context.newPage();
    const response = await page.goto(`${origin}/fr/cv/`);
    if (response?.status() !== 200) {
      console.error(`The French CV page answered ${response?.status()}`);
      process.exit(1);
    }
    const pdf = await page.pdf({ preferCSSPageSize: true });
    const outputDirectory = path.join(site, 'cv');
    mkdirSync(outputDirectory, { recursive: true });
    writeFileSync(path.join(outputDirectory, 'cv-fr.pdf'), pdf);
  } finally {
    await browser.close();
  }
} finally {
  rmSync(buildDirectory, { recursive: true, force: true });
}
