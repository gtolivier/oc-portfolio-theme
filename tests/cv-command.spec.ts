import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import { removeDirectory, runBuildTestsInOneProjectOnly } from './helpers/built-site';
import { comparable, readPrintedPdf, type PrintedPage } from './helpers/printed-pdf';

/* The command that makes the CV's PDFs: `npm run cv -- <site> [hugo options]` builds the Hugo site
   at <site>, passing it the Hugo options that follow, and prints its CV page into the site's cv/
   folder. These tests run it on the example site, whose cv/ folder git ignores, with the
   configuration that gives its CV a condensed version. */

const themeRoot = path.resolve(__dirname, '..');

/* Where the command writes the example site's PDFs. Each test removes it before and after running
   the command, so that it reads only what the command just wrote and leaves nothing behind. */
const exampleSiteCvDirectory = path.join(themeRoot, 'exampleSite', 'cv');

/* The command prints a complete and a condensed CV per language, and the example site's CV pages
   have no condensed version on their own: this --config value adds the configuration of
   tests/fixtures/condensed-cv (see SITE_WITH_A_CONDENSED_CV), which gives them one, to the example
   site's. The tests pass it on to the site's build, after the site, like any Hugo option; Hugo
   reads --config paths from the site's folder. */
const CONFIGURATION_WITH_A_CONDENSED_CV = 'hugo.toml,../tests/fixtures/condensed-cv/hugo.toml';

/* CONFIGURATION_WITH_A_CONDENSED_CV, plus the content-mount.toml of the given fixture of
   tests/fixtures, which mounts that fixture's content in front of the example site's. */
function configurationMountingTheContentOf(fixture: string): string {
  return `${CONFIGURATION_WITH_A_CONDENSED_CV},../tests/fixtures/${fixture}/content-mount.toml`;
}

/* The command builds the site and prints it: a few seconds, more on a busy machine. Past this
   delay, it is killed and the test fails. */
const MAX_COMMAND_DURATION_IN_MS = 90_000;

/* A test runs the command once, plus a plain build or the reading of its PDFs: it gets the
   command's delay and some room for the rest. */
const TEST_TIMEOUT_IN_MS = MAX_COMMAND_DURATION_IN_MS + 30_000;

/* A test that runs the command twice gets its delay twice, and the same room for the rest. */
const TWO_RUNS_TEST_TIMEOUT_IN_MS = TEST_TIMEOUT_IN_MS + MAX_COMMAND_DURATION_IN_MS;

/* Runs `npm run cv -- <commandArguments>` from the theme's root and returns its result, whatever
   its exit code. */
function runCvCommand(commandArguments: string[]) {
  return spawnSync('npm', ['run', 'cv', '--', ...commandArguments], {
    cwd: themeRoot,
    encoding: 'utf8',
    timeout: MAX_COMMAND_DURATION_IN_MS,
  });
}

/* Builds the example site with Hugo alone, passing it the given Hugo options, into a temporary
   directory, hands that directory to checkBuild, then removes it: for a test to check its
   fixture's premise on the site it runs the command on. directoryPrefix names the directory. */
function checkPlainBuild(
  directoryPrefix: string,
  hugoOptions: string[],
  checkBuild: (buildDirectory: string) => void,
): void {
  const buildDirectory = mkdtempSync(path.join(tmpdir(), directoryPrefix));
  try {
    execFileSync('hugo', ['--quiet', '--source', 'exampleSite', '--destination', buildDirectory, ...hugoOptions], {
      cwd: themeRoot,
      stdio: 'pipe',
    });
    checkBuild(buildDirectory);
  } finally {
    removeDirectory(buildDirectory);
  }
}

/* Where the command writes the example site's PDF of the given name. */
function writtenPdf(file: string): string {
  return path.join(exampleSiteCvDirectory, file);
}

/* The pages of the example site's PDF of the given name, as the command wrote it. */
async function readWrittenPdf(file: string): Promise<PrintedPage[]> {
  return readPrintedPdf(readFileSync(writtenPdf(file)));
}

/* The margin the CV's print styles give every printed page, above and below its text area (@page
   in assets/css/cv.css: 18 mm), in PostScript points, as the printed pages' geometry. */
const PRINTED_PAGE_MARGIN = (18 / 25.4) * 72;

/* How far down its text area — the page inside its top and bottom margins — the last text of a
   printed page reaches, as a fraction of that area's height: 0 at its top, 1 at its bottom. */
function textAreaFill(printedPage: PrintedPage): number {
  const textBottom = Math.max(...printedPage.pieces.map(({ bottom }) => bottom));
  const textAreaHeight = printedPage.height - 2 * PRINTED_PAGE_MARGIN;
  return (textBottom - PRINTED_PAGE_MARGIN) / textAreaHeight;
}

/* The text of every printed page, in one comparable form (see comparable). */
function comparableText(printedPages: PrintedPage[]): string {
  return comparable(printedPages.map(({ text }) => text).join('\n'));
}

