import { type Locator } from '@playwright/test';

export type CharacterBox = { left: number; top: number; right: number };

/* The box of every visible character of the element, as rendered, in text order: they follow its
   text even when an inline element runs over several lines. */
export async function characterBoxes(element: Locator): Promise<CharacterBox[]> {
  const boxes = await element.evaluate((root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const found: CharacterBox[] = [];
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      const text = node.textContent!;
      for (let index = 0; index < text.length; index++) {
        if (text[index].trim() === '') continue;
        const range = document.createRange();
        range.setStart(node, index);
        range.setEnd(node, index + 1);
        const { left, top, right } = range.getBoundingClientRect();
        found.push({ left, top, right });
      }
    }
    return found;
  });
  if (boxes.length === 0) throw new Error('the element shows no character');
  return boxes;
}

/* The box of the first visible character of the element: where its text starts. */
export async function firstCharacterBox(element: Locator): Promise<CharacterBox> {
  return (await characterBoxes(element))[0];
}

/* The right edge of the last visible character of the element: where its text ends. */
export async function lastCharacterRight(element: Locator): Promise<number> {
  return (await characterBoxes(element)).at(-1)!.right;
}
