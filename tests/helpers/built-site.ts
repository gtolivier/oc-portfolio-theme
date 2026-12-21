import { execFileSync, spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test, type BrowserContext } from '@playwright/test';

/* A site built for a test: the example site, modified by a fixture, built
   in a temporary directory and served to the browsers by intercepting the
   requests under its own origin, without one more Hugo server. */

export interface BuiltSite {
  /* The fixture's tests/fixtures/<name>/ directory. Its hugo.toml, if it
     exists, is added to exampleSite/hugo.toml, and so is its hugo.yaml, for
     a value TOML cannot write, such as null; its content/ directory, if
     it exists, is mounted in front of the example site's content, whose
     pages with the same path it replaces. That path is the page's, language
     included, not the file's: content/_index.md, read as French, the
     default language, replaces the example site's content/_index.fr.md.
     Its static/ directory, if it exists, is mounted in front of the example
     site's static files, and both in front of the theme's: a fixture file
     replaces the theme's file with the same path, such as favicon.svg.
     Unset for the example site as it is, without a fixture. */
  fixture?: string;
  origin: string;
  /* Path under which the site is served, of the form '/…/': '/' for a site
     served at the root of its origin, '/portfolio/' for a site deployed in
     a subdirectory. It completes the origin in the build's baseURL. */
  subpath: string;
  directoryPrefix: string;
  /* The date and time the templates' `now` returns during the build
     (hugo build --clock), in ISO 8601 with its time zone, for a site whose
     pages depend on the build date. Unset, the time the build runs. */
  clock?: string;
}

const themeRoot = path.resolve(__dirname, '..', '..');

/* The ports and addresses of the two Hugo servers of playwright.config.ts,
   which starts them from these. The first serves the example site at the
   baseURL, where the tests open its pages by their path alone ('/fr/'); the
   second serves it under a subdirectory, /portfolio/. The EXAMPLE_SITE_PORT
   environment variable moves the first port, and the second with it, so
   that two working copies of the theme (two git worktrees) can run the
   suite at the same time. */
export const EXAMPLE_SITE_PORT = examplePort(process.env.EXAMPLE_SITE_PORT);

function examplePort(value: string | undefined): number {
  if (value === undefined || value === '') return 1314;
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1024 || port > 65534) {
    throw new Error(`EXAMPLE_SITE_PORT must be a port number between 1024 and 65534, not ${JSON.stringify(value)}`);
  }
  return port;
}
export const EXAMPLE_SITE = `http://localhost:${EXAMPLE_SITE_PORT}`;
export const EXAMPLE_SITE_UNDER_PORTFOLIO_PORT = EXAMPLE_SITE_PORT + 1;
export const EXAMPLE_SITE_UNDER_PORTFOLIO = `http://localhost:${EXAMPLE_SITE_UNDER_PORTFOLIO_PORT}/portfolio/`;

/* Each test site has its own origin, hence its own port: ports are assigned
   in the order the sites are declared below, after those of the Hugo
   servers of playwright.config.ts. */
const FIRST_TEST_SITE_PORT = EXAMPLE_SITE_UNDER_PORTFOLIO_PORT + 1;
let testSiteCount = 0;

/* The example site, modified by the tests/fixtures/<name>/ fixture, served
   at the root of its origin or under the given subpath, and built as if Hugo
   ran at the given clock, if any (see BuiltSite.clock). */
function testSite(fixtureName: string, { subpath = '/', clock }: { subpath?: string; clock?: string } = {}): BuiltSite {
  return {
    fixture: path.join(themeRoot, 'tests', 'fixtures', fixtureName),
    origin: nextTestSiteOrigin(`the test site of the ${fixtureName} fixture`),
    subpath,
    directoryPrefix: `oc-portfolio-${fixtureName}-`,
    ...(clock === undefined ? {} : { clock }),
  };
}

/* The example site as it is, without a fixture, built as if Hugo ran at the
   given clock (see BuiltSite.clock); name only tells its build directories
   apart. */
function exampleSiteBuiltAt(name: string, clock: string): BuiltSite {
  return {
    origin: nextTestSiteOrigin(`the ${name} test site`),
    subpath: '/',
    directoryPrefix: `oc-portfolio-${name}-`,
    clock,
  };
}

/* The origin of the next test site declared; site names it in the error. */
function nextTestSiteOrigin(site: string): string {
  const port = FIRST_TEST_SITE_PORT + testSiteCount++;
  if (port > 65535) {
    throw new Error(
      `EXAMPLE_SITE_PORT=${EXAMPLE_SITE_PORT} leaves no port for ${site}: pick a lower one, such as 2314`,
    );
  }
  return `http://localhost:${port}`;
}

/* The example site has no page with aliases: this site adds to it the pages
   of tests/fixtures/alias/content (an English page that declares an old
   address, and its French translation), and gives its English home page
   the old address /en/english/ (see tests/fixtures/alias/hugo.toml). */
export const SITE_WITH_ALIASES = testSite('alias');

/* The example site is bilingual: this site is the same, built in French
   only (tests/fixtures/single-language/hugo.toml disables English). */
export const SITE_WITH_A_SINGLE_LANGUAGE = testSite('single-language');

/* The example site's French home page has a hero: this site replaces that
   home page with the one of tests/fixtures/without-hero/content, without a
   [params.hero] block. */
export const SITE_WITHOUT_HERO = testSite('without-hero');

/* The example site's author is "Jean Exemple" and its hero is a
   clockmaker's: this site changes author and replaces the French home page
   with the one of tests/fixtures/other-hero/content, with a complete but
   different hero (see tests/fixtures/other-hero/hugo.toml). */
export const SITE_WITH_ANOTHER_HERO = testSite('other-hero');

/* The example site's French home page has a hero whose every button leads
   to an existing page or to an address: this site replaces that home page
   with the one of tests/fixtures/page-ref-not-found/content, where a button
   declares pageRef = '/page-fictive-introuvable', a page that does not
   exist. */
export const SITE_WITH_A_PAGE_REF_NOT_FOUND = testSite('page-ref-not-found');

/* The example site's English home page has a hero whose every button leads
   to an existing page or to an address: this site replaces that home page
   with the one of tests/fixtures/english-home-page-ref-not-found/content,
   where a button declares pageRef = '/imaginary-missing-page', a page that
   does not exist. */
export const SITE_WITH_AN_ENGLISH_HOME_PAGE_REF_NOT_FOUND = testSite('english-home-page-ref-not-found');

/* The fixture folders of the build-failure sites below avoid the words
   label, author and url: a folder name shows up in temporary paths, hence
   possibly in Hugo's error output, which the error-message assertions must
   not match instead of the real message. */

/* The example site's French home page has a hero whose every button has a
   label: this site replaces that home page with the one of
   tests/fixtures/unlabeled-button/content, whose second button has a
   valid url = '#contact' but no label. */
export const SITE_WITH_A_BUTTON_WITHOUT_LABEL = testSite('unlabeled-button');

/* The example site's French home page has a hero whose every button has a
   destination: this site replaces that home page with the one of
   tests/fixtures/button-without-destination/content, whose second button
   has a label but neither url nor pageRef. */
export const SITE_WITH_A_BUTTON_WITHOUT_DESTINATION = testSite('button-without-destination');

/* The example site is served at the root of its origin: this site is served
   under /portfolio/, like a deployment in a subdirectory, and replaces the
   French home page with the one of tests/fixtures/url-from-the-root/content,
   whose only button declares a url relative to the site root,
   url = '/fr/page-longue/'. */
export const SITE_UNDER_PORTFOLIO_WITH_A_URL_FROM_THE_ROOT = testSite('url-from-the-root', {
  subpath: '/portfolio/',
});

/* The example site is served at the root of its origin: this site is served
   under /portfolio/ and adds the pages of
   tests/fixtures/url-starting-with-the-subpath/content: a French home page
   whose only button declares a url relative to the site root that starts
   with the same word as the subpath, url = '/portfolio/galerie/', and the
   page it points to, published at that address from the site root
   (url = '/portfolio/galerie/' in its front matter). */
export const SITE_UNDER_PORTFOLIO_WITH_A_URL_STARTING_WITH_THE_SUBPATH = testSite('url-starting-with-the-subpath', {
  subpath: '/portfolio/',
});

/* The example site's author name and hero title are made of short words:
   this site changes author, whose compound last name has more than 12
   characters, and replaces the French home page with the one of
   tests/fixtures/hero-with-long-words/content, titled
   "Horlogère-restauratrice" (see tests/fixtures/hero-with-long-words/hugo.toml). */
export const SITE_WITH_A_HERO_WITH_LONG_WORDS = testSite('hero-with-long-words');

/* The example site's author is "Jean Exemple", whom the hero title
   displays: this site empties params.author (see
   tests/fixtures/authorless-hero/hugo.toml) and replaces the French
   home page with the one of tests/fixtures/authorless-hero/content,
   with a complete hero. */
export const SITE_WITH_A_HERO_WITHOUT_AUTHOR = testSite('authorless-hero');

/* The example site's French home page writes its hero tagline as a list of texts, one per line:
   this site replaces that home page with the one of tests/fixtures/motto-as-text/content, without
   clients nor projects, whose hero declares a fictional gilder's title and her tagline as a single
   text, 'Dorure à la feuille et restauration de cadres anciens, à Avignon.', rather than a list.
   Its folder name avoids the words hero, tagline and list, which the error-message assertion
   looks for. */
export const SITE_WITH_A_HERO_TAGLINE_AS_A_TEXT = testSite('motto-as-text');

/* Same as SITE_WITH_A_HERO_TAGLINE_AS_A_TEXT, with the home page of
   tests/fixtures/empty-text-instead-of-motto/content, whose hero declares tagline = '', an empty
   text, instead of a list of lines, and with that of tests/fixtures/false-instead-of-motto/content,
   whose hero declares tagline = false. Their folder names avoid the words hero, tagline and list,
   which the error-message assertions look for, and the language codes. */
export const SITE_WITH_A_HERO_TAGLINE_AS_AN_EMPTY_TEXT = testSite('empty-text-instead-of-motto');
export const SITE_WITH_A_HERO_TAGLINE_AS_FALSE = testSite('false-instead-of-motto');

/* The example site's French home page writes its hero stack as a list of texts: this site
   replaces that home page with the one of tests/fixtures/materials-as-text/content, without
   clients nor projects, whose hero declares a fictional ironworker's title, a one-line tagline
   and her stack as a single text, 'Laiton, Acier', rather than a list. Its folder name avoids
   the words hero, stack and list, which the error-message assertion looks for, and the
   language codes. */
export const SITE_WITH_A_HERO_STACK_AS_A_TEXT = testSite('materials-as-text');

/* The example site's French home page writes its hero title as a single text: this site replaces
   that home page with the one of tests/fixtures/two-trades-heading/content, without clients nor
   projects, whose hero declares a fictional watchmaker's title as a list of two texts,
   ['Horloger', 'Graveur'], rather than a single text, with a valid tagline and stack. Its folder
   name avoids the words hero, title and text, which the error-message assertion looks for, and
   the language codes. */
export const SITE_WITH_A_HERO_TITLE_AS_A_LIST = testSite('two-trades-heading');

/* The example site's French home page has a hero whose every button has a
   single destination: this site replaces that home page with the one of
   tests/fixtures/button-with-two-destinations/content, whose second button
   has a label and declares both url = '#contact' and pageRef = '/work',
   two valid destinations. */
export const SITE_WITH_A_BUTTON_WITH_URL_AND_PAGE_REF = testSite('button-with-two-destinations');

/* The example site's French home page has a hero whose every button has a single
   destination: these sites replace that home page with the one of
   tests/fixtures/address-and-unfilled-target/content, whose second button has a label and
   declares both url = '#contact' and pageRef = '', an empty text, and with the one of
   tests/fixtures/address-and-false-target/content, whose second button declares both
   url = '#contact' and pageRef = false: two pageRef values that Hugo reads as false. Their
   folder names avoid the words url, pageRef, both and one, which the error-message assertion
   looks for. */
export const SITE_WITH_A_BUTTON_WITH_URL_AND_EMPTY_PAGE_REF = testSite('address-and-unfilled-target');
export const SITE_WITH_A_BUTTON_WITH_URL_AND_FALSE_PAGE_REF = testSite('address-and-false-target');

/* The example site's French home page has a hero whose every pageRef is a
   text, a page reference: these sites replace that home page with the one of
   tests/fixtures/table-as-button-target/content, whose first button declares
   a table, pageRef = { path = '/work' }, and with the one of
   tests/fixtures/number-as-button-target/content, whose first button
   declares a number, pageRef = 42. Their folder names also avoid the words
   pageRef and page reference, which the error-message assertion looks for,
   and hero, whose error messages are counted. */
export const SITE_WITH_A_PAGE_REF_AS_TABLE = testSite('table-as-button-target');
export const SITE_WITH_A_PAGE_REF_AS_NUMBER = testSite('number-as-button-target');

/* The example site's French home page has a hero whose every pageRef is a text, a page
   reference: these sites replace that home page with the one of
   tests/fixtures/empty-table-as-button-target/content, whose first button declares an empty
   table, pageRef = {}, of tests/fixtures/empty-list-as-button-target/content, an empty list,
   pageRef = [], of tests/fixtures/zero-as-button-target/content, the number zero, pageRef = 0,
   and of tests/fixtures/false-as-button-target/content, the boolean false, pageRef = false:
   four values that are not texts and that Hugo reads as false. Their folder names also avoid
   the words pageRef and page reference, which the error-message assertion looks for, and
   hero, whose error messages are counted. */
export const SITE_WITH_A_PAGE_REF_AS_AN_EMPTY_TABLE = testSite('empty-table-as-button-target');
export const SITE_WITH_A_PAGE_REF_AS_AN_EMPTY_LIST = testSite('empty-list-as-button-target');
export const SITE_WITH_A_PAGE_REF_AS_ZERO = testSite('zero-as-button-target');
export const SITE_WITH_A_PAGE_REF_AS_FALSE = testSite('false-as-button-target');

/* The example site's French home page has a hero whose every pageRef is written without
   whitespace around it: these sites replace that home page with the one of
   tests/fixtures/button-target-with-trailing-space/content, whose first button declares
   pageRef = '/work ', with a trailing space, and with the one of
   tests/fixtures/button-target-with-leading-tab/content, whose first button declares
   pageRef = "\t/work", with a leading tab: '/work' exists, but Hugo does not trim the
   whitespace. Their folder names avoid the word whitespace, which the error-message assertion
   looks for, and hero, whose error messages are counted. */
export const SITE_WITH_A_PAGE_REF_WITH_A_TRAILING_SPACE = testSite('button-target-with-trailing-space');
export const SITE_WITH_A_PAGE_REF_WITH_A_LEADING_TAB = testSite('button-target-with-leading-tab');

/* The example site's French home page has a hero whose every pageRef names a page: this site
   replaces that home page with the one of tests/fixtures/button-target-of-spaces-only/content,
   whose first button declares pageRef = " \t ", a space, a tab and a space, and nothing else.
   Its folder name avoids the words empty and blank, which the error-message assertion looks
   for, and hero, whose error messages are counted. */
export const SITE_WITH_A_WHITESPACE_ONLY_PAGE_REF = testSite('button-target-of-spaces-only');

/* The example site's French home page has a hero whose every pageRef names a page: this site
   replaces that home page with the one of tests/fixtures/button-target-left-unfilled/content,
   whose first button declares pageRef = '', an empty text. Its folder name avoids the words
   empty and blank, which the error-message assertion looks for, and hero, whose error messages
   are counted. */
export const SITE_WITH_AN_EMPTY_PAGE_REF = testSite('button-target-left-unfilled');

/* The component catalog: the example site, plus the pages of
   tests/fixtures/catalog/content, each of which places one component of the
   theme on its own, as raw HTML (allowed by tests/fixtures/catalog/hugo.toml).
   /fr/scramble-text/ holds a single <scramble-text> whose text is
   "Échappement". */
export const CATALOG_SITE = testSite('catalog');

/* The example site's French home page has a hero with a title, displayed
   after the author name: this site replaces that home page with the one of
   tests/fixtures/untitled-hero/content, whose hero has a tagline but no
   title, so that its main heading holds the author name only. */
export const SITE_WITH_A_HERO_WITHOUT_TITLE = testSite('untitled-hero');

/* The example site's default language is French, which also has the
   smallest weight: this site makes English the default language (see
   tests/fixtures/english-by-default/hugo.toml), while keeping the weights
   fr = 1 and en = 2, so that the default language is the heaviest one. */
export const SITE_WITH_ENGLISH_BY_DEFAULT = testSite('english-by-default');

/* The example site's French main menu has three short links, which fit on a
   single line even in a 320 px wide window: this site replaces that menu
   with six links, "Accueil", "Réalisations", "Parcours", "Compétences",
   "Publications" and "Contact", too long for a single line at 320 px (see
   tests/fixtures/long-menu/hugo.toml). */
export const SITE_WITH_A_LONG_MENU = testSite('long-menu');

/* The example site's French home page declares five clients: this site
   replaces that home page with the one of
   tests/fixtures/other-clients/content, without a hero, which declares
   three other fictional clients, in an order that is not alphabetical:
   "Reliure Marchetti", "Atelier Bonnefoy", "Librairie Castagne". */
export const SITE_WITH_OTHER_CLIENTS = testSite('other-clients');

/* The example site's French home page declares five clients: this site
   replaces that home page with the one of
   tests/fixtures/single-short-client/content, without a hero, which declares
   a single fictional client with a three-letter name, "Oko". */
export const SITE_WITH_A_SINGLE_SHORT_CLIENT = testSite('single-short-client');

/* The example site's French home page declares five clients with names of
   14 to 19 characters: this site replaces that home page with the one of
   tests/fixtures/long-client-names/content, without a hero, which declares
   three fictional clients with names of 36 to 40 characters,
   "Manufacture de porcelaine Vercors-Aubrac", "Fonderie Castellane et fils
   associés" and "Ateliers réunis de lutherie Sainte-Odile", wider together
   than the band on a phone and on a 1280 px desktop. */
export const SITE_WITH_LONG_CLIENT_NAMES = testSite('long-client-names');

/* The example site's French home page has a hero followed by a client band:
   this site replaces that home page with the one of
   tests/fixtures/hero-without-clients/content, with the same hero but
   without params.clients, so that its first screen holds the hero alone. */
export const SITE_WITH_A_HERO_WITHOUT_CLIENTS = testSite('hero-without-clients');

/* The example site's French home page declares five clients whose names
   are made of short words: this site replaces that home page with the one
   of tests/fixtures/one-word-client-name/content, without a hero, which
   declares two fictional clients, "Kunstschmiedewerkstattgenossenschaft",
   a single word of 36 letters, without space or hyphen, wider than the
   band of a 320 px phone, and "Atelier Bonnefoy". */
export const SITE_WITH_A_ONE_WORD_CLIENT_NAME = testSite('one-word-client-name');

/* The example site's French home page declares its clients as a list: this
   site replaces that home page with the one of
   tests/fixtures/text-instead-of-list/content, without a hero, whose
   params.clients is a text, 'Maison Delorme', instead of a list of names. Its
   folder name avoids the word clients, which the error-message assertion
   looks for. */
export const SITE_WITH_CLIENTS_AS_TEXT = testSite('text-instead-of-list');

/* The example site's English home page declares its clients as a list: this site replaces that
   home page with the one of tests/fixtures/english-home-lone-name/content, without a hero, whose
   params.clients is a text, 'Maison Delorme', instead of a list of names. The example site's
   French home page is unchanged. Its folder name avoids the words clients and list and the
   language codes, which the error-message assertions look for. */
export const SITE_WITH_AN_ENGLISH_HOME_WITH_CLIENTS_AS_TEXT = testSite('english-home-lone-name');

/* The example site's French home page declares its clients as a list of
   names: this site replaces that home page with the one of
   tests/fixtures/map-instead-of-name/content, without a hero, whose
   params.clients is a list, as expected, but whose second entry is a table,
   { name = 'Maison Delorme' }, instead of a name, and so is its fourth,
   { name = 'Librairie Vasseur' }. Its folder name avoids the word clients,
   which the error-message assertion looks for. */
export const SITE_WITH_A_CLIENT_AS_MAP = testSite('map-instead-of-name');

/* The example site's French home page declares its clients as a list of
   names: this site replaces that home page with the one of
   tests/fixtures/empty-name/content, without a hero, whose params.clients
   is a list of texts, as expected, but whose second entry is an empty
   text, '', instead of a name. Its folder name avoids the word clients,
   which the error-message assertion looks for. */
export const SITE_WITH_AN_EMPTY_CLIENT_NAME = testSite('empty-name');

/* Same as SITE_WITH_AN_EMPTY_CLIENT_NAME, with the home page of
   tests/fixtures/whitespace-only-name/content, whose third entry, after
   two names, is a text made of three spaces only, '   ', instead of a
   name. */
export const SITE_WITH_A_WHITESPACE_ONLY_CLIENT_NAME = testSite('whitespace-only-name');

/* Same as SITE_WITH_CLIENTS_AS_TEXT, with the home page of
   tests/fixtures/empty-text-instead-of-names/content, whose params.clients is an empty text, '',
   instead of a list of names, and with that of tests/fixtures/false-instead-of-names/content,
   whose params.clients is the boolean false. Their folder names avoid the words clients and list
   and the language codes, which the error-message assertions look for. */
export const SITE_WITH_CLIENTS_AS_AN_EMPTY_TEXT = testSite('empty-text-instead-of-names');
export const SITE_WITH_CLIENTS_AS_FALSE = testSite('false-instead-of-names');

/* The example site's French home page declares its clients under [params]: this site replaces
   that home page with the one of tests/fixtures/clientele-in-the-banner/content, whose hero is
   well filled in but whose clients key, a list of two names, is written after the [params.hero]
   header, under the hero's stack, so that TOML puts it in params.hero.clients instead of
   params.clients. Its folder name avoids the words clients, params, hero and before and the
   language codes, which the error-message assertions look for. */
export const SITE_WITH_CLIENTS_UNDER_THE_HERO = testSite('clientele-in-the-banner');

/* The example site's French home page features four projects: this site
   replaces that home page with the one of
   tests/fixtures/other-projects/content, without a hero nor clients, which
   features three other fictional projects, added under work/, in an
   order that is neither alphabetical nor reverse alphabetical: "Coucou de
   la Forêt-Noire", "Baromètre à mercure", "Chronomètre de marine". The
   barometer's page declares a title and a description only, without role,
   years nor stack. The marine chronometer has no detail page: its page
   declares [build] render = 'never', so that Hugo publishes nothing at
   /fr/realisations/chronometre-marine/. */
export const SITE_WITH_OTHER_PROJECTS = testSite('other-projects');

/* The example site's French home page features projects of the work/
   section, where featured projects must live: this site replaces that home
   page with the one of tests/fixtures/entries-in-another-section/content,
   without a hero nor clients, which features a single fictional project,
   'creations/pendule-de-voyage', added in another section, creations/,
   titled "Créations" and published at /fr/creations/. The example
   site's work/ section is still built. */
export const SITE_WITH_PROJECTS_IN_ANOTHER_SECTION = testSite('entries-in-another-section');

/* The example site's French home page features only projects whose pages
   exist: this site replaces that home page with the one of
   tests/fixtures/featured-ref-without-page/content, without a hero nor
   clients, which features an existing project, 'work/restauration-pendule',
   then 'work/sablier-introuvable', a page that does not exist. Its folder
   name avoids that slug, which the error-message assertion looks for. */
export const SITE_WITH_A_FEATURED_PROJECT_NOT_FOUND = testSite('featured-ref-without-page');

/* The example site's featured projects each set their own [build] options, if any: this site
   replaces the French home page with the one of
   tests/fixtures/section-without-detail-pages/content, without a hero nor clients, which
   features the example site's 'work/restauration-pendule', then "Régulateur de parquet",
   added in another section, esquisses/. That project's page sets no [build] options of its own:
   its section's _index.md declares [cascade.build] render = 'never', so that Hugo publishes
   nothing at /fr/esquisses/regulateur-de-parquet/. */
export const SITE_WITH_A_SECTION_WITHOUT_DETAIL_PAGES = testSite('section-without-detail-pages');

/* The example site's featured projects all have a published page: this site replaces the French
   home page with the one of tests/fixtures/entries-without-published-pages/content, without a
   hero nor clients, which features "Horloge comtoise", the example site's
   'work/restauration-pendule', then "Sablier de marine", both added under work/. Neither
   added project has a published page: the clock's declares [build] render = 'link', so that Hugo
   gives it an address, /fr/realisations/horloge-comtoise/, but publishes nothing there; the
   hourglass's declares [build] render = false, so that it has no address at all. */
export const SITE_WITH_PROJECTS_WITHOUT_PUBLISHED_PAGES = testSite('entries-without-published-pages');