/* Every test that writes into exampleSite/cv/ takes this lock, so that no two of them run at the
   same time, even in different files or workers, despite fullyParallel. */
test.describe('cv command', { lock: 'exampleSite/cv' }, () => {
  /* The command runs Hugo and its own browser, the same in every project: one project is enough,
     like the build tests. */
  runBuildTestsInOneProjectOnly();

  test('npm run cv writes the site’s French CV to cv/cv-fr.pdf in the site', async () => {
    test.setTimeout(TEST_TIMEOUT_IN_MS);
    removeDirectory(exampleSiteCvDirectory);
    try {
      const result = runCvCommand(['exampleSite', '--config', CONFIGURATION_WITH_A_CONDENSED_CV]);
      expect(result.error, 'the command runs').toBeUndefined();
      expect(result.status, `exit code; standard error:\n${result.stderr}`).toBe(0);
      expect(existsSync(writtenPdf('cv-fr.pdf')), 'exampleSite/cv/cv-fr.pdf exists').toBe(true);
      const printedPages = await readWrittenPdf('cv-fr.pdf');
      expect(printedPages.length, 'printed pages').toBeGreaterThan(0);
      /* The profile of the example site's French CV (exampleSite/content/cv/_index.fr.md), and not
         that of its English CV (_index.en.md): the PDF is the French CV. */
      const printedText = comparableText(printedPages);
      expect(printedText, 'the French profile').toContain(
        comparable('Horloger rhabilleur indépendant, formé dans le Jura.'),
      );
      expect(printedText, 'the English profile').not.toContain(
        comparable('Independent watch and clock repairer, trained in the Jura.'),
      );
    } finally {
      removeDirectory(exampleSiteCvDirectory);
    }
  });

  test('npm run cv also writes the site’s English CV and the French and English condensed CVs to cv/ in the site', async () => {
    test.setTimeout(TEST_TIMEOUT_IN_MS);
    /* The profiles of the example site's CV pages (exampleSite/content/cv/_index.{fr,en}.md) tell the
       languages apart. Those pages declare no [params.condensed]: their condensed versions show none of
       the highlights of the mission they cite (exampleSite/content/work/horloge-astronomique), which
       their complete versions show; its first highlight tells the versions apart. */
    const french = {
      profile: 'Horloger rhabilleur indépendant, formé dans le Jura.',
      highlight: 'Conçu le train d’engrenages qui corrige chaque jour l’équation du temps.',
    };
    const english = {
      profile: 'Independent watch and clock repairer, trained in the Jura.',
      highlight: 'Designed the gear train that corrects the equation of time every day.',
    };
    const expectedPdfs = [
      { file: 'cv-en.pdf', language: english, otherLanguage: french, condensed: false },
      { file: 'cv-fr-condensed.pdf', language: french, otherLanguage: english, condensed: true },
      { file: 'cv-en-condensed.pdf', language: english, otherLanguage: french, condensed: true },
    ];
    removeDirectory(exampleSiteCvDirectory);
    try {
      const result = runCvCommand(['exampleSite', '--config', CONFIGURATION_WITH_A_CONDENSED_CV]);
      expect(result.error, 'the command runs').toBeUndefined();
      expect(result.status, `exit code; standard error:\n${result.stderr}`).toBe(0);
      for (const { file, language, otherLanguage, condensed } of expectedPdfs) {
        expect(existsSync(writtenPdf(file)), `exampleSite/cv/${file} exists`).toBe(true);
        const printedPages = await readWrittenPdf(file);
        expect(printedPages.length, `${file}: printed pages`).toBeGreaterThan(0);
        const printedText = comparableText(printedPages);
        expect(printedText, `${file}: the profile of its language`).toContain(comparable(language.profile));
        expect(printedText, `${file}: the profile of the other language`).not.toContain(
          comparable(otherLanguage.profile),
        );
        if (condensed) {
          expect(printedText, `${file}: the mission’s highlight, left out of the condensed CV`).not.toContain(
            comparable(language.highlight),
          );
        } else {
          expect(printedText, `${file}: the mission’s highlight, shown on the complete CV`).toContain(
            comparable(language.highlight),
          );
        }
      }
    } finally {
      removeDirectory(exampleSiteCvDirectory);
    }
  });

  test('npm run cv prints only the languages the site builds', async () => {
    test.setTimeout(TEST_TIMEOUT_IN_MS);
    /* The profile of the example site's French CV (exampleSite/content/cv/_index.fr.md). */
    const frenchProfile = 'Horloger rhabilleur indépendant, formé dans le Jura.';
    removeDirectory(exampleSiteCvDirectory);
    try {
      /* With the configuration of tests/fixtures/single-language too (see
         SITE_WITH_A_SINGLE_LANGUAGE), which disables English: the site is built in French only. */
      const result = runCvCommand([
        'exampleSite',
        '--config',
        `${CONFIGURATION_WITH_A_CONDENSED_CV},../tests/fixtures/single-language/hugo.toml`,
      ]);
      expect(result.error, 'the command runs').toBeUndefined();
      expect(result.status, `exit code; standard error:\n${result.stderr}`).toBe(0);
      for (const file of ['cv-fr.pdf', 'cv-fr-condensed.pdf']) {
        expect(existsSync(writtenPdf(file)), `exampleSite/cv/${file} exists`).toBe(true);
        const printedPages = await readWrittenPdf(file);
        expect(printedPages.length, `${file}: printed pages`).toBeGreaterThan(0);
        const printedText = comparableText(printedPages);
        expect(printedText, `${file}: the French profile`).toContain(comparable(frenchProfile));
      }
      for (const file of ['cv-en.pdf', 'cv-en-condensed.pdf']) {
        expect(existsSync(writtenPdf(file)), `exampleSite/cv/${file} exists`).toBe(false);
      }
    } finally {
      removeDirectory(exampleSiteCvDirectory);
    }
  });

  test('npm run cv removes the CV PDFs an earlier run left that it does not print this time', async () => {
    test.setTimeout(TWO_RUNS_TEST_TIMEOUT_IN_MS);
    const englishPdfs = ['cv-en.pdf', 'cv-en-condensed.pdf'];
    removeDirectory(exampleSiteCvDirectory);
    try {
      /* An earlier run, on the example site built in both languages, writes the English PDFs. */
      const earlierRun = runCvCommand(['exampleSite', '--config', CONFIGURATION_WITH_A_CONDENSED_CV]);
      expect(earlierRun.error, 'the earlier run runs').toBeUndefined();
      expect(earlierRun.status, `the earlier run's exit code; standard error:\n${earlierRun.stderr}`).toBe(0);
      for (const file of englishPdfs) {
        expect(existsSync(writtenPdf(file)), `exampleSite/cv/${file} exists after the earlier run`).toBe(true);
      }
      /* Then the site is built in French only (tests/fixtures/single-language, see
         SITE_WITH_A_SINGLE_LANGUAGE): the command prints no English CV, and the English PDFs of the
         earlier run no longer reflect the site. */
      const result = runCvCommand([
        'exampleSite',
        '--config',
        `${CONFIGURATION_WITH_A_CONDENSED_CV},../tests/fixtures/single-language/hugo.toml`,
      ]);
      expect(result.error, 'the command runs').toBeUndefined();
      expect(result.status, `exit code; standard error:\n${result.stderr}`).toBe(0);
      for (const file of ['cv-fr.pdf', 'cv-fr-condensed.pdf']) {
        expect(existsSync(writtenPdf(file)), `exampleSite/cv/${file} exists`).toBe(true);
      }
      for (const file of englishPdfs) {
        expect(existsSync(writtenPdf(file)), `exampleSite/cv/${file}, left by the earlier run, exists`).toBe(false);
      }
    } finally {
      removeDirectory(exampleSiteCvDirectory);
    }
  });

  test('npm run cv accepts a complete CV printed on three pages, and fails, naming the file and its page count, when a complete CV exceeds three pages', async () => {
    test.setTimeout(TWO_RUNS_TEST_TIMEOUT_IN_MS);
    removeDirectory(exampleSiteCvDirectory);
    try {
      /* With tests/fixtures/cv-on-three-pages/content-mount.toml too, which mounts a French CV whose
         complete version fills three pages, as a real three-page CV would, and whose condensed
         version fits on one. */
      const threePageRun = runCvCommand([
        'exampleSite',
        '--config',
        configurationMountingTheContentOf('cv-on-three-pages'),
      ]);
      expect(threePageRun.error, 'the three-page CV run runs').toBeUndefined();
      /* The fixture's premises: the complete CV prints on three pages, the third filled past its
         middle rather than holding a few lines, and the condensed CV on one page. */
      const threePages = await readWrittenPdf('cv-fr.pdf');
      expect(threePages.length, 'cv-fr.pdf: printed pages, three with this fixture').toBe(3);
      const thirdPage = threePages[2];
      const thirdPageTextBottom = Math.max(...thirdPage.pieces.map(({ bottom }) => bottom));
      expect(thirdPageTextBottom, 'cv-fr.pdf: the bottom of the third page’s text, past its middle').toBeGreaterThan(
        thirdPage.height / 2,
      );
      expect((await readWrittenPdf('cv-fr-condensed.pdf')).length, 'cv-fr-condensed.pdf: printed pages').toBe(1);
      expect(
        threePageRun.status,
        `exit code, with cv-fr.pdf printed on three pages; standard error:\n${threePageRun.stderr}`,
      ).toBe(0);

      removeDirectory(exampleSiteCvDirectory);
      /* With tests/fixtures/cv-over-three-pages/content-mount.toml instead, which gives the same CV a
         mission with more highlights: its complete version prints on more than three pages, while
         its condensed version, which shows none of them, still fits on one. */
      const result = runCvCommand([
        'exampleSite',
        '--config',
        configurationMountingTheContentOf('cv-over-three-pages'),
      ]);
      expect(result.error, 'the command runs').toBeUndefined();
      /* The command still writes every PDF, the one that is too long included, so that its author
         can look at it. */
      for (const file of ['cv-fr.pdf', 'cv-en.pdf', 'cv-fr-condensed.pdf', 'cv-en-condensed.pdf']) {
        expect(existsSync(writtenPdf(file)), `exampleSite/cv/${file} exists`).toBe(true);
      }
      /* The fixture's premises: only the complete CV is too long. */
      const pageCount = (await readWrittenPdf('cv-fr.pdf')).length;
      expect(pageCount, 'cv-fr.pdf: printed pages, more than three with this fixture').toBeGreaterThan(3);
      expect((await readWrittenPdf('cv-fr-condensed.pdf')).length, 'cv-fr-condensed.pdf: printed pages').toBe(1);
      expect(
        result.status,
        `exit code, with cv-fr.pdf printed on ${pageCount} pages; standard error:\n${result.stderr}`,
      ).not.toBe(0);
      /* Some line of the error output names the file and gives its page count, as a number on its
         own, whatever the wording around them. */
      const pageCountAsAWord = new RegExp(`(?<!\\d)${pageCount}(?!\\d)`);
      const linesNamingTheFileAndItsPageCount = result.stderr
        .split('\n')
        .filter((line) => line.includes('cv-fr.pdf') && pageCountAsAWord.test(line));
      expect(
        linesNamingTheFileAndItsPageCount,
        `error lines naming cv-fr.pdf and its ${pageCount} pages; standard error:\n${result.stderr}`,
      ).not.toEqual([]);
    } finally {
      removeDirectory(exampleSiteCvDirectory);
    }
  });

  test('npm run cv fails, naming the file, when the last page of a complete CV printed on several pages is filled less than three quarters of its height, and passes when that last page is filled beyond it', async () => {
    test.setTimeout(TWO_RUNS_TEST_TIMEOUT_IN_MS);
    /* The share of its text area's height a complete CV's last page must be filled to, when the CV
       prints on more than one page. */
    const minLastPageFill = 3 / 4;
    removeDirectory(exampleSiteCvDirectory);
    try {
      /* With tests/fixtures/cv-with-a-short-last-page/content-mount.toml too, which mounts a French
         CV whose complete version prints on several pages, the last of which holds only a little
         text: filled to about 42 % of its text area, far under three quarters. Its condensed
         version fits on one page, and the English CV, the example site's, prints on one page: only
         the French complete CV's last page can fail the command. */
      const result = runCvCommand([
        'exampleSite',
        '--config',
        configurationMountingTheContentOf('cv-with-a-short-last-page'),
      ]);
      expect(result.error, 'the command runs').toBeUndefined();
      /* The command still writes every PDF, the one whose last page is too short included, so that
         its author can look at it. */
      for (const file of ['cv-fr.pdf', 'cv-en.pdf', 'cv-fr-condensed.pdf', 'cv-en-condensed.pdf']) {
        expect(existsSync(writtenPdf(file)), `exampleSite/cv/${file} exists`).toBe(true);
      }
      /* The fixture's premises: the complete CV prints on more than one page and within the three
         allowed, its last page filled under half its text area, and the condensed CV on one page. */
      const shortPages = await readWrittenPdf('cv-fr.pdf');
      expect(shortPages.length, 'cv-fr.pdf: printed pages, more than one with this fixture').toBeGreaterThan(1);
      expect(shortPages.length, 'cv-fr.pdf: printed pages, within three with this fixture').toBeLessThanOrEqual(3);
      const shortFill = textAreaFill(shortPages[shortPages.length - 1]);
      expect(shortFill, 'cv-fr.pdf: the fill of its last page, under half with this fixture').toBeLessThan(1 / 2);
      expect((await readWrittenPdf('cv-fr-condensed.pdf')).length, 'cv-fr-condensed.pdf: printed pages').toBe(1);
      expect(
        result.status,
        `exit code, with the last page of cv-fr.pdf filled to ${Math.round(shortFill * 100)} %; standard error:\n${result.stderr}`,
      ).not.toBe(0);
      /* Some line of the error output names the file, whatever the wording around it. */
      const linesNamingTheFile = result.stderr.split('\n').filter((line) => line.includes('cv-fr.pdf'));
      expect(linesNamingTheFile, `error lines naming cv-fr.pdf; standard error:\n${result.stderr}`).not.toEqual([]);

      removeDirectory(exampleSiteCvDirectory);
      /* With tests/fixtures/cv-on-three-pages/content-mount.toml instead, whose complete French CV
         prints on three pages, the third filled to about 82 % of its text area, beyond three
         quarters, and whose condensed version fits on one page. */
      const filledRun = runCvCommand([
        'exampleSite',
        '--config',
        configurationMountingTheContentOf('cv-on-three-pages'),
      ]);
      expect(filledRun.error, 'the filled CV run runs').toBeUndefined();
      /* The fixture's premises: the complete CV prints on more than one page, its last filled beyond
         three quarters of its text area, and the condensed CV on one page. */
      const filledPages = await readWrittenPdf('cv-fr.pdf');
      expect(filledPages.length, 'cv-fr.pdf: printed pages, more than one with this fixture').toBeGreaterThan(1);
      const filledFill = textAreaFill(filledPages[filledPages.length - 1]);
      expect(
        filledFill,
        'cv-fr.pdf: the fill of its last page, beyond three quarters with this fixture',
      ).toBeGreaterThan(minLastPageFill);
      expect((await readWrittenPdf('cv-fr-condensed.pdf')).length, 'cv-fr-condensed.pdf: printed pages').toBe(1);
      expect(
        filledRun.status,
        `exit code, with the last page of cv-fr.pdf filled to ${Math.round(filledFill * 100)} %; standard error:\n${filledRun.stderr}`,
      ).toBe(0);
    } finally {
      removeDirectory(exampleSiteCvDirectory);
    }
  });

  test('npm run cv fails when a condensed CV exceeds one page', async () => {
    test.setTimeout(TEST_TIMEOUT_IN_MS);
    removeDirectory(exampleSiteCvDirectory);
    try {
      /* With tests/fixtures/condensed-cv-over-one-page/content-mount.toml too, which mounts a
         French CV whose condensed version keeps every highlight of its missions: it prints on more
         than one page, while its complete version prints on two pages at most, within the three
         allowed. */
      const result = runCvCommand([
        'exampleSite',
        '--config',
        configurationMountingTheContentOf('condensed-cv-over-one-page'),
      ]);
      expect(result.error, 'the command runs').toBeUndefined();
      for (const file of ['cv-fr.pdf', 'cv-fr-condensed.pdf']) {
        expect(existsSync(writtenPdf(file)), `exampleSite/cv/${file} exists`).toBe(true);
      }
      /* The fixture's premises: only the condensed CV is too long. */
      const completePageCount = (await readWrittenPdf('cv-fr.pdf')).length;
      expect(completePageCount, 'cv-fr.pdf: printed pages, within two with this fixture').toBeLessThanOrEqual(2);
      const condensedPageCount = (await readWrittenPdf('cv-fr-condensed.pdf')).length;
      expect(condensedPageCount, 'cv-fr-condensed.pdf: printed pages, more than one with this fixture').toBeGreaterThan(
        1,
      );
      expect(
        result.status,
        `exit code, with cv-fr-condensed.pdf printed on ${condensedPageCount} pages; standard error:\n${result.stderr}`,
      ).not.toBe(0);
    } finally {
      removeDirectory(exampleSiteCvDirectory);
    }
  });

  test('npm run cv fails, naming the file and the group’s title, when a skill group of a printed CV, complete or condensed, does not fit on one line, and names none of the groups that fit', async () => {
    test.setTimeout(TEST_TIMEOUT_IN_MS);
    /* The skill group of the fixture's French home page too long for one printed line: its last
       item, a single word, tells where it ends. */
    const longGroup = { title: 'Outillage', lastItem: 'Vibrographe' };
    /* The groups of that home page that fit on one printed line each. */
    const fittingGroupTitles = ['Mécanique', 'Finitions', 'Savoir-être'];
    /* The French CVs, complete and condensed: both show the long group. */
    const concernedFiles = ['cv-fr.pdf', 'cv-fr-condensed.pdf'];
    removeDirectory(exampleSiteCvDirectory);
    try {
      /* With tests/fixtures/cv-with-a-skill-group-over-one-line/content-mount.toml too, which mounts
         a French home page whose skill group 'Outillage' has too many items for one printed line,
         next to groups that fit. */
      const result = runCvCommand([
        'exampleSite',
        '--config',
        configurationMountingTheContentOf('cv-with-a-skill-group-over-one-line'),
      ]);
      expect(result.error, 'the command runs').toBeUndefined();
      /* The command still writes every PDF, so that the CV's author can look at them. */
      for (const file of ['cv-fr.pdf', 'cv-en.pdf', 'cv-fr-condensed.pdf', 'cv-en-condensed.pdf']) {
        expect(existsSync(writtenPdf(file)), `exampleSite/cv/${file} exists`).toBe(true);
      }
      /* The fixture's premises: on each French CV, the long group's last item lies below its title's
         line; the complete CV prints on one page or fills its last one beyond three quarters, and the
         condensed CV prints on one page, so that the long group is the only reason to fail. */
      for (const file of concernedFiles) {
        const pieces = (await readWrittenPdf(file)).flatMap((printedPage) => printedPage.pieces);
        const titlePiece = pieces.find(({ text }) => comparable(text) === comparable(longGroup.title));
        const lastItemPiece = pieces.find(({ text }) => comparable(text).includes(comparable(longGroup.lastItem)));
        expect(titlePiece, `${file}: the title of the long group`).toBeDefined();
        expect(lastItemPiece, `${file}: the last item of the long group`).toBeDefined();
        expect(
          lastItemPiece!.top,
          `${file}: the top of the long group's last item, below its title's line`,
        ).toBeGreaterThanOrEqual(titlePiece!.bottom);
      }
      const completePages = await readWrittenPdf('cv-fr.pdf');
      expect(completePages.length, 'cv-fr.pdf: printed pages, within three').toBeLessThanOrEqual(3);
      if (completePages.length > 1) {
        expect(
          textAreaFill(completePages[completePages.length - 1]),
          'cv-fr.pdf: the fill of its last page, beyond three quarters',
        ).toBeGreaterThan(3 / 4);
      }
      expect((await readWrittenPdf('cv-fr-condensed.pdf')).length, 'cv-fr-condensed.pdf: printed pages').toBe(1);
      expect(result.status, `exit code; standard error:\n${result.stderr}`).not.toBe(0);
      /* For each French CV, some line of the error output names the file and the long group's title,
         whatever the wording around them. */
      const errorLines = result.stderr.split('\n');
      for (const file of concernedFiles) {
        expect(
          errorLines.filter((line) => line.includes(file) && line.includes(longGroup.title)),
          `error lines naming ${file} and "${longGroup.title}"; standard error:\n${result.stderr}`,
        ).not.toEqual([]);
      }
      /* The groups that fit are not at fault: the error output names none of them. */
      for (const title of fittingGroupTitles) {
        expect(result.stderr, `the error output names "${title}", a group that fits`).not.toContain(title);
      }
    } finally {
      removeDirectory(exampleSiteCvDirectory);
    }
  });

  test('npm run cv judges each skill group by its own printed line, on the English CV too: it names a group that wraps even when its last word also shows on its first line, and none that fits even when its title repeats a heading printed before it', async () => {
    test.setTimeout(TEST_TIMEOUT_IN_MS);
    /* The skill group of the fixture's English home page too long for one printed line: its last
       item, 'Go', wraps onto a second line, while its first, 'Django', which holds the same letters,
       lies on the line of its title. */
    const wrappingGroup = { title: 'Software', firstItem: 'Django', lastItem: 'Go' };
    /* The group of that home page that fits on one printed line, titled like the languages heading
       the English CV prints before the skill groups. */
    const fittingGroup = { title: 'Languages', lastItem: 'Ancient Greek' };
    removeDirectory(exampleSiteCvDirectory);
    try {
      /* With tests/fixtures/english-cv-with-misleading-skill-groups/content-mount.toml too, which
         mounts an English home page with these two groups and an English CV page that declares its
         languages; the French pages stay the example site's. */
      const result = runCvCommand([
        'exampleSite',
        '--config',
        configurationMountingTheContentOf('english-cv-with-misleading-skill-groups'),
      ]);
      expect(result.error, 'the command runs').toBeUndefined();
      for (const file of ['cv-fr.pdf', 'cv-en.pdf', 'cv-fr-condensed.pdf', 'cv-en-condensed.pdf']) {
        expect(existsSync(writtenPdf(file)), `exampleSite/cv/${file} exists`).toBe(true);
      }
      /* The fixture's premises, on the complete English CV, whose pieces of text are read with the
         page they lie on: two pieces read as the fitting group's title, the languages heading then
         the group's own title, on whose line its last item lies; the wrapping group's first item
         lies on its title's line, and its last item, a word of its own, below it. */
      const englishPages = await readWrittenPdf('cv-en.pdf');
      const pieces = englishPages.flatMap((printedPage, page) => printedPage.pieces.map((piece) => ({ page, piece })));
      type PlacedPiece = (typeof pieces)[number];
      const onSameLine = (first: PlacedPiece, second: PlacedPiece) =>
        first.page === second.page && first.piece.top < second.piece.bottom && second.piece.top < first.piece.bottom;
      const readAs = (text: string) => pieces.filter(({ piece }) => comparable(piece.text) === comparable(text));
      const fittingTitlePieces = readAs(fittingGroup.title);
      expect(
        fittingTitlePieces.length,
        `cv-en.pdf: pieces read as "${fittingGroup.title}", the languages heading and the group's title`,
      ).toBeGreaterThanOrEqual(2);
      const fittingTitlePiece = fittingTitlePieces[fittingTitlePieces.length - 1];
      expect(
        pieces.some(
          (placed) =>
            comparable(placed.piece.text).includes(comparable(fittingGroup.lastItem)) &&
            onSameLine(placed, fittingTitlePiece),
        ),
        `cv-en.pdf: the last item of "${fittingGroup.title}", on its title's line`,
      ).toBe(true);
      const wrappingTitlePiece = readAs(wrappingGroup.title)[0];
      expect(wrappingTitlePiece, `cv-en.pdf: the title of "${wrappingGroup.title}"`).toBeDefined();
      expect(
        pieces.some(
          (placed) => placed.piece.text.includes(wrappingGroup.firstItem) && onSameLine(placed, wrappingTitlePiece),
        ),
        `cv-en.pdf: the first item of "${wrappingGroup.title}", on its title's line`,
      ).toBe(true);
      const lastItemAsAWord = new RegExp(`(?<!\\p{L})${wrappingGroup.lastItem}(?!\\p{L})`, 'u');
      const lastItemPiece = pieces.find(({ piece }) => lastItemAsAWord.test(piece.text));
      expect(lastItemPiece, `cv-en.pdf: the last item of "${wrappingGroup.title}"`).toBeDefined();
      expect(
        lastItemPiece!.page > wrappingTitlePiece.page ||
          (lastItemPiece!.page === wrappingTitlePiece.page &&
            lastItemPiece!.piece.top >= wrappingTitlePiece.piece.bottom),
        `cv-en.pdf: the last item of "${wrappingGroup.title}", below its title's line`,
      ).toBe(true);
      /* And nothing else can fail the command: each complete CV prints within three pages, its last
         filled beyond three quarters if it prints on several, and each condensed CV on one page. */
      for (const file of ['cv-fr.pdf', 'cv-en.pdf']) {
        const completePages = await readWrittenPdf(file);
        expect(completePages.length, `${file}: printed pages, within three`).toBeLessThanOrEqual(3);
        if (completePages.length > 1) {
          expect(
            textAreaFill(completePages[completePages.length - 1]),
            `${file}: the fill of its last page, beyond three quarters`,
          ).toBeGreaterThan(3 / 4);
        }
      }
      for (const file of ['cv-fr-condensed.pdf', 'cv-en-condensed.pdf']) {
        expect((await readWrittenPdf(file)).length, `${file}: printed pages`).toBe(1);
      }
      expect(result.status, `exit code; standard error:\n${result.stderr}`).not.toBe(0);
      /* Some line of the error output names the complete English CV and the wrapping group's title,
         whatever the wording around them. */
      const errorLines = result.stderr.split('\n');
      expect(
        errorLines.filter((line) => line.includes('cv-en.pdf') && line.includes(wrappingGroup.title)),
        `error lines naming cv-en.pdf and "${wrappingGroup.title}"; standard error:\n${result.stderr}`,
      ).not.toEqual([]);
      /* The group that fits is not at fault: no line of the error output names it, in any case. */
      expect(
        errorLines.filter((line) => line.toLocaleLowerCase('en').includes(fittingGroup.title.toLocaleLowerCase('en'))),
        `error lines naming "${fittingGroup.title}", a group that fits; standard error:\n${result.stderr}`,
      ).toEqual([]);
    } finally {
      removeDirectory(exampleSiteCvDirectory);
    }
  });

  test('npm run cv fails, naming the condensed CV it cannot print, when the CV page has no condensed version', async () => {
    test.setTimeout(TEST_TIMEOUT_IN_MS);
    /* The fixture's premise: the example site alone, without tests/fixtures/condensed-cv, builds
       its French CV page but no condensed version of it. */
    checkPlainBuild('cv-without-condensed-version-', [], (plainBuild) => {
      expect(existsSync(path.join(plainBuild, 'fr', 'cv', 'index.html')), 'the French CV page').toBe(true);
      expect(
        existsSync(path.join(plainBuild, 'fr', 'cv', 'condensed.html')),
        'the condensed version of the French CV page',
      ).toBe(false);
    });
    removeDirectory(exampleSiteCvDirectory);
    try {
      const result = runCvCommand(['exampleSite']);
      expect(result.error, 'the command runs').toBeUndefined();
      expect(result.status, `exit code; standard error:\n${result.stderr}`).not.toBe(0);
      /* Some line of the error output names the French condensed CV it could not print, by its page
         (/fr/cv/condensed.html) or by its file (cv-fr-condensed.pdf), whatever the wording around. */
      const linesNamingTheMissingCondensedCv = result.stderr
        .split('\n')
        .filter((line) => line.includes('/fr/cv/condensed.html') || line.includes('cv-fr-condensed.pdf'));
      expect(
        linesNamingTheMissingCondensedCv,
        `error lines naming the French condensed CV; standard error:\n${result.stderr}`,
      ).not.toEqual([]);
    } finally {
      removeDirectory(exampleSiteCvDirectory);
    }
  });

  test('npm run cv fails, naming the CV pages it looked for, when the site builds no CV page', async () => {
    test.setTimeout(TEST_TIMEOUT_IN_MS);
    /* With tests/fixtures/without-cv/hugo.toml, which keeps the CV section from being rendered in
       every environment. */
    const hugoOptions = ['--config', 'hugo.toml,../tests/fixtures/without-cv/hugo.toml'];
    /* The fixture's premise: the site builds neither the French nor the English CV page. */
    checkPlainBuild('cv-without-cv-page-', hugoOptions, (plainBuild) => {
      for (const language of ['fr', 'en']) {
        expect(existsSync(path.join(plainBuild, language, 'cv', 'index.html')), `the ${language} CV page`).toBe(false);
      }
    });
    removeDirectory(exampleSiteCvDirectory);
    try {
      const result = runCvCommand(['exampleSite', ...hugoOptions]);
      expect(result.error, 'the command runs').toBeUndefined();
      expect(result.status, `exit code; standard error:\n${result.stderr}`).not.toBe(0);
      /* The error output says why: it names the CV it found no page for in each language, by its
         page (/fr/cv/, /en/cv/) or by its file (cv-fr.pdf, cv-en.pdf), whatever the wording. */
      for (const { page, file } of [
        { page: '/fr/cv/', file: 'cv-fr.pdf' },
        { page: '/en/cv/', file: 'cv-en.pdf' },
      ]) {
        const linesNamingTheCv = result.stderr.split('\n').filter((line) => line.includes(page) || line.includes(file));
        expect(
          linesNamingTheCv,
          `error lines naming ${page} or ${file}; standard error:\n${result.stderr}`,
        ).not.toEqual([]);
      }
    } finally {
      removeDirectory(exampleSiteCvDirectory);
    }
  });

  test('npm run cv fails, naming the CV it cannot print, when a language the site builds has no CV page', async () => {
    test.setTimeout(TEST_TIMEOUT_IN_MS);
    /* With tests/fixtures/cv-in-french-only/hugo.toml, which gives the CV pages their condensed
       version and keeps the English CV section from being rendered in every environment. */
    const hugoOptions = ['--config', 'hugo.toml,../tests/fixtures/cv-in-french-only/hugo.toml'];
    /* The fixture's premise: the site builds English (its home page) and the French CV pages,
       complete and condensed, but no English CV page, complete or condensed. */
    checkPlainBuild('cv-in-french-only-', hugoOptions, (plainBuild) => {
      expect(existsSync(path.join(plainBuild, 'en', 'index.html')), 'the English home page').toBe(true);
      for (const file of ['index.html', 'condensed.html']) {
        expect(existsSync(path.join(plainBuild, 'fr', 'cv', file)), `the French CV page ${file}`).toBe(true);
        expect(existsSync(path.join(plainBuild, 'en', 'cv', file)), `the English CV page ${file}`).toBe(false);
      }
    });
    removeDirectory(exampleSiteCvDirectory);
    try {
      const result = runCvCommand(['exampleSite', ...hugoOptions]);
      expect(result.error, 'the command runs').toBeUndefined();
      expect(result.status, `exit code; standard error:\n${result.stderr}`).not.toBe(0);
      /* Some line of the error output names the English CV it could not print, by its page
         (/en/cv/) or by its file (cv-en.pdf), whatever the wording around. */
      const linesNamingTheEnglishCv = result.stderr
        .split('\n')
        .filter((line) => line.includes('/en/cv/') || line.includes('cv-en.pdf'));
      expect(
        linesNamingTheEnglishCv,
        `error lines naming /en/cv/ or cv-en.pdf; standard error:\n${result.stderr}`,
      ).not.toEqual([]);
    } finally {
      removeDirectory(exampleSiteCvDirectory);
    }
  });

  test('npm run cv prints the CV of a site that keeps it off its production build', async () => {
    test.setTimeout(TEST_TIMEOUT_IN_MS);
    /* With --configDir pointing at tests/fixtures/cv-off-the-published-site/config too, whose
       production/ folder keeps the CV section from being rendered in Hugo's production environment,
       the default one of a build. Hugo reads --configDir from the site's folder. */
    const hugoOptions = [
      '--config',
      CONFIGURATION_WITH_A_CONDENSED_CV,
      '--configDir',
      '../tests/fixtures/cv-off-the-published-site/config',
    ];
    /* The fixture's premise: a plain build of the site with these options has no French CV page. */
    checkPlainBuild('cv-off-the-published-site-', hugoOptions, (productionBuild) => {
      expect(existsSync(path.join(productionBuild, 'fr', 'cv', 'index.html')), 'the production build’s CV page').toBe(
        false,
      );
    });
    removeDirectory(exampleSiteCvDirectory);
    try {
      const result = runCvCommand(['exampleSite', ...hugoOptions]);
      expect(result.error, 'the command runs').toBeUndefined();
      expect(result.status, `exit code; standard error:\n${result.stderr}`).toBe(0);
      for (const file of ['cv-fr.pdf', 'cv-en.pdf', 'cv-fr-condensed.pdf', 'cv-en-condensed.pdf']) {
        expect(existsSync(writtenPdf(file)), `exampleSite/cv/${file} exists`).toBe(true);
        const printedPages = await readWrittenPdf(file);
        expect(printedPages.length, `${file}: printed pages`).toBeGreaterThan(0);
      }
    } finally {
      removeDirectory(exampleSiteCvDirectory);
    }
  });
});
