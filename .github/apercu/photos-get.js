// Télécharge les photos libres choisies (picks.json) et les réduit en webp pour la banque d'images de l'appli.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.join(process.cwd(), 'apercu', 'img'); fs.mkdirSync(OUT, { recursive: true });
const picks = JSON.parse(fs.readFileSync(path.join(__dirname, 'picks.json'), 'utf8'));
const res = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'apercu', 'photos', 'results.json'), 'utf8'));
(async () => {
  const b = await chromium.launch(); const page = await b.newPage();
  const bank = {}, log = [];
  for (const [key, list] of Object.entries(picks)) {
    let n = 0;
    for (const pick of list) {
      const [from, idx] = String(pick).includes(':') ? String(pick).split(':') : [key, pick];
      const it = (res[from] || [])[+idx];
      if (!it) { log.push(`${key} ${pick} absent`); continue; }
      try {
        const r = await fetch(it.url, { headers: { 'user-agent': 'Mozilla/5.0 photo-bank' } });
        if (!r.ok) throw new Error('http ' + r.status);
        const buf = Buffer.from(await r.arrayBuffer());
        const type = r.headers.get('content-type') || 'image/jpeg';
        const out = await page.evaluate(async ({ b64, type }) => {
          const blob = await (await fetch(`data:${type};base64,${b64}`)).blob();
          const bmp = await createImageBitmap(blob);
          const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
          const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
          const c = new OffscreenCanvas(w, h); c.getContext('2d').drawImage(bmp, 0, 0, w, h);
          const o = await c.convertToBlob({ type: 'image/webp', quality: 0.72 });
          const fr = new FileReader(); const d = await new Promise(res => { fr.onload = () => res(fr.result); fr.readAsDataURL(o); });
          return { w, h, d };
        }, { b64: buf.toString('base64'), type });
        const file = `${key}-${++n}.webp`;
        fs.writeFileSync(path.join(OUT, file), Buffer.from(out.d.split(',')[1], 'base64'));
        (bank[key] = bank[key] || []).push([file, out.w, out.h]);
        log.push(`${file} ${out.w}x${out.h} ${it.src} ${it.lic} ${it.land}`);
      } catch (e) { log.push(`${key} ${pick} erreur ${e.message}`); }
    }
  }
  fs.writeFileSync(path.join(OUT, 'bank.json'), JSON.stringify(bank));
  fs.writeFileSync(path.join(OUT, 'sources.txt'), log.join('\n'));
  console.log(log.join('\n'));
  await b.close();
})();
