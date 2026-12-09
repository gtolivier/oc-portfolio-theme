/* Computed colors read as numbers, and their contrast as WCAG defines it. */

import type { Locator } from '@playwright/test';

export type Rgb = { red: number; green: number; blue: number };

/* Components of a computed color, however the browser serializes it (`rgb(…)`, `rgba(…)` or
   `color(srgb …)`): red, green and blue from 0 to 255, alpha from 0 to 1, unrounded. */
export function colorComponents(color: string): Rgb & { alpha: number } {
  const number = '([\\d.]+%?)';
  const toUnit = (value: string) => (value.endsWith('%') ? parseFloat(value) / 100 : parseFloat(value));
  const rgb = color.match(
    new RegExp(`^rgba?\\(\\s*${number}[\\s,]+${number}[\\s,]+${number}(?:\\s*[,/]\\s*${number})?\\s*\\)$`),
  );
  const srgb = color.match(
    new RegExp(`^color\\(srgb\\s+${number}\\s+${number}\\s+${number}(?:\\s*/\\s*${number})?\\s*\\)$`),
  );
  const match = rgb ?? srgb;
  if (!match) throw new Error(`unrecognized color: ${color}`);
  const scale = rgb ? 1 : 255;
  const [red, green, blue] = match
    .slice(1, 4)
    .map((value) => (value.endsWith('%') ? toUnit(value) * 255 : parseFloat(value) * scale));
  const alpha = match[4] === undefined ? 1 : toUnit(match[4]);
  return { red, green, blue, alpha };
}

/* A color, possibly translucent, painted over an opaque one. */
export function paintOver(color: string, below: Rgb): Rgb {
  const { red, green, blue, alpha } = colorComponents(color);
  const mix = (top: number, bottom: number) => alpha * top + (1 - alpha) * bottom;
  return { red: mix(red, below.red), green: mix(green, below.green), blue: mix(blue, below.blue) };
}

/* Opaque color behind an element, from the background colors of the element and its ancestors,
   nearest first: each painted over the next, over the browser's white canvas. */
export function effectiveBackground(backgrounds: string[]): Rgb {
  return [...backgrounds]
    .reverse()
    .reduce<Rgb>((below, color) => paintOver(color, below), { red: 255, green: 255, blue: 255 });
}

/* The background colors of an element and its ancestors, nearest first. */
export function backgroundChain(element: Locator): Promise<string[]> {
  return element.evaluate((el) => {
    const chain: string[] = [];
    for (let current: Element | null = el; current; current = current.parentElement)
      chain.push(getComputedStyle(current).backgroundColor);
    return chain;
  });
}

/* An element's text color, as computed, and its contrast ratio with the opaque background its
   ancestors give it, the color painted over that background. */
export async function textContrast(element: Locator): Promise<{ color: string; ratio: number }> {
  const color = await element.evaluate((el) => getComputedStyle(el).color);
  const background = effectiveBackground(await backgroundChain(element));
  return { color, ratio: contrastRatio(paintOver(color, background), background) };
}

/* Large text, as WCAG defines it: at least 18pt (24px), or at least 14pt (about 18.67px) bold. */
export function isLargeText(fontSize: number, fontWeight: number): boolean {
  return fontSize >= 24 || (fontSize >= (14 * 4) / 3 && fontWeight >= 700);
}

/* Relative luminance of an opaque color, as WCAG defines it: from 0 (black) to 1 (white). */
export function relativeLuminance({ red, green, blue }: Rgb): number {
  const [r, g, b] = [red, green, blue].map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/* Contrast ratio between two opaque colors, as WCAG defines it: from 1 (same luminance) to 21
   (black on white). */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}
