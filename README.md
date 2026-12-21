# oc-portfolio-theme

A Hugo theme for a freelance developer's portfolio, in French and English:
a home page with a hero, a client band, featured work, a background section
and a contact section; a work list split into engagements and projects; a case
study page per entry; and a printable CV built from the same content. It is
the theme of Olivier Charvoz's portfolio, whose content lives in a separate,
private repository.

**Developed since 2026.**

## Example site

`exampleSite/` is a bilingual demo site (French by default, English) about
an imaginary clockmaker. Its content is fictional. The tests run against it,
and it shows most of the front matter parameters described below:

- `exampleSite/hugo.toml`: the site configuration;
- `exampleSite/content/_index.*.md`: the home page;
- `exampleSite/content/work/`: the work list and its entries, one of them a
  page bundle with images and logos (`horloge-astronomique/`);
- `exampleSite/content/cv/`: the CV page.

```sh
npm run dev
```

serves it at http://localhost:1313/.

## Contents

- `hugo.toml`: the module's configuration — the minimum Hugo version and
  the `condensed` output format of the CV.
- `layouts/`: the Hugo templates — home page, work list (`section.html`),
  work entry (`page.html`), CV (`cv/`), error page and partials.
- `assets/css/`: the styles, mobile first (`main.css`, `base.css`, and
  `cv.css` for the CV).
- `assets/js/`: the TypeScript enhancements, such as the hero and card
  patterns, the text decoding, the key figures and the client band,
  compiled by Hugo with `js.Build`.
  The content reads without JavaScript.
- `i18n/`: the interface strings, in French (`fr.toml`) and English
  (`en.toml`).
- `static/fonts/`: the IBM Plex font files and their licenses.
- `archetypes/`: the default front matter of a new page.
- `exampleSite/`: the demo site (see above).
- `tests/`: the Playwright end-to-end tests, run against the example site.
- `scripts/fonts.mjs`: copies the font files from `node_modules/` to
  `static/fonts/`.
- `AGENTS.md`: the working rules of the repository (test-driven
  development, test granularity, pull requests).

## Tech stack

- Hugo 0.158.0 or later; the standard edition is enough, extended is not
  required; the CI pins
  0.168.0.
- Go templates, plain CSS, TypeScript compiled by Hugo (no bundler, no npm
  needed by a site that uses the theme).
- IBM Plex Sans and IBM Plex Mono, self-hosted.
- Playwright for the tests, on Chromium, Firefox and WebKit, desktop and
  mobile; Prettier for formatting; GitHub Actions for the CI.

## Installation

