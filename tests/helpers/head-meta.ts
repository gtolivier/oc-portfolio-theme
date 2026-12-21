import { type Page } from '@playwright/test';

/* The content of every meta tag with the given name in the head of an HTML document, parsed in the
   browser without being run. */
export async function namedMetaContents(page: Page, html: string, name: string): Promise<string[]> {
  return page.evaluate(
    ({ source, metaName }) => {
      const document = new DOMParser().parseFromString(source, 'text/html');
      return Array.from(document.head.querySelectorAll('meta[name]'))
        .filter((meta) => (meta.getAttribute('name') ?? '').toLowerCase() === metaName.toLowerCase())
        .map((meta) => meta.getAttribute('content') ?? '');
    },
    { source: html, metaName: name },
  );
}

/* The href of every link tag whose rel holds the given link type in the head of an HTML document,
   parsed in the browser without being run, as written in the document. */
export async function linkHrefs(page: Page, html: string, rel: string): Promise<string[]> {
  return page.evaluate(
    ({ source, linkType }) => {
      const document = new DOMParser().parseFromString(source, 'text/html');
      return Array.from(document.head.querySelectorAll('link[rel]'))
        .filter((link) => (link.getAttribute('rel') ?? '').toLowerCase().split(/\s+/).includes(linkType.toLowerCase()))
        .map((link) => link.getAttribute('href') ?? '');
    },
    { source: html, linkType: rel },
  );
}