/* The example site's featured projects all live in a section, work/, where featured projects
   must live: this site replaces the French home page with the one of
   tests/fixtures/entry-at-the-root/content, without a hero nor clients, which features a single
   fictional project, 'pendule-murale', added at the root of the content, outside any section
   (pendule-murale.md). Its folder name avoids that slug, which the error-message assertion looks
   for. */
export const SITE_WITH_A_PROJECT_AT_THE_CONTENT_ROOT = testSite('entry-at-the-root');

/* The example site's featured projects live in a published section, work/: this site replaces
   the French home page with the one of tests/fixtures/unpublished-work-section/content,
   without a hero nor clients, which features a single fictional project, "Pendule œil-de-bœuf",
   added in another section, carnets/, whose _index.md declares [cascade.build] render = 'never':
   neither the section nor its project has a published page, so that Hugo publishes nothing at
   /fr/carnets/. */
export const SITE_WITH_AN_UNPUBLISHED_WORK_SECTION = testSite('unpublished-work-section');

/* Same as SITE_WITH_AN_UNPUBLISHED_WORK_SECTION, with the French home page of
   tests/fixtures/unpublished-section-page/content, which features a single fictional project,
   "Horloge de gare", added in another section, ebauches/, whose _index.md declares a plain
   [build] render = 'never', without cascade: Hugo publishes nothing at /fr/ebauches/, while the
   project's own page is still published, at /fr/ebauches/horloge-de-gare/. */
export const SITE_WITH_AN_UNPUBLISHED_SECTION_PAGE = testSite('unpublished-section-page');

/* The example site's French home page features projects of the work/ section alone, where
   featured projects must live: this site replaces that home page with the one of
   tests/fixtures/entries-in-two-sections/content, without a hero nor clients, which features the
   example site's 'work/restauration-pendule', then 'creations/coucou-de-chalet', added in
   another section, creations/, titled "Créations". Both sections are published, at
   /fr/realisations/ and /fr/creations/. */
export const SITE_WITH_PROJECTS_IN_TWO_SECTIONS = testSite('entries-in-two-sections');

/* The example site's French home page features its projects as a list of page references: this
   site replaces that home page with the one of tests/fixtures/single-ref-instead-of-list/content,
   without a hero nor clients, whose params.work is a text, 'work/restauration-pendule' (an
   existing page of the example site), instead of a list. Its folder name avoids the word work,
   which the error-message assertion looks for. */
export const SITE_WITH_WORK_AS_TEXT = testSite('single-ref-instead-of-list');

/* The example site's English home page features its projects as a list of page references: this
   site replaces that home page with the one of tests/fixtures/english-home-single-ref/content,
   without a hero nor clients, whose params.work is a text, 'work/restauration-pendule',
   instead of a list. The example site's French home page is unchanged. Its folder name avoids the
   words projects and list and the language codes, which the error-message assertions look for. */
export const SITE_WITH_AN_ENGLISH_HOME_WITH_WORK_AS_TEXT = testSite('english-home-single-ref');

/* Same as SITE_WITH_WORK_AS_TEXT, with the home page of
   tests/fixtures/empty-text-instead-of-list/content, whose params.work is an empty text, '',
   instead of a list. */
export const SITE_WITH_WORK_AS_AN_EMPTY_TEXT = testSite('empty-text-instead-of-list');

/* Same as SITE_WITH_WORK_AS_TEXT, with the home page of
   tests/fixtures/false-instead-of-list/content, whose params.work is the boolean false
   instead of a list. */
export const SITE_WITH_WORK_AS_FALSE = testSite('false-instead-of-list');

/* The example site's French home page features its projects as a list of page references: this
   site replaces that home page with the one of tests/fixtures/table-instead-of-ref/content,
   without a hero nor clients, whose params.work is a list (so the check that work is a
   list lets it through) of 'work/restauration-pendule', then a table,
   { path = 'work/restauration-pendule' }, instead of a page reference, then
   'work/montre-grande-complication', then another table,
   { path = 'work/montre-grande-complication' }. Its folder name avoids the word work,
   which the error-message assertion looks for. */
export const SITE_WITH_A_FEATURED_PROJECT_AS_MAP = testSite('table-instead-of-ref');

/* The example site's French home page features its projects as a list of page references: this
   site replaces that home page with the one of tests/fixtures/empty-ref/content, without a hero
   nor clients, whose params.work is a list of texts, as expected, of
   'work/restauration-pendule', then an empty text, '', instead of a page reference. Its folder
   name avoids the word work, which the error-message assertion looks for. */
export const SITE_WITH_AN_EMPTY_FEATURED_PROJECT_REF = testSite('empty-ref');

/* Same as SITE_WITH_AN_EMPTY_FEATURED_PROJECT_REF, with the home page of
   tests/fixtures/whitespace-only-ref/content, whose third entry, after
   'work/restauration-pendule' and 'work/montre-grande-complication', is a text made of
   three spaces only, '   ', instead of a page reference. */
export const SITE_WITH_A_WHITESPACE_ONLY_FEATURED_PROJECT_REF = testSite('whitespace-only-ref');

/* Same as SITE_WITH_AN_EMPTY_FEATURED_PROJECT_REF, with the home page of
   tests/fixtures/padded-ref/content, whose two entries reference existing pages of the example
   site but with whitespace Hugo does not trim: a trailing space, 'work/restauration-pendule ',
   then a leading tab, "\twork/montre-grande-complication". Its folder name avoids the word
   whitespace, which the error-message assertion looks for. */
export const SITE_WITH_FEATURED_PROJECT_REFS_PADDED_WITH_WHITESPACE = testSite('padded-ref');

/* The example site's home pages feature only projects translated in their own language: this site
   replaces the French home page with the one of tests/fixtures/english-only-project/content,
   without a hero nor clients, which features the example site's 'work/restauration-pendule',
   then 'work/carillon-westminster', a fictional project, "Westminster chime", added under
   work/ in English only (carillon-westminster.en.md, without a French page). */
export const SITE_WITH_A_FRENCH_HOME_FEATURING_AN_ENGLISH_ONLY_PROJECT = testSite('english-only-project');

/* The other way round: this site replaces the English home page with the one of
   tests/fixtures/french-only-project/content, without a hero nor clients, which features the
   example site's 'work/restauration-pendule', then 'work/horloge-morbier', a fictional
   project, "Horloge de Morbier", added under work/ in French only (horloge-morbier.md, without
   an English page). The example site's French home page is unchanged. */
export const SITE_WITH_AN_ENGLISH_HOME_FEATURING_A_FRENCH_ONLY_PROJECT = testSite('french-only-project');

/* The example site's French home page features only published projects: this site replaces that
   home page with the one of tests/fixtures/draft-ref/content, without a hero nor clients, which
   features the example site's 'work/restauration-pendule', then 'work/pendule-portique', a
   fictional project, "Pendule portique", added under work/ in French only, whose page declares
   draft = true: the production build leaves it out. Its folder name avoids that slug and the
   French words for a draft, a future date and an expired page, which the error-message assertions
   look for. */
export const SITE_WITH_A_DRAFT_FEATURED_PROJECT = testSite('draft-ref');

/* The example site's featured projects declare roles, descriptions and stacks made of short
   words: this site replaces the French home page with the one of
   tests/fixtures/long-project-words/content, without a hero nor clients, which features the
   example site's 'work/restauration-pendule', then "Pendule aux mots longs", a fictional
   project added under work/ in French only, whose role, description and stack each hold a
   single word, without a hyphen nor a space, wider than a phone-sized card. */
export const SITE_WITH_LONG_PROJECT_WORDS = testSite('long-project-words');

/* The example site's featured projects all declare years: this site replaces the French home
   page with the one of tests/fixtures/long-project-title-without-years/content, without a hero
   nor clients, which features the example site's 'work/restauration-pendule', then a
   fictional project added under work/ in French only, whose page declares no years, and a
   title and a description that each hold a single word, without a hyphen nor a space, wider
   than a phone-sized card. */
export const SITE_WITH_A_LONG_PROJECT_TITLE_WITHOUT_YEARS = testSite('long-project-title-without-years');

/* The example site's featured projects set no [build] options: this site replaces the French home
   page with the one of tests/fixtures/unusual-render-values/content, without a hero nor clients,
   which features "Horloge à poids", "Pendulette d’officier", "Montre de gousset" and "Carillon de
   bureau", all added under work/ in French only. The first page declares [build] render =
   'Always', capitalised, the second [build] render = 'nevr', a typo: Hugo recognises neither and
   treats a value it does not recognise as 'always', so that it publishes both pages, at
   /fr/realisations/horloge-a-poids/ and /fr/realisations/pendulette-officier/. The third declares [build]
   render = 0, an integer, which Hugo reads as 'never': it publishes nothing at
   /fr/realisations/montre-gousset/. The fourth declares [build] render = 'false', a quoted string
   rather than the boolean: Hugo does not recognise it either, and publishes the page at
   /fr/realisations/carillon-de-bureau/. */
export const SITE_WITH_UNUSUAL_RENDER_VALUES = testSite('unusual-render-values');

/* The example site's featured projects declare no custom param named build: this site replaces
   the French home page with the one of tests/fixtures/build-param-as-text/content, without a hero
   nor clients, which features the example site's 'work/restauration-pendule', then "Pendule
   squelette", a fictional project added under work/ in French only, whose page sets no [build]
   options but declares, under [params], a custom param build = '2020', a text. Hugo publishes that
   page as any other, at /fr/realisations/pendule-squelette/. */
export const SITE_WITH_A_BUILD_PARAM_AS_TEXT = testSite('build-param-as-text');

/* Same as SITE_WITH_A_BUILD_PARAM_AS_TEXT, for the English home page: this site replaces that home
   page with the one of tests/fixtures/english-home-year-param/content, without a hero nor clients,
   which features the example site's 'work/restauration-pendule', then "Skeleton clock", a
   fictional project added under work/ in English only, whose page sets no [build] options but
   declares, under [params], a custom param build = '2020', a text. The example site's French home
   page is unchanged. Its folder name avoids the word build and the language codes, which the
   error-message assertions look for. */
export const SITE_WITH_AN_ENGLISH_HOME_FEATURING_A_BUILD_PARAM_AS_TEXT = testSite('english-home-year-param');

/* The example site's featured projects declare their stack as a list: this site replaces the
   French home page with the one of tests/fixtures/card-materials-as-text/content, without a hero
   nor clients, which features the example site's 'work/restauration-pendule', then "Lanterne
   forgée", a fictional project added under work/ in French only, whose page writes, under
   [params], its stack as a single text, stack = 'Laiton, Acier', rather than a list. Its folder
   name avoids the words stack, list and projects, and the language codes, which the
   error-message assertions look for. */
export const SITE_WITH_A_PROJECT_STACK_AS_A_TEXT = testSite('card-materials-as-text');

/* The example site's French home page features only project pages: this site replaces that home
   page with the one of tests/fixtures/self-ref/content, without a hero nor clients, whose
   params.work is a list of texts, as expected, of 'work/restauration-pendule', then '/', a
   reference to the home page itself, which exists but is no work entry. Its folder name avoids the
   word work, which the error-message assertion looks for. */
export const SITE_WITH_THE_HOME_PAGE_AS_FEATURED_PROJECT = testSite('self-ref');

/* Same as SITE_WITH_THE_HOME_PAGE_AS_FEATURED_PROJECT, with the home page of
   tests/fixtures/dot-self-ref/content, whose second entry is '.', the current page, that is the
   home page itself, rather than '/'. */
export const SITE_WITH_THE_HOME_PAGE_AS_FEATURED_PROJECT_WRITTEN_AS_A_DOT = testSite('dot-self-ref');

/* The example site's French home page features only project pages: this site replaces that home
   page with the one of tests/fixtures/section-ref/content, without a hero nor clients, whose
   params.work is a list of texts, as expected, of 'work/restauration-pendule', then
   'work', a reference to the example site's work section itself, which exists but is a
   section page, no work entry. Its folder name avoids the word work, which the error-message
   assertion looks for. */
export const SITE_WITH_A_SECTION_AS_FEATURED_PROJECT = testSite('section-ref');

/* The example site disables the taxonomy and term kinds, which the theme itself does not: this
   site enables them again (tests/fixtures/taxonomy-refs/hugo.toml), with Hugo's default tags
   taxonomy, adds under work/, in French only, a fictional project, "Pendule étiquetée", that
   carries the tag 'horlogerie', and replaces the French home page with the one of
   tests/fixtures/taxonomy-refs/content, without a hero nor clients, whose params.work is a
   list of texts, as expected, of 'work/restauration-pendule', then 'tags/horlogerie', a
   reference to the page of that tag, a taxonomy term page, then 'tags', a reference to the page
   listing every tag, a taxonomy page: both exist, but neither is a work entry. Its folder name
   avoids the word work, which the error-message assertion looks for. */
export const SITE_WITH_TAXONOMY_PAGES_AS_FEATURED_PROJECTS = testSite('taxonomy-refs');

/* The example site's French home page features only project pages: this site replaces that home
   page with the one of tests/fixtures/error-page-ref/content, without a hero nor clients, whose
   params.work is a list of texts, as expected, of 'work/restauration-pendule', then '/404',
   a reference to the site's 404 page, which Hugo creates even without a 404 template, so that it
   exists, but is no work entry. Its folder name avoids the word work and the number 404, which
   the error-message assertions look for. */
export const SITE_WITH_THE_404_PAGE_AS_FEATURED_PROJECT = testSite('error-page-ref');

/* The example site's French home page has a hero whose every button leads to a published page or
   to an address: this site replaces that home page with the one of
   tests/fixtures/never-rendered-ref/content, whose first button declares pageRef =
   '/atelier-ferme', and adds that page, which exists but declares [build] render = 'never', so
   that Hugo publishes nothing for it. Its folder name and that page reference avoid the French
   word for published, which the error-message assertion looks for. */
export const SITE_WITH_A_PAGE_REF_TO_AN_UNPUBLISHED_PAGE = testSite('never-rendered-ref');

/* Same home page replacement, from tests/fixtures/link-rendered-ref/content, whose first button
   declares pageRef = '/atelier-vitrine', and adds that page, which declares
   [build] render = 'link': Hugo gives it an address, but writes no page there. Its folder name and
   that page reference avoid the French word for published, which the error-message assertion
   looks for. */
export const SITE_WITH_A_PAGE_REF_TO_A_LINK_ONLY_PAGE = testSite('link-rendered-ref');

/* The example site's English home page features only project pages, each as a page reference:
   this site replaces that home page with the one of tests/fixtures/english-home-bad-entries/content,
   without a hero nor clients, whose params.work is a list (so the check that work is a list
   lets it through) of four bad entries, one of each kind: a table,
   { path = 'work/restauration-pendule' }, instead of a page reference, as entry 1; an empty
   text, '', as entry 2; 'work/montre-grande-complication ', an existing page with a trailing
   space Hugo does not trim, as entry 3; and 'work', the work section itself, which exists
   but is no work entry, as entry 4. The example site's French home page is unchanged. Its folder name
   avoids the words work and whitespace and the language codes, which the error-message
   assertions look for. */
export const SITE_WITH_AN_ENGLISH_HOME_FEATURING_BAD_ENTRIES = testSite('english-home-bad-entries');

/* The example site's French home page features its projects under [params]: this site replaces
   that home page with the one of tests/fixtures/featured-list-in-the-banner/content, without
   clients, whose work key is written after the [params.hero] header, under the hero's title,
   so that TOML puts it in params.hero.work instead of params.work. Its folder name avoids
   the words work, params, hero and before, which the error-message assertions look for. */
export const SITE_WITH_WORK_UNDER_THE_HERO = testSite('featured-list-in-the-banner');

/* The example site's English home page has a hero whose every button is well filled in: this site
   replaces that home page with the one of tests/fixtures/english-home-bad-buttons/content, whose
   seven hero buttons are each filled in wrong, one of each kind: a pageRef that is a table,
   { path = '/work' }; an empty pageRef, ''; a pageRef with a trailing space, '/work ';
   pageRef = '/shut-workshop', a page of the same fixture that exists but declares
   [build] render = 'never'; both url = '#contact' and pageRef = '/work'; a label but neither
   url nor pageRef; and url = '#contact' but no label. The example site's French home page is
   unchanged. Its folder name and that page reference avoid the words label, author, url,
   published and whitespace and the language codes, which the error-message assertions look
   for. */
export const SITE_WITH_AN_ENGLISH_HOME_WITH_BAD_BUTTONS = testSite('english-home-bad-buttons');

/* The example site's French home page has a hero whose two buttons are well filled in: these
   sites replace that home page with one whose bad button is at the other position than in the
   fixtures above, the other button being well filled in. The second button is the bad one in
   tests/fixtures/table-as-second-target/content, whose pageRef is a table,
   { path = '/work' }; in tests/fixtures/second-target-left-unfilled/content, an empty
   pageRef, ''; in tests/fixtures/second-target-with-trailing-space/content, a pageRef with a
   trailing space, '/work '; and in tests/fixtures/second-target-never-rendered/content,
   pageRef = '/atelier-clos', a page of the same fixture that exists but declares
   [build] render = 'never'. The first button is the bad one in
   tests/fixtures/first-with-two-destinations/content, with both url = '#contact' and
   pageRef = '/work'; in tests/fixtures/first-without-destination/content, with a label but
   neither url nor pageRef; and in tests/fixtures/first-button-unnamed/content, with
   pageRef = '/work' but no label. Their folder names and that page reference avoid the
   words label, author, url, published and whitespace, which the error-message assertions look
   for, and the word button followed by a number, which the position assertion looks for. */
export const SITE_WITH_A_PAGE_REF_AS_TABLE_ON_THE_SECOND_BUTTON = testSite('table-as-second-target');
export const SITE_WITH_AN_EMPTY_PAGE_REF_ON_THE_SECOND_BUTTON = testSite('second-target-left-unfilled');
export const SITE_WITH_A_PAGE_REF_WITH_A_TRAILING_SPACE_ON_THE_SECOND_BUTTON = testSite(
  'second-target-with-trailing-space',
);
export const SITE_WITH_A_PAGE_REF_TO_AN_UNPUBLISHED_PAGE_ON_THE_SECOND_BUTTON =
  testSite('second-target-never-rendered');
export const SITE_WITH_A_FIRST_BUTTON_WITH_URL_AND_PAGE_REF = testSite('first-with-two-destinations');
export const SITE_WITH_A_FIRST_BUTTON_WITHOUT_DESTINATION = testSite('first-without-destination');
export const SITE_WITH_A_FIRST_BUTTON_WITHOUT_LABEL = testSite('first-button-unnamed');

/* The example site's French home page writes its hero buttons as a list of tables,
   [[params.hero.actions]]: these sites replace that home page with one whose buttons are not a
   list. In tests/fixtures/named-button-tables/content, its two buttons are named tables,
   [params.hero.actions.a] and [params.hero.actions.b]; in tests/fixtures/lone-button-table/content,
   its only button is written [params.hero.actions], with single brackets, a table. Their folder
   names avoid the word hero, whose error messages are counted, and the table name the
   error-message assertion looks for. */
export const SITE_WITH_HERO_BUTTONS_AS_NAMED_TABLES = testSite('named-button-tables');
export const SITE_WITH_A_HERO_BUTTON_AS_A_SINGLE_TABLE = testSite('lone-button-table');

/* Same as SITE_WITH_A_HERO_BUTTON_AS_A_SINGLE_TABLE, with the home page of
   tests/fixtures/empty-text-instead-of-links/content, whose hero declares actions = '', an empty
   text, instead of a list of tables, and with that of
   tests/fixtures/false-instead-of-links/content, whose hero declares actions = false. Their
   folder names avoid the word hero, whose error messages are counted, the table name the
   error-message assertion looks for and the language codes. */
export const SITE_WITH_HERO_BUTTONS_AS_AN_EMPTY_TEXT = testSite('empty-text-instead-of-links');
export const SITE_WITH_HERO_BUTTONS_AS_FALSE = testSite('false-instead-of-links');

/* The example site's French home page declares its clients and projects under [params]: this site
   replaces that home page with the one of tests/fixtures/lists-under-the-links/content, without
   [params] table, whose hero is well filled in, with two well filled-in buttons, but whose
   clients key, a list of two names, is written under the first [[params.hero.actions]] header,
   and whose work key, a list of two of the example site's projects, under the second one, so
   that TOML puts them in the first and second buttons' tables instead of params.clients and
   params.work. Its folder name avoids the words button, clients, work, params, hero and
   before and the language codes, which the error-message assertions look for. */
export const SITE_WITH_CLIENTS_AND_WORK_UNDER_HERO_BUTTONS = testSite('lists-under-the-links');

/* The example site's French home page writes its hero buttons as a list of tables: this site
   replaces that home page with the one of tests/fixtures/link-written-without-braces/content,
   without clients nor projects, whose hero buttons are a TOML array written inline, actions = [...],
   whose first entry is a well filled-in button, an inline table with a label and
   pageRef = '/work', and whose second entry is a mere text, 'Contact', rather than a table. Its
   folder name avoids the words button, hero, table, must and be, the numbers and the language
   codes, which the error-message assertions look for. */
export const SITE_WITH_A_TEXT_AS_THE_SECOND_HERO_BUTTON = testSite('link-written-without-braces');

/* The example site's French home page gives each hero button a url or a pageRef that is a text:
   this site replaces that home page with the one of tests/fixtures/address-as-figure-or-dict/content,
   without clients nor projects, whose hero has three buttons, written [[params.hero.actions]], each
   with a label: the first is well filled in, with pageRef = '/work'; the second declares a
   number, url = 42; the third a table, url = { href = '/contact' }. Its folder name avoids the
   words button, hero, url, text, must and be, the numbers and the language codes, which the
   error-message assertions look for. */
export const SITE_WITH_HERO_BUTTON_URLS_AS_A_NUMBER_AND_A_TABLE = testSite('address-as-figure-or-dict');

/* The example site's French home page gives each hero button a label that is a text: this site
   replaces that home page with the one of tests/fixtures/caption-as-figure-or-dict/content,
   without clients nor projects, whose hero has three buttons, written [[params.hero.actions]],
   each with a destination that is a text: the first is well filled in, with label = 'Voir les
   réalisations' and pageRef = '/work'; the second declares a number, label = 42, with
   url = 'tel:+33100000000'; the third a table, label = { text = 'Contact' }, with
   url = '/contact/'. Its folder name avoids the words button, hero, label, text, must and be, the
   numbers and the language codes, which the error-message assertions look for. */
export const SITE_WITH_HERO_BUTTON_LABELS_AS_A_NUMBER_AND_A_TABLE = testSite('caption-as-figure-or-dict');

/* The example site's French home page gives each hero button a label without whitespace at its
   ends: this site replaces that home page with the one of
   tests/fixtures/caption-with-blank-edges/content, without clients nor projects, whose hero has
   three buttons, written [[params.hero.actions]], each with a destination that is a text: the
   first is well filled in, with label = 'Voir les paniers' and pageRef = '/work'; the second
   declares a label with a leading space, label = ' Voir les réalisations', with
   url = 'tel:+33100000000'; the third a label with a trailing space, label = 'Contact ', with
   url = '/contact/'. Its folder name avoids the words button, hero, label, whitespace, start and
   end, the numbers and the language codes, which the error-message assertions look for. */
export const SITE_WITH_HERO_BUTTON_LABELS_WITH_A_LEADING_AND_A_TRAILING_SPACE = testSite('caption-with-blank-edges');

/* The example site's French home page gives each hero button a label a visitor can read: this
   site replaces that home page with the one of tests/fixtures/caption-of-spaces-only/content,
   whose hero has two buttons, written [[params.hero.actions]], each with a destination that is a
   text: the first is well filled in, with label = 'Voir les réalisations' and pageRef = '/work';
   the second declares label = " \t ", a space, a tab and a space, with url = '#contact'. Its
   folder name avoids the words button, hero, label, empty, blank, whitespace, the numbers and the
   language codes, which the error-message assertions look for. */
export const SITE_WITH_A_SECOND_HERO_BUTTON_WITH_A_WHITESPACE_ONLY_LABEL = testSite('caption-of-spaces-only');

/* The example site's English home page writes its hero tagline as a list of texts and its hero
   buttons as a list of tables, [[params.hero.actions]]: this site replaces that home page with the
   one of tests/fixtures/english-home-text-and-table/content, whose tagline is a single text,
   'Restoring antique clocks and watches, in Besançon.', and whose only button is written
   [params.hero.actions], with single brackets, a table. The example site's French home page is
   unchanged. Its folder name avoids the words hero, tagline and list, the table name and the
   language codes, which the error-message assertions look for. */
export const SITE_WITH_AN_ENGLISH_HOME_WITH_A_TAGLINE_AND_BUTTONS_NOT_AS_LISTS =
  testSite('english-home-text-and-table');

/* The example site's French home page declares a clockmaker's background: this site replaces that
   home page with the one of tests/fixtures/other-background/content, without a hero, clients nor
   projects, which declares a fictional luthier's background, with other numbers of entries than
   the example site's: three key figures ("15" "Ans d’établi", "120+" "Violons montés", "8"
   "Apprentis formés"), two intro lines and three skill groups ("Facture", "Vernis", "Réglages")
   of two, one and three items. */
