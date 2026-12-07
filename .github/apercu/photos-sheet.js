// Planches contact de photos libres (Wikimedia Commons) par métier, pour choisir la banque de photos.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.join(process.cwd(), 'apercu', 'photos'); fs.mkdirSync(OUT, { recursive: true });
const UA = { 'user-agent': 'CreasitePhotoBank/1.0 (https://github.com/berthemathias01-bit/cr-asite)' };
const Q = {
  resto: ['intitle:restaurant interior', 'intitle:restaurant table', 'intitle:brasserie interior'],
  resto2: ['intitle:dish plated', 'intitle:gastronomy dish', 'intitle:main course'],
  pizza: ['intitle:pizza'], burger: ['intitle:cheeseburger', 'intitle:burger -intitle:Hamburg -intitle:Hamburger'],
  sushi: ['intitle:sushi'], asian: ['intitle:ramen', 'intitle:noodles', 'intitle:pho'], indian: ['intitle:curry'],
  crepe: ['intitle:crêpe', 'intitle:crepes', 'intitle:galette'], frites: ['intitle:frites', 'intitle:"french fries"', 'intitle:chips fish'],
  kebab: ['intitle:kebab', 'intitle:döner'], mezze: ['intitle:mezze', 'intitle:hummus', 'intitle:meze'],
  cafe: ['intitle:café interior', 'intitle:coffeehouse', 'intitle:cafe terrace'], cafe2: ['intitle:cappuccino', 'intitle:espresso', 'intitle:latte'],
  bar: ['intitle:cocktail'], pub: ['intitle:beer glass', 'intitle:pub interior', 'intitle:beers'],
  boulang: ['intitle:bread', 'intitle:baguette', 'intitle:bakery'], boulang2: ['intitle:croissant', 'intitle:viennoiserie', 'intitle:croissants'],
  patis: ['intitle:pastry', 'intitle:éclair', 'intitle:tarte', 'intitle:macarons'], choco: ['intitle:chocolates', 'intitle:pralines', 'intitle:chocolate'],
  boucher: ['intitle:butcher', 'intitle:boucherie', 'intitle:meat counter'], fromage: ['intitle:cheese', 'intitle:fromage', 'intitle:cheeses'],
  primeur: ['intitle:vegetables market', 'intitle:fruit stall', 'intitle:greengrocer', 'intitle:vegetables'],
  poisson: ['intitle:fish market', 'intitle:fishmonger', 'intitle:poissonnerie'], vin: ['intitle:wine bottles', 'intitle:wine cellar', 'intitle:wine glass'],
  ferme: ['intitle:farm shop', 'intitle:vegetables basket', 'intitle:harvest vegetables'], epicerie: ['intitle:grocery', 'intitle:épicerie', 'intitle:delicatessen'],
  the: ['intitle:tea cup', 'intitle:coffee beans', 'intitle:teapot'],
  coiff: ['intitle:hair salon', 'intitle:hairdresser', 'intitle:coiffure'], barber: ['intitle:barber', 'intitle:barbershop'],
  beaute: ['intitle:manicure', 'intitle:nail salon', 'intitle:nail polish'], beaute2: ['intitle:cosmetics', 'intitle:beauty salon', 'intitle:skincare'],
  massage: ['intitle:massage'], tattoo: ['intitle:tattoo artist', 'intitle:tattooing', 'intitle:tattoo studio'],
  fleur: ['intitle:flower shop', 'intitle:florist', 'intitle:fleuriste'], fleur2: ['intitle:bouquet', 'intitle:roses bouquet'],
  garage: ['intitle:car repair', 'intitle:mechanic', 'intitle:workshop car'], garage2: ['intitle:car engine', 'intitle:engine bay'],
  pneu: ['intitle:tyre', 'intitle:tire wheel', 'intitle:tyres'], auto: ['intitle:car dealership', 'intitle:showroom car', 'intitle:car dealer'],
  moto: ['intitle:motorcycle'], autoec: ['intitle:driving school', 'intitle:steering wheel', 'intitle:car dashboard'],
  plomb: ['intitle:plumbing', 'intitle:plumber', 'intitle:copper pipes'], plomb2: ['intitle:bathroom', 'intitle:shower bathroom'],
  elec: ['intitle:electrician', 'intitle:electrical installation'], elec2: ['intitle:fuse box', 'intitle:electrical panel', 'intitle:distribution board'],
  couvr: ['intitle:roofer', 'intitle:roofing'], couvr2: ['intitle:roof tiles', 'intitle:slate roof', 'intitle:roof'],
  menuis: ['intitle:carpenter', 'intitle:joinery', 'intitle:woodworking'], menuis2: ['intitle:wood planks', 'intitle:workbench', 'intitle:woodwork'],
  bat: ['intitle:bricklayer', 'intitle:construction house', 'intitle:masonry'], bat2: ['intitle:renovation', 'intitle:painting wall', 'intitle:house painter'],
  jardin: ['intitle:garden', 'intitle:landscaping'], jardin2: ['intitle:gardener', 'intitle:lawn mower', 'intitle:hedge'],
  sante: ['intitle:physiotherapy', 'intitle:physiotherapist', 'intitle:osteopathy'], sante2: ['intitle:treatment room', 'intitle:stethoscope', 'intitle:medical office'],
  veto: ['intitle:veterinarian', 'intitle:veterinary'], chien: ['intitle:dog portrait', 'intitle:dog grooming', 'intitle:dog'], chat: ['intitle:cat portrait', 'intitle:cat'],
  sport: ['intitle:gym', 'intitle:fitness', 'intitle:dumbbells'], danse: ['intitle:dance studio', 'intitle:ballet class', 'intitle:dancers'],
  hotel: ['intitle:hotel room', 'intitle:hotel bedroom', 'intitle:hotel'], gite: ['intitle:cottage', 'intitle:farmhouse', 'intitle:gîte'],
  camping: ['intitle:camping', 'intitle:tent campsite', 'intitle:campsite'],
  photo: ['intitle:camera lens', 'intitle:photographer', 'intitle:camera'], photo2: ['intitle:photo studio', 'intitle:portrait studio', 'intitle:studio lighting'],
  mode: ['intitle:clothing store', 'intitle:clothes shop', 'intitle:boutique'], chauss: ['intitle:shoes', 'intitle:shoe shop'],
  bijou: ['intitle:jewellery', 'intitle:jewelry', 'intitle:gold ring'], livre: ['intitle:bookshop', 'intitle:bookstore', 'intitle:books'],
  optic: ['intitle:eyeglasses', 'intitle:spectacles', 'intitle:glasses'], velo: ['intitle:bicycle shop', 'intitle:bicycle'],
  deco: ['intitle:living room', 'intitle:interior design', 'intitle:sitting room'], jouet: ['intitle:toys', 'intitle:wooden toys', 'intitle:toy'],
  boutique: ['intitle:shop window', 'intitle:shopfront', 'intitle:storefront']
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clean = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
async function get(url, json) {
  for (let a = 0; a < 5; a++) {
    try { const r = await fetch(url, { headers: UA }); if (r.ok) return json ? r.json() : Buffer.from(await r.arrayBuffer()); if (r.status !== 429 && r.status < 500) return null; } catch {}
    await sleep(3000 * (a + 1));
  }
  return null;
}
async function search(q, quality) {
  const p = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', generator: 'search', gsrnamespace: '6', gsrlimit: '50',
    gsrsearch: `${q} filetype:bitmap${quality ? ' incategory:"Quality images"' : ''}`, prop: 'imageinfo', iiprop: 'url|size|extmetadata|mime', iiurlwidth: '330' });
  const j = await get('https://commons.wikimedia.org/w/api.php?' + p, true);
  return ((j && j.query && j.query.pages) || []).sort((a, b) => (a.index || 0) - (b.index || 0));
}
(async () => {
  const all = {};
  for (const [k, qs] of Object.entries(Q)) {
    const seen = new Set(), items = [];
    for (const quality of [true, false]) {
      for (const q of qs) {
        for (const pg of await search(q, quality)) {
          const ii = (pg.imageinfo || [])[0]; if (!ii || seen.has(pg.title)) continue;
          const ar = ii.width / ii.height;
          if (!/jpeg|png|webp/.test(ii.mime || '') || Math.max(ii.width, ii.height) < 1800 || ar < .62 || ar > 2.1) continue;
          const m = ii.extmetadata || {}, lic = clean((m.LicenseShortName || {}).value);
          if (!/^(CC0|Public domain|PD|CC BY(-SA)? [0-9.]+)/i.test(lic)) continue;
          seen.add(pg.title);
          items.push({ t: pg.title, url: ii.url, thumb: ii.thumburl, w: ii.width, h: ii.height, lic, by: clean((m.Artist || {}).value).slice(0, 80), land: ii.descriptionurl, q: quality ? 1 : 0 });
        }
        await sleep(300);
        if (items.length >= 16) break;
      }
      if (items.length >= 12) break;
    }
    all[k] = items.slice(0, 16);
    console.log(k, all[k].length, all[k].filter(x => x.q).length);
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(all));
  }
  // vignettes téléchargées une par une (le serveur d'images limite les rafales du navigateur)
  const thumbs = {};
  for (const k of Object.keys(all)) for (const x of all[k]) {
    const b = x.thumb && await get(x.thumb); thumbs[x.t] = b ? 'data:image/jpeg;base64,' + b.toString('base64') : '';
    await sleep(50);
  }
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const keys = Object.keys(all);
  for (let s = 0; s < keys.length; s += 3) {
    const html = keys.slice(s, s + 3).map(k => `<h3>${k} — ${Q[k][0].replace(/intitle:/g, '')}</h3><div class="g">` + all[k].map((x, i) => `<figure><img src="${thumbs[x.t]}"><figcaption>${i} · ${x.w}×${x.h} · ${x.lic.replace('Public domain', 'PD')}${x.q ? ' ★' : ''}</figcaption></figure>`).join('') + '</div>').join('');
    await page.setContent(`<style>body{font:14px sans-serif;margin:8px}h3{margin:10px 0 4px;font-size:18px}.g{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}figure{margin:0;position:relative}img{width:100%;height:120px;object-fit:cover;display:block;background:#ddd}figcaption{position:absolute;left:0;top:0;background:#000c;color:#fff;font-size:12px;padding:1px 4px;font-weight:700}</style>${html}`);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, `sheet-${String(s / 3).padStart(2, '0')}.png`), fullPage: true });
  }
  await b.close();
})();