The theme is written for its author's own site, which imports it as a Hugo
module; these steps describe that setup and grant no right to use the theme
(see [License](#license)). A Hugo module needs Go and Git installed. In the
site's folder:

```sh
hugo mod init <site-module-path>
```

then, in the site's `hugo.toml`:

```toml
[module]
  [[module.imports]]
    path = 'github.com/gtolivier/oc-portfolio-theme'
```

`hugo mod get -u github.com/gtolivier/oc-portfolio-theme` updates it. To
work on the theme from a local clone, a `replacements` setting points the
module at it, as `exampleSite/hugo.toml` does.

The interface strings exist in French and English only: a site in another
language needs its own `i18n/` file.

## Site configuration

In `hugo.toml`:

| Key                                    | Role                                                                                                                                                                   |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[params] author`                      | The name shown in the hero, the footer, the CV header and above the title of a section page. Required by the hero.                                                     |
| `[params] initials`                    | A list of letters drawn by the header and footer logo.                                                                                                                 |
| `[params] workSection`                 | The section that holds the work entries. Defaults to `work`.                                                                                                           |
| `[params] birthDate`                   | The author's birth date: the CV's contact list starts with the age.                                                                                                    |
| `[params] careerStartDate`             | The start of the author's career: the CV's header shows the years of experience after the hero title.                                                                  |
| `[params] phone`                       | A phone number, shown as written, as a `tel:` link without its spaces nor a `(0)` trunk prefix.                                                                        |
| `[params] email`                       | An e-mail address, shown as a `mailto:` link.                                                                                                                          |
| `[params] profiles`                    | Online profiles, as `{ name = …, url = … }` tables: links named by `name`, leading to `url` as written: a full address, with its scheme (`https://…`), in their order. |
| `[params] website`                     | A website, linked from the CV, shown without its scheme nor final slash; without a scheme, it opens over HTTPS.                                                        |
| `[languages.<lang>.params] footerNote` | A short line in the footer and above the title of a section page, per language.                                                                                        |
| `[[languages.<lang>.menus.main]]`      | The header menu, per language (`name`, `pageRef` or `url`, `weight`).                                                                                                  |

`birthDate` and `careerStartDate` are dates written `YYYY-MM-DD`, as a TOML
date (`birthDate = 1980-03-15`) or a text (`'1980-03-15'`); written
otherwise, they make the build fail. The age, the years of experience and
the key figures counted from a date (`since`, below) are whole years,
counted when the site is built: they move on only when it is built again.
The phone number, the e-mail address and the website are shown on the CV,
after its contact lines. The home page's contact section, and those that
end the work list and each entry's page, show below their intro the e-mail
address, then the phone number, then the profiles. The phone number, the
e-mail address, the profiles and the website are not checked. Each of these
keys may be left out: the CV and the contact section then show nothing in
its place. An empty text
(`''`), and in YAML a key without a value or set to `null`, count as left
out, for the two dates too: they do not make the build fail.

```toml
[params]
birthDate = 1980-03-15
careerStartDate = 2004-09-01
phone = '+33 1 99 00 12 34'
email = 'name@example.com'
profiles = [
  { name = 'LinkedIn', url = 'https://www.linkedin.com/in/name' },
  { name = 'GitHub', url = 'https://github.com/name' },
]
website = 'https://example.com'
```

The comments of `exampleSite/hugo.toml` describe the 404 redirects that
`hugo server` needs.

### Search engines and link previews

| Key                                     | Role                                                                                                                                                                                                |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enableRobotsTXT = true`                | Writes `robots.txt`, which lets every robot crawl everything and gives the address of the sitemap, `sitemap.xml` (Hugo's default file name: keep it). A top-level key, which only the site can set. |
| `[params] images`                       | A list of images, of which the first one is the default image of the link previews (Open Graph, large Twitter card): a path of `static/`, such as `'images/sharing.png'`, ideally 1200 × 630 px.    |
| `[languages.<lang>.params] description` | The site's description, per language: the meta description of a page that has none of its own.                                                                                                      |

Robots read `robots.txt` at the root of the domain only: a site deployed
in a subdirectory (`https://example.org/portfolio/`) writes it there, where
no robot reads it, and the domain's own `robots.txt` must give the
sitemap's address instead.

Each page's head, except the CV pages', which have their own, carries its
meta description (the page's `description`, else the site's), its
canonical address and, when the page is translated, a `hreflang` link per
language, itself included; both home pages add an `x-default` link to the
site root. The error page and a page whose own front matter leaves it out
of the sitemap (`[sitemap] disable = true`) are in `noindex`, without
canonical nor `hreflang` link; so is a subsection of the work section,
which sends the visitor to the work list and stays out of the sitemap. A
sitemap turned off in the site's configuration leaves the pages indexable. The Open Graph
tags give the page's title (on the home page, its tab title), description,
address, locales and image: the first of the page's own `images`, a file
of its bundle or of `static/`, else the site's. Without any image, the
Twitter card is the small one. The home page's tab title is the site title
followed by the hero title; its structured data (JSON-LD) describe the
author as a `Person` — the hero title as job title, the profiles as
`sameAs` — and the site as a `WebSite`.

## Front matter

The examples are in TOML, as in the example site. The theme checks most
parameters of the home page, the work entries (facts, stack, links), the
CV page's `education` and the CV's citations: badly filled (a text where a list is expected, a missing
field, a reference to a page that does not exist), they make the build fail
with a message that says what is wrong and where. Others are not checked:
the CV's `profile`, `contact` and `languages`, a mission
entry's `intro`, a fixed-price block's `title`, `years` and `intro`,
`[[params.parts]]`, the highlights and the CV page's `[params.condensed]`. A wrong type there may fail with a raw
template error or show as it is. A missing `profile`, `contact`,
`education`, `languages` or mission `intro` shows nothing in its place;
elsewhere, a missing value may leave an empty element. Keys of an older
version of the theme that moved elsewhere — the CV page's `softSkills`, the
home page's `[params.background] education` — make the build fail with a
message that says where they go, even when left empty; so does a skill
written as a table (`{ name = … }`), the shape skills had before they became
plain texts.

### Home page (`content/_index.<lang>.md`)

| Key                              | Role                                                                                                                                                                                                    |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `[params] clients`               | A list of names shown in the scrolling client band.                                                                                                                                                     |
| `[params] work`                  | A list of work entries featured as cards, by page reference (`'work/my-entry'`).                                                                                                                        |
| `[params.hero] title`            | The title shown after the author's name.                                                                                                                                                                |
| `[params.hero] tagline`          | A list of lines, one per line break.                                                                                                                                                                    |
| `[params.hero] stack`            | A list of technologies.                                                                                                                                                                                 |
| `[[params.hero.actions]]`        | The hero's buttons: `label`, and either `pageRef` (a page of the site) or `url`.                                                                                                                        |
| `[params.background] stats`      | Key figures, as `[[params.background.stats]]` tables with `label` and either `value` (starting with a whole number) or `since`, a date written `YYYY-MM-DD`, shown as the whole years elapsed since it. |
| `[params.background] intro`      | A list of lines, shown as one paragraph with line breaks.                                                                                                                                               |
| `[params.background] paragraphs` | A list of paragraphs.                                                                                                                                                                                   |
| `[params.background] skills`     | Skill groups, as `[[params.background.skills]]` tables with `title` and `items`, a list of skills, each a text (see below); also shown on the CV.                                                       |
| `[params.contact] intro`         | The text of the contact section, above the site's e-mail address, phone number and profiles (see the site configuration). Without it, the site has no contact section.                                  |

Each skill is a text. Two keys of a group, each `true` or `false`, say where
it shows:

| Key         | Role                                                                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `cvOnly`    | `true` keeps the group off the home page: it shows on both CVs only, at its place among the groups, as soft skills do. `false` when left out.          |
| `condensed` | `false` keeps the group off the home page and the condensed CV: it shows on the complete CV only, at its place among the groups. `true` when left out. |

A skill written as a table, a list of texts among the items, or a `cvOnly`
or `condensed` that is neither `true` nor `false` makes the build fail. A
group with no items keeps its title on the home page and the CVs.

```toml
[[params.background.skills]]
title = 'Backend'
items = ['Python / Django', 'C# / .NET']

[[params.background.skills]]
title = 'Databases'
condensed = false
items = ['PostgreSQL', 'SQL Server']

[[params.background.skills]]
title = 'Soft skills'
cvOnly = true
items = ['Patience', 'Attention to detail']
```

Plain keys of `[params]` (`clients`, `work`) go before the `[params.hero]`
table: in TOML, a key written after a table header belongs to that table.
The education is the CV page's: a home page whose `[params.background]`
still declares `education` makes the build fail.

```toml
[params]
clients = ['Client A', 'Client B']
work = ['work/first-project', 'work/second-project']

[params.hero]
title = 'Freelance software engineer'
tagline = ['First line', 'Second line']
stack = ['Python', 'Django', 'TypeScript']

[[params.hero.actions]]
label = 'View work'
pageRef = '/work'
```

### Work list (`content/work/_index.<lang>.md`)

| Key                     | Role                                                              |
| ----------------------- | ----------------------------------------------------------------- |
| `title`                 | The page title.                                                   |
| `description`           | The introduction under the title.                                 |
| `[params] contactIntro` | Replaces the home page's contact intro at the bottom of the list. |

The body of the page is shown as a further introduction. The list shows the
engagements first, then the projects, each group in Hugo's page order
(`weight`, then the newest date first; pages without a weight come after
the weighted ones).

### Work entry (`content/work/<entry>.<lang>.md` or a page bundle)

| Key                                                                        | Role                                                                                                                                                                                                                                                                                               |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`, `description`                                                     | The entry's title and summary, on its card and its page; the summary is also its meta description.                                                                                                                                                                                                 |
| `images`                                                                   | A list of images, of which the first one replaces the site's in the entry's link previews: a file of the page bundle (`'capture.png'`) or of `static/`.                                                                                                                                            |
| `[params] kind`                                                            | Required: `'engagement'` (a mission, listed with its years, contract, duration and parts) or `'project'` (a card in the projects grid).                                                                                                                                                            |
| `[params] client`, `agency`, `role`, `years`, `duration`, `mode`, `format` | The facts, each a text, shown in the facts column beside the case study. `mode` is labelled “Contract” and `years` “Period”. Leave out those that do not apply.                                                                                                                                    |
| `[params] clientLogo`, `agencyLogo`                                        | An image of the page bundle shown instead of the client or agency fact. Its alternative text is the `client` or `agency` param, which must then be filled in: without it, the image has an empty alternative text.                                                                                 |
| `[params] stack`                                                           | A list of technologies, on the card and under the facts.                                                                                                                                                                                                                                           |
| `[[params.links]]`                                                         | Links shown in the facts column, between the facts and the stack: `label` (the heading, such as “Live” or “Source code”), `name` (the link text) and `url`. Links with the same label are grouped under it.                                                                                        |
| `[[params.parts]]`                                                         | On an engagement, the parts of the mission listed under it in the work list: `name` and `description`. Also on the complete CV, for a client of a fixed-price block, in place of its `[params.cv] line`.                                                                                           |
| `[params] contactIntro`                                                    | Replaces the home page's contact intro at the bottom of the entry's page.                                                                                                                                                                                                                          |
| `[params.cv] highlights`                                                   | On an engagement cited as a mission by the CV, the list of its achievements.                                                                                                                                                                                                                       |
| `[params.cv] line`                                                         | On an entry cited as a client of a fixed-price block of the CV, its one-line summary, shown after its title on the condensed CV, and on the complete CV when the entry has no parts. Required there. An entry cited there that still declares the former `[params.cv] short` makes the build fail. |
| `[params.cv] exclude`                                                      | `true` exempts an engagement from the rule that the CV cites every engagement; the CV must then not cite it, or the build fails.                                                                                                                                                                   |

The body is the case study, in Markdown.

```toml
+++
title = 'My project'
description = 'What it is and who it is for.'

[params]
  kind = 'project'
  client = 'A client'
  role = 'Technical lead'
  years = '2024 – 2026'
  stack = ['Django', 'PostgreSQL']

[[params.links]]
  label = 'Live'
  name = 'My project'
  url = 'https://example.com/'

[[params.links]]
  label = 'Source code'
  name = 'my-project'
  url = 'https://github.com/example/my-project'
+++
```

### CV page (`content/cv/_index.<lang>.md`)

The CV is built in two variants from the same page: complete (`/cv/`) and
condensed (`/cv/condensed.html`). Its header shows the site's author, the
home page's hero title and the years of experience (`careerStartDate`), then
a contact list: the age (`birthDate`), the page's contact lines, the phone
number, the e-mail address and the website of the site configuration.
Right after the profile come the page's education, under the heading “Formation” or
“Education”, and its languages, under “Langues” or “Languages” —
from 600 px and printed, the languages stand on the right of the education,
each on one line: the education as wide as its longest entry, the languages
1.5em after it, taking the rest of the line; a language too long wraps between
its words, never inside one — then the skill
groups, under a heading of their own (“Compétences” or “Skills”) that screen
readers read but that is not shown; the experiences follow them. The skill groups are the home page's,
those with `cvOnly = true` included; the condensed CV leaves out those with
`condensed = false`. Each group reads as one line, its title, an em dash, then
its skills separated by middle dots, “Title — skill · skill”, in both languages (a group with no skills shows its title alone, without the dash): on paper, it must fit on one line (see
`npm run cv`, which fails on a group that does not); on a narrow screen, it
wraps back to the left edge. The condensed CV's stack lines show the stack
items as the complete CV does; each fixed-price block shows one stack line made of its clients':
each item once, the items most of its clients use first, items used by as
many clients in the order they first appear, cut to its first
`[params.condensed] stack` items when the CV page gives that number.

| Key                             | Role                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`                         | The document title.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `outputs`                       | `['html', 'condensed']`: without it, Hugo does not build the condensed CV.                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `[params] profile`              | The profile paragraph.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `[params] contact`              | A list of free contact lines, such as a city or an availability, shown after the age and before the phone number, the e-mail address and the website.                                                                                                                                                                                                                                                                                                                                                                         |
| `[params] education`            | A list of degrees, shown under the heading “Formation” or “Education”.                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `[params] languages`            | A list of languages, each a text such as “English — fluent”, shown beside the education.                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `[[params.experiences]]`        | The experiences, in order. A mission: `page`, the reference of an engagement entry, shown with its role, years, stack and `[params.cv] highlights`, and optionally `intro`, a paragraph of context shown between the stack and the highlights. A fixed-price block: `title`, `years`, `intro` and `clients`, a list of entry references, each shown with its years, its `[[params.parts]]` (or its `[params.cv] line` when it has none) and its stack (on the condensed CV, its title and `[params.cv] line`, one line each). |
| `[params.condensed] highlights` | How many highlights of each mission the condensed CV keeps. Left out, it keeps none.                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `[params.condensed] stack`      | How many items of each fixed-price block's stack line the condensed CV keeps, the most used first; 0 keeps none, and the block shows no stack line. Left out, it keeps them all.                                                                                                                                                                                                                                                                                                                                              |

Every engagement of the work section must be cited by the CV or carry
`[params.cv] exclude = true`, and no page may be cited twice. Soft skills
go in a home page skill group with `cvOnly = true`: a CV page that still
declares `softSkills` makes the build fail.

```toml
+++
title = 'CV'
outputs = ['html', 'condensed']

[params]
profile = 'What I do, for whom.'
contact = ['City']
education = ['Engineering degree — Some School, 2011']
languages = ['French — native', 'English — fluent']

[params.condensed]
highlights = 2
stack = 6

[[params.experiences]]
page = 'work/my-mission'
intro = 'What the client does, and what the mission was for.'

[[params.experiences]]
title = 'Fixed-price projects'
years = '2009 – 2026'
intro = 'Design, development and maintenance for long-standing clients.'
clients = ['work/first-client', 'work/second-client']
+++
```

## Development

Requirements: Node.js and npm, and Hugo installed apart from npm, in the
version `.github/workflows/playwright.yml` pins.

```sh
npm install
npx playwright install
npm run dev
```

- `npm run dev`: serves the example site at http://localhost:1313/, without
  the browser's HTTP cache.
- `npx playwright test --project=chromium --project=mobile-chrome`: the
  tests on desktop and mobile Chromium.
- `npm test`: the tests on all five Playwright projects, as the CI runs
  them on every pull request.
- `npm run typecheck`: the TypeScript type check.
- `npm run format`, `npm run format:check`: Prettier.
- `npm run fonts`: copies the font files to `static/fonts/` after an update
  of the font packages.

`AGENTS.md` details the test commands and the working rules.

## License

No license is granted. The code is public to be read and to draw inspiration
from; all other rights are reserved: it may not be reused or redistributed.
GitHub's terms of service still let anyone view it and fork it on GitHub.

The IBM Plex fonts in `static/fonts/` keep their own license, the SIL Open
Font License 1.1 (the `*-LICENSE.txt` files next to them).

## Credits

- **Design and development** — Olivier Charvoz
- **Logo and graphic charter** —
  [Atelier Barbichettes](https://www.atelier-barbichettes.fr/)
- **Fonts** — IBM Plex Sans and IBM Plex Mono, by IBM, under the SIL Open
  Font License

Copyright © 2026 Olivier Charvoz. All rights reserved.
