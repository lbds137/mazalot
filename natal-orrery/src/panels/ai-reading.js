// ---------- AI reading with the reader's own key (v4.26): sends only the reading text, never birth data ----------
const AI = { keys: { anthropic: '', openrouter: '' }, status: '', text: '', err: '', busy: false, ctl: null, forKey: '' };
// Providers: Anthropic directly, or OpenRouter (one key for many models, OpenAI-style chat completions).
const AI_PROV = {
  anthropic: { label: 'Anthropic', keyStore: 'aikey', modelStore: 'aimodel', model: 'claude-opus-5-5', ph: 'sk-ant-…', host: 'api.anthropic.com' },
  openrouter: { label: 'OpenRouter', keyStore: 'aikey_or', modelStore: 'aimodel_or', model: 'anthropic/claude-opus-5.5', ph: 'sk-or-…', host: 'openrouter.ai' }
};
const aiProv = () => (AI_PROV[store.get('aiprov', 'anthropic')] ? store.get('aiprov', 'anthropic') : 'anthropic');
const AI_MODEL_DEFAULT = AI_PROV.anthropic.model;
function aiKey() { const p = aiProv(); return AI.keys[p] || store.get(AI_PROV[p].keyStore, ''); }
function aiModel() { const P = AI_PROV[aiProv()]; return (store.get(P.modelStore, P.model) || P.model).trim(); }
function aiScrub(txt) {
  let s = String(txt || '');
  const kill = [];
  // The chart's own record and, in synastry or composite, the partner's: both people's name, place, date, time and zone.
  const recKill = (rec, date, tz) => {
    if (!rec) return;
    if (rec.name && rec.name.trim().length > 1) kill.push(rec.name.trim());
    if (rec.place) { kill.push(String(rec.place)); String(rec.place).split(',').map(x => x.trim()).filter(x => x.length > 2).forEach(x => kill.push(x)); }
    if (rec.date) kill.push(rec.date);
    if (rec.time) kill.push(rec.time);
    if (rec.tz) kill.push(rec.tz);
    if (date) { try { kill.push(fdate(date, tz)); kill.push(fdt(date, tz)); } catch (e) { } }
  };
  if (CUR) recKill(CUR, BIRTH && BIRTH.date);
  // The partner partnerRec() would pick, looked up without its side effect (it saves the
  // pick to S.partnerId) and without partnerBundle()'s chart: a scrub only reads.
  const prec = CUR && CHARTS.length > 1 ? (CHARTS.find(c => c.id === S.partnerId && c.id !== CUR.id) || CHARTS.find(c => c.id !== CUR.id) || null) : null;
  if (prec) { let pd = null; try { pd = utcOf(prec); } catch (e) { } recKill(prec, pd, prec.tz); }
  kill.filter(Boolean).sort((a, b) => b.length - a.length).forEach(k => { s = s.split(k).join('[withheld]'); });
  s = s.replace(/-?\d{1,3}\.\d{2,}°?\s*[NSEW]?/g, '[withheld]'); // decimal coordinates; also catches two-decimal ages and arcs
  s = s.replace(/\b(1[89]|20|21)\d{2}-\d{2}-\d{2}\b/g, '[date withheld]');
  // Every date fdate/fdt writes ("Jul 15, 2026", "Jul 15, 2026, 3:42 PM"): a solar return or progression date gives away the birthday.
  s = s.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, \d{4}(, \d{1,2}:\d{2}\s?[AP]M)?/g, '[date withheld]');
  return s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
