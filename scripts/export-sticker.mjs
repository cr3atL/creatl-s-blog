import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

// Local export only. A checkout and the Pages build need just the signed sticker.
const source = new URL('../.private-art/creatl-character.webp', import.meta.url);
const output = new URL('../src/assets/brand/creatl-sticker.webp', import.meta.url);
const sheet = await readFile(source);
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const channel = !executablePath && !existsSync(chromium.executablePath()) && process.platform === 'win32'
  ? 'msedge' : undefined;
const browser = await chromium.launch({ executablePath, channel });
try {
  const page = await browser.newPage({ offline: true });
  const sticker = await page.evaluate(async data => {
    const image = new Image();
    image.src = 'data:image/webp;base64,' + data;
    await image.decode();
    if (image.naturalWidth !== 1280 || image.naturalHeight !== 1280) {
      throw new Error('Expected the 1280 × 1280 character sheet');
    }

    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 672;
    const ctx = canvas.getContext('2d');
    ctx.translate(-72, -328);
    ctx.clip(new Path2D(
      'M86 371 Q96 360 141 367 Q165 371 189 363 C231 349 251 349 275 339 Q301 329 327 350 ' +
      'Q369 347 382 363 Q390 377 370 426 C388 466 409 486 419 496 Q443 490 453 534 ' +
      'C459 547 451 571 451 585 Q473 650 431 680 C423 687 401 682 382 695 L393 713 ' +
      'Q415 765 399 798 L381 816 Q390 861 380 895 L372 957 C371 1000 316 998 294 977 ' +
      'Q277 966 282 923 L289 843 L281 841 Q267 879 271 927 C277 991 203 1007 183 966 ' +
      'Q176 949 190 897 L207 840 Q206 823 183 814 Q164 797 189 767 Q184 747 168 762 ' +
      'Q132 777 104 743 Q100 723 125 708 L154 669 Q133 668 127 623 Q85 602 94 576 ' +
      'Q111 570 111 526 Q89 498 86 470 L112 450 C92 439 68 391 86 371Z'
    ));
    ctx.drawImage(image, 0, 0);

    // The signature stays on the fabric when the public file is downloaded.
    ctx.translate(341, 794);
    ctx.rotate(-.15);
    ctx.font = 'bold italic 18px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 244, 210, .46)';
    ctx.fillText('creatL', 0, 0, 54);
    return canvas.toDataURL('image/webp', .97);
  }, sheet.toString('base64'));
  if (!sticker.startsWith('data:image/webp;base64,')) throw new Error('WebP export failed');
  await writeFile(output, Buffer.from(sticker.split(',')[1], 'base64'));
  console.log('Exported src/assets/brand/creatl-sticker.webp (400 × 672)');
} finally {
  await browser.close();
}
