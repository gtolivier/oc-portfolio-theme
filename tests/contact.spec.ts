import { test, expect, type Locator, type Page } from '@playwright/test';
import {
  SITE_WITHOUT_HERO,
  SITE_WITH_ANOTHER_CONTACT_INTRO,
  SITE_WITHOUT_CONTACT_ACTION,
  SITE_WITH_PROJECTS_AND_CONTACT_WITHOUT_BACKGROUND,
  SITE_WITH_BACKGROUND_AND_CONTACT_WITHOUT_PROJECTS,
  SITE_WITH_OTHER_CONTACT_DETAILS,
  SITE_WITH_OTHER_PROFILES,
  SITE_WITHOUT_PROFILES,
  SITE_WITH_A_PHONE_NUMBER_WITH_TRUNK_PREFIX_AND_NON_BREAKING_SPACES,
  SITE_WITHOUT_PERSONAL_DETAILS,
  buildSite,
  removeDirectory,
  serveSite,
} from './helpers/built-site';
import { textContrast } from './helpers/colors';
import { settledScrollPosition } from './helpers/scroll';
import { displayedText } from './helpers/text-on-screen';

/* The contact section of a home page, in its main content: a region named by its title. */
function contactSection(page: Page): Locator {
  return page.getByRole('main').getByRole('region', { name: 'Contact', exact: true });
}

/* The addresses the links of `section` lead to, in document order. */
function linkAddresses(section: Locator): Promise<string[]> {
  return section.getByRole('link').evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
}

/* The intro the example site's French home page declares for its contact section
   (exampleSite/content/_index.fr.md, [params.contact] table, intro key): a fictional clockmaker's. */
const CONTACT_INTRO =
  'Disponible pour de nouvelles restaurations, à l’atelier ou à domicile. Parlons de votre pendule.';

test('on the French home page, a section "Contact" with the anchor #contact comes right after the section "Parcours" and shows the intro the home page declares', async ({
  page,
}) => {
  await page.goto('/fr/');
  const main = page.getByRole('main');
  const background = main.getByRole('region', { name: 'Parcours', exact: true });
  const section = contactSection(page);
  await expect(background).toHaveCount(1);
  await expect(section).toHaveCount(1);
  /* Right after: among the regions of the main content, in document order and leaving out those
     nested in the background section, the one that follows the background section is "Contact". */
  const regions = await main.getByRole('region').elementHandles();
  const backgroundElement = await background.elementHandle();
  const contactElement = await section.elementHandle();
  const order = await page.evaluate(
    ([list, backgroundRegion, contactRegion]) => {
      const outer = list.filter((region) => region === backgroundRegion || !backgroundRegion.contains(region));
      const next = outer[outer.indexOf(backgroundRegion) + 1];
      return { backgroundFound: outer.includes(backgroundRegion), nextIsContact: next === contactRegion };
    },
    [regions, backgroundElement!, contactElement!] as const,
  );
  expect(order.backgroundFound, 'the background section is a region of the main content').toBe(true);
  expect(order.nextIsContact, 'the region right after "Parcours" is "Contact"').toBe(true);
  /* The intro the home page declares, shown in the section. */
  await expect(section.getByText(CONTACT_INTRO)).toBeVisible();
  /* The anchor: opening the home page at #contact, as the menu and the hero's button do, brings
     the section into view. */
  await page.goto('/fr/#contact');
  await expect(section).toBeInViewport();
});

test('on the French home page, the section "Contact" shows the site’s email param in plain text, as a mailto: link to that address', async ({
  page,
}) => {
  /* The address comes from params.email in exampleSite/hugo.toml, the site's own address. */
  const email = 'jean@example.org';
  await page.goto('/fr/');
  const section = contactSection(page);
  await expect(section).toHaveCount(1);
  /* Readable as it is: the address itself, shown in the section. */
  await expect(section.getByText(email, { exact: true })).toBeVisible();
  /* A link that writes to the address, the address as its text. */
  const emailLink = section.getByRole('link', { name: email, exact: true });
  await expect(emailLink).toBeVisible();
  await expect(emailLink).toHaveAttribute('href', `mailto:${email}`);
});