export const SITE_WITH_ANOTHER_BACKGROUND = testSite('other-background');

/* The example site's French home page declares every part of its background: this site replaces
   that home page with the one of tests/fixtures/skills-only-background/content, without a hero,
   clients nor projects, whose [params.background] declares only skill groups, a fictional
   potter's: "Tournage" of three items and "Émaillage" of one; no key figures nor intro lines. */
export const SITE_WITH_A_SKILLS_ONLY_BACKGROUND = testSite('skills-only-background');

/* The example site's French home page shows every skill group it declares: this site replaces that
   home page with the one of tests/fixtures/skill-group-for-the-cv-only/content, without a hero,
   clients nor projects, whose [params.background] declares only three skill groups, a fictional
   glassblower's: "Verre soufflé", without cvOnly; "Gestion d’atelier", with cvOnly = true, a group
   that belongs to the CV only; and "Gravure", with cvOnly = false. Each has two items. The CV
   section also gets the `condensed` output format (see
   tests/fixtures/skill-group-for-the-cv-only/hugo.toml): the French CV shows at /fr/cv/ and at
   /fr/cv/condensed.html, both the example site's CV pages. */
export const SITE_WITH_A_SKILL_GROUP_FOR_THE_CV_ONLY = testSite('skill-group-for-the-cv-only');

/* The example site's French home page shows every skill group it declares: this site replaces that
   home page with the one of tests/fixtures/skill-group-with-condensed-false/content, without a
   hero, clients nor projects, whose [params.background] declares only three skill groups, a
   fictional cabinetmaker's: "Ébénisterie", without condensed; "Dorure à la feuille", with
   condensed = false; and "Marqueterie", with condensed = true. Each has two items. */
export const SITE_WITH_A_SKILL_GROUP_WITH_CONDENSED_FALSE = testSite('skill-group-with-condensed-false');

/* The example site's home pages declare no skill group with condensed = false: this site replaces
   the French and English home pages with those of
   tests/fixtures/condensed-cv-leaving-out-a-skill-group/content, without a hero, clients nor
   projects, whose [params.background] declares only three skill groups, a fictional violin maker's:
   in French "Lutherie", without condensed; "Vernissage", with condensed = false; and "Réglage", with
   condensed = true; in English "Violin making", "Varnishing" and "Set-up", the same way. Each has two
   items. The CV section also gets the `condensed` output format (see
   tests/fixtures/condensed-cv-leaving-out-a-skill-group/hugo.toml): the CV of each language shows at
   /<lang>/cv/ and at /<lang>/cv/condensed.html, both the example site's CV pages. */
export const SITE_WITH_A_SKILL_GROUP_LEFT_OUT_OF_THE_CONDENSED_CV = testSite('condensed-cv-leaving-out-a-skill-group');

/* The example site's French home page declares no skill group with condensed = false: this site
   replaces it with the one of tests/fixtures/condensed-cv-leaving-out-every-skill-group/content,
   without a hero, clients nor projects, whose [params.background] declares only two skill groups, a
   fictional bookbinder's, "Reliure" and "Dorure sur cuir", both with condensed = false, two items
   each, and no soft skills. The CV section also gets the `condensed` output format (see
   tests/fixtures/condensed-cv-leaving-out-every-skill-group/hugo.toml): the French CV shows at
   /fr/cv/ and at /fr/cv/condensed.html, both the example site's CV page. */
export const SITE_WITH_EVERY_SKILL_GROUP_LEFT_OUT_OF_THE_CONDENSED_CV = testSite(
  'condensed-cv-leaving-out-every-skill-group',
);

/* The example site's home pages give every skill group items: this site replaces the French and
   English home pages with those of tests/fixtures/cv-skill-groups-without-items/content, without a
   hero, clients nor projects, whose [params.background] declares only four skill groups, a
   fictional tapestry weaver's: in French "Tissage", of two items; "Teinture", with items = [];
   "Restauration", without an items key; and "Cartons", of three items; in English "Weaving",
   "Dyeing", "Restoration" and "Cartoons", the same way. No soft skills. The CV section also gets the
   `condensed` output format (see tests/fixtures/cv-skill-groups-without-items/hugo.toml): the CV of
   each language shows at /<lang>/cv/ and at /<lang>/cv/condensed.html, both the example site's CV
   pages. */
export const SITE_WITH_CV_SKILL_GROUPS_WITHOUT_ITEMS = testSite('cv-skill-groups-without-items');

/* The example site's French home page declares its background intro as lines of one paragraph:
   this site replaces that home page with the one of tests/fixtures/background-paragraphs/content,
   without a hero, clients nor projects, whose [params.background] declares only paragraphs, a
   fictional weaver's three paragraphs of two sentences each; no key figures, intro lines nor skill
   groups. It replaces the English home page the same way, with the weaver's own two English
   paragraphs, different texts from the French ones. */
export const SITE_WITH_BACKGROUND_PARAGRAPHS = testSite('background-paragraphs');

/* The example site's French home page declares its background intro as lines of one paragraph:
   this site replaces that home page with the one of
   tests/fixtures/background-paragraphs-with-other-parts/content, without a hero, clients nor
   projects, whose [params.background] declares a fictional clockmaker's two key figures, three
   paragraphs and six skill groups of eight items each, "Mouvements" first, and no intro lines.
   Its second paragraph holds a web address, a single word, without a hyphen nor a space, wider
   than a phone. Its skill groups make a right column far taller than the
   left one on a wide window. */
export const SITE_WITH_BACKGROUND_PARAGRAPHS_AND_OTHER_PARTS = testSite('background-paragraphs-with-other-parts');

/* The example site's French home page declares every part of its background: this site replaces
   that home page with the one of tests/fixtures/background-without-skills/content, without a hero,
   clients nor projects, whose [params.background] declares a fictional bookbinder's four key
   figures and two long intro lines, and no skill groups. */
export const SITE_WITH_A_BACKGROUND_WITHOUT_SKILLS = testSite('background-without-skills');

/* The example site's French home page declares every part of its background: this site replaces
   that home page with the one of tests/fixtures/empty-background/content, without a hero, clients
   nor projects, whose [params.background] declares its key figures, intro lines and skill groups
   as empty lists, stats = [], intro = [], skills = [], and one key the theme does not know,
   expositions, holding a single fictional entry: nothing the theme displays. */
export const SITE_WITH_AN_EMPTY_BACKGROUND = testSite('empty-background');

/* The example site's French home page declares every part of its background: this site replaces
   that home page with the one of tests/fixtures/cv-only-skills-background/content, without a
   hero, clients nor projects, whose [params.background] declares only a fictional cabinetmaker's
   two skill groups, "Comptabilité d’atelier" and "Formation continue", both with cvOnly = true,
   two items each; no key figures, intro lines nor paragraphs. The CV alone
   shows those groups: the home page has nothing of its background to display. */
export const SITE_WITH_A_CV_ONLY_SKILLS_BACKGROUND = testSite('cv-only-skills-background');

/* The example site's French home page declares every part of its background: this site replaces
   that home page with the one of tests/fixtures/non-condensed-skills-background/content, without a
   hero, clients nor projects, whose [params.background] declares only a fictional gilder's two
   skill groups, "Restauration de cadres" and "Encadrement", both with condensed = false, two items
   each; no key figures, intro lines nor paragraphs. The home page does not show those groups: it
   has nothing of its background to display. */
export const SITE_WITH_A_NON_CONDENSED_SKILLS_BACKGROUND = testSite('non-condensed-skills-background');

/* The example site's French home page declares a background made of short words: this site
   replaces that home page with the one of tests/fixtures/long-background-words/content, without
   a hero, clients nor projects, whose [params.background] declares only a single skill group,
   "Adresses", whose single item is a web address, a single word, without a hyphen nor a space,
   wider than a phone. */
export const SITE_WITH_LONG_BACKGROUND_WORDS = testSite('long-background-words');

/* The example site's French home page declares a background made of short words: this site
   replaces that home page with the one of tests/fixtures/long-intro-and-figure-words/content,
   without a hero, clients nor projects, whose [params.background] declares only a single intro
   line, holding a bindery's name, and a single key figure, "12", whose label is a single word; the
   name and the label are each a single word, without a hyphen nor a space, wider than a phone. */
export const SITE_WITH_LONG_INTRO_AND_FIGURE_WORDS = testSite('long-intro-and-figure-words');

/* The example site's French home page titles its skill groups with short words: this site
   replaces that home page with the one of tests/fixtures/long-skill-group-title/content, without
   a hero, clients nor projects, whose [params.background] declares only a single skill group,
   whose title is a craft's name, a single word, without a hyphen nor a space, wider than a phone,
   and whose single item is a short word, "Engrenages". */
export const SITE_WITH_A_LONG_SKILL_GROUP_TITLE = testSite('long-skill-group-title');

/* The example site's French home page writes its key figures as a list of tables,
   [[params.background.stats]]: this site replaces that home page with the one of
   tests/fixtures/lone-figure-table/content, without a hero, clients nor projects, whose only key
   figure, a fictional blacksmith's ("12" "Ans de forge"), is written [params.background.stats],
   with single brackets, a table rather than a list. Its folder name avoids the words background
   and stats, which the error-message assertion looks for. */
export const SITE_WITH_BACKGROUND_STATS_AS_A_SINGLE_TABLE = testSite('lone-figure-table');

/* The example site's French home page writes its key figures as a list of tables,
   [[params.background.stats]]: this site replaces that home page with the one of
   tests/fixtures/bare-numbers/content, without a hero, clients nor projects, whose background
   declares a fictional cooper's only key figure as a list of texts, stats = ['20'], a bare value
   without a label, rather than a list of tables. Its folder name avoids the words background,
   stats, figure and table, which the error-message assertion looks for. */
export const SITE_WITH_BACKGROUND_STATS_AS_A_LIST_OF_TEXTS = testSite('bare-numbers');

/* The example site's French home page writes each key figure's value starting with a whole number:
   this site replaces that home page with the one of tests/fixtures/number-in-words/content,
   without a hero, clients nor projects, which declares a fictional glassblower's three key
   figures as a list of tables, [[params.background.stats]], the second of which has the value
   'quinze', written in words, between '9' and '300+'. Its folder name avoids the words
   background and figure, and the words "whole number", which the error-message assertion looks
   for. */
export const SITE_WITH_A_KEY_FIGURE_NOT_STARTING_WITH_A_NUMBER = testSite('number-in-words');

/* The example site's French home page writes its skill groups as a list of tables,
   [[params.background.skills]]: this site replaces that home page with the one of
   tests/fixtures/lone-group-table/content, without a hero, clients nor projects, whose only skill
   group, a fictional bookbinder's ("Reliure", of three items), is written
   [params.background.skills], with single brackets, a table rather than a list. Its folder name
   avoids the words background and skills, which the error-message assertion looks for. */
export const SITE_WITH_BACKGROUND_SKILLS_AS_A_SINGLE_TABLE = testSite('lone-group-table');

/* The example site's French home page writes its skill groups as a list of tables,
   [[params.background.skills]]: this site replaces that home page with the one of
   tests/fixtures/bare-crafts/content, without a hero, clients nor projects, whose background
   declares a fictional mechanic's only skill group as a list of texts, skills = ['Mécanique'], a
   bare name without a title nor items, rather than a list of tables. Its folder name avoids the
   words background, skills, group and table, which the error-message assertion looks for. */
export const SITE_WITH_BACKGROUND_SKILLS_AS_A_LIST_OF_TEXTS = testSite('bare-crafts');

/* The example site's French home page writes each skill group's items as a list: this site
   replaces that home page with the one of tests/fixtures/know-how-as-text/content, without a hero,
   clients nor projects, which declares a fictional potter's three skill groups as a list of
   tables, [[params.background.skills]], the second of which ("Émaillage") writes its items as a
   single text, 'Émaux de cendre', rather than a list, between two groups of three items. Its
   folder name avoids the words background, skill, group, items and list, which the error-message
   assertions look for. */
export const SITE_WITH_A_SKILL_GROUP_WHOSE_ITEMS_ARE_A_TEXT = testSite('know-how-as-text');

/* The example site's home pages write no cvOnly in their skill groups: this site replaces both its
   French and its English home pages with those of tests/fixtures/trades-flagged-with-yes-and-one/
   content, without a hero, clients nor projects, whose background declares a fictional
   bookbinder's three skill groups, one of which writes its cvOnly as neither true nor false: the
   second on the French home page, as a text, 'yes', and the third on the English one, as a number,
   1. Its folder name avoids the words background, skill, group and cvOnly, the positions and the
   language codes, which the error-message assertion looks for. */
export const SITE_WITH_SKILL_GROUPS_WHOSE_CV_ONLY_IS_NOT_A_BOOLEAN = testSite('trades-flagged-with-yes-and-one');

/* The example site's home pages write no condensed in their skill groups: this site replaces both
   its French and its English home pages with those of tests/fixtures/staves-marked-with-oui-and-
   nought/content, without a hero, clients nor projects, whose background declares a fictional
   cooper's three skill groups, one of which writes its condensed as neither true nor false: the
   third on the French home page, as a text, 'oui', and the second on the English one, as a number,
   0. Its folder name avoids the words background, skill, group and condensed, the positions and
   the language codes, which the error-message assertion looks for. */
export const SITE_WITH_SKILL_GROUPS_WHOSE_CONDENSED_IS_NOT_A_BOOLEAN = testSite('staves-marked-with-oui-and-nought');

/* The example site's home pages write each skill of a group as a text on its own: this site
   replaces both its French and its English home pages with those of
   tests/fixtures/finishes-in-pairs/content, without a hero, clients nor projects, whose background
   declares a fictional watchmaker's three skill groups, one of which still writes two of its
   skills together, as a list of texts among its items, the former grouped bullet: the second on
   the French home page, [['Anglage', 'Perlage'], 'Dorure'], and the third on the English one,
   after a text. Its folder name avoids the words background, skill, group, text, table and list,
   the positions and the language codes, which the error-message assertion looks for. */
export const SITE_WITH_SKILLS_WRITTEN_TOGETHER_AS_A_LIST = testSite('finishes-in-pairs');

/* The example site's home pages write each skill as a text: this site replaces both its French and
   its English home pages with those of tests/fixtures/veneers-labelled-in-braces/content, without a
   hero, clients nor projects, whose background declares a fictional marquetry maker's three skill
   groups, one of which still writes a skill as a table, the former model, filled as it allowed:
   the second on the French home page, after a text, a table with a name alone,
   { name = 'Frisage' }, and the third on the English one, first, a table with a name, a detail,
   covers and condensed, { name = 'Inlay cutting', detail = '…', covers = ['Walnut'],
   condensed = true }. Its folder name avoids the words background, skill, group, text, table and
   name, the positions and the language codes, which the error-message assertion looks for. */
export const SITE_WITH_A_SKILL_WRITTEN_AS_A_TABLE = testSite('veneers-labelled-in-braces');

/* The education belongs to the CV page's [params], not to the home page's background: this site
   replaces the example site's French home page with the one of tests/fixtures/diploma-as-text/content,
   without a hero, clients nor projects, whose background still declares a fictional luthier's only
   education entry, and as a single text, 'CAP de luthier — École nationale de lutherie, Mirecourt,
   2008', rather than a list. Its folder name avoids the words background, education, list, move
   and cv, which the error-message assertions look for. */
export const SITE_WITH_EDUCATION_AS_A_TEXT = testSite('diploma-as-text');

/* The education belongs to the CV page's [params], not to the home page's background: this site
   replaces the example site's French home page with the one of tests/fixtures/diploma-tables/content,
   without a hero, clients nor projects, whose background still declares a fictional stonemason's
   only education entry, and as a list of tables, [[params.background.education]], with a diploma
   and a school field, rather than as a list of texts. Its folder name avoids the words background,
   education, text, move and cv, which the error-message assertions look for. */
export const SITE_WITH_EDUCATION_AS_A_LIST_OF_TABLES = testSite('diploma-tables');

/* The education belongs to the CV page's [params], not to the home page's background: this site
   replaces the example site's French and English home pages with those of
   tests/fixtures/diplomas-left-on-the-landing-pages/content, without a hero, clients nor projects,
   whose background declares a fictional gilder's intro line and, well written as a list of texts,
   her two education entries, in French on the French home page and in English on the English one.
   The CV pages are still the example site's. Its folder name avoids the words background,
   education, move and cv and the language codes, which the error-message assertions look for. */
export const SITE_WITH_HOME_PAGES_DECLARING_EDUCATION = testSite('diplomas-left-on-the-landing-pages');

/* Same as SITE_WITH_HOME_PAGES_DECLARING_EDUCATION, on a site without a CV: this site replaces the
   example site's French home page with the one of
   tests/fixtures/diplomas-left-on-a-landing-page-with-no-resume/content, without a hero, clients
   nor projects, whose background declares a fictional framer's intro line and, well written as a
   list of texts, his only education entry; and keeps the CV section, in every language, from being
   rendered or listed (see its hugo.toml), so that the site builds no CV page. Its folder name avoids
   the words background, education, move and cv and the language codes, which the error-message
   assertions look for. */
export const SITE_WITHOUT_CV_WITH_A_HOME_PAGE_DECLARING_EDUCATION = testSite(
  'diplomas-left-on-a-landing-page-with-no-resume',
);

/* The example site's French home page writes its background intro as a list of texts, one per
   line: this site replaces that home page with the one of tests/fixtures/preamble-as-text/content,
   without a hero, clients nor projects, whose background declares a fictional clock restorer's
   intro as a single text, 'Restauratrice de pendules comtoises depuis 2005, entre Morez et
   Besançon.', rather than a list. Its folder name avoids the words background, intro and list,
   which the error-message assertion looks for. */
export const SITE_WITH_A_BACKGROUND_INTRO_AS_A_TEXT = testSite('preamble-as-text');

/* The example site's French home page writes its background intro as a list of texts, one per
   line: this site replaces that home page with the one of tests/fixtures/preamble-tables/content,
   without a hero, clients nor projects, whose background declares a fictional bookbinder's only
   intro line as a list of tables, [[params.background.intro]], with a phrase field, rather than as
   a list of texts. Its folder name avoids the words background, intro and text, which the
   error-message assertion looks for. */
export const SITE_WITH_A_BACKGROUND_INTRO_AS_A_LIST_OF_TABLES = testSite('preamble-tables');

/* The example site's home pages write their background as parts other than paragraphs: this site
   replaces both its French and its English home pages with those of
   tests/fixtures/story-as-text/content, without a hero, clients nor projects, whose background
   declares a fictional gilder's paragraphs as a single text, in each page's language, rather than
   a list. Its folder name avoids the words background, paragraphs and list and the language
   codes, which the error-message assertions look for. */
export const SITE_WITH_BACKGROUND_PARAGRAPHS_AS_A_TEXT = testSite('story-as-text');

/* The example site's French home page writes its background as parts other than paragraphs: this
   site replaces that home page with the one of tests/fixtures/story-with-a-record/content, without
   a hero, clients nor projects, whose background declares a fictional cabinetmaker's paragraphs as
   a list whose first entry is a text and whose second is a table, written inline, with a workshop
   and a town field, rather than a text. Its folder name avoids the words background, paragraphs
   and text, which the error-message assertion looks for. */
export const SITE_WITH_A_BACKGROUND_PARAGRAPH_AS_A_TABLE = testSite('story-with-a-record');

/* The example site's French home page writes its background as parts other than paragraphs: this
   site replaces that home page with the one of tests/fixtures/story-with-a-count/content, without
   a hero, clients nor projects, whose background declares a fictional upholsterer's paragraphs as
   a list whose first entry is a text and whose second is a number, 2014, rather than a text. Its
   folder name avoids the words background, paragraphs and text, which the error-message assertion
   looks for. */
export const SITE_WITH_A_BACKGROUND_PARAGRAPH_AS_A_NUMBER = testSite('story-with-a-count');

/* The example site's French home page declares every part of its background as a list: this site
   replaces that home page with the one of tests/fixtures/blank-background-values/content, without
   a hero, clients nor projects, whose [params.background], a fictional basket weaver's, writes
   its key figures, intro and skill groups as empty values rather than leaving them out, and still
   declares an education, which belongs to the CV page, as an empty value too: stats = '',
   intro = false, education = 0 and skills = false. Its folder name avoids the
   words stats, intro, education, skills and list and the language codes, which the
   error-message assertions look for. */
export const SITE_WITH_BACKGROUND_PARTS_AS_EMPTY_VALUES = testSite('blank-background-values');

/* The example site's home pages write their background as parts other than paragraphs: this site
   replaces both its French and its English home pages with those of
   tests/fixtures/blank-story/content, without a hero, clients nor projects, whose
   [params.background], a fictional bookbinder's, writes only its paragraphs, as an empty value
   rather than leaving them out: paragraphs = '' on the French home page, paragraphs = false on
   the English one. Its folder name avoids the words background, paragraphs and list and the
   language codes, which the error-message assertions look for. */
export const SITE_WITH_BACKGROUND_PARAGRAPHS_AS_EMPTY_VALUES = testSite('blank-story');

/* The example site's French home page writes each skill group's items as a list: this site
   replaces that home page with the one of tests/fixtures/blank-know-how/content, without a hero,
   clients nor projects, whose [params.background] declares only a fictional cabinetmaker's two
   skill groups, "Marqueterie" and "Dorure", whose items are written as empty values rather than
   left out, items = '' and items = false. */
export const SITE_WITH_SKILL_GROUP_ITEMS_AS_EMPTY_VALUES = testSite('blank-know-how');

/* The example site's English home page writes its key figures and skill groups as lists of tables
   and its intro as a list of texts, and leaves the education to the CV page: this site replaces
   that home page with the one of tests/fixtures/english-home-four-slips/content, without a hero,
   clients nor projects, whose background writes its intro as a single text rather than a list,
   still declares an education, its only entry as a single text, and writes its only key figure,
   "12" "Years at the bench", and its only skill group, "Restoration" of three items,
   [params.background.stats] and [params.background.skills], with single brackets, tables rather
   than lists. The example site's French home page is unchanged. Its folder name avoids the
   words background, stats, skills, intro, education, list and table and the language codes, which
   the error-message assertions look for. */
export const SITE_WITH_AN_ENGLISH_HOME_WITH_BACKGROUND_PARTS_NOT_AS_LISTS = testSite('english-home-four-slips');

/* The example site's French home page gives each hero button a url or a pageRef that names a
   destination: this site replaces that home page with the one of
   tests/fixtures/addresses-unfilled-and-of-spaces/content, whose hero has three buttons, written
   [[params.hero.actions]], each with a label and no pageRef but the first: the first is well
   filled in, with pageRef = '/work'; the second declares url = '', an empty text; the third
   url = " \t ", a space, a tab and a space. Its folder name avoids the words button, hero, url,
   empty, blank, whitespace, neither, nor, destination, the numbers and the language codes, which
   the error-message assertions look for. */
export const SITE_WITH_HERO_BUTTON_URLS_EMPTY_AND_WHITESPACE_ONLY = testSite('addresses-unfilled-and-of-spaces');

/* The example site's French home page gives each hero button a single destination: this site
   replaces that home page with the one of tests/fixtures/unfilled-address-and-target/content,
   whose hero has two buttons, written [[params.hero.actions]], each with a label: the first is
   well filled in, with pageRef = '/work'; the second declares url = '', an empty text, next to
   a valid pageRef = '/work'. Its folder name avoids the words button, hero, url, pageRef,
   both, only, one, empty, the numbers and the language codes, which the error-message assertions
   look for. */
export const SITE_WITH_A_SECOND_HERO_BUTTON_WITH_AN_EMPTY_URL_AND_A_PAGE_REF = testSite('unfilled-address-and-target');

/* The example site's French home page gives each hero button a single destination: this site
   replaces that home page with the one of tests/fixtures/address-next-to-broken-targets/content,
   whose hero has six buttons, written [[params.hero.actions]], each with a label: the first is
   well filled in, with pageRef = '/work'; each of the others declares a valid url = '#contact'
   next to a wrong pageRef: the second '/work ', with a trailing space; the third
   { path = '/work' }, a table; the fourth 42, a number; the fifth '/page-fictive-introuvable',
   which matches no page; the sixth '/atelier-ferme', a page of the same fixture that declares
   [build] render = 'never', so that Hugo publishes nothing for it. Its folder name avoids the
   words button, hero, url, pageRef, both, only, one, empty, whitespace, published, the numbers
   and the language codes, which the error-message assertions look for. */
export const SITE_WITH_HERO_BUTTONS_WITH_A_URL_NEXT_TO_A_WRONG_PAGE_REF = testSite('address-next-to-broken-targets');

/* The example site's French home page gives each hero button a single destination: this site
   replaces that home page with the one of tests/fixtures/target-left-unset-in-yaml/content,
   written with a YAML front matter, whose hero has two buttons, each with a label and no url:
   the first is well filled in, with pageRef: /work; the second declares pageRef: null, the
   YAML way of leaving a field without a value. Its folder name avoids the words button, hero,
   url, pageRef, both, empty, blank, null, neither, nor, the numbers and the language codes,
   which the error-message assertions look for. */
