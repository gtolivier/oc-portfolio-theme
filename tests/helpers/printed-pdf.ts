/* Reads a PDF printed by the browser (page.pdf) through pdf.js: its pages, each page's size, each
   page's text and where its pieces of text lie. Text and geometry only, no pixel analysis. */

/* One page of a printed PDF. */
export interface PrintedPage {
  /* The page's size as a reader shows it, rotation included, in PostScript points (1/72 inch). */
  width: number;
  height: number;
  /* The page's text, in reading order: its pieces joined, a line break where pdf.js reports one. */
  text: string;
  /* The page's pieces of text that show at least one character other than a space, in reading
     order, each with the box it takes on the page. */
  pieces: PrintedTextPiece[];
}

/* A piece of text of a printed page, as pdf.js reports it (often a line or part of a line), with
   its box on the page: in PostScript points, from the page's top left corner, as a reader shows the
   page. The box goes from the font's descent below the baseline to its ascent above it. */
export interface PrintedTextPiece {
  text: string;
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/* A4, portrait, in PostScript points: 210 × 297 mm. */
export const A4_PORTRAIT = { width: (210 / 25.4) * 72, height: (297 / 25.4) * 72 };

/* A text in a form a printed page's text and the text it comes from (the page, the CV's front
   matter) can be compared in: ligatures undone, in lower case, since the styles may write some
   texts in capitals, letters and digits only, without the spaces and line breaks, which the page
   and pdf.js place differently, nor the punctuation, bullets and separators the styles add. */
export function comparable(text: string): string {
  return text
    .normalize('NFKC')
    .toLocaleLowerCase('fr')
    .replace(/[^\p{L}\p{N}]+/gu, '');
}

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
      const viewport = page.getViewport({ scale: 1 });
      const { width, height } = viewport;
      const content = await page.getTextContent();
      const text = content.items.map((item) => ('str' in item ? item.str + (item.hasEOL ? '\n' : '') : '')).join('');
      const pieces: PrintedTextPiece[] = [];
      for (const item of content.items) {
        if (!('str' in item) || item.str.trim() === '') continue;
        /* The piece starts at its transform's origin, on its baseline, in the PDF's own coordinates
           (from the bottom left corner, y upwards); pdf.js gives its width, and its height as the
           font size, in those coordinates, and the font's ascent and descent as fractions of the
           font size. Unknown, the ascent is the whole font size and the descent nothing. */
        const [, , , , x, y] = item.transform as number[];
        const style = content.styles[item.fontName];
        const ascent = style?.ascent || 1;
        const descent = style?.descent || 0;
        /* Turned into the reader's coordinates (from the top left corner, y downwards), rotation
           included. */
        const [x1, y1] = viewport.convertToViewportPoint(x, y + descent * item.height) as [number, number];
        const [x2, y2] = viewport.convertToViewportPoint(x + item.width, y + ascent * item.height) as [number, number];
        pieces.push({
          text: item.str,
          left: Math.min(x1, x2),
          top: Math.min(y1, y2),
          right: Math.max(x1, x2),
          bottom: Math.max(y1, y2),
        });
      }
      pages.push({ width, height, text, pieces });
    }
    return pages;
  } finally {
    /* Ends the document and the worker pdf.js started for it. */
    await loading.destroy();
  }
}
