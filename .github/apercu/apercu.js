const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.join(process.cwd(), 'apercu'); fs.mkdirSync(OUT, { recursive: true });
const APP = 'file://' + path.join(process.cwd(), 'index.html');
const VILLE = process.env.VILLE || 'Armentières';
const log = [];
const note = s => { console.log(s); log.push(s); };
(async () => {
  const browser = await chromium.launch();
  let page;
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, locale: 'fr-FR', timezoneId: 'Europe/Paris' });
    page = await ctx.newPage();
    page.on('pageerror', e => note('pageerror: ' + e.message));
    await page.goto(APP + '#kit'); await page.fill('#k-me', 'Mathias');
    await page.goto(APP + '#accueil'); await page.waitForLoadState('networkidle').catch(() => {}); await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/1-accueil.png` });
    await page.fill('#h-city', VILLE); await page.selectOption('#h-trade', '*');
    await page.click('#hform button');
    await page.waitForSelector('.card', { timeout: 150000 });
    await page.waitForTimeout(4000);
    const counts = await page.evaluate(() => ['none', 'social', 'all'].map(k => k + ' ' + document.querySelector('#c-' + k).textContent).join(', '));
    note('Recherche ' + VILLE + ' : ' + counts);
    await page.evaluate(() => window.scrollTo(0, document.querySelector('#res').getBoundingClientRect().top + scrollY - 64));
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/2-recherche.png` });
    const cards = await page.$$eval('.card', cs => cs.map(c => c.innerText.replace(/\n+/g, ' | ')));
    note('Premières fiches :\n' + cards.slice(0, 25).join('\n'));
    const pick = re => page.$$eval('.card', (cs, src) => { const r = new RegExp(src); const i = cs.findIndex(c => r.test(c.innerText) && /\d\d \d\d|\+33/.test(c.innerText)); return i; }, re);
    const shots = async (tag, label) => {
      const idx = await pick(label);
      if (idx < 0) { note('Aucune fiche ' + label); return; }
      const card = page.locator('.card').nth(idx);
      await card.scrollIntoViewIfNeeded();
      if (!(await card.locator('.det').count())) await card.locator('[data-a=more]').click();
      await card.locator('[data-a=owner]').click().catch(() => {});
      await page.waitForSelector('.owner, .det .mute', { timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(2500);
      await card.scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${OUT}/3-fiche-${tag}.png` });
      note('Fiche ' + tag + ' : ' + (await card.innerText()).replace(/\n+/g, ' | '));
      await card.locator('[data-a=site]').click();
      await page.waitForTimeout(3000);
      await page.screenshot({ path: `${OUT}/4-generateur-${tag}.png` });
      const html = await page.evaluate(() => document.querySelector('#g-frame').srcdoc);
      const tmp = path.join(require('os').tmpdir(), 'site-' + tag + '.html'); fs.writeFileSync(tmp, html);
      for (const [n, vp] of [['5-site-' + tag + '-ordinateur', { width: 1440, height: 900 }], ['6-site-' + tag + '-telephone', { width: 390, height: 844 }]]) {
        const c2 = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, locale: 'fr-FR', timezoneId: 'Europe/Paris', isMobile: vp.width < 500, hasTouch: vp.width < 500 });
        const p2 = await c2.newPage(); await p2.goto('file://' + tmp); await p2.waitForLoadState('networkidle').catch(() => {}); for (let y = 0; y < 8; y++) { await p2.mouse.wheel(0, 700); await p2.waitForTimeout(600); } await p2.waitForTimeout(5000); await p2.evaluate(() => window.scrollTo(0, 0)); await p2.waitForTimeout(800);
        await p2.screenshot({ path: `${OUT}/${n}.png`, fullPage: true }); await c2.close();
      }
      await page.goto(APP + '#recherche'); await page.waitForSelector('.card', { timeout: 150000 }); await page.waitForTimeout(2500);
    };
    await shots('coiffeur', '^Coiffeur');
    await shots('restaurant', '^Restaurant');
    const m = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'fr-FR' });
    const mp = await m.newPage(); await mp.goto(APP + '#accueil'); await mp.waitForTimeout(1500);
    await mp.screenshot({ path: `${OUT}/7-accueil-telephone.png` });
    await mp.fill('#h-city', VILLE); await mp.selectOption('#h-trade', '*'); await mp.click('#hform button');
    await mp.waitForSelector('.card', { timeout: 150000 }); await mp.waitForTimeout(2500);
    await mp.screenshot({ path: `${OUT}/8-recherche-telephone.png` });
    await mp.click('#mswitch button[data-m=map]'); await mp.waitForTimeout(3500);
    await mp.screenshot({ path: `${OUT}/9-carte-telephone.png` });
  } catch (e) { note('ERREUR ' + e.message); if (page) { note('Statut affiché : ' + await page.locator('#status, .status, #res').first().innerText().catch(() => '?')); await page.screenshot({ path: `${OUT}/0-erreur.png` }).catch(() => {}); } }
  fs.writeFileSync(`${OUT}/journal.txt`, log.join('\n') + '\n');
  await browser.close();
})();