export const SITE_WITH_A_SECOND_HERO_BUTTON_WITH_A_NULL_PAGE_REF = testSite('target-left-unset-in-yaml');

/* The example site's French home page gives each hero button a single destination: this site
   replaces that home page with the one of tests/fixtures/address-left-unset-in-yaml/content,
   written with a YAML front matter, whose hero has two buttons, each with a label: the first is
   well filled in, with pageRef: /work; the second declares url: null, the YAML way of leaving
   a field without a value, and no pageRef. Its folder name avoids the words button, hero, url,
   pageRef, both, empty, blank, null, text, neither, nor, the numbers and the language codes,
   which the error-message assertions look for. */
export const SITE_WITH_A_SECOND_HERO_BUTTON_WITH_A_NULL_URL = testSite('address-left-unset-in-yaml');

/* The example site's French home page gives each hero button a pageRef to a page without a custom
   build param: this site replaces that home page with the one of
   tests/fixtures/target-with-a-year-option/content, whose hero has two buttons, written
   [[params.hero.actions]], each with a label and no url: the first is well filled in, with
   pageRef = '/work'; the second declares pageRef = '/atelier-millesime', a page of the same
   fixture that sets no [build] options but declares under [params] a custom param
   build = '2020', a text rather than a table. Its folder name avoids the words build, param,
   table, text, theme, Hugo, button, hero, url, pageRef, the numbers and the language codes,
   which the error-message assertions look for. */
export const SITE_WITH_A_HERO_BUTTON_TO_A_PAGE_WITH_A_BUILD_PARAM_AS_TEXT = testSite('target-with-a-year-option');

/* The example site's French home page gives each hero button a url or a pageRef that is a text:
   this site replaces that home page with the one of tests/fixtures/addresses-read-as-false/content,
   without clients nor projects, whose hero has four buttons, written [[params.hero.actions]], each
   with a label: the first is well filled in, with pageRef = '/work'; the others declare no
   pageRef and a url Hugo reads as false: the second false, the third 0, the fourth [], an empty
   list. Its folder name avoids the words button, hero, url, pageRef, text, must, be, neither, nor,
   both, missing, the numbers and the language codes, which the error-message assertions look
   for. */
export const SITE_WITH_HERO_BUTTON_URLS_AS_FALSE_ZERO_AND_AN_EMPTY_LIST = testSite('addresses-read-as-false');

/* The example site's French home page gives each hero button a single destination, a text: this
   site replaces that home page with the one of
   tests/fixtures/figure-or-dict-address-and-target/content, without clients nor projects, whose
   hero has three buttons, written [[params.hero.actions]], each with a label: the first is well
   filled in, with pageRef = '/work'; the second declares a number, url = 42, and the third a
   table, url = { href = '/contact' }, each next to a valid pageRef = '/work'. Its folder name
   avoids the words button, hero, url, pageRef, text, must, be, both, only, one, the numbers and
   the language codes, which the error-message assertions look for. */
export const SITE_WITH_HERO_BUTTON_URLS_AS_A_NUMBER_AND_A_TABLE_NEXT_TO_A_PAGE_REF = testSite(
  'figure-or-dict-address-and-target',
);

/* The example site's French home page gives each hero button a url or a pageRef without
   whitespace around it: this site replaces that home page with the one of
   tests/fixtures/addresses-padded-at-the-edges/content, whose hero has three buttons, written
   [[params.hero.actions]], each with a label and no pageRef but the first: the first is well
   filled in, with pageRef = '/work'; the second declares url = ' #contact', with a leading
   space; the third url = "/contact/\t", with a trailing tab. Its folder name avoids the words
   button, hero, url, whitespace, empty, blank, the numbers and the language codes, which the
   error-message assertions look for. */
export const SITE_WITH_HERO_BUTTON_URLS_WITH_A_LEADING_SPACE_AND_A_TRAILING_TAB = testSite(
  'addresses-padded-at-the-edges',
);

/* The example site's French home page gives each hero button a single destination, without
   whitespace around it: this site replaces that home page with the one of
   tests/fixtures/padded-addresses-beside-targets/content, whose hero has three buttons, written
   [[params.hero.actions]], each with a label: the first is well filled in, with
   pageRef = '/work'; the second declares url = ' #contact', with a leading space, and the
   third url = "/contact/\t", with a trailing tab, each next to a valid pageRef = '/work'. Its
   folder name avoids the words button, hero, url, pageRef, whitespace, both, only, one, the
   numbers and the language codes, which the error-message assertions look for. */
export const SITE_WITH_HERO_BUTTON_URLS_WITH_A_LEADING_SPACE_AND_A_TRAILING_TAB_NEXT_TO_A_PAGE_REF = testSite(
  'padded-addresses-beside-targets',
);

/* The example site's French home page writes its hero stack under [params.hero], before its
   buttons: this site replaces that home page with the one of
   tests/fixtures/materials-under-the-last-link/content, without clients nor projects, whose hero
   is well filled in, with two well filled-in buttons, but whose stack key, a list of three
   materials, is written under the last [[params.hero.actions]] header, so that TOML puts it in the
   second button's table instead of params.hero.stack. Its folder name avoids the words button,
   stack, hero, params, the numbers and the language codes, which the error-message assertions
   look for. */
export const SITE_WITH_THE_HERO_STACK_UNDER_THE_LAST_HERO_BUTTON = testSite('materials-under-the-last-link');

/* The example site's French home page writes its hero buttons with label, url and pageRef keys
   only: this site replaces that home page with the one of
   tests/fixtures/misspelled-caption/content, without clients nor projects, whose hero is well
   filled in, with a well filled-in first button, but whose second button writes its label under
   the misspelled key lable, next to a well filled-in url. Its folder name avoids the words
   button, lable, label, hero, the numbers and the language codes, which the error-message
   assertions look for. */
export const SITE_WITH_A_MISSPELLED_KEY_IN_THE_SECOND_HERO_BUTTON = testSite('misspelled-caption');

/* The example site's featured projects declare their stack as a list: this site replaces the
   French home page with the one of tests/fixtures/materials-left-blank-or-false/content, without
   a hero nor clients, which features the example site's 'work/restauration-pendule', then
   "Cadran solaire" and "Girouette en cuivre", two fictional projects added under work/ in
   French only, whose pages write, under [params], their stack as an empty text, stack = '', and
   as the boolean false, stack = false, rather than a list. Its folder name avoids the words
   stack, list and projects, and the language codes, which the error-message assertions look
   for. */
export const SITE_WITH_PROJECT_STACKS_AS_AN_EMPTY_TEXT_AND_FALSE = testSite('materials-left-blank-or-false');

/* The example site's French home page features projects that sit directly in the work/
   section: this site replaces that home page with the one of
   tests/fixtures/entries-in-a-subsection/content, without a hero nor clients, which features
   "Pendule de voyage" and "Horloge comtoise", two fictional projects added in French only in
   one subsection of work/, horlogerie/, titled "Horlogerie" and published at
   /fr/realisations/horlogerie/. */
export const SITE_WITH_PROJECTS_IN_A_SUBSECTION = testSite('entries-in-a-subsection');

/* This site replaces the example site's French home page with the one of
   tests/fixtures/entries-in-the-section-and-a-subsection/content, without a hero nor clients,
   which features two projects: "Régulateur de parquet en noyer", one of the example site's
   projects, which sits directly in work/, and "Chronomètre de marine", a fictional project
   added in French only in one subsection of work/, marine/, titled "Marine" and published at
   /fr/realisations/marine/. */
export const SITE_WITH_PROJECTS_IN_THE_SECTION_AND_A_SUBSECTION = testSite('entries-in-the-section-and-a-subsection');

/* The example site's featured projects live in work/, the section the theme expects when the
   site does not name another: this site names creations/ in its workSection site param
   (see tests/fixtures/entries-in-the-configured-section/hugo.toml) and replaces the French home
   page with the one of tests/fixtures/entries-in-the-configured-section/content, without a hero
   nor clients, which features "Pendule de voyage" and "Horloge de parquet", two fictional
   projects added in French only in creations/, titled "Créations" and published at
   /fr/creations/. Its English home page features no projects. The example site's work/
   section is still built. */
export const SITE_WITH_PROJECTS_IN_THE_CONFIGURED_SECTION = testSite('entries-in-the-configured-section');

/* Like the site above, this one names creations/ in its workSection site param (see
   tests/fixtures/project-outside-the-configured-section/hugo.toml), but its French home page
   features "Pendule de voyage", a fictional project of creations/, then the example site's
   'work/restauration-pendule', which lives outside the configured section. Its English home
   page features no projects. */
export const SITE_WITH_A_PROJECT_OUTSIDE_THE_CONFIGURED_SECTION = testSite('project-outside-the-configured-section');

/* The example site leaves out the workSection site param: these sites keep its content and set
   that param to a value that names no section: a number, workSection = 42 (see
   tests/fixtures/section-param-as-a-number/hugo.toml), a list, workSection = ['creations']
   (tests/fixtures/section-param-as-a-list/hugo.toml), an empty text, workSection = ''
   (tests/fixtures/unfilled-section-param/hugo.toml), and a text of spaces only,
   workSection = '   ' (tests/fixtures/section-param-of-spaces/hugo.toml). Their folder names
   avoid the words workSection, text, empty and blank, which the error-message assertions look
   for. */
export const SITE_WITH_A_WORK_SECTION_PARAM_AS_A_NUMBER = testSite('section-param-as-a-number');
export const SITE_WITH_A_WORK_SECTION_PARAM_AS_A_LIST = testSite('section-param-as-a-list');
export const SITE_WITH_AN_EMPTY_WORK_SECTION_PARAM = testSite('unfilled-section-param');
export const SITE_WITH_A_WHITESPACE_ONLY_WORK_SECTION_PARAM = testSite('section-param-of-spaces');

/* The example site's French home page writes its hero tagline under [params.hero], before its
   buttons: this site replaces that home page with the one of
   tests/fixtures/motto-under-the-last-link/content, without clients nor projects, whose hero is
   well filled in, with a stack and two well filled-in buttons, but whose tagline key, a list of
   two lines, is written under the last [[params.hero.actions]] header, so that TOML puts it in
   the second button's table instead of params.hero.tagline. Its folder name avoids the words
   button, tagline, hero, params, before, the numbers and the language codes, which the
   error-message assertions look for. */
export const SITE_WITH_THE_HERO_TAGLINE_UNDER_THE_LAST_HERO_BUTTON = testSite('motto-under-the-last-link');

/* Like the site above, this one replaces the example site's French home page with the one of
   tests/fixtures/trade-under-the-last-link/content, without clients nor projects, whose hero is
   well filled in, with a tagline, a stack and two well filled-in buttons, but whose hero title
   key is written under the last [[params.hero.actions]] header, so that TOML puts it in the
   second button's table instead of params.hero.title. The page's own title, written before
   [params], stays where it is. Its folder name avoids the words button, title, hero, params,
   before, the numbers and the language codes, which the error-message assertions look for. */
export const SITE_WITH_THE_HERO_TITLE_UNDER_THE_LAST_HERO_BUTTON = testSite('trade-under-the-last-link');

/* The example site's French home page writes its hero buttons' keys in the case the theme reads:
   this site replaces that home page with the one of
   tests/fixtures/misplaced-capitals/content, without clients nor projects, whose hero is well
   filled in, with a tagline, a stack and a well filled-in first button, but whose second button
   writes its page reference under PageRef instead of pageRef, without a url, and whose third
   button, well filled in with a label and a url, holds a Tagline key, capitalized. Its folder name
   avoids the words button, pageRef, tagline, hero, params, the numbers and the language codes,
   which the error-message assertions look for. */
export const SITE_WITH_HERO_BUTTON_KEYS_WRITTEN_IN_ANOTHER_CASE = testSite('misplaced-capitals');

/* Like the site above, this one replaces the example site's French home page with the one of
   tests/fixtures/lowercase-target/content, without clients nor projects, whose hero is well
   filled in, with a tagline, a stack and a well filled-in first button, but whose second button
   writes its page reference under pageref, all in lowercase, instead of pageRef, without a url.
   Its folder name avoids the words button, pageref, hero, params, the numbers and the language
   codes, which the error-message assertions look for. */
export const SITE_WITH_A_HERO_BUTTON_PAGE_REF_WRITTEN_IN_LOWERCASE = testSite('lowercase-target');

/* The example site's French home page gives each hero button a label a visitor can read: this
   site replaces that home page with the one of tests/fixtures/caption-left-unfilled/content,
   whose hero has two buttons, written [[params.hero.actions]], each with a destination that is a
   text: the first is well filled in, with label = 'Voir les réalisations' and pageRef = '/work';
   the second declares label = '', an empty text, with url = '#contact'. Its folder name avoids
   the words button, hero, label, empty, blank, missing, the numbers and the language codes,
   which the error-message assertions look for. */
export const SITE_WITH_A_SECOND_HERO_BUTTON_WITH_AN_EMPTY_LABEL = testSite('caption-left-unfilled');

/* The example site leaves out the workSection site param: these sites keep its content and set
   that param to the name of its section of projects with whitespace around it, which Hugo does not
   trim: a trailing space, workSection = 'work ' (see
   tests/fixtures/section-param-with-trailing-space/hugo.toml), and a leading tab,
   workSection = "\twork" (tests/fixtures/section-param-with-leading-tab/hugo.toml). Their
   folder names avoid the words workSection, whitespace and projects, which the error-message
   assertions look for. */
export const SITE_WITH_A_WORK_SECTION_PARAM_WITH_A_TRAILING_SPACE = testSite('section-param-with-trailing-space');
export const SITE_WITH_A_WORK_SECTION_PARAM_WITH_A_LEADING_TAB = testSite('section-param-with-leading-tab');

/* Like SITE_WITH_PROJECTS_IN_THE_CONFIGURED_SECTION, this site replaces both home pages with those
   of tests/fixtures/number-param-with-entries-elsewhere/content, whose French one features
   "creations/pendule-de-voyage" and "creations/horloge-de-parquet", two fictional projects
   added in French only in creations/, but its workSection site param is a number,
   workSection = 42 (see tests/fixtures/number-param-with-entries-elsewhere/hugo.toml), rather
   than the name of that section. Its English home page features no projects. Its folder name
   avoids the words workSection, text and creations, which the error-message
   assertions look for. */
export const SITE_WITH_A_WORK_SECTION_PARAM_AS_A_NUMBER_AND_PROJECTS_ELSEWHERE = testSite(
  'number-param-with-entries-elsewhere',
);

/* Like the site above, this one replaces both home pages with those of
   tests/fixtures/unfilled-param-with-entries-elsewhere/content, whose French one features
   "creations/pendule-de-voyage" and "creations/horloge-de-parquet", two fictional projects
   added in French only in creations/, but its workSection site param is an empty text,
   workSection = '' (see tests/fixtures/unfilled-param-with-entries-elsewhere/hugo.toml),
   rather than the name of that section. Its English home page features no projects. Its folder
   name avoids the words workSection, empty, blank and creations, which the
   error-message assertions look for. */
export const SITE_WITH_AN_EMPTY_WORK_SECTION_PARAM_AND_PROJECTS_ELSEWHERE = testSite(
  'unfilled-param-with-entries-elsewhere',
);

/* Like the two sites above, this one replaces both home pages with those of
   tests/fixtures/padded-param-with-entries-elsewhere/content, whose French one features
   "creations/pendule-de-voyage" and "creations/horloge-de-parquet", two fictional projects
   added in French only in creations/, but its workSection site param names that section
   with a trailing space, workSection = 'creations ' (see
   tests/fixtures/padded-param-with-entries-elsewhere/hugo.toml), which Hugo does not trim. Its
   English home page features no projects. Its folder name avoids the words workSection,
   whitespace and creations, which the error-message assertions look for. */
export const SITE_WITH_A_PADDED_WORK_SECTION_PARAM_AND_PROJECTS_ELSEWHERE = testSite(
  'padded-param-with-entries-elsewhere',
);

/* Like the three sites above, this one replaces both home pages with those of
   tests/fixtures/misspelled-param-with-entries-elsewhere/content, whose French one features
   "creations/pendule-de-voyage" and "creations/horloge-de-parquet", two fictional projects
   added in French only in creations/, but its workSection site param is a well-formed text
   that names no section of the site, workSection = 'creatons', a typo (see
   tests/fixtures/misspelled-param-with-entries-elsewhere/hugo.toml). Its English home page
   features no projects. Its folder name avoids the words workSection, creatons
   and creations, which the error-message assertions look for. */
export const SITE_WITH_A_WORK_SECTION_PARAM_NAMING_NO_SECTION_AND_PROJECTS_ELSEWHERE = testSite(
  'misspelled-param-with-entries-elsewhere',
);

/* Like the four sites above, this one replaces both home pages with those of
   tests/fixtures/nested-param-with-its-entries/content, whose French one features
   "work/horlogerie/pendule-de-voyage" and "work/horlogerie/horloge-comtoise", two fictional
   projects added in French only in one subsection of work/, horlogerie/, but its
   workSection site param names that subsection, workSection = 'work/horlogerie' (see
   tests/fixtures/nested-param-with-its-entries/hugo.toml), rather than a top-level section. Its
   English home page features no projects. Its folder name avoids the words workSection,
   top-level and horlogerie, which the error-message assertions look for. */
export const SITE_WITH_A_WORK_SECTION_PARAM_NAMING_A_SUBSECTION_AND_ITS_PROJECTS = testSite(
  'nested-param-with-its-entries',
);

/* Like SITE_WITH_PROJECTS_IN_THE_CONFIGURED_SECTION, this site replaces both home pages with those
   of tests/fixtures/capitalized-param-with-its-entries/content, without a hero nor clients, whose
   French one features "Creations/pendule-de-voyage" and "Creations/horloge-de-parquet", two
   fictional projects added in French only in a section whose folder is written with a capital,
   Creations/, titled "Créations" and published at /fr/creations/, Hugo lowercasing its
   address. Its workSection site param names that section with the same capital,
   workSection = 'Creations' (see tests/fixtures/capitalized-param-with-its-entries/hugo.toml).
   Its English home page features no projects. Its folder name avoids the words creations
   and Créations, which the assertions look for. */
export const SITE_WITH_A_CAPITALIZED_WORK_SECTION_PARAM_AND_ITS_PROJECTS = testSite(
  'capitalized-param-with-its-entries',
);

/* Like SITE_WITH_A_HERO_BUTTON_PAGE_REF_WRITTEN_IN_LOWERCASE, this site replaces the example site's
   French home page with the one of tests/fixtures/capitalized-target-alone/content, without clients
   nor projects, whose hero is well filled in, with a tagline, a stack and a well filled-in first
   button, but whose second button, with a label, writes its page reference under PageRef instead
   of pageRef, and declares no url. Its folder name avoids the words button, pageRef, hero, params,
   url, neither, nor, both, missing, the numbers and the language codes, which the error-message
   assertions look for. */
export const SITE_WITH_A_HERO_BUTTON_ONLY_LINKED_BY_A_CAPITALIZED_PAGE_REF = testSite('capitalized-target-alone');

/* Like SITE_WITH_A_HERO_BUTTON_ONLY_LINKED_BY_A_CAPITALIZED_PAGE_REF, this site replaces the example
   site's French home page with the one of tests/fixtures/capitalized-caption/content, without clients
   nor projects, whose hero is well filled in, with a tagline, a stack and a well filled-in first
   button, but whose second button, with a well filled-in url, writes its text under Label instead
   of label. Its folder name avoids the words button, label, Label, hero, params, url, no, field,
   missing, the numbers and the language codes, which the error-message assertions look for. */
export const SITE_WITH_A_HERO_BUTTON_LABEL_WRITTEN_CAPITALIZED = testSite('capitalized-caption');

/* Like SITE_WITH_A_HERO_BUTTON_ONLY_LINKED_BY_A_CAPITALIZED_PAGE_REF, this site replaces the example
   site's French home page with the one of tests/fixtures/capitalized-address-alone/content, without
   clients nor projects, whose hero is well filled in, with a tagline, a stack and a well filled-in
   first button, but whose second button, with a label, writes its address under Url instead of
   url, and declares no pageRef. Its folder name avoids the words button, url, Url, pageRef, hero,
   params, neither, nor, both, missing, the numbers and the language codes, which the error-message
   assertions look for. */
export const SITE_WITH_A_HERO_BUTTON_ONLY_LINKED_BY_A_CAPITALIZED_URL = testSite('capitalized-address-alone');

/* The example site leaves out the workSection site param: these sites keep its content and set
   that param to the name of its section of projects with a slash at one end: at its start,
   workSection = '/work', as a path from the content root (see
   tests/fixtures/section-param-with-leading-separator/hugo.toml), and at its end,
   workSection = 'work/', as a folder (tests/fixtures/section-param-with-trailing-separator/hugo.toml).
   Their folder names avoid the words workSection, slash, subsection and projects, which the
   error-message assertions look for. */
export const SITE_WITH_A_WORK_SECTION_PARAM_WITH_A_LEADING_SLASH = testSite('section-param-with-leading-separator');
export const SITE_WITH_A_WORK_SECTION_PARAM_WITH_A_TRAILING_SLASH = testSite('section-param-with-trailing-separator');

/* The example site's featured projects live in its section of projects, work/: this site
   replaces the French home page with the one of
   tests/fixtures/unpublished-subsection-of-another-section/content, without a hero nor clients,
   which features a single fictional project, "Carillon de beffroi", added in archives/brouillons/,
   a subsection whose _index.md declares a plain [build] render = 'never', of another section,
   archives/, which is published, at /fr/archives/. */
export const SITE_WITH_A_PROJECT_IN_AN_UNPUBLISHED_SUBSECTION_OF_ANOTHER_SECTION = testSite(
  'unpublished-subsection-of-another-section',
);

/* The example site's featured projects declare their stack as a list: this site replaces the
   French home page with the one of tests/fixtures/materials-left-unset-in-yaml/content, without a
   hero nor clients, which features the example site's 'work/restauration-pendule', then
   "Sablier de chapelle", a fictional project added under work/ in French only, whose page,
   written with a YAML front matter, declares only a title, a description and, under params, a
   stack: line left without a value, which YAML reads as null. */
export const SITE_WITH_A_PROJECT_STACK_LEFT_BLANK_IN_YAML = testSite('materials-left-unset-in-yaml');

/* The example site's French home page gives each hero button a label a visitor can read: this
   site replaces that home page with the one of tests/fixtures/caption-without-a-yaml-value/content,
   written with a YAML front matter, whose hero has two buttons, each with a destination that is a
   text: the first is well filled in, with label: Voir les réalisations and pageRef: /work; the
   second declares a label: line left without a value, which YAML reads as null, with
   url: '#contact'. Its folder name avoids the words button, hero, label, empty, blank, null,
   text, must, missing, the numbers and the language codes, which the error-message assertions
   look for. */
export const SITE_WITH_A_SECOND_HERO_BUTTON_WITH_A_LABEL_LEFT_BLANK_IN_YAML = testSite('caption-without-a-yaml-value');

/* Like SITE_WITH_A_WORK_SECTION_PARAM_NAMING_NO_SECTION_AND_PROJECTS_ELSEWHERE, this site
   replaces both home pages with those of tests/fixtures/extension-param-with-its-entries/content,
   whose French one features "work/horloge-astronomique" and "work/regulateur-noyer", two
   projects of the example site's work/ section, but its workSection site param is the file
   name of a page rather than a section's name, workSection = 'work.md' (see
   tests/fixtures/extension-param-with-its-entries/hugo.toml), which Hugo's GetPage still
   resolves to the work section. Its English home page features no projects. Its folder name
   avoids the words workSection, md and section, which the error-message assertions
   look for. */
export const SITE_WITH_A_WORK_SECTION_PARAM_LEADING_TO_A_SECTION_WITHOUT_NAMING_IT = testSite(
  'extension-param-with-its-entries',
);

/* The example site leaves out the workSection site param: this site keeps its content, whose
   featured projects live in work/, and sets that param to the path of that section's own page,
   workSection = 'work/_index.md' (see tests/fixtures/index-file-param/hugo.toml), which
   holds a slash without naming a subsection: Hugo's GetPage resolves it to the top-level projects
   section. Its folder name avoids the words workSection, work, md, section and subsection,
   which the error-message assertions look for. */
export const SITE_WITH_A_WORK_SECTION_PARAM_LEADING_TO_A_SECTION_THROUGH_A_PATH = testSite('index-file-param');

/* The example site's French home page declares a clockmaker's contact intro: this site replaces
   that home page with the one of tests/fixtures/other-contact/content, without a hero, clients,
   projects nor background, whose [params.contact] declares a fictional bookbinder's intro,
   'Ouverte aux commandes de reliure sur mesure, du carnet au registre. Écrivez-moi pour un
   devis.' */
