import { test, expect, type Locator } from '@playwright/test';
import {
  SITE_WITH_A_FORFAIT_BLOCK_ON_THE_CV,
  SITE_WITH_A_MISSION_INTRO_ON_THE_CV,
  SITE_WITH_FORFAIT_CLIENTS_AGAINST_THE_SECTION_ORDER,
  SITE_WITH_A_FORFAIT_CLIENT_PART_WITHOUT_DESCRIPTION,
  SITE_WITH_A_FORFAIT_CLIENT_PART_WITHOUT_NAME,
  SITE_WITH_CV_EXPERIENCES_AGAINST_THE_SECTION_ORDER,
  SITE_WITH_ANOTHER_HERO,
  SITE_WITH_OTHER_CONTACT_DETAILS,
  SITE_WITH_ANOTHER_AUTHOR_AND_CV_TITLE,
  SITE_WITH_ANOTHER_WEBSITE,
  SITE_WITH_A_WEBSITE_WRITTEN_WITHOUT_ITS_SCHEME,
  SITE_WITH_A_PROTOCOL_RELATIVE_WEBSITE,
  SITE_WITH_A_PHONE_NUMBER_WRITTEN_WITH_NON_BREAKING_SPACES,
  SITE_WITH_A_PHONE_NUMBER_SPACED_WITH_OTHER_UNICODE_SPACES,
  SITE_WITH_A_PHONE_NUMBER_WRITTEN_WITH_ITS_TRUNK_PREFIX,
  SITE_WITHOUT_PERSONAL_DETAILS,
  SITE_WITH_BIRTH_AND_CAREER_START_DATES_LEFT_NULL_IN_YAML,
  SITE_BUILT_ON_THE_AUTHORS_BIRTHDAY,
  SITE_BUILT_THE_DAY_BEFORE_THE_AUTHORS_BIRTHDAY,
  SITE_WITH_SEVERAL_CONTACT_LINES_ON_THE_CV,
  SITE_BUILT_ON_THE_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START,
  SITE_BUILT_THE_DAY_BEFORE_THE_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START,
  SITE_BUILT_ON_THE_FIRST_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START,
  SITE_WITH_A_CONDENSED_CV,
  SITE_WITH_A_CV_WITHOUT_SKILLS,
  SITE_WITH_A_CONDENSED_CV_BUILT_ON_THE_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START,
  SITE_WITH_A_CONDENSED_CV_OF_TWO_HIGHLIGHTS,
  SITE_WITH_A_CONDENSED_CV_OF_THREE_HIGHLIGHTS,
  SITE_WITH_A_CONDENSED_CV_OF_TEN_HIGHLIGHTS,
  SITE_WITH_A_CONDENSED_CV_OF_FORFAIT_CLIENTS_SHARING_STACK_ITEMS,
  SITE_WITH_CONDENSED_CVS_KEEPING_THE_FIRST_FORFAIT_STACK_ITEMS,
  SITE_WITH_A_CONDENSED_CV_KEEPING_NO_FORFAIT_STACK_ITEM,
  SITE_WITH_A_CONDENSED_CV_UNDER_A_HERO_LISTING_ITS_FORFAIT_STACK,
  SITE_WITH_A_CONDENSED_CV_UNDER_A_HERO_WITHOUT_STACK,
  SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_NOT_FOUND,
  SITE_WITH_AN_ENGLISH_CV_CITING_A_MISSION_NOT_FOUND,
  SITE_WITH_A_FRENCH_CV_CITING_A_FORFAIT_CLIENT_NOT_FOUND,
  SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_NOT_FOUND,
  SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_TWICE,
  SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_AS_A_MISSION,
  SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_UNDER_TWO_SPELLINGS,
  SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_UNDER_TWO_SPELLINGS,
  SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_WITH_A_TRAILING_SLASH,
  SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_WITH_ITS_FILE_EXTENSION,
  SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_IN_ANOTHER_LETTER_CASE,
  SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_BY_ITS_BUNDLE_FILE_NAME,
  SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_BY_ITS_FILE_NAME_WITH_LANGUAGE,
  SITE_WITH_A_FRENCH_CV_CITING_AN_EXCLUDED_MISSION,
  SITE_WITH_AN_ENGLISH_CV_CITING_AN_EXCLUDED_FORFAIT_CLIENT,
  SITE_WITH_A_FRENCH_CV_CITING_A_FORFAIT_CLIENT_WITHOUT_LINE,
  SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_WITHOUT_LINE,
  SITE_WITH_A_FRENCH_CONDENSED_CV_CITING_A_FORFAIT_CLIENT_WITHOUT_SHORT_LINE,
  SITE_WITH_AN_ENGLISH_CONDENSED_CV_CITING_A_FORFAIT_CLIENT_WITHOUT_SHORT_LINE,
  SITE_WITH_FORFAIT_CLIENTS_STILL_DECLARING_A_SHORT_LINE,
  SITE_WITH_FORFAIT_CLIENTS_STILL_DECLARING_AN_EMPTY_SHORT_LINE,
  SITE_WITH_A_FRENCH_ENGAGEMENT_LEFT_OFF_THE_CV,
  SITE_WITH_AN_ENGLISH_ENGAGEMENT_LEFT_OFF_THE_CV,
  SITE_WITH_A_FRENCH_ENGAGEMENT_OF_ANOTHER_SECTION_LEFT_OFF_THE_CV,
  SITE_WITH_AN_ENGLISH_ENGAGEMENT_OF_ANOTHER_SECTION_LEFT_OFF_THE_CV,
  SITE_WITH_A_BIRTH_DATE_NOT_WRITTEN_YEAR_MONTH_DAY,
  SITE_WITH_A_BIRTH_DATE_GIVEN_AS_A_NUMBER,
  SITE_WITH_A_KEY_FIGURE_SINCE_A_NUMBER,
  SITE_WITH_A_KEY_FIGURE_SINCE_A_NUMBER_IN_YAML,
  SITE_WITH_A_BIRTH_DATE_GIVEN_AS_A_BOOLEAN,
  SITE_WITH_A_KEY_FIGURE_SINCE_A_BOOLEAN,
  SITE_WITH_A_KEY_FIGURE_SINCE_ZERO,
  SITE_WITH_A_KEY_FIGURE_SINCE_FALSE,
  SITE_WITH_A_KEY_FIGURE_SINCE_AN_EMPTY_TEXT,
  SITE_WITH_A_BIRTH_DATE_GIVEN_AS_A_TABLE,
  SITE_WITH_A_BIRTH_DATE_GIVEN_AS_A_TIME_OF_DAY,
  SITE_WITH_A_KEY_FIGURE_SINCE_A_LIST,
  SITE_WITH_KEY_FIGURES_SINCE_AN_EMPTY_LIST_OR_TABLE,
  SITE_WITH_A_BIRTH_DATE_ON_A_DAY_THAT_DOES_NOT_EXIST,
  SITE_WITH_A_KEY_FIGURE_SINCE_A_DAY_THAT_DOES_NOT_EXIST,
  SITE_WITH_A_CAREER_START_DATE_NOT_WRITTEN_YEAR_MONTH_DAY,
  SITE_WITH_A_BIRTH_DATE_GIVEN_AS_ZERO,
  SITE_WITH_A_CAREER_START_DATE_GIVEN_AS_FALSE,
  SITE_WITH_A_CV_DECLARING_LANGUAGES,
  SITE_WITH_A_CV_DECLARING_LANGUAGES_WITHOUT_EDUCATION,
  SITE_WITH_CV_PAGES_DECLARING_THEIR_OWN_EDUCATION,
  SITE_WITH_A_FRENCH_CV_EDUCATION_AS_A_TEXT_AND_AN_ENGLISH_ONE_AS_TABLES,
  SITE_WITH_A_FRENCH_CV_EDUCATION_AS_TABLES_AND_AN_ENGLISH_ONE_AS_A_TEXT,
  SITE_WITH_CONDENSED_CVS_DECLARING_LANGUAGES,
  SITE_WITH_CVS_DECLARING_NO_LANGUAGES,
  SITE_WITH_A_SKILL_GROUP_FOR_THE_CV_ONLY,
  SITE_WITH_A_SKILL_GROUP_LEFT_OUT_OF_THE_CONDENSED_CV,
  SITE_WITH_EVERY_SKILL_GROUP_LEFT_OUT_OF_THE_CONDENSED_CV,
  SITE_WITH_CV_SKILL_GROUPS_WITHOUT_ITEMS,
  SITE_WITH_CV_PAGES_DECLARING_SOFT_SKILLS,
  SITE_WITH_CV_PAGES_DECLARING_EMPTY_SOFT_SKILLS,
  TEMPLATE_EXECUTION_ERROR,
  type BuildAttempt,
  type BuiltSite,
  buildSite,
  languageCodePattern,
  removeDirectory,
  runBuildTestsInOneProjectOnly,
  serveSite,
  tryToBuildSite,
} from './helpers/built-site';

/* The example site's CV: the section page content/cv/_index.fr.md, whose profile is the text of its
   front matter's params.profile. */
const FRENCH_PROFILE =
  'Horloger rhabilleur indépendant, formé dans le Jura. Depuis vingt ans, je restaure et entretiens pendules, régulateurs et montres de poche, à l’atelier comme chez leurs propriétaires.';

/* Text written as it is, inside a regular expression. */
function literally(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/* Matches a text that holds the given texts in that order, each after the one before it. */
function inOrder(texts: string[]): RegExp {
  return new RegExp(texts.map(literally).join('[\\s\\S]*'));
}

/* The elements within scope, at any depth, that hold every text of holding and none of apartFrom:
   the parts of the CV where those texts show together, apart from the others. */
function partsHolding(scope: Locator, holding: string[], apartFrom: string[] = []): Locator {
  let parts = scope.locator('*');
  for (const text of holding) {
    parts = parts.filter({ hasText: text });
  }
  for (const text of apartFrom) {
    parts = parts.filter({ hasNotText: text });
  }
  return parts;
}

/* The part of the CV, within scope, that holds the skill group whose title and items are given: the
   smallest element holding its title, a level-3 heading, and every one of its items. */
function skillGroupPart(scope: Locator, { title, items }: { title: string; items: string[] }): Locator {
  const heading = scope.page().getByRole('heading', { level: 3, name: title, exact: true });
  return partsHolding(scope, items).filter({ has: heading }).last();
}

/* A text as a reader gets it, copied or read from the page: its runs of spaces, tabs and line
   breaks, which the page's source places freely, as one space, none at either end. No-break spaces,
   which the text holds on purpose, stay as they are. */
function textAsRead(text: string | null): string {
  return (text ?? '').replace(/[ \t\n\r\f]+/g, ' ').trim();
}

/* The lists within scope that hold every one of the given texts. */
function listsHolding(scope: Locator, texts: string[]): Locator {
  return texts.reduce((lists, text) => lists.filter({ hasText: text }), scope.getByRole('list'));
}

/* The lists within scope that hold none of the given texts. */
function listsApartFrom(scope: Locator, texts: string[]): Locator {
  return texts.reduce((lists, text) => lists.filter({ hasNotText: text }), scope.getByRole('list'));
}

/* The contact list: the lists within scope that hold every one of the free contact lines. */
function contactListHolding(scope: Locator, contactLines: string[]): Locator {
  return listsHolding(scope, contactLines);
}

/* The text of each level-2 heading within main, in order, as it shows. */
async function levelTwoHeadingNames(main: Locator): Promise<string[]> {
  return main
    .getByRole('heading', { level: 2 })
    .evaluateAll((headings) => headings.map((heading) => (heading.textContent ?? '').replace(/\s+/g, ' ').trim()));
}

/* The CV's outline, as assistive technologies list it: each heading's level and name, in order. */
async function headingOutline(main: Locator): Promise<{ level: number; name: string }[]> {
  return main.getByRole('heading').evaluateAll((headings) =>
    headings.map((heading) => ({
      level: Number(heading.getAttribute('aria-level') ?? heading.tagName.slice(1)),
      name: (heading.textContent ?? '').replace(/\s+/g, ' ').trim(),
    })),
  );
}

test('the French CV page, /fr/cv/, shows the profile its front matter declares', async ({ page }) => {
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('main').getByText(FRENCH_PROFILE, { exact: true })).toBeVisible();
});

test('the French CV page, /fr/cv/, shows the contact lines its front matter declares, in order', async ({ page }) => {
  /* The lines of params.contact in exampleSite/content/cv/_index.fr.md, in the order declared there. */
  const contactLines = ['Exempleville-sur-Doubs (Jura)'];
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  const main = page.getByRole('main');
  for (const line of contactLines) {
    await expect(main.getByText(line, { exact: true }), line).toBeVisible();
  }
  /* In order: each line comes after the one declared before it. */
  await expect(main).toHaveText(inOrder(contactLines));
});

test('the French CV page, /fr/cv/, shows the site’s e-mail address in its contact list, as a link that writes to it, after the contact lines its front matter declares', async ({
  page,
}) => {
  /* The address comes from params.email in exampleSite/hugo.toml, the site's own address; the free
     contact lines from params.contact in exampleSite/content/cv/_index.fr.md, in the order declared
     there, which no longer hold that address. */
  const email = 'jean@example.org';
  const contactLines = ['Exempleville-sur-Doubs (Jura)'];
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  const contactList = contactListHolding(page.getByRole('main'), contactLines);
  await expect(contactList).toHaveCount(1);
  /* A link that writes to the address, the address as its text. */
  const emailLink = contactList.getByRole('link', { name: email, exact: true });
  await expect(emailLink).toBeVisible();
  await expect(emailLink).toHaveAttribute('href', `mailto:${email}`);
  /* Shown once: the free lines no longer hold it. */
  await expect(contactList.getByText(email, { exact: true })).toHaveCount(1);
  /* After the free contact lines. */
  await expect(contactList).toHaveText(inOrder([...contactLines, email]));
});

test('the French CV page, /fr/cv/, shows the site’s phone number in its contact list, as written, as a link that calls it, between the contact lines its front matter declares and the e-mail address', async ({
  page,
}) => {
  /* The number comes from params.phone in exampleSite/hugo.toml, a fictional number, written with
     spaces; the address from params.email there; the free contact lines from params.contact in
     exampleSite/content/cv/_index.fr.md, in the order declared there. */
  const phone = '+33 1 99 00 12 34';
  const email = 'jean@example.org';
  const contactLines = ['Exempleville-sur-Doubs (Jura)'];
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  const contactList = contactListHolding(page.getByRole('main'), contactLines);
  await expect(contactList).toHaveCount(1);
  /* A link that calls the number, the number as written as its text, without the spaces in its
     address. */
  const phoneLink = contactList.getByRole('link', { name: phone, exact: true });
  await expect(phoneLink).toBeVisible();
  await expect(phoneLink).toHaveAttribute('href', 'tel:+33199001234');
  /* Between the free contact lines and the e-mail address. */
  await expect(contactList).toHaveText(inOrder([...contactLines, phone, email]));
});

test('the French CV page, /fr/cv/, shows the site’s website in its contact list, without its scheme, as a link that opens it, right after the e-mail address', async ({
  page,
}) => {
  /* The website comes from params.website in exampleSite/hugo.toml, a fictional address; the e-mail
     address from params.email there; the free contact lines from params.contact in
     exampleSite/content/cv/_index.fr.md, which no longer hold the website. */
  const website = 'https://atelier.jean-exemple.example';
  const shownWebsite = 'atelier.jean-exemple.example';
  const email = 'jean@example.org';
  const contactLines = ['Exempleville-sur-Doubs (Jura)'];
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  const contactList = contactListHolding(page.getByRole('main'), contactLines);
  await expect(contactList).toHaveCount(1);
  /* A link that opens the website, the address without its scheme as its text. */
  const websiteLink = contactList.getByRole('link', { name: shownWebsite, exact: true });
  await expect(websiteLink).toBeVisible();
  await expect(websiteLink).toHaveAttribute('href', website);
  /* Shown once: the free lines no longer hold it. */
  await expect(contactList.getByText(shownWebsite, { exact: true })).toHaveCount(1);
  /* Right after the e-mail address. */
  await expect(contactList).toHaveText(new RegExp(`${literally(email)}\\s*${literally(shownWebsite)}`));
});