function aiSourceText(L) {
  const div = document.createElement('div');
  try { div.innerHTML = chartReading(L); } catch (e) { return ''; }
  div.querySelectorAll('svg, button, input, select, script, style, .note, .jyguess, .sealedbox, .empty, .notes').forEach(n => n.remove());
  div.querySelectorAll('h1,h2,h3,h4,p,li,div,tr,section').forEach(n => n.insertAdjacentText('afterend', '\n'));
  return aiScrub(div.textContent.replace(/[ \t]+/g, ' '));
}
function aiMd(t) { return esc(t).split(/\n{2,}/).map(p => `<p>${p.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>')}</p>`).join(''); }
const aiOutHTML = () => (AI.text ? aiMd(AI.text) : '') + (AI.err ? `<p class="rose small">${esc(AI.err)}</p>` : '') + (AI.status ? `<p class="tiny muted">${esc(AI.status)}</p>` : '');
function aiPaint() { const o = document.getElementById('aiout'); if (o) o.innerHTML = aiOutHTML(); }
function aiBox(L) {
  const prov = aiProv(), P = AI_PROV[prov], src = aiSourceText(L), model = aiModel(), remembered = !!store.get(P.keyStore, '');
  let h = `<p class="small">Sends the written reading above, and nothing else, to the chosen model with your own API key (Anthropic, or OpenRouter for other models), and asks for one flowing interpretation. Your name, birth date, time, place and coordinates are never sent, and in synastry and composite neither are your partner's. Written-out dates, such as a return date or the end of a period, show as [date withheld], since they can give away the birthday; readings of timing layers are vaguer for it. The planet positions in the reading are sent, and they are the chart itself: someone with an ephemeris could work back from them to the birth date. The exact text that leaves this page is shown below.</p>`;
  h += `<div class="row"><span class="small">Provider</span>${Object.keys(AI_PROV).map(k => `<button type="button" class="chip ${k === prov ? 'on' : ''}" data-ai="prov:${k}" aria-pressed="${k === prov}">${AI_PROV[k].label}</button>`).join('')}</div>`;
  h += `<div class="row"><label>${P.label} API key <input type="password" id="aikey" autocomplete="off" spellcheck="false" placeholder="${aiKey() ? 'key set' : P.ph}" value=""></label><label class="small"><input type="checkbox" id="airemember" ${remembered ? 'checked' : ''}> Remember the key in this browser</label><span class="tiny muted">A remembered key is stored unencrypted in this browser's local storage, where anyone using this browser profile, or a browser extension, can read it.</span>${aiKey() ? '<button type="button" class="chip" data-ai="forget">Forget the key</button>' : ''}</div>`;
  h += `<div class="row"><label>Model <input type="text" id="aimodel" value="${esc(model)}" spellcheck="false" maxlength="60"></label><button type="button" class="chip on" data-ai="go" ${AI.busy ? 'disabled' : ''}>${AI.busy ? 'Writing…' : 'Write the AI reading'}</button>${AI.busy ? '<button type="button" class="chip" data-ai="stop">Stop</button>' : ''}</div>`;
  h += `<details><summary class="small">Text that will be sent (${src.length.toLocaleString()} characters)</summary><pre class="aisrc">${esc(src)}</pre></details>`;
  h += `<div id="aiout" class="aiout" aria-live="polite">${aiOutHTML()}</div>`;
  h += GUESS_S('ai', 'The request goes from this browser straight to ' + P.host + ' with the key typed here; nothing passes through any other server.' + (prov === 'openrouter' ? ' OpenRouter forwards the text to the company that runs the chosen model; model names take the form company/model, as listed on openrouter.ai/models.' : '') + ' A key that is not remembered lasts until the page is closed. The key never goes into exported chart files. The AI text is generated, not part of any tradition, and is not saved.');
  return box('AI reading (your own key)', h);
}
async function aiRun(L) {
  const key = aiKey(); if (!key) { AI.err = 'Enter an API key first.'; aiPaint(); return; }
  const src = aiSourceText(L); if (!src) { AI.err = 'There is no reading text to send.'; aiPaint(); return; }
  const prov = aiProv(), model = aiModel();
  const sys = 'You write astrological readings for the person whose chart notes you are given. Work only from the notes: do not add placements, dates or places that are not in them. Where a deity is named, use the Shakta names the notes use (the Mahavidyas and the Nityas); do not substitute Vedic deity names. Write warm, plain prose in a few short sections with bold headings, about 600 to 900 words.';
  const ask = 'Chart notes:\n\n' + src + '\n\nWrite one coherent reading from these notes.';
  let url, headers, body;
  if (prov === 'openrouter') {
    url = 'https://openrouter.ai/api/v1/chat/completions';
    headers = { 'content-type': 'application/json', authorization: 'Bearer ' + key };
    body = { model, max_tokens: 16000, stream: true, messages: [{ role: 'system', content: sys }, { role: 'user', content: ask }] };
  } else {
    url = 'https://api.anthropic.com/v1/messages';
    headers = { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2026-10-21', 'anthropic-dangerous-direct-browser-access': 'true' };
    body = { model, max_tokens: 16000, stream: true, system: sys, messages: [{ role: 'user', content: ask }] };
    if (/^claude-(opus-5-5|opus-5$|fable-5-[12]|sonnet-5-5)/.test(model)) { headers['anthropic-beta'] = 'server-side-fallback-2026-07-01'; body.fallbacks = 'default'; }
  }
  AI.text = ''; AI.err = ''; AI.status = 'Writing…'; AI.busy = true; AI.ctl = new AbortController(); render();
  try {
    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: AI.ctl.signal });
    if (!res.ok) { let m = res.status + ''; try { const j = await res.json(); m = (j.error && j.error.message) || m; } catch (e) { } throw new Error(res.status === 401 ? 'The API key was not accepted.' : res.status === 402 ? 'The OpenRouter account has no credit left.' : m); }
    const rd = res.body.getReader(), dec = new TextDecoder(); let buf = '', stop = '';
    for (;;) {
      const { value, done } = await rd.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      let i; while ((i = buf.indexOf('\n\n')) >= 0) {
        const chunk = buf.slice(0, i); buf = buf.slice(i + 2);
        const line = chunk.split('\n').find(l => l.startsWith('data:')); if (!line) continue;
        const data = line.slice(5).trim(); if (data === '[DONE]') continue;
        let ev; try { ev = JSON.parse(data); } catch (e) { continue; }
        if (prov === 'openrouter') {
          if (ev.error) throw new Error(ev.error.message || 'The API returned an error.');
          const ch = ev.choices && ev.choices[0]; if (!ch) continue;
          if (ch.delta && ch.delta.content) { AI.text += ch.delta.content; aiPaint(); }
          if (ch.finish_reason) stop = ch.finish_reason === 'length' ? 'max_tokens' : ch.finish_reason === 'content_filter' ? 'refusal' : ch.finish_reason;
          continue;
        }
        if (ev.type === 'content_block_delta' && ev.delta && ev.delta.type === 'text_delta') { AI.text += ev.delta.text; aiPaint(); }
        else if (ev.type === 'message_delta' && ev.delta && ev.delta.stop_reason) stop = ev.delta.stop_reason;
        else if (ev.type === 'error') throw new Error((ev.error && ev.error.message) || 'The API returned an error.');
      }
    }
    AI.status = stop === 'refusal' ? 'The model declined to write this reading.' : stop === 'max_tokens' ? 'The reading reached its length limit.' : `Written by ${model}.`;
  } catch (e) { AI.err = e.name === 'AbortError' ? 'Stopped.' : 'The reading could not be written: ' + e.message; AI.status = ''; }
  AI.busy = false; AI.ctl = null; render();
}
document.addEventListener('change', ev => {
  const t = ev.target; if (!t) return;
  const p = aiProv(), P = AI_PROV[p];
  if (t.id === 'aikey') { const v = t.value.trim(); AI.keys[p] = v; if (document.getElementById('airemember') && document.getElementById('airemember').checked) store.set(P.keyStore, v); t.value = ''; render(); }
  else if (t.id === 'airemember') { if (t.checked && AI.keys[p]) store.set(P.keyStore, AI.keys[p]); if (!t.checked) { AI.keys[p] = AI.keys[p] || store.get(P.keyStore, ''); try { localStorage.removeItem('natal-orrery.' + P.keyStore); } catch (e) { } } }
  else if (t.id === 'aimodel') store.set(P.modelStore, t.value.trim() || P.model);
});
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-ai]'); if (!t) return;
  if (t.dataset.ai === 'go') aiRun(layer());
  else if (t.dataset.ai === 'stop' && AI.ctl) AI.ctl.abort();
  else if (t.dataset.ai === 'forget') { const P = AI_PROV[aiProv()]; AI.keys[aiProv()] = ''; try { localStorage.removeItem('natal-orrery.' + P.keyStore); } catch (e) { } render(); }
  else if (t.dataset.ai.startsWith('prov:') && !AI.busy) { const k = t.dataset.ai.slice(5); if (AI_PROV[k]) { store.set('aiprov', k); AI.err = ''; render(); } }
});
