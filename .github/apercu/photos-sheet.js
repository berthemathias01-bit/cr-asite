// Planches contact de photos libres (Wikimedia Commons, images labellisées qualité) par métier, pour choisir la banque de photos.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.join(process.cwd(), 'apercu', 'photos'); fs.mkdirSync(OUT, { recursive: true });
const UA = { 'user-agent': 'CreasitePhotoBank/1.0 (https://github.com/berthemathias01-bit/cr-asite)' };
const Q = [
  ['resto', 'restaurant interior'], ['resto2', 'restaurant dish plate'], ['pizza', 'pizza'], ['burger', 'hamburger'],
  ['sushi', 'sushi'], ['asian', 'noodles'], ['indian', 'curry'], ['crepe', 'crêpe'],
  ['frites', 'french fries'], ['kebab', 'kebab'], ['mezze', 'mezze'], ['cafe', 'café interior'],
  ['cafe2', 'cappuccino'], ['bar', 'cocktail'], ['pub', 'beer glass'], ['boulang', 'bread bakery'],
  ['boulang2', 'croissant'], ['patis', 'pastry'], ['choco', 'chocolates'], ['boucher', 'butcher shop'],
  ['fromage', 'cheese'], ['primeur', 'vegetables market stall'], ['poisson', 'fish market'], ['vin', 'wine bottles'],
  ['ferme', 'farm vegetables'], ['epicerie', 'grocery shop'], ['the', 'tea'], ['coiff', 'hair salon'],
  ['coiff2', 'hairdresser'], ['barber', 'barber shop'], ['beaute', 'manicure'], ['beaute2', 'cosmetics'],
  ['massage', 'massage'], ['tattoo', 'tattoo'], ['fleur', 'flower shop'], ['fleur2', 'bouquet flowers'],
  ['garage', 'car mechanic workshop'], ['garage2', 'car engine'], ['pneu', 'tyre'], ['auto', 'car showroom'],
  ['moto', 'motorcycle'], ['autoec', 'driving school car'], ['plomb', 'plumbing pipes'], ['plomb2', 'bathroom'],
  ['elec', 'electrician'], ['elec2', 'electrical panel'], ['couvr', 'roofer'], ['couvr2', 'roof tiles'],
  ['menuis', 'carpentry workshop'], ['menuis2', 'woodworking tools'], ['bat', 'construction worker'], ['bat2', 'house renovation'],
  ['jardin', 'garden'], ['jardin2', 'gardener'], ['sante', 'physiotherapy'], ['sante2', 'medical practice'],
  ['veto', 'veterinarian'], ['chien', 'dog'], ['chat', 'cat'], ['sport', 'fitness gym'],
  ['danse', 'dance studio'], ['hotel', 'hotel room'], ['gite', 'cottage'], ['camping', 'camping tent'],
  ['photo', 'photographer camera'], ['photo2', 'photo studio'], ['mode', 'clothing shop'], ['chauss', 'shoes shop'],
  ['bijou', 'jewellery'], ['livre', 'bookshop'], ['optic', 'eyeglasses'], ['velo', 'bicycle shop'],
  ['deco', 'living room interior'], ['jouet', 'toys'], ['boutique', 'shop window'], ['ville', 'Flanders town street']
];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clean = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
async function search(q, cat) {
  const p = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', generator: 'search', gsrnamespace: '6', gsrlimit: '40',
    gsrsearch: `${q} filetype:bitmap${cat ? ' incategory:"' + cat + '"' : ''}`, prop: 'imageinfo', iiprop: 'url|size|extmetadata|mime', iiurlwidth: '500' });
  for (let a = 0; a < 4; a++) {
    const r = await fetch('https://commons.wikimedia.org/w/api.php?' + p, { headers: UA });
    if (r.ok) return ((await r.json()).query || {}).pages || [];
    await sleep(5000 * (a + 1));
  }
  return [];
}
(async () => {
  const all = {};
  for (const [k, q] of Q) {
    const seen = new Set(), items = [];
    for (const cat of ['Quality images', 'Featured pictures on Wikimedia Commons', '']) {
      for (const pg of (await search(q, cat)).sort((a, b) => (a.index || 0) - (b.index || 0))) {
        const ii = (pg.imageinfo || [])[0]; if (!ii || seen.has(pg.title)) continue;
        if (!/jpeg|png|webp/.test(ii.mime || '') || ii.width < 1600 || ii.height < 1000) continue;
        const m = ii.extmetadata || {}, lic = clean((m.LicenseShortName || {}).value);
        if (!/^(CC0|Public domain|PD|CC BY(-SA)? [0-9.]+)/i.test(lic)) continue;
        seen.add(pg.title);
        items.push({ t: pg.title, url: ii.url, thumb: ii.thumburl, w: ii.width, h: ii.height, lic, by: clean((m.Artist || {}).value).slice(0, 80), land: ii.descriptionurl, q: cat ? 1 : 0 });
      }
      await sleep(400);
      if (items.length >= 16) break;
    }
    all[k] = items.slice(0, 16);
    console.log(k, all[k].length);
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(all));
  }
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const keys = Object.keys(all);
  for (let s = 0; s < keys.length; s += 4) {
    const html = keys.slice(s, s + 4).map(k => `<h3>${k} — ${Q.find(x => x[0] === k)[1]}</h3><div class="g">` + all[k].map((x, i) => `<figure><img src="${x.thumb}"><figcaption>${i} · ${x.w}×${x.h} · ${x.lic.replace('Public domain', 'PD')}${x.q ? ' ★' : ''}</figcaption></figure>`).join('') + '</div>').join('');
    await page.setContent(`<style>body{font:14px sans-serif;margin:8px}h3{margin:10px 0 4px;font-size:18px}.g{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}figure{margin:0;position:relative}img{width:100%;height:120px;object-fit:cover;display:block;background:#ddd}figcaption{position:absolute;left:0;top:0;background:#000c;color:#fff;font-size:12px;padding:1px 4px;font-weight:700}</style>${html}`);
    await page.waitForLoadState('networkidle', { timeout: 25000 }).catch(() => {});
    await page.screenshot({ path: path.join(OUT, `sheet-${String(s / 4).padStart(2, '0')}.png`), fullPage: true });
  }
  await b.close();
})();