test('built on the author’s birthday, the French and English CV pages show the author’s age, in their language, first in their contact list, before the contact lines their front matter declares', async ({
  page,
  context,
}) => {
  /* SITE_BUILT_ON_THE_AUTHORS_BIRTHDAY is the example site built on 2027-03-15, the 47th birthday
     of the author born on 1980-03-15 (params.birthDate in exampleSite/hugo.toml); the free contact
     lines come from params.contact in exampleSite/content/cv/_index.<language>.md. */
  const site = SITE_BUILT_ON_THE_AUTHORS_BIRTHDAY;
  const versions = [
    { path: '/fr/cv/', age: '47 ans', contactLines: ['Exempleville-sur-Doubs (Jura)'] },
    {
      path: '/en/cv/',
      age: '47 years old',
      contactLines: ['Exempleville-sur-Doubs (Jura, France)'],
    },
  ];
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const version of versions) {
      const response = await page.goto(`${site.origin}${version.path}`);
      expect(response?.status(), version.path).toBe(200);
      const contactList = contactListHolding(page.getByRole('main'), version.contactLines);
      await expect(contactList, version.path).toHaveCount(1);
      /* The age, on the birthday itself, is its first item, before the free contact lines. */
      await expect(contactList.getByRole('listitem').first(), version.path).toHaveText(version.age);
      await expect(contactList, version.path).toHaveText(inOrder([version.age, ...version.contactLines]));
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('built the day before the author’s birthday, the French CV page shows the age the author still has, in its contact list', async ({
  page,
  context,
}) => {
  /* SITE_BUILT_THE_DAY_BEFORE_THE_AUTHORS_BIRTHDAY is the example site built on 2027-03-14, the day
     before the 47th birthday of the author born on 1980-03-15 (params.birthDate in
     exampleSite/hugo.toml): the author is still 46. The free contact lines come from params.contact in
     exampleSite/content/cv/_index.fr.md. */
  const site = SITE_BUILT_THE_DAY_BEFORE_THE_AUTHORS_BIRTHDAY;
  const contactLines = ['Exempleville-sur-Doubs (Jura)'];
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const contactList = contactListHolding(page.getByRole('main'), contactLines);
    await expect(contactList).toHaveCount(1);
    await expect(contactList.getByRole('listitem').filter({ hasText: /\bans\b/ })).toHaveText(['46 ans']);
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('a French CV whose front matter declares several contact lines shows them in the order declared, after the age and before the phone number, the e-mail address and the website', async ({
  page,
  context,
}) => {
  /* SITE_WITH_SEVERAL_CONTACT_LINES_ON_THE_CV replaces the French CV with one whose params.contact
     declares three free lines, in an order no sorting gives, and is built on the 47th birthday of the
     author born on 1980-03-15 (params.birthDate in exampleSite/hugo.toml); the phone number, the
     e-mail address and the website come from params.phone, params.email and params.website there. */
  const site = SITE_WITH_SEVERAL_CONTACT_LINES_ON_THE_CV;
  const contactLines = ['Permis B', 'Atelier sur rendez-vous', 'Exempleville-sur-Doubs (Jura)'];
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const contactList = contactListHolding(page.getByRole('main'), contactLines);
    await expect(contactList).toHaveCount(1);
    /* Every free line, in the order declared, between the age and the site's coordinates. */
    await expect(contactList.getByRole('listitem')).toHaveText([
      '47 ans',
      ...contactLines,
      '+33 1 99 00 12 34',
      'jean@example.org',
      'atelier.jean-exemple.example',
    ]);
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('built on the anniversary of the author’s career start, the French and English CV pages show the author’s years of experience, in their language, right after the hero title, before the contact list', async ({
  page,
  context,
}) => {
  /* SITE_BUILT_ON_THE_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START is the example site built on
     2027-09-01, 23 years to the day after the author's career start, which exampleSite/hugo.toml
     declares in its [params] as careerStartDate = 2004-09-01. The hero
     titles come from [params.hero] in exampleSite/content/_index.<language>.md; the age, the contact
     list's first item, from params.birthDate (1980-03-15: 47 on that day), and the free contact
     lines from params.contact in exampleSite/content/cv/_index.<language>.md. */
  const site = SITE_BUILT_ON_THE_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START;
  const versions = [
    {
      path: '/fr/cv/',
      heroTitle: 'Horloger indépendant',
      experience: '23 ans d’expérience',
      age: '47 ans',
      contactLines: ['Exempleville-sur-Doubs (Jura)'],
    },
    {
      path: '/en/cv/',
      heroTitle: 'Independent clockmaker',
      experience: '23 years of experience',
      age: '47 years old',
      contactLines: ['Exempleville-sur-Doubs (Jura, France)'],
    },
  ];
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const version of versions) {
      const response = await page.goto(`${site.origin}${version.path}`);
      expect(response?.status(), version.path).toBe(200);
      const main = page.getByRole('main');
      const contactList = contactListHolding(main, version.contactLines);
      await expect(contactList, version.path).toHaveCount(1);
      /* The years of experience come right after the hero title, then the contact list, which opens
         with the age; they are not one of its items. */
      await expect(main, version.path).toHaveText(
        new RegExp(
          `${literally(version.heroTitle)}\\s*${literally(version.experience)}[\\s\\S]*${inOrder([version.age, ...version.contactLines]).source}`,
        ),
      );
      await expect(contactList, version.path).not.toContainText(version.experience);
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('built the day before the anniversary of the author’s career start, the French CV page shows the years of experience the author still has, right after the hero title', async ({
  page,
  context,
}) => {
  /* SITE_BUILT_THE_DAY_BEFORE_THE_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START is the example site built on
     2027-08-31, the day before the 23rd anniversary of the author's career start (params.careerStartDate
     = 2004-09-01 in exampleSite/hugo.toml): the author still has 22 years of experience. The hero title
     comes from [params.hero] in exampleSite/content/_index.fr.md. */
  const site = SITE_BUILT_THE_DAY_BEFORE_THE_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    await expect(main).toHaveText(
      new RegExp(`${literally('Horloger indépendant')}\\s*${literally('22 ans d’expérience')}`),
    );
    await expect(main).not.toContainText('23 ans d’expérience');
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('built on the first anniversary of the author’s career start, the French and English CV pages show a single year of experience, in their language, right after the hero title', async ({
  page,
  context,
}) => {
  /* SITE_BUILT_ON_THE_FIRST_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START is the example site whose
     params.careerStartDate is 2026-09-01 (tests/fixtures/career-started-in-2026/hugo.toml), built on
     2027-09-01: the author has exactly one year of experience. The hero titles come from
     [params.hero] in exampleSite/content/_index.<language>.md. */
  const site = SITE_BUILT_ON_THE_FIRST_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START;
  const versions = [
    { path: '/fr/cv/', heroTitle: 'Horloger indépendant', experience: '1 an d’expérience' },
    { path: '/en/cv/', heroTitle: 'Independent clockmaker', experience: '1 year of experience' },
  ];
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const version of versions) {
      const response = await page.goto(`${site.origin}${version.path}`);
      expect(response?.status(), version.path).toBe(200);
      await expect(page.getByRole('main'), version.path).toHaveText(
        new RegExp(`${literally(version.heroTitle)}\\s*${literally(version.experience)}`),
      );
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page of another site, whose e-mail address and phone number differ, shows that site’s address and number as links that write to and call them, not the example site’s', async ({
  page,
  context,
}) => {
  /* tests/fixtures/other-cv-contact (see SITE_WITH_OTHER_CONTACT_DETAILS) sets params.email and
     params.phone to fictional values distinct from the example site's; the CV page itself is still the
     example site's, exampleSite/content/cv/_index.fr.md. */
  const site = SITE_WITH_OTHER_CONTACT_DETAILS;
  const email = 'camille@example.net';
  const phone = '+33 1 99 00 56 78';
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    /* A link that writes to the site's address, the address as its text. */
    const emailLink = main.getByRole('link', { name: email, exact: true });
    await expect(emailLink).toBeVisible();
    await expect(emailLink).toHaveAttribute('href', `mailto:${email}`);
    /* A link that calls the site's number, the number as written as its text, without the spaces in
       its address. */
    const phoneLink = main.getByRole('link', { name: phone, exact: true });
    await expect(phoneLink).toBeVisible();
    await expect(phoneLink).toHaveAttribute('href', 'tel:+33199005678');
    /* Not the example site's address nor its number. */
    await expect(main.getByText('jean@example.org')).toHaveCount(0);
    await expect(main.getByText('+33 1 99 00 12 34')).toHaveCount(0);
    await expect(main.locator('a[href="mailto:jean@example.org"], a[href="tel:+33199001234"]')).toHaveCount(0);
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page of another site, whose website differs, shows that website without its scheme nor its final slash, as a link that opens it', async ({
  page,
  context,
}) => {
  /* tests/fixtures/other-cv-website (see SITE_WITH_ANOTHER_WEBSITE) sets params.website to a fictional
     address distinct from the example site's, written with a final slash; the CV page itself is still
     the example site's, exampleSite/content/cv/_index.fr.md. */
  const site = SITE_WITH_ANOTHER_WEBSITE;
  const website = 'http://www.autre-exemple.example/';
  const shownWebsite = 'www.autre-exemple.example';
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    /* A link that opens the website, the address without its scheme nor its final slash as its text. */
    const websiteLink = main.getByRole('link', { name: shownWebsite, exact: true });
    await expect(websiteLink).toBeVisible();
    await expect(websiteLink).toHaveText(new RegExp(`^\\s*${literally(shownWebsite)}\\s*$`));
    await expect(websiteLink).toHaveAttribute('href', website);
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page of a site whose website is written without a scheme shows that website as written, as a link that opens it over HTTPS rather than relative to the CV page', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-website-without-scheme (see SITE_WITH_A_WEBSITE_WRITTEN_WITHOUT_ITS_SCHEME) sets
     params.website to a fictional address written without any scheme; the CV page itself is still the
     example site's, exampleSite/content/cv/_index.fr.md. */
  const site = SITE_WITH_A_WEBSITE_WRITTEN_WITHOUT_ITS_SCHEME;
  const shownWebsite = 'atelier.autre-exemple.example';
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    /* The address as written as its text. */
    const websiteLink = main.getByRole('link', { name: shownWebsite, exact: true });
    await expect(websiteLink).toBeVisible();
    await expect(websiteLink).toHaveText(new RegExp(`^\\s*${literally(shownWebsite)}\\s*$`));
    /* Where the link leads, as the browser resolves it: the website over HTTPS, not an address under
       the CV page. */
    await expect(websiteLink).toHaveJSProperty('href', `https://${shownWebsite}/`);
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page of a site whose website is written protocol-relative shows that website without its leading slashes nor its final slash, as a link that opens it over HTTPS', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-website-protocol-relative (see SITE_WITH_A_PROTOCOL_RELATIVE_WEBSITE) sets
     params.website to a fictional address written '//www.autre-exemple.example/', with two leading
     slashes but no scheme; the CV page itself is still the example site's, exampleSite/content/cv/_index.fr.md. */
  const site = SITE_WITH_A_PROTOCOL_RELATIVE_WEBSITE;
  const shownWebsite = 'www.autre-exemple.example';
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    /* The address without its slashes as its text. */
    const websiteLink = main.getByRole('link', { name: shownWebsite, exact: true });
    await expect(websiteLink).toBeVisible();
    await expect(websiteLink).toHaveText(new RegExp(`^\\s*${literally(shownWebsite)}\\s*$`));
    /* Where the link leads, as the browser resolves it: the website over HTTPS, whatever the scheme the
       CV page is served with. */
    await expect(websiteLink).toHaveJSProperty('href', `https://${shownWebsite}/`);
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page of a site whose phone number is written with non-breaking spaces shows that number as written, as a link that calls it without those spaces', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-phone-with-non-breaking-spaces (see
     SITE_WITH_A_PHONE_NUMBER_WRITTEN_WITH_NON_BREAKING_SPACES) sets params.phone to a fictional number
     written as French typography writes it, with non-breaking spaces (U+00A0) and narrow non-breaking
     spaces (U+202F) and no ordinary space; the CV page itself is still the example site's. */
  const site = SITE_WITH_A_PHONE_NUMBER_WRITTEN_WITH_NON_BREAKING_SPACES;
  const phone = '+33 1 99 00 43 21';
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    const phoneLink = main.getByRole('link', { name: phone, exact: true });
    await expect(phoneLink).toBeVisible();
    /* The number as written as its text, its non-breaking spaces kept. */
    await expect(phoneLink).toHaveText(new RegExp(`^${literally(phone)}$`));
    /* A link that calls the number, without those spaces in its address. */
    await expect(phoneLink).toHaveAttribute('href', 'tel:+33199004321');
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page of a site whose phone number is spaced with other Unicode spaces shows that number as written, as a link that calls it without those spaces', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-phone-with-other-unicode-spaces (see
     SITE_WITH_A_PHONE_NUMBER_SPACED_WITH_OTHER_UNICODE_SPACES) sets params.phone to a fictional number
     spaced with an en space (U+2002), a figure space (U+2007) and thin spaces (U+2009), and no ordinary
     space; the CV page itself is still the example site's. */
  const site = SITE_WITH_A_PHONE_NUMBER_SPACED_WITH_OTHER_UNICODE_SPACES;
  /* The number as the fixture writes it, its spaces as escapes. */
  const phone = '+33\u20021\u200799\u200900\u200987\u200965';
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    const phoneLink = main.getByRole('link', { name: phone, exact: true });
    await expect(phoneLink).toBeVisible();
    /* The number as written as its text, its en, figure and thin spaces kept. */
    await expect(phoneLink).toHaveText(new RegExp(`^${literally(phone)}$`));
    /* A link that calls the number, without those spaces in its address. */
    await expect(phoneLink).toHaveAttribute('href', 'tel:+33199008765');
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page of a site whose phone number is written with the trunk prefix in brackets after the country code shows that number as written, as a link that calls it without that prefix', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-phone-with-trunk-prefix (see SITE_WITH_A_PHONE_NUMBER_WRITTEN_WITH_ITS_TRUNK_PREFIX)
     sets params.phone to a fictional number written with the French trunk prefix, 0, in brackets after
     the country code; the CV page itself is still the example site's. */
  const site = SITE_WITH_A_PHONE_NUMBER_WRITTEN_WITH_ITS_TRUNK_PREFIX;
  const phone = '+33 (0)1 99 00 12 34';
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    const phoneLink = main.getByRole('link', { name: phone, exact: true });
    await expect(phoneLink).toBeVisible();
    /* The number as written as its text, its trunk prefix and brackets kept. */
    await expect(phoneLink).toHaveText(new RegExp(`^${literally(phone)}$`));
    /* A link that calls the number in its international form, without the trunk prefix, its brackets
       nor its spaces in its address. */
    await expect(phoneLink).toHaveAttribute('href', 'tel:+33199001234');
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page of a site that declares no e-mail address, phone number, website, birth date nor career start, and no soft skills, builds and shows no empty contact item, no link to a website, no age, no years of experience and no soft skills heading', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-without-personal-details (see SITE_WITHOUT_PERSONAL_DETAILS) leaves params.email,
     params.phone, params.website, params.birthDate and params.careerStartDate unfilled, and gives the French
     home page the example site's front matter without its soft skills, the skill group with cvOnly = true.
     The hero title comes from that home page's [params.hero], the free contact lines from params.contact
     in the CV page's front matter, the skill groups from the home page's [[params.background.skills]]. */
  const site = SITE_WITHOUT_PERSONAL_DETAILS;
  const contactLines = ['Exempleville-sur-Doubs (Jura)'];
  const lastSkillGroup = { title: 'Finitions', items: ['Anglage', 'Perlage', 'Dorure à la feuille'] };
  /* The build succeeds: buildSite throws otherwise. */
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    const contactList = contactListHolding(main, contactLines);
    await expect(contactList).toHaveCount(1);
    /* Its items are the free contact lines alone: no age, no empty item for the phone, the e-mail or the
       website. */
    await expect(contactList.getByRole('listitem')).toHaveText(contactLines);
    /* No link that writes or calls to nowhere. */
    await expect(main.locator('a[href^="mailto:"], a[href^="tel:"]')).toHaveCount(0);
    /* No link in the contact list, to a website or anywhere else. */
    await expect(contactList.getByRole('link')).toHaveCount(0);
    /* Not the example site's website (https://atelier.jean-exemple.example) either, anywhere on the CV. */
    await expect(main.locator('a[href*="atelier.jean-exemple.example"]')).toHaveCount(0);
    await expect(main.getByText('atelier.jean-exemple.example')).toHaveCount(0);
    /* No years of experience nor age: the hero title is followed right away by the first contact line. */
    await expect(main).toHaveText(
      new RegExp(`^\\s*Jean Exemple\\s*Horloger indépendant\\s*${literally(contactLines[0])}`),
    );
    /* No soft skills heading: the last skill group is the last heading before the CV's first
       experience, the mission 'work/horloge-astronomique', its last item followed right away by that
       experience's title. */
    const firstExperienceTitle = 'Horloge astronomique de l’atelier';
    const headings = await headingOutline(main);
    const lastSkillGroupIndex = headings.findIndex(
      (heading) => heading.level === 3 && heading.name === lastSkillGroup.title,
    );
    expect(lastSkillGroupIndex, 'last skill group heading').toBeGreaterThanOrEqual(0);
    expect(headings[lastSkillGroupIndex + 1], 'heading after the last skill group').toEqual({
      level: 2,
      name: firstExperienceTitle,
    });
    await expect(main).toHaveText(
      new RegExp(
        `${inOrder([lastSkillGroup.title, ...lastSkillGroup.items]).source}\\s*${literally(firstExperienceTitle)}`,
      ),
    );
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French and English CV pages of a site whose YAML configuration leaves its birthDate empty and its careerStartDate null build and show no age and no years of experience', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-dates-left-blank-in-yaml (see SITE_WITH_BIRTH_AND_CAREER_START_DATES_LEFT_NULL_IN_YAML)
     writes `birthDate:` with no value and `careerStartDate: null`, both of which YAML reads as null.
     The hero titles come from [params.hero] in exampleSite/content/_index.<language>.md, the free
     contact lines from params.contact in exampleSite/content/cv/_index.<language>.md. */
  const site = SITE_WITH_BIRTH_AND_CAREER_START_DATES_LEFT_NULL_IN_YAML;
  const versions = [
    {
      path: '/fr/cv/',
      heroTitle: 'Horloger indépendant',
      age: /\bans\b/,
      contactLines: ['Exempleville-sur-Doubs (Jura)'],
    },
    {
      path: '/en/cv/',
      heroTitle: 'Independent clockmaker',
      age: /\byears? old\b/,
      contactLines: ['Exempleville-sur-Doubs (Jura, France)'],
    },
  ];
  /* The build succeeds: buildSite throws otherwise. */
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const version of versions) {
      const response = await page.goto(`${site.origin}${version.path}`);
      expect(response?.status(), version.path).toBe(200);
      const main = page.getByRole('main');
      const contactList = contactListHolding(main, version.contactLines);
      await expect(contactList, version.path).toHaveCount(1);
      /* No age among the contact list's items. */
      await expect(contactList.getByRole('listitem').filter({ hasText: version.age }), version.path).toHaveCount(0);
      /* No years of experience nor age: the hero title is followed right away by the first contact line. */
      await expect(main, version.path).toHaveText(
        new RegExp(`^\\s*Jean Exemple\\s*${literally(version.heroTitle)}\\s*${literally(version.contactLines[0])}`),
      );
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page, /fr/cv/, opens with the author name as its main heading, followed by the professional title of the French home page hero', async ({
  page,
}) => {
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  const main = page.getByRole('main');
  /* The name comes from params.author in exampleSite/hugo.toml, the title from the front matter of
     exampleSite/content/_index.fr.md, [params.hero] block, title key. DOM text, as written there. */
  const mainHeading = main.getByRole('heading', { level: 1 });
  await expect(mainHeading).toHaveCount(1);
  await expect(mainHeading).toHaveText(/^\s*Jean Exemple/);
  await expect(main.getByText('Horloger indépendant', { exact: true })).toBeVisible();
  /* Followed by: the title comes right after the name, before the rest of the CV. */
  await expect(main).toHaveText(/^\s*Jean Exemple\s*Horloger indépendant/);
});

test('the French CV page of another site, whose author and hero differ, opens with that site’s author name and its French home page’s hero title, not the example site’s', async ({
  page,
  context,
}) => {
  /* tests/fixtures/other-hero (see SITE_WITH_ANOTHER_HERO) sets params.author to "Camille Fictive" and
     replaces the French home page with one whose hero title is "Relieuse d’art"; the CV page itself is
     still the example site's, exampleSite/content/cv/_index.fr.md. DOM text, as written there. */
  const site = SITE_WITH_ANOTHER_HERO;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    const mainHeading = main.getByRole('heading', { level: 1 });
    await expect(mainHeading).toHaveCount(1);
    await expect(mainHeading).toHaveText(/^\s*Camille Fictive/);
    await expect(main.getByText('Relieuse d’art', { exact: true })).toBeVisible();
    /* Followed by: the title comes right after the name, before the rest of the CV. */
    await expect(main).toHaveText(/^\s*Camille Fictive\s*Relieuse d’art/);
    /* Not the example site's author nor its hero title. */
    await expect(main.getByText('Jean Exemple')).toHaveCount(0);
    await expect(main.getByText('Horloger indépendant', { exact: true })).toHaveCount(0);
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page, /fr/cv/, shows a mission it cites by its page with the title, role and years of that page, together', async ({
  page,
}) => {
  /* params.experiences in exampleSite/content/cv/_index.fr.md cites 'work/horloge-astronomique'; its
     title, params.role and params.years come from exampleSite/content/work/horloge-astronomique/index.fr.md. */
  const mission = { title: 'Horloge astronomique de l’atelier', role: 'Horloger principal', years: '2016 – 2018' };
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  const main = page.getByRole('main');
  /* Together: one part of the CV holds all three, apart from the name and the profile, rather than
     the page as a whole gathering them from different places. */
  const missionPart = partsHolding(
    main,
    [mission.title, mission.role, mission.years],
    [FRENCH_PROFILE, 'Jean Exemple'],
  );
  await expect(missionPart.first()).toBeVisible();
  for (const [what, text] of Object.entries(mission)) {
    await expect(missionPart.first().getByText(text, { exact: true }), what).toBeVisible();
  }
});

test('the French CV page, /fr/cv/, shows each item of the stack of a mission it cites by its page, within that mission', async ({
  page,
}) => {
  /* params.experiences in exampleSite/content/cv/_index.fr.md cites 'work/horloge-astronomique'; its
     title and params.stack come from exampleSite/content/work/horloge-astronomique/index.fr.md. */
  const missionTitle = 'Horloge astronomique de l’atelier';
  const stack = ['Laiton', 'Acier', 'Verre'];
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  const main = page.getByRole('main');
  /* Within that mission: one part of the CV holds the mission's title and its whole stack, apart from
     the name and the profile. */
  const missionPart = partsHolding(main, [missionTitle, ...stack], [FRENCH_PROFILE, 'Jean Exemple']);
  await expect(missionPart.first()).toBeVisible();
  for (const item of stack) {
    await expect(missionPart.first().getByText(item, { exact: true }), item).toBeVisible();
  }
});

test('the French CV page, /fr/cv/, shows the highlights of a mission it cites by its page, within that mission, in the order that page declares them', async ({
  page,
}) => {
  /* params.experiences in exampleSite/content/cv/_index.fr.md cites 'work/horloge-astronomique'; its
     title and params.cv.highlights come from exampleSite/content/work/horloge-astronomique/index.fr.md,
     in the order declared there. */
  const missionTitle = 'Horloge astronomique de l’atelier';
  const highlights = [
    'Conçu le train d’engrenages qui corrige chaque jour l’équation du temps.',
    'Taillé à la main la came en acier trempé et le rouage de lunaison.',
    'Gravé le disque de verre qui marque le lever du soleil à la latitude de l’atelier.',
    'Formé l’équipe du musée au remontage et au réglage hebdomadaires de l’horloge.',
  ];
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  const main = page.getByRole('main');
  /* Within that mission: one part of the CV holds the mission's title and all its highlights, apart
     from the name and the profile. */
  const missionPart = partsHolding(main, [missionTitle, ...highlights], [FRENCH_PROFILE, 'Jean Exemple']);
  await expect(missionPart.first()).toBeVisible();
  for (const highlight of highlights) {
    await expect(missionPart.first().getByText(highlight, { exact: true }), highlight).toBeVisible();
  }
  /* In order: each highlight comes after the one declared before it. */
  await expect(missionPart.first()).toHaveText(inOrder(highlights));
});

test('a French CV page that gives a mission it cites by its page an intro shows that intro within that mission, after the mission’s stack and before its highlights', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-with-a-mission-intro/content/cv/_index.md (see
     SITE_WITH_A_MISSION_INTRO_ON_THE_CV) gives its entry page = 'work/horloge-astronomique' an intro,
     written in the CV page itself; the mission's title, params.stack and params.cv.highlights come
     from exampleSite/content/work/horloge-astronomique/index.fr.md. */
  const intro =
    'Mission de deux ans au musée, au sein de l’équipe de Balancier & Associés : une horloge murale unique, conçue, taillée et réglée à l’atelier, puis installée dans la grande salle.';
  const missionTitle = 'Horloge astronomique de l’atelier';
  const stack = ['Laiton', 'Acier', 'Verre'];
  const highlights = [
    'Conçu le train d’engrenages qui corrige chaque jour l’équation du temps.',
    'Taillé à la main la came en acier trempé et le rouage de lunaison.',
    'Gravé le disque de verre qui marque le lever du soleil à la latitude de l’atelier.',
    'Formé l’équipe du musée au remontage et au réglage hebdomadaires de l’horloge.',
  ];
  const forfaitTitle = 'Restaurations au forfait pour des particuliers';
  const site = SITE_WITH_A_MISSION_INTRO_ON_THE_CV;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    /* Within that mission: one part of the CV holds the mission's title and its intro, apart from the
       forfait block, the name and the profile. */
    const missionPart = partsHolding(main, [missionTitle, intro], [forfaitTitle, FRENCH_PROFILE, 'Jean Exemple']);
    await expect(missionPart.first()).toBeVisible();
    await expect(missionPart.first().getByText(intro, { exact: true })).toBeVisible();
    /* After the mission's stack and before its highlights. */
    await expect(missionPart.first()).toHaveText(inOrder([missionTitle, ...stack, intro, ...highlights]));
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French condensed CV and the English CV, complete and condensed, show the intro their own CV page gives a mission it cites by its page, within that mission, after the mission’s stack and before the highlights they keep', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-with-a-mission-intro/content/cv/_index{,.en}.md (see
     SITE_WITH_A_MISSION_INTRO_ON_THE_CV) give their entry page = 'work/horloge-astronomique' an intro,
     written in each CV page itself, in its language; the French CV keeps two highlights per mission in
     its condensed version, the English one, one. The mission's title, params.stack and
     params.cv.highlights come from exampleSite/content/work/horloge-astronomique/index.{fr,en}.md. */
  const french = {
    intro:
      'Mission de deux ans au musée, au sein de l’équipe de Balancier & Associés : une horloge murale unique, conçue, taillée et réglée à l’atelier, puis installée dans la grande salle.',
    missionTitle: 'Horloge astronomique de l’atelier',
    stack: ['Laiton', 'Acier', 'Verre'],
    highlights: [
      'Conçu le train d’engrenages qui corrige chaque jour l’équation du temps.',
      'Taillé à la main la came en acier trempé et le rouage de lunaison.',
      'Gravé le disque de verre qui marque le lever du soleil à la latitude de l’atelier.',
      'Formé l’équipe du musée au remontage et au réglage hebdomadaires de l’horloge.',
    ],
    forfaitTitle: 'Restaurations au forfait pour des particuliers',
    profile: FRENCH_PROFILE,
  };
  const english = {
    intro:
      'A two-year mission at the museum, within the Balancier & Partners team: a one-off wall clock, designed, cut and adjusted at the workshop, then installed in the great hall.',
    missionTitle: 'The workshop’s astronomical clock',
    stack: ['Brass', 'Steel', 'Glass'],
    highlights: [
      'Designed the gear train that corrects the equation of time every day.',
      'Hand-cut the hardened steel cam and the lunar month wheel.',
      'Engraved the glass disc that marks sunrise at the workshop’s latitude.',
      'Trained the museum’s staff in the clock’s weekly winding and adjustment.',
    ],
    forfaitTitle: 'Fixed-price restorations for private owners',
    profile:
      'Independent watch and clock repairer, trained in the Jura. For twenty years, I have restored and serviced clocks, regulators and pocket watches, at the workshop as well as in their owners’ homes.',
  };
  const versions = [
    {
      address: '/fr/cv/condensed.html',
      ...french,
      stack: ['Laiton', 'Acier'],
      keptHighlights: french.highlights.slice(0, 2),
      otherLanguageIntro: english.intro,
    },
    { address: '/en/cv/', ...english, keptHighlights: english.highlights, otherLanguageIntro: french.intro },
    {
      address: '/en/cv/condensed.html',
      ...english,
      stack: ['Brass', 'Steel'],
      keptHighlights: english.highlights.slice(0, 1),
      otherLanguageIntro: french.intro,
    },
  ];
  const site = SITE_WITH_A_MISSION_INTRO_ON_THE_CV;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const version of versions) {
      const response = await page.goto(`${site.origin}${version.address}`);
      expect(response?.status(), version.address).toBe(200);
      const main = page.getByRole('main');
      /* Within that mission: one part of the CV holds the mission's title and its intro, apart from the
         forfait block, the name and the profile. */
      const missionPart = partsHolding(
        main,
        [version.missionTitle, version.intro],
        [version.forfaitTitle, version.profile, 'Jean Exemple'],
      );
      await expect(missionPart.first(), version.address).toBeVisible();
      await expect(missionPart.first().getByText(version.intro, { exact: true }), version.address).toBeVisible();
      /* After the mission's stack and before the highlights the CV keeps. */
      await expect(missionPart.first(), version.address).toHaveText(
        inOrder([version.missionTitle, ...version.stack, version.intro, ...version.keptHighlights]),
      );
      /* Its own language's intro, not the other's. */
      await expect(main.getByText(version.otherLanguageIntro), version.address).toHaveCount(0);
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page, /fr/cv/, shows a forfait block with the title, years and intro it declares for it, together, apart from the mission it cites by its page', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-with-forfait/content/cv/_index.md (see SITE_WITH_A_FORFAIT_BLOCK_ON_THE_CV)
     declares in params.experiences, after the cited mission 'work/horloge-astronomique', an entry
     without page: a forfait block, whose title, years and intro are written in the CV page itself. */
  const forfait = {
    title: 'Restaurations au forfait pour des particuliers',
    years: '2019 – 2025',
    intro:
      'Pendules de cheminée, régulateurs et montres de poche de famille, restaurés pour leurs propriétaires à un prix fixé d’avance, du démontage complet au réglage final.',
  };
  const citedMissionTitle = 'Horloge astronomique de l’atelier';
  const site = SITE_WITH_A_FORFAIT_BLOCK_ON_THE_CV;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    /* Together, as one block of the CV: one part holds all three, apart from the cited mission, the
       name and the profile. */
    const forfaitPart = partsHolding(
      main,
      [forfait.title, forfait.years, forfait.intro],
      [citedMissionTitle, FRENCH_PROFILE, 'Jean Exemple'],
    );
    await expect(forfaitPart.first()).toBeVisible();
    for (const [what, text] of Object.entries(forfait)) {
      await expect(forfaitPart.first().getByText(text, { exact: true }), what).toBeVisible();
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page, /fr/cv/, shows within a forfait block one line per client page it cites, with that page’s title, CV line and stack', async ({
  page,
}) => {
  /* params.experiences in exampleSite/content/cv/_index.fr.md declares, after the cited mission
     'work/horloge-astronomique', a forfait block whose title and intro are written in the CV page
     itself and whose clients are 'work/restauration-pendule' and 'work/regulateur-noyer'; each
     client's title, params.cv.line and params.stack come from its page,
     exampleSite/content/work/<client>.fr.md. 'work/restauration-pendule' declares [[params.parts]],
     which the CV shows instead of its line: its line is left out here. */
  const forfait = {
    title: 'Restaurations au forfait pour des particuliers',
    intro:
      'Pendules de cheminée, régulateurs et montres de poche de famille, restaurés pour leurs propriétaires à un prix fixé d’avance, du démontage complet au réglage final.',
  };
  const clients: { title: string; line?: string; stack: string[] }[] = [
    {
      title: 'Restauration d’une pendule de cheminée',
      stack: ['Bronze doré', 'Laiton', 'Soie'],
    },
    {
      title: 'Régulateur de parquet en noyer',
      line: 'Sculpté une caisse de régulateur en noyer massif et réglé son balancier compensé pour une famille.',
      stack: ['Noyer', 'Invar', 'Laiton'],
    },
  ];
  const citedMissionTitle = 'Horloge astronomique de l’atelier';
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  const main = page.getByRole('main');
  /* The forfait block: one part of the CV holds its title and intro, apart from the cited mission, the
     name and the profile. */
  const forfaitPart = partsHolding(
    main,
    [forfait.title, forfait.intro],
    [citedMissionTitle, FRENCH_PROFILE, 'Jean Exemple'],
  ).first();
  await expect(forfaitPart).toBeVisible();
  for (const client of clients) {
    const otherTitles = clients.filter((other) => other !== client).map((other) => other.title);
    /* One line per client: within the forfait block, one part holds that client's title, line (if
       checked here) and whole stack, apart from the block's own intro and the other clients. */
    const clientPart = partsHolding(
      forfaitPart,
      [client.title, ...(client.line ? [client.line] : []), ...client.stack],
      [forfait.intro, ...otherTitles],
    );
    await expect(clientPart.first(), client.title).toBeVisible();
    await expect(clientPart.first().getByText(client.title, { exact: true }), client.title).toBeVisible();
    if (client.line) {
      await expect(clientPart.first().getByText(client.line, { exact: true }), client.line).toBeVisible();
    }
    for (const item of client.stack) {
      await expect(clientPart.first().getByText(item, { exact: true }), `${client.title}: ${item}`).toBeVisible();
    }
  }
});

test('on the French and English CV pages, a forfait client shows its years and its parts as a list, each part its name, then a no-break space, an em dash and a space, then its description, in French and in English, in the order written, and its CV line only when it has no parts', async ({
  page,
}) => {
  /* exampleSite/content/cv/_index.{fr,en}.md declare, after the cited mission
     'work/horloge-astronomique', a forfait block whose clients are 'work/restauration-pendule' and
     'work/regulateur-noyer'. Each client's title, params.years, params.cv.line and [[params.parts]]
     come from its page, exampleSite/content/work/<client>.{fr,en}.md: the first one declares three
     parts, the second one none. */
  const versions = [
    {
      address: '/fr/cv/',
      citedMissionTitle: 'Horloge astronomique de l’atelier',
      intro:
        'Pendules de cheminée, régulateurs et montres de poche de famille, restaurés pour leurs propriétaires à un prix fixé d’avance, du démontage complet au réglage final.',
      withParts: {
        title: 'Restauration d’une pendule de cheminée',
        years: '2019 – 2020',
        line: 'Remis en marche une pendule Empire en bronze doré, de la sonnerie à la suspension du balancier.',
        partNames: ['Mouvement à sonnerie', 'Suspension du balancier', 'Émail du cadran'],
        /* A no-break space (U+00A0) before the em dash (U+2014), a space after it. */
        parts: [
          'Mouvement à sonnerie — Démontage, nettoyage et huilage des rouages et du barillet.',
          'Suspension du balancier — Remplacement du fil de soie et réglage du battement.',
          'Émail du cadran — Reprise des chiffres effacés et du vernis fendillé.',
        ],
      },
      withoutParts: {
        title: 'Régulateur de parquet en noyer',
        years: '2022 – 2024',
        line: 'Sculpté une caisse de régulateur en noyer massif et réglé son balancier compensé pour une famille.',
      },
    },
    {
      address: '/en/cv/',
      citedMissionTitle: 'The workshop’s astronomical clock',
      intro:
        'Family mantel clocks, regulators and pocket watches, restored for their owners at a price agreed in advance, from full dismantling to final adjustment.',
      withParts: {
        title: 'Restoration of a mantel clock',
        years: '2019 – 2020',
        line: 'Brought an Empire gilt-bronze clock back to life, from the striking train to the pendulum suspension.',
        partNames: ['Striking movement', 'Pendulum suspension', 'Dial enamel'],
        /* In English too, a no-break space (U+00A0) before the em dash (U+2014), a space after it. */
        parts: [
          'Striking movement — Wheels and barrel taken apart, cleaned and oiled.',
          'Pendulum suspension — Silk thread replaced and beat adjusted.',
          'Dial enamel — Worn numerals restored and crazed varnish redone.',
        ],
      },
      withoutParts: {
        title: 'Walnut floor regulator',
        years: '2022 – 2024',
        line: 'Carved a solid walnut regulator case and adjusted its compensated pendulum for a family.',
      },
    },
  ];
  for (const version of versions) {
    const { address, withParts, withoutParts } = version;
    const response = await page.goto(address);
    expect(response?.status(), address).toBe(200);
    const main = page.getByRole('main');
    /* The forfait block: one part of the CV holds its intro and both clients' titles, apart from the
       cited mission and the name. */
    const forfaitPart = partsHolding(
      main,
      [version.intro, withParts.title, withoutParts.title],
      [version.citedMissionTitle, 'Jean Exemple'],
    ).first();
    await expect(forfaitPart, `${address}: the forfait block`).toBeVisible();

    /* The client with parts: within the forfait block, one part holds its title, its years and its
       parts' names, apart from the block's intro and the other client. */
    const withPartsPart = partsHolding(
      forfaitPart,
      [withParts.title, withParts.years, ...withParts.partNames],
      [version.intro, withoutParts.title],
    ).first();
    await expect(withPartsPart, `${address}: ${withParts.title}`).toBeVisible();
    await expect(
      withPartsPart.getByText(withParts.years, { exact: true }),
      `${address}: ${withParts.title}: years`,
    ).toBeVisible();
    /* One list holds its parts, one item per part, each holding exactly its text, in the order
       written. A regular expression keeps Playwright from turning the no-break space into a plain one
       before comparing. */
    const partList = listsHolding(withPartsPart, withParts.partNames);
    await expect(partList, `${address}: the list of the parts`).toHaveCount(1);
    await expect(partList.getByRole('listitem'), `${address}: the part items`).toHaveText(
      withParts.parts.map((part) => new RegExp(`^\\s*${literally(part)}\\s*$`)),
    );
    /* Its parts take the place of its CV line, which shows nowhere on the page. */
    await expect(main.getByText(withParts.line), `${address}: ${withParts.line}`).toHaveCount(0);

    /* The client without parts: one part holds its title, its years and its CV line, apart from the
       block's intro and the other client. */
    const withoutPartsPart = partsHolding(
      forfaitPart,
      [withoutParts.title, withoutParts.years, withoutParts.line],
      [version.intro, withParts.title],
    ).first();
    await expect(withoutPartsPart, `${address}: ${withoutParts.title}`).toBeVisible();
    for (const text of [withoutParts.years, withoutParts.line]) {
      await expect(
        withoutPartsPart.getByText(text, { exact: true }),
        `${address}: ${withoutParts.title}: ${text}`,
      ).toBeVisible();
    }
  }
});

test('on the French CV page, a forfait client’s part that has a name but no description shows its name alone, without an em dash, while its other parts still show their name, then a no-break space, an em dash and a space, then their description', async ({
  page,
  context,
}) => {
  /* tests/fixtures/forfait-client-part-without-description (see
     SITE_WITH_A_FORFAIT_CLIENT_PART_WITHOUT_DESCRIPTION) replaces the French
     'work/restauration-pendule' with a copy whose second part, between two that give their
     description, has a name and no description. The French CV is the example site's,
     exampleSite/content/cv/_index.fr.md, whose forfait block cites that client next to
     'work/regulateur-noyer'. */
  const site = SITE_WITH_A_FORFAIT_CLIENT_PART_WITHOUT_DESCRIPTION;
  const intro =
    'Pendules de cheminée, régulateurs et montres de poche de famille, restaurés pour leurs propriétaires à un prix fixé d’avance, du démontage complet au réglage final.';
  const title = 'Restauration d’une pendule de cheminée';
  const otherClientTitle = 'Régulateur de parquet en noyer';
  const partNames = ['Mouvement à sonnerie', 'Suspension du balancier', 'Émail du cadran'];
  /* A no-break space (U+00A0, written   here) before the em dash (U+2014), a space after it;
     the part without a description, its name alone. */
  const parts = [
    'Mouvement à sonnerie — Démontage, nettoyage et huilage des rouages et du barillet.',
    'Suspension du balancier',
    'Émail du cadran — Reprise des chiffres effacés et du vernis fendillé.',
  ];
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    /* The client: one part of the CV holds its title and its parts' names, apart from the forfait
       block's intro and the other client. */
    const clientPart = partsHolding(page.getByRole('main'), [title, ...partNames], [intro, otherClientTitle]).first();
    await expect(clientPart, title).toBeVisible();
    /* One list holds its parts, one item per part, each holding exactly its text, in the order
       written. A regular expression keeps Playwright from turning the no-break space into a plain one
       before comparing. */
    const partList = listsHolding(clientPart, partNames);
    await expect(partList, 'the list of the parts').toHaveCount(1);
    await expect(partList.getByRole('listitem'), 'the part items').toHaveText(
      parts.map((part) => new RegExp(`^\\s*${literally(part)}\\s*$`)),
    );
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('on the French CV page, a forfait client’s part that has a description but no name shows its description alone, without an em dash, while its other parts still show their name, then a no-break space, an em dash and a space, then their description', async ({
  page,
  context,
}) => {
  /* tests/fixtures/forfait-client-part-without-name (see SITE_WITH_A_FORFAIT_CLIENT_PART_WITHOUT_NAME)
     replaces the French 'work/restauration-pendule' with a copy whose second part, between two that
     give their name, has a description and no name. The French CV is the example site's,
     exampleSite/content/cv/_index.fr.md, whose forfait block cites that client next to
     'work/regulateur-noyer'. */
  const site = SITE_WITH_A_FORFAIT_CLIENT_PART_WITHOUT_NAME;
  const intro =
    'Pendules de cheminée, régulateurs et montres de poche de famille, restaurés pour leurs propriétaires à un prix fixé d’avance, du démontage complet au réglage final.';
  const title = 'Restauration d’une pendule de cheminée';
  const otherClientTitle = 'Régulateur de parquet en noyer';
  const partNames = ['Mouvement à sonnerie', 'Émail du cadran'];
  /* A no-break space (U+00A0, written   here) before the em dash (U+2014), a space after it;
     the part without a name, its description alone. */
  const parts = [
    'Mouvement à sonnerie — Démontage, nettoyage et huilage des rouages et du barillet.',
    'Remplacement du fil de soie et réglage du battement.',
    'Émail du cadran — Reprise des chiffres effacés et du vernis fendillé.',
  ];
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    /* The client: one part of the CV holds its title and its named parts' names, apart from the
       forfait block's intro and the other client. */
    const clientPart = partsHolding(page.getByRole('main'), [title, ...partNames], [intro, otherClientTitle]).first();
    await expect(clientPart, title).toBeVisible();
    /* One list holds its parts, one item per part, each holding exactly its text, in the order
       written. A regular expression keeps Playwright from turning the no-break space into a plain one
       before comparing. */
    const partList = listsHolding(clientPart, partNames);
    await expect(partList, 'the list of the parts').toHaveCount(1);
    await expect(partList.getByRole('listitem'), 'the part items').toHaveText(
      parts.map((part) => new RegExp(`^\\s*${literally(part)}\\s*$`)),
    );
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page, /fr/cv/, lists the clients of a forfait block in the order the CV page declares them, not in the work section’s order', async ({
  page,
  context,
}) => {
  /* tests/fixtures/forfait-clients-against-the-section-order (see
     SITE_WITH_FORFAIT_CLIENTS_AGAINST_THE_SECTION_ORDER) adds two engagements to the work section,
     weighted so that the section lists "Cartel en vernis Martin" (weight 1) before "Pendule de voyage
     à répétition" (weight 2), and a CV whose forfait block cites them the other way round. */
  const forfaitIntro =
    'Pendules de cheminée, régulateurs et montres de poche de famille, restaurés pour leurs propriétaires à un prix fixé d’avance, du démontage complet au réglage final.';
  const sectionOrder = ['Cartel en vernis Martin', 'Pendule de voyage à répétition'];
  const cvOrder = ['Pendule de voyage à répétition', 'Cartel en vernis Martin'];
  const citedMissionTitle = 'Horloge astronomique de l’atelier';
  const site = SITE_WITH_FORFAIT_CLIENTS_AGAINST_THE_SECTION_ORDER;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    /* The case's premise: the work section lists the two clients in the other order. */
    const sectionResponse = await page.goto(`${site.origin}/fr/realisations/`);
    expect(sectionResponse?.status()).toBe(200);
    await expect(page.getByRole('main')).toHaveText(inOrder(sectionOrder));

    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    /* The forfait block: one part of the CV holds its intro and both clients' titles, apart from the
       cited mission, the name and the profile. */
    const forfaitPart = partsHolding(
      page.getByRole('main'),
      [forfaitIntro, ...cvOrder],
      [citedMissionTitle, FRENCH_PROFILE, 'Jean Exemple'],
    );
    await expect(forfaitPart.first()).toBeVisible();
    /* In the CV page's order: each client comes after the one cited before it. */
    await expect(forfaitPart.first()).toHaveText(inOrder(cvOrder));
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page, /fr/cv/, shows all its experiences, missions and forfait blocks alike, in the order the CV page declares them, not grouped by kind nor in the work section’s order', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-experiences-against-the-section-order (see
     SITE_WITH_CV_EXPERIENCES_AGAINST_THE_SECTION_ORDER) adds two engagements to the work section,
     weighted so that the section lists "Carillon du beffroi" (weight 1) before "Remontoir de l’horloge
     de la gare" (weight 2), and a CV that declares the second mission, then a forfait block, then the
     first mission: the forfait block sits between the two missions, which come the other way round
     from the section. */
  const sectionOrder = ['Carillon du beffroi', 'Remontoir de l’horloge de la gare'];
  const cvOrder = [
    'Remontoir de l’horloge de la gare',
    'Restaurations au forfait pour des particuliers',
    'Carillon du beffroi',
  ];
  const site = SITE_WITH_CV_EXPERIENCES_AGAINST_THE_SECTION_ORDER;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    /* The case's premise: the work section lists the two missions in the other order. */
    const sectionResponse = await page.goto(`${site.origin}/fr/realisations/`);
    expect(sectionResponse?.status()).toBe(200);
    await expect(page.getByRole('main')).toHaveText(inOrder(sectionOrder));

    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    /* All its experiences: each one's title shows on the CV. */
    for (const title of cvOrder) {
      await expect(main.getByText(title, { exact: true }), title).toBeVisible();
    }
    /* In the CV page's order: each experience comes after the one declared before it. */
    await expect(main).toHaveText(inOrder(cvOrder));
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page, /fr/cv/, shows the education entries the French CV page declares, in the order declared', async ({
  page,
}) => {
  /* The entries come from the front matter of exampleSite/content/cv/_index.fr.md, [params] block,
     education key, in the order declared there. */
  const educationEntries = [
    'CFC d’horloger rhabilleur — École d’horlogerie de Porrentruy, 2001',
    'Brevet de restaurateur de pendules — Lycée Victor-Bérard, Morez, 2003',
  ];
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  const main = page.getByRole('main');
  for (const entry of educationEntries) {
    await expect(main.getByText(entry, { exact: true }), entry).toBeVisible();
  }
  /* In order: each entry comes after the one declared before it. */
  await expect(main).toHaveText(inOrder(educationEntries));
});

test('the French CV page, /fr/cv/, shows a heading “Formation” right before the education entries the French CV page declares', async ({
  page,
}) => {
  /* The entries come from the front matter of exampleSite/content/cv/_index.fr.md, [params] block,
     education key, in the order declared there. */
  const educationEntries = [
    'CFC d’horloger rhabilleur — École d’horlogerie de Porrentruy, 2001',
    'Brevet de restaurateur de pendules — Lycée Victor-Bérard, Morez, 2003',
  ];
  const educationHeading = 'Formation';
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  const main = page.getByRole('main');
  /* A real heading, which shows in the CV's outline. */
  await expect(main.getByRole('heading', { name: educationHeading, exact: true })).toBeVisible();
  /* Right before: the heading introduces the entries, with nothing in between. */
  await expect(main).toHaveText(new RegExp([educationHeading, ...educationEntries].map(literally).join('\\s*')));
});

test('the French CV page of a site whose French CV page declares no education entries shows no education heading, though it shows the home page background’s skill groups', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-with-languages-without-education (see
     SITE_WITH_A_CV_DECLARING_LANGUAGES_WITHOUT_EDUCATION) replaces the French CV page with one that
     declares no education key, and the French home page with one whose [params.background] declares
     skill groups, "Tournage" and "Émaillage". */
  const site = SITE_WITH_A_CV_DECLARING_LANGUAGES_WITHOUT_EDUCATION;
  const skillGroupTitles = ['Tournage', 'Émaillage'];
  const educationHeading = 'Formation';
  /* The build succeeds: buildSite throws otherwise. */
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    /* The home page's background does reach the CV: its skill groups show. */
    for (const title of skillGroupTitles) {
      await expect(main.getByRole('heading', { name: title, exact: true }), title).toBeVisible();
    }
    /* No education heading with nothing under it, shown or hidden. */
    await expect(main.getByRole('heading', { name: educationHeading, exact: true })).toHaveCount(0);
    await expect(main.getByText(educationHeading, { exact: true })).toHaveCount(0);
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page, /fr/cv/, shows the skill groups of the French home page’s background, in the order the home page declares them, each with its title and its items together, in order', async ({
  page,
}) => {
  /* The CV declares no skills of its own: the groups come from the front matter of
     exampleSite/content/_index.fr.md, [[params.background.skills]], each with a title and an items
     list, in the order declared there, the groups the home page's section "Parcours" already shows.
     The groups have different numbers of items, so that items moved from one group to the other
     cannot pass. */
  const skillGroups = [
    { title: 'Mécanique', items: ['Restauration de mouvements', 'Taillage d’engrenages'] },
    { title: 'Finitions', items: ['Anglage', 'Perlage', 'Dorure à la feuille'] },
  ];
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  const main = page.getByRole('main');
  for (const group of skillGroups) {
    const otherGroups = skillGroups.filter((other) => other !== group);
    /* Together: one part of the CV holds the group's title and all its items, apart from the other
       groups' titles and items, the name and the profile. */
    const groupPart = partsHolding(
      main,
      [group.title, ...group.items],
      [...otherGroups.flatMap((other) => [other.title, ...other.items]), FRENCH_PROFILE, 'Jean Exemple'],
    );
    await expect(groupPart.first(), group.title).toBeVisible();
    await expect(groupPart.first().getByText(group.title, { exact: true }), group.title).toBeVisible();
    for (const item of group.items) {
      await expect(groupPart.first(), `${group.title}: ${item}`).toContainText(item);
    }
  }
  /* In order: the groups in the order the home page declares them, each title followed by its own
     items, in the order declared. */
  const sequence = skillGroups.flatMap((group) => [group.title, ...group.items]);
  await expect(main).toHaveText(inOrder(sequence));
});

