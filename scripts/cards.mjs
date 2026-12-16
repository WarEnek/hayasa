import { pages } from './metadata.mjs';
import { mkdir, readFile } from 'node:fs/promises';

const { chromium } = await import(process.argv[2] || 'playwright-core');
const [font, mascot, mark] = await Promise.all(
  ['site/fonts/manrope.woff2', '.github/hayasa.svg', 'site/mark.svg'].map(path => readFile(path, 'base64')),
);
await mkdir('site/cards', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<style>
    @font-face{font-family:Manrope;src:url(data:font/woff2;base64,${font});font-weight:200 800}
    body{margin:0;background:#f1f4ff;color:#181927;font:650 32px Manrope;letter-spacing:-.04em}
    img{position:absolute;right:22px;top:40px;width:578px;transform:rotate(-9deg)}
    main{position:absolute;left:78px;bottom:78px}
    b{display:block;font:730 167px/1.24 Manrope;letter-spacing:-.077em;margin-left:-10px}
    h1{font:650 71px/1.18 Manrope;letter-spacing:-.058em;margin:30px 0 12px}
    span{color:#52586c;font-weight:550}
    aside{position:absolute;left:84px;top:74px;display:flex;gap:9px;transform:skew(-16deg)}
    i{background:#5577fb;width:90px;height:22px;border-radius:5px}
    i+i{background:#ef65df;width:56px}i+i+i{background:#fa5361;width:36px}i:last-child{background:#ffb560;width:22px}
  </style><aside><i></i><i></i><i></i><i></i></aside><img src="data:image/svg+xml;base64,${mascot}">
  <main><b>Hayasa</b><h1></h1><span></span></main>`);
  for (const [slug, [, , heading, caption]] of Object.entries(pages)) {
    await page.evaluate(async ([heading, caption]) => {
      document.querySelector('h1').textContent = heading;
      document.querySelector('span').textContent = caption;
      await document.fonts.ready;
    }, [heading, caption]);
    await page.screenshot({ path: 'site/cards/share-' + slug + '.png' });
  }
  await page.setViewportSize({ width: 180, height: 180 });
  await page.setContent(`<body style="background:#f1f4ff;margin:18px"><img width="144" src="data:image/svg+xml;base64,${mark}">`);
  await page.screenshot({ path: 'site/cards/apple-touch-icon.png' });
} finally {
  await browser.close();
}
