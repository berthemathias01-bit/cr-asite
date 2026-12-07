// Télécharge les photos libres choisies (picks.json, indices des planches) et les réduit en webp pour la banque d'images de l'appli.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.join(process.cwd(), 'apercu', 'img'); fs.mkdirSync(OUT, { recursive: true });
const picks = JSON.parse(fs.readFileSync(path.join(__dirname, 'picks.json'), 'utf8'));
const res = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'apercu', 'photos', 'results.json'), 'utf8'));
(async () => {
  const b = await chromium.launch(); const page = await b.newPage();
  const bank = {}, log = [], GOT = path.join(OUT, 'got.json');
  const done = fs.existsSync(GOT) ? JSON.parse(fs.readFileSync(GOT, 'utf8')) : {};
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const used = new Set(Object.values(done).map(e => e[0]));
  for (const [key, list] of Object.entries(picks)) {
    let n = 0;
    for (const pick of list) {
      const [from, idx] = String(pick).includes(':') ? String(pick).split(':') : [key, pick];
      const it = (res[from] || [])[+idx];
      if (!it) { log.push(`${key} ${pick} absent`); continue; }
      if (done[from + ':' + idx]) { (bank[key] = bank[key] || []).push(done[from + ':' + idx]); continue; }
      try {
        const UA = { 'user-agent': 'CreasitePhotoBank/1.0 (https://github.com/berthemathias01-bit/cr-asite)' };
        const urls = it.thumb && /\/\d+px-/.test(it.thumb) ? [it.thumb.replace(/\/\d+px-/, '/1280px-'), it.thumb.replace(/\/\d+px-/, '/960px-')] : [it.url];
        let r; for (const u of urls) { for (let a = 0; a < 3; a++) { r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(30000) }).catch(() => ({ ok: false, status: 599, headers: new Headers() })); if (r.status !== 429 && r.status < 500) break; await sleep(1000 * Math.min(60, Math.max(+r.headers.get('retry-after') || 0, 15 * (a + 1)))); } if (r.ok) break; }
        await sleep(2500);
        if (!r.ok) throw new Error('http ' + r.status);
        const buf = Buffer.from(await r.arrayBuffer());
        const type = r.headers.get('content-type') || 'image/jpeg';
        const out = await page.evaluate(async ({ b64, type }) => {
          const blob = await (await fetch(`data:${type};base64,${b64}`)).blob();
          const bmp = await createImageBitmap(blob);
          const k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
          const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
          const c = new OffscreenCanvas(w, h); c.getContext('2d').drawImage(bmp, 0, 0, w, h);
          const o = await c.convertToBlob({ type: 'image/webp', quality: 0.7 });
          const fr = new FileReader(); const d = await new Promise(res => { fr.onload = () => res(fr.result); fr.readAsDataURL(o); });
          return { w, h, d };
        }, { b64: buf.toString('base64'), type });
        let file; do file = `${key}-${++n}.webp`; while (used.has(file)); used.add(file);
        fs.writeFileSync(path.join(OUT, file), Buffer.from(out.d.split(',')[1], 'base64'));
        const free = /^(CC0|Public domain|PD)/i.test(it.lic || '');
        const entry = free ? [file, out.w, out.h] : [file, out.w, out.h, `${(it.by || 'Auteur inconnu').replace(/\s+/g, ' ')}, ${it.lic}`, it.land];
        done[from + ':' + idx] = entry; (bank[key] = bank[key] || []).push(entry); fs.writeFileSync(GOT, JSON.stringify(done)); fs.writeFileSync(path.join(OUT, 'bank.json'), JSON.stringify(bank));
        log.push(`${file} ${out.w}x${out.h} ${it.lic} ${it.by} ${it.land}`);
      } catch (e) { log.push(`${key} ${pick} erreur ${e.message}`); }
    }
  }
  fs.writeFileSync(path.join(OUT, 'bank.json'), JSON.stringify(bank));
  fs.writeFileSync(path.join(OUT, 'sources.txt'), log.join('\n'));
  console.log(log.join('\n'));
  await b.close();
})();