test('on the French and English CVs, complete and condensed, each skill group reads as one text: its title, a no-break space and an em dash, then its items in order, separated by a no-break space and a middle dot', async ({
  page,
  context,
}) => {
  /* tests/fixtures/condensed-cv (see SITE_WITH_A_CONDENSED_CV) gives the example site's CV pages,
     exampleSite/content/cv/_index.{fr,en}.md, their condensed version too. Each CV shows the three
     skill groups of its home page, exampleSite/content/_index.{fr,en}.md, the last of them its soft
     skills, with cvOnly = true. The text checked is the one the page holds, as a reader copies it or
     an applicant tracking system reads it: the dash and the middle dots must be part of it, not
     drawn by the styles alone. The punctuation is the same in both languages: after the title, a
     no-break space (U+00A0), an em dash (U+2014) and a space; between two items, a no-break space,
     a middle dot (U+00B7) and a space. */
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
    const expected: string[] = [];
    const read: string[] = [];
    for (const { addresses, skillGroups } of languages) {
      for (const address of addresses) {
        const response = await page.goto(`${site.origin}${address}`);
        expect(response?.status(), address).toBe(200);
        const main = page.getByRole('main');
        for (const group of skillGroups) {
          /* The group's part: its title, still a level-3 heading, and its items. */
          const part = skillGroupPart(main, group);
          await expect(part, `${address}: ${group.title}`).toBeVisible();
          expected.push(`${address}: ${group.title} — ${group.items.join(' · ')}`);
          read.push(`${address}: ${textAsRead(await part.textContent())}`);
        }
      }
    }
    /* No-break spaces written as   in this file, shown by their code point in the report, so that it tells them from spaces. */
    const shown = (texts: string[]) => texts.map((text) => text.replace(/ /g, '\\u00a0'));
    expect(shown(read)).toEqual(shown(expected));
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('on the CVs, complete and condensed, a skill group with no items shows its title alone, without a dash after it, while the groups with items next to it keep their dash and middle dots', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-skill-groups-without-items (see SITE_WITH_CV_SKILL_GROUPS_WITHOUT_ITEMS) replaces
     the French and English home pages with ones that declare four skill groups, the second with
     items = [], the third without an items key, and gives the CV section the `condensed` output
     format. A group with no items keeps its title on the CVs; a dash after it would announce items
     that never come. A group with items reads its title, a no-break space (U+00A0), an em dash
     (U+2014) and a space, then its items, each separated from the next by a no-break space, a middle
     dot (U+00B7) and a space, in both languages. The text checked is the one the page holds, as a
     reader copies it or an applicant tracking system reads it. */
  const languages = [
    {
      addresses: ['/fr/cv/', '/fr/cv/condensed.html'],
      skillGroups: [
        { title: 'Tissage', items: ['Haute lice', 'Basse lice'] },
        { title: 'Teinture', items: [] },
        { title: 'Restauration', items: [] },
        { title: 'Cartons', items: ['Mise au carreau', 'Report du dessin', 'Choix des laines'] },
      ],
    },
    {
      addresses: ['/en/cv/', '/en/cv/condensed.html'],
      skillGroups: [
        { title: 'Weaving', items: ['High-warp', 'Low-warp'] },
        { title: 'Dyeing', items: [] },
        { title: 'Restoration', items: [] },
        { title: 'Cartoons', items: ['Squaring up', 'Tracing the design', 'Choosing the wools'] },
      ],
    },
  ];
  const site = SITE_WITH_CV_SKILL_GROUPS_WITHOUT_ITEMS;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const expected: string[] = [];
    const read: string[] = [];
    for (const { addresses, skillGroups } of languages) {
      for (const address of addresses) {
        const response = await page.goto(`${site.origin}${address}`);
        expect(response?.status(), address).toBe(200);
        const main = page.getByRole('main');
        for (const group of skillGroups) {
          /* The group's part: its title, still a level-3 heading, and its items, if any. */
          const part = skillGroupPart(main, group);
          await expect(part, `${address}: ${group.title}`).toBeVisible();
          expected.push(
            group.items.length === 0
              ? `${address}: ${group.title}`
              : `${address}: ${group.title} — ${group.items.join(' · ')}`,
          );
          read.push(`${address}: ${textAsRead(await part.textContent())}`);
        }
      }
    }
    /* No-break spaces shown by their code point in the report, so that it tells them from spaces. */
    const shown = (texts: string[]) => texts.map((text) => text.replace(/ /g, '\\u00a0'));
    expect(shown(read)).toEqual(shown(expected));
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV, complete and condensed, of a site whose home page declares a skill group with cvOnly = true shows that group, with its title and its items, at its place among the home page’s skill groups', async ({
  page,
  context,
}) => {
  /* tests/fixtures/skill-group-for-the-cv-only (see SITE_WITH_A_SKILL_GROUP_FOR_THE_CV_ONLY) replaces
     the French home page with one that declares three skill groups, the one in the middle with
     cvOnly = true, which the home page leaves out, and gives the CV section the `condensed` output
     format. The CV pages are the example site's, exampleSite/content/cv/_index.fr.md. */
  const site = SITE_WITH_A_SKILL_GROUP_FOR_THE_CV_ONLY;
  const skillGroups = [
    { title: 'Verre soufflé', items: ['Cueillage à la canne', 'Façonnage à la pince'] },
    { title: 'Gestion d’atelier', items: ['Devis et facturation', 'Suivi des fournisseurs'] },
    { title: 'Gravure', items: ['Gravure à la roue', 'Sablage'] },
  ];
  const cvOnlyGroup = skillGroups[1];
  const otherGroups = skillGroups.filter((group) => group !== cvOnlyGroup);
  /* The build succeeds: buildSite throws otherwise. */
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const address of ['/fr/cv/', '/fr/cv/condensed.html']) {
      const response = await page.goto(`${site.origin}${address}`);
      expect(response?.status(), address).toBe(200);
      const main = page.getByRole('main');
      /* The CV-only group shows, together: one part of the CV holds its title and all its items, apart
         from the other groups' titles and items and the name. */
      const groupPart = partsHolding(
        main,
        [cvOnlyGroup.title, ...cvOnlyGroup.items],
        [...otherGroups.flatMap((other) => [other.title, ...other.items]), 'Jean Exemple'],
      );
      await expect(groupPart.first(), `${address}: ${cvOnlyGroup.title}`).toBeVisible();
      await expect(
        main.getByRole('heading', { name: cvOnlyGroup.title, exact: true }),
        `${address}: ${cvOnlyGroup.title}`,
      ).toBeVisible();
      for (const item of cvOnlyGroup.items) {
        await expect(groupPart.first(), `${address}: ${cvOnlyGroup.title}: ${item}`).toContainText(item);
      }
      /* At its place: between the groups the home page declares before and after it, each title
         followed by its own items, in the order declared. */
      const sequence = skillGroups.flatMap((group) => [group.title, ...group.items]);
      await expect(main, address).toHaveText(inOrder(sequence));
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French and English condensed CVs leave out a skill group with condensed = false, its title and its items, while the complete CV of their language shows it at its place among the groups', async ({
  page,
  context,
}) => {
  /* tests/fixtures/condensed-cv-leaving-out-a-skill-group (see
     SITE_WITH_A_SKILL_GROUP_LEFT_OUT_OF_THE_CONDENSED_CV) replaces the French and English home pages
     with ones that declare three skill groups, the one in the middle with condensed = false, and gives
     the CV section the `condensed` output format. The CV pages are the example site's,
     exampleSite/content/cv/_index.{fr,en}.md. */
  const site = SITE_WITH_A_SKILL_GROUP_LEFT_OUT_OF_THE_CONDENSED_CV;
  const languages = [
    {
      complete: '/fr/cv/',
      condensed: '/fr/cv/condensed.html',
      skillGroups: [
        { title: 'Lutherie', items: ['Voûtage des tables', 'Ajustage de l’âme'] },
        { title: 'Vernissage', items: ['Vernis au tampon', 'Teinture à la garance'] },
        { title: 'Réglage', items: ['Taille du chevalet', 'Pose des cordes'] },
      ],
    },
    {
      complete: '/en/cv/',
      condensed: '/en/cv/condensed.html',
      skillGroups: [
        { title: 'Violin making', items: ['Top arching', 'Soundpost fitting'] },
        { title: 'Varnishing', items: ['French polishing', 'Madder staining'] },
        { title: 'Set-up', items: ['Bridge cutting', 'Stringing'] },
      ],
    },
  ];
  /* The build succeeds: buildSite throws otherwise. */
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const { complete, condensed, skillGroups } of languages) {
      const leftOutGroup = skillGroups[1];
      const otherGroups = skillGroups.filter((group) => group !== leftOutGroup);

      /* The complete CV shows the group, together, at its place between the groups declared before
         and after it, each title followed by its own items, in the order declared. */
      let response = await page.goto(`${site.origin}${complete}`);
      expect(response?.status(), complete).toBe(200);
      let main = page.getByRole('main');
      const groupPart = partsHolding(
        main,
        [leftOutGroup.title, ...leftOutGroup.items],
        [...otherGroups.flatMap((other) => [other.title, ...other.items]), 'Jean Exemple'],
      );
      await expect(groupPart.first(), `${complete}: ${leftOutGroup.title}`).toBeVisible();
      await expect(
        main.getByRole('heading', { name: leftOutGroup.title, exact: true }),
        `${complete}: ${leftOutGroup.title}`,
      ).toBeVisible();
      for (const item of leftOutGroup.items) {
        await expect(groupPart.first(), `${complete}: ${leftOutGroup.title}: ${item}`).toContainText(item);
      }
      await expect(main, complete).toHaveText(inOrder(skillGroups.flatMap((group) => [group.title, ...group.items])));

      /* The condensed CV holds nothing of the group, shown or hidden, and still shows the other groups,
         in the order declared. */
      response = await page.goto(`${site.origin}${condensed}`);
      expect(response?.status(), condensed).toBe(200);
      main = page.getByRole('main');
      await expect(
        page.locator('body').getByText(leftOutGroup.title, { exact: true }),
        `${condensed}: ${leftOutGroup.title}`,
      ).toHaveCount(0);
      for (const item of leftOutGroup.items) {
        await expect(page.locator('body'), `${condensed}: ${item}`).not.toContainText(item);
      }
      for (const group of otherGroups) {
        await expect(
          main.getByRole('heading', { name: group.title, exact: true }),
          `${condensed}: ${group.title}`,
        ).toBeVisible();
        const part = skillGroupPart(main, group);
        await expect(part, `${condensed}: ${group.title}`).toBeVisible();
        for (const item of group.items) {
          await expect(part, `${condensed}: ${group.title}: ${item}`).toContainText(item);
        }
      }
      await expect(main, condensed).toHaveText(inOrder(otherGroups.flatMap((group) => [group.title, ...group.items])));
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('a French condensed CV whose every skill group has condensed = false has no skills heading, not even the hidden one, while the complete CV of the same site has it and shows the groups', async ({
  page,
  context,
}) => {
  /* tests/fixtures/condensed-cv-leaving-out-every-skill-group (see
     SITE_WITH_EVERY_SKILL_GROUP_LEFT_OUT_OF_THE_CONDENSED_CV) replaces the French home page with one
     that declares two skill groups, both with condensed = false, and no soft skills, and gives the CV
     section the `condensed` output format. The CV page is the example site's,
     exampleSite/content/cv/_index.fr.md. */
  const site = SITE_WITH_EVERY_SKILL_GROUP_LEFT_OUT_OF_THE_CONDENSED_CV;
  const skillsHeading = 'Compétences';
  const skillGroups = [
    { title: 'Reliure', items: ['Couture sur nerfs', 'Endossure au marteau'] },
    { title: 'Dorure sur cuir', items: ['Pose de la feuille au fer', 'Titrage au composteur'] },
  ];
  /* The build succeeds: buildSite throws otherwise. */
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);

    /* The complete CV has the skills heading, read by assistive technologies, and shows the groups. */
    let response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status(), '/fr/cv/').toBe(200);
    let main = page.getByRole('main');
    await expect(
      main.getByRole('heading', { level: 2, name: skillsHeading, exact: true }),
      '/fr/cv/: skills heading',
    ).toHaveCount(1);
    for (const group of skillGroups) {
      await expect(
        main.getByRole('heading', { name: group.title, exact: true }),
        `/fr/cv/: ${group.title}`,
      ).toBeVisible();
      const part = skillGroupPart(main, group);
      await expect(part, `/fr/cv/: ${group.title}`).toBeVisible();
      for (const item of group.items) {
        await expect(part, `/fr/cv/: ${group.title}: ${item}`).toContainText(item);
      }
    }

    /* The condensed CV holds no skills heading with nothing under it, read or shown, and nothing of the
       groups. */
    response = await page.goto(`${site.origin}/fr/cv/condensed.html`);
    expect(response?.status(), '/fr/cv/condensed.html').toBe(200);
    main = page.getByRole('main');
    await expect(
      main.getByRole('heading', { name: skillsHeading, exact: true }),
      '/fr/cv/condensed.html: no skills heading',
    ).toHaveCount(0);
    await expect(
      page.locator('body').getByText(skillsHeading, { exact: true }),
      '/fr/cv/condensed.html: no skills text',
    ).toHaveCount(0);
    for (const group of skillGroups) {
      await expect(
        page.locator('body').getByText(group.title, { exact: true }),
        `/fr/cv/condensed.html: ${group.title}`,
      ).toHaveCount(0);
      for (const item of group.items) {
        await expect(page.locator('body'), `/fr/cv/condensed.html: ${item}`).not.toContainText(item);
      }
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page, /fr/cv/, shows the soft skills the French home page declares as its last skill group, with cvOnly = true, in order, under a heading of their own, after the other skill groups', async ({
  page,
}) => {
  /* The soft skills come from exampleSite/content/_index.fr.md, which declares them as its last
     [[params.background.skills]] group, with cvOnly = true, titled 'Savoir-être', in this order. The
     other skill groups come from the same home page, in the order declared there. */
  const softSkills = ['Patience', 'Minutie', 'Sens de l’écoute', 'Goût de la transmission'];
  const skillGroups = [
    { title: 'Mécanique', items: ['Restauration de mouvements', 'Taillage d’engrenages'] },
    { title: 'Finitions', items: ['Anglage', 'Perlage', 'Dorure à la feuille'] },
  ];
  const softSkillsHeading = 'Savoir-être';
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: softSkillsHeading, exact: true })).toBeVisible();
  /* Together: one part of the CV holds the heading and every soft skill, apart from the skill
     groups' titles and items, the name and the profile. */
  const softSkillsPart = partsHolding(
    main,
    [softSkillsHeading, ...softSkills],
    [...skillGroups.flatMap((group) => [group.title, ...group.items]), FRENCH_PROFILE, 'Jean Exemple'],
  );
  await expect(softSkillsPart.first()).toBeVisible();
  for (const softSkill of softSkills) {
    await expect(softSkillsPart.first(), softSkill).toContainText(softSkill);
  }
  /* In order: the skill groups, then the heading, then the soft skills in the order declared. */
  const lastSkillGroup = skillGroups[skillGroups.length - 1];
  await expect(main).toHaveText(
    inOrder([lastSkillGroup.title, ...lastSkillGroup.items, softSkillsHeading, ...softSkills]),
  );
});

