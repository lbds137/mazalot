// Static checks on the built Mazalot Orrery page: its keyboard guarantees and pinned fixes, read from the page's text,
// so they run without a browser (browser/ holds the tests that run the page). Plain node, no deps; exits nonzero on any failure.
// Usage: node check/static.js [path]   (default: dist/Natal_Orrery.html beside this checkout's natal-orrery/)
const fs = require('fs'), path = require('path'), vm = require('vm');
const file = process.argv[2] || path.join(__dirname, '..', 'dist', 'Natal_Orrery.html');
const built = fs.readFileSync(file, 'utf8');
// The tables of src/data/ are packed in the page (build.mjs). Their text is read after the page's, so a check that something is absent covers them too.
const packed = (/JSON\.parse\(unpackText\(`([^`]*)`\)\)/.exec(built) || [])[1] || '';
let tablesText = '', damage = ''; try { tablesText = require('zlib').inflateRawSync(Buffer.from(packed, 'base64')).toString('utf8'); } catch (e) { damage = e.message; }
const page = built + tablesText;
let failed = 0;
const check = (name, ok, detail) => { console.log((ok ? 'ok  ' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : '')); if (!ok) failed++; };
check('the packed tables can be unpacked', !!tablesText, damage);

// Window from a match to the end of its tag or attribute string (the same rule the plain orrery's check used): the scan
// skips ${...} interpolations by brace depth and stops at the first '>' or backtick outside one.
const winEnd = (from) => {
  for (let i = from, depth = 0; i < page.length; i++) {
    const c = page[i];
    if (depth > 0) { if (c === '{') depth++; else if (c === '}') depth--; }
    else if (c === '$' && page[i + 1] === '{') { depth = 1; i++; }
    else if (c === '>' || c === '`') return i;
  }
  return page.length;
};

