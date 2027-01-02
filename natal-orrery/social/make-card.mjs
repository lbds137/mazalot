// Draws social/card.png, the picture chat apps show under a link to the page: the wheel of the made-up example chart, in the page's
// own fonts and colours. Run by hand from the repository root when the wheel's look changes: node natal-orrery/social/make-card.mjs
import { chromium } from '@playwright/test';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { EXAMPLE } from '../browser/helpers.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'dark' });
  await page.goto(new URL('../dist/Natal_Orrery.html', import.meta.url).href);
  await page.locator('#impfile').setInputFiles(EXAMPLE); // never a real person's chart
  await page.locator('.msgbar').waitFor();
  await page.evaluate(async () => {
    const wheel = document.querySelector('.wzoom svg'); if (!wheel) throw new Error('no wheel on the page (.wzoom svg): was the example chart imported?');
    const card = document.createElement('div');
    card.innerHTML = `<style>
      #card{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;gap:44px;padding:0 32px 0 64px;background:radial-gradient(circle at 74% 50%,var(--panel2),var(--bg) 62%)}
      #card h1{font:700 104px/.95 var(--serif);margin:0 0 28px} #card h1 span{color:var(--gold)}
      #card p{font:400 26px/1.4 var(--sans);margin:0;color:var(--text)} #card .t{flex:1}
      #card svg{width:582px;height:582px;flex:none}</style>
      <div class="t"><h1>Mazalot<br><span>Orrery</span></h1><p>Western, Vedic, Chinese, Hebrew<br>and more astrology, in your browser</p></div>`;
    card.id = 'card'; card.append(wheel); document.body.append(card);
    await document.fonts.ready;
  });
  const png = await page.screenshot({ path: here('card.png') });
  console.log(`og:image in src/index.html should end in card.png?v=${createHash('sha256').update(png).digest('hex').slice(0, 8)}`);
} finally { await browser.close(); }