test('the French CV page, /fr/cv/, is a document of its own, made to be printed: no site header, menu, footer, contact section or theme script', async ({
  page,
}) => {
  const response = await page.goto('/fr/cv/');
  expect(response?.status()).toBe(200);
  /* The CV itself is there: the page is not empty. */
  await expect(page.getByRole('main').getByText(FRENCH_PROFILE, { exact: true })).toBeVisible();
  await expect(page.getByRole('banner'), 'site header').toHaveCount(0);
  await expect(page.getByRole('navigation'), 'site menu').toHaveCount(0);
  await expect(page.getByRole('contentinfo'), 'site footer').toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Contact', exact: true }), 'contact section').toHaveCount(0);
  await expect(page.locator('script'), 'theme script').toHaveCount(0);
});

test('the English CV page, /en/cv/, shows the English texts: its own profile, contact lines and education, the English pages it cites and the English home page’s hero title and skills, none of the French ones', async ({
  page,
}) => {
  /* The profile, contact lines and education come from exampleSite/content/cv/_index.en.md; the
     mission 'work/horloge-astronomique' from exampleSite/content/work/horloge-astronomique/index.en.md;
     the forfait block's title, years and intro from the English CV page itself, its clients from
     exampleSite/content/work/<client>.en.md; the hero title and skills from
     exampleSite/content/_index.en.md. */
  const englishProfile =
    'Independent watch and clock repairer, trained in the Jura. For twenty years, I have restored and serviced clocks, regulators and pocket watches, at the workshop as well as in their owners’ homes.';
  const contactLines = ['Exempleville-sur-Doubs (Jura, France)'];
  const mission = {
    title: 'The workshop’s astronomical clock',
    role: 'Lead clockmaker',
    years: '2016 – 2018',
    stack: ['Brass', 'Steel', 'Glass'],
    highlights: [
      'Designed the gear train that corrects the equation of time every day.',
      'Hand-cut the hardened steel cam and the lunar month wheel.',
      'Engraved the glass disc that marks sunrise at the workshop’s latitude.',
      'Trained the museum’s staff in the clock’s weekly winding and adjustment.',
    ],
  };
  const forfait = {
    title: 'Fixed-price restorations for private owners',
    years: '2019 – 2025',
    intro:
      'Family mantel clocks, regulators and pocket watches, restored for their owners at a price agreed in advance, from full dismantling to final adjustment.',
  };
  /* 'work/restauration-pendule' declares [[params.parts]], which the CV shows instead of its line: its
     line is left out here. */
  const clients: { title: string; line?: string; stack: string[] }[] = [
    {
      title: 'Restoration of a mantel clock',
      stack: ['Gilt bronze', 'Brass', 'Silk'],
    },
    {
      title: 'Walnut floor regulator',
      line: 'Carved a solid walnut regulator case and adjusted its compensated pendulum for a family.',
      stack: ['Walnut', 'Invar', 'Brass'],
    },
  ];
  const educationEntries = [
    'Federal certificate in watch repair — Porrentruy School of Watchmaking, 2001',
    'Clock restoration diploma — Lycée Victor-Bérard, Morez, 2003',
  ];
  const skillGroups = [
    { title: 'Mechanics', items: ['Movement restoration', 'Gear cutting'] },
    { title: 'Finishing', items: ['Bevelling', 'Circular graining', 'Gold leaf gilding'] },
  ];
  /* French texts the same places hold in the French pages: none may show on the English CV. */
  const frenchTexts = [
    FRENCH_PROFILE,
    'Horloger indépendant',
    'Exempleville-sur-Doubs (Jura)',
    'Horloge astronomique de l’atelier',
    'Horloger principal',
    'Conçu le train d’engrenages qui corrige chaque jour l’équation du temps.',
    'Restaurations au forfait pour des particuliers',
    'Remis en marche une pendule Empire en bronze doré, de la sonnerie à la suspension du balancier.',
    'Régulateur de parquet en noyer',
    'CFC d’horloger rhabilleur — École d’horlogerie de Porrentruy, 2001',
    'Mécanique',
    'Laiton',
  ];

  const response = await page.goto('/en/cv/');
  expect(response?.status()).toBe(200);
  const main = page.getByRole('main');

  /* The name, followed by the English hero title. */
  await expect(main).toHaveText(/^\s*Jean Exemple\s*Independent clockmaker/);
  await expect(main.getByText(englishProfile, { exact: true })).toBeVisible();
  for (const line of contactLines) {
    await expect(main.getByText(line, { exact: true }), line).toBeVisible();
  }

  /* The mission, together: one part holds its title, role, years, stack and highlights, apart from
     the name and the profile. */
  const missionPart = partsHolding(
    main,
    [mission.title, mission.role, mission.years, ...mission.stack, ...mission.highlights],
    [englishProfile, 'Jean Exemple'],
  );
  await expect(missionPart.first()).toBeVisible();
  for (const text of [mission.title, mission.role, mission.years, ...mission.stack, ...mission.highlights]) {
    await expect(missionPart.first().getByText(text, { exact: true }), text).toBeVisible();
  }

  /* The forfait block, together, apart from the mission, with one line per client. */
  const forfaitPart = partsHolding(
    main,
    [forfait.title, forfait.years, forfait.intro],
    [mission.title, englishProfile, 'Jean Exemple'],
  ).first();
  await expect(forfaitPart).toBeVisible();
  for (const text of Object.values(forfait)) {
    await expect(forfaitPart.getByText(text, { exact: true }), text).toBeVisible();
  }
  for (const client of clients) {
    const otherTitles = clients.filter((other) => other !== client).map((other) => other.title);
    const clientTexts = [client.title, ...(client.line ? [client.line] : []), ...client.stack];
    const clientPart = partsHolding(forfaitPart, clientTexts, [forfait.intro, ...otherTitles]);
    await expect(clientPart.first(), client.title).toBeVisible();
    for (const text of clientTexts) {
      await expect(clientPart.first().getByText(text, { exact: true }), `${client.title}: ${text}`).toBeVisible();
    }
  }

  /* The English CV page's education and the English home page's skills. */
  for (const entry of educationEntries) {
    await expect(main.getByText(entry, { exact: true }), entry).toBeVisible();
  }
  const sequence = skillGroups.flatMap((group) => [group.title, ...group.items]);
  for (const group of skillGroups) {
    await expect(main.getByText(group.title, { exact: true }), group.title).toBeVisible();
    const part = skillGroupPart(main, group);
    await expect(part, group.title).toBeVisible();
    for (const item of group.items) {
      await expect(part, `${group.title}: ${item}`).toContainText(item);
    }
  }
  await expect(main).toHaveText(inOrder(sequence));

  /* None of the French texts. */
  for (const text of frenchTexts) {
    await expect(main.getByText(text, { exact: true }), text).toHaveCount(0);
  }
});

test('the English CV page, /en/cv/, shows the soft skills the English home page declares as its last skill group, with cvOnly = true, in order, under a heading of their own, after the other skill groups, and none of the French CV’s soft skills nor its heading', async ({
  page,
}) => {
  /* The soft skills come from exampleSite/content/_index.en.md, which declares them as its last
     [[params.background.skills]] group, with cvOnly = true, titled 'Soft skills', in this order; the
     French ones from the same group of exampleSite/content/_index.fr.md, titled 'Savoir-être'. The
     other skill groups come from the English home page, in the order declared there. */
  const softSkills = ['Steadiness', 'Painstaking care', 'Attentive listening', 'Eagerness to pass on the craft'];
  const frenchSoftSkills = ['Patience', 'Minutie', 'Sens de l’écoute', 'Goût de la transmission'];
  const skillGroups = [
    { title: 'Mechanics', items: ['Movement restoration', 'Gear cutting'] },
    { title: 'Finishing', items: ['Bevelling', 'Circular graining', 'Gold leaf gilding'] },
  ];
  const englishProfile =
    'Independent watch and clock repairer, trained in the Jura. For twenty years, I have restored and serviced clocks, regulators and pocket watches, at the workshop as well as in their owners’ homes.';
  const softSkillsHeading = 'Soft skills';
  const frenchSoftSkillsHeading = 'Savoir-être';
  const response = await page.goto('/en/cv/');
  expect(response?.status()).toBe(200);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: softSkillsHeading, exact: true })).toBeVisible();
  /* Together: one part of the CV holds the heading and every soft skill, apart from the skill
     groups' titles and items, the name and the profile. */
  const softSkillsPart = partsHolding(
    main,
    [softSkillsHeading, ...softSkills],
    [...skillGroups.flatMap((group) => [group.title, ...group.items]), englishProfile, 'Jean Exemple'],
  );
  await expect(softSkillsPart.first()).toBeVisible();
  for (const softSkill of softSkills) {
    await expect(softSkillsPart.first(), softSkill).toContainText(softSkill);
  }
  /* In order: the skill groups, then the heading, then the soft skills in the order declared. */
  const lastSkillGroup = skillGroups[skillGroups.length - 1];
  await expect(main).toHaveText(
    inOrder([lastSkillGroup.title, ...lastSkillGroup.items, softSkillsHeading, ...softSkills]),
  );
  /* None of the French CV's soft skills, nor its heading. */
  for (const text of [frenchSoftSkillsHeading, ...frenchSoftSkills]) {
    await expect(main.getByText(text, { exact: true }), text).toHaveCount(0);
  }
});

test('the French and English CV pages each have a condensed version, at /fr/cv/condensed.html and /en/cv/condensed.html, with the same name, hero title, profile, contact lines, education and skills as the complete CV of its language, and each mission’s title, role, years and stack', async ({
  page,
  context,
}) => {
  /* tests/fixtures/condensed-cv (see SITE_WITH_A_CONDENSED_CV) gives the CV section the `condensed`
     output format; the CV pages themselves are still the example site's,
     exampleSite/content/cv/_index.{fr,en}.md. Per language: the name comes from params.author in
     exampleSite/hugo.toml; the hero title and skills from exampleSite/content/_index.<lang>.md; the
     profile, contact lines and education from the CV page; the mission 'work/horloge-astronomique' from
     exampleSite/content/work/horloge-astronomique/index.<lang>.md. */
  const versions = [
    {
      address: '/fr/cv/condensed.html',
      heroTitle: 'Horloger indépendant',
      profile: FRENCH_PROFILE,
      contactLines: ['Exempleville-sur-Doubs (Jura)'],
      educationEntries: [
        'CFC d’horloger rhabilleur — École d’horlogerie de Porrentruy, 2001',
        'Brevet de restaurateur de pendules — Lycée Victor-Bérard, Morez, 2003',
      ],
      skillGroups: [
        { title: 'Mécanique', items: ['Restauration de mouvements', 'Taillage d’engrenages'] },
        { title: 'Finitions', items: ['Anglage', 'Perlage', 'Dorure à la feuille'] },
      ],
      mission: {
        title: 'Horloge astronomique de l’atelier',
        role: 'Horloger principal',
        years: '2016 – 2018',
        stack: ['Laiton', 'Acier'],
      },
    },
    {
      address: '/en/cv/condensed.html',
      heroTitle: 'Independent clockmaker',
      profile:
        'Independent watch and clock repairer, trained in the Jura. For twenty years, I have restored and serviced clocks, regulators and pocket watches, at the workshop as well as in their owners’ homes.',
      contactLines: ['Exempleville-sur-Doubs (Jura, France)'],
      educationEntries: [
        'Federal certificate in watch repair — Porrentruy School of Watchmaking, 2001',
        'Clock restoration diploma — Lycée Victor-Bérard, Morez, 2003',
      ],
      skillGroups: [
        { title: 'Mechanics', items: ['Movement restoration', 'Gear cutting'] },
        { title: 'Finishing', items: ['Bevelling', 'Circular graining', 'Gold leaf gilding'] },
      ],
      mission: {
        title: 'The workshop’s astronomical clock',
        role: 'Lead clockmaker',
        years: '2016 – 2018',
        stack: ['Brass', 'Steel'],
      },
    },
  ];
  const site = SITE_WITH_A_CONDENSED_CV;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const version of versions) {
      const response = await page.goto(`${site.origin}${version.address}`);
      expect(response?.status(), version.address).toBe(200);
      const body = page.locator('body');

      /* The same header, profile, contact lines, education and skills as the complete CV. */
      const texts = [
        version.heroTitle,
        version.profile,
        ...version.contactLines,
        ...version.educationEntries,
        ...version.skillGroups.map((group) => group.title),
      ];
      await expect(body.getByText('Jean Exemple').first(), `${version.address}: name`).toBeVisible();
      for (const text of texts) {
        await expect(body.getByText(text, { exact: true }), `${version.address}: ${text}`).toBeVisible();
      }
      for (const group of version.skillGroups) {
        const part = skillGroupPart(body, group);
        await expect(part, `${version.address}: ${group.title}`).toBeVisible();
        for (const item of group.items) {
          await expect(part, `${version.address}: ${group.title}: ${item}`).toContainText(item);
        }
      }

      /* The mission, together: one part holds its title, role, years and stack, apart from the name and
         the profile. */
      const { mission } = version;
      const missionPart = partsHolding(
        body,
        [mission.title, mission.role, mission.years, ...mission.stack],
        [version.profile, 'Jean Exemple'],
      );
      await expect(missionPart.first(), `${version.address}: mission`).toBeVisible();
      for (const text of [mission.title, mission.role, mission.years, ...mission.stack]) {
        await expect(missionPart.first().getByText(text, { exact: true }), `${version.address}: ${text}`).toBeVisible();
      }
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('on the French condensed CV, a mission’s stack line shows its whole stack, in its own order, as the complete French CV does, and a forfait block’s stack list all its clients’ items, from the most used to the least, whatever the French home page’s hero stack lists', async ({
  page,
  context,
}) => {
  /* tests/fixtures/condensed-cv (see SITE_WITH_A_CONDENSED_CV) gives the CV section the `condensed`
     output format; the CV pages are still the example site's, exampleSite/content/cv/_index.fr.md, which
     cites the mission 'work/horloge-astronomique', whose title and params.stack, Laiton, Acier, Verre,
     come from exampleSite/content/work/horloge-astronomique/index.fr.md, then a forfait block whose
     clients are 'work/restauration-pendule' and 'work/regulateur-noyer', whose stacks come from their
     pages, exampleSite/content/work/<client>.fr.md: 'Bronze doré', 'Laiton', 'Soie' and 'Noyer',
     'Invar', 'Laiton'. The hero stack of exampleSite/content/_index.fr.md lists only some of those
     items, Laiton, Acier, Rubis and Émail: neither Verre, nor 'Bronze doré', 'Soie', 'Noyer' or
     'Invar'. The hero stack filters nothing out: the
     mission's stack line is whole, as on the complete CV, and the block's stack list holds every
     client's item, 'Laiton', used by both clients, first, then the others in the order they first
     appear. */
  const mission = { title: 'Horloge astronomique de l’atelier', stack: ['Laiton', 'Acier', 'Verre'] };
  const forfait = {
    title: 'Restaurations au forfait pour des particuliers',
    years: '2019 – 2025',
    intro:
      'Pendules de cheminée, régulateurs et montres de poche de famille, restaurés pour leurs propriétaires à un prix fixé d’avance, du démontage complet au réglage final.',
    stack: ['Laiton', 'Bronze doré', 'Soie', 'Noyer', 'Invar'],
  };
  const clientTitles = ['Restauration d’une pendule de cheminée', 'Régulateur de parquet en noyer'];
  const site = SITE_WITH_A_CONDENSED_CV;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const address of ['/fr/cv/', '/fr/cv/condensed.html']) {
      const response = await page.goto(`${site.origin}${address}`);
      expect(response?.status(), address).toBe(200);
      const main = page.getByRole('main');
      /* The mission: one part of the CV holds its title and the first item of its stack, apart from the
         forfait block, the name and the profile. Its stack line: the list within that mission that holds
         the stack's first item, and exactly the whole stack, in its own order. */
      const missionPart = partsHolding(
        main,
        [mission.title, mission.stack[0]],
        [forfait.title, FRENCH_PROFILE, 'Jean Exemple'],
      ).first();
      await expect(missionPart, `${address}: mission`).toBeVisible();
      const stackLine = missionPart
        .getByRole('list')
        .filter({ has: page.getByText(mission.stack[0], { exact: true }) });
      await expect(stackLine, `${address}: mission`).toHaveCount(1);
      await expect(stackLine.getByRole('listitem'), `${address}: mission`).toHaveText(mission.stack);
    }
    /* On the condensed CV, the forfait block: one part holds its title, years, intro and its clients'
       titles, apart from the mission, the name and the profile; its stack list, apart from the list of
       its clients, holds every client's stack item, from the most used by the clients to the least. */
    const main = page.getByRole('main');
    const forfaitPart = partsHolding(
      main,
      [forfait.title, forfait.years, forfait.intro, ...clientTitles],
      [mission.title, FRENCH_PROFILE, 'Jean Exemple'],
    ).first();
    await expect(forfaitPart, 'forfait block').toBeVisible();
    const stackList = listsApartFrom(forfaitPart, clientTitles);
    await expect(stackList, 'forfait block').toHaveCount(1);
    await expect(stackList.getByRole('listitem'), 'forfait block').toHaveText(forfait.stack);
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the English CV page shows a heading “Education” right before the education entries the English CV page declares, and the French and English condensed CVs show the heading of their language right before their education entries', async ({
  page,
  context,
}) => {
  /* The entries come from the front matter of exampleSite/content/cv/_index.<lang>.md, [params] block,
     education key, in the order declared there. tests/fixtures/condensed-cv (see
     SITE_WITH_A_CONDENSED_CV) gives the CV section the `condensed` output format; the complete English
     CV is built there too, from exampleSite/content/cv/_index.en.md. */
  const frenchEducationEntries = [
    'CFC d’horloger rhabilleur — École d’horlogerie de Porrentruy, 2001',
    'Brevet de restaurateur de pendules — Lycée Victor-Bérard, Morez, 2003',
  ];
  const englishEducationEntries = [
    'Federal certificate in watch repair — Porrentruy School of Watchmaking, 2001',
    'Clock restoration diploma — Lycée Victor-Bérard, Morez, 2003',
  ];
  const versions = [
    { address: '/en/cv/', heading: 'Education', educationEntries: englishEducationEntries },
    { address: '/fr/cv/condensed.html', heading: 'Formation', educationEntries: frenchEducationEntries },
    { address: '/en/cv/condensed.html', heading: 'Education', educationEntries: englishEducationEntries },
  ];
  const site = SITE_WITH_A_CONDENSED_CV;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const version of versions) {
      const response = await page.goto(`${site.origin}${version.address}`);
      expect(response?.status(), version.address).toBe(200);
      const main = page.getByRole('main');
      /* A real heading, which shows in the CV's outline. */
      await expect(
        main.getByRole('heading', { name: version.heading, exact: true }),
        `${version.address}: heading`,
      ).toBeVisible();
      /* Right before: the heading introduces the entries, with nothing in between. */
      await expect(main, `${version.address}: heading right before the entries`).toHaveText(
        new RegExp([version.heading, ...version.educationEntries].map(literally).join('\\s*')),
      );
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French and English CVs, complete and condensed, show the education entries their own CV page declares, all of them and only them, in the order declared, as a list right after a level-2 heading “Formation” or “Education”, not the home page’s', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-with-its-own-education (see SITE_WITH_CV_PAGES_DECLARING_THEIR_OWN_EDUCATION) gives
     the CV section the `condensed` output format and replaces the French and English CV pages with ones
     whose params.education declares three entries of their own, in an order no sorting gives. The home
     pages are the example site's, exampleSite/content/_index.{fr,en}.md: whatever education their
     background may declare is not the CV's. */
  const french = {
    heading: 'Formation',
    entries: [
      'Diplôme de restaurateur d’automates — Conservatoire Exemple des Automates, Sainte-Croix, 2006',
      'CAP d’horlogerie — Lycée fictif de Morteau, 1999',
      'Certificat d’émailleur sur cadrans — Atelier-école Exemple de Genève, 2012',
    ],
    homePageEntries: [
      'CFC d’horloger rhabilleur — École d’horlogerie de Porrentruy, 2001',
      'Brevet de restaurateur de pendules — Lycée Victor-Bérard, Morez, 2003',
    ],
  };
  const english = {
    heading: 'Education',
    entries: [
      'Automaton restoration diploma — Example Automaton Conservatory, Sainte-Croix, 2006',
      'Watchmaking vocational certificate — Fictional Morteau Vocational School, 1999',
      'Dial enamelling certificate — Example Workshop School of Geneva, 2012',
    ],
    homePageEntries: [
      'Federal certificate in watch repair — Porrentruy School of Watchmaking, 2001',
      'Clock restoration diploma — Lycée Victor-Bérard, Morez, 2003',
    ],
  };
  const versions = [
    { address: '/fr/cv/', ...french },
    { address: '/fr/cv/condensed.html', ...french },
    { address: '/en/cv/', ...english },
    { address: '/en/cv/condensed.html', ...english },
  ];
  const site = SITE_WITH_CV_PAGES_DECLARING_THEIR_OWN_EDUCATION;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const version of versions) {
      const response = await page.goto(`${site.origin}${version.address}`);
      expect(response?.status(), version.address).toBe(200);
      const main = page.getByRole('main');
      /* A real level-2 heading, which shows in the CV's outline. */
      await expect(
        main.getByRole('heading', { level: 2, name: version.heading, exact: true }),
        `${version.address}: heading`,
      ).toBeVisible();
      /* Complete: one list holds the CV page's entries, one item each, in the order declared, and nothing
         else. */
      const educationList = listsHolding(main, version.entries);
      await expect(educationList, `${version.address}: education list`).toHaveCount(1);
      await expect(educationList.getByRole('listitem'), `${version.address}: education entries`).toHaveText(
        version.entries,
      );
      /* Right after the heading: the heading introduces the entries, with nothing in between. */
      await expect(main, `${version.address}: heading right before the entries`).toHaveText(
        new RegExp([version.heading, ...version.entries].map(literally).join('\\s*')),
      );
      /* Not the home page's education, shown or hidden. */
      for (const entry of version.homePageEntries) {
        await expect(main.getByText(entry, { exact: true }), `${version.address}: no ${entry}`).toHaveCount(0);
      }
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French and English CV pages, complete and condensed, give their skill groups and soft skills a level-2 heading of their own, “Compétences” or “Skills”, which assistive technologies read but which is not shown, after the education heading; no such heading on a CV that shows neither skill groups nor soft skills', async ({
  page,
  context,
}) => {
  /* tests/fixtures/condensed-cv (see SITE_WITH_A_CONDENSED_CV) gives the CV section the `condensed`
     output format; the CV pages themselves are the example site's. The skill group titles come from
     exampleSite/content/_index.<lang>.md, [[params.background.skills]], in the order declared there;
     the soft skills from the last of those groups, with cvOnly = true, under their own heading. */
  const french = {
    educationHeading: 'Formation',
    skillsHeading: 'Compétences',
    skillGroupTitles: ['Mécanique', 'Finitions'],
    softSkillsHeading: 'Savoir-être',
  };
  const english = {
    educationHeading: 'Education',
    skillsHeading: 'Skills',
    skillGroupTitles: ['Mechanics', 'Finishing'],
    softSkillsHeading: 'Soft skills',
  };
  const versions = [
    { address: '/fr/cv/', ...french },
    { address: '/fr/cv/condensed.html', ...french },
    { address: '/en/cv/', ...english },
    { address: '/en/cv/condensed.html', ...english },
  ];

  const site = SITE_WITH_A_CONDENSED_CV;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const version of versions) {
      const response = await page.goto(`${site.origin}${version.address}`);
      expect(response?.status(), version.address).toBe(200);
      const main = page.getByRole('main');
      /* Read by assistive technologies: a level-2 heading with that name, in the accessibility tree. */
      const skillsHeading = main.getByRole('heading', { level: 2, name: version.skillsHeading, exact: true });
      await expect(skillsHeading, `${version.address}: skills heading`).toHaveCount(1);
      /* Not shown: its box takes no visible room. */
      const box = await skillsHeading.boundingBox();
      expect(box === null || (box.width <= 1 && box.height <= 1), `${version.address}: skills heading not shown`).toBe(
        true,
      );
      /* Of their own: from the education heading on, the outline gives the education, then the skills
         heading, then, under it, the skill groups' titles and the soft skills heading, before whatever
         comes next. */
      const headings = await headingOutline(main);
      const educationIndex = headings.findIndex(
        (heading) => heading.level === 2 && heading.name === version.educationHeading,
      );
      expect(educationIndex, `${version.address}: education heading`).toBeGreaterThanOrEqual(0);
      const expectedOutline = [
        { level: 2, name: version.educationHeading },
        { level: 2, name: version.skillsHeading },
        ...version.skillGroupTitles.map((title) => ({ level: 3, name: title })),
        { level: 3, name: version.softSkillsHeading },
      ];
      expect(
        headings.slice(educationIndex, educationIndex + expectedOutline.length),
        `${version.address}: outline`,
      ).toEqual(expectedOutline);
    }
  } finally {
    removeDirectory(siteDirectory);
  }

  /* tests/fixtures/cv-without-skills (see SITE_WITH_A_CV_WITHOUT_SKILLS) gives the French CV, complete
     and condensed, education entries, declared by its CV page, but neither skill groups nor soft
     skills. */
  const siteWithoutSkills = SITE_WITH_A_CV_WITHOUT_SKILLS;
  const directoryWithoutSkills = buildSite(siteWithoutSkills);
  try {
    await serveSite(context, siteWithoutSkills, directoryWithoutSkills);
    for (const address of ['/fr/cv/', '/fr/cv/condensed.html']) {
      const response = await page.goto(`${siteWithoutSkills.origin}${address}`);
      expect(response?.status(), address).toBe(200);
      const main = page.getByRole('main');
      /* The CV page's education does reach the CV: its heading is there. */
      await expect(
        main.getByRole('heading', { level: 2, name: french.educationHeading, exact: true }),
        `${address}: education heading`,
      ).toHaveCount(1);
      /* No skills heading with nothing under it, read or shown. */
      await expect(
        main.getByRole('heading', { name: french.skillsHeading, exact: true }),
        `${address}: no skills heading`,
      ).toHaveCount(0);
      await expect(main.getByText(french.skillsHeading, { exact: true }), `${address}: no skills text`).toHaveCount(0);
    }
  } finally {
    removeDirectory(directoryWithoutSkills);
  }
});

