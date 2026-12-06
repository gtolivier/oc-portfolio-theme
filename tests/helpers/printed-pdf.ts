/* Reads a PDF printed by the browser (page.pdf) through pdf.js: its pages, each page's size and
   each page's text. Text and geometry only, no pixel analysis. */

/* One page of a printed PDF. */
export interface PrintedPage {
  /* The page's size as a reader shows it, rotation included, in PostScript points (1/72 inch). */
  width: number;
  height: number;
  /* The page's text, in reading order: its pieces joined, a line break where pdf.js reports one. */
  text: string;
}

/* A4, portrait, in PostScript points: 210 × 297 mm. */
export const A4_PORTRAIT = { width: (210 / 25.4) * 72, height: (297 / 25.4) * 72 };

/* The pages of the PDF whose bytes are given, in order. */
export async function readPrintedPdf(bytes: Uint8Array): Promise<PrintedPage[]> {
  /* pdf.js is an ES module with top-level await: imported dynamically, since Playwright loads the
     tests as CommonJS. The legacy build is the one meant for Node. */
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  /* pdf.js may take over the buffer it reads: it gets a copy. */
  const loading = getDocument({ data: new Uint8Array(bytes) });
  try {
    const pdf = await loading.promise;
    const pages: PrintedPage[] = [];
    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number);
      const { width, height } = page.getViewport({ scale: 1 });
      const content = await page.getTextContent();
      const text = content.items.map((item) => ('str' in item ? item.str + (item.hasEOL ? '\n' : '') : '')).join('');
      pages.push({ width, height, text });
    }
    return pages;
  } finally {
    /* Ends the document and the worker pdf.js started for it. */
    await loading.destroy();
  }
}