test('on the French home page, the section "Contact" shows the site’s phone param as written, as a tel: link to the number without its spaces', async ({
  page,
}) => {
  /* The number comes from params.phone in exampleSite/hugo.toml, a fictional number written with
     spaces. */
  const phone = '+33 1 99 00 12 34';
  await page.goto('/fr/');
  const section = contactSection(page);
  await expect(section).toHaveCount(1);
  /* Readable as written: the number with its spaces, shown in the section. */
  await expect(section.getByText(phone, { exact: true })).toBeVisible();
  /* A link that calls the number, the number as written as its text, the spaces left out of its
     address. */
  const phoneLink = section.getByRole('link', { name: phone, exact: true });
  await expect(phoneLink).toBeVisible();
  await expect(phoneLink).toHaveAttribute('href', 'tel:+33199001234');
});

test('on the French home page, the section "Contact" shows, below the e-mail address, one link per entry of the site’s profiles param, in its order, named by its name and leading to its url', async ({
  page,
}) => {
  /* The entries of params.profiles in exampleSite/hugo.toml, in their order: fictional accounts, on
     reserved example domains. */
  const profiles = [
    { name: 'LinkedIn', url: 'https://www.linkedin.example/in/jean-exemple' },
    { name: 'GitHub', url: 'https://github.example/jean-exemple' },
    { name: 'GitHub (atelier)', url: 'https://github.example/atelier-exemple' },
  ];
  const email = 'jean@example.org';
  await page.goto('/fr/');
  const section = contactSection(page);
  await expect(section).toHaveCount(1);
  const emailLink = section.getByRole('link', { name: email, exact: true });
  await expect(emailLink).toBeVisible();
  const emailBox = (await emailLink.boundingBox())!;
  /* Each entry: a link named by its name, leading to its url, below the e-mail address. */
  for (const { name, url } of profiles) {
    const link = section.getByRole('link', { name, exact: true });
    await expect(link, `link named "${name}"`).toBeVisible();
    await expect(link, `link named "${name}"`).toHaveAttribute('href', url);
    const box = (await link.boundingBox())!;
    expect(box.y, `top of the link "${name}", against the bottom of the e-mail link`).toBeGreaterThanOrEqual(
      emailBox.y + emailBox.height,
    );
  }
  /* One link per entry, in the param's order: the section's links to the entries' urls, in
     document order. */
  const urls = profiles.map(({ url }) => url);
  const linkedUrls = await linkAddresses(section);
  expect(linkedUrls.filter((href) => urls.includes(href))).toEqual(urls);
});

test('on the paper of the French home page and on the ink of a French project page, the e-mail address, the phone number and the profile links of the section "Contact" contrast at least 4.5:1 with the section’s background', async ({
  page,
}) => {
  /* The site's params.email, params.phone and params.profiles names, in exampleSite/hugo.toml. */
  const names = ['jean@example.org', '+33 1 99 00 12 34', 'LinkedIn', 'GitHub', 'GitHub (atelier)'];
  /* The home page's section is on paper; regulateur-noyer's, a project page's, on ink. */
  for (const address of ['/fr/', '/fr/realisations/regulateur-noyer/']) {
    await page.goto(address);
    const section = contactSection(page);
    await expect(section, `contact section on ${address}`).toHaveCount(1);
    for (const name of names) {
      const link = section.getByRole('link', { name, exact: true });
      await expect(link, `link "${name}" on ${address}`).toBeVisible();
      /* WCAG AA for normal text: 4.5:1. */
      const { color, ratio } = await textContrast(link);
      expect
        .soft(ratio, `on ${address}, contrast of the link "${name}" (${color}) with the section’s background`)
        .toBeGreaterThanOrEqual(4.5);
    }
  }
});

test('on the French home page, the heading of the section "Contact" shows the section number "03 //" before its title, while assistive technologies get the title alone', async ({
  page,
}) => {
  await page.goto('/fr/');
  const section = contactSection(page);
  const heading = section.getByRole('heading', { level: 2 });
  await expect(heading).toBeVisible();
  /* On screen: the decorative number, then the title, and nothing else, whether the number is
     text in the page or generated by the stylesheet (the title's case left to the stylesheet). */
  await expect.poll(() => displayedText(heading), 'text displayed by the heading').toMatch(/^03 ?\/\/ ?Contact$/i);
  /* For assistive technologies: the title alone, for the heading and the region it names. */
  await expect(heading).toHaveAccessibleName('Contact');
  await expect(section).toHaveAccessibleName('Contact');
});