test('a French CV page that declares languages shows them, in the order declared, as a list under a level-2 heading “Langues”, after the education entries and before the hidden skills heading “Compétences”', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-with-languages (see SITE_WITH_A_CV_DECLARING_LANGUAGES) replaces the French CV page
     with the example site's plus a params.languages list, in an order no sorting gives. The education
     entries come from that CV page, [params] block, education key, the same as the example site's,
     under the heading “Formation”; the skill groups from the example site's French home page,
     exampleSite/content/_index.fr.md, [[params.background.skills]], under the hidden heading
     “Compétences”. */
  const languages = ['Français — langue maternelle', 'Allemand — notions', 'Anglais — courant'];
  const languagesHeading = 'Langues';
  const educationHeading = 'Formation';
  const educationEntries = [
    'CFC d’horloger rhabilleur — École d’horlogerie de Porrentruy, 2001',
    'Brevet de restaurateur de pendules — Lycée Victor-Bérard, Morez, 2003',
  ];
  const skillsHeading = 'Compétences';
  const site = SITE_WITH_A_CV_DECLARING_LANGUAGES;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    /* A real level-2 heading, which shows in the CV's outline. */
    await expect(main.getByRole('heading', { level: 2, name: languagesHeading, exact: true })).toBeVisible();
    /* As a list: one list holds the languages, one item each, in the order declared, and nothing else. */
    const languagesList = listsHolding(main, languages);
    await expect(languagesList).toHaveCount(1);
    await expect(languagesList.getByRole('listitem')).toHaveText(languages);
    /* Under the heading: the heading introduces the languages, with nothing in between. */
    await expect(main).toHaveText(new RegExp([languagesHeading, ...languages].map(literally).join('\\s*')));
    /* After the education entries and before the skills: in the text, the education heading and entries,
       then the languages heading and languages, then the hidden skills heading. */
    await expect(main).toHaveText(
      inOrder([educationHeading, ...educationEntries, languagesHeading, ...languages, skillsHeading]),
    );
    /* In the outline: the education heading, then the languages heading, then the skills heading, all three
       of level 2, one after the other. */
    const levelTwoHeadings = await levelTwoHeadingNames(main);
    const educationIndex = levelTwoHeadings.indexOf(educationHeading);
    expect(educationIndex, 'education heading').toBeGreaterThanOrEqual(0);
    expect(levelTwoHeadings.slice(educationIndex, educationIndex + 3), 'level-2 headings').toEqual([
      educationHeading,
      languagesHeading,
      skillsHeading,
    ]);
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the English CV, complete and condensed, and the French condensed CV show the languages their own CV page declares, in the order declared, as a list under a level-2 heading in their language, after the education entries and before the hidden skills heading, and not the other language’s', async ({
  page,
  context,
}) => {
  /* tests/fixtures/condensed-cv-with-languages (see SITE_WITH_CONDENSED_CVS_DECLARING_LANGUAGES) gives the
     CV section the `condensed` output format and replaces the French and English CV pages with the example
     site's plus a params.languages list of their own, different in each language, in an order no sorting
     gives. The education entries come from those CV pages, [params] block, education key, the same as the
     example site's; the skill groups from the example site's home pages, exampleSite/content/_index.{fr,en}.md,
     [[params.background.skills]], under the hidden skills heading. */
  const french = {
    languages: ['Français — langue maternelle', 'Allemand — notions', 'Anglais — courant'],
    languagesHeading: 'Langues',
    educationHeading: 'Formation',
    educationEntries: [
      'CFC d’horloger rhabilleur — École d’horlogerie de Porrentruy, 2001',
      'Brevet de restaurateur de pendules — Lycée Victor-Bérard, Morez, 2003',
    ],
    skillsHeading: 'Compétences',
  };
  const english = {
    languages: ['French — native', 'Italian — fluent', 'German — basic'],
    languagesHeading: 'Languages',
    educationHeading: 'Education',
    educationEntries: [
      'Federal certificate in watch repair — Porrentruy School of Watchmaking, 2001',
      'Clock restoration diploma — Lycée Victor-Bérard, Morez, 2003',
    ],
    skillsHeading: 'Skills',
  };
  const versions = [
    { address: '/fr/cv/condensed.html', ...french, otherLanguageEntries: english.languages },
    { address: '/en/cv/', ...english, otherLanguageEntries: french.languages },
    { address: '/en/cv/condensed.html', ...english, otherLanguageEntries: french.languages },
  ];
  const site = SITE_WITH_CONDENSED_CVS_DECLARING_LANGUAGES;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const version of versions) {
      const response = await page.goto(`${site.origin}${version.address}`);
      expect(response?.status(), version.address).toBe(200);
      const main = page.getByRole('main');
      /* A real level-2 heading, which shows in the CV's outline. */
      await expect(
        main.getByRole('heading', { level: 2, name: version.languagesHeading, exact: true }),
        version.address,
      ).toBeVisible();
      /* As a list: one list holds the languages, one item each, in the order declared, and nothing else. */
      const languagesList = listsHolding(main, version.languages);
      await expect(languagesList, version.address).toHaveCount(1);
      await expect(languagesList.getByRole('listitem'), version.address).toHaveText(version.languages);
      /* Under the heading: the heading introduces the languages, with nothing in between. */
      await expect(main, version.address).toHaveText(
        new RegExp([version.languagesHeading, ...version.languages].map(literally).join('\\s*')),
      );
      /* After the education entries and before the skills: in the text, the education heading and entries,
         then the languages heading and languages, then the hidden skills heading. */
      await expect(main, version.address).toHaveText(
        inOrder([
          version.educationHeading,
          ...version.educationEntries,
          version.languagesHeading,
          ...version.languages,
          version.skillsHeading,
        ]),
      );
      /* In the outline: the education heading, then the languages heading, then the skills heading, all three
         of level 2, one after the other. */
      const levelTwoHeadings = await levelTwoHeadingNames(main);
      const educationIndex = levelTwoHeadings.indexOf(version.educationHeading);
      expect(educationIndex, `${version.address}: education heading`).toBeGreaterThanOrEqual(0);
      expect(
        levelTwoHeadings.slice(educationIndex, educationIndex + 3),
        `${version.address}: level-2 headings`,
      ).toEqual([version.educationHeading, version.languagesHeading, version.skillsHeading]);
      /* Not the other language's entries, shown or hidden. */
      for (const entry of version.otherLanguageEntries) {
        await expect(main.getByText(entry, { exact: true }), `${version.address}: no ${entry}`).toHaveCount(0);
      }
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('on the French and English CVs, complete and condensed, the education, the languages and the skill groups come right after the profile, before the experiences, the soft skills still last of the skill groups', async ({
  page,
  context,
}) => {
  /* tests/fixtures/condensed-cv-with-languages (see SITE_WITH_CONDENSED_CVS_DECLARING_LANGUAGES) gives the
     CV section the `condensed` output format and replaces the French and English CV pages with the example
     site's plus a params.languages list. Each CV shows, after its header and its profile, its education,
     its languages, the skill groups of the example site's home page, exampleSite/content/_index.{fr,en}.md,
     [[params.background.skills]], under the hidden skills heading, the last of them its soft skills, with
     cvOnly = true, and its experiences, the mission 'work/horloge-astronomique' first, whose title comes
     from exampleSite/content/work/horloge-astronomique/index.<lang>.md. */
  const french = {
    profile: FRENCH_PROFILE,
    educationHeading: 'Formation',
    languagesHeading: 'Langues',
    skillsHeading: 'Compétences',
    skillGroupTitles: ['Mécanique', 'Finitions', 'Savoir-être'],
    firstExperienceTitle: 'Horloge astronomique de l’atelier',
  };
  const english = {
    profile:
      'Independent watch and clock repairer, trained in the Jura. For twenty years, I have restored and serviced clocks, regulators and pocket watches, at the workshop as well as in their owners’ homes.',
    educationHeading: 'Education',
    languagesHeading: 'Languages',
    skillsHeading: 'Skills',
    skillGroupTitles: ['Mechanics', 'Finishing', 'Soft skills'],
    firstExperienceTitle: 'The workshop’s astronomical clock',
  };
  const versions = [
    { address: '/fr/cv/', ...french },
    { address: '/fr/cv/condensed.html', ...french },
    { address: '/en/cv/', ...english },
    { address: '/en/cv/condensed.html', ...english },
  ];
  const site = SITE_WITH_CONDENSED_CVS_DECLARING_LANGUAGES;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const version of versions) {
      const response = await page.goto(`${site.origin}${version.address}`);
      expect(response?.status(), version.address).toBe(200);
      const main = page.getByRole('main');
      /* In the outline: the author's name, then the education, the languages, the skills heading and,
         under it, the skill groups, the soft skills last of them, and only then the first experience. */
      const headings = await headingOutline(main);
      const expectedOutline = [
        { level: 1, name: 'Jean Exemple' },
        { level: 2, name: version.educationHeading },
        { level: 2, name: version.languagesHeading },
        { level: 2, name: version.skillsHeading },
        ...version.skillGroupTitles.map((title) => ({ level: 3, name: title })),
        { level: 2, name: version.firstExperienceTitle },
      ];
      expect(headings.slice(0, expectedOutline.length), `${version.address}: outline`).toEqual(expectedOutline);
      /* Right after the profile: the education heading follows it, with nothing in between. */
      await expect(main, `${version.address}: education right after the profile`).toHaveText(
        new RegExp(`${literally(version.profile)}\\s*${literally(version.educationHeading)}`),
      );
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('a CV page that declares no languages, the key left out or an empty list, shows no languages heading and no empty list in its place, on the complete and the condensed CV', async ({
  page,
  context,
}) => {
  /* tests/fixtures/cv-with-empty-languages (see SITE_WITH_CVS_DECLARING_NO_LANGUAGES) gives the CV section the
     `condensed` output format and replaces the French CV page with the example site's plus `languages = []`;
     the English CV page is the example site's, exampleSite/content/cv/_index.en.md, which leaves the key out.
     The education entries come from the CV pages, [params] block, education key: the French one's, the
     same as the example site's, and exampleSite/content/cv/_index.en.md. */
  const french = { languagesHeading: 'Langues', educationHeading: 'Formation' };
  const english = { languagesHeading: 'Languages', educationHeading: 'Education' };
  const versions = [
    { address: '/fr/cv/', ...french },
    { address: '/fr/cv/condensed.html', ...french },
    { address: '/en/cv/', ...english },
    { address: '/en/cv/condensed.html', ...english },
  ];
  const site = SITE_WITH_CVS_DECLARING_NO_LANGUAGES;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const version of versions) {
      const response = await page.goto(`${site.origin}${version.address}`);
      expect(response?.status(), version.address).toBe(200);
      const main = page.getByRole('main');
      /* The CV page's education does reach the CV: its heading is there. */
      await expect(
        main.getByRole('heading', { level: 2, name: version.educationHeading, exact: true }),
        `${version.address}: education heading`,
      ).toHaveCount(1);
      /* No languages heading with nothing under it, read or shown. */
      await expect(
        main.getByRole('heading', { name: version.languagesHeading, exact: true }),
        `${version.address}: no languages heading`,
      ).toHaveCount(0);
      await expect(
        main.getByText(version.languagesHeading, { exact: true }),
        `${version.address}: no languages text`,
      ).toHaveCount(0);
      /* No empty list in its place: every list on the CV holds at least one item. */
      await expect(
        main.getByRole('list').filter({ hasNot: page.getByRole('listitem') }),
        `${version.address}: no empty list`,
      ).toHaveCount(0);
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('built on the anniversary of the author’s career start, the French and English condensed CVs show the same years of experience, age, phone and e-mail links and soft skills as the complete CV of their language', async ({
  page,
  context,
}) => {
  /* SITE_WITH_A_CONDENSED_CV_BUILT_ON_THE_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START is SITE_WITH_A_CONDENSED_CV
     built on 2027-09-01: 23 years after the author's career start (params.careerStartDate =
     2004-09-01 in exampleSite/hugo.toml), when the author, born on 1980-03-15 (params.birthDate), is
     47. The phone number and e-mail address come from params.phone and params.email there; the hero
     title and skill groups from exampleSite/content/_index.<lang>.md, the soft skills as the last of
     those groups, with cvOnly = true; the free contact lines from params.contact in
     exampleSite/content/cv/_index.<lang>.md. */
  const phone = '+33 1 99 00 12 34';
  const email = 'jean@example.org';
  const versions = [
    {
      address: '/fr/cv/condensed.html',
      heroTitle: 'Horloger indépendant',
      experience: '23 ans d’expérience',
      age: '47 ans',
      contactLines: ['Exempleville-sur-Doubs (Jura)'],
      lastSkillGroup: { title: 'Finitions', items: ['Anglage', 'Perlage', 'Dorure à la feuille'] },
      softSkillsTitle: 'Savoir-être',
      softSkills: ['Patience', 'Minutie', 'Sens de l’écoute', 'Goût de la transmission'],
    },
    {
      address: '/en/cv/condensed.html',
      heroTitle: 'Independent clockmaker',
      experience: '23 years of experience',
      age: '47 years old',
      contactLines: ['Exempleville-sur-Doubs (Jura, France)'],
      lastSkillGroup: { title: 'Finishing', items: ['Bevelling', 'Circular graining', 'Gold leaf gilding'] },
      softSkillsTitle: 'Soft skills',
      softSkills: ['Steadiness', 'Painstaking care', 'Attentive listening', 'Eagerness to pass on the craft'],
    },
  ];
  const site = SITE_WITH_A_CONDENSED_CV_BUILT_ON_THE_ANNIVERSARY_OF_THE_AUTHORS_CAREER_START;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const version of versions) {
      const response = await page.goto(`${site.origin}${version.address}`);
      expect(response?.status(), version.address).toBe(200);
      const body = page.locator('body');

      const contactList = contactListHolding(body, version.contactLines);
      await expect(contactList, version.address).toHaveCount(1);

      /* The years of experience right after the hero title, then the contact list: the age first,
         the free contact lines, the phone number, then the e-mail address. */
      await expect(body, `${version.address}: years of experience`).toHaveText(
        new RegExp(`${literally(version.heroTitle)}\\s*${literally(version.experience)}`),
      );
      await expect(contactList, version.address).not.toContainText(version.experience);
      await expect(contactList.getByRole('listitem').first(), `${version.address}: age`).toHaveText(version.age);
      await expect(contactList, version.address).toHaveText(
        inOrder([version.age, ...version.contactLines, phone, email]),
      );

      /* A link that calls the number and one that writes to the address, each with its value as text. */
      const phoneLink = contactList.getByRole('link', { name: phone, exact: true });
      await expect(phoneLink, `${version.address}: phone`).toBeVisible();
      await expect(phoneLink, `${version.address}: phone`).toHaveAttribute('href', 'tel:+33199001234');
      const emailLink = contactList.getByRole('link', { name: email, exact: true });
      await expect(emailLink, `${version.address}: e-mail`).toBeVisible();
      await expect(emailLink, `${version.address}: e-mail`).toHaveAttribute('href', `mailto:${email}`);

      /* The soft skills, in the order declared, after the skill groups. */
      const softSkillsPart = skillGroupPart(body, { title: version.softSkillsTitle, items: version.softSkills });
      await expect(softSkillsPart, `${version.address}: soft skills`).toBeVisible();
      for (const softSkill of version.softSkills) {
        await expect(softSkillsPart, `${version.address}: ${softSkill}`).toContainText(softSkill);
      }
      await expect(body, `${version.address}: soft skills`).toHaveText(
        inOrder([version.lastSkillGroup.title, ...version.lastSkillGroup.items, ...version.softSkills]),
      );
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the English CV page and the French and English condensed CVs show the site’s website in their contact list, without its scheme, as a link that opens it, right after the e-mail address, as the French CV page does', async ({
  page,
  context,
}) => {
  /* The website comes from params.website in exampleSite/hugo.toml, a fictional address; the e-mail
     address from params.email there; the free contact lines from params.contact in
     exampleSite/content/cv/_index.<lang>.md, which do not hold the website. SITE_WITH_A_CONDENSED_CV
     gives each CV page a condensed version too. */
  const website = 'https://atelier.jean-exemple.example';
  const shownWebsite = 'atelier.jean-exemple.example';
  const email = 'jean@example.org';
  const versions = [
    { address: '/en/cv/', contactLines: ['Exempleville-sur-Doubs (Jura, France)'] },
    { address: '/fr/cv/condensed.html', contactLines: ['Exempleville-sur-Doubs (Jura)'] },
    { address: '/en/cv/condensed.html', contactLines: ['Exempleville-sur-Doubs (Jura, France)'] },
  ];
  const site = SITE_WITH_A_CONDENSED_CV;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const version of versions) {
      const response = await page.goto(`${site.origin}${version.address}`);
      expect(response?.status(), version.address).toBe(200);
      const contactList = contactListHolding(page.locator('body'), version.contactLines);
      await expect(contactList, version.address).toHaveCount(1);
      /* A link that opens the website, the address without its scheme as its text, shown once. */
      const websiteLink = contactList.getByRole('link', { name: shownWebsite, exact: true });
      await expect(websiteLink, version.address).toBeVisible();
      await expect(websiteLink, version.address).toHaveAttribute('href', website);
      await expect(contactList.getByText(shownWebsite, { exact: true }), version.address).toHaveCount(1);
      /* Right after the e-mail address. */
      await expect(contactList, version.address).toHaveText(
        new RegExp(`${literally(email)}\\s*${literally(shownWebsite)}`),
      );
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French and English CV pages and their condensed versions are titled with the site’s author before the CV page’s title, the same on the complete and the condensed CV', async ({
  page,
  context,
}) => {
  /* The author comes from params.author in exampleSite/hugo.toml, the CV page's title from the title
     of exampleSite/content/cv/_index.<lang>.md, 'CV' in both languages. SITE_WITH_A_CONDENSED_CV gives
     each CV page a condensed version, which carries the same title, with nothing telling it apart. */
  const author = 'Jean Exemple';
  const cvTitle = 'CV';
  const site = SITE_WITH_A_CONDENSED_CV;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const address of ['/fr/cv/', '/fr/cv/condensed.html', '/en/cv/', '/en/cv/condensed.html']) {
      const response = await page.goto(`${site.origin}${address}`);
      expect(response?.status(), address).toBe(200);
      /* "<site author> — <CV page title>": an em dash between spaces. */
      await expect(page, address).toHaveTitle(`${author} — ${cvTitle}`);
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the French CV page of another site, whose author and CV page title differ, is titled with that site’s author before that CV page’s title, not the example site’s', async ({
  page,
  context,
}) => {
  /* tests/fixtures/other-cv-title (see SITE_WITH_ANOTHER_AUTHOR_AND_CV_TITLE) sets params.author to
     "Lucie Imaginaire" and replaces the French CV page with one titled "Parcours professionnel",
     where the example site has "Jean Exemple" and "CV". */
  const site = SITE_WITH_ANOTHER_AUTHOR_AND_CV_TITLE;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status()).toBe(200);
    /* "<site author> — <CV page title>": an em dash between spaces. */
    await expect(page).toHaveTitle('Lucie Imaginaire — Parcours professionnel');
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the condensed CV of a CV page that declares no condensed highlights shows none of the highlights of the mission it cites, though it shows that mission', async ({
  page,
  context,
}) => {
  /* tests/fixtures/condensed-cv (see SITE_WITH_A_CONDENSED_CV) gives the CV section the `condensed`
     output format; the CV pages themselves are still the example site's,
     exampleSite/content/cv/_index.{fr,en}.md, which declare no [params.condensed]. The mission they cite,
     'work/horloge-astronomique', declares four params.cv.highlights in each language, in
     exampleSite/content/work/horloge-astronomique/index.<lang>.md, which the complete CV shows. */
  const versions = [
    {
      address: '/fr/cv/condensed.html',
      missionTitle: 'Horloge astronomique de l’atelier',
      highlights: [
        'Conçu le train d’engrenages qui corrige chaque jour l’équation du temps.',
        'Taillé à la main la came en acier trempé et le rouage de lunaison.',
        'Gravé le disque de verre qui marque le lever du soleil à la latitude de l’atelier.',
        'Formé l’équipe du musée au remontage et au réglage hebdomadaires de l’horloge.',
      ],
    },
    {
      address: '/en/cv/condensed.html',
      missionTitle: 'The workshop’s astronomical clock',
      highlights: [
        'Designed the gear train that corrects the equation of time every day.',
        'Hand-cut the hardened steel cam and the lunar month wheel.',
        'Engraved the glass disc that marks sunrise at the workshop’s latitude.',
        'Trained the museum’s staff in the clock’s weekly winding and adjustment.',
      ],
    },
  ];
  const site = SITE_WITH_A_CONDENSED_CV;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const version of versions) {
      const response = await page.goto(`${site.origin}${version.address}`);
      expect(response?.status(), version.address).toBe(200);
      const body = page.locator('body');
      /* The mission is there... */
      await expect(
        body.getByText(version.missionTitle, { exact: true }),
        `${version.address}: ${version.missionTitle}`,
      ).toBeVisible();
      /* ...but none of its highlights, visible or not. */
      for (const highlight of version.highlights) {
        await expect(body.getByText(highlight), `${version.address}: ${highlight}`).toHaveCount(0);
      }
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the condensed CV of a CV page that declares a number of condensed highlights shows only that many first highlights of the mission it cites, in order, within that mission', async ({
  page,
  context,
}) => {
  /* tests/fixtures/condensed-cv-with-two-highlights/content/cv/_index.md (see
     SITE_WITH_A_CONDENSED_CV_OF_TWO_HIGHLIGHTS) is a French CV page that asks for the `condensed` output
     format, declares [params.condensed] highlights = 2 and cites 'work/horloge-astronomique', whose
     title and four params.cv.highlights come from exampleSite/content/work/horloge-astronomique/index.fr.md,
     in the order declared there. */
  const missionTitle = 'Horloge astronomique de l’atelier';
  const shownHighlights = [
    'Conçu le train d’engrenages qui corrige chaque jour l’équation du temps.',
    'Taillé à la main la came en acier trempé et le rouage de lunaison.',
  ];
  const leftOutHighlights = [
    'Gravé le disque de verre qui marque le lever du soleil à la latitude de l’atelier.',
    'Formé l’équipe du musée au remontage et au réglage hebdomadaires de l’horloge.',
  ];
  const site = SITE_WITH_A_CONDENSED_CV_OF_TWO_HIGHLIGHTS;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/condensed.html`);
    expect(response?.status()).toBe(200);
    const body = page.locator('body');
    /* Within that mission: one part holds the mission's title and its first two highlights, apart from
       the name and the profile. */
    const missionPart = partsHolding(body, [missionTitle, ...shownHighlights], [FRENCH_PROFILE, 'Jean Exemple']);
    await expect(missionPart.first()).toBeVisible();
    for (const highlight of shownHighlights) {
      await expect(missionPart.first().getByText(highlight, { exact: true }), highlight).toBeVisible();
    }
    /* In order: the second comes after the first. */
    await expect(missionPart.first()).toHaveText(inOrder(shownHighlights));
    /* Only those two: none of the last two highlights, visible or not. */
    for (const highlight of leftOutHighlights) {
      await expect(body.getByText(highlight), highlight).toHaveCount(0);
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the condensed CV shows as many first highlights of the mission as its CV page declares, and all of them when it declares more than the mission has', async ({
  page,
  context,
}) => {
  /* The French CV pages of tests/fixtures/condensed-cv-with-three-highlights/content and
     tests/fixtures/condensed-cv-with-ten-highlights/content (see SITE_WITH_A_CONDENSED_CV_OF_THREE_HIGHLIGHTS
     and SITE_WITH_A_CONDENSED_CV_OF_TEN_HIGHLIGHTS) ask for the `condensed` output format, declare
     [params.condensed] highlights = 3 and = 10, and cite 'work/horloge-astronomique', whose four
     params.cv.highlights come from exampleSite/content/work/horloge-astronomique/index.fr.md, in the
     order declared there. */
  const missionTitle = 'Horloge astronomique de l’atelier';
  const highlights = [
    'Conçu le train d’engrenages qui corrige chaque jour l’équation du temps.',
    'Taillé à la main la came en acier trempé et le rouage de lunaison.',
    'Gravé le disque de verre qui marque le lever du soleil à la latitude de l’atelier.',
    'Formé l’équipe du musée au remontage et au réglage hebdomadaires de l’horloge.',
  ];
  const cases = [
    { site: SITE_WITH_A_CONDENSED_CV_OF_THREE_HIGHLIGHTS, shownCount: 3 },
    { site: SITE_WITH_A_CONDENSED_CV_OF_TEN_HIGHLIGHTS, shownCount: 4 },
  ];
  for (const { site, shownCount } of cases) {
    const shownHighlights = highlights.slice(0, shownCount);
    const leftOutHighlights = highlights.slice(shownCount);
    const siteDirectory = buildSite(site);
    try {
      await serveSite(context, site, siteDirectory);
      const response = await page.goto(`${site.origin}/fr/cv/condensed.html`);
      expect(response?.status(), site.fixture).toBe(200);
      const body = page.locator('body');
      /* Within that mission: one part holds the mission's title and its shown highlights, apart from
         the name and the profile. */
      const missionPart = partsHolding(body, [missionTitle, ...shownHighlights], [FRENCH_PROFILE, 'Jean Exemple']);
      await expect(missionPart.first(), site.fixture).toBeVisible();
      for (const highlight of shownHighlights) {
        await expect(
          missionPart.first().getByText(highlight, { exact: true }),
          `${site.fixture}: ${highlight}`,
        ).toBeVisible();
      }
      /* In order. */
      await expect(missionPart.first(), site.fixture).toHaveText(inOrder(shownHighlights));
      /* Only those: none of the others, visible or not. */
      for (const highlight of leftOutHighlights) {
        await expect(body.getByText(highlight), `${site.fixture}: ${highlight}`).toHaveCount(0);
      }
    } finally {
      removeDirectory(siteDirectory);
    }
  }
});

test('the condensed CV shows a forfait block with its title, years and intro, then each of its clients as an item of a list, with its title and its CV line, in the order the CV page declares them, without their short lines', async ({
  page,
  context,
}) => {
  /* tests/fixtures/condensed-cv (see SITE_WITH_A_CONDENSED_CV) gives the CV section the `condensed`
     output format; the French CV page itself is still the example site's,
     exampleSite/content/cv/_index.fr.md, whose params.experiences declare, after the cited mission
     'work/horloge-astronomique', a forfait block whose title, years and intro are written in the CV page
     itself and whose clients are 'work/restauration-pendule' and 'work/regulateur-noyer'; each client's
     title, params.cv.line and params.stack come from its page, exampleSite/content/work/<client>.fr.md,
     and the complete CV shows them all, as the condensed CV shows its params.cv.line. The short
     line each client page used to give, in a params.cv.short key the theme no longer reads, shows
     nowhere. */
  const forfait = {
    title: 'Restaurations au forfait pour des particuliers',
    years: '2019 – 2025',
    intro:
      'Pendules de cheminée, régulateurs et montres de poche de famille, restaurés pour leurs propriétaires à un prix fixé d’avance, du démontage complet au réglage final.',
  };
  const clients = [
    {
      title: 'Restauration d’une pendule de cheminée',
      short: 'Pendule Empire en bronze doré remise en marche.',
      line: 'Remis en marche une pendule Empire en bronze doré, de la sonnerie à la suspension du balancier.',
      stack: ['Bronze doré', 'Laiton', 'Soie'],
    },
    {
      title: 'Régulateur de parquet en noyer',
      short: 'Caisse de régulateur en noyer sculptée, balancier réglé.',
      line: 'Sculpté une caisse de régulateur en noyer massif et réglé son balancier compensé pour une famille.',
      stack: ['Noyer', 'Invar', 'Laiton'],
    },
  ];
  const citedMissionTitle = 'Horloge astronomique de l’atelier';
  const site = SITE_WITH_A_CONDENSED_CV;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/condensed.html`);
    expect(response?.status()).toBe(200);
    const body = page.locator('body');
    /* The forfait block, together: one part holds its title, years, intro and both clients' titles,
       apart from the cited mission, the name and the profile. */
    const forfaitPart = partsHolding(
      body,
      [forfait.title, forfait.years, forfait.intro, ...clients.map((client) => client.title)],
      [citedMissionTitle, FRENCH_PROFILE, 'Jean Exemple'],
    );
    await expect(forfaitPart.first()).toBeVisible();
    for (const [what, text] of Object.entries(forfait)) {
      await expect(forfaitPart.first().getByText(text, { exact: true }), what).toBeVisible();
    }
    /* The intro, then the clients in the CV page's order. */
    await expect(forfaitPart.first()).toHaveText(inOrder([forfait.intro, ...clients.map((client) => client.title)]));
    /* One list item per client, in the CV page's order, each holding that client's title and CV
       line: the items of the list that holds the clients. */
    const clientList = forfaitPart.first().getByRole('list').filter({ hasText: clients[0].title });
    const clientItems = clientList.getByRole('listitem');
    await expect(clientItems).toHaveText(clients.map((client) => new RegExp(literally(client.title))));
    for (const [index, client] of clients.entries()) {
      const item = clientItems.nth(index);
      await expect(item.getByText(client.title, { exact: true }), client.title).toBeVisible();
      await expect(item.getByText(client.line, { exact: true }), client.line).toBeVisible();
    }
    /* Their titles and CV lines, not their short lines: none of those anywhere, visible or not. */
    for (const client of clients) {
      await expect(body.getByText(client.short), client.short).toHaveCount(0);
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('a site whose condensed CV cites a forfait client page without a [params.cv] short line builds, and its French and English condensed CVs show that client, as the others, as an item of the forfait block’s client list, with its title, then its CV line', async ({
  page,
  context,
}) => {
  /* SITE_WITH_A_FRENCH_CONDENSED_CV_CITING_A_FORFAIT_CLIENT_WITHOUT_SHORT_LINE and
     SITE_WITH_AN_ENGLISH_CONDENSED_CV_CITING_A_FORFAIT_CLIENT_WITHOUT_SHORT_LINE give the CV section
     the `condensed` output format, and give, the first, the French 'work/regulateur-noyer', the
     second, the English 'work/restauration-pendule' a [params.cv] line but no short line; the example
     site's CV pages, kept as they are, cite both as forfait clients, the French one second and the
     English one first among their clients, next to another client. The condensed CV shows
     a client's line, not its short line: a client page without a short line has nothing missing
     and lets the site build. Each client's title and line come from its page,
     exampleSite/content/work/<client>.{fr,en}.md, or the fixture's copy of it. Both languages and
     two places among the clients, so that a page of one language only, or a check limited to the
     first or last client, does not pass. */
  const cases = [
    {
      site: SITE_WITH_A_FRENCH_CONDENSED_CV_CITING_A_FORFAIT_CLIENT_WITHOUT_SHORT_LINE,
      address: '/fr/cv/condensed.html',
      clients: [
        {
          title: 'Restauration d’une pendule de cheminée',
          line: 'Remis en marche une pendule Empire en bronze doré, de la sonnerie à la suspension du balancier.',
        },
        {
          title: 'Régulateur de parquet en noyer',
          line: 'Sculpté une caisse de régulateur en noyer massif et réglé son balancier compensé pour une famille.',
        },
      ],
    },
    {
      site: SITE_WITH_AN_ENGLISH_CONDENSED_CV_CITING_A_FORFAIT_CLIENT_WITHOUT_SHORT_LINE,
      address: '/en/cv/condensed.html',
      clients: [
        {
          title: 'Restoration of a mantel clock',
          line: 'Brought an Empire gilt-bronze clock back to life, from the striking train to the pendulum suspension.',
        },
        {
          title: 'Walnut floor regulator',
          line: 'Carved a solid walnut regulator case and adjusted its compensated pendulum for a family.',
        },
      ],
    },
  ];
  for (const { site, address, clients } of cases) {
    const attempt = tryToBuildSite(site);
    expect(
      attempt.succeeded,
      `${site.fixture}: a client page without a short line should let the site build, but:\n${attempt.errors}`,
    ).toBe(true);
    const siteDirectory = buildSite(site);
    try {
      await serveSite(context, site, siteDirectory);
      const response = await page.goto(`${site.origin}${address}`);
      expect(response?.status(), address).toBe(200);
      /* The innermost list holding both clients' titles: the forfait block's client list. */
      const clientList = listsHolding(
        page.locator('body'),
        clients.map((client) => client.title),
      ).last();
      const clientItems = clientList.getByRole('listitem');
      await expect(clientItems, address).toHaveText(clients.map((client) => new RegExp(literally(client.title))));
      for (const [index, client] of clients.entries()) {
        const item = clientItems.nth(index);
        await expect(item.getByText(client.title, { exact: true }), `${address}: ${client.title}`).toBeVisible();
        await expect(item.getByText(client.line, { exact: true }), `${address}: ${client.line}`).toBeVisible();
        /* The title, then the line. */
        await expect(item, `${address}: ${client.title}`).toHaveText(inOrder([client.title, client.line]));
      }
    } finally {
      removeDirectory(siteDirectory);
    }
  }
});

test('the condensed CV shows within a forfait block one stack list made of its clients’ stack items, each item once, after the block’s years and before its intro', async ({
  page,
  context,
}) => {
  /* SITE_WITH_A_CONDENSED_CV_UNDER_A_HERO_LISTING_ITS_FORFAIT_STACK gives the CV section the
     `condensed` output format and a French home page whose hero stack lists every client's stack item;
     the French CV page itself is still the example site's,
     exampleSite/content/cv/_index.fr.md, whose params.experiences declare, after the cited mission
     'work/horloge-astronomique', a forfait block whose title, years and intro are written in the CV page
     itself and whose clients are 'work/restauration-pendule' and 'work/regulateur-noyer'; each client's
     title and params.stack come from its page, exampleSite/content/work/<client>.fr.md. Both stacks
     hold 'Laiton': the block's stack list holds it once. The order of the items is left open here. */
  const forfait = {
    title: 'Restaurations au forfait pour des particuliers',
    years: '2019 – 2025',
    intro:
      'Pendules de cheminée, régulateurs et montres de poche de famille, restaurés pour leurs propriétaires à un prix fixé d’avance, du démontage complet au réglage final.',
  };
  const clients = [
    { title: 'Restauration d’une pendule de cheminée', stack: ['Bronze doré', 'Laiton', 'Soie'] },
    { title: 'Régulateur de parquet en noyer', stack: ['Noyer', 'Invar', 'Laiton'] },
  ];
  const mergedStack = [...new Set(clients.flatMap((client) => client.stack))];
  const citedMissionTitle = 'Horloge astronomique de l’atelier';
  const site = SITE_WITH_A_CONDENSED_CV_UNDER_A_HERO_LISTING_ITS_FORFAIT_STACK;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/condensed.html`);
    expect(response?.status()).toBe(200);
    const body = page.locator('body');
    /* The forfait block: one part holds its title, years, intro and both clients' titles, apart from
       the cited mission, the name and the profile. */
    const forfaitPart = partsHolding(
      body,
      [forfait.title, forfait.years, forfait.intro, ...clients.map((client) => client.title)],
      [citedMissionTitle, FRENCH_PROFILE, 'Jean Exemple'],
    ).first();
    await expect(forfaitPart).toBeVisible();
    /* One stack list: within the block, one list apart from the list of its clients. */
    const stackList = listsApartFrom(
      forfaitPart,
      clients.map((client) => client.title),
    );
    await expect(stackList).toHaveCount(1);
    /* Made of the clients' stack items, each once, in any order. */
    const stackItems = stackList.getByRole('listitem');
    await expect(stackItems).toHaveCount(mergedStack.length);
    const shownItems = (await stackItems.allTextContents()).map((text) => text.trim());
    expect(shownItems.toSorted()).toEqual(mergedStack.toSorted());
    for (const item of mergedStack) {
      /* Once within the block, visible, after its years and before its intro. */
      await expect(forfaitPart.getByText(item, { exact: true }), item).toHaveCount(1);
      await expect(forfaitPart.getByText(item, { exact: true }), item).toBeVisible();
      await expect(forfaitPart, item).toHaveText(inOrder([forfait.years, item, forfait.intro]));
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the condensed CV lists a forfait block’s stack items from the most used by its clients to the least, items used by as many clients in the order they first appear, clients in the CV page’s order', async ({
  page,
  context,
}) => {
  /* Two condensed CVs, so that no fixed order fits both, and an order of first appearance fits neither;
     each site's French hero stack lists every one of its forfait block's clients' stack items:
     - SITE_WITH_A_CONDENSED_CV_UNDER_A_HERO_LISTING_ITS_FORFAIT_STACK: the example site's French CV,
       exampleSite/content/cv/_index.fr.md, whose
       forfait block cites 'work/restauration-pendule' then 'work/regulateur-noyer', whose stacks come
       from their pages, exampleSite/content/work/<client>.fr.md: 'Laiton', in both, comes first, then
       the others, each used by one client, in the order they first appear.
     - SITE_WITH_A_CONDENSED_CV_OF_FORFAIT_CLIENTS_SHARING_STACK_ITEMS: the French CV of
       tests/fixtures/condensed-cv-of-forfait-clients-sharing-stack-items/content, whose forfait block
       cites three of that fixture's engagements, against the work section's order: 'Laiton', used by
       all three, then 'Vernis Martin' and 'Verre biseauté', by two, in the order they first appear,
       then 'Bronze' and 'Acier trempé', by one. */
  const cases = [
    {
      site: SITE_WITH_A_CONDENSED_CV_UNDER_A_HERO_LISTING_ITS_FORFAIT_STACK,
      forfait: {
        title: 'Restaurations au forfait pour des particuliers',
        years: '2019 – 2025',
        intro:
          'Pendules de cheminée, régulateurs et montres de poche de famille, restaurés pour leurs propriétaires à un prix fixé d’avance, du démontage complet au réglage final.',
      },
      clients: [
        { title: 'Restauration d’une pendule de cheminée', stack: ['Bronze doré', 'Laiton', 'Soie'] },
        { title: 'Régulateur de parquet en noyer', stack: ['Noyer', 'Invar', 'Laiton'] },
      ],
      mergedStack: ['Laiton', 'Bronze doré', 'Soie', 'Noyer', 'Invar'],
    },
    {
      site: SITE_WITH_A_CONDENSED_CV_OF_FORFAIT_CLIENTS_SHARING_STACK_ITEMS,
      forfait: {
        title: 'Restaurations au forfait pour des collectionneurs',
        years: '2021 – 2025',
        intro:
          'Cartels, pendules de voyage et carillons de collection, restaurés pour leurs propriétaires à un prix fixé d’avance.',
      },
      clients: [
        { title: 'Cartel en vernis Martin', stack: ['Vernis Martin', 'Laiton'] },
        { title: 'Pendule de voyage à répétition', stack: ['Bronze', 'Laiton', 'Verre biseauté'] },
        {
          title: 'Carillon de salon à huit timbres',
          stack: ['Verre biseauté', 'Laiton', 'Vernis Martin', 'Acier trempé'],
        },
      ],
      mergedStack: ['Laiton', 'Vernis Martin', 'Verre biseauté', 'Bronze', 'Acier trempé'],
    },
  ];
  const citedMissionTitle = 'Horloge astronomique de l’atelier';
  for (const { site, forfait, clients, mergedStack } of cases) {
    const siteDirectory = buildSite(site);
    try {
      await serveSite(context, site, siteDirectory);
      const response = await page.goto(`${site.origin}/fr/cv/condensed.html`);
      expect(response?.status()).toBe(200);
      const body = page.locator('body');
      /* The forfait block: one part holds its title, years, intro and its clients' titles, apart from
         the cited mission, the name and the profile. */
      const forfaitPart = partsHolding(
        body,
        [forfait.title, forfait.years, forfait.intro, ...clients.map((client) => client.title)],
        [citedMissionTitle, FRENCH_PROFILE, 'Jean Exemple'],
      ).first();
      await expect(forfaitPart, forfait.title).toBeVisible();
      /* Its stack list: within the block, the list apart from the list of its clients. */
      const stackList = listsApartFrom(
        forfaitPart,
        clients.map((client) => client.title),
      );
      await expect(stackList, forfait.title).toHaveCount(1);
      /* Its items, from the most used by the clients to the least. */
      await expect(stackList.getByRole('listitem'), forfait.title).toHaveText(mergedStack);
    } finally {
      removeDirectory(siteDirectory);
    }
  }
});

test('the condensed CV’s forfait stack line keeps only the N items most used by its clients when the CV page gives [params.condensed] stack = N, each language’s CV page its own N, while the complete CV still shows each client’s whole stack', async ({
  page,
  context,
}) => {
  /* SITE_WITH_CONDENSED_CVS_KEEPING_THE_FIRST_FORFAIT_STACK_ITEMS replaces the French and English CV
     pages with the example site's plus [params.condensed] stack = 2 in French and stack = 3 in English,
     two different numbers, so that no constant fits both, and gives the CV section the `condensed`
     output format. Each forfait block cites 'work/restauration-pendule' then 'work/regulateur-noyer',
     whose stacks come from their pages, exampleSite/content/work/<client>.{fr,en}.md; the block's whole
     stack line, from the most used by its clients to the least, would be 'Laiton', 'Bronze doré',
     'Soie', 'Noyer', 'Invar' in French and 'Brass', 'Gilt bronze', 'Silk', 'Walnut', 'Invar' in
     English. A CV page without that key keeps them all: the tests above pin that half. */
  const languages = [
    {
      complete: '/fr/cv/',
      condensed: '/fr/cv/condensed.html',
      keptCount: 2,
      missionTitle: 'Horloge astronomique de l’atelier',
      forfait: {
        title: 'Restaurations au forfait pour des particuliers',
        years: '2019 – 2025',
        intro:
          'Pendules de cheminée, régulateurs et montres de poche de famille, restaurés pour leurs propriétaires à un prix fixé d’avance, du démontage complet au réglage final.',
      },
      clients: [
        { title: 'Restauration d’une pendule de cheminée', stack: ['Bronze doré', 'Laiton', 'Soie'] },
        { title: 'Régulateur de parquet en noyer', stack: ['Noyer', 'Invar', 'Laiton'] },
      ],
      mergedStack: ['Laiton', 'Bronze doré', 'Soie', 'Noyer', 'Invar'],
    },
    {
      complete: '/en/cv/',
      condensed: '/en/cv/condensed.html',
      keptCount: 3,
      missionTitle: 'The workshop’s astronomical clock',
      forfait: {
        title: 'Fixed-price restorations for private owners',
        years: '2019 – 2025',
        intro:
          'Family mantel clocks, regulators and pocket watches, restored for their owners at a price agreed in advance, from full dismantling to final adjustment.',
      },
      clients: [
        { title: 'Restoration of a mantel clock', stack: ['Gilt bronze', 'Brass', 'Silk'] },
        { title: 'Walnut floor regulator', stack: ['Walnut', 'Invar', 'Brass'] },
      ],
      mergedStack: ['Brass', 'Gilt bronze', 'Silk', 'Walnut', 'Invar'],
    },
  ];
  const site = SITE_WITH_CONDENSED_CVS_KEEPING_THE_FIRST_FORFAIT_STACK_ITEMS;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    for (const { complete, condensed, keptCount, missionTitle, forfait, clients, mergedStack } of languages) {
      const clientTitles = clients.map((client) => client.title);
      const keptItems = mergedStack.slice(0, keptCount);
      const leftOutItems = mergedStack.slice(keptCount);

      /* The condensed CV: the forfait block, one part holding its title, years, intro and its clients'
         titles, apart from the cited mission and the name; its stack line, the list apart from the list
         of its clients, holds the first N items of the merged line, in that order, and nothing else. */
      let response = await page.goto(`${site.origin}${condensed}`);
      expect(response?.status(), condensed).toBe(200);
      const forfaitPart = partsHolding(
        page.getByRole('main'),
        [forfait.title, forfait.years, forfait.intro, ...clientTitles],
        [missionTitle, 'Jean Exemple'],
      ).first();
      await expect(forfaitPart, `${condensed}: forfait block`).toBeVisible();
      const stackList = listsApartFrom(forfaitPart, clientTitles);
      await expect(stackList, `${condensed}: stack line`).toHaveCount(1);
      await expect(stackList.getByRole('listitem'), `${condensed}: stack line`).toHaveText(keptItems);
      for (const item of leftOutItems) {
        await expect(stackList.getByText(item, { exact: true }), `${condensed}: ${item}`).toHaveCount(0);
      }

      /* The complete CV: each client still shows its whole stack, within its own line, apart from the
         block's intro and the other clients. */
      response = await page.goto(`${site.origin}${complete}`);
      expect(response?.status(), complete).toBe(200);
      const completeForfaitPart = partsHolding(
        page.getByRole('main'),
        [forfait.title, forfait.intro],
        [missionTitle, 'Jean Exemple'],
      ).first();
      await expect(completeForfaitPart, `${complete}: forfait block`).toBeVisible();
      for (const client of clients) {
        const otherTitles = clientTitles.filter((title) => title !== client.title);
        const clientPart = partsHolding(
          completeForfaitPart,
          [client.title, ...client.stack],
          [forfait.intro, ...otherTitles],
        ).first();
        await expect(clientPart, `${complete}: ${client.title}`).toBeVisible();
        for (const item of client.stack) {
          await expect(
            clientPart.getByText(item, { exact: true }),
            `${complete}: ${client.title}: ${item}`,
          ).toBeVisible();
        }
      }
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('the condensed CV shows no stack line for a forfait block when the CV page gives [params.condensed] stack = 0, as highlights = 0 keeps no highlight, the block’s title, years, intro and clients still shown, while the complete CV still shows each client’s whole stack', async ({
  page,
  context,
}) => {
  /* SITE_WITH_A_CONDENSED_CV_KEEPING_NO_FORFAIT_STACK_ITEM replaces the French CV page with the
     example site's plus [params.condensed] stack = 0, and gives the CV section the `condensed` output
     format. Its forfait block cites 'work/restauration-pendule' then 'work/regulateur-noyer', whose
     stacks come from their pages, exampleSite/content/work/<client>.fr.md; without that key, the
     block's stack line would be 'Laiton', 'Bronze doré', 'Soie', 'Noyer', 'Invar' (the tests above pin
     that half). Zero keeps none of them: no stack line at all, not even an empty list. */
  const missionTitle = 'Horloge astronomique de l’atelier';
  const forfait = {
    title: 'Restaurations au forfait pour des particuliers',
    years: '2019 – 2025',
    intro:
      'Pendules de cheminée, régulateurs et montres de poche de famille, restaurés pour leurs propriétaires à un prix fixé d’avance, du démontage complet au réglage final.',
  };
  const clients = [
    { title: 'Restauration d’une pendule de cheminée', stack: ['Bronze doré', 'Laiton', 'Soie'] },
    { title: 'Régulateur de parquet en noyer', stack: ['Noyer', 'Invar', 'Laiton'] },
  ];
  const clientTitles = clients.map((client) => client.title);
  const mergedStack = ['Laiton', 'Bronze doré', 'Soie', 'Noyer', 'Invar'];
  const site = SITE_WITH_A_CONDENSED_CV_KEEPING_NO_FORFAIT_STACK_ITEM;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);

    /* The condensed CV: the forfait block, one part holding its title, years, intro and its clients'
       titles, apart from the cited mission and the name, each of them shown; the list of its clients is
       there, but no other list, empty or not, and none of its clients' stack items. */
    let response = await page.goto(`${site.origin}/fr/cv/condensed.html`);
    expect(response?.status(), 'condensed').toBe(200);
    const forfaitPart = partsHolding(
      page.getByRole('main'),
      [forfait.title, forfait.years, forfait.intro, ...clientTitles],
      [missionTitle, 'Jean Exemple'],
    ).first();
    await expect(forfaitPart, 'condensed: forfait block').toBeVisible();
    for (const [what, text] of Object.entries(forfait)) {
      await expect(forfaitPart.getByText(text, { exact: true }), `condensed: ${what}`).toBeVisible();
    }
    const clientList = listsHolding(forfaitPart, clientTitles).last();
    await expect(clientList.getByRole('listitem'), 'condensed: clients').toHaveText(
      clientTitles.map((title) => new RegExp(literally(title))),
    );
    await expect(listsApartFrom(forfaitPart, clientTitles), 'condensed: stack line').toHaveCount(0);
    for (const item of mergedStack) {
      await expect(forfaitPart.getByText(item, { exact: true }), `condensed: ${item}`).toHaveCount(0);
    }

    /* The complete CV: each client still shows its whole stack, within its own line, apart from the
       block's intro and the other clients. */
    response = await page.goto(`${site.origin}/fr/cv/`);
    expect(response?.status(), 'complete').toBe(200);
    const completeForfaitPart = partsHolding(
      page.getByRole('main'),
      [forfait.title, forfait.intro],
      [missionTitle, 'Jean Exemple'],
    ).first();
    await expect(completeForfaitPart, 'complete: forfait block').toBeVisible();
    for (const client of clients) {
      const otherTitles = clientTitles.filter((title) => title !== client.title);
      const clientPart = partsHolding(
        completeForfaitPart,
        [client.title, ...client.stack],
        [forfait.intro, ...otherTitles],
      ).first();
      await expect(clientPart, `complete: ${client.title}`).toBeVisible();
      for (const item of client.stack) {
        await expect(clientPart.getByText(item, { exact: true }), `complete: ${client.title}: ${item}`).toBeVisible();
      }
    }
  } finally {
    removeDirectory(siteDirectory);
  }
});

test('on the French condensed CV of a site whose French home page’s hero gives no stack, a mission’s stack line and a forfait block’s stack list show all their items, the forfait block’s still from the most used by its clients to the least', async ({
  page,
  context,
}) => {
  /* SITE_WITH_A_CONDENSED_CV_UNDER_A_HERO_WITHOUT_STACK gives the CV section the `condensed` output
     format; the French CV page is still the example site's, exampleSite/content/cv/_index.fr.md, which
     cites the mission 'work/horloge-astronomique', whose stack is 'Laiton', 'Acier', 'Verre', as on the
     complete CV, then a forfait block whose clients are 'work/restauration-pendule' and
     'work/regulateur-noyer', whose stacks come from their pages, exampleSite/content/work/<client>.fr.md:
     'Bronze doré', 'Laiton', 'Soie' and 'Noyer', 'Invar', 'Laiton'. The hero of that site's French home
     page leaves out the stack key: nothing is filtered out. The block's stack keeps its order rule:
     'Laiton', used by both clients, then the others, in the order they first appear. */
  const mission = { title: 'Horloge astronomique de l’atelier', stack: ['Laiton', 'Acier', 'Verre'] };
  const forfait = {
    title: 'Restaurations au forfait pour des particuliers',
    years: '2019 – 2025',
    intro:
      'Pendules de cheminée, régulateurs et montres de poche de famille, restaurés pour leurs propriétaires à un prix fixé d’avance, du démontage complet au réglage final.',
    stack: ['Laiton', 'Bronze doré', 'Soie', 'Noyer', 'Invar'],
  };
  const clientTitles = ['Restauration d’une pendule de cheminée', 'Régulateur de parquet en noyer'];
  const site = SITE_WITH_A_CONDENSED_CV_UNDER_A_HERO_WITHOUT_STACK;
  const siteDirectory = buildSite(site);
  try {
    await serveSite(context, site, siteDirectory);
    const response = await page.goto(`${site.origin}/fr/cv/condensed.html`);
    expect(response?.status()).toBe(200);
    const main = page.getByRole('main');
    /* The mission: one part holds its title, apart from the forfait block, the name and the profile; its
       stack line, the one list within it, holds its whole stack, in its own order. The example site's
       condensed CV asks for no mission highlights. */
    const missionPart = partsHolding(main, [mission.title], [forfait.title, FRENCH_PROFILE, 'Jean Exemple']).first();
    await expect(missionPart, 'mission').toBeVisible();
    await expect(missionPart.getByRole('list'), 'mission').toHaveCount(1);
    await expect(missionPart.getByRole('list').getByRole('listitem'), 'mission').toHaveText(mission.stack);
    /* The forfait block: one part holds its title, years, intro and its clients' titles, apart from the
       mission, the name and the profile; its stack list, apart from the list of its clients, holds every
       client's stack item, from the most used by the clients to the least. */
    const forfaitPart = partsHolding(
      main,
      [forfait.title, forfait.years, forfait.intro, ...clientTitles],
      [mission.title, FRENCH_PROFILE, 'Jean Exemple'],
    ).first();
    await expect(forfaitPart, 'forfait block').toBeVisible();
    const stackList = listsApartFrom(forfaitPart, clientTitles);
    await expect(stackList, 'forfait block').toHaveCount(1);
    await expect(stackList.getByRole('listitem'), 'forfait block').toHaveText(forfait.stack);
  } finally {
    removeDirectory(siteDirectory);
  }
});

/* A CV content error and the page its error message must name, as a CV page would cite it, in the
   language whose code it must name too. */
interface CvBuildErrorCase {
  name: string;
  site: BuiltSite;
  page: string;
  language: string;
}

/* Tries to build the case's site, which must fail with an error message that names, on one same
   line, the case's page and its language, by its code; whoseLanguage says, in the failure
   messages, whose language that is. */
function expectBuildToFailNamingPageAndLanguage(
  { name, site, page, language }: CvBuildErrorCase,
  whoseLanguage: string,
): BuildAttempt {
  const build = tryToBuildSite(site);
  expect(build.succeeded, `with ${name}, the site build should fail`).toBe(false);
  const messages = build.errors.split('\n').filter((line) => line.includes(page));
  expect(messages, `with ${name}, error messages that name the page, in:\n${build.errors}`).not.toEqual([]);
  expect(
    messages.filter((line) => new RegExp(languageCodePattern(language), 'u').test(line)),
    `with ${name}, error messages that name the page and ${whoseLanguage}, ${language}`,
  ).not.toEqual([]);
  return build;
}

test.describe('CV content errors: build failure', () => {
  runBuildTestsInOneProjectOnly();

  test('a CV page that cites a mission page that cannot be found makes the site build fail with an error message that names that page and the CV page’s language, for a French and for an English CV', () => {
    /* tests/fixtures/cv-citing-a-missing-mission/content/cv/_index.md (see
       SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_NOT_FOUND), a French CV page, and
       tests/fixtures/english-cv-citing-a-missing-mission/content/cv/_index.en.md (see
       SITE_WITH_AN_ENGLISH_CV_CITING_A_MISSION_NOT_FOUND), an English one, each cite the existing
       mission 'work/horloge-astronomique', then a mission page that does not exist:
       'work/mission-fictive-introuvable' and 'work/imaginary-missing-mission'. Rather than a CV
       silently missing an experience, the person building the site must get a failure whose message
       names, on one same line, the page that cannot be found and the language it was looked for in,
       by its code as written in the site's configuration and in the content file names (fr, en),
       since the page may exist in the other language only. The code is looked for as a word that no
       other word follows, so that the letters "en" or "fr" met as a word inside the message's prose
       do not pass for it. Both languages, so that a message naming a language written in the
       template does not pass. */
    const cases = [
      {
        name: 'a French CV',
        site: SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_NOT_FOUND,
        page: 'work/mission-fictive-introuvable',
        language: 'fr',
      },
      {
        name: 'an English CV',
        site: SITE_WITH_AN_ENGLISH_CV_CITING_A_MISSION_NOT_FOUND,
        page: 'work/imaginary-missing-mission',
        language: 'en',
      },
    ];
    for (const buildErrorCase of cases) {
      expectBuildToFailNamingPageAndLanguage(buildErrorCase, "the CV page's language");
    }
  });

  test('a CV page whose forfait block cites a client page that cannot be found makes the site build fail with an error message that names that page and the CV page’s language, for a French and for an English CV', () => {
    /* tests/fixtures/cv-citing-a-missing-forfait-client/content/cv/_index.md (see
       SITE_WITH_A_FRENCH_CV_CITING_A_FORFAIT_CLIENT_NOT_FOUND), a French CV page, and
       tests/fixtures/english-cv-citing-a-missing-forfait-client/content/cv/_index.en.md (see
       SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_NOT_FOUND), an English one, each declare a
       forfait block whose clients are the existing engagement 'work/restauration-pendule', then a page
       that does not exist: 'work/client-fictif-introuvable' and 'work/imaginary-missing-client'.
       Rather than a forfait block silently missing a client, the person building the site must get
       a failure whose message names, on one same line, the page that cannot be found and the
       language it was looked for in, by its code (fr, en), as for a mission page that cannot be
       found (see the test above). Both languages, so that a message naming a language written in
       the template does not pass. */
    const cases = [
      {
        name: 'a French CV',
        site: SITE_WITH_A_FRENCH_CV_CITING_A_FORFAIT_CLIENT_NOT_FOUND,
        page: 'work/client-fictif-introuvable',
        language: 'fr',
      },
      {
        name: 'an English CV',
        site: SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_NOT_FOUND,
        page: 'work/imaginary-missing-client',
        language: 'en',
      },
    ];
    for (const buildErrorCase of cases) {
      expectBuildToFailNamingPageAndLanguage(buildErrorCase, "the CV page's language");
    }
  });

  test('a CV page that cites the same page twice makes the site build fail with an error message that names that page and the CV page’s language, for a French and for an English CV', () => {
    /* tests/fixtures/cv-citing-a-mission-twice/content/cv/_index.md (see
       SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_TWICE), a French CV page, cites
       'work/horloge-astronomique' as a mission twice, before and after a forfait block, and
       tests/fixtures/english-cv-citing-a-mission-as-a-client/content/cv/_index.en.md (see
       SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_AS_A_MISSION), an English one, cites
       'work/restauration-pendule' once as a forfait client, then once as a mission. Every page they
       cite exists, so the duplicate alone can make the build fail. Rather than a CV showing the same
       experience twice, the person building the site must get a failure whose message names, on one
       same line, the page cited twice and the CV page's language, by its code (fr, en), as for a
       page that cannot be found (see the tests above). The two cases cite the page twice in two
       different ways, so that a check limited to the missions, or to one forfait block, does not
       pass, and in both languages, so that a message naming a language written in the template does
       not pass. */
    const cases = [
      {
        name: 'a French CV citing a mission twice',
        site: SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_TWICE,
        page: 'work/horloge-astronomique',
        language: 'fr',
      },
      {
        name: 'an English CV citing a forfait client as a mission',
        site: SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_AS_A_MISSION,
        page: 'work/restauration-pendule',
        language: 'en',
      },
    ];
    for (const buildErrorCase of cases) {
      expectBuildToFailNamingPageAndLanguage(buildErrorCase, "the CV page's language");
    }
  });

  test('a CV page that cites the same page twice, once with a leading slash and once without, makes the site build fail with an error message that names that page and the CV page’s language, for a French and for an English CV', () => {
    /* tests/fixtures/cv-citing-a-mission-under-two-spellings/content/cv/_index.md (see
       SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_UNDER_TWO_SPELLINGS), a French CV page, cites the
       mission 'work/horloge-astronomique', then again as '/work/horloge-astronomique', and
       tests/fixtures/english-cv-citing-a-client-under-two-spellings/content/cv/_index.en.md (see
       SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_UNDER_TWO_SPELLINGS), an English one, cites
       '/work/restauration-pendule' as a forfait client, then 'work/restauration-pendule' as a
       mission. Both spellings reach the same page, so the CV would show the same experience twice:
       the build must fail as for a page cited twice under the same spelling (see the test above).
       The message may name the page under either spelling: the page is looked for without its
       leading slash, which matches both. The slash sits on the second citation in one case and on
       the first in the other, on a mission in one and on a forfait client in the other, so that a
       check that only drops the slash of one of them does not pass, and in both languages, so that
       a message naming a language written in the template does not pass. */
    const cases = [
      {
        name: 'a French CV citing a mission, then the same mission with a leading slash',
        site: SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_UNDER_TWO_SPELLINGS,
        page: 'work/horloge-astronomique',
        language: 'fr',
      },
      {
        name: 'an English CV citing a forfait client with a leading slash, then the same page as a mission',
        site: SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_UNDER_TWO_SPELLINGS,
        page: 'work/restauration-pendule',
        language: 'en',
      },
    ];
    for (const buildErrorCase of cases) {
      expectBuildToFailNamingPageAndLanguage(buildErrorCase, "the CV page's language");
    }
  });

  test('a CV page that cites the same page twice, once with a trailing slash or its content file’s .md extension and once without, makes the site build fail with an error message that names that page and the CV page’s language, for a French and for an English CV', () => {
    /* tests/fixtures/cv-citing-a-mission-with-a-trailing-slash/content/cv/_index.md (see
       SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_WITH_A_TRAILING_SLASH), a French CV page, cites the
       mission 'work/horloge-astronomique', then again as 'work/horloge-astronomique/', and
       tests/fixtures/english-cv-citing-a-client-with-its-file-extension/content/cv/_index.en.md
       (see SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_WITH_ITS_FILE_EXTENSION), an English
       one, cites 'work/restauration-pendule.md' as a forfait client, then
       'work/restauration-pendule' as a mission. site.GetPage reaches the same page from both
       spellings, so the CV would show the same experience twice: the build must fail as for a page
       cited twice under the same spelling (see the tests above). The message may name the page
       under either spelling: the page is looked for without its suffix, which matches both. One
       case uses the trailing slash, the other the .md extension, so that a check that only drops
       one of them does not pass; the suffix sits on the second citation in one case and on the
       first in the other, on a mission in one and on a forfait client in the other, and the cases
       cover both languages, so that a message naming a language written in the template does not
       pass. */
    const cases = [
      {
        name: 'a French CV citing a mission, then the same mission with a trailing slash',
        site: SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_WITH_A_TRAILING_SLASH,
        page: 'work/horloge-astronomique',
        language: 'fr',
      },
      {
        name: 'an English CV citing a forfait client with its .md extension, then the same page as a mission',
        site: SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_WITH_ITS_FILE_EXTENSION,
        page: 'work/restauration-pendule',
        language: 'en',
      },
    ];
    for (const buildErrorCase of cases) {
      expectBuildToFailNamingPageAndLanguage(buildErrorCase, "the CV page's language");
    }
  });

  test('a CV page that cites the same page twice, once in another letter case or by its content file’s name with the language and once by its reference, makes the site build fail with an error message that names that page and the CV page’s language, for a French and for an English CV', () => {
    /* tests/fixtures/cv-citing-a-mission-in-another-letter-case/content/cv/_index.md (see
       SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_IN_ANOTHER_LETTER_CASE), a French CV page, cites the
       mission 'Work/Horloge-Astronomique', then again as 'work/horloge-astronomique';
       tests/fixtures/cv-citing-a-mission-by-its-bundle-file-name/content/cv/_index.md (see
       SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_BY_ITS_BUNDLE_FILE_NAME), another French one, cites the
       mission 'work/horloge-astronomique', then again as 'work/horloge-astronomique/index.fr.md';
       and tests/fixtures/english-cv-citing-a-client-by-its-file-name-with-language/content/cv/
       _index.en.md (see SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_BY_ITS_FILE_NAME_WITH_LANGUAGE),
       an English one, cites 'work/regulateur-noyer.en.md' as a forfait client, then
       'work/regulateur-noyer' as a mission. site.GetPage reaches the same page from both spellings,
       so the CV would show the same experience twice: the build must fail as for a page cited twice
       under the same spelling (see the tests above). The capitalized spelling comes first, so that
       the message may name the page as cited the second time or by its path, both in lower case;
       the file names hold the reference, so the message may name the page under either spelling.
       One case changes the letter case, one names a page bundle's index file, one a single page's
       file, so that a check that only handles one of them does not pass; the cases cover a mission
       and a forfait client, and both languages, so that a message naming a language written in the
       template, or a check that only drops one language's suffix, does not pass. */
    const cases = [
      {
        name: 'a French CV citing a mission with capitals, then the same mission in lower case',
        site: SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_IN_ANOTHER_LETTER_CASE,
        page: 'work/horloge-astronomique',
        language: 'fr',
      },
      {
        name: 'a French CV citing a mission, then the same mission by its bundle’s index.fr.md',
        site: SITE_WITH_A_FRENCH_CV_CITING_A_MISSION_BY_ITS_BUNDLE_FILE_NAME,
        page: 'work/horloge-astronomique',
        language: 'fr',
      },
      {
        name: 'an English CV citing a forfait client by its .en.md file name, then the same page as a mission',
        site: SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_BY_ITS_FILE_NAME_WITH_LANGUAGE,
        page: 'work/regulateur-noyer',
        language: 'en',
      },
    ];
    for (const buildErrorCase of cases) {
      expectBuildToFailNamingPageAndLanguage(buildErrorCase, "the CV page's language");
    }
  });

  test('a CV page that cites a page declaring [params.cv] exclude = true makes the site build fail with an error message that names that page and the CV page’s language, for a French and for an English CV', () => {
    /* tests/fixtures/cv-citing-an-excluded-mission/content (see
       SITE_WITH_A_FRENCH_CV_CITING_AN_EXCLUDED_MISSION) gives the French
       'work/montre-grande-complication' [params.cv] exclude = true and a French CV page that cites it
       as a mission, and tests/fixtures/english-cv-citing-an-excluded-client/content (see
       SITE_WITH_AN_ENGLISH_CV_CITING_AN_EXCLUDED_FORFAIT_CLIENT) gives the English
       'work/regulateur-noyer' [params.cv] exclude = true, which the example site's English CV cites
       as a forfait client. Every page they cite exists, once, so the exclusion alone can make the
       build fail. A page that declares it must stay off the CV contradicts the CV page that cites
       it: rather than a CV silently showing it, or silently dropping it, the person building the
       site must get a failure whose message names, on one same line, the excluded page and the CV
       page's language, by its code (fr, en), as for a page that cannot be found (see the tests
       above). The two cases cite the excluded page in two different ways, so that a check limited
       to the missions, or to the forfait clients, does not pass, and in both languages, so that a
       message naming a language written in the template does not pass. */
    const cases = [
      {
        name: 'a French CV citing an excluded page as a mission',
        site: SITE_WITH_A_FRENCH_CV_CITING_AN_EXCLUDED_MISSION,
        page: 'work/montre-grande-complication',
        language: 'fr',
      },
      {
        name: 'an English CV citing an excluded page as a forfait client',
        site: SITE_WITH_AN_ENGLISH_CV_CITING_AN_EXCLUDED_FORFAIT_CLIENT,
        page: 'work/regulateur-noyer',
        language: 'en',
      },
    ];
    for (const buildErrorCase of cases) {
      expectBuildToFailNamingPageAndLanguage(buildErrorCase, "the CV page's language");
    }
  });

  test('a CV page whose forfait block cites a client page without a [params.cv] line makes the site build fail with an error message that names that page and the CV page’s language, for a French and for an English CV', () => {
    /* tests/fixtures/cv-citing-a-forfait-client-without-line/content (see
       SITE_WITH_A_FRENCH_CV_CITING_A_FORFAIT_CLIENT_WITHOUT_LINE) gives the French
       'work/regulateur-noyer' no [params.cv] table at all, and
       tests/fixtures/english-cv-citing-a-forfait-client-without-line/content (see
       SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_WITHOUT_LINE) gives the English
       'work/restauration-pendule' a [params.cv] table with highlights but no line; the example site's
       CV pages, kept as they are, cite both as forfait clients, the French one second and the English
       one first among their clients, next to a client that gives its line. Every page they cite
       exists, once, and none is excluded, so the missing line alone can make the build fail. They
       also cite the mission 'work/horloge-astronomique', which gives highlights and no line, as a
       mission may: the example site, whose missions give no line, must still build. Rather
       than a CV silently showing a client without its summary, the person building the site must
       get a failure whose message names, on one same line, the client page and the CV page's
       language, by its code (fr, en), as for a page that cannot be found (see the tests above). The
       two cases leave the line out in two different ways and at two different places among the
       clients, so that a check limited to a missing table, or to the first or last client, does
       not pass, and in both languages, so that a message naming a language written in the template
       does not pass. */
    const cases = [
      {
        name: 'a French CV citing, second, a client page without a [params.cv] table',
        site: SITE_WITH_A_FRENCH_CV_CITING_A_FORFAIT_CLIENT_WITHOUT_LINE,
        page: 'work/regulateur-noyer',
        language: 'fr',
      },
      {
        name: 'an English CV citing, first, a client page whose [params.cv] table has no line',
        site: SITE_WITH_AN_ENGLISH_CV_CITING_A_FORFAIT_CLIENT_WITHOUT_LINE,
        page: 'work/restauration-pendule',
        language: 'en',
      },
    ];
    for (const buildErrorCase of cases) {
      expectBuildToFailNamingPageAndLanguage(buildErrorCase, "the CV page's language");
    }
  });

  test('a client page cited by a forfait block of a CV page that still declares a [params.cv] short line makes the site build fail with an error message that names that page and the CV page’s language and says to write a [params.cv] line instead, for a French and for an English CV', () => {
    /* tests/fixtures/clients-keeping-a-retired-summary/content (see
       SITE_WITH_FORFAIT_CLIENTS_STILL_DECLARING_A_SHORT_LINE) gives the French
       'work/regulateur-noyer' and the English 'work/restauration-pendule' a [params.cv] short line
       next to their line; the example site's CV pages, kept as they are, cite both as forfait
       clients, the French one second and the English one first. The condensed CV now shows a
       client's line, and the theme no longer reads its short line: rather than a key silently
       ignored, the person building the site must get, for each such client page, a failure whose
       message names, on one same line, the client page, the CV page's language, by its code (fr,
       en), short, and what to write instead, [params.cv] line, whatever the rest of the wording.
       Both languages and two places among the clients, so that a message naming a language written
       in the template, or a check limited to the first or last client, does not pass. */
    const build = tryToBuildSite(SITE_WITH_FORFAIT_CLIENTS_STILL_DECLARING_A_SHORT_LINE);
    expect(build.succeeded, 'with forfait client pages declaring a short line, the site build should fail').toBe(false);
    for (const { page, language } of [
      { page: 'work/regulateur-noyer', language: 'fr' },
      { page: 'work/restauration-pendule', language: 'en' },
    ]) {
      const messages = build.errors
        .split('\n')
        .filter(
          (line) =>
            line.includes(page) &&
            new RegExp(languageCodePattern(language), 'u').test(line) &&
            /\bshort\b/.test(line) &&
            /\[params\.cv\]\s*line\b|\bparams\.cv\.line\b/.test(line),
        );
      expect(
        messages,
        `error messages that name ${page}, short, [params.cv] line and the CV page's language, ${language}, in:\n${build.errors}`,
      ).not.toEqual([]);
    }
  });

  test('a client page cited by a forfait block of a CV page that declares an empty [params.cv] short line makes the site build fail with an error message that names that page and the CV page’s language and says to write a [params.cv] line instead, for a French and for an English CV', () => {
    /* tests/fixtures/clients-keeping-an-emptied-retired-summary/content (see
       SITE_WITH_FORFAIT_CLIENTS_STILL_DECLARING_AN_EMPTY_SHORT_LINE) gives the French
       'work/regulateur-noyer' and the English 'work/restauration-pendule' short = '' next to their
       line; the example site's CV pages, kept as they are, cite both as forfait clients, the French
       one second and the English one first. The theme no longer reads a client's short line, even
       an empty one: as for a short line with a text (see the test above), rather than a key silently
       ignored, the person building the site must get, for each such client page, a failure whose
       message names, on one same line, the client page, the CV page's language, by its code (fr,
       en), short, and what to write instead, [params.cv] line, whatever the rest of the wording.
       Both languages and two places among the clients, so that a message naming a language written
       in the template, or a check limited to the first or last client, does not pass. */
    const build = tryToBuildSite(SITE_WITH_FORFAIT_CLIENTS_STILL_DECLARING_AN_EMPTY_SHORT_LINE);
    expect(build.succeeded, 'with forfait client pages declaring an empty short line, the site build should fail').toBe(
      false,
    );
    for (const { page, language } of [
      { page: 'work/regulateur-noyer', language: 'fr' },
      { page: 'work/restauration-pendule', language: 'en' },
    ]) {
      const messages = build.errors
        .split('\n')
        .filter(
          (line) =>
            line.includes(page) &&
            new RegExp(languageCodePattern(language), 'u').test(line) &&
            /\bshort\b/.test(line) &&
            /\[params\.cv\]\s*line\b|\bparams\.cv\.line\b/.test(line),
        );
      expect(
        messages,
        `error messages that name ${page}, short, [params.cv] line and the CV page's language, ${language}, in:\n${build.errors}`,
      ).not.toEqual([]);
    }
  });

  test('an engagement page that the CV page neither cites nor excludes makes the site build fail with an error message that names that page and the language, while the cited engagements, the excluded ones and the project pages are not named, for a French and for an English CV', () => {
    /* tests/fixtures/cv-leaving-out-an-engagement/content (see
       SITE_WITH_A_FRENCH_ENGAGEMENT_LEFT_OFF_THE_CV) adds the French engagement
       'work/horloge-de-mairie', and tests/fixtures/english-cv-leaving-out-an-engagement/content (see
       SITE_WITH_AN_ENGLISH_ENGAGEMENT_LEFT_OFF_THE_CV) the English engagement
       'work/horloge-de-phare', each in its language only, that the example site's CV page of that
       language, kept as it is, does not cite, and that declare no [params.cv] exclude. Every page
       those CV pages cite exists, once, and is valid, so the left-out engagement alone can make the
       build fail. An engagement is a client's work the CV must account for: rather than a CV
       silently missing one, the person building the site must get a failure whose message names, on
       one same line, the page, as a CV page would cite it, by its path in the content folder
       ('work/…'), and the language, by its code (fr, en), as for a page that cannot be found (see the
       tests above). The other pages of each site must not be named: the engagements the CV cites,
       'work/horloge-astronomique' as a mission and 'work/restauration-pendule' as a forfait client,
       the engagement 'work/pendule-de-salon', which the CV does not cite but which declares
       [params.cv] exclude = true, and the project pages, 'work/regulateur-noyer', cited as a forfait
       client, and 'work/montre-grande-complication', not cited at all, which a CV may leave out. Both
       languages, each with a page in that language only, so that a check of a single language, or a
       message naming a language written in the template, does not pass. */
    const pagesNotReported = [
      'work/horloge-astronomique',
      'work/restauration-pendule',
      'work/pendule-de-salon',
      'work/regulateur-noyer',
      'work/montre-grande-complication',
    ];
    const cases = [
      {
        name: 'a French engagement left off the French CV',
        site: SITE_WITH_A_FRENCH_ENGAGEMENT_LEFT_OFF_THE_CV,
        page: 'work/horloge-de-mairie',
        language: 'fr',
      },
      {
        name: 'an English engagement left off the English CV',
        site: SITE_WITH_AN_ENGLISH_ENGAGEMENT_LEFT_OFF_THE_CV,
        page: 'work/horloge-de-phare',
        language: 'en',
      },
    ];
    for (const buildErrorCase of cases) {
      const build = expectBuildToFailNamingPageAndLanguage(buildErrorCase, 'the language');
      const { name } = buildErrorCase;
      for (const other of pagesNotReported) {
        expect(
          build.errors.split('\n').filter((line) => line.includes(other)),
          `with ${name}, error messages that name ${other}, which must not be reported`,
        ).toEqual([]);
      }
    }
  });

  test('on a site whose workSection param names another section, an engagement page of that section that the CV page neither cites nor excludes makes the site build fail with an error message that names that page and the language, for a French and for an English CV', () => {
    /* tests/fixtures/cv-leaving-out-an-engagement-of-another-section (see
       SITE_WITH_A_FRENCH_ENGAGEMENT_OF_ANOTHER_SECTION_LEFT_OFF_THE_CV) and
       tests/fixtures/english-cv-leaving-out-an-engagement-of-another-section (see
       SITE_WITH_AN_ENGLISH_ENGAGEMENT_OF_ANOTHER_SECTION_LEFT_OFF_THE_CV) name ateliers/ in the
       workSection site param, replace both home pages with ones that feature no projects, and add
       to that section, each in its language only, the engagement 'ateliers/horloge-de-beffroi' (fr)
       or 'ateliers/horloge-de-port' (en), which the example site's CV page of that language, kept as
       it is, does not cite and which declares no [params.cv] exclude. Every page those CV pages cite
       exists, once, and gives what its place on the CV asks for, and the example site's work/
       engagements are all cited or excluded, so the left-out engagement of the configured section
       alone can make the build fail. The engagements the CV must account for are those of the work
       section the site names, not of a folder written in the template: as for work/ (see the test
       above), the person building the site must get a failure whose message names, on one same line,
       the page, by its path in the content folder ('ateliers/…'), and the language, by its code (fr,
       en). Both languages, each with a page in that language only, so that a check of a single
       language, or a message naming a language written in the template, does not pass. */
    const cases = [
      {
        name: 'a French engagement of ateliers/ left off the French CV',
        site: SITE_WITH_A_FRENCH_ENGAGEMENT_OF_ANOTHER_SECTION_LEFT_OFF_THE_CV,
        page: 'ateliers/horloge-de-beffroi',
        language: 'fr',
      },
      {
        name: 'an English engagement of ateliers/ left off the English CV',
        site: SITE_WITH_AN_ENGLISH_ENGAGEMENT_OF_ANOTHER_SECTION_LEFT_OFF_THE_CV,
        page: 'ateliers/horloge-de-port',
        language: 'en',
      },
    ];
    for (const buildErrorCase of cases) {
      expectBuildToFailNamingPageAndLanguage(buildErrorCase, 'the language');
    }
  });

  test('a birthDate param that is not a date written YYYY-MM-DD makes the site build fail with an error message that names birthDate, the value given and the expected format', () => {
    /* SITE_WITH_A_BIRTH_DATE_NOT_WRITTEN_YEAR_MONTH_DAY writes params.birthDate day/month/year, as
       the text '15/03/1980' (see tests/fixtures/born-on-a-slashed-day/hugo.toml). Rather than a CV
       showing a wrong age, or a failure in Go's date-parsing jargon, the person building the site
       must get a failure whose message names, on one same line, the param, the value they wrote and
       the format expected, YYYY-MM-DD, so that they can fix the value from that line alone. */
    const value = '15/03/1980';
    const build = tryToBuildSite(SITE_WITH_A_BIRTH_DATE_NOT_WRITTEN_YEAR_MONTH_DAY);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const messages = build.errors
      .split('\n')
      .filter((line) => /\bbirthDate\b/.test(line) && line.includes(value) && line.includes('YYYY-MM-DD'));
    expect(messages, `error messages that name birthDate, ${value} and YYYY-MM-DD, in:\n${build.errors}`).not.toEqual(
      [],
    );
  });

  test('a careerStartDate param that is not a date written YYYY-MM-DD makes the site build fail with an error message that names careerStartDate, the value given and the expected format', () => {
    /* SITE_WITH_A_CAREER_START_DATE_NOT_WRITTEN_YEAR_MONTH_DAY writes params.careerStartDate
       day/month/year, as the text '01/09/2004' (see
       tests/fixtures/career-started-on-a-slashed-day/hugo.toml), and keeps the example site's birth
       date, written YYYY-MM-DD. Rather than a CV showing wrong years of experience, a failure in Go's
       date-parsing jargon, or one that names another param, the person building the site must get a
       failure whose message names, on one same line, the param, the value they wrote and the format
       expected, YYYY-MM-DD, so that they can fix the value from that line alone. */
    const value = '01/09/2004';
    const build = tryToBuildSite(SITE_WITH_A_CAREER_START_DATE_NOT_WRITTEN_YEAR_MONTH_DAY);
    expect(build.succeeded, 'the site build should fail').toBe(false);
    const messages = build.errors
      .split('\n')
      .filter((line) => /\bcareerStartDate\b/.test(line) && line.includes(value) && line.includes('YYYY-MM-DD'));
    expect(
      messages,
      `error messages that name careerStartDate, ${value} and YYYY-MM-DD, in:\n${build.errors}`,
    ).not.toEqual([]);
  });

  test('a birthDate or a careerStartDate param that is not a date written YYYY-MM-DD makes the site build fail with its error message alone, without a template execution error after it', () => {
    /* The two sites above write params.birthDate, then params.careerStartDate, day/month/year. The
       message that names the param, the value and YYYY-MM-DD must be all the person building the
       site reads: no Go template execution error, about the partial that raised it or the CV
       template that called that partial, that would follow it and bury it in technical jargon.
       Both params, so that keeping only one of them clear of that error does not pass. */
    const cases = [
      { name: 'birthDate', site: SITE_WITH_A_BIRTH_DATE_NOT_WRITTEN_YEAR_MONTH_DAY },
      { name: 'careerStartDate', site: SITE_WITH_A_CAREER_START_DATE_NOT_WRITTEN_YEAR_MONTH_DAY },
    ];
    for (const { name, site } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with a badly written ${name}, the site build should fail`).toBe(false);
      expect(build.errors, `with a badly written ${name}, the error message should name ${name}`).toMatch(
        new RegExp(`\\b${name}\\b.*YYYY-MM-DD`),
      );
      expect(
        build.errors,
        `with a badly written ${name}, no template execution error should follow the error message`,
      ).not.toMatch(TEMPLATE_EXECUTION_ERROR);
    }
  });

  test('a birthDate param, or a key figure’s since, given as a number rather than a date makes the site build fail with the error message of a date not written YYYY-MM-DD, naming the value given, without a template execution error after it', () => {
    /* SITE_WITH_A_BIRTH_DATE_GIVEN_AS_A_NUMBER gives params.birthDate as the year 1980 alone,
       without quotes (see tests/fixtures/born-in-a-bare-year/hugo.toml), and
       SITE_WITH_A_KEY_FIGURE_SINCE_A_NUMBER gives the since of a key figure on its French home page
       as the year 2009 alone, without quotes (see
       tests/fixtures/years-counted-from-a-bare-year/content/_index.md): TOML reads both as
       integers, not as texts nor dates. Rather than a CV or a home page counting years from a date
       nobody wrote, the person building the site must get, as for a date written as a text in
       another format, a failure whose message names, on one same line, the param, the value as
       they wrote it, and the format expected, YYYY-MM-DD, and no Go template execution error that
       would follow it and bury it in technical jargon. The value is looked for as a whole number,
       so that a message that shows the number in another form (a character, a quoted rune, a
       timestamp) does not pass. Both params, on the CV and on the home page, so that handling
       only one of them does not pass. */
    const cases = [
      { name: 'birthDate', value: '1980', site: SITE_WITH_A_BIRTH_DATE_GIVEN_AS_A_NUMBER },
      { name: 'since', value: '2009', site: SITE_WITH_A_KEY_FIGURE_SINCE_A_NUMBER },
    ];
    for (const { name, value, site } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with ${name} given as the number ${value}, the site build should fail`).toBe(false);
      const messages = build.errors
        .split('\n')
        .filter(
          (line) =>
            new RegExp(`\\b${name}\\b`).test(line) &&
            new RegExp(`(?<!\\d)${value}(?!\\d)`).test(line) &&
            line.includes('YYYY-MM-DD'),
        );
      expect(
        messages,
        `with ${name} given as the number ${value}, error messages that name ${name}, ${value} and YYYY-MM-DD, in:\n${build.errors}`,
      ).not.toEqual([]);
      expect(
        build.errors,
        `with ${name} given as the number ${value}, no template execution error should follow the error message`,
      ).not.toMatch(TEMPLATE_EXECUTION_ERROR);
    }
  });

  test('a key figure’s since given as a bare year in a YAML front matter makes the site build fail with the error message of a date not written YYYY-MM-DD, naming the value given, without a template execution error after it', () => {
    /* SITE_WITH_A_KEY_FIGURE_SINCE_A_NUMBER_IN_YAML gives the since of a key figure on its French
       home page as the year 2009 alone, without quotes, in a YAML front matter (see
       tests/fixtures/years-counted-from-a-bare-year-in-yaml/content/_index.md): YAML reads it as a
       whole number, as TOML does, but Hugo may give it another type than TOML's. Whatever the
       front matter format, the person building the site must get the same failure as for the bare
       year written in TOML: a message that names, on one same line, since, the value as they wrote
       it, and the format expected, YYYY-MM-DD, and no Go template execution error that would
       follow it and bury it in technical jargon. The value is looked for as a whole number, so
       that a message that shows the number in another form (a character, a quoted rune, a
       timestamp) does not pass. */
    const build = tryToBuildSite(SITE_WITH_A_KEY_FIGURE_SINCE_A_NUMBER_IN_YAML);
    expect(build.succeeded, 'with since given as the number 2009 in YAML, the site build should fail').toBe(false);
    const messages = build.errors
      .split('\n')
      .filter((line) => /\bsince\b/.test(line) && /(?<!\d)2009(?!\d)/.test(line) && line.includes('YYYY-MM-DD'));
    expect(
      messages,
      `with since given as the number 2009 in YAML, error messages that name since, 2009 and YYYY-MM-DD, in:\n${build.errors}`,
    ).not.toEqual([]);
    expect(
      build.errors,
      'with since given as the number 2009 in YAML, no template execution error should follow the error message',
    ).not.toMatch(TEMPLATE_EXECUTION_ERROR);
  });

  test('a birthDate param, or a key figure’s since, written YYYY-MM-DD but on a day the calendar does not have makes the site build fail with the error message of a date not written YYYY-MM-DD, naming the value given, without a template execution error after it', () => {
    /* SITE_WITH_A_BIRTH_DATE_ON_A_DAY_THAT_DOES_NOT_EXIST gives params.birthDate as the text
       '1980-02-30' (see tests/fixtures/born-on-a-day-that-never-was/hugo.toml), and
       SITE_WITH_A_KEY_FIGURE_SINCE_A_DAY_THAT_DOES_NOT_EXIST gives the since of a key figure on its
       French home page as the text '2009-02-31' (see
       tests/fixtures/years-counted-from-a-day-that-never-was/content/_index.md): both have the
       shape YYYY-MM-DD, but name no day of the calendar, and are quoted, since TOML itself rejects
       an impossible date written without quotes. Rather than a failure in Go's date-parsing
       jargon, or a CV or a home page counting years from a day that never was, the person building
       the site must get, as for a date written in another format, a failure whose message names,
       on one same line, the param, the value as they wrote it, and the format expected,
       YYYY-MM-DD, and no Go template execution error that would follow it and bury it in technical
       jargon. Both params, on the CV and on the home page, so that handling only one of them does
       not pass. */
    const cases = [
      { name: 'birthDate', value: '1980-02-30', site: SITE_WITH_A_BIRTH_DATE_ON_A_DAY_THAT_DOES_NOT_EXIST },
      { name: 'since', value: '2009-02-31', site: SITE_WITH_A_KEY_FIGURE_SINCE_A_DAY_THAT_DOES_NOT_EXIST },
    ];
    for (const { name, value, site } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with ${name} on the day that does not exist ${value}, the site build should fail`).toBe(
        false,
      );
      const messages = build.errors
        .split('\n')
        .filter(
          (line) => new RegExp(`\\b${name}\\b`).test(line) && line.includes(value) && line.includes('YYYY-MM-DD'),
        );
      expect(
        messages,
        `with ${name} on the day that does not exist ${value}, error messages that name ${name}, ${value} and YYYY-MM-DD, in:\n${build.errors}`,
      ).not.toEqual([]);
      expect(
        build.errors,
        `with ${name} on the day that does not exist ${value}, no template execution error should follow the error message`,
      ).not.toMatch(TEMPLATE_EXECUTION_ERROR);
    }
  });

  test('a birthDate param, or a key figure’s since, given as a boolean rather than a date makes the site build fail with the error message of a date not written YYYY-MM-DD, naming the value given, without a template execution error after it', () => {
    /* SITE_WITH_A_BIRTH_DATE_GIVEN_AS_A_BOOLEAN gives params.birthDate as true, without quotes
       (see tests/fixtures/born-on-a-yes-or-no/hugo.toml), and SITE_WITH_A_KEY_FIGURE_SINCE_A_BOOLEAN
       gives the since of a key figure on its French home page as true, without quotes (see
       tests/fixtures/years-counted-from-a-yes-or-no/content/_index.md): TOML reads both as
       booleans, neither texts, numbers nor dates. Rather than a failure in Go's date-parsing
       jargon, or a CV or a home page counting years from a date nobody wrote, the person building
       the site must get, as for a date written as a number, a failure whose message names, on one
       same line, the param, the value as they wrote it, and the format expected, YYYY-MM-DD, and no
       Go template execution error that would follow it and bury it in technical jargon. Both
       params, on the CV and on the home page, so that handling only one of them does not pass. */
    const cases = [
      { name: 'birthDate', value: 'true', site: SITE_WITH_A_BIRTH_DATE_GIVEN_AS_A_BOOLEAN },
      { name: 'since', value: 'true', site: SITE_WITH_A_KEY_FIGURE_SINCE_A_BOOLEAN },
    ];
    for (const { name, value, site } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with ${name} given as the boolean ${value}, the site build should fail`).toBe(false);
      const messages = build.errors
        .split('\n')
        .filter(
          (line) =>
            new RegExp(`\\b${name}\\b`).test(line) &&
            new RegExp(`\\b${value}\\b`).test(line) &&
            line.includes('YYYY-MM-DD'),
        );
      expect(
        messages,
        `with ${name} given as the boolean ${value}, error messages that name ${name}, ${value} and YYYY-MM-DD, in:\n${build.errors}`,
      ).not.toEqual([]);
      expect(
        build.errors,
        `with ${name} given as the boolean ${value}, no template execution error should follow the error message`,
      ).not.toMatch(TEMPLATE_EXECUTION_ERROR);
    }
  });

  test('a key figure’s since given as 0 or as false, with no value, makes the site build fail with the error message of a date not written YYYY-MM-DD, naming the value given, rather than the one of a value that must start with a whole number', () => {
    /* SITE_WITH_A_KEY_FIGURE_SINCE_ZERO gives the since of a key figure on its French home page as
       0, without quotes (see tests/fixtures/years-counted-from-zero/content/_index.md), and
       SITE_WITH_A_KEY_FIGURE_SINCE_FALSE gives it as false, without quotes (see
       tests/fixtures/years-counted-from-a-no/content/_index.md), both without a value: TOML reads
       them as a number and a boolean, which a template reads as empty, though the person building
       the site did write a since. As for since given as 2009 or true, they must get a failure whose
       message names, on one same line, since, the value as they wrote it, and the format expected,
       YYYY-MM-DD, and not the message of a key figure whose value must start with a whole number,
       which would send them looking for a value they never meant to write. No Go template execution
       error may follow it. Both values, so that handling only one of them does not pass. */
    const cases = [
      { value: '0', valuePattern: /(?<!\d)0(?!\d)/, site: SITE_WITH_A_KEY_FIGURE_SINCE_ZERO },
      { value: 'false', valuePattern: /\bfalse\b/, site: SITE_WITH_A_KEY_FIGURE_SINCE_FALSE },
    ];
    for (const { value, valuePattern, site } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with since given as ${value} and no value, the site build should fail`).toBe(false);
      const messages = build.errors
        .split('\n')
        .filter((line) => /\bsince\b/.test(line) && valuePattern.test(line) && line.includes('YYYY-MM-DD'));
      expect(
        messages,
        `with since given as ${value} and no value, error messages that name since, ${value} and YYYY-MM-DD, in:\n${build.errors}`,
      ).not.toEqual([]);
      expect(
        build.errors,
        `with since given as ${value} and no value, the error should not ask for a value starting with a whole number`,
      ).not.toMatch(/\bwhole\s+number\b/);
      expect(
        build.errors,
        `with since given as ${value} and no value, no template execution error should follow the error message`,
      ).not.toMatch(TEMPLATE_EXECUTION_ERROR);
    }
  });

  test('a key figure’s since given as an empty text, with no value, makes the site build fail with the error message of a date not written YYYY-MM-DD, naming the key figure’s position, rather than the one of a value that must start with a whole number', () => {
    /* SITE_WITH_A_KEY_FIGURE_SINCE_AN_EMPTY_TEXT gives the since of its French home page's second
       key figure as an empty text, '', without a value (see
       tests/fixtures/years-counted-from-a-blank-text/content/_index.md): a template reads it as
       empty, though the person building the site did write a since. As for since given as 0 or
       false, they must get a failure whose message names, on one same line, since, the key
       figure's position, 2, and the format expected, YYYY-MM-DD — the value they wrote prints as
       nothing, so the line cannot name it — and not the message of a key figure whose value must
       start with a whole number, which would send them looking for a value they never meant to
       write. No Go template execution error may follow it. */
    const build = tryToBuildSite(SITE_WITH_A_KEY_FIGURE_SINCE_AN_EMPTY_TEXT);
    expect(build.succeeded, 'with since given as an empty text and no value, the site build should fail').toBe(false);
    const messages = build.errors
      .split('\n')
      .filter((line) => /\bsince\b/.test(line) && /(?<!\d)2(?!\d)/.test(line) && line.includes('YYYY-MM-DD'));
    expect(
      messages,
      `with since given as an empty text and no value, error messages that name since, the position 2 and YYYY-MM-DD, in:\n${build.errors}`,
    ).not.toEqual([]);
    expect(
      build.errors,
      'with since given as an empty text and no value, the error should not ask for a value starting with a whole number',
    ).not.toMatch(/\bwhole\s+number\b/);
    expect(
      build.errors,
      'with since given as an empty text and no value, no template execution error should follow the error message',
    ).not.toMatch(TEMPLATE_EXECUTION_ERROR);
  });

  test('a birthDate param given as a table, or a key figure’s since given as a list, rather than a date makes the site build fail with the error message of a date not written YYYY-MM-DD, without a template execution error after it', () => {
    /* SITE_WITH_A_BIRTH_DATE_GIVEN_AS_A_TABLE gives params.birthDate as { year = 1980 } (see
       tests/fixtures/born-on-a-table-of-fields/hugo.toml), which TOML reads as a table, and
       SITE_WITH_A_KEY_FIGURE_SINCE_A_LIST gives the since of a key figure on its French home page as
       [2009] (see tests/fixtures/years-counted-from-a-one-item-list/content/_index.md), which TOML
       reads as an array: neither texts, numbers, booleans nor dates. Rather than a failure in Go's
       date-parsing jargon, the person building the site must get, as for a date written as a number
       or a boolean, a failure whose message names, on one same line, the param and the format
       expected, YYYY-MM-DD, and no Go template execution error that would follow it and bury it in
       technical jargon. Both params, on the CV and on the home page, so that handling only one of
       them does not pass. */
    const cases = [
      { name: 'birthDate', shape: 'a table', site: SITE_WITH_A_BIRTH_DATE_GIVEN_AS_A_TABLE },
      { name: 'since', shape: 'a list', site: SITE_WITH_A_KEY_FIGURE_SINCE_A_LIST },
    ];
    for (const { name, shape, site } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with ${name} given as ${shape}, the site build should fail`).toBe(false);
      const messages = build.errors
        .split('\n')
        .filter((line) => new RegExp(`\\b${name}\\b`).test(line) && line.includes('YYYY-MM-DD'));
      expect(
        messages,
        `with ${name} given as ${shape}, error messages that name ${name} and YYYY-MM-DD, in:\n${build.errors}`,
      ).not.toEqual([]);
      expect(
        build.errors,
        `with ${name} given as ${shape}, no template execution error should follow the error message`,
      ).not.toMatch(TEMPLATE_EXECUTION_ERROR);
    }
  });

  test('a key figure’s since given as an empty list or an empty table, with a value or without one, makes the site build fail with the error message of a date not written YYYY-MM-DD, without a template execution error after it', () => {
    /* SITE_WITH_KEY_FIGURES_SINCE_AN_EMPTY_LIST_OR_TABLE gives, on its French home page, the since
       of its second and fourth key figures as an empty list, [], and of its third and fifth as an
       empty table, {}, the second and third with a value, the fourth and fifth without one (see
       tests/fixtures/years-counted-from-empty-brackets-or-braces/content/_index.md): a template
       reads an empty list or table as empty, though the person building the site did write a
       since. As for since given as a one-item list, they must get, for each of those key figures,
       a failure whose message names, on one same line, since, the key figure's position, counted
       from 1, and the format expected, YYYY-MM-DD, and no Go template execution error that would
       follow it and bury it in technical jargon. An empty list and an empty table, with a value and
       without one, so that handling only one of them does not pass. */
    const build = tryToBuildSite(SITE_WITH_KEY_FIGURES_SINCE_AN_EMPTY_LIST_OR_TABLE);
    expect(build.succeeded, 'with since given as an empty list or table, the site build should fail').toBe(false);
    const cases = [
      { position: 2, shape: 'an empty list, with a value' },
      { position: 3, shape: 'an empty table, with a value' },
      { position: 4, shape: 'an empty list, without a value' },
      { position: 5, shape: 'an empty table, without a value' },
    ];
    for (const { position, shape } of cases) {
      const messages = build.errors
        .split('\n')
        .filter(
          (line) =>
            /\bsince\b/.test(line) &&
            new RegExp(`\\bkey\\s+figure\\s+${position}\\b`).test(line) &&
            line.includes('YYYY-MM-DD'),
        );
      expect(
        messages,
        `with since given as ${shape}, error messages that name since, key figure ${position} and YYYY-MM-DD, in:\n${build.errors}`,
      ).not.toEqual([]);
    }
    expect(
      build.errors,
      'with since given as an empty list or table, no template execution error should follow the error messages',
    ).not.toMatch(TEMPLATE_EXECUTION_ERROR);
  });

  test('a birthDate param given as a time of day without a date makes the site build fail with the error message of a date not written YYYY-MM-DD, without a template execution error after it', () => {
    /* SITE_WITH_A_BIRTH_DATE_GIVEN_AS_A_TIME_OF_DAY gives params.birthDate as 07:32:00, without
       quotes (see tests/fixtures/born-at-a-time-of-day/hugo.toml), which TOML reads as a local time
       of day, with no date: neither a text, a number, a boolean, a table, a list nor a date. Rather
       than a failure in Go's date-parsing jargon, the person building the site must get, as for a
       date given as a table, a failure whose message names, on one same line, the param and the
       format expected, YYYY-MM-DD, and no Go template execution error that would follow it and bury
       it in technical jargon. */
    const build = tryToBuildSite(SITE_WITH_A_BIRTH_DATE_GIVEN_AS_A_TIME_OF_DAY);
    expect(build.succeeded, 'with birthDate given as a time of day, the site build should fail').toBe(false);
    const messages = build.errors
      .split('\n')
      .filter((line) => /\bbirthDate\b/.test(line) && line.includes('YYYY-MM-DD'));
    expect(
      messages,
      `with birthDate given as a time of day, error messages that name birthDate and YYYY-MM-DD, in:\n${build.errors}`,
    ).not.toEqual([]);
    expect(
      build.errors,
      'with birthDate given as a time of day, no template execution error should follow the error message',
    ).not.toMatch(TEMPLATE_EXECUTION_ERROR);
  });

  test('a birthDate param given as 0, or a careerStartDate param given as false, makes the site build fail with the error message of a date not written YYYY-MM-DD, naming the param and the value given, without a template execution error after it', () => {
    /* SITE_WITH_A_BIRTH_DATE_GIVEN_AS_ZERO gives params.birthDate as 0, without quotes (see
       tests/fixtures/born-on-nought/hugo.toml), and SITE_WITH_A_CAREER_START_DATE_GIVEN_AS_FALSE
       gives params.careerStartDate as false, without quotes (see
       tests/fixtures/career-started-on-a-no/hugo.toml): TOML reads them as a number and a boolean,
       which a template reads as empty, though the person building the site did write the param.
       Rather than a CV that silently leaves out the age or the years of experience, they must get,
       as for a birthDate given as 1980 or true, a failure whose message names, on one same line,
       the param, the value as they wrote it, and the format expected, YYYY-MM-DD, and no Go
       template execution error that would follow it and bury it in technical jargon. Both params,
       so that handling only one of them does not pass. */
    const cases = [
      {
        name: 'birthDate',
        value: '0',
        valuePattern: /(?<!\d)0(?!\d)/,
        site: SITE_WITH_A_BIRTH_DATE_GIVEN_AS_ZERO,
      },
      {
        name: 'careerStartDate',
        value: 'false',
        valuePattern: /\bfalse\b/,
        site: SITE_WITH_A_CAREER_START_DATE_GIVEN_AS_FALSE,
      },
    ];
    for (const { name, value, valuePattern, site } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with ${name} given as ${value}, the site build should fail`).toBe(false);
      const messages = build.errors
        .split('\n')
        .filter(
          (line) => new RegExp(`\\b${name}\\b`).test(line) && valuePattern.test(line) && line.includes('YYYY-MM-DD'),
        );
      expect(
        messages,
        `with ${name} given as ${value}, error messages that name ${name}, ${value} and YYYY-MM-DD, in:\n${build.errors}`,
      ).not.toEqual([]);
      expect(
        build.errors,
        `with ${name} given as ${value}, no template execution error should follow the error message`,
      ).not.toMatch(TEMPLATE_EXECUTION_ERROR);
    }
  });

  test('a CV page that still declares softSkills makes the site build fail with an error message that says to write them as a home page skill group with cvOnly = true, naming the CV page’s language, for a French and for an English CV', () => {
    /* tests/fixtures/cv-listing-its-qualities-itself/content (see
       SITE_WITH_CV_PAGES_DECLARING_SOFT_SKILLS) replaces the French and English CV pages with ones
       that still declare their soft skills in their front matter's params.softSkills list, where the
       theme now reads them from a skill group of the home page's background, with cvOnly = true.
       Rather than a CV that silently drops them, the person building the site must get, for each CV
       page, a failure whose message names, on one same line, softSkills, what to write instead — a
       skill group (or [[params.background.skills]]) with cvOnly = true — and the CV page's language,
       by its code (fr, en), as the other CV content errors do, whatever the rest of the wording. Both
       languages, so that a message naming a language written in the template does not pass. */
    const build = tryToBuildSite(SITE_WITH_CV_PAGES_DECLARING_SOFT_SKILLS);
    expect(build.succeeded, 'with CV pages declaring softSkills, the site build should fail').toBe(false);
    for (const language of ['fr', 'en']) {
      const messages = build.errors
        .split('\n')
        .filter(
          (line) =>
            /\bsoftSkills\b/.test(line) &&
            /\bcvOnly\s*=\s*true\b/.test(line) &&
            /\bskill\s+group|\bbackground\.skills\b/i.test(line) &&
            new RegExp(languageCodePattern(language), 'u').test(line),
        );
      expect(
        messages,
        `error messages that name softSkills, a skill group with cvOnly = true and the CV page's language, ${language}, in:\n${build.errors}`,
      ).not.toEqual([]);
    }
  });

  test('a CV page that declares softSkills empty, as an empty list or an empty text, makes the site build fail with the same error message as one that lists them, for a French and for an English CV', () => {
    /* tests/fixtures/cv-with-its-qualities-left-blank/content (see
       SITE_WITH_CV_PAGES_DECLARING_EMPTY_SOFT_SKILLS) replaces the French CV page with one whose
       params.softSkills is an empty list, [], and the English CV page with one whose
       params.softSkills is an empty text, ''. A key left empty still means its author has not moved
       to the new model, a home page skill group with cvOnly = true: rather than a build that
       silently succeeds, they must get, for each CV page, the failure a CV page listing its soft
       skills gets (see the test above), whose message names, on one same line, softSkills, a skill
       group (or [[params.background.skills]]) with cvOnly = true, and the CV page's language, by
       its code (fr, en). Both languages, each with a different empty value, so that handling only
       one of them, or a message naming a language written in the template, does not pass. */
    const build = tryToBuildSite(SITE_WITH_CV_PAGES_DECLARING_EMPTY_SOFT_SKILLS);
    expect(build.succeeded, 'with CV pages declaring an empty softSkills, the site build should fail').toBe(false);
    for (const { language, value } of [
      { language: 'fr', value: '[]' },
      { language: 'en', value: "''" },
    ]) {
      const messages = build.errors
        .split('\n')
        .filter(
          (line) =>
            /\bsoftSkills\b/.test(line) &&
            /\bcvOnly\s*=\s*true\b/.test(line) &&
            /\bskill\s+group|\bbackground\.skills\b/i.test(line) &&
            new RegExp(languageCodePattern(language), 'u').test(line),
        );
      expect(
        messages,
        `with softSkills = ${value} on the CV page in ${language}, error messages that name softSkills, a skill group with cvOnly = true and the CV page's language, ${language}, in:\n${build.errors}`,
      ).not.toEqual([]);
    }
  });

  test('a CV page whose education is written as a text rather than a list, or whose education entries are written as tables rather than texts, makes the site build fail with an error message that says so, from the CV, and names the CV page’s language, without a template execution error after it, for a French and for an English CV', () => {
    /* tests/fixtures/diplomas-as-prose-in-french-and-tables-in-english/content (see
       SITE_WITH_A_FRENCH_CV_EDUCATION_AS_A_TEXT_AND_AN_ENGLISH_ONE_AS_TABLES) replaces the French CV
       page with one whose params.education is a single text rather than a list, and the English CV
       page with one whose params.education is a list of tables, [[params.education]], rather than
       of texts; tests/fixtures/diplomas-as-tables-in-french-and-prose-in-english/content (see
       SITE_WITH_A_FRENCH_CV_EDUCATION_AS_TABLES_AND_AN_ENGLISH_ONE_AS_A_TEXT) makes the same
       mistakes the other way round. The CV would show anything but the entries: rather than that,
       the person building the site must get, for each CV page, a failure whose message says, on
       one same line, that it comes from the CV ("cv:", not "background:", since the home page's
       background is well written), that the education must be a list, or that its entries must be
       texts, and the CV page's language, by its code (fr, en), as the other CV content errors do,
       whatever the rest of the wording; and no Go template execution error that would follow it and
       bury it in technical jargon. Each mistake in both languages, so that a message naming a
       language written in the template does not pass. */
    const mustBeAList = { problem: 'the education must be a list', pattern: /\bcv:.*\beducation\b.*\blist\b/ };
    const mustBeTexts = {
      problem: 'the education entries must be texts',
      pattern: /\bcv:.*\beducation\b.*\btexts?\b/,
    };
    const cases = [
      {
        name: 'a French CV education written as a text and an English one as tables',
        site: SITE_WITH_A_FRENCH_CV_EDUCATION_AS_A_TEXT_AND_AN_ENGLISH_ONE_AS_TABLES,
        errors: [
          { ...mustBeAList, language: 'fr' },
          { ...mustBeTexts, language: 'en' },
        ],
      },
      {
        name: 'a French CV education written as tables and an English one as a text',
        site: SITE_WITH_A_FRENCH_CV_EDUCATION_AS_TABLES_AND_AN_ENGLISH_ONE_AS_A_TEXT,
        errors: [
          { ...mustBeTexts, language: 'fr' },
          { ...mustBeAList, language: 'en' },
        ],
      },
    ];
    for (const { name, site, errors } of cases) {
      const build = tryToBuildSite(site);
      expect(build.succeeded, `with ${name}, the site build should fail`).toBe(false);
      for (const { problem, pattern, language } of errors) {
        const messages = build.errors
          .split('\n')
          .filter((line) => pattern.test(line) && new RegExp(languageCodePattern(language), 'u').test(line));
        expect(
          messages,
          `with ${name}, error messages from the CV that say ${problem} and name the CV page's language, ${language}, in:\n${build.errors}`,
        ).not.toEqual([]);
      }
      expect(build.errors, `with ${name}, no template execution error should follow the error messages`).not.toMatch(
        TEMPLATE_EXECUTION_ERROR,
      );
    }
  });
});
