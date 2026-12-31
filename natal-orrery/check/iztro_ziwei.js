// Makes check/ziwei.json: made-up births worked out with the open library iztro 2.7, for check/more.js to hold the page's own Zi Wei rules to.
// iztro is not a dependency of this repo. Install it in a folder outside the repo and point the script there:
//   (cd /some/temp/dir && npm install iztro@2.7)
//   NODE_PATH=/some/temp/dir/node_modules node natal-orrery/check/iztro_ziwei.js
// A birth is its civil date (y, m, d), double hour (h: 0 is Zi, from midnight to 01:00; 11 is Hai) and f (1 a woman, 0 a man).
// The births already in the file are worked out again from those four, and the ones in MORE are added.
const fs = require('fs'), path = require('path'), { astro } = require('iztro');
const FILE = path.join(__dirname, 'ziwei.json');
// Zi-hour births, two of each sex, one of them in a leap month
const MORE = [[1931, 3, 8, 0, 0], [1958, 11, 23, 0, 1], [1987, 8, 2, 0, 0], [2004, 4, 1, 0, 1], [2023, 4, 10, 0, 0], [1969, 1, 30, 0, 1]];
const BRANCH = '子丑寅卯辰巳午未申酉戌亥', STEM = '甲乙丙丁戊己庚辛壬癸';
const STARS = ['紫微', '天机', '太阳', '武曲', '天同', '廉贞', '天府', '太阴', '贪狼', '巨门', '天相', '天梁', '七杀', '破军', '左辅', '右弼', '文昌', '文曲', '天魁', '天钺', '禄存', '天马', '擎羊', '陀罗', '火星', '铃星', '地空', '地劫'];

function row(y, m, d, h, f) {
  const a = astro.bySolar(`${y}-${m}-${d}`, h, f ? '女' : '男', true, 'zh-CN'), L = a.rawDates.lunarDate, [stem, branch] = a.rawDates.chineseDate.yearly;
  const s = {}, mk = {}, dec = [];
  for (const p of a.palaces) {
    const b = BRANCH.indexOf(p.earthlyBranch);
    for (const x of [...p.majorStars, ...p.minorStars, ...p.adjectiveStars]) if (STARS.includes(x.name)) { s[x.name] = b; if (x.mutagen) mk[x.name] = x.mutagen; }
    dec.push([b, p.decadal.range[0]]);
  }
  if (Object.keys(s).length !== STARS.length || Object.keys(mk).length !== 4) throw new Error(`${y}-${m}-${d} hour ${h}: ${Object.keys(s).length} stars and ${Object.keys(mk).length} marks`);
  // the second half of a leap month counts as the month after it
  return { y, m, d, h, f, ys: STEM.indexOf(stem), yb: BRANCH.indexOf(branch), month: L.lunarMonth + (L.isLeap && L.lunarDay > 15 ? 1 : 0), day: L.lunarDay, el: a.fiveElementsClass[0], s, mk, dec };
}

const births = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')).map(r => [r.y, r.m, r.d, r.h, r.f]) : [];
for (const b of MORE) if (!births.some(x => String(x) === String(b))) births.push(b);
fs.writeFileSync(FILE, JSON.stringify(births.map(b => row(...b))));
console.log(`${births.length} births written`);