// (a) every class="click" element is keyboard-reachable. A plain class="click" is a table row template:
// it carries tabindex and the kb-hint reference. Any other class~click target is a div or SVG button:
// it carries role="button" and tabindex.
const classClick = /class="[^"]*\bclick\b[^"]*"/g;
let clickCount = 0, rows = 0, rowNoTab = 0, rowNoHint = 0, otherNoRole = 0, otherNoTab = 0, m;
while ((m = classClick.exec(page))) {
  clickCount++;
  const end = m.index + m[0].length, win = page.slice(end, winEnd(end));
  if (m[0] === 'class="click"') {
    rows++;
    if (win.indexOf('tabindex=') < 0) rowNoTab++;
    if (win.indexOf('aria-describedby="kb-hint"') < 0) rowNoHint++;
  } else {
    if (win.indexOf('role="button"') < 0) otherNoRole++;
    if (win.indexOf('tabindex=') < 0) otherNoTab++;
  }
}
check('row templates (class="click") carry tabindex', rows > 0 && rowNoTab === 0, rows + ' row template(s), ' + rowNoTab + ' without tabindex');
check('row templates (class="click") reference kb-hint', rows > 0 && rowNoHint === 0, rowNoHint + ' without kb-hint');
check('other class~click targets carry role="button" and tabindex', otherNoRole === 0 && otherNoTab === 0, (clickCount - rows) + ' checked, ' + otherNoRole + ' without role, ' + otherNoTab + ' without tabindex');

// (b) every SVG g, polygon or path that the click delegate routes (data-key, data-house, data-ring) is
// a button with a tabindex (wheel-keys.js then leaves one Tab stop per ring), named by its <title> child or an aria-label
const svgRe = /<(g|polygon|path)\b/g;
let svgCount = 0, svgNoRole = 0, svgNoName = 0;
while ((m = svgRe.exec(page))) {
  const end = winEnd(m.index), win = page.slice(m.index, end);
  if (!/\bdata-(key|house|ring)=/.test(win)) continue;
  svgCount++;
  if (!/role="button"/.test(win) || !/tabindex="0"/.test(win)) svgNoRole++;
  // the <title> must be the tag's first child (after any ${...} template prefix), so a later element's title can't stand in;
  // end is the tag's closing '>'
  if (!/aria-label=/.test(win) && !/^>\s*(\$\{[^}]*\}\s*)*<title>/.test(page.slice(end, end + 300))) svgNoName++;
}
// Wheel aspect lines (<line class="asp" data-asp>) are the one deliberate exception: up to 80 of them would each be a
// Tab stop, so the keyboard reaches the same aspects through the Aspects tab's rows. Pinned both ways.
const aspLines = page.match(/<line \$\{a \? `class="asp" data-asp=[^`]*`/g) || [];
check('wheel aspect lines stay out of the Tab order, reached through aspect rows instead', aspLines.length === 1 && !/tabindex|role=/.test(aspLines[0]) && /aria-describedby="kb-hint" data-asp='/.test(page), aspLines.length + ' line template(s)');
check('SVG delegate targets are role="button" tabindex="0"', svgCount > 0 && svgNoRole === 0, svgCount + ' checked, ' + svgNoRole + ' without role or tabindex');
check('SVG delegate targets have a name (title or aria-label)', svgNoName === 0, svgNoName + ' without a name');

// (c)-(d) the keyboard bridge: Enter and Space dispatch a MouseEvent click and never call .click() on the
// target, ignore key auto-repeat, serve every routed action attribute, and walk rows with Home and End too
const bStart = page.indexOf('const ROW_ATTRS');
const bEnd = bStart < 0 ? -1 : page.indexOf('\n});', bStart);
const bridge = bStart < 0 || bEnd < 0 ? '' : page.slice(bStart, bEnd);
check('keyboard bridge present', bridge.length > 0);
check("bridge dispatches new MouseEvent('click') and never calls .click()", bridge.indexOf("new MouseEvent('click'") >= 0 && !/\.click\(\)/.test(bridge));
check('bridge guards ev.repeat', /if \(ev\.repeat\)/.test(bridge));
check('bridge handles Home and End', bridge.indexOf("'Home'") >= 0 && bridge.indexOf("'End'") >= 0);
// Enter and Space skip Alt, Ctrl and Meta combinations: the guard sits between the repeat guard and the target lookup
check('bridge ignores modified Enter and Space', /if \(ev\.repeat\) return;[^\n]*\n\s*if \(ev\.altKey \|\| ev\.ctrlKey \|\| ev\.metaKey\) return;/.test(bridge));
check('bridge ends at the selected tab when the target and the card buttons are gone after render', /if \(!to\) \{ const next = [^\n]*\|\| document\.querySelector\('\[role="tab"\]\[aria-selected="true"\]'\); if \(next\) next\.focus\(/.test(bridge));
check('bridge moves the roving tabindex to a refocused row', /querySelectorAll\('tr\.click'\)\.forEach\(r => r\.setAttribute\('tabindex', r === to \? '0' : '-1'\)\)/.test(bridge));

// (e) focus rings: SVG targets get a gold stroke (outlines on SVG g are drawn inconsistently), and points,
// whose hit circle is filled, ring that circle
const focusCss = (page.match(/g\[role="button"\]:focus-visible circle[^{]*\{[^}]*\}/) || [''])[0];
check('focus stroke rings point hit circles (circle.hit)', /g\[role="button"\]:focus-visible circle\.hit\b/.test(focusCss) && /stroke:var\(--gold\)/.test(focusCss));
check('focus stroke rings transparent hit circles and sector shapes', /circle\[fill="transparent"\]/.test(focusCss) && /path\[role="button"\]:focus-visible/.test(focusCss) && /polygon\[role="button"\]:focus-visible/.test(focusCss));
check('focused rows get an inset outline', /\.click:focus-visible\{outline:2px solid var\(--gold\); outline-offset:-2px\}/.test(page));
const rowAttrs = (page.match(/ROW_ATTRS\s*=\s*\[([^\]]*)\]/) || [])[1] || '';
const missing = ['asp', 'natasp', 'key', 'house', 'ring', 'paranjump'].filter(k => rowAttrs.indexOf("'" + k + "'") < 0);
const paRow = (page.match(/<tr [^>]*data-paranjump=[^>]*>/) || [''])[0];
check('the Zenith crossings rows are clickable and have a Tab stop', /class="click"/.test(paRow) && /tabindex=/.test(paRow));
check("ROW_ATTRS serves 'asp', 'natasp', 'key', 'house', 'ring' and 'paranjump'", missing.length === 0, missing.length ? 'missing ' + missing.join(', ') : '');

// (f) the hint span exists once and is referenced
const hints = page.split('id="kb-hint"').length - 1;
check('id="kb-hint" appears exactly once', hints === 1, hints + ' found');

// (g) the Alfonsine paran glyph reads the Behenian flag from pr.star, the field E.solveParans sets
// (src/chart/chart.js builds each paran as { star, starEvt, body, ... }, with no st field)
check("paran glyph reads pr.star.bh (not pr.st)", /\$\{pr\.star\.bh \? '✶' : '✦'\}/.test(page) && !/\bpr\.st\b/.test(page));

// (h), (i): what the AI scrub withholds and what a public file leaves out run on the page itself in browser/inside.spec.mjs.

// (i2) the two exports are called Export Full and Export Public everywhere on the page
const engine = fs.readFileSync(path.join(__dirname, '..', 'src', 'engine', 'astronomy-engine.js'), 'utf8').trim(), ownText = page.split(engine).join('').toLowerCase(); // the bundled engine's words are not the page's
const oldExport = ['Export Full Backup', 'Export JSON', 'Export Public JSON', '(scrubbed)', 'private export', 'sealed notes hidden', 'Overview note (public)', 'local-only', 'local sealed'].filter(s => ownText.includes(s.toLowerCase()));
check('no old name for an export or a note is left', oldExport.length === 0, oldExport.join(', '));

// (j) a selected card carries a Back and a Close chip, wired end to end: the bar renders both, the click
// delegate routes both and sets the back-stack, and the render restores the scroll
// (src/panels/inspector-positions-threads-timing.js selBar; src/app/04 click delegate; src/app/05 render)
const bar = page.indexOf('function selBar('), barSrc = bar >= 0 ? page.slice(bar, page.indexOf('\nfunction ', bar + 1)) : '';
check('selection bar renders a Back chip (data-selback) and a Close chip (data-selclose)', /data-selback/.test(barSrc) && /data-selclose/.test(barSrc));
check('inspector shows the bar over a selected card and clears the back-stack on the overview', /if \(!sel\) \{ S\.back = null; return overview\(L\); \}\s*return selBar\(\) \+ inspectSel\(sel, L\);/.test(page));
check('click delegate routes data-selback and data-selclose, and sets the back-stack from another tab', /\[data-selback\],\[data-selclose\]/.test(page) && /'selback' in t\.dataset/.test(page) && /'selclose' in t\.dataset/.test(page) && /function noteBack\(sel0, tab0\) \{[^\n]*S\.back = \{ tab: tab0, y: window\.scrollY \}/.test(page) && /\n  noteBack\(sel0, tab0\);/.test(page));
check('the 3D pick sets the back-stack through noteBack, as the click delegate does', /const tab0 = S\.tab, sel0 = S\.sel; S\.sel = best\.sel; S\.tab = 'inspect'; noteBack\(sel0, tab0\);/.test(page));
check('a click on another tab clears the back-stack; a click on the tab already open keeps it', /else if \(t\.dataset\.tab\) \{ S\.tab = t\.dataset\.tab; if \(S\.tab !== tab0\) S\.back = null;/.test(page));
check('the Back chip resolves its tab against the visible tabs, not the full list', /S\.back && visibleTabs\(\)\.find\(/.test(page) && /const tabs = visibleTabs\(\);/.test(page));
check('render restores the scroll after Back to a tab', /BACKY != null\) \{ window\.scrollTo\(/.test(page));
check('keyboard bridge falls back to the card\'s Back, then Close, button', /\.pane \[data-selback\]'\) \|\| document\.querySelector\('\.pane \[data-selclose\]'\)/.test(page));

// (k) the example chart file is labelled made-up and has the shape the page's import accepts
// (natal-orrery/example-chart.json; src/app/01-state-and-chart.js parseChartFile)
let ex = null; try { ex = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'example-chart.json'), 'utf8')); } catch (e) { /* the check below fails */ }
check('example chart is labelled made-up', !!ex && /made-up/i.test(ex.name || ''));
check('example chart has the format and version the import reads', !!ex && ex.format === 'orrery-chart' && /o\.format !== 'orrery-chart'/.test(page) && /o\.version !== 1 && o\.version !== 2/.test(page) && (ex.version === 1 || ex.version === 2));

// one table of aspect colours, so the wheel, its legend and the trees cannot disagree (it finds a copy written as trine: 'var(...)' or a # colour)
const aspTables = ownText.match(/\btrine: *['"`](?:var\(|#)/g) || [];
check('the aspect colours are defined once, for the wheel, its legend and the trees', aspTables.length === 1, aspTables.length + ' tables');
// the wheel's legend has one entry for the square and the opposition, drawn in the square's colour
const aspCol = n => (new RegExp('const ASP_COLOR = \\{[^}]*\\b' + n + ": '([^']+)'").exec(page) || [])[1];
check('the square and the opposition share the one colour their legend entry shows', !!aspCol('Square') && aspCol('Square') === aspCol('Opposition'), aspCol('Square') + ', ' + aspCol('Opposition'));

// (l) every inline script parses: src/ is joined into one script, so a syntax error in any file leaves the page blank.
// vm.Script compiles without running anything.
const scripts = [...page.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(s => !/\bsrc=/.test(s[1]));
const broken = scripts.map((s, i) => { try { new vm.Script(s[2]); return ''; } catch (e) { return 'script ' + (i + 1) + ': ' + e; } }).filter(Boolean);
check('every inline script parses', scripts.length > 0 && broken.length === 0, scripts.length + ' script(s)' + (broken.length ? ', ' + broken.join('; ') : ''));
// build.mjs hashes only a bare <script> for the content security policy, so a tag written any other way, anywhere in the page, would not run.
const dressed = (page.match(/<script(?![\w-])[^>]{0,60}>?/gi) || []).filter(t => t !== '<script>');
check('every script tag is bare, with no attribute', dressed.length === 0, dressed.map(t => JSON.stringify(t)).join(', ') || undefined);

// The version is one number, MAJOR.MINOR.PATCH, written in the title and the header; the changelog's newest numbered section is
// its entry, under an optional "Unreleased" one. Another build (a path was given) has its own changelog, so only the page is read.
const heads = [...fs.readFileSync(path.join(__dirname, '..', 'CHANGELOG.md'), 'utf8').matchAll(/^## (.+)$/gm)].map(m => m[1]), newest = heads[0] === 'Unreleased' ? heads[1] : heads[0], own = !process.argv[2];
const inTitle = (/<title>Mazalot Orrery · v([^<]+)<\/title>/.exec(page) || [])[1], inHeader = (/const ORRERY_VER = '([^']+)';/.exec(page) || [])[1], bothUseVer = /class="vtag"[^>]*aria-label="What's new, version \$\{ORRERY_VER\}"[^>]*>v\$\{ORRERY_VER\}</.test(page);
check('the version is the same in the title and the header' + (own ? ', and in the newest numbered changelog section' : ''), /^\d+\.\d+\.\d+$/.test(inTitle || '') && inTitle === inHeader && bothUseVer && (!own || inTitle === newest), `title ${inTitle}, header ${inHeader}, shared=${bothUseVer}${own ? ', changelog ' + newest : ''}`);

// The current release version must appear either in WHATS_NEW.entries (for visitor-visible changes) or in WHATS_NEW.quiet (nothing visible), not both.
const wnVerOk = v => typeof v === 'string' && /^\d+\.\d+\.\d+$/.test(v);
const wnCmpVer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); return (x[0] - y[0]) || (x[1] - y[1]) || (x[2] - y[2]); };
const wnDateOk = s => {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number), dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
};
const validWnItem = it => Array.isArray(it) && (it.length === 2 || (it.length === 3 && it[2] === 'adv')) && typeof it[0] === 'string' && !!it[0].trim() && typeof it[1] === 'string' && !!it[1].trim();
if (tablesText) {
  let wn = null; try { wn = JSON.parse(tablesText).WHATS_NEW; } catch (e) { /* checked below */ }
  const entries = wn && Array.isArray(wn.entries) ? wn.entries : [], quiet = wn && Array.isArray(wn.quiet) ? wn.quiet : [];
  const listed = entries.map(e => e && e.v);
  const badQuiet = quiet.filter(v => !wnVerOk(v));
  const badVers = entries.filter(e => !e || !wnVerOk(e.v)).map(e => e && e.v);
  const badDates = entries.filter(e => !e || !wnDateOk(e.date)).map(e => e && e.v);
  const dupes = listed.filter((v, i) => listed.indexOf(v) !== i);
  const badItems = entries.filter(e => !e || !Array.isArray(e.items) || !e.items.length || !e.items.every(validWnItem)).map(e => e && e.v);
  const outOfOrder = [];
  for (let i = 1; i < entries.length; i++) {
    const p = entries[i - 1], c = entries[i];
    if (p && c && wnVerOk(p.v) && wnVerOk(c.v) && wnDateOk(p.date) && wnDateOk(c.date) && (wnCmpVer(p.v, c.v) <= 0 || p.date < c.date)) outOfOrder.push(`${p.v}>${c.v}`);
  }
  const inEntries = listed.includes(inTitle), inQuiet = quiet.includes(inTitle);
  const okShape = entries.length > 0 && !badQuiet.length && !badVers.length && !badDates.length && !dupes.length && !badItems.length && !outOfOrder.length;
  check("current version is listed in What's new or marked quiet (not both)", !!wn && (inEntries !== inQuiet), `v${inTitle}: entries=${inEntries}, quiet=${inQuiet}`);
  check("What's new data has valid versions, dates, order, no duplicates, and valid items", okShape, `${entries.length} version(s)` + (badQuiet.length ? `, bad quiet: ${badQuiet.join(',')}` : '') + (badVers.length ? `, bad vers: ${badVers.join(',')}` : '') + (badDates.length ? `, bad dates: ${badDates.join(',')}` : '') + (dupes.length ? `, dupes: ${dupes.join(',')}` : '') + (badItems.length ? `, bad items: ${badItems.join(',')}` : '') + (outOfOrder.length ? `, order: ${outOfOrder.join(',')}` : ''));
}

// The page's content security policy (build.mjs) lets a script run only by its hash, and no script comes from a file.
if (own) {
  const csp = (/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/.exec(page) || [])[1] || '';
  const listed = (/(?:^|; )script-src ([^;]*)/.exec(csp) || ['', ''])[1].split(' ');
  const want = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(s => "'sha256-" + require('crypto').createHash('sha256').update(s[1]).digest('base64') + "'");
  check('the content security policy refuses by default and lists exactly the scripts of the page, by hash', csp.startsWith("default-src 'none';") && listed.join() === want.join(), listed.length + ' listed, ' + want.length + ' in the page');
}

// The link preview: chat apps read these tags from the page and fetch the picture from the site, where pages.yml puts social/card.png.
if (own) {
  const tag = n => (new RegExp(`<meta (?:property|name)="${n}" content="([^"]+)">`).exec(page) || [])[1];
  const png = fs.readFileSync(path.join(__dirname, '..', 'social', 'card.png')), isPng = png.subarray(0, 8).toString('hex') === '89504e470d0a1a0a', size = png.readUInt32BE(16) + 'x' + png.readUInt32BE(20);
  check('the link preview has its text, and its picture is the size the tags say', !!tag('og:title') && !!tag('og:description') && tag('og:description') === tag('description') && isPng && size === tag('og:image:width') + 'x' + tag('og:image:height'), `picture ${size}`);
  const v = require('crypto').createHash('sha256').update(png).digest('hex').slice(0, 8);
  check('the link preview picture has a new address when the picture changes, so chat apps drop their saved copy', tag('og:image') === `${tag('og:url')}card.png?v=${v}`, `src/index.html should end og:image in card.png?v=${v}`);
  check('the header and the link preview use the name in the title', page.includes('<h1>Mazalot <span>Orrery</span>') && tag('og:title') === 'Mazalot Orrery' && !page.includes('Natal Orrery'));
}

// The town list is packed (build-cities.py); the page's own reader must agree with zlib on every column, and give whole towns back.
{
  const box = { window: {}, atob, TextDecoder }, src = p => fs.readFileSync(path.join(__dirname, '..', 'src', p), 'utf8'), list = (/\/\*CITIES-BEGIN\*\/[\s\S]*?\/\*CITIES-END\*\//.exec(page) || [''])[0];
  vm.runInNewContext(list + src('app/unpack.js') + ';window.unpack = unpackCities; window.inflate = inflateRaw; window.text = unpackText', box);
  const D = box.window.CITIES || {}, cols = Object.keys(D).filter(k => k !== 'n'), off = cols.filter(k => { const b = Buffer.from(D[k], 'base64'); return !Buffer.from(box.window.inflate(new Uint8Array(b))).equals(require('zlib').inflateRawSync(b)); });
  const R = box.window.unpack(D), at = (name, zone, lat, lng) => R.name.some((x, i) => x === name && R.zone[i] === zone && Math.abs(R.lat[i] - lat) < 0.02 && Math.abs(R.lng[i] - lng) < 0.02);
  const whole = R.name.length === D.n && R.name.every((x, i) => x && R.zone[i] && R.cty[i] && Math.abs(R.lat[i]) <= 90 && Math.abs(R.lng[i]) <= 180);
  check('the packed town list unpacks to whole towns', cols.length === 8 && !off.length && whole && D.n > 20000 && at('London', 'Europe/London', 51.51, -0.13) && at('Shanghai', 'Asia/Shanghai', 31.22, 121.46) && at('Владимир', 'Europe/Moscow', 56.14, 40.4) && at('Quito', 'America/Guayaquil', -0.23, -78.52), `${D.n} towns` + (off.length ? ', differs from zlib: ' + off.join(', ') : ''));
  // the same reader unpacks the tables of src/data/ when the page opens; build.mjs holds the packed file to its sources
  let names = []; try { names = Object.keys(JSON.parse(tablesText)); } catch (e) { /* the check below fails */ }
  const taken = ((/const \{([^}]*)\} = JSON\.parse\(unpackText\(/.exec(built) || [])[1] || '').split(',').map(n => n.split(':')[0].trim()); // the names the page takes out of the packed text
  check('the packed tables unpack to the text that zlib gives, and the page takes out each of them', names.length > 0 && names.join() === taken.join() && box.window.text(packed) === tablesText, names.join(', '));
}
// A time shown in a zone goes through inZone (app/time.js), which knows the history that browsers leave out. validZone only asks whether a name exists.
{ const direct = [...page.matchAll(/timeZone:(?!\s*'UTC')[^,}]+/g)].map(m => m[0]); check('no code hands a zone to Intl past inZone', direct.length === 1 && page.includes('function validZone(tz) { try { new Intl.DateTimeFormat(\'en-US\', { timeZone: tz })'), direct.join(' | ')); }
check('the built page keeps the land-outline and reference attribution comments',
  page.includes('Natural Earth 1:110m (public domain) via world-atlas 2.0.2 (ISC)') &&
  page.includes('PyJHora 5 (AGPL-3.0)') &&
  page.includes('Swiss Ephemeris derived (AGPL)'));
// the note has one more decimal than the check's detail, so that a page just over 2 MB does not read as 2.00
if (own) { const mb = fs.statSync(file).size / 1e6; check('the page stays under 3 MB', mb < 3, mb.toFixed(2) + ' MB'); if (mb > 2) console.log('note: the page is over 2 MB (' + mb.toFixed(3) + ' MB)'); }

if (failed) { console.log(failed + ' check(s) failed'); process.exit(1); }
console.log('all static checks passed');
