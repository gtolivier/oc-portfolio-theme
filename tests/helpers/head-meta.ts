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