/* Checks that `heading` lies below the sticky header, not hidden under it, where the page stops:
   during a smooth scroll, the heading comes up from below and would pass on the way. */
async function expectBelowStickyHeader(page: Page, heading: Locator): Promise<void> {
  await settledScrollPosition(page);
  const headerBox = (await page.locator('header').boundingBox())!;
  const headingBox = (await heading.boundingBox())!;
  expect(
    headingBox.y - (headerBox.y + headerBox.height),
    'gap between the bottom of the header and the top of the heading',
  ).toBeGreaterThanOrEqual(0);
}

test('on the French home page, the header menu’s "Contact" link brings the heading of the section "Contact" fully into view, below the sticky header', async ({
  page,
}) => {
  await page.goto('/fr/');
  const heading = contactSection(page).getByRole('heading', { level: 2 });
  await expect(heading).toHaveCount(1);
  /* Below the first screen on load, so that the link has to bring it into view. */
  await expect(heading).not.toBeInViewport();
  await page.locator('header nav').getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(heading, 'the heading is fully in view').toBeInViewport({ ratio: 1 });
  await expectBelowStickyHeader(page, heading);
});

/* The window, as the page holds the scroll positions it records. */
type WindowWithScrollSamples = Window & { scrollSamples: number[] };

/* Starts recording the window's scroll positions, by the page itself at every scroll event and
   every animation frame, for the rest of the test; returns the position recording starts at. Once
   the fonts have loaded: a font swapped in later would reflow the page and move the window
   without any scroll animation.
   Before recording, the window goes through the whole page once, instantly, a screen at a time,
   then back where it was. The first time a page is scrolled through, a busy browser can take
   longer to draw each frame than a smooth scroll lasts (WebKit on a loaded Linux machine), and
   the whole scroll then happens between two frames: the page would never show a position on the
   way, nor could the test see one. */
function startRecordingScrollPositions(page: Page): Promise<number> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    const start = window.scrollY;
    for (let top = 0; top < document.documentElement.scrollHeight; top += window.innerHeight) {
      window.scrollTo({ top, behavior: 'instant' });
      await nextFrame();
      await nextFrame();
    }
    window.scrollTo({ top: start, behavior: 'instant' });
    /* A moment for the browser to finish drawing, before the scroll under test. */
    await new Promise((resolve) => setTimeout(resolve, 500));
    const samples: number[] = [];
    (window as unknown as WindowWithScrollSamples).scrollSamples = samples;
    window.addEventListener('scroll', () => samples.push(window.scrollY), { passive: true });
    const sampleEachFrame = () => {
      samples.push(window.scrollY);
      requestAnimationFrame(sampleEachFrame);
    };
    requestAnimationFrame(sampleEachFrame);
    return window.scrollY;
  });
}

/* The scroll positions recorded since startRecordingScrollPositions. */
function recordedScrollPositions(page: Page): Promise<number[]> {
  return page.evaluate(() => (window as unknown as WindowWithScrollSamples).scrollSamples);
}

test('without a reduced-motion preference, on the French home page, the header menu’s "Contact" link scrolls the page progressively, passing through positions between its start and its end, and still brings the heading of the section "Contact" fully into view, below the sticky header', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/fr/');
  const heading = contactSection(page).getByRole('heading', { level: 2 });
  await expect(heading).toHaveCount(1);
  await expect(heading).not.toBeInViewport();
  const start = await startRecordingScrollPositions(page);
  await page.locator('header nav').getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(heading, 'the heading is fully in view').toBeInViewport({ ratio: 1 });
  /* Read once the heading is in view: a frame drawn slowly early in the scroll would pass for a
     stop. */
  const end = await settledScrollPosition(page);
  await expectBelowStickyHeader(page, heading);
  expect(end, 'the window has moved down to the section').toBeGreaterThan(start);
  const samples = await recordedScrollPositions(page);
  const between = samples.filter((position) => position > start && position < end);
  expect(
    between.length,
    `scroll positions strictly between ${start} and ${end}, among: ${JSON.stringify([...new Set(samples)])}`,
  ).toBeGreaterThan(0);
});

