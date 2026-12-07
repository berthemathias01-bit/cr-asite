// Planches contact de photos libres (CC0 / domaine public) par métier, pour choisir la banque de photos.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.join(process.cwd(), 'apercu', 'photos'); fs.mkdirSync(OUT, { recursive: true });
const Q = [
  ['resto', 'restaurant interior'], ['resto2', 'chef plating dish'], ['bistro', 'bistro table wine'], ['pizza', 'pizza'],
  ['burger', 'burger fries'], ['sushi', 'sushi'], ['asian', 'noodles bowl'], ['indian', 'curry'],
  ['crepe', 'crepes'], ['frites', 'french fries'], ['kebab', 'kebab'], ['mezze', 'hummus mezze'],
  ['cafe', 'coffee shop'], ['cafe2', 'latte art'], ['bar', 'cocktail bar'], ['pub', 'beer glasses'],
  ['boulang', 'bread loaves'], ['boulang2', 'croissants'], ['patis', 'pastry cakes'], ['choco', 'chocolate'],
  ['boucher', 'butcher meat'], ['fromage', 'cheese'], ['primeur', 'vegetables market'], ['poisson', 'fish market'],
  ['vin', 'wine bottles'], ['ferme', 'farm produce'], ['epicerie', 'grocery store'], ['the', 'coffee beans'],
  ['coiff', 'hair salon'], ['coiff2', 'hairdresser'], ['barber', 'barber'], ['barber2', 'beard shave'],
  ['beaute', 'manicure'], ['beaute2', 'skincare beauty'], ['massage', 'massage'], ['tattoo', 'tattoo'],
  ['fleur', 'florist'], ['fleur2', 'flower bouquet'], ['garage', 'car mechanic'], ['garage2', 'car engine'],
  ['pneu', 'car tire'], ['auto', 'car dealership'], ['moto', 'motorcycle'], ['autoec', 'driving car'],
  ['plomb', 'plumber'], ['plomb2', 'bathroom faucet'], ['elec', 'electrician'], ['elec2', 'electrical wires'],
  ['couvr', 'roof tiles'], ['menuis', 'carpenter'], ['menuis2', 'woodworking'], ['bat', 'house renovation'],
  ['bat2', 'painting wall'], ['jardin', 'garden landscaping'], ['jardin2', 'gardener'], ['sante', 'physiotherapy'],
  ['sante2', 'yoga stretching'], ['veto', 'veterinarian'], ['chien', 'dog grooming'], ['sport', 'gym fitness'],
  ['danse', 'dance studio'], ['hotel', 'hotel room'], ['gite', 'cottage countryside'], ['camping', 'camping tent'],
  ['photo', 'photographer'], ['photo2', 'camera lens'], ['mode', 'clothing store'], ['chauss', 'shoes'],
  ['bijou', 'jewelry'], ['livre', 'bookstore'], ['optic', 'eyeglasses'], ['velo', 'bicycle'],
  ['deco', 'interior design living room'], ['jouet', 'toys'], ['boutique', 'boutique shop'], ['ville', 'french town street']
];
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const all = {};
  for (const [k, q] of Q) {
    const tries = [
      { q, license: 'cc0,pdm', source: 'stocksnap,wordpress,rawpixel,nappy', page_size: '20', mature: 'false' },
      { q, license: 'cc0,pdm', category: 'photograph', size: 'large', page_size: '20', mature: 'false' }
    ];
    let items = [];
    for (const p of tries) {
      for (let a = 0; a < 3; a++) {
        const r = await fetch('https://api.openverse.org/v1/images/?' + new URLSearchParams(p));
        if (r.status === 429) { await sleep(65000); continue; }
        if (r.ok) { const j = await r.json(); items.push(...(j.results || []).filter(x => (x.width || 0) >= 1200 && !items.some(y => y.id === x.id))); }
        break;
      }
      await sleep(3500);
      if (items.length >= 16) break;
    }
    all[k] = items.slice(0, 16).map(x => ({ id: x.id, url: x.url, thumb: x.thumbnail, w: x.width, h: x.height, src: x.source, lic: x.license, by: x.creator, t: x.title, land: x.foreign_landing_url }));
    console.log(k, all[k].length);
  }
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(all));
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const keys = Object.keys(all);
  for (let s = 0; s < keys.length; s += 4) {
    const html = keys.slice(s, s + 4).map(k => `<h3>${k} — ${Q.find(x => x[0] === k)[1]}</h3><div class="g">` + all[k].map((x, i) => `<figure><img src="${x.thumb}" onerror="this.src='${x.url}'"><figcaption>${i} · ${x.w}×${x.h} · ${x.src}</figcaption></figure>`).join('') + '</div>').join('');
    await page.setContent(`<style>body{font:14px sans-serif;margin:8px}h3{margin:10px 0 4px;font-size:18px}.g{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}figure{margin:0;position:relative}img{width:100%;height:120px;object-fit:cover;display:block;background:#ddd}figcaption{position:absolute;left:0;top:0;background:#000c;color:#fff;font-size:13px;padding:1px 4px;font-weight:700}</style>${html}`);
    await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT, `sheet-${String(s / 4).padStart(2, '0')}.png`), fullPage: true });
  }
  await b.close();
})();
