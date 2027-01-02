// ---------- SVG and PNG export of the wheel and diamond ----------
const EXP_PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline', 'letter-spacing', 'display', 'visibility', 'stop-color', 'stop-opacity'];
function exportSVGText(withFonts) {
  const src = document.querySelector('.wzoom svg'); if (!src) return null;
  const clone = src.cloneNode(true), a = [src, ...src.querySelectorAll('*')], b = [clone, ...clone.querySelectorAll('*')];
  const box = src.closest('.wzoom'); box.classList.add('exporting'); // a picture carries the full ring labels at any size
  try { a.forEach((el, i) => { const cs = getComputedStyle(el); b[i].setAttribute('style', EXP_PROPS.map(p => `${p}:${cs.getPropertyValue(p)}`).join(';')); b[i].removeAttribute('class'); }); }
  finally { box.classList.remove('exporting'); }
  clone.querySelectorAll('*').forEach(e => { if (e.style.display === 'none') e.remove(); }); // the label sizes not shown: an editor that ignores display would draw them on top
  clone.querySelectorAll('title').forEach(t => t.remove());
  for (const at of ['aria-label', 'role', 'data-asp']) { clone.removeAttribute(at); clone.querySelectorAll('[' + at + ']').forEach(e => e.removeAttribute(at)); }
  clone.querySelectorAll('*').forEach(e => { for (const at of [...e.attributes]) if (at.name.startsWith('data-') || (at.name !== 'style' && /var\(|color-mix/.test(at.value))) e.removeAttribute(at.name); e.style.cursor = ''; });
  const vb = (clone.getAttribute('viewBox') || '0 0 720 720').split(/[\s,]+/).map(Number);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); clone.setAttribute('width', vb[2]); clone.setAttribute('height', vb[3]);
  // a picture travels without its page and its file name, so a chart made here says so on itself
  const PB = REL_LAYERS.includes(S.layer) ? partnerBundle() : null, others = layerBundles(PB, S.layer);
  // no name: the picture goes further than the page does
  const off = (layer().leftOff || []).map(nm); // the bodies this divisional chart leaves off, wrapped to the picture's width
  for (const line of [(LAYERS[S.layer] || {}).from === 'own' ? S.layer + ': a chart made for this page, not from a classical text' : '', S.layer === 'D32' ? 'D32 count: ' + d32Full() : '', tu() ? 'Birth time unknown: drawn for noon' : '', ...(off.length ? ['Bodies left off, their sign here depending on the hour:', ...andList(off).match(/\S.{0,69}(?=\s|$)/g)] : []), others.some(b => b.tu) ? 'Another chart here has no birth time: drawn for noon' : ''].filter(Boolean)) {
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text'), cs = getComputedStyle(document.body);
    t.textContent = line;
    for (const [k, v] of [['x', vb[0] + vb[2] / 2], ['y', vb[1] + vb[3] + 18], ['text-anchor', 'middle'], ['font-size', 16], ['style', 'fill:' + cs.color + ';font-family:' + cs.fontFamily]]) t.setAttribute(k, v);
    vb[3] += 28; clone.setAttribute('viewBox', vb.join(' ')); clone.setAttribute('height', vb[3]); clone.appendChild(t);
  }
  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bg.setAttribute('x', vb[0]); bg.setAttribute('y', vb[1]); bg.setAttribute('width', vb[2]); bg.setAttribute('height', vb[3]); bg.setAttribute('fill', getComputedStyle(document.body).backgroundColor || '#10111b');
  clone.insertBefore(bg, clone.firstChild);
  if (withFonts) { const f = document.getElementById('bundled-fonts'); if (f) { const st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = f.textContent; clone.insertBefore(st, clone.firstChild); } }
  return { text: '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(clone), w: vb[2], h: vb[3] };
}
function expDownload(blob, name) { const a = document.createElement('a'), url = URL.createObjectURL(blob); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); }
function expName(ext) { return `orrery-${['diamond', 'south', 'east'].includes(S.view) ? S.view : 'wheel'}-${S.layer}${(LAYERS[S.layer] || {}).from === 'own' ? '-made-for-this-page' : ''}${S.layer === 'D32' ? d32Slug() : ''}.${ext}`; }
function exportWheel(kind) {
  const r = exportSVGText(kind === 'png'); if (!r) { S.msg = 'Open the wheel or diamond view to export it.'; render(); return; }
  if (kind === 'svg') { expDownload(new Blob([r.text], { type: 'image/svg+xml' }), expName('svg')); return; }
  const img = new Image(), url = URL.createObjectURL(new Blob([r.text], { type: 'image/svg+xml' })), k = Math.max(1, 2000 / Math.max(r.w, r.h));
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = Math.round(r.w * k); c.height = Math.round(r.h * k);
    const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    c.toBlob(b => { if (b) expDownload(b, expName('png')); else { S.msg = 'The image could not be made in this browser.'; render(); } }, 'image/png');
  };
  img.onerror = () => { URL.revokeObjectURL(url); S.msg = 'The image could not be made in this browser.'; render(); };
  img.src = url;
}
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-export]'); if (t) exportWheel(t.dataset.export); });