test('under prefers-reduced-motion: reduce, on the French home page, the header menu’s "Contact" link jumps straight to the section "Contact", through no position between its start and its end, and still brings its heading fully into view, below the sticky header', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/fr/');
  const heading = contactSection(page).getByRole('heading', { level: 2 });
  await expect(heading).toHaveCount(1);
  await expect(heading).not.toBeInViewport();
  const start = await startRecordingScrollPositions(page);
  await page.locator('header nav').getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(heading, 'the heading is fully in view').toBeInViewport({ ratio: 1 });
  const end = await settledScrollPosition(page);
  await expectBelowStickyHeader(page, heading);
  expect(end, 'the window has moved down to the section').toBeGreaterThan(start);
  const samples = await recordedScrollPositions(page);
  const between = samples.filter((position) => position > start && position < end);
  expect(
    between,
    `scroll positions strictly between ${start} and ${end}, among: ${JSON.stringify([...new Set(samples)])}`,
  ).toEqual([]);
});

test('the section "Contact" of the home page, of the work list and of a project page holds no form and no text field, and a site without the contactAction site param builds and shows its section "Contact"', async ({
  page,
  context,
}) => {
  /* On the example site, in French: the home page, the work list and regulateur-noyer, a project
     page, each end with a contact section; none of them offers a form to fill in. */
  for (const address of ['/fr/', '/fr/realisations/', '/fr/realisations/regulateur-noyer/']) {
    await page.goto(address);
    const section = contactSection(page);
    await expect(section, `contact section on ${address}`).toHaveCount(1);
    await expect(section.getByRole('form'), `form in the contact section on ${address}`).toHaveCount(0);
    await expect(section.getByRole('textbox'), `text fields in the contact section on ${address}`).toHaveCount(0);
  }
  /* tests/fixtures/without-contact-action declares contactAction empty, while the example site's
     home pages declare contact params: the site still builds, and its French home page shows its
     contact section. */
  const siteDirectory = buildSite(SITE_WITHOUT_CONTACT_ACTION);
  try {
    await serveSite(context, SITE_WITHOUT_CONTACT_ACTION, siteDirectory);
    await page.goto(`${SITE_WITHOUT_CONTACT_ACTION.origin}/fr/`);
    await expect(contactSection(page), 'contact section on a site without contactAction').toBeVisible();
    await expect(contactSection(page).getByText(CONTACT_INTRO), 'its intro').toBeVisible();
  } finally {
    removeDirectory(siteDirectory);
  }
});

/* The intro tests/fixtures/other-contact/content/_index.md declares for its contact section: a
   fictional bookbinder's. */
const OTHER_CONTACT_INTRO =
  'Ouverte aux commandes de reliure sur mesure, du carnet au registre. Écrivez-moi pour un devis.';

test.describe('home page of another site, with another contact intro', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITH_ANOTHER_CONTACT_INTRO);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('on the French home page of another site, the section "Contact" shows the intro that site declares, and not the example site’s', async ({
    page,
    context,
  }) => {
    await serveSite(context, SITE_WITH_ANOTHER_CONTACT_INTRO, siteDirectory);
    await page.goto(`${SITE_WITH_ANOTHER_CONTACT_INTRO.origin}/fr/`);
    const section = contactSection(page);
    await expect(section).toBeVisible();
    await expect(section.getByText(OTHER_CONTACT_INTRO)).toBeVisible();
    await expect(section.getByText(CONTACT_INTRO), 'the example site’s intro').toHaveCount(0);
  });

  test('on a home page with neither featured projects nor the section "Parcours", the heading of the section "Contact", the only numbered section, shows the section number "01 //" before its title', async ({
    page,
    context,
  }) => {
    await serveSite(context, SITE_WITH_ANOTHER_CONTACT_INTRO, siteDirectory);
    await page.goto(`${SITE_WITH_ANOTHER_CONTACT_INTRO.origin}/fr/`);
    const main = page.getByRole('main');
    /* tests/fixtures/other-contact/content/_index.md declares a contact intro, and neither featured
       projects nor a background: the main content holds one section, "Contact". */
    const section = contactSection(page);
    await expect(section).toBeVisible();
    await expect(main.getByRole('region', { name: 'Réalisations sélectionnées' })).toHaveCount(0);
    await expect(main.getByRole('region', { name: 'Parcours' })).toHaveCount(0);
    await expect(main.getByRole('region')).toHaveCount(1);
    /* On screen: the first number, then the title (its case left to the stylesheet); for assistive
       technologies, the title alone. */
    const heading = section.getByRole('heading', { level: 2 });
    await expect.poll(() => displayedText(heading), 'text displayed by the heading').toMatch(/^01 ?\/\/ ?Contact$/i);
    await expect(heading).toHaveAccessibleName('Contact');
  });
});