export const SITE_WITH_ANOTHER_CONTACT_INTRO = testSite('other-contact');

/* The contactAction site param gave the address the theme's former contact form posted to: this
   site keeps the example site's content, whose home pages declare contact params, and declares that
   param empty, contactAction = '' (see tests/fixtures/without-contact-action/hugo.toml), which Hugo
   reads as unset. */
export const SITE_WITHOUT_CONTACT_ACTION = testSite('without-contact-action');

/* The example site's work section holds projects of both kinds in each language: this site
   names ateliers/ in its workSection site param (see
   tests/fixtures/one-kind-per-language/hugo.toml), replaces both home pages with ones that
   feature no projects, and adds that section, titled "Ateliers" and "Workshops", published at
   /fr/ateliers/ and /en/ateliers/. In French it holds a single project, "Coucou de chalet"
   (kind = 'project', French page only); in English a single engagement, "Railway station clock"
   (kind = 'engagement', English page only). The example site's work/ section is still
   built. */
export const SITE_WITH_PROJECTS_OF_ONE_KIND_PER_LANGUAGE = testSite('one-kind-per-language');

/* The example site's work section holds a single project of each kind per language: this site
   names vitrines/ in its workSection site param (see tests/fixtures/weighted-entries/hugo.toml),
   replaces both home pages with ones that feature no projects, and adds that section, titled
   "Vitrines", in French only, published at /fr/vitrines/. It holds three engagements and three
   projects, each with a front-matter weight and date, chosen so that, within each group, the
   weight order is neither the order of their titles nor of their file names, in either direction,
   nor the order of their dates, in either direction. The example site's work/ section is still
   built. */
export const SITE_WITH_PROJECTS_ORDERED_BY_WEIGHT = testSite('weighted-entries');

/* The example site's work section holds its projects directly, without subsections: this
   site adds, in French and in English, the pages of
   tests/fixtures/subsection-with-a-cascaded-kind/content: a subsection of work/,
   marqueterie/, titled "Pendules marquetées" ("Marquetry clocks" in English), whose _index.md
   gives kind = 'project' to its whole tree through [cascade] [cascade.params] (its own page
   included), and one page inside it, "Pendule religieuse Boulle" ("Boulle religieuse clock").
   The example site's projects, such as its project "Régulateur de parquet en noyer"
   ("Walnut floor regulator"), still sit directly in work/. */
export const SITE_WITH_A_SUBSECTION_OF_THE_WORK_SECTION_WITH_A_CASCADED_KIND = testSite(
  'subsection-with-a-cascaded-kind',
);

/* The example site writes the page of its work section, the work list, in both
   languages: this site replaces that section's pages with those of
   tests/fixtures/unwritten-work-list/content, whose French one declares a plain [build]
   render = 'never' (no address at all) and whose English one render = 'link' (an address,
   /en/work/, but no page written there), and adds a subsection of work/, marqueterie/,
   titled "Pendules marquetées" ("Marquetry clocks" in English), whose own page is written, at
   /fr/realisations/marqueterie/ and /en/work/marqueterie/. Both home pages are replaced with ones
   without a hero nor featured projects, whose buttons and links would lead to the unwritten list.
   The example site's projects still sit directly in work/, with their pages. */
export const SITE_WITH_A_SUBSECTION_OF_AN_UNWRITTEN_WORK_LIST = testSite('unwritten-work-list');

/* Every project of the example site's work section has a page: this site adds to that
   section, in French only, the pages of tests/fixtures/entries-listed-without-pages/content,
   four entries whose page Hugo does not write: a project and an engagement that declare
   [build] render = 'never' (no address at all), "Pendulette de voyage" and "Carillon de beffroi",
   and a project and an engagement that declare render = 'link' (an address, but no page
   written there), "Horloge de gare" and "Régulateur de marine". The example site's projects,
   such as its project "Régulateur de parquet en noyer" and its engagement "Restauration
   d’une pendule de cheminée", keep their pages. */
export const SITE_WITH_WORK_LISTED_WITHOUT_WRITTEN_PAGES = testSite('entries-listed-without-pages');

/* Every project of the example site's work section declares a kind, 'engagement' or 'project':
   this site adds to that section the pages of tests/fixtures/entries-without-a-valid-kind/content,
   a French-only project that declares no kind, "Pendule sans genre"
   (work/pendule-sans-genre.md), and an English-only project whose kind is 'Project', with a
   capital letter, "Misfiled Comtoise clock" (work/comtoise-mal-classee.en.md). It also adds,
   in French only, a subsection of work/, atelier/, whose one page, "Cartel hors liste"
   (work/atelier/cartel-hors-liste.md), declares no kind either, and no kind cascades to it. */
export const SITE_WITH_PROJECTS_WITHOUT_A_VALID_KIND = testSite('entries-without-a-valid-kind');

/* Every project of the example site's work section writes its stack as a list: this site adds
   to that section the pages of tests/fixtures/listed-materials-as-text/content, two projects
   that neither home page features and whose stack is a single text rather than a list: a
   French-only one, "Carillon de poche" (work/carillon-de-poche.md, stack = 'Laiton, Verre'),
   and an English-only one, "Brass compass" (work/boussole-laiton.en.md,
   stack = 'Brass, Glass'). */
export const SITE_WITH_LISTED_PROJECT_STACKS_AS_A_TEXT = testSite('listed-materials-as-text');

/* The example site's English home page is written and features projects whose stack is a list: this
   site replaces it with the one of tests/fixtures/unrendered-home-featuring-a-stack-as-text/content,
   which declares [build] render = 'never' and features a single project, which it adds to the
   work section: "Brass sextant" (work/sextant-laiton.en.md), in English only, a
   project whose stack is a single text, stack = 'Brass', rather than a list. With that home page
   not written, the check of the featured projects' cards never runs. */
export const SITE_WITH_AN_UNRENDERED_HOME_FEATURING_A_PROJECT_STACK_AS_A_TEXT = testSite(
  'unrendered-home-featuring-a-stack-as-text',
);

/* Like SITE_WITH_A_WORK_SECTION_PARAM_NAMING_NO_SECTION_AND_PROJECTS_ELSEWHERE, this site sets
   workSection = 'creatons', a typo that names no section of the site, but Hugo renders
   neither of its home pages: tests/fixtures/unrendered-homes-with-a-misspelled-param/content
   replaces both with pages that declare [build] render = 'never'. The section pages of the example
   site's work/ section, in both languages, are left to check the param. */
export const SITE_WITH_A_WORK_SECTION_PARAM_NAMING_NO_SECTION_AND_UNRENDERED_HOME_PAGES = testSite(
  'unrendered-homes-with-a-misspelled-param',
);

/* The example site's work/ section is its work section, and its projects all declare a
   kind: this site names ateliers/ in its workSection site param (see
   tests/fixtures/kindless-entry-in-the-configured-section/hugo.toml), replaces both home pages
   with ones that feature no projects, and adds that section, whose one project, in French only,
   "Sablier sans genre" (ateliers/sablier-sans-genre.md), declares no kind. */
export const SITE_WITH_A_KINDLESS_PROJECT_IN_THE_CONFIGURED_SECTION = testSite(
  'kindless-entry-in-the-configured-section',
);

/* Like SITE_WITH_A_KINDLESS_PROJECT_IN_THE_CONFIGURED_SECTION, this site names ateliers/ in its
   workSection site param and replaces both home pages with ones that feature no projects, but
   the one project of ateliers/, "Coucou de chalet", in French only, declares kind = 'project'; it
   is the example site's work/ section, no longer the configured one, that gets, in French
   only, a project that declares no kind, "Sablier sans genre" (work/sablier-sans-genre.md). */
export const SITE_WITH_A_KINDLESS_PROJECT_OUTSIDE_THE_CONFIGURED_SECTION = testSite(
  'kindless-entry-outside-the-configured-section',
);

/* The example site writes both of its home pages: this site replaces them with those of
   tests/fixtures/unwritten-home-pages/content, which Hugo does not write. The French one declares
   [build] render = 'never': Hugo gives it no address. The English one declares [build] render =
   'link': Hugo gives it the address /en/ but writes no page there. The example site's other pages,
   in both languages, are unchanged. */
export const SITE_WITH_UNWRITTEN_HOME_PAGES = testSite('unwritten-home-pages');

/* The example site declares a footer menu in each language: this site empties both
   (tests/fixtures/without-footer-menu/hugo.toml, `footer = []` under each language's menus, which
   the merged configuration reads as no footer menu at all). Its pages are the example site's. */
export const SITE_WITHOUT_FOOTER_MENU = testSite('without-footer-menu');

/* The example site's footer menus lead, in each language, to its legal notice, which Hugo writes:
   this site replaces both legal notices with those of tests/fixtures/unwritten-footer-menu-pages/
   content, which Hugo does not write. The French one, the target of the French entry "Mentions
   légales", declares [build] render = 'never': Hugo gives it no address. The English one, the
   target of the English entry "Legal notice", declares [build] render = 'link': Hugo gives it the
   address /en/legal-notice/ but writes no page there. The fixture's hugo.toml also gives the
   English footer menu a second entry, "Credits", whose page, credits, exists in French only: it
   has no English translation. Hugo builds the site without a warning. */
export const SITE_WITH_UNWRITTEN_FOOTER_MENU_PAGES = testSite('unwritten-footer-menu-pages');

/* The example site's one project with logos, horloge-astronomique, names images its page bundle
   holds: this site adds to its work section the French-only page bundles of
   tests/fixtures/logos-missing-from-the-bundle/content, two projects whose logo params each
   name, once, an image their bundle does not hold. "Carillon du beffroi"
   (work/carillon-beffroi/) sets clientLogo = 'logo-ville.png' while its bundle holds
   logo-ville.svg, and agencyLogo = 'logo-fonderie.svg', which it holds; "Chronomètre de marine"
   (work/chronometre-marine/) sets clientLogo = 'logo-port.svg', which it holds, and
   agencyLogo = 'logo-atelier-naval.svg', which it does not. */
export const SITE_WITH_LOGOS_MISSING_FROM_THE_PAGE_BUNDLE = testSite('logos-missing-from-the-bundle');

/* Like SITE_WITH_LOGOS_MISSING_FROM_THE_PAGE_BUNDLE, but the files the logo params name are in the
   page bundle and are not images: this site adds to its work section the French-only page
   bundles of tests/fixtures/logos-not-images-in-the-bundle/content. "Sonnerie de l’angélus"
   (work/sonnerie-angelus/) sets clientLogo = 'devis-paroisse.pdf', a PDF its bundle holds,
   and agencyLogo = 'logo-ebenisterie.svg', an image it holds; "Montre de gousset"
   (work/montre-gousset/) sets clientLogo = 'logo-collection.svg', an image it holds, and
   agencyLogo = 'notice-atelier.txt', a text file it holds. */
export const SITE_WITH_LOGOS_THAT_ARE_NOT_IMAGES = testSite('logos-not-images-in-the-bundle');

/* The example site's projects write each of their facts (client, agency, role, years, duration, mode,
   format) as a text: this site adds to its work section the bilingual engagements of
   tests/fixtures/facts-not-as-texts/content, whose versions each write some facts as another
   value, the others as texts. "Sonnerie des quarts de l’hôtel de ville"
   (work/sonnerie-quarts.md) sets client = 1887 and years = [1887, 1889]; its English version
   (.en.md) sets role = { title = 'Clockmaker' } and format = 3. "Remontoir d’égalité du
   régulateur" (work/remontoir-egalite.md) sets agency = ['Atelier Brun', 'Atelier Noir'] and
   duration = 18; its English version sets mode = 2. Neither home page features them. */
export const SITE_WITH_PROJECT_FACTS_NOT_AS_TEXTS = testSite('facts-not-as-texts');

/* Like SITE_WITH_PROJECT_FACTS_NOT_AS_TEXTS, but the facts that are not texts are values Go
   templates treat as empty: this site adds to its work section the bilingual engagement of
   tests/fixtures/facts-read-as-empty/content. "Échappement à ancre de la pendule du notaire"
   (work/echappement-ancre.md) sets role = false and duration = 0; its English version
   (.en.md) sets client = [] and mode = false. Each version writes its other facts as texts.
   Neither home page features it. */
export const SITE_WITH_PROJECT_FACTS_READ_AS_EMPTY = testSite('facts-read-as-empty');

/* The example site's projects write their front matter in TOML: this site adds to its projects
   section the project of tests/fixtures/workshop-left-unset-in-yaml/content, "Pendule de voyage
   du capitaine" (work/pendule-voyage.md), in French only, whose front matter, written in
   YAML, fills in client, role and years as texts and leaves its agency: line without a value,
   which YAML reads as null. Neither home page features it. */
export const SITE_WITH_A_PROJECT_AGENCY_LEFT_BLANK_IN_YAML = testSite('workshop-left-unset-in-yaml');

/* Every project of the example site fills in some facts (a role, a period, a stack…): this site
   adds to its work section the project of tests/fixtures/project-without-facts/content,
   "Horloge de clocher du village" (work/horloge-clocher.md), in French only, which sets its
   kind and nothing else: no logo, no client, agency, role, years, duration, mode or format, no
   stack. Its body opens on a level-2 heading, "Le mécanisme". Neither home page features it. */
export const SITE_WITH_A_PROJECT_WITHOUT_FACTS = testSite('project-without-facts');

/* This site adds to the example site's work section the project of
   tests/fixtures/project-with-links-only/content, "Carillon de la mairie" (work/carillon-mairie.md),
   in French only, which sets its kind and one link and nothing else: no logo, no client, agency,
   role, years, duration, mode or format, no stack. Its link, labelled 'Plans', is named 'Plans du
   carillon' and leads to https://example.com/plans-carillon. Its body opens on a level-2 heading,
   "Le mécanisme". Neither home page features it. */
export const SITE_WITH_A_PROJECT_WITH_LINKS_ONLY = testSite('project-with-links-only');

/* This site adds to the example site's work section the project of
   tests/fixtures/long-link-name/content, "Pendule au lien long" (work/pendule-lien-long.md), in
   French only, which fills in a role and years, as ordinary facts, and one link, labelled 'Notice',
   whose name is a single word, without a hyphen nor a space, much wider than a phone screen, and
   which leads to https://example.com/notice-pendule. Its body opens on a level-2 heading, "Le
   mouvement". Neither home page features it. */
export const SITE_WITH_A_PROJECT_WITH_A_LONG_LINK_NAME = testSite('long-link-name');

/* Each link of the example site's projects writes its label and its url without spaces at their
   edges: this site adds to its work section the project of
   tests/fixtures/links-with-edge-spaces/content, "Pendule du vestibule" (work/pendule-vestibule.md),
   in French only, which fills in a role and three links, all labelled 'En ligne' but written
   differently: 'En ligne', 'En ligne ' (a trailing space) and ' En ligne' (a leading space). The
   first, 'Musée de la vallée', leads to 'https://example.com/musee-vallee'; the second, 'Galerie
   du vestibule', to ' https://example.com/galerie-vestibule ', a url between two spaces; the
   third, 'Archives de la place', to 'https://example.com/archives-place ', with a trailing space.
   Neither home page features it. */
export const SITE_WITH_PROJECT_LINKS_WITH_SPACES_AT_THEIR_EDGES = testSite('links-with-edge-spaces');

/* Each link of the example site's projects fills in its label, its name and its url: this site
   adds to its work section the bilingual projects of tests/fixtures/links-with-missing-keys/content,
   some of whose links leave one of those keys out or blank, one key per faulty link, the other
   links filling in all three. "Pendule cartel du salon" (work/pendule-cartel.md) declares three
   links: the first filled, the second without a name, the third with url = '   '; its English
   version (.en.md) declares three links: the first with label = '', the other two filled.
   "Horloge comtoise de la ferme" (work/horloge-comtoise.md) declares two links: the first without
   a url, the second filled; its English version declares three links: the first filled, the
   second with name = '  ', the third without a label. Neither home page features them. */
export const SITE_WITH_PROJECT_LINKS_MISSING_KEYS = testSite('links-with-missing-keys');

/* Like SITE_WITH_PROJECT_LINKS_MISSING_KEYS, but the faulty links fill in a key with a value that
   is not a text: this site adds to its work section the bilingual projects of
   tests/fixtures/links-not-as-texts/content, one such key per faulty link, the other links
   filling in all three keys as texts. "Pendule religieuse du presbytère"
   (work/pendule-religieuse.md) declares three links: the first filled, the second with name = 42,
   the third with url = a list of two addresses; its English version (.en.md) declares three
   links: the first with label = { texte = 'Manual' }, the other two filled. "Horloge lanterne du
   moulin" (work/horloge-lanterne.md) declares three links: the first with url = false, the second
   with name = { texte = 'Plans de la lanterne' }, the third filled; its English version declares
   three links: the first filled, the second with label = ['Plans', 'Croquis'], the third with
   url = 1903. Neither home page features them. */
export const SITE_WITH_PROJECT_LINKS_NOT_AS_TEXTS = testSite('links-not-as-texts');

/* Each of the example site's projects declares its links as a list of tables ([[params.links]]):
   this site adds to its work section the bilingual projects of
   tests/fixtures/misshapen-link-lists/content, three of whose four versions declare links that
   are not a list of tables. "Pendule œil-de-bœuf de la mairie" (work/pendule-oeil-de-boeuf.md)
   writes, under [params], links = 'https://example.com/galerie-mairie', a single text; its English
   version (.en.md) writes links = a list of two addresses, a list of texts. "Horloge du beffroi"
   (work/horloge-beffroi.md) declares two well filled-in links ([[params.links]]); its English
   version writes [params.links] once, with single brackets, a single table with a label, a name
   and a url. Neither home page features them. Its folder name avoids the word links and the
   language codes, which the error-message assertions look for. */
export const SITE_WITH_PROJECT_LINKS_NOT_AS_A_LIST = testSite('misshapen-link-lists');

/* Like SITE_WITH_PROJECT_LINKS_NOT_AS_A_LIST, but the faulty versions write their links as a value
   Go templates read as empty: this site adds to its work section the bilingual projects of
   tests/fixtures/link-lists-left-blank-or-false/content, three of whose four versions declare
   links that are not a list of tables. "Pendule cartel du salon" (work/pendule-cartel.md) writes,
   under [params], links = '', an empty text; its English version (.en.md) writes links = false.
   "Horloge de la gare" (work/horloge-gare.md) writes links = [], an empty list, which means no
   links; its English version writes links = ''. Neither home page features them. Its folder name
   avoids the word links and the language codes, which the error-message assertions look for. */
export const SITE_WITH_PROJECT_LINKS_AS_AN_EMPTY_TEXT_AND_FALSE = testSite('link-lists-left-blank-or-false');

/* The example site's home pages both declare a contact intro ([params.contact] table, intro key):
   this site replaces them with those of tests/fixtures/home-pages-without-contact-intro/content,
   which declare none. The French one has no contact params at all; the English one has a
   [params.contact] table that gives a sent text but no intro. The example site's projects are
   unchanged: regulateur-noyer still sets its own contactIntro param, in both languages,
   horloge-astronomique none. */
export const SITE_WITH_HOME_PAGES_WITHOUT_CONTACT_INTRO = testSite('home-pages-without-contact-intro');

/* The example site's one project with logos, horloge-astronomique, shows both its client's and
   its agency's: this site adds to its work section the page bundles of
   tests/fixtures/one-logo-per-project/content, two projects, in French and English, that
   each fill in both their client and their agency but show only one of their logos.
   "Pendule de cheminée en marbre" (work/pendule-cheminee/, English slug mantel-clock) sets
   clientLogo = 'logo-chateau.svg' and no agencyLogo; "Horloge de gare à double cadran"
   (work/horloge-gare/, English slug station-clock) sets agencyLogo = 'logo-quai-nord.svg' and
   no clientLogo. */
export const SITE_WITH_PROJECTS_SHOWING_ONE_LOGO = testSite('one-logo-per-project');

/* The example site's work list sets its own contactIntro param, in both languages, and its
   home pages declare a clockmaker's contact intro: this site replaces the work section's
   pages with those of tests/fixtures/work-list-without-contact-intro/content, which set no
   contactIntro, and both home pages with ones without a hero nor featured projects, whose
   [params.contact] declares a fictional violin maker's intro, each in its own language. The
   example site's projects still sit directly in work/. */
export const SITE_WITH_A_WORK_LIST_WITHOUT_CONTACT_INTRO = testSite('work-list-without-contact-intro');

/* The example site has one section, work/, the work list, which ends with the contact
   section: this site adds tests/fixtures/section-with-a-contact-intro/content, another section,
   journal/, titled "Journal d’atelier" and "Workshop journal", published at /fr/journal/ and
   /en/journal/, whose pages each set a contactIntro param in their own language. The example
   site's home pages, which declare a contact intro, and its work list are unchanged. */
export const SITE_WITH_A_SECTION_SETTING_A_CONTACT_INTRO = testSite('section-with-a-contact-intro');

/* The example site's French home page shows its featured projects, its background, then its
   contact section: this site replaces that home page with the one of
   tests/fixtures/work-and-contact-without-background/content, without a hero, clients nor
   background, which features two of the example site's projects and declares a fictional
   clockmaker's contact intro, so that the contact section comes right after the featured
   projects. */
export const SITE_WITH_PROJECTS_AND_CONTACT_WITHOUT_BACKGROUND = testSite('work-and-contact-without-background');

/* The example site's work list holds engagements, then projects, then its contact
   section: this site names ateliers/ in its workSection site param (see
   tests/fixtures/projects-and-contact/hugo.toml), replaces both home pages with ones that
   feature no projects but declare a fictional clockmaker's contact intro, and adds that section,
   titled "Ateliers" and published at /fr/ateliers/, which holds, in French only, two
   projects (kind = 'project'), "Pendule de voyage" and "Coucou de chalet", and no engagement: its
   page shows the projects, then the contact section. The example site's work/ section is
   still built. */
export const SITE_WITH_PROJECTS_ONLY_AND_CONTACT = testSite('projects-and-contact');

/* Like SITE_WITH_PROJECTS_ONLY_AND_CONTACT, this site names ateliers/ in its workSection
   site param (see tests/fixtures/empty-work-list-and-contact/hugo.toml) and replaces both home
   pages with ones that feature no projects but declare a fictional clockmaker's contact intro; but
   the section it adds, titled "Ateliers" and published at /fr/ateliers/, holds no project at all:
   its page shows neither engagements nor projects, only the contact section. The example
   site's work/ section is still built. */
export const SITE_WITH_AN_EMPTY_WORK_LIST_AND_CONTACT = testSite('empty-work-list-and-contact');

/* Like SITE_WITH_PROJECTS_ONLY_AND_CONTACT, this site names ateliers/ in its workSection
   site param (see tests/fixtures/engagements-and-contact/hugo.toml) and replaces both home pages
   with ones that feature no projects but declare a fictional clockmaker's contact intro; but the
   section it adds, titled "Ateliers" and published at /fr/ateliers/, holds, in French only, two
   engagements (kind = 'engagement'), "Horloge de clocher" and "Régulateur de gare", and no
   project: its page shows the engagements, then the contact section. The example site's work/
   section is still built. */
export const SITE_WITH_ENGAGEMENTS_ONLY_AND_CONTACT = testSite('engagements-and-contact');

/* The example site's French home page shows its featured projects, its background, then its
   contact section: this site replaces that home page with the one of
   tests/fixtures/background-and-contact-without-work/content, without a hero, clients nor
   featured projects, which declares a fictional bookbinder's background and contact intro, so
   that the contact section comes right after the background. */
export const SITE_WITH_BACKGROUND_AND_CONTACT_WITHOUT_PROJECTS = testSite('background-and-contact-without-work');

/* The example site's work pages have no link in their body: this site adds the French project
   page of tests/fixtures/links-in-the-body/content, "Carillon du beffroi", published at
   /fr/realisations/carillon-beffroi/, whose body has a link in a paragraph, "la société d’histoire
   locale", and one in a list item, "le cahier du dernier carillonneur". */
export const SITE_WITH_LINKS_IN_A_WORK_BODY = testSite('links-in-the-body');

/* The example site has no link written in the content shown on the ink: this site replaces the
   French home page with the one of tests/fixtures/links-on-the-ink/content, without a hero,
   clients, featured projects, background nor contact section, whose content has a link in a
   paragraph, "le musée de l’horlogerie de Vallorbe", and one in a list item, "l’inventaire de
   l’atelier". It adds a plain page, "Page avec liens", published at /fr/page-avec-liens/, whose
   body has "l’association des amis du cadran" in a paragraph and "le catalogue du fournisseur"
   in a list item, and a section without pages, carnet/, "Carnet d’atelier", published at
   /fr/carnet/, whose intro has "les registres de la corporation" in a paragraph and "le journal
   des réglages" in a list item. */
export const SITE_WITH_LINKS_ON_THE_INK = testSite('links-on-the-ink');

