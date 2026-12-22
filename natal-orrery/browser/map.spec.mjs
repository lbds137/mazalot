// The astrocartography map: its lines and labels against what they are drawn on, from the colours the browser computes (WCAG AA).
import { test, expect, openChart, openInside, lowContrast } from './helpers.mjs';
for (const theme of ['dark', 'light']) test(`the map's lines and labels meet AA contrast in the ${theme} theme`, async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'the colours are the same at every size');
  await openChart(page); await page.locator('#menubtn').click(); await page.locator(`#menu [data-theme-set="${theme}"]`).click(); await page.keyboard.press('Escape');
  await page.locator('.tabs [data-tab=pro]').click(); await page.locator('.pane .subnav button', { hasText: 'Astrocartography' }).click(); await page.locator('[data-pro="acgSet:all"]').click();
  const r = await page.evaluate(() => {
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const rgb = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; if (d[3] !== 255) throw new Error('not an opaque colour: ' + c); return [d[0], d[1], d[2]]; };
    const lum = c => { const f = c.map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    const map = document.querySelector('.acgmap'), cs = s => getComputedStyle(map.querySelector(s)), grounds = { sea: rgb(cs('.acgsea').fill), land: rgb(cs('.acgland').fill) };
    const lines = [...map.querySelectorAll('.acgl')].flatMap(l => { const s = getComputedStyle(l), a = +s.opacity * +s.strokeOpacity, c = rgb(s.stroke); return Object.entries(grounds).map(([g, b]) => ({ what: `${l.textContent} on ${g}`, ratio: ratio(c.map((v, i) => v * a + b[i] * (1 - a)), b) })); });
    const labels = [...map.querySelectorAll('.acglab')].map(t => { const s = getComputedStyle(t); if (!s.paintOrder.startsWith('stroke') || parseFloat(s.strokeWidth) < 2) throw new Error('a map label has no halo behind it'); return { what: t.textContent, ratio: ratio(rgb(s.fill), rgb(s.stroke)) }; });
    return { lines, labels };
  });
  const worst = l => l.reduce((a, b) => b.ratio < a.ratio ? b : a); ti.annotations.push({ type: 'worst', description: JSON.stringify([worst(r.lines), worst(r.labels)]) }); if (process.env.SHOW) console.log(theme, worst(r.lines), worst(r.labels));
  expect(r.lines).toHaveLength(80); expect(r.labels).toHaveLength(40); // ten planets, four angles, on sea and on land
  expect(r.lines.filter(l => l.ratio < 3), 'lines under 3:1').toEqual([]); expect(r.labels.filter(l => l.ratio < 4.5), 'labels under 4.5:1').toEqual([]);
  expect(await lowContrast(page, '.pane table span[style*=color]'), 'planet names in the tables').toEqual([]);
});

// Seven planets within 17° of each other, so their labels crowd: none may leave the map or sit on another.
test('crowded map labels stay on the map and apart', async ({ page }, ti) => {
  test.skip(ti.project.name !== 'desktop', 'the map is one drawing, scaled'); await openInside(page);
  await page.evaluate(() => { T.S.tab = 'pro'; T.PRO.sub = 'acg'; T.PRO.acgSet = 'all'; });
  for (let h = 0; h < 24; h++) {
    await page.evaluate(h => { T.CHARTS.splice(0, Infinity, { id: 'm' + h, name: 'Made-up', date: '1962-02-05', time: `${String(h).padStart(2, '0')}:00`, tz: 'UTC', lat: 0, lng: 0 }); T.loadChart(T.CHARTS[0]); T.render(); }, h);
    // the map is 720 × 360 units; a label starts at its x, is at most 32 wide and stands about 9 above its baseline y
    const at = await page.locator('.acglab').evaluateAll(t => t.map(e => [+e.getAttribute('x'), +e.getAttribute('y'), e.textContent])); expect(at).toHaveLength(40);
    expect.soft(at.filter(([x, y]) => x < 0 || x > 688 || y < 8 || y > 358), `${h}:00, off the map`).toEqual([]);
    expect.soft(at.filter((a, i) => at.some((b, j) => j < i && Math.abs(a[0] - b[0]) < 32 && Math.abs(a[1] - b[1]) < 9)), `${h}:00, on another label`).toEqual([]);
  }
});