test.describe('home page of another site, without contact params', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITHOUT_HERO);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('a home page whose front matter declares no contact params shows no section "Contact", no #contact anchor and none of the example site’s intro', async ({
    page,
    context,
  }) => {
    await serveSite(context, SITE_WITHOUT_HERO, siteDirectory);
    await page.goto(`${SITE_WITHOUT_HERO.origin}/fr/`);
    /* tests/fixtures/without-hero/content/_index.md declares no [params.contact]: its text is
       displayed… */
    const main = page.getByRole('main');
    await expect(main.getByText('Accueil fictif sans hero')).toBeVisible();
    /* …with no contact section, no element to land on at #contact, and not the example site's intro. */
    await expect(contactSection(page)).toHaveCount(0);
    await expect(page.locator('#contact')).toHaveCount(0);
    await expect(page.getByText(CONTACT_INTRO)).toHaveCount(0);
  });
});

test.describe('home page of another site, with featured projects and a contact section but no background', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITH_PROJECTS_AND_CONTACT_WITHOUT_BACKGROUND);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('on a home page without the background section, the heading of the section "Contact", right after the featured projects, shows the section number "02 //" before its title', async ({
    page,
    context,
  }) => {
    await serveSite(context, SITE_WITH_PROJECTS_AND_CONTACT_WITHOUT_BACKGROUND, siteDirectory);
    await page.goto(`${SITE_WITH_PROJECTS_AND_CONTACT_WITHOUT_BACKGROUND.origin}/fr/`);
    const main = page.getByRole('main');
    /* tests/fixtures/work-and-contact-without-background/content/_index.md declares featured
       projects and a contact intro, and no background: the main content holds two sections, the
       featured projects, then "Contact". */
    const section = contactSection(page);
    await expect(section).toBeVisible();
    await expect(main.getByRole('region', { name: 'Parcours' })).toHaveCount(0);
    await expect(main.getByRole('region')).toHaveCount(2);
    await expect(main.getByRole('region').last()).toHaveAccessibleName('Contact');
    /* On screen: the next number after the featured projects' "01 //", then the title (its case
       left to the stylesheet); for assistive technologies, the title alone. */
    const heading = section.getByRole('heading', { level: 2 });
    await expect.poll(() => displayedText(heading), 'text displayed by the heading').toMatch(/^02 ?\/\/ ?Contact$/i);
    await expect(heading).toHaveAccessibleName('Contact');
  });
});