/* The example site has no blockquote nor footnote with a link in the content shown on the ink:
   this site replaces the French home page with the one of
   tests/fixtures/quotes-and-footnotes-on-the-ink/content, without a hero, clients, featured
   projects, background nor contact section, whose content has a link in a paragraph of a
   blockquote, "la revue des horlogers du Jura", and one in a footnote, "le répertoire des
   régulateurs". It adds a plain page, "Page avec citation", published at
   /fr/page-avec-citation/, whose body has "la chronique du village de Morbier" in a paragraph of
   a blockquote and "le carnet de la sacristie" in a footnote. */
export const SITE_WITH_QUOTES_AND_FOOTNOTES_ON_THE_INK = testSite('quotes-and-footnotes-on-the-ink');

/* The example site has no list in a blockquote with a link in the content shown on the ink: this
   site replaces the French home page with the one of
   tests/fixtures/lists-in-quotes-on-the-ink/content, without a hero, clients, featured projects,
   background nor contact section, whose content has a link in a list item of a blockquote, "le
   registre des pendules de l’hospice". It adds a plain page, "Page avec liste citée", published at
   /fr/page-avec-liste-citee/, whose body has "le livre de comptes de la fabrique" in a list item of
   a blockquote. */
export const SITE_WITH_LISTS_IN_QUOTES_ON_THE_INK = testSite('lists-in-quotes-on-the-ink');

/* The example site's French CV cites a single mission by its page: this site replaces that CV with
   the one of tests/fixtures/cv-with-forfait/content, which cites the same mission,
   'work/horloge-astronomique', then declares a forfait block, an entry without page whose title,
   years and intro the CV page writes itself. The French engagement 'work/restauration-pendule',
   which that CV no longer cites, is replaced with a copy that declares [params.cv] exclude = true. */
export const SITE_WITH_A_FORFAIT_BLOCK_ON_THE_CV = testSite('cv-with-forfait');

/* The example site's CVs cite their mission, 'work/horloge-astronomique', by its page alone: this
   site replaces the French and English CVs with those of tests/fixtures/cv-with-a-mission-intro/content,
   the example site's with an intro next to that page reference, a paragraph of context each CV page
   writes itself for that mission, in its own language. Like SITE_WITH_A_CONDENSED_CV, it gives the CV
   section the `condensed` output format too (see tests/fixtures/cv-with-a-mission-intro/hugo.toml), at
   /fr/cv/condensed.html and /en/cv/condensed.html, where the French CV keeps two highlights per
   mission ([params.condensed] highlights = 2) and the English one, one. */
export const SITE_WITH_A_MISSION_INTRO_ON_THE_CV = testSite('cv-with-a-mission-intro');

/* To tell the order of a forfait block's clients from the work section's order, this site adds two
   French engagements to the work section, "Cartel en vernis Martin" (work/cartel-vernis, weight 1)
   and "Pendule de voyage à répétition" (work/pendule-de-voyage, weight 2), which the section lists
   in that order, and replaces the French CV with the one of
   tests/fixtures/forfait-clients-against-the-section-order/content, whose forfait block cites them
   the other way round: 'work/pendule-de-voyage', then 'work/cartel-vernis'. The French engagement
   'work/restauration-pendule', which that CV does not cite, is replaced with a copy that declares
   [params.cv] exclude = true. */
export const SITE_WITH_FORFAIT_CLIENTS_AGAINST_THE_SECTION_ORDER = testSite(
  'forfait-clients-against-the-section-order',
);

/* A forfait client's part may give its name alone: this site replaces the French
   'work/restauration-pendule' with a copy of
   tests/fixtures/forfait-client-part-without-description/content whose three [[params.parts]] are
   the example site's, but whose second one, "Suspension du balancier", has a name and no
   description. It keeps the example site's French CV, whose forfait block cites that client. Both
   the CV tests and the work section's list (/fr/realisations/), where that engagement shows its
   parts, use it: a change made for one must keep the other's part without a description. */
export const SITE_WITH_A_FORFAIT_CLIENT_PART_WITHOUT_DESCRIPTION = testSite('forfait-client-part-without-description');

/* A forfait client's part may give its description alone: this site replaces the French
   'work/restauration-pendule' with a copy of
   tests/fixtures/forfait-client-part-without-name/content whose three [[params.parts]] are the
   example site's, but whose second one, "Remplacement du fil de soie et réglage du battement.", has
   a description and no name. It keeps the example site's French CV, whose forfait block cites that
   client. Both the CV tests and the work section's list (/fr/realisations/), where that engagement
   shows its parts, use it: a change made for one must keep the other's part without a name. */
export const SITE_WITH_A_FORFAIT_CLIENT_PART_WITHOUT_NAME = testSite('forfait-client-part-without-name');

/* To tell the order of the CV's experiences from a grouping by kind and from the work section's
   order, this site adds two French engagements to the work section, "Carillon du beffroi"
   (work/carillon-beffroi, weight 1) and "Remontoir de l’horloge de la gare" (work/remontoir-gare,
   weight 2), which the section lists in that order, and replaces the CV with the one of
   tests/fixtures/cv-experiences-against-the-section-order/content, which declares the mission
   'work/remontoir-gare', then a forfait block, "Restaurations au forfait pour des particuliers",
   then the mission 'work/carillon-beffroi'. The French engagements 'work/horloge-astronomique' and
   'work/restauration-pendule', which that CV does not cite, are replaced with copies that declare
   [params.cv] exclude = true. */
export const SITE_WITH_CV_EXPERIENCES_AGAINST_THE_SECTION_ORDER = testSite('cv-experiences-against-the-section-order');

/* The example site's CV pages only have their complete version: this site gives the CV section, in
   both languages, the theme's `condensed` output format too (see tests/fixtures/condensed-cv/hugo.toml),
   so that the example site's French and English CV pages, unchanged, also get a condensed version,
   at /fr/cv/condensed.html and /en/cv/condensed.html. */
export const SITE_WITH_A_CONDENSED_CV = testSite('condensed-cv');

/* Like SITE_WITH_A_CONDENSED_CV, this site gives the CV section the `condensed` output format (see tests/fixtures/condensed-cv-under-a-hero-listing-the-forfait-stack/hugo.toml), and it
   replaces the French home page with the one of
   tests/fixtures/condensed-cv-under-a-hero-listing-the-forfait-stack/content, without background,
   clients nor projects, whose hero stack lists every stack item of the example site's forfait block's
   clients, 'work/restauration-pendule' and 'work/regulateur-noyer': 'Soie', 'Invar', 'Laiton',
   'Noyer', 'Bronze doré'. The French CV pages are still the example site's. */
export const SITE_WITH_A_CONDENSED_CV_UNDER_A_HERO_LISTING_ITS_FORFAIT_STACK = testSite(
  'condensed-cv-under-a-hero-listing-the-forfait-stack',
);

/* Like SITE_WITH_A_CONDENSED_CV_UNDER_A_HERO_LISTING_ITS_FORFAIT_STACK, but the French home page of
   tests/fixtures/condensed-cv-under-a-hero-without-stack/content has a hero that gives a title and
   leaves out the stack key: no stack at all. */
export const SITE_WITH_A_CONDENSED_CV_UNDER_A_HERO_WITHOUT_STACK = testSite('condensed-cv-under-a-hero-without-stack');

/* To tell a forfait block's stack ordered by how many of its clients use each item from one in order
   of first appearance, this site adds three French engagements to the work section, "Carillon de
   salon à huit timbres" (work/carillon-salon, weight 1), "Pendule de voyage à répétition"
   (work/pendule-de-voyage, weight 2) and "Cartel en vernis Martin" (work/cartel-vernis, weight 3), and
   replaces the French CV with the one of
   tests/fixtures/condensed-cv-of-forfait-clients-sharing-stack-items/content, which asks for the
   theme's `condensed` output format itself, at /fr/cv/condensed.html, cites the mission
   'work/horloge-astronomique', then declares a forfait block, "Restaurations au forfait pour des
   collectionneurs", whose clients are, in that order, 'work/cartel-vernis', 'work/pendule-de-voyage'
   and 'work/carillon-salon', against the section's order. Their stacks:
   - cartel-vernis: ['Vernis Martin', 'Laiton'];
   - pendule-de-voyage: ['Bronze', 'Laiton', 'Verre biseauté'];
   - carillon-salon: ['Verre biseauté', 'Laiton', 'Vernis Martin', 'Acier trempé'].
   The French engagement 'work/restauration-pendule', which that CV does not cite, is replaced with a
   copy that declares [params.cv] exclude = true. The French home page is replaced too, with one
   without background, clients nor projects, whose hero stack lists every one of those items. */
export const SITE_WITH_A_CONDENSED_CV_OF_FORFAIT_CLIENTS_SHARING_STACK_ITEMS = testSite(
  'condensed-cv-of-forfait-clients-sharing-stack-items',
);

/* The example site's CV pages declare no [params.condensed] stack: this site replaces the French and
   English CVs with those of tests/fixtures/condensed-cv-with-a-short-forfait-stack/content, the example
   site's, which cite the mission 'work/horloge-astronomique', then a forfait block whose clients are
   'work/restauration-pendule' and 'work/regulateur-noyer', with [params.condensed] stack = 2 in French
   and stack = 3 in English. Like SITE_WITH_A_CONDENSED_CV, it gives the CV section the `condensed`
   output format too (see tests/fixtures/condensed-cv-with-a-short-forfait-stack/hugo.toml), at
   /fr/cv/condensed.html and /en/cv/condensed.html. The home pages and the work pages are still the
   example site's. */
export const SITE_WITH_CONDENSED_CVS_KEEPING_THE_FIRST_FORFAIT_STACK_ITEMS = testSite(
  'condensed-cv-with-a-short-forfait-stack',
);

/* Like SITE_WITH_CONDENSED_CVS_KEEPING_THE_FIRST_FORFAIT_STACK_ITEMS, but this site replaces the
   French CV alone, with the one of tests/fixtures/condensed-cv-without-a-forfait-stack/content, the
   example site's, which cites the mission 'work/horloge-astronomique', then a forfait block whose
   clients are 'work/restauration-pendule' and 'work/regulateur-noyer', with [params.condensed]
   stack = 0, as highlights = 0 keeps no highlight. It gives the CV section the `condensed` output
   format too (see tests/fixtures/condensed-cv-without-a-forfait-stack/hugo.toml), at
   /fr/cv/condensed.html. The home pages, the work pages and the English CV are still the example
   site's. */
export const SITE_WITH_A_CONDENSED_CV_KEEPING_NO_FORFAIT_STACK_ITEM = testSite('condensed-cv-without-a-forfait-stack');

/* The example site's French CV shows skill groups, from its home page's background, the soft skills
   among them, as its last group, with cvOnly = true: this site replaces both pages with those of
   tests/fixtures/cv-without-skills/content, a French home page, without a hero, clients, projects
   nor background, so without skill groups, soft skills included, and a French CV page, the example
   site's with a fictional upholsterer's two education entries in its params.education. Like
   SITE_WITH_A_CONDENSED_CV, it gives the CV section the `condensed` output format too (see
   tests/fixtures/cv-without-skills/hugo.toml): that French CV shows neither skill groups nor
   soft skills, at /fr/cv/ nor at /fr/cv/condensed.html. */
export const SITE_WITH_A_CV_WITHOUT_SKILLS = testSite('cv-without-skills');

/* The example site's CV fits on one printed page: this site gives the French CV several, to print
   the edges where one page ends and the next begins. It replaces the French CV with the one of
   tests/fixtures/long-cv/content, longer in every part: a longer profile, two contact
   lines, six missions of four to twelve highlights each — the second highlight of
   'work/carillon-cathedrale' long enough to take five printed lines, the twelve of
   'work/horloges-gare', the last of them three printed lines long, enough to bring the heading of the
   next mission, 'work/pendules-hotel-de-ville', down to the bottom of the third page of the complete
   CV, below the education and skill groups that come before the experiences, too low for its first
   highlight — five of them engagements
   the fixture adds to the work section, 'work/automate-musee', 'work/carillon-cathedrale',
   'work/horloges-gare', 'work/pendules-hotel-de-ville' and 'work/atelier-ecole', the sixth the
   example site's 'work/horloge-astronomique' — and a forfait block of four clients, the example
   site's 'work/restauration-pendule' and 'work/regulateur-noyer' and the fixture's
   'work/cartel-vernis' and 'work/pendule-voyage', and four degrees in its params.education. It also
   replaces the French home page, whose skill groups the CV shows, with one of six skill groups: five
   the home page shows too, then the soft skills, 'Savoir-être', seven of them, with cvOnly = true.
   The CV asks for the condensed version too, at /fr/cv/condensed.html, with two highlights per
   mission. The English pages are the example site's. */
export const SITE_WITH_A_LONG_CV = testSite('long-cv');

/* The example site's CV cites no mission without highlights: this site replaces the French CV with
   the one of tests/fixtures/cv-with-a-mission-without-highlights/content, which cites two missions
   the fixture adds to the work section, 'work/regulateurs-observatoire', whose twelve highlights
   fill most of the first printed page, and 'work/remontoir-clocher', whose page declares no
   highlights, so that its heading block is all the CV shows of it, small enough to fit below them;
   then the example site's mission 'work/horloge-astronomique', whose heading block and first
   highlight do not fit below it on that page; then a forfait block of the example site's two
   clients, 'work/restauration-pendule' and 'work/regulateur-noyer'. That CV declares no education
   nor languages, and the fixture replaces the French home page with the example site's without its
   skill groups: the CV shows its header, its profile and its experiences alone, so that what its
   first page holds does not depend on where the CV places those parts. */
export const SITE_WITH_A_MISSION_WITHOUT_HIGHLIGHTS_ON_THE_CV = testSite('cv-with-a-mission-without-highlights');

/* tests/fixtures/long-cv's French CV shows its education and skill groups, which take room on its
   first printed page or not depending on where the CV places them: this site replaces the French CV
   with the one of tests/fixtures/cv-with-an-experience-across-the-first-page/content, long-cv's
   profile and contact lines without education nor languages, and the French home page with the
   example site's without its skill groups, so that the CV shows its header, its profile and its
   experiences alone. It cites two missions the fixture adds to the work section, copies of long-cv's:
   'work/automate-musee', which the first printed page holds whole, then 'work/carillon-cathedrale',
   whose heading block and first highlight fit below it on that page, but whose eight highlights do
   not; then the example site's mission 'work/horloge-astronomique' and a forfait block of its two
   clients, 'work/restauration-pendule' and 'work/regulateur-noyer'. */
export const SITE_WITH_AN_EXPERIENCE_ACROSS_THE_FIRST_PRINTED_PAGE = testSite(
  'cv-with-an-experience-across-the-first-page',
);

/* The example site's education entries take a line each: this site replaces the French CV with the
   one of tests/fixtures/cv-with-long-education/content, whose ten education entries, in its
   params.education, take four to seven printed lines each, so that the education runs across the
   end of the first printed page of the CV, complete and condensed, whether the CV places it before
   or after its experiences: some entries print on the first page, the others on the second. That
   CV asks for the condensed version too, at /fr/cv/condensed.html, with two highlights per mission,
   and otherwise cites what the example site's French CV does. The fixture's French home page
   declares a title alone: no hero, clients, projects nor background. The English pages are the
   example site's. */
export const SITE_WITH_A_LONG_EDUCATION_ON_THE_CV = testSite('cv-with-long-education');

/* The example site's CV pages declare no [params.condensed]: this site replaces the French CV with the
   one of tests/fixtures/condensed-cv-with-two-highlights/content, which asks for the theme's
   `condensed` output format itself (outputs = ['html', 'condensed']), so that it also gets a condensed
   version at /fr/cv/condensed.html, declares [params.condensed] highlights = 2 and cites the mission
   'work/horloge-astronomique', whose page declares four params.cv.highlights. The French engagement
   'work/restauration-pendule', which that CV does not cite, is replaced with a copy that declares
   [params.cv] exclude = true; the two sites below do the same. */
export const SITE_WITH_A_CONDENSED_CV_OF_TWO_HIGHLIGHTS = testSite('condensed-cv-with-two-highlights');

/* The same as SITE_WITH_A_CONDENSED_CV_OF_TWO_HIGHLIGHTS, with the French CV of
   tests/fixtures/condensed-cv-with-three-highlights/content, which declares [params.condensed]
   highlights = 3. */
export const SITE_WITH_A_CONDENSED_CV_OF_THREE_HIGHLIGHTS = testSite('condensed-cv-with-three-highlights');

/* The same as SITE_WITH_A_CONDENSED_CV_OF_TWO_HIGHLIGHTS, with the French CV of
   tests/fixtures/condensed-cv-with-ten-highlights/content, which declares [params.condensed]
   highlights = 10, more than the four params.cv.highlights of the mission it cites. */
export const SITE_WITH_A_CONDENSED_CV_OF_TEN_HIGHLIGHTS = testSite('condensed-cv-with-ten-highlights');

/* The example site's French CV only cites mission pages that exist: this site replaces it with the
   one of tests/fixtures/cv-citing-a-missing-mission/content, which cites the mission
   'work/horloge-astronomique', then 'work/mission-fictive-introuvable', a page that does not exist.
   The French engagement 'work/restauration-pendule', which that CV does not cite, is replaced with a
   copy that declares [params.cv] exclude = true. */
export const SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_NOT_FOUND = testSite('cv-citing-a-missing-mission');

/* The same for the English CV: this site replaces it with the one of
   tests/fixtures/english-cv-citing-a-missing-mission/content, which cites the mission
   'work/horloge-astronomique', then 'work/imaginary-missing-mission', a page that does not exist.
   The English engagement 'work/restauration-pendule', which that CV does not cite, is replaced with
   a copy that declares [params.cv] exclude = true. */
export const SITE_WITH_AN_ENGLISH_CV_CITING_A_MISSION_NOT_FOUND = testSite('english-cv-citing-a-missing-mission');

/* The example site's French CV only cites forfait client pages that exist: this site replaces it
   with the one of tests/fixtures/cv-citing-a-missing-forfait-client/content, whose forfait block
   cites the engagement 'work/restauration-pendule', then 'work/client-fictif-introuvable', a page
   that does not exist. */
export const SITE_WITH_A_FRENCH_CV_CITING_A_FORFAIT_CLIENT_NOT_FOUND = testSite('cv-citing-a-missing-forfait-client');

/* The same for the English CV: this site replaces it with the one of
   tests/fixtures/english-cv-citing-a-missing-forfait-client/content, whose forfait block cites the
   engagement 'work/restauration-pendule', then 'work/imaginary-missing-client', a page that does not
   exist. */
export const SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_NOT_FOUND = testSite(
  'english-cv-citing-a-missing-forfait-client',
);

/* The example site's French CV cites each page once: this site replaces it with the one of
   tests/fixtures/cv-citing-a-mission-twice/content, which cites the mission
   'work/horloge-astronomique', then the example site's forfait block, whose clients are
   'work/restauration-pendule' and 'work/regulateur-noyer', then 'work/horloge-astronomique'
   again, as a mission. Every page it cites exists. */
export const SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_TWICE = testSite('cv-citing-a-mission-twice');

/* The example site's English CV cites each page once: this site replaces it with the one of
   tests/fixtures/english-cv-citing-a-mission-as-a-client/content, which cites the mission
   'work/horloge-astronomique', then the example site's forfait block, whose clients are
   'work/restauration-pendule' and 'work/regulateur-noyer', then 'work/restauration-pendule'
   again, this time as a mission. Every page it cites exists. */
export const SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_AS_A_MISSION = testSite(
  'english-cv-citing-a-mission-as-a-client',
);

/* The same as SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_TWICE, under two spellings: this site
   replaces the French CV with the one of tests/fixtures/cv-citing-a-mission-under-two-spellings/content,
   which cites the mission 'work/horloge-astronomique', then the example site's forfait block, then
   '/work/horloge-astronomique', with a leading slash, as a mission. Every page it cites exists. */
export const SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_UNDER_TWO_SPELLINGS = testSite(
  'cv-citing-a-mission-under-two-spellings',
);

/* The same for the English CV: this site replaces it with the one of
   tests/fixtures/english-cv-citing-a-client-under-two-spellings/content, which cites the mission
   'work/horloge-astronomique', then a forfait block whose clients are '/work/restauration-pendule',
   with a leading slash, and 'work/regulateur-noyer', then 'work/restauration-pendule', without it,
   as a mission. Every page it cites exists. */
export const SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_UNDER_TWO_SPELLINGS = testSite(
  'english-cv-citing-a-client-under-two-spellings',
);

/* The same as SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_TWICE, with a trailing slash: this site
   replaces the French CV with the one of
   tests/fixtures/cv-citing-a-mission-with-a-trailing-slash/content, which cites the mission
   'work/horloge-astronomique', then the example site's forfait block, then
   'work/horloge-astronomique/', with a trailing slash, as a mission. Every page it cites exists. */
export const SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_WITH_A_TRAILING_SLASH = testSite(
  'cv-citing-a-mission-with-a-trailing-slash',
);

/* The same for the English CV, with the content file's extension: this site replaces it with the
   one of tests/fixtures/english-cv-citing-a-client-with-its-file-extension/content, which cites
   the mission 'work/horloge-astronomique', then a forfait block whose clients are
   'work/restauration-pendule.md', with its content file's extension, and 'work/regulateur-noyer',
   then 'work/restauration-pendule', without it, as a mission. Every page it cites exists. */
export const SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_WITH_ITS_FILE_EXTENSION = testSite(
  'english-cv-citing-a-client-with-its-file-extension',
);

/* The same as SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_TWICE, in another letter case: this site
   replaces the French CV with the one of
   tests/fixtures/cv-citing-a-mission-in-another-letter-case/content, which cites the mission
   'Work/Horloge-Astronomique', with capitals, then the example site's forfait block, then
   'work/horloge-astronomique', in lower case, as a mission. Every page it cites exists. */
export const SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_IN_ANOTHER_LETTER_CASE = testSite(
  'cv-citing-a-mission-in-another-letter-case',
);

/* The same, with the name of the page bundle's content file, language included: this site
   replaces the French CV with the one of
   tests/fixtures/cv-citing-a-mission-by-its-bundle-file-name/content, which cites the mission
   'work/horloge-astronomique', then the example site's forfait block, then
   'work/horloge-astronomique/index.fr.md' as a mission. Every page it cites exists. */
export const SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_BY_ITS_BUNDLE_FILE_NAME = testSite(
  'cv-citing-a-mission-by-its-bundle-file-name',
);

/* The same for the English CV, with the name of a single page's content file, language
   included: this site replaces it with the one of
   tests/fixtures/english-cv-citing-a-client-by-its-file-name-with-language/content, which cites
   the mission 'work/horloge-astronomique', then a forfait block whose clients are
   'work/restauration-pendule' and 'work/regulateur-noyer.en.md', then 'work/regulateur-noyer' as
   a mission. Every page it cites exists. */
export const SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_BY_ITS_FILE_NAME_WITH_LANGUAGE = testSite(
  'english-cv-citing-a-client-by-its-file-name-with-language',
);

/* No page of the example site declares [params.cv] exclude: this site replaces the French
   'work/montre-grande-complication' with a copy of
   tests/fixtures/cv-citing-an-excluded-mission/content that declares [params.cv] exclude = true,
   and the French CV with one that cites the mission 'work/horloge-astronomique', then the example
   site's forfait block, whose clients are 'work/restauration-pendule' and 'work/regulateur-noyer',
   then 'work/montre-grande-complication' as a mission. Every page it cites exists, once. */
export const SITE_WITH_A_FRENCH_CV_CITING_AN_EXCLUDED_MISSION = testSite('cv-citing-an-excluded-mission');

/* The same for a forfait client of the English CV: this site replaces the English
   'work/regulateur-noyer' with a copy of tests/fixtures/english-cv-citing-an-excluded-client/content
   that declares [params.cv] exclude = true, and keeps the example site's English CV, whose forfait
   block cites it as a client. Every page that CV cites exists, once. */
export const SITE_WITH_AN_ENGLISH_CV_CITING_AN_EXCLUDED_FORFAIT_CLIENT = testSite(
  'english-cv-citing-an-excluded-client',
);

/* Each forfait client page of the example site gives its line for the CV: this site replaces the
   French 'work/regulateur-noyer' with a copy of
   tests/fixtures/cv-citing-a-forfait-client-without-line/content that has no [params.cv] table at
   all, and keeps the example site's French CV, whose forfait block cites 'work/restauration-pendule',
   which gives its line, then 'work/regulateur-noyer'. That CV also cites the mission
   'work/horloge-astronomique', which gives highlights and no line. Every page it cites exists, once,
   and none is excluded. */
export const SITE_WITH_A_FRENCH_CV_CITING_A_FORFAIT_CLIENT_WITHOUT_LINE = testSite(
  'cv-citing-a-forfait-client-without-line',
);

/* The same for the English CV: this site replaces the English 'work/restauration-pendule' with a copy
   of tests/fixtures/english-cv-citing-a-forfait-client-without-line/content whose [params.cv] table
   gives highlights, as a mission page would, but no line, and keeps the example site's English CV,
   whose forfait block cites 'work/restauration-pendule' first, then 'work/regulateur-noyer', which
   gives its line. Every page it cites exists, once, and none is excluded. */
