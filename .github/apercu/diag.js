const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.join(process.cwd(), 'apercu'); fs.mkdirSync(OUT, { recursive: true });
const LIVE = 'https://berthemathias01-bit.github.io/cr-asite/';
const res = {};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'fr-FR', timezoneId: 'Europe/Paris' });
  const page = await ctx.newPage();
  await page.goto(LIVE, { waitUntil: 'domcontentloaded' }).catch(e => { res.live = String(e); });
  await page.waitForTimeout(1500);
  res.tests = await page.evaluate(async () => {
    const out = {};
    const j = async (k, u, f) => { try { const r = await fetch(u); const t = await r.text(); let x; try { x = JSON.parse(t); } catch { x = t.slice(0, 300); } out[k] = { status: r.status, data: f ? f(x) : x }; } catch (e) { out[k] = { error: String(e) }; } };
    const ov = x => ({ count: x.result_count, items: (x.results || []).slice(0, 12).map(r => ({ id: r.id, title: r.title, url: r.url, thumb: r.thumbnail, w: r.width, h: r.height, lic: r.license, src: r.source, creator: r.creator })) });
    await j('ov_boulangerie_cc0', 'https://api.openverse.org/v1/images/?q=boulangerie&license=cc0,pdm&page_size=20', ov);
    await j('ov_bakery_cc0', 'https://api.openverse.org/v1/images/?q=bakery%20bread&license=cc0,pdm&page_size=20', ov);
    await j('ov_bakery_comm', 'https://api.openverse.org/v1/images/?q=bakery%20bread&license_type=commercial&page_size=20&aspect_ratio=wide', ov);
    await j('ov_barber', 'https://api.openverse.org/v1/images/?q=barber%20shop&license_type=commercial&page_size=20', ov);
    await j('ov_plumber', 'https://api.openverse.org/v1/images/?q=plumber&license_type=commercial&page_size=20', ov);
    await j('ban_search', 'https://api-adresse.data.gouv.fr/search/?q=12%20place%20du%20general%20de%20gaulle%2059280%20armentieres&limit=1');
    await j('ban_reverse', 'https://api-adresse.data.gouv.fr/reverse/?lon=2.8806&lat=50.6866&limit=1');
    await j('commons', 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=boulangerie%20pain&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=800&format=json&origin=*', x => Object.values((x.query || {}).pages || {}).map(p => ({ t: p.title, u: p.imageinfo && p.imageinfo[0].thumburl, lic: p.imageinfo && p.imageinfo[0].extmetadata && p.imageinfo[0].extmetadata.LicenseShortName && p.imageinfo[0].extmetadata.LicenseShortName.value })));
    const it = out.ov_bakery_comm && out.ov_bakery_comm.data && out.ov_bakery_comm.data.items && out.ov_bakery_comm.data.items[0];
    if (it) {
      for (const [k, u] of [['thumb_fetch', it.thumb], ['orig_fetch', it.url]]) {
        try { const r = await fetch(u); const bl = await r.blob(); out[k] = { status: r.status, type: bl.type, size: bl.size, u }; } catch (e) { out[k] = { error: String(e), u }; }
      }
    }
    return out;
  });
  // grille de vignettes pour juger la pertinence
  const T = res.tests;
  const grid = ['ov_boulangerie_cc0', 'ov_bakery_cc0', 'ov_bakery_comm', 'ov_barber', 'ov_plumber'].map(k => `<h3>${k} (${T[k] && T[k].data && T[k].data.count})</h3><div>` + ((T[k] && T[k].data && T[k].data.items) || []).map(i => `<img src="${i.thumb}" title="${i.lic}">`).join('') + '</div>').join('')
    + '<h3>commons</h3><div>' + ((T.commons && T.commons.data) || []).map(i => `<img src="${i.u}">`).join('') + '</div>';
  await page.setContent(`<style>body{font:13px sans-serif;margin:10px}img{height:120px;margin:3px;object-fit:cover;width:170px}h3{margin:8px 0 2px}</style>${grid}`);
  await page.waitForTimeout(6000);
  await page.screenshot({ path: `${OUT}/diag-photos.png`, fullPage: true });
  // cartes dans un aperçu sandboxé (comme dans l'appli)
  const inner = (u) => `<iframe src="${u}" style="width:600px;height:300px;border:0"></iframe>`;
  const doc = `<body style="margin:0">${inner('https://www.openstreetmap.org/export/embed.html?bbox=2.874,50.683,2.888,50.690&layer=mapnik&marker=50.6866,2.8806')}${inner('https://maps.google.com/maps?q=50.6866,2.8806&z=16&output=embed')}${inner('https://maps.google.com/maps?q=' + encodeURIComponent('Bella Vita, 57 Rue de Dunkerque, 59280 Armentières') + '&z=16&output=embed')}</body>`;
  await page.setContent(`<iframe sandbox="allow-scripts allow-popups" style="width:620px;height:960px" srcdoc="${doc.replace(/"/g, '&quot;')}"></iframe><iframe sandbox="allow-scripts allow-popups allow-same-origin" style="width:620px;height:960px" srcdoc="${doc.replace(/"/g, '&quot;')}"></iframe>`);
  await page.waitForTimeout(9000);
  await page.screenshot({ path: `${OUT}/diag-cartes.png`, fullPage: true });
  // aperçu du générateur en ligne : section infos
  try {
    await page.goto(LIVE + '#site'); await page.waitForTimeout(5000);
    const fr = page.frameLocator('#g-frame');
    await fr.locator('#infos').scrollIntoViewIfNeeded(); await page.waitForTimeout(3000);
    await page.screenshot({ path: `${OUT}/diag-appli-infos.png` });
  } catch (e) { res.app = String(e); }
  fs.writeFileSync(`${OUT}/diag.json`, JSON.stringify(res, null, 1));
  await b.close();
})();