test.describe('home page of another site, with a background and a contact section but no featured projects', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITH_BACKGROUND_AND_CONTACT_WITHOUT_PROJECTS);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('on a home page without featured projects, the heading of the section "Contact", right after the section "Parcours", shows the section number "02 //" before its title', async ({
    page,
    context,
  }) => {
    await serveSite(context, SITE_WITH_BACKGROUND_AND_CONTACT_WITHOUT_PROJECTS, siteDirectory);
    await page.goto(`${SITE_WITH_BACKGROUND_AND_CONTACT_WITHOUT_PROJECTS.origin}/fr/`);
    const main = page.getByRole('main');
    /* tests/fixtures/background-and-contact-without-work/content/_index.md declares a background
       and a contact intro, and no featured projects: the main content holds two sections, "Parcours",
       then "Contact". */
    const section = contactSection(page);
    await expect(section).toBeVisible();
    await expect(main.getByRole('region', { name: 'Réalisations sélectionnées' })).toHaveCount(0);
    await expect(main.getByRole('region')).toHaveCount(2);
    await expect(main.getByRole('region').first()).toHaveAccessibleName('Parcours');
    await expect(main.getByRole('region').last()).toHaveAccessibleName('Contact');
    /* On screen: the next number after the background's "01 //", then the title (its case left to
       the stylesheet); for assistive technologies, the title alone. */
    const heading = section.getByRole('heading', { level: 2 });
    await expect.poll(() => displayedText(heading), 'text displayed by the heading').toMatch(/^02 ?\/\/ ?Contact$/i);
    await expect(heading).toHaveAccessibleName('Contact');
  });
});

test.describe('home page of another site, with another email param', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITH_OTHER_CONTACT_DETAILS);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('on the French home page of another site, the section "Contact" shows the email param that site declares, as a mailto: link to that address, and not the example site’s', async ({
    page,
    context,
  }) => {
    /* tests/fixtures/other-cv-contact/hugo.toml sets params.email to another address than the
       example site's 'jean@example.org'; the home pages, with their contact intro, are still the
       example site's. */
    const email = 'camille@example.net';
    const exampleSiteEmail = 'jean@example.org';
    await serveSite(context, SITE_WITH_OTHER_CONTACT_DETAILS, siteDirectory);
    await page.goto(`${SITE_WITH_OTHER_CONTACT_DETAILS.origin}/fr/`);
    const section = contactSection(page);
    await expect(section).toBeVisible();
    await expect(section.getByText(email, { exact: true })).toBeVisible();
    const emailLink = section.getByRole('link', { name: email, exact: true });
    await expect(emailLink).toBeVisible();
    await expect(emailLink).toHaveAttribute('href', `mailto:${email}`);
    /* Nowhere in the section: neither the example site's address nor a link to it. */
    await expect(section.getByText(exampleSiteEmail), 'the example site’s address').toHaveCount(0);
    await expect(
      section.locator(`a[href="mailto:${exampleSiteEmail}"]`),
      'a link to the example site’s address',
    ).toHaveCount(0);
  });
});

test.describe('home page of another site, with other profiles', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITH_OTHER_PROFILES);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('on the French home page of another site with other profiles, the section "Contact" shows one link per entry of that site’s profiles param, named by its name and leading to its url, and none of the example site’s', async ({
    page,
    context,
  }) => {
    /* tests/fixtures/other-profiles/hugo.toml replaces params.profiles with two other fictional
       accounts, on reserved example domains; the home pages, with their contact intro, are still the
       example site's. */
    const profiles = [
      { name: 'Mastodon', url: 'https://social.example.net/@camille-fiction' },
      { name: 'Codeberg', url: 'https://codeberg.example/camille-fiction' },
    ];
    /* The entries of params.profiles in exampleSite/hugo.toml. */
    const exampleSiteProfiles = [
      { name: 'LinkedIn', url: 'https://www.linkedin.example/in/jean-exemple' },
      { name: 'GitHub', url: 'https://github.example/jean-exemple' },
      { name: 'GitHub (atelier)', url: 'https://github.example/atelier-exemple' },
    ];
    await serveSite(context, SITE_WITH_OTHER_PROFILES, siteDirectory);
    await page.goto(`${SITE_WITH_OTHER_PROFILES.origin}/fr/`);
    const section = contactSection(page);
    await expect(section).toBeVisible();
    for (const { name, url } of profiles) {
      const link = section.getByRole('link', { name, exact: true });
      await expect(link, `link named "${name}"`).toBeVisible();
      await expect(link, `link named "${name}"`).toHaveAttribute('href', url);
    }
    /* Nowhere in the section: neither a link named after one of the example site's profiles, nor a
       link to one of their urls. */
    for (const { name, url } of exampleSiteProfiles) {
      await expect(section.getByRole('link', { name, exact: true }), `link named "${name}"`).toHaveCount(0);
      await expect(section.locator(`a[href="${url}"]`), `link to ${url}`).toHaveCount(0);
    }
  });
});