export const SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_WITHOUT_LINE = testSite(
  'english-cv-citing-a-forfait-client-without-line',
);

/* This site gives the CV section, in both languages, the theme's `condensed` output format (see
   tests/fixtures/condensed-cv-citing-a-forfait-client-without-short-line/hugo.toml, the same as
   tests/fixtures/condensed-cv/hugo.toml), and replaces the French 'work/regulateur-noyer' with a
   copy of tests/fixtures/condensed-cv-citing-a-forfait-client-without-short-line/content whose
   [params.cv] table gives its line but no short line. It keeps the example site's French CV, whose
   forfait block cites 'work/restauration-pendule', then 'work/regulateur-noyer'. Every page it
   cites exists, once, none is excluded, and each forfait client gives its line. */
export const SITE_WITH_A_FRENCH_CONDENSED_CV_CITING_A_FORFAIT_CLIENT_WITHOUT_SHORT_LINE = testSite(
  'condensed-cv-citing-a-forfait-client-without-short-line',
);

/* The same for the English CV: this site gives the CV section the `condensed` output format too,
   replaces the English 'work/restauration-pendule' with a copy of
   tests/fixtures/english-condensed-cv-citing-a-forfait-client-without-short-line/content whose
   [params.cv] table gives its line but no short line. It keeps the example site's English CV, whose
   forfait block cites 'work/restauration-pendule' first, then 'work/regulateur-noyer'. Every page
   it cites exists, once, none is excluded, and each forfait client gives its line. */
export const SITE_WITH_AN_ENGLISH_CONDENSED_CV_CITING_A_FORFAIT_CLIENT_WITHOUT_SHORT_LINE = testSite(
  'english-condensed-cv-citing-a-forfait-client-without-short-line',
);

/* The condensed CV shows a forfait client's [params.cv] line, and the theme no longer reads its
   [params.cv] short line: this site replaces the French 'work/regulateur-noyer' and the English
   'work/restauration-pendule' with the copies of tests/fixtures/clients-keeping-a-retired-summary/content,
   each still declaring a short line next to its line. It keeps the example site's CV pages, whose
   forfait blocks cite 'work/restauration-pendule', then 'work/regulateur-noyer': the French page
   that keeps its short line is cited second, the English one first. Every page they cite exists,
   once, none is excluded, and each forfait client gives its line. Its folder name avoids the words
   short and line, the language codes and the cited pages' names, which the error-message
   assertion looks for. */
export const SITE_WITH_FORFAIT_CLIENTS_STILL_DECLARING_A_SHORT_LINE = testSite('clients-keeping-a-retired-summary');

/* The same with an empty short line: this site replaces the French 'work/regulateur-noyer' and the
   English 'work/restauration-pendule' with the copies of
   tests/fixtures/clients-keeping-an-emptied-retired-summary/content, each still declaring
   short = '' next to its line. It keeps the example site's CV pages, whose forfait blocks cite
   'work/restauration-pendule', then 'work/regulateur-noyer'. Every page they cite exists, once,
   none is excluded, and each forfait client gives its line. Its folder name avoids the words short
   and line, the language codes and the cited pages' names, which the error-message assertion
   looks for. */
export const SITE_WITH_FORFAIT_CLIENTS_STILL_DECLARING_AN_EMPTY_SHORT_LINE = testSite(
  'clients-keeping-an-emptied-retired-summary',
);

/* The example site's French CV cites each of its French engagement pages: this site keeps that CV,
   which cites 'work/horloge-astronomique' as a mission and 'work/restauration-pendule', then the
   project 'work/regulateur-noyer', as forfait clients, and leaves out the project
   'work/montre-grande-complication', and adds the French pages of
   tests/fixtures/cv-leaving-out-an-engagement/content: the engagement 'work/horloge-de-mairie', which
   the CV does not cite and which declares no [params.cv] exclude, and the engagement
   'work/pendule-de-salon', which the CV does not cite either but which declares [params.cv]
   exclude = true. Every page the CV cites exists, once, gives what its place on the CV asks for, and
   none is excluded. */
export const SITE_WITH_A_FRENCH_ENGAGEMENT_LEFT_OFF_THE_CV = testSite('cv-leaving-out-an-engagement');

/* The same for the English CV: this site keeps the example site's English CV, which cites the same
   pages, and adds the English pages of tests/fixtures/english-cv-leaving-out-an-engagement/content:
   the engagement 'work/horloge-de-phare', which the CV does not cite and which declares no
   [params.cv] exclude, and the engagement 'work/pendule-de-salon', which declares [params.cv]
   exclude = true. */
export const SITE_WITH_AN_ENGLISH_ENGAGEMENT_LEFT_OFF_THE_CV = testSite('english-cv-leaving-out-an-engagement');

/* Like SITE_WITH_A_FRENCH_ENGAGEMENT_LEFT_OFF_THE_CV, this site keeps the example site's French CV,
   whose every cited page, in work/, exists, once, and gives what its place on the CV asks for; but it
   names ateliers/ in its workSection site param (see
   tests/fixtures/cv-leaving-out-an-engagement-of-another-section/hugo.toml), replaces both home pages
   with ones that feature no projects, and adds that section, whose one page, in French only, is the
   engagement 'ateliers/horloge-de-beffroi', which the CV does not cite and which declares no
   [params.cv] exclude. The example site's work/ section is still built, its engagements all cited or
   excluded. */
export const SITE_WITH_A_FRENCH_ENGAGEMENT_OF_ANOTHER_SECTION_LEFT_OFF_THE_CV = testSite(
  'cv-leaving-out-an-engagement-of-another-section',
);

/* The same for the English CV: this site keeps the example site's English CV, names ateliers/ in its
   workSection site param, replaces both home pages with ones that feature no projects, and adds that
   section, whose one page, in English only, is the engagement 'ateliers/horloge-de-port', which the CV
   does not cite and which declares no [params.cv] exclude. */
export const SITE_WITH_AN_ENGLISH_ENGAGEMENT_OF_ANOTHER_SECTION_LEFT_OFF_THE_CV = testSite(
  'english-cv-leaving-out-an-engagement-of-another-section',
);

/* The soft skills are a skill group of the home page's background, with cvOnly = true, which only
   the CV shows: this site replaces the French and English CVs with those of
   tests/fixtures/cv-listing-its-qualities-itself/content, the example site's CV pages still
   declaring their soft skills in their front matter, in a params.softSkills list: in French,
   'Patience', 'Minutie', 'Sens de l’écoute' and 'Goût de la transmission'; in English,
   'Steadiness', 'Painstaking care', 'Attentive listening' and 'Eagerness to pass on the craft'. The
   home pages are still the example site's. Its folder name avoids the words softSkills, skill,
   group, cvOnly and true and the language codes, which the error-message assertion looks for. */
export const SITE_WITH_CV_PAGES_DECLARING_SOFT_SKILLS = testSite('cv-listing-its-qualities-itself');

/* The same CV pages, whose soft skills are left empty rather than listed: this site replaces the
   French and English CVs with those of tests/fixtures/cv-with-its-qualities-left-blank/content,
   the French CV page declaring params.softSkills as an empty list, [], and the English one as an
   empty text, ''. The home pages are still the example site's. Its folder name avoids the same
   words. */
export const SITE_WITH_CV_PAGES_DECLARING_EMPTY_SOFT_SKILLS = testSite('cv-with-its-qualities-left-blank');

/* The example site's e-mail address is 'jean@example.org' and its phone number '+33 1 99 00 12 34':
   this site declares others in its params, 'camille@example.net' and '+33 1 99 00 56 78' (see
   tests/fixtures/other-cv-contact/hugo.toml); its CV pages are still the example site's. */
export const SITE_WITH_OTHER_CONTACT_DETAILS = testSite('other-cv-contact');

/* The example site's profiles are 'LinkedIn', 'GitHub' and 'GitHub (atelier)': this site declares
   two others in its params, 'Mastodon' and 'Codeberg' (see tests/fixtures/other-profiles/hugo.toml);
   its home pages, with their contact intro, are still the example site's. */
export const SITE_WITH_OTHER_PROFILES = testSite('other-profiles');

/* The example site declares three profiles in its params: this site empties that list
   (tests/fixtures/without-profiles/hugo.toml, `profiles = []`, the closest to a site that declares
   none); its home pages, with their contact intro, are still the example site's. */
export const SITE_WITHOUT_PROFILES = testSite('without-profiles');

/* The example site's author is 'Jean Exemple' and its CV pages are titled 'CV': this site declares
   another author in its params, 'Lucie Imaginaire' (see tests/fixtures/other-cv-title/hugo.toml), and
   replaces the French CV with the one of tests/fixtures/other-cv-title/content, the example site's
   under another title, 'Parcours professionnel'. */
export const SITE_WITH_ANOTHER_AUTHOR_AND_CV_TITLE = testSite('other-cv-title');

/* The example site's website is 'https://atelier.jean-exemple.example': this site declares another
   in its params, 'http://www.autre-exemple.example/', with another scheme and a final slash (see
   tests/fixtures/other-cv-website/hugo.toml); its CV pages are still the example site's. */
export const SITE_WITH_ANOTHER_WEBSITE = testSite('other-cv-website');

/* The example site's website, 'https://atelier.jean-exemple.example', is written with its scheme: this
   site declares another in its params, 'atelier.autre-exemple.example', written without any scheme (see
   tests/fixtures/cv-website-without-scheme/hugo.toml); its CV pages are still the example site's. */
export const SITE_WITH_A_WEBSITE_WRITTEN_WITHOUT_ITS_SCHEME = testSite('cv-website-without-scheme');

/* The example site's website, 'https://atelier.jean-exemple.example', is written with its scheme: this
   site declares another in its params, '//www.autre-exemple.example/', written protocol-relative, with
   its two leading slashes but no scheme (see tests/fixtures/cv-website-protocol-relative/hugo.toml); its
   CV pages are still the example site's. */
export const SITE_WITH_A_PROTOCOL_RELATIVE_WEBSITE = testSite('cv-website-protocol-relative');

/* The example site's phone number, '+33 1 99 00 12 34', is written with ordinary spaces: this site
   writes another one as French typography does, '+33 1 99 00 43 21' with a non-breaking space
   (U+00A0) after '+33' and after '1', and narrow non-breaking spaces (U+202F) between the other pairs
   of digits, without any ordinary space (see tests/fixtures/cv-phone-with-non-breaking-spaces/hugo.toml);
   its CV pages are still the example site's. */
export const SITE_WITH_A_PHONE_NUMBER_WRITTEN_WITH_NON_BREAKING_SPACES = testSite('cv-phone-with-non-breaking-spaces');

/* The example site's phone number, '+33 1 99 00 12 34', is written with ordinary spaces: this site
   writes another one, '+33 1 99 00 87 65', spaced with other Unicode spaces, an en space (U+2002)
   after '+33', a figure space (U+2007) after '1', and thin spaces (U+2009) between the other pairs of
   digits, without any ordinary space (see tests/fixtures/cv-phone-with-other-unicode-spaces/hugo.toml);
   its CV pages are still the example site's. */
export const SITE_WITH_A_PHONE_NUMBER_SPACED_WITH_OTHER_UNICODE_SPACES = testSite('cv-phone-with-other-unicode-spaces');

/* The example site's phone number, '+33 1 99 00 12 34', is written without its trunk prefix: this site
   writes the same number with the French trunk prefix in brackets after the country code,
   '+33 (0)1 99 00 12 34' (see tests/fixtures/cv-phone-with-trunk-prefix/hugo.toml); its CV pages are
   still the example site's. */
export const SITE_WITH_A_PHONE_NUMBER_WRITTEN_WITH_ITS_TRUNK_PREFIX = testSite('cv-phone-with-trunk-prefix');

/* The example site's phone number, '+33 1 99 00 12 34', is written with ordinary spaces and without
   its trunk prefix: this site writes another one, '+33 (0)1 99 00 24 68', with the French trunk prefix
   in brackets after the country code, a non-breaking space (U+00A0) after '+33' and after '(0)1', and
   narrow non-breaking spaces (U+202F) between the other pairs of digits, without any ordinary space
   (see tests/fixtures/phone-with-trunk-prefix-and-non-breaking-spaces/hugo.toml); its home pages are
   still the example site's. */
export const SITE_WITH_A_PHONE_NUMBER_WITH_TRUNK_PREFIX_AND_NON_BREAKING_SPACES = testSite(
  'phone-with-trunk-prefix-and-non-breaking-spaces',
);

/* The example site declares an e-mail address, a phone number, a website, a birth date and a career
   start, and soft skills, the last skill group of its French home page, with cvOnly = true: this site
   leaves those five params unfilled, empty texts (see
   tests/fixtures/cv-without-personal-details/hugo.toml), and replaces the French home page and CV with
   those of tests/fixtures/cv-without-personal-details/content: the example site's home page with only
   its first two skill groups, 'Mécanique' and 'Finitions', without the soft skills, and the example
   site's CV page, with the example site's two education entries in its params.education. */
export const SITE_WITHOUT_PERSONAL_DETAILS = testSite('cv-without-personal-details');

/* The example site declares a birth date and a career start: this site's YAML configuration leaves
   both without a value, birthDate with nothing after the key and careerStartDate: null, which YAML
   reads as null (see tests/fixtures/cv-dates-left-blank-in-yaml/hugo.yaml); its CV pages are still
   the example site's. */
export const SITE_WITH_BIRTH_AND_CAREER_START_DATES_LEFT_NULL_IN_YAML = testSite('cv-dates-left-blank-in-yaml');

/* The example site declares its author's birth date, 1980-03-15, in its birthDate param (see
   exampleSite/hugo.toml): this site is the example site as it is, built on the author's 47th
   birthday, at noon, far enough from midnight that no time zone moves it to another day. */
export const SITE_BUILT_ON_THE_AUTHORS_BIRTHDAY = exampleSiteBuiltAt(
  'built-on-the-authors-birthday',
  '2027-03-15T12:00:00+01:00',
);

/* The example site as it is, built the day before its author's 47th birthday (born 1980-03-15, see
   SITE_BUILT_ON_THE_AUTHORS_BIRTHDAY), at noon, far enough from midnight that no time zone moves it
   to another day: the author is still 46. */
export const SITE_BUILT_THE_DAY_BEFORE_THE_AUTHORS_BIRTHDAY = exampleSiteBuiltAt(
  'built-the-day-before-the-authors-birthday',
  '2027-03-14T12:00:00+01:00',
);

/* The example site's French CV declares a single free contact line: this site replaces it with the one
   of tests/fixtures/cv-with-several-contact-lines/content, the example site's with three free contact
   lines, 'Permis B', 'Atelier sur rendez-vous' and 'Exempleville-sur-Doubs (Jura)', in that order,
   which no sorting gives. It is built on the 47th birthday of the author, born on 1980-03-15 (see
   SITE_BUILT_ON_THE_AUTHORS_BIRTHDAY), at noon, far enough from midnight that no time zone moves it to
   another day; its phone number, e-mail address and website are still the example site's. */
export const SITE_WITH_SEVERAL_CONTACT_LINES_ON_THE_CV = testSite('cv-with-several-contact-lines', {
  clock: '2027-03-15T12:00:00+01:00',
});

/* The example site declares the start of its author's career, 2004-09-01, in its careerStartDate
   param (see exampleSite/hugo.toml): this site is the example site as it is, built
   on the 23rd anniversary of that start, at noon, far enough from midnight that no time zone moves
   it to another day. */
export const SITE_BUILT_ON_THE_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START = exampleSiteBuiltAt(
  'built-on-the-anniversary-of-the-authors-career-start',
  '2027-09-01T12:00:00+02:00',
);

/* The example site as it is, built the day before the 23rd anniversary of its author's career start
   (2004-09-01, see SITE_BUILT_ON_THE_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START), at noon, far enough
   from midnight that no time zone moves it to another day: the author still has 22 years of
   experience. */
export const SITE_BUILT_THE_DAY_BEFORE_THE_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START = exampleSiteBuiltAt(
  'built-the-day-before-the-anniversary-of-the-authors-career-start',
  '2027-08-31T12:00:00+02:00',
);

/* The example site declares the start of its author's career, 2004-09-01, in its careerStartDate
   param (see exampleSite/hugo.toml): this site moves it to 2026-09-01 (see
   tests/fixtures/career-started-in-2026/hugo.toml) and is built on the first anniversary of that
   start, at noon, far enough from midnight that no time zone moves it to another day: the author
   has a single year of experience. */
export const SITE_BUILT_ON_THE_FIRST_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START = testSite('career-started-in-2026', {
  clock: '2027-09-01T12:00:00+02:00',
});

/* SITE_WITH_A_CONDENSED_CV, whose French and English CV pages also get a condensed version, built
   on the 23rd anniversary of the author's career start (2004-09-01, see
   SITE_BUILT_ON_THE_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START), when the author, born on 1980-03-15,
   is 47, at noon, far enough from midnight that no time zone moves it to another day. */
export const SITE_WITH_A_CONDENSED_CV_BUILT_ON_THE_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START = testSite('condensed-cv', {
  clock: '2027-09-01T12:00:00+02:00',
});

/* The example site's French home page declares key figures whose values are written: this site
   replaces that home page with the one of tests/fixtures/key-figure-since-a-date/content, without a
   hero, clients nor projects, whose [params.background] declares a single key figure, a fictional
   wood turner's, with a since date, 2009-01-01, and no value, labelled "Ans au tour". It is built
   on the 18th anniversary of that date, at noon, far enough from midnight that no time zone moves
   it to another day. */
export const SITE_WITH_A_KEY_FIGURE_SINCE_A_DATE_BUILT_ON_ITS_ANNIVERSARY = testSite('key-figure-since-a-date', {
  clock: '2027-01-01T12:00:00+01:00',
});

/* SITE_WITH_A_KEY_FIGURE_SINCE_A_DATE_BUILT_ON_ITS_ANNIVERSARY, built the day before the 18th
   anniversary of its key figure's since date (2009-01-01), at noon, far enough from midnight that no
   time zone moves it to another day: only 17 full years have elapsed since that date. */
export const SITE_WITH_A_KEY_FIGURE_SINCE_A_DATE_BUILT_THE_DAY_BEFORE_ITS_ANNIVERSARY = testSite(
  'key-figure-since-a-date',
  { clock: '2026-12-31T12:00:00+01:00' },
);

/* The example site declares its author's birth date written YYYY-MM-DD, 1980-03-15 (see
   exampleSite/hugo.toml): this site writes it day/month/year instead, as a text, '15/03/1980' (see
   tests/fixtures/born-on-a-slashed-day/hugo.toml); its CV pages are still the example site's. Its
   folder name avoids the param's name, that value and the format, which the error-message
   assertion looks for. */
export const SITE_WITH_A_BIRTH_DATE_NOT_WRITTEN_YEAR_MONTH_DAY = testSite('born-on-a-slashed-day');

/* The example site declares its author's career start written YYYY-MM-DD, 2004-09-01 (see
   exampleSite/hugo.toml): this site writes it day/month/year instead, as a text, '01/09/2004' (see
   tests/fixtures/career-started-on-a-slashed-day/hugo.toml); its birth date and CV pages are still
   the example site's. Its folder name avoids the param's name, that value and the format, which
   the error-message assertion looks for. */
export const SITE_WITH_A_CAREER_START_DATE_NOT_WRITTEN_YEAR_MONTH_DAY = testSite('career-started-on-a-slashed-day');

/* The example site's home pages declare key figures whose values are written: this site replaces
   both its French and its English home pages with those of
   tests/fixtures/years-counted-from-a-slashed-day/content, without a hero, clients nor projects,
   whose background declares a fictional wood turner's three key figures, one of which gives a since
   date written day/month/year, as a text, rather than YYYY-MM-DD: the second on the French home
   page, '01/09/2009', the third on the English one, '15/04/2011'. Its folder name avoids the words
   background and figure, those values, the format and the language codes, which the error-message
   assertion looks for. */
export const SITE_WITH_KEY_FIGURES_SINCE_A_DATE_NOT_WRITTEN_YEAR_MONTH_DAY = testSite(
  'years-counted-from-a-slashed-day',
);

/* The example site declares its author's birth date written YYYY-MM-DD, 1980-03-15 (see
   exampleSite/hugo.toml): this site gives a year alone instead, as a number, 1980, written without
   quotes, which TOML reads as an integer (see tests/fixtures/born-in-a-bare-year/hugo.toml); its
   CV pages are still the example site's. Its folder name avoids the param's name, that value and
   the format, which the error-message assertion looks for. */
export const SITE_WITH_A_BIRTH_DATE_GIVEN_AS_A_NUMBER = testSite('born-in-a-bare-year');

/* This site replaces the example site's French home page with
   tests/fixtures/years-counted-from-a-bare-year/content/_index.md, without a hero, clients nor
   projects, whose background declares a fictional wood turner's two key figures, the second of
   which gives as its since a year alone, as a number, 2009, written without quotes, which TOML
   reads as an integer, rather than a date; its English home page is still the example site's. Its
   folder name avoids the word since, that value and the format, which the error-message assertion
   looks for. */
export const SITE_WITH_A_KEY_FIGURE_SINCE_A_NUMBER = testSite('years-counted-from-a-bare-year');

/* The same French home page as SITE_WITH_A_KEY_FIGURE_SINCE_A_NUMBER's, written in YAML rather
   than TOML (see tests/fixtures/years-counted-from-a-bare-year-in-yaml/content/_index.md): the
   second key figure gives as its since a year alone, 2009, written without quotes, which YAML
   reads as a whole number too, but not necessarily of the type TOML gives it; its English home page
   is still the example site's. Its folder name avoids the word since, that value and the format,
   which the error-message assertion looks for. */
export const SITE_WITH_A_KEY_FIGURE_SINCE_A_NUMBER_IN_YAML = testSite('years-counted-from-a-bare-year-in-yaml');

/* The example site declares its author's birth date written YYYY-MM-DD, 1980-03-15 (see
   exampleSite/hugo.toml): this site gives a boolean instead, true, written without quotes, which
   TOML reads as a boolean (see tests/fixtures/born-on-a-yes-or-no/hugo.toml); its CV pages are
   still the example site's. Its folder name avoids the param's name, that value and the format,
   which the error-message assertion looks for. */
export const SITE_WITH_A_BIRTH_DATE_GIVEN_AS_A_BOOLEAN = testSite('born-on-a-yes-or-no');

/* This site replaces the example site's French home page with
   tests/fixtures/years-counted-from-a-yes-or-no/content/_index.md, without a hero, clients nor
   projects, whose background declares a fictional wood turner's two key figures, the second of
   which gives as its since a boolean, true, written without quotes, which TOML reads as a boolean,
   rather than a date; its English home page is still the example site's. Its folder name avoids
   the word since, that value and the format, which the error-message assertion looks for. */
export const SITE_WITH_A_KEY_FIGURE_SINCE_A_BOOLEAN = testSite('years-counted-from-a-yes-or-no');

/* This site replaces the example site's French home page with
   tests/fixtures/years-counted-from-zero/content/_index.md, without a hero, clients nor projects,
   whose background declares a fictional wood turner's two key figures, the second of which gives
   as its since the number 0, written without quotes, which TOML reads as an integer, rather than a
   date, and no value; its English home page is still the example site's. Its folder name avoids
   the word since, that value, the format and the words "whole number", which the error-message
   assertions look for. */
export const SITE_WITH_A_KEY_FIGURE_SINCE_ZERO = testSite('years-counted-from-zero');

/* This site replaces the example site's French home page with
   tests/fixtures/years-counted-from-a-no/content/_index.md, without a hero, clients nor projects,
   whose background declares a fictional wood turner's two key figures, the second of which gives
   as its since the boolean false, written without quotes, which TOML reads as a boolean, rather
   than a date, and no value; its English home page is still the example site's. Its folder name
   avoids the word since, that value, the format and the words "whole number", which the
   error-message assertions look for. */
export const SITE_WITH_A_KEY_FIGURE_SINCE_FALSE = testSite('years-counted-from-a-no');

/* This site replaces the example site's French home page with
   tests/fixtures/years-counted-from-a-blank-text/content/_index.md, without a hero, clients nor
   projects, whose background declares a fictional wood turner's two key figures, the second of
   which gives as its since an empty text, '', rather than a date, and no value; its English home
   page is still the example site's. Its folder name avoids the word since, the format and the
   words "whole number", which the error-message assertions look for. */
export const SITE_WITH_A_KEY_FIGURE_SINCE_AN_EMPTY_TEXT = testSite('years-counted-from-a-blank-text');

/* The example site declares its author's birth date written YYYY-MM-DD, 1980-03-15 (see
   exampleSite/hugo.toml): this site gives the number 0 instead, written without quotes, which TOML
   reads as an integer and a template as empty (see tests/fixtures/born-on-nought/hugo.toml); its
   career start and CV pages are still the example site's. Its folder name avoids the param's name,
   that value and the format, which the error-message assertion looks for. */
