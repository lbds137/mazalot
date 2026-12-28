// ---------- AI reading with the reader's own key (v4.26): sends only the reading text, never birth data ----------
const AI = { keys: {}, status: '', text: '', err: '', busy: false, ctl: null, forKey: '', models: {} };
// Providers. Anthropic has its own API; every other one speaks the OpenAI chat-completions format at base + '/chat/completions'.
// list: the model dropdown is filled from GET base + '/models' (a typed name is used if that call fails).
// keyless: a key is optional. blocked: the provider refuses requests from web pages (CORS), so the page cannot call it.
// note: one neutral line on the free tier and on what the provider may keep (as each provider's own pages state them, December 2026).
const AI_PROV = {
  anthropic: { label: 'Anthropic', kind: 'anthropic', keyStore: 'aikey', modelStore: 'aimodel', model: 'claude-opus-5-5', ph: 'sk-ant-…', base: 'https://api.anthropic.com/v1',
    note: 'Paid only, no free tier. Under its commercial API terms, prompts are not used for training.' },
  openrouter: { label: 'OpenRouter', kind: 'openai', keyStore: 'aikey_or', modelStore: 'aimodel_or', model: 'anthropic/claude-opus-5.5', ph: 'sk-or-…', base: 'https://openrouter.ai/api/v1',
    note: 'Free models (names ending in :free): 50 requests a day, or 1,000 a day once 10 credits have been bought. Free models may be served by providers that log prompts or use them for training.' },
  groq: { label: 'Groq', kind: 'openai', keyStore: 'aikey_groq', modelStore: 'aimodel_groq', model: 'openai/gpt-oss-120b', ph: 'gsk_…', base: 'https://api.groq.com/openai/v1', list: true, maxTok: 4096,
    note: 'Free plan with per-model limits (for example 100 requests a day on the gpt-oss models; your own limits are listed in the Groq console). Prompts may be kept up to 30 days for abuse checks unless Zero Data Retention is switched on under Data Controls.' },
  gemini: { label: 'Google Gemini', kind: 'openai', keyStore: 'aikey_gem', modelStore: 'aimodel_gem', model: 'gemini-2.5-flash', ph: 'AI Studio key', base: 'https://generativelanguage.googleapis.com/v1beta/openai', list: true, maxTok: 8192,
    note: 'Free tier with per-model daily limits (listed in Google AI Studio). On the free tier, prompts and responses may be used to improve Google products and read by human reviewers.' },
  cloudflare: { label: 'Cloudflare Workers AI', kind: 'openai', keyStore: 'aikey_cf', modelStore: 'aimodel_cf', model: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', ph: 'API token', base: 'https://api.cloudflare.com/client/v4/accounts/ACCOUNT_ID/ai/v1', blocked: true,
    note: '10,000 neurons a day free; Cloudflare states it does not train on Workers AI content. Not usable from this page: Cloudflare\'s API refuses requests from web pages (CORS). A Worker or AI Gateway of your own that allows them can be entered under Custom.' },
  ovh: { label: 'OVHcloud AI Endpoints', kind: 'openai', keyStore: 'aikey_ovh', modelStore: 'aimodel_ovh', model: 'Meta-Llama-3_3-70B-Instruct', ph: 'optional', base: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1', list: true, keyless: true, maxTok: 4096,
    note: 'Works without a key (anonymous tier: 2 requests a minute per IP address and model); a key from an OVHcloud Public Cloud project raises the limit. OVHcloud states prompts are not stored or used for training.' },
  custom: { label: 'Custom (OpenAI-compatible)', kind: 'openai', keyStore: 'aikey_custom', modelStore: 'aimodel_custom', model: '', ph: 'if the endpoint needs one', base: '', list: true, keyless: true, custom: true, maxTok: 4096,
    note: 'Any endpoint that speaks the OpenAI chat-completions format and allows requests from web pages (CORS). Its limits and what it keeps depend on who runs it.' }
};
const aiProv = () => (AI_PROV[store.get('aiprov', 'anthropic')] ? store.get('aiprov', 'anthropic') : 'anthropic');
const AI_MODEL_DEFAULT = AI_PROV.anthropic.model;
function aiKey(p = aiProv()) { return AI.keys[p] || store.get(AI_PROV[p].keyStore, ''); }
function aiModel() { const P = AI_PROV[aiProv()]; return (store.get(P.modelStore, P.model) || P.model || '').trim(); }
// the base URL: fixed per provider, or the one typed for Custom (https only, or plain http on this computer)
function aiBase(prov = aiProv()) { const P = AI_PROV[prov]; if (!P.custom) return P.base; const u = String(store.get('aibase_custom', '') || '').trim().replace(/\/+$/, ''); return /^(https:\/\/([^\s:/?#@\\]+|\[[\da-f:.]+\])|http:\/\/(localhost|127\.0\.0\.1))(:\d+)?(\/[^\s?#]*)?$/i.test(u) ? u : ''; }
const aiHost = () => { try { return new URL(aiBase()).host; } catch (e) { return 'the endpoint'; } };
// chat models only: speech, transcription, embedding, guard and image models are left out of the dropdown
const AI_NOT_CHAT = /(whisper|tts|embed|bge|guard|moderation|rerank|playai|orpheus|imagen|veo|aqa|nvr-|vision-only)/i;
// force: the reader pressed "Load model list". Custom never loads on its own, so the key goes to a typed address only on a click.
// A failed load is not retried by renders for 30 seconds (each load ends in a render), but a click always retries.
async function aiLoadModels(prov, force) {
  const P = AI_PROV[prov], base = aiBase(prov), key = aiKey(prov), sig = base + '|' + key;
  if (!P.list || P.blocked || !base || (!key && !P.keyless) || (P.custom && !force)) return;
  const m = AI.models[prov]; if (!force && m && m.sig === sig && (!m.err || Date.now() - m.at < 30000)) return;
  AI.models[prov] = { sig, loading: true, list: [], err: '', at: Date.now() };
  try {
    const res = await fetch(base + '/models', { headers: key ? { authorization: 'Bearer ' + key } : {} });
    if (!res.ok) throw new Error(res.status === 401 || res.status === 403 ? 'the key was not accepted' : 'status ' + res.status);
    const j = await res.json(), data = Array.isArray(j.data) ? j.data : Array.isArray(j.models) ? j.models : [];
    const ids = [...new Set(data.filter(x => x && (x.context_length == null || x.context_length > 0) && x.active !== false).map(x => String(x.id || x.name || '').replace(/^models\//, '')).filter(id => id && !AI_NOT_CHAT.test(id)))].sort();
    if (!ids.length) throw new Error('the list was empty');
    AI.models[prov] = { sig, loading: false, list: ids, err: '', at: Date.now() };
  } catch (e) { AI.models[prov] = { sig, loading: false, list: [], err: e.message === 'Failed to fetch' ? 'the request was refused or the network is offline' : e.message, at: Date.now() }; }
  // not while the reader is typing in one of the AI fields: the list shows at the next render (their change event)
  const ae = document.activeElement; if (aiProv() === prov && !AI.busy && !(ae && /^(aibase|aikey|aimodel|aimodelsel)$/.test(ae.id))) render();
}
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
    // the birth moment as the birthplace's clock has it, and as the page's chosen place would show it
    if (date) for (const z of [tz, tzOf()]) { try { kill.push(fdate(date, z)); kill.push(fdt(date, z)); } catch (e) { } }
  };
  if (CUR) recKill(CUR, BIRTH && BIRTH.date, zoneOf(CUR));
  // The partner partnerRec() shows, read through partnerPick() (no S.partnerId write) and
  // without partnerBundle()'s chart: a scrub only reads.
  const prec = partnerPick();
  if (prec) { let pd = null; try { pd = utcOf(prec); } catch (e) { } recKill(prec, pd, zoneOf(prec)); }
  // A name that is only the start or middle of a longer word stays ("Ann" in "Annual"); a capital right after it, as in "AnnMoon", still counts as its end.
  // The two ends differ on purpose: a capitalised name is withheld even glued to what comes before it ("JoAnn"), since hiding too much is the safe side.
  const whole = k => new RegExp((/^\p{Ll}/u.test(k) ? '(?<![\\p{L}\\p{M}])' : /^\d/.test(k) ? '(?<!\\d)' : '') + k.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') + (/[\p{L}\p{M}]$/u.test(k) ? '(?![\\p{Ll}\\p{M}])' : /\d$/.test(k) ? '(?!\\d)' : ''), 'gu');
  const kills = kill.filter(Boolean).sort((a, b) => b.length - a.length).map(whole), run = () => kills.forEach(re => { s = s.replace(re, '[withheld]'); });
  // aiSourceText marks element edges with U+200B, so a name set against its neighbour with no space is still a whole word.
  // The second pass, with the marks gone, finds one that is split between elements.
  run(); s = s.replace(/\u200b/g, ''); run();
  s = s.replace(/-?\d{1,3}\.\d{2,}°?(\s*[NSEW]\b)?/g, '[withheld]'); // decimal coordinates; also catches two-decimal ages and arcs
  s = s.replace(/\b(1[89]|20|21)\d{2}-\d{2}-\d{2}\b/g, '[date withheld]');
  // Every date fdate/fdt writes ("Jul 15, 2026", "Jul 15, 2026, 3:42 PM"): a solar return or progression date gives away the birthday.
  s = s.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, \d{4}(, \d{1,2}:\d{2}\s?[AP]M)?/g, '[date withheld]');
  // Any clock time left, the rectified birth time among them.
  s = s.replace(/(?<!\d)\d{1,2}:\d{2}(:\d{2})?(\s?[AP]M)?(?!\d)/g, '[time withheld]');
  return s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
function aiSourceText(L) {
  const div = document.createElement('div');
  try { div.innerHTML = chartReading(L); } catch (e) { return ''; }
  div.querySelectorAll('svg, button, input, select, script, style, .note, .jyguess, .sealedbox, .empty, .notes').forEach(n => n.remove());
  div.querySelectorAll('h1,h2,h3,h4,p,li,div,tr,section').forEach(n => n.insertAdjacentText('afterend', '\n'));
  div.querySelectorAll('*').forEach(n => { n.insertAdjacentText('beforebegin', '\u200b'); n.insertAdjacentText('afterend', '\u200b'); });
  return aiScrub(div.textContent.replace(/[ \t]+/g, ' '));
}
function aiMd(t) { return esc(t).split(/\n{2,}/).map(p => `<p>${p.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>')}</p>`).join(''); }
const aiOutHTML = () => (AI.text ? aiMd(AI.text) : '') + (AI.err ? `<p class="rose small">${esc(AI.err)}</p>` : '') + (AI.status ? `<p class="tiny muted">${esc(AI.status)}</p>` : '');
function aiPaint() { const o = document.getElementById('aiout'); if (o) o.innerHTML = aiOutHTML(); }
function aiBox(L) {
  const prov = aiProv(), P = AI_PROV[prov], src = aiSourceText(L), model = aiModel(), remembered = !!store.get(P.keyStore, ''), ml = AI.models[prov];
  if (P.list && !P.blocked && !P.custom) setTimeout(() => aiLoadModels(prov), 0);
  let h = `<p class="small">Sends the written reading above, and nothing else, to the chosen model with your own API key (from the provider chosen below), and asks for one flowing interpretation. Your name, birth date, time, place and coordinates are never sent, and in synastry and composite neither are your partner's.</p><p class="small">Written-out dates, such as a return date or the end of a period, show as [date withheld], and clock times as [time withheld], since they can give away the birthday; readings of timing layers are vaguer for it.</p><p class="small">The planet positions in the reading are sent, and they are the chart itself: someone with an ephemeris could work back from them to the birth date. The exact text that leaves this page is shown below.</p>`;
  h += `<div class="row"><span class="small">Provider</span>${Object.keys(AI_PROV).map(k => `<button type="button" class="chip ${k === prov ? 'on' : ''}" data-ai="prov:${k}" aria-pressed="${k === prov}">${AI_PROV[k].label}</button>`).join('')}</div>`;
  h += `<p class="tiny aiprovnote${P.blocked ? ' rose' : ''}" id="aiprovnote">${esc(P.label)}: ${esc(P.note)}</p>`;
  if (P.custom) h += `<div class="row"><label>Base URL <input type="url" id="aibase" value="${esc(store.get('aibase_custom', '') || '')}" placeholder="https://example.com/v1" spellcheck="false" maxlength="200"></label>${store.get('aibase_custom', '') && !aiBase() ? '<span class="tiny rose">The base URL must start with https:// (or http://localhost).</span>' : '<span class="tiny muted">Requests go to the base URL followed by /chat/completions and /models.</span>'}</div>`;
  if (!P.blocked) {
    h += `<div class="row"><label>${esc(P.label)} API key${P.keyless ? ' (optional)' : ''} <input type="password" id="aikey" autocomplete="off" spellcheck="false" placeholder="${aiKey() ? 'key set' : P.ph}" value=""></label><label class="small"><input type="checkbox" id="airemember" ${remembered ? 'checked' : ''}> Remember the key in this browser</label><span class="tiny muted">A remembered key is stored unencrypted in this browser's local storage, where anyone using this browser profile, or a browser extension, can read it.</span>${aiKey() ? '<button type="button" class="chip" data-ai="forget">Forget the key</button>' : ''}</div>`;
    const useList = P.list && ml && ml.list.length;
    const modelCtl = useList
      ? `<label>Model <select id="aimodelsel">${(ml.list.includes(model) ? [] : [model]).filter(Boolean).concat(ml.list).map(id => `<option value="${esc(id)}" ${id === model ? 'selected' : ''}>${esc(id)}</option>`).join('')}</select></label>`
      : `<label>Model <input type="text" id="aimodel" value="${esc(model)}" spellcheck="false" maxlength="100"></label>`;
    const listNote = !P.list ? '' : ml && ml.loading ? '<span class="tiny muted">Loading the model list…</span>' : ml && ml.err ? `<span class="tiny muted">The model list could not be loaded (${esc(ml.err)}); type a model name.</span>` : !useList && !aiKey() && !P.keyless ? '<span class="tiny muted">The model list loads once a key is entered.</span>' : '';
    const loadBtn = P.custom && aiBase() && !(ml && ml.loading) ? `<button type="button" class="chip" data-ai="models" title="Asks ${esc(aiHost())} for its model list, sending the key if one is set">Load model list</button>` : '';
    const ready = !!aiBase() && !!model;
    h += `<div class="row">${modelCtl}${listNote}${loadBtn}<button type="button" class="chip on" data-ai="go" ${AI.busy || !ready ? 'disabled' : ''}>${AI.busy ? 'Writing…' : 'Write the AI reading'}</button>${AI.busy ? '<button type="button" class="chip" data-ai="stop">Stop</button>' : ''}</div>`;
  }
  h += `<details><summary class="small">Text that will be sent (${src.length.toLocaleString()} characters)</summary><pre class="aisrc">${esc(src)}</pre></details>`;
  h += `<div id="aiout" class="aiout" aria-live="polite">${aiOutHTML()}</div>`;
  h += GUESS_S('ai', 'The request goes from this browser straight to ' + aiHost() + ' with the key typed here; nothing passes through any other server.' + (prov === 'openrouter' ? ' OpenRouter forwards the text to the company that runs the chosen model; model names take the form company/model, as listed on openrouter.ai/models.' : '') + ' ¶Key, text and terms¶A key that is not remembered lasts until the page is closed. The key never goes into exported chart files. The AI text is generated, not part of any tradition, and is not saved. The provider notes give each provider\'s free limits and data terms as its own pages state them in December 2026; they change, so check the provider before relying on them.');
  return box('AI reading (your own key)', h);
}
async function aiRun(L) {
  const P = AI_PROV[aiProv()], key = aiKey(); if (P.blocked) return; if (!key && !P.keyless) { AI.err = 'Enter an API key first.'; aiPaint(); return; }
  if (!aiBase()) { AI.err = 'Enter a base URL first.'; aiPaint(); return; }
  const src = aiSourceText(L); if (!src) { AI.err = 'There is no reading text to send.'; aiPaint(); return; }
  const prov = aiProv(), model = aiModel();
  const sys = 'You write astrological readings for the person whose chart notes you are given. Work only from the notes: do not add placements, dates or places that are not in them. ' + (S.shakta ? 'Where a deity is named, use the Shakta names the notes use (the Mahavidyas and the Nityas); do not substitute Vedic deity names.' : 'Where a deity is named, use the classical Vedic names the notes use; do not substitute other names.') + ' Write warm, plain prose in a few short sections with bold headings, about 600 to 900 words.';
  const ask = 'Chart notes:\n\n' + src + '\n\nWrite one coherent reading from these notes.';
  let url, headers, body;
  if (P.kind === 'openai') {
    url = aiBase() + '/chat/completions';
    headers = { 'content-type': 'application/json' }; if (key) headers.authorization = 'Bearer ' + key;
    body = { model, max_tokens: P.maxTok || 16000, stream: true, messages: [{ role: 'system', content: sys }, { role: 'user', content: ask }] };
  } else {
    url = 'https://api.anthropic.com/v1/messages';
    headers = { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2026-10-21', 'anthropic-dangerous-direct-browser-access': 'true' };
    body = { model, max_tokens: 16000, stream: true, system: sys, messages: [{ role: 'user', content: ask }] };
    if (/^claude-(opus-5-5|opus-5$|fable-5-[12]|sonnet-5-5)/.test(model)) { headers['anthropic-beta'] = 'server-side-fallback-2026-07-01'; body.fallbacks = 'default'; }
  }
  AI.text = ''; AI.err = ''; AI.status = 'Writing…'; AI.busy = true; AI.ctl = new AbortController(); render();
  try {
    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: AI.ctl.signal });
    if (!res.ok) { let m = res.status + ''; try { const j = await res.json(); m = (j.error && j.error.message) || m; } catch (e) { } throw new Error(res.status === 401 ? 'The API key was not accepted.' : res.status === 402 ? 'The account has no credit left.' : res.status === 429 ? 'The provider\'s rate limit was reached; wait a little and try again.' : m); }
    const rd = res.body.getReader(), dec = new TextDecoder(); let buf = '', stop = '';
    for (;;) {
      const { value, done } = await rd.read(); if (done) break;
      buf = (buf + dec.decode(value, { stream: true })).replace(/\r\n/g, '\n');
      let i; while ((i = buf.indexOf('\n\n')) >= 0) {
        const chunk = buf.slice(0, i); buf = buf.slice(i + 2);
        const line = chunk.split('\n').find(l => l.startsWith('data:')); if (!line) continue;
        const data = line.slice(5).trim(); if (data === '[DONE]') continue;
        let ev; try { ev = JSON.parse(data); } catch (e) { continue; }
        if (P.kind === 'openai') {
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
  } catch (e) { AI.err = e.name === 'AbortError' ? 'Stopped.' : e instanceof TypeError && /fetch/i.test(e.message) ? `The browser could not reach ${aiHost()}. The provider may refuse requests from web pages (CORS), or the network is offline.` : 'The reading could not be written: ' + e.message; AI.status = ''; }
  AI.busy = false; AI.ctl = null; render();
}
document.addEventListener('change', ev => {
  const t = ev.target; if (!t) return;
  const p = aiProv(), P = AI_PROV[p];
  if (t.id === 'aikey') { const v = t.value.trim(); AI.keys[p] = v; REFOCUS = '#aikey'; if (document.getElementById('airemember') && document.getElementById('airemember').checked) store.set(P.keyStore, v); t.value = ''; render(); }
  else if (t.id === 'airemember') { if (t.checked && AI.keys[p]) store.set(P.keyStore, AI.keys[p]); if (!t.checked) { AI.keys[p] = AI.keys[p] || store.get(P.keyStore, ''); try { localStorage.removeItem('natal-orrery.' + P.keyStore); } catch (e) { } } }
  else if (t.id === 'aimodel' || t.id === 'aimodelsel') { store.set(P.modelStore, t.value.trim() || P.model); if (P.custom) render(); }
  else if (t.id === 'aibase') { store.set('aibase_custom', t.value.trim()); REFOCUS = '#aibase'; render(); }
});
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-ai]'); if (!t) return;
  if (t.dataset.ai === 'go') aiRun(layer());
  else if (t.dataset.ai === 'stop' && AI.ctl) AI.ctl.abort();
  else if (t.dataset.ai === 'models') aiLoadModels(aiProv(), true);
  else if (t.dataset.ai === 'forget') { const P = AI_PROV[aiProv()]; AI.keys[aiProv()] = ''; try { localStorage.removeItem('natal-orrery.' + P.keyStore); } catch (e) { } render(); }
  else if (t.dataset.ai.startsWith('prov:') && !AI.busy) { const k = t.dataset.ai.slice(5); if (AI_PROV[k]) { store.set('aiprov', k); AI.err = ''; render(); } }
});
