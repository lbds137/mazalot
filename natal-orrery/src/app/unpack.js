// ---------- packed data: the tables of src/data/ (build.mjs packs them) and the town list (build-cities.py says how) ----------
// A small reader of raw deflate (RFC 1951). It runs at once, with no promise to wait for, in any browser and from a file on a flash drive.
function inflateRaw(src) {
  let out = new Uint8Array(src.length * 6 + 1024), o = 0, p = 0, hold = 0, n = 0;
  const bits = k => { while (n < k) { hold |= (src[p++] || 0) << n; n += 8; } const v = hold & ((1 << k) - 1); hold >>>= k; n -= k; return v; };
  const room = k => { if (o + k > out.length) { const b = new Uint8Array(Math.max(out.length * 2, o + k)); b.set(out); out = b; } };
  const code = len => { const count = new Uint16Array(16), offs = new Uint16Array(16), sym = new Uint16Array(len.length); len.forEach(l => { count[l]++; }); count[0] = 0; for (let i = 1; i < 16; i++) offs[i] = offs[i - 1] + count[i - 1]; len.forEach((l, i) => { if (l) sym[offs[l]++] = i; }); return { count, sym }; };
  const read = h => { let c = 0, first = 0, at = 0; for (let l = 1; l < 16; l++) { c |= bits(1); const k = h.count[l]; if (c - k < first) return h.sym[at + c - first]; at += k; first = (first + k) << 1; c <<= 1; } throw new Error('The packed data in this page is damaged.'); };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = DB.map((_, i) => i < 4 ? 0 : (i >> 1) - 1), ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  for (let last = 0; !last;) {
    last = bits(1); const type = bits(2); let lit, dist;
    if (type === 0) { hold = n = 0; const k = src[p] | src[p + 1] << 8; p += 4; room(k); out.set(src.subarray(p, p + k), o); o += k; p += k; continue; }
    if (type === 3) throw new Error('The packed data in this page is damaged.');
    if (type === 1) { lit = code(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); dist = code(Array(30).fill(5)); }
    else {
      const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, cl = Array(19).fill(0); for (let i = 0; i < nc; i++) cl[ORDER[i]] = bits(3);
      const h = code(cl), len = []; while (len.length < nl + nd) { const s = read(h); if (s < 16) len.push(s); else { const v = s === 16 ? len[len.length - 1] : 0; for (let k = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); k--;) len.push(v); } }
      lit = code(len.slice(0, nl)); dist = code(len.slice(nl));
    }
    for (let s; (s = read(lit)) !== 256;) {
      if (s < 256) { room(1); out[o++] = s; continue; }
      const k = LB[s - 257] + bits(LX[s - 257]), d = read(dist); let from = o - DB[d] - bits(DX[d]); room(k); for (let i = 0; i < k; i++) out[o++] = out[from++];
    }
  }
  return out.subarray(0, o);
}
// Function declarations, not consts: the tables are unpacked at the top of the script, above this file.
function unpackBytes(s) { return inflateRaw(Uint8Array.from(atob(s), c => c.charCodeAt(0))); }
function unpackText(s) { return new TextDecoder().decode(unpackBytes(s)); }
// → { name, reg, cty, zone, lat, lng }: one array each, the largest town first
function unpackCities(D) {
  const raw = unpackBytes, text = unpackText, n = D.n;
  const pairs = s => { const b = raw(s); return i => b[i] | b[n + i] << 8; }, back = v => v & 1 ? -(v + 1) / 2 : v / 2, wrap = v => ((v + 32768) % 65536 + 65536) % 65536 - 32768;
  const [zones, regions, countries] = JSON.parse(text(D.tables)), names = text(D.names).split('\n'), cty = raw(D.country), reg = pairs(D.region), zone = pairs(D.zone), lat = pairs(D.lat), lng = pairs(D.lng), rank = pairs(D.rank);
  const R = { name: Array(n), reg: Array(n), cty: Array(n), zone: Array(n), lat: Array(n), lng: Array(n) };
  for (let i = 0, c = 0, r = 0, y = 0, x = 0; i < n; i++) {
    c += cty[i]; r = wrap(r + back(reg(i))); y = wrap(y + back(lat(i))); x = wrap(x + back(lng(i))); const k = rank(i);
    R.name[k] = names[i]; R.reg[k] = regions[r] || ''; R.cty[k] = countries[c] || ''; R.zone[k] = zones[zone(i)]; R.lat[k] = y / 100; R.lng[k] = x / 100;
  }
  return R;
}