export const SITE_WITH_A_BIRTH_DATE_GIVEN_AS_ZERO = testSite('born-on-nought');

/* The example site declares its author's career start written YYYY-MM-DD, 2004-09-01 (see
   exampleSite/hugo.toml): this site gives the boolean false instead, written without quotes, which
   TOML reads as a boolean and a template as empty (see
   tests/fixtures/career-started-on-a-no/hugo.toml); its birth date and CV pages are still the
   example site's. Its folder name avoids the param's name, that value and the format, which the
   error-message assertion looks for. */
export const SITE_WITH_A_CAREER_START_DATE_GIVEN_AS_FALSE = testSite('career-started-on-a-no');

/* The example site declares its author's birth date written YYYY-MM-DD, 1980-03-15 (see
   exampleSite/hugo.toml): this site gives a table instead, { year = 1980 }, which TOML reads as a
   table of keys and values (see tests/fixtures/born-on-a-table-of-fields/hugo.toml); its CV pages
   are still the example site's. Its folder name avoids the param's name and the format, which the
   error-message assertion looks for. */
export const SITE_WITH_A_BIRTH_DATE_GIVEN_AS_A_TABLE = testSite('born-on-a-table-of-fields');

/* The example site declares its author's birth date written YYYY-MM-DD, 1980-03-15 (see
   exampleSite/hugo.toml): this site gives a time of day instead, 07:32:00, written without quotes,
   which TOML reads as a local time, with no date (see tests/fixtures/born-at-a-time-of-day/hugo.toml);
   its CV pages are still the example site's. Its folder name avoids the param's name and the
   format, which the error-message assertion looks for. */
export const SITE_WITH_A_BIRTH_DATE_GIVEN_AS_A_TIME_OF_DAY = testSite('born-at-a-time-of-day');

/* This site replaces the example site's French home page with
   tests/fixtures/years-counted-from-a-one-item-list/content/_index.md, without a hero, clients nor
   projects, whose background declares a fictional wood turner's two key figures, the second of
   which gives as its since a list of one year, [2009], which TOML reads as an array, rather than a
   date; its English home page is still the example site's. Its folder name avoids the word since
   and the format, which the error-message assertion looks for. */
export const SITE_WITH_A_KEY_FIGURE_SINCE_A_LIST = testSite('years-counted-from-a-one-item-list');

/* This site replaces the example site's French home page with
   tests/fixtures/years-counted-from-empty-brackets-or-braces/content/_index.md, without a hero,
   clients nor projects, whose background declares a fictional wood turner's five key figures: the
   first with a value alone; the second and the third give as their since an empty list, [], and an
   empty table, {}, each with a value; the fourth and the fifth give the same, an empty list and an
   empty table, without a value. Its English home page is still the example site's. Its folder name
   avoids the word since and the format, which the error-message assertion looks for. */
export const SITE_WITH_KEY_FIGURES_SINCE_AN_EMPTY_LIST_OR_TABLE = testSite(
  'years-counted-from-empty-brackets-or-braces',
);

/* The example site declares its author's birth date written YYYY-MM-DD, 1980-03-15 (see
   exampleSite/hugo.toml): this site writes it YYYY-MM-DD too, but on a day the calendar does not
   have, 30 February, as a text, '1980-02-30' (see tests/fixtures/born-on-a-day-that-never-was/hugo.toml):
   TOML itself rejects an impossible date written without quotes. Its CV pages are still the
   example site's. Its folder name avoids the param's name, that value and the format, which the
   error-message assertion looks for. */
export const SITE_WITH_A_BIRTH_DATE_ON_A_DAY_THAT_DOES_NOT_EXIST = testSite('born-on-a-day-that-never-was');

/* This site replaces the example site's French home page with
   tests/fixtures/years-counted-from-a-day-that-never-was/content/_index.md, without a hero, clients
   nor projects, whose background declares a fictional wood turner's two key figures, the second of
   which gives as its since a date written YYYY-MM-DD but on a day the calendar does not have,
   31 February, as a text, '2009-02-31'; its English home page is still the example site's. Its
   folder name avoids the word since, that value and the format, which the error-message assertion
   looks for. */
export const SITE_WITH_A_KEY_FIGURE_SINCE_A_DAY_THAT_DOES_NOT_EXIST = testSite(
  'years-counted-from-a-day-that-never-was',
);

/* The example site's French CV declares no languages: this site replaces it with the one of
   tests/fixtures/cv-with-languages/content, the example site's with three languages in its
   params.languages, 'Français — langue maternelle', 'Allemand — notions' and 'Anglais — courant', in
   that order, which no sorting gives, and the example site's education entries in its
   params.education. The home pages and the English CV are still the example site's, and the CV
   section keeps its HTML output alone. */
export const SITE_WITH_A_CV_DECLARING_LANGUAGES = testSite('cv-with-languages');

/* A CV's languages may be much shorter than its education entries: this site replaces the French CV
   with the one of tests/fixtures/cv-with-short-languages/content, the example site's with three
   languages of one word each in its params.languages, 'Français', 'Allemand' and 'Anglais', and the
   example site's education entries in its params.education, 'CFC d’horloger rhabilleur — École
   d’horlogerie de Porrentruy, 2001' and 'Brevet de restaurateur de pendules — Lycée Victor-Bérard,
   Morez, 2003', too long to fit on one line in two thirds of the text's width on a wide screen or
   printed, short enough to fit beside a column no wider than its longest language. The home pages and
   the English CV are still the example site's, and the CV section keeps its HTML output alone. */
export const SITE_WITH_A_CV_DECLARING_SHORT_LANGUAGES = testSite('cv-with-short-languages');

/* A CV's longest education entry may be too long to fit on one line beside its languages: this site
   replaces the French CV with the one of tests/fixtures/cv-with-a-wrapping-education/content, the
   example site's with two education entries in its params.education, 'CFC d’horloger rhabilleur —
   École d’horlogerie, Porrentruy, 2001, mention restauration', too long to fit on one line beside the
   languages on a wide screen or printed, whose first line, up to 'Porrentruy,', reaches close to the
   languages column, and 'Brevet de restaurateur de pendules — Lycée
   Victor-Bérard, Morez, 2003', and two languages in its params.languages, 'Français — langue
   maternelle' and 'Allemand — courant'. The home pages and the English CV are still the example
   site's, and the CV section keeps its HTML output alone. */
export const SITE_WITH_A_CV_DECLARING_A_WRAPPING_EDUCATION = testSite('cv-with-a-wrapping-education');

/* A CV's language may be too long to fit beside its education: this site replaces the French CV with
   the one of tests/fixtures/cv-with-a-long-language/content, the example site's with three languages in
   its params.languages, 'Français — langue maternelle', 'Allemand — notions' and 'Anglais — courant,
   certifié C1 (TOEIC 945), trois ans de mission à Londres auprès de clients anglophones', the last one
   wider on one line than the text of a wide screen or of the printed page, and the example site's
   education entries in its params.education. The home pages and the English CV are still the example
   site's, and the CV section keeps its HTML output alone. */
export const SITE_WITH_A_CV_DECLARING_A_LONG_LANGUAGE = testSite('cv-with-a-long-language');

/* A CV's languages may be narrower than their own heading, beside an education that fills the line:
   this site replaces the English CV with the one of
   tests/fixtures/english-cv-with-short-languages-beside-a-long-education/content, the example site's
   with two languages of four letters each in its params.languages, 'Thai' and 'Urdu', narrower than
   the heading “Languages” in capitals, even with the least room the languages column leaves after
   them, and two education entries in its params.education,
   'Federal certificate in watch repair — Porrentruy School of Watchmaking, 2001, with distinction in
   the restoration of antique clocks', too long to fit on one line beside the languages from 600 px or
   printed, and 'Clock restoration diploma — Lycée Victor-Bérard, Morez, 2003'. The home pages and the
   French CV are still the example site's, and the CV section keeps its HTML output alone. */
export const SITE_WITH_AN_ENGLISH_CV_DECLARING_SHORT_LANGUAGES_BESIDE_A_LONG_EDUCATION = testSite(
  'english-cv-with-short-languages-beside-a-long-education',
);

/* A CV's education and languages may just fit the line together: this site replaces the English CV
   with the one of tests/fixtures/english-cv-with-an-education-and-languages-just-fitting-the-line/content,
   the example site's with two education entries in its params.education, 'Engineering degree in
   Microtechnology — Neuchâtel School, 2004' and 'Clock restoration diploma — Morez, 2001', and two
   languages in its params.languages, 'German — native' and 'Italian — professional': the longest
   education entry, the 1.5em gap and the longest language, each on one line with its marker, take
   most of the width of the text on a wide screen or printed, and leave a little room to spare. The
   home pages and the French CV are still the example site's, and the CV section keeps its HTML
   output alone. */
export const SITE_WITH_AN_ENGLISH_CV_DECLARING_AN_EDUCATION_AND_LANGUAGES_JUST_FITTING_THE_LINE = testSite(
  'english-cv-with-an-education-and-languages-just-fitting-the-line',
);

/* The CV shows the education its own CV page declares: this site replaces the French and English CVs
   with those of tests/fixtures/cv-with-its-own-education/content, the example site's with three
   education entries of their own in their params.education, none of them the example site's, in an
   order no sorting gives, alphabetical or by year. The home pages are still the example site's. Like
   SITE_WITH_A_CONDENSED_CV, it gives the CV section the `condensed` output format too (see
   tests/fixtures/cv-with-its-own-education/hugo.toml), at /fr/cv/condensed.html and
   /en/cv/condensed.html. */
export const SITE_WITH_CV_PAGES_DECLARING_THEIR_OWN_EDUCATION = testSite('cv-with-its-own-education');

/* A CV page writes its params.education as a list of texts, one per entry: this site replaces the
   French and English CVs with those of
   tests/fixtures/diplomas-as-prose-in-french-and-tables-in-english/content, the example site's
   with a single education entry each, badly written: the French CV writes it as a single text,
   'CAP d’horlogerie — Lycée fictif de Morteau, 1999', rather than a list; the English CV as a
   list of tables, [[params.education]], with a diploma and a school field, rather than of texts.
   The home pages are still the example site's, which declare no education. Its folder name
   avoids the words cv, education, list and text and the language codes, which the error-message
   assertion looks for. */
export const SITE_WITH_A_FRENCH_CV_EDUCATION_AS_A_TEXT_AND_AN_ENGLISH_ONE_AS_TABLES = testSite(
  'diplomas-as-prose-in-french-and-tables-in-english',
);

/* The same mistakes the other way round: this site replaces the French and English CVs with those
   of tests/fixtures/diplomas-as-tables-in-french-and-prose-in-english/content, whose French CV
   writes its only education entry as a list of tables, [[params.education]], with a diploma and a
   school field, and whose English CV writes it as a single text, 'Watchmaking vocational
   certificate — Fictional Morteau Vocational School, 1999'. The home pages are still the example
   site's. Its folder name avoids the same words. */
export const SITE_WITH_A_FRENCH_CV_EDUCATION_AS_TABLES_AND_AN_ENGLISH_ONE_AS_A_TEXT = testSite(
  'diplomas-as-tables-in-french-and-prose-in-english',
);

/* The same for both languages and both versions of the CV: this site replaces the French and English CVs
   with those of tests/fixtures/condensed-cv-with-languages/content, the example site's with languages of
   their own in their params.languages, in an order no sorting gives: in French, 'Français — langue
   maternelle', 'Allemand — notions' and 'Anglais — courant'; in English, 'French — native', 'Italian —
   fluent' and 'German — basic'; each keeps the example site's education entries of its language, in its
   params.education. The home pages are still the example site's. Like
   SITE_WITH_A_CONDENSED_CV, it gives the CV section the `condensed` output format too (see
   tests/fixtures/condensed-cv-with-languages/hugo.toml), at /fr/cv/condensed.html and
   /en/cv/condensed.html. */
export const SITE_WITH_CONDENSED_CVS_DECLARING_LANGUAGES = testSite('condensed-cv-with-languages');

/* A CV may declare no languages in two ways: this site replaces the French CV with the one of
   tests/fixtures/cv-with-empty-languages/content, the example site's with an empty params.languages
   list, `languages = []`, and the example site's education entries in its params.education, and keeps
   the example site's English CV, which leaves the key out. The home pages are still the example
   site's. Like SITE_WITH_A_CONDENSED_CV, it gives the CV section the
   `condensed` output format too (see tests/fixtures/cv-with-empty-languages/hugo.toml), at
   /fr/cv/condensed.html and /en/cv/condensed.html. */
export const SITE_WITH_CVS_DECLARING_NO_LANGUAGES = testSite('cv-with-empty-languages');

/* The example site's French CV declares no languages, and education entries: this site does the
   reverse. It replaces the French home page with the one of
   tests/fixtures/cv-with-languages-without-education/content, without a hero, clients nor projects,
   whose [params.background] declares only skill groups, a fictional potter's, "Tournage" and
   "Émaillage", then the soft skills, "Savoir-être", with cvOnly = true; and the French CV with the
   example site's plus three languages in its params.languages, 'Français — langue maternelle',
   'Allemand — notions' and 'Anglais — courant', as SITE_WITH_A_CV_DECLARING_LANGUAGES does, and no
   params.education. The French CV thus shows languages and no education. The English pages are still the example site's. */
export const SITE_WITH_A_CV_DECLARING_LANGUAGES_WITHOUT_EDUCATION = testSite('cv-with-languages-without-education');

/* The example site leaves only its legal notice out of the sitemap, in that page's front matter:
   this site turns the sitemap off for every page in its configuration
   (tests/fixtures/sitemap-off-site-wide/hugo.toml, `[sitemap] disable = true`), which Hugo copies
   onto every page's .Sitemap, in both languages. Its pages are the example site's. */
export const SITE_WITH_THE_SITEMAP_OFF_SITE_WIDE = testSite('sitemap-off-site-wide');

/* The example site has no static files of its own, so it serves the theme's icons: this site
   adds its own favicon.svg, favicon.ico and apple-touch-icon.png, at the same paths, in
   tests/fixtures/site-icons/static/, each different from the theme's file. Its pages are the
   example site's. */
export const SITE_WITH_ITS_OWN_ICONS = testSite('site-icons');

/* The example site declares no description of its own: this site gives each language one,
   params.description under [languages.<lang>.params] (see tests/fixtures/site-descriptions/hugo.toml),
   different in French and in English. Its pages are the example site's: the home pages declare no
   description in their front matter. */
export const SITE_WITH_DESCRIPTIONS = testSite('site-descriptions');

/* The example site declares no sharing image: this site declares one, params.images =
   ['images/sharing.png'] (see tests/fixtures/site-sharing-image/hugo.toml), a PNG file of its own
   static files (tests/fixtures/site-sharing-image/static/images/sharing.png). Its pages are the
   example site's, plus two work entries of tests/fixtures/site-sharing-image/content, page bundles:
   "Tableau de réglage des horloges" (work/tableau-de-reglage/, English slug clock-setting-board), in
   French and English, which declares images = ['capture.png'], a PNG screenshot next to its
   index.md, different from the site's image; and "Coucou de la Forêt-Noire"
   (work/coucou-de-la-foret/), in French only, which declares no images but holds a file at the
   same path as the site's image, images/sharing.png, a PNG different from it. */
export const SITE_WITH_A_SHARING_IMAGE = testSite('site-sharing-image');

/* The example site is served at the root of its origin and declares no sharing image: this site is
   served under /portfolio/, like a deployment in a subdirectory, and declares one whose path is
   written from the site root, with a leading slash, params.images = ['/images/sharing.png'] (see
   tests/fixtures/sharing-image-from-the-root/hugo.toml), a PNG file of its own static files
   (tests/fixtures/sharing-image-from-the-root/static/images/sharing.png). Its pages are the example
   site's. */
export const SITE_UNDER_PORTFOLIO_WITH_A_SHARING_IMAGE_FROM_THE_ROOT = testSite('sharing-image-from-the-root', {
  subpath: '/portfolio/',
});

/* Only the example site's home pages declare a hero, a table: this site replaces the French page of
   the work entry regulateur-noyer with the one of tests/fixtures/hero-as-text-on-a-work-entry/content,
   whose front matter is the example site's, title 'Régulateur de parquet en noyer' included, plus
   hero = 'Featured' under [params], a text rather than a table. Its other pages are the example
   site's. */
export const SITE_WITH_A_HERO_TEXT_ON_A_WORK_ENTRY = testSite('hero-as-text-on-a-work-entry');

/* Hugo only reads a configuration from a file: the one that mounts the
   fixture's content and static files is written to a separate temporary directory, so that
   it does not end up among the built pages, and removed after the build. */
function withSiteConfiguration<T>(site: BuiltSite, build: (configuration: string) => T): T {
  const directory = mkdtempSync(path.join(tmpdir(), `${site.directoryPrefix}configuration-`));
  try {
    const files = ['hugo.toml', ...fixtureMounts(site, directory), ...fixtureConfiguration(site)];
    return build(files.join(','));
  } finally {
    removeDirectory(directory);
  }
}

/* The mounts of the fixture's content/ and static/ directories, those that exist, in a single
   configuration file. Declaring a mount for a target replaces Hugo's default mount for it: each
   fixture directory is followed by the project's own one, which the first mount wins over for a
   file with the same path. The theme's static files stay below both, mounted by the theme
   module. */
function fixtureMounts(site: BuiltSite, configurationDirectory: string): string[] {
  const fixture = site.fixture;
  if (fixture === undefined) return [];
  const mounts = ['content', 'static']
    .filter((target) => existsSync(path.join(fixture, target)))
    .flatMap((target) => [
      { source: path.join(fixture, target), target },
      { source: target, target },
    ]);
  if (mounts.length === 0) return [];
  const file = path.join(configurationDirectory, 'mounts.json');
  writeFileSync(file, JSON.stringify({ module: { mounts } }));
  return [file];
}

function fixtureConfiguration(site: BuiltSite): string[] {
  const fixture = site.fixture;
  if (fixture === undefined) return [];
  return ['hugo.toml', 'hugo.yaml'].map((name) => path.join(fixture, name)).filter((file) => existsSync(file));
}

/* The arguments of every build of the example site: production, into
   `destination`, without the lock that would keep two builds from running at
   once. */
function baseBuildArguments(destination: string): string[] {
  return [
    'build',
    '--source',
    'exampleSite',
    '--environment',
    'production',
    '--destination',
    destination,
    '--noBuildLock',
  ];
}

function buildArguments(site: BuiltSite, configuration: string, destination: string): string[] {
  const clock = site.clock === undefined ? [] : ['--clock', site.clock];
  return [
    ...baseBuildArguments(destination),
    '--config',
    configuration,
    '--baseURL',
    `${site.origin}${site.subpath}`,
    ...clock,
  ];
}

function createBuildDirectory(site: BuiltSite): string {
  return mkdtempSync(path.join(tmpdir(), site.directoryPrefix));
}

/* The built directory is handed to the test, which removes it with
   removeDirectory; if the build fails, it is removed here, before the error
   propagates. */
export function buildSite(site: BuiltSite): string {
  const destination = createBuildDirectory(site);
  try {
    withSiteConfiguration(site, (configuration) =>
      execFileSync('hugo', [...buildArguments(site, configuration, destination), '--quiet'], {
        cwd: themeRoot,
        stdio: 'pipe',
      }),
    );
  } catch (error) {
    removeDirectory(destination);
    throw error;
  }
  return destination;
}

export interface BuildAttempt {
  succeeded: boolean;
  /* What Hugo writes to its standard error: its error messages. */
  errors: string;
}

/* A stuck Hugo must not hang the test with it: past this delay, it is
   killed, and the attempt throws. */
const MAX_BUILD_DURATION_IN_MS = 60_000;

/* Runs Hugo with the given arguments and returns its result, whatever its
   exit code. If Hugo does not exit normally (cannot be started,
   MAX_BUILD_DURATION_IN_MS exceeded, killed by a signal), it throws, so that
   a test does not read a truncated output as a real one. */
function runHugo(hugoArguments: string[]): SpawnSyncReturns<string> {
  const result = spawnSync('hugo', hugoArguments, {
    cwd: themeRoot,
    encoding: 'utf8',
    timeout: MAX_BUILD_DURATION_IN_MS,
  });
  if (result.error || result.signal) {
    throw new Error(
      `Hugo did not exit normally (signal: ${result.signal ?? 'none'})` +
        (result.error ? `: ${result.error.message}` : ''),
      { cause: result.error },
    );
  }
  return result;
}

/* Builds the site like buildSite, but without throwing if the build fails,
   to observe what Hugo tells the person building the site about it. Without
   --quiet, which would silence its error messages; --logLevel error keeps
   only the errors. Only a normal exit of Hugo counts: succeeded is true if
   it exits with code 0, false with any other code. If it does not exit
   normally, the attempt throws (see runHugo), so that a test expecting the
   build to fail does not pass for the wrong reason. The temporary directory
   is removed in every case. */
export function tryToBuildSite(site: BuiltSite): BuildAttempt {
  const destination = createBuildDirectory(site);
  try {
    const result = withSiteConfiguration(site, (configuration) =>
      runHugo([...buildArguments(site, configuration, destination), '--logLevel', 'error']),
    );
    return { succeeded: result.status === 0, errors: result.stderr };
  } finally {
    removeDirectory(destination);
  }
}

/* The pattern, for a RegExp with the u flag, of a language code (fr, en) as a word that no other
   word follows, so that the letters "en" or "fr" met as a word inside a message's prose, followed
   by more of the sentence, do not pass for the code. */
export function languageCodePattern(language: string): string {
  return `\\b${language}\\b(?!\\s+\\p{L})`;
}

/* A Go template execution error, which would follow a theme's build error message and bury it in
   technical jargon. */
export const TEMPLATE_EXECUTION_ERROR = /execute of template failed|error calling/i;

/* Builds the example site as it is, without a fixture, asking Hugo to warn
   about every translation key a page uses that a language lacks
   (--printI18nWarnings), and returns those warnings, one per missing key and
   language, as Hugo words them ("i18n|MISSING_TRANSLATION|en|someKey").
   Like tryToBuildSite, it throws if Hugo does not exit normally, and also if
   the build fails, so that an empty list always means a complete build. */
export function findMissingTranslations(): string[] {
  const destination = mkdtempSync(path.join(tmpdir(), 'oc-portfolio-translations-'));
  try {
    const result = runHugo([...baseBuildArguments(destination), '--printI18nWarnings', '--logLevel', 'warn']);
    if (result.status !== 0) {
      throw new Error(`Hugo did not build the example site (exit code: ${result.status}):\n${result.stderr}`);
    }
    return `${result.stdout}\n${result.stderr}`
      .split('\n')
      .filter((line) => line.includes('i18n|MISSING_TRANSLATION'))
      .map((line) => line.slice(line.indexOf('i18n|')).trim());
  } finally {
    removeDirectory(destination);
  }
}

/* Tests whose result does not depend on the Playwright project: those that
   only run hugo build, or a command with its own browser, without the
   project's browser, and those that print through page.pdf, which Chromium
   alone offers, the same in each Chromium project. Running them in every
   project would repeat the same work, or fail where page.pdf is missing. */
const BUILD_TESTS_PROJECT = 'chromium';

/* Called inside a test.describe of such tests, runs them in BUILD_TESTS_PROJECT
   only and skips them in the other projects. */
export function runBuildTestsInOneProjectOnly(): void {
  test.skip(
    () => test.info().project.name !== BUILD_TESTS_PROJECT,
    `identical in every project that can run it: run in ${BUILD_TESTS_PROJECT} only`,
  );
}

export function removeDirectory(directory: string): void {
  rmSync(directory, { recursive: true, force: true });
}

/* Only the addresses under the site's subpath are served: Hugo writes the
   pages at the root of the built directory, the subpath only appearing in
   their addresses. With contentSecurityPolicy, the documents are served with
   that Content-Security-Policy response header, as the production server
   will serve them; the other resources (scripts, styles, fonts) without it.
   Either way, route.fulfill gives every file the content type of its
   extension, so a document that is not a page (PDF, sitemap.xml,
   robots.txt) keeps its own. */
export async function serveSite(
  context: BrowserContext,
  site: BuiltSite,
  directory: string,
  { contentSecurityPolicy }: { contentSecurityPolicy?: string } = {},
): Promise<void> {
  await context.route(`${site.origin}${site.subpath}**`, async (route) => {
    const address = decodeURIComponent(new URL(route.request().url()).pathname);
    const relativePath = `/${address.slice(site.subpath.length)}`;
    let file = path.join(directory, relativePath);
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
    /* The separator rules out a sibling directory whose name starts like the site's. */
    if (!file.startsWith(directory + path.sep) || !existsSync(file)) {
      await route.fulfill({ status: 404, body: 'Not found' });
      return;
    }
    if (contentSecurityPolicy !== undefined && route.request().resourceType() === 'document') {
      await route.fulfill({
        path: file,
        headers: { 'content-security-policy': contentSecurityPolicy },
      });
      return;
    }
    await route.fulfill({ path: file });
  });
}