test.describe('home page of another site, without profiles', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITHOUT_PROFILES);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('on the French home page of a site without the profiles param, the section "Contact" still shows, with no profile link and no empty list', async ({
    page,
    context,
  }) => {
    /* tests/fixtures/without-profiles/hugo.toml empties params.profiles, the closest to a site that
       declares none; its French home page keeps the example site's contact intro, e-mail address and
       phone number. */
    const site = SITE_WITHOUT_PROFILES;
    await serveSite(context, site, siteDirectory);
    await page.goto(`${site.origin}/fr/`);
    const section = contactSection(page);
    await expect(section).toBeVisible();
    await expect(section.getByText(CONTACT_INTRO), 'its intro').toBeVisible();
    /* The section's links are the e-mail address and the phone number alone: no profile link. */
    const hrefs = await linkAddresses(section);
    expect(
      hrefs.filter((href) => !href.startsWith('mailto:') && !href.startsWith('tel:')),
      'links in the section other than the e-mail address and the phone number',
    ).toEqual([]);
    /* No list exposed to assistive technologies, not even an empty one. */
    await expect(section.getByRole('list'), 'lists in the section').toHaveCount(0);
  });
});

test.describe('home page of another site, with a phone param written with its trunk prefix and non-breaking spaces', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITH_A_PHONE_NUMBER_WITH_TRUNK_PREFIX_AND_NON_BREAKING_SPACES);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('on the French home page of another site whose phone param has the trunk prefix "(0)" and non-breaking spaces, the section "Contact" shows the number as written, as a tel: link that leaves out the "(0)" and every space, as the CV does', async ({
    page,
    context,
  }) => {
    /* tests/fixtures/phone-with-trunk-prefix-and-non-breaking-spaces/hugo.toml sets params.phone to a
       fictional number written with the French trunk prefix, 0, in brackets after the country code,
       non-breaking spaces (U+00A0) and narrow non-breaking spaces (U+202F), and no ordinary space; the
       home pages, with their contact intro, are still the example site's. */
    const site = SITE_WITH_A_PHONE_NUMBER_WITH_TRUNK_PREFIX_AND_NON_BREAKING_SPACES;
    /* The number as the fixture writes it, its spaces as escapes. */
    const phone = '+33\u00A0(0)1\u00A099\u202F00\u202F24\u202F68';
    await serveSite(context, site, siteDirectory);
    await page.goto(`${site.origin}/fr/`);
    const section = contactSection(page);
    await expect(section).toBeVisible();
    const phoneLink = section.getByRole('link', { name: phone, exact: true });
    await expect(phoneLink).toBeVisible();
    /* The number as written as its text, its trunk prefix, brackets and non-breaking spaces kept. */
    await expect(phoneLink).toHaveJSProperty('textContent', phone);
    /* A link that calls the number in its international form, without the trunk prefix, its brackets
       nor any space in its address. */
    await expect(phoneLink).toHaveAttribute('href', 'tel:+33199002468');
  });
});

test.describe('home page of another site, with an empty phone param', () => {
  let siteDirectory: string;
  test.beforeAll(() => {
    siteDirectory = buildSite(SITE_WITHOUT_PERSONAL_DETAILS);
  });
  test.afterAll(() => {
    removeDirectory(siteDirectory);
  });

  test('on the French home page of a site whose phone param is empty, the section "Contact" still shows, with no tel: link in it', async ({
    page,
    context,
  }) => {
    /* tests/fixtures/cv-without-personal-details/hugo.toml sets params.phone to an empty text, the
       closest to a site that declares no phone number; its French home page keeps the example site's
       contact intro. */
    const site = SITE_WITHOUT_PERSONAL_DETAILS;
    await serveSite(context, site, siteDirectory);
    await page.goto(`${site.origin}/fr/`);
    const section = contactSection(page);
    await expect(section).toBeVisible();
    await expect(section.getByText(CONTACT_INTRO), 'its intro').toBeVisible();
    /* No link that calls a number, not even an empty one. */
    await expect(section.locator('a[href^="tel:"]'), 'tel: links in the section').toHaveCount(0);
  });
});
