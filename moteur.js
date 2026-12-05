/* Créasite · moteur de sites
   Fabrique un site complet, autonome, en un seul fichier HTML, à partir de la fiche d'un commerce.
   Chaque commerce obtient un style, une palette, une illustration et des textes qui lui sont propres. */
(function (G) {
'use strict';

/* ---------- outils ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc = encodeURIComponent;
function hash(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const pick = (arr, r) => arr[Math.floor(r() * arr.length) % arr.length];
const fx = n => +n.toFixed(1);
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const cap = s => String(s || '').toLowerCase().replace(/(^|[\s'-])\p{L}/gu, m => m.toUpperCase());

/* ---------- couleurs ---------- */
const hx = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => { const A = hx(a), B = hx(b); return toHex(A.map((v, i) => v + (B[i] - v) * k)); };
const lum = h => { const c = hx(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const onColor = c => contrast(c, '#ffffff') >= 3 ? '#ffffff' : '#141414';
function ensure(fg, bg, min) { let c = fg; const t = lum(bg) > .35 ? '#000000' : '#ffffff'; for (let i = 0; i < 14 && contrast(c, bg) < min; i++) c = mix(c, t, .14); return c; }
function hue(h, deg) {
 let [r, g, b] = hx(h).map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let H = 0, S = 0; const L = (mx + mn) / 2;
 if (mx !== mn) { const dd = mx - mn; S = L > .5 ? dd / (2 - mx - mn) : dd / (mx + mn); H = mx === r ? (g - b) / dd + (g < b ? 6 : 0) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; H /= 6; }
 H = ((H * 360 + deg) % 360 + 360) % 360 / 360;
 const f = (p, q, t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
 if (!S) return toHex([L * 255, L * 255, L * 255]);
 const q = L < .5 ? L * (1 + S) : L + S - L * S, p = 2 * L - q;
 return toHex([f(p, q, H + 1 / 3) * 255, f(p, q, H) * 255, f(p, q, H - 1 / 3) * 255]);
}
const okHex = c => /^#[0-9a-f]{6}$/i.test(c || '');

/* ---------- styles ---------- */
const STYLES = {
 lumiere: {l:'Lumière', d:'Clair et aéré, façon Apple', fonts:'Manrope:wght@400;500;600;700;800', h:'"Manrope",system-ui,sans-serif', b:'"Manrope",system-ui,sans-serif', hw:700, hl:'-.04em', h2t:'none', hs:'100%', dark:false,
  bg:'#ffffff', alt:'#f5f5f7', ink:'#1d1d1f', card:'#ffffff', r:26, rb:'999px', accents:['#0071e3', '#0a7d6c', '#5e5ce6', '#e0533d', '#bf4800'], heroes:['split', 'centered'], order:['bento', 'svc', 'about', 'book', 'gal', 'rev', 'info', 'faq', 'cta'], mq:false},
 editorial: {l:'Éditorial', d:'Chic, typographie serif, esprit magazine', fonts:'Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600', h:'"Instrument Serif",Georgia,serif', b:'"Inter",system-ui,sans-serif', hw:400, hl:'-.02em', h2t:'none', hs:'100%', dark:false,
  bg:'#f6f1e9', alt:'#ede5d8', ink:'#1c1a17', card:'#fbf8f3', r:4, rb:'2px', accents:['#9b2c1f', '#1f3d2b', '#7a4a2a', '#23395b', '#a4432a'], heroes:['giant', 'split', 'full'], order:['about', 'svc', 'bento', 'gal', 'rev', 'book', 'info', 'faq', 'cta'], mq:true, grain:true},
 nuit: {l:'Nuit', d:'Sombre, contrasté, très graphique', fonts:'Syne:wght@600;700;800&family=Inter:wght@400;500;600', h:'"Syne",system-ui,sans-serif', b:'"Inter",system-ui,sans-serif', hw:800, hl:'-.035em', h2t:'uppercase', hs:'100%', dark:true,
  bg:'#0b0b0d', alt:'#131316', ink:'#f4f4f5', card:'#16161a', r:20, rb:'999px', accents:['#c6ff3d', '#ff5c39', '#8b6dff', '#36e0c0', '#ffcc33'], heroes:['giant', 'full'], order:['svc', 'bento', 'about', 'book', 'gal', 'rev', 'info', 'faq', 'cta'], mq:true, grain:true},
 atelier: {l:'Atelier', d:'Robuste, condensé, technique', fonts:'Archivo:wdth,wght@62..125,400..900', h:'"Archivo",system-ui,sans-serif', b:'"Archivo",system-ui,sans-serif', hw:800, hl:'-.01em', h2t:'uppercase', hs:'72%', dark:false,
  bg:'#f3f3ef', alt:'#e8e8e2', ink:'#121212', card:'#ffffff', r:6, rb:'4px', accents:['#ff5a1f', '#f5b800', '#1f6feb', '#0e9f6e', '#e11d48'], heroes:['split', 'full'], order:['svc', 'bento', 'steps', 'about', 'gal', 'rev', 'book', 'info', 'faq', 'cta'], mq:true},
 douceur: {l:'Douceur', d:'Chaleureux, arrondi, gourmand', fonts:'Fraunces:opsz,wght@9..144,400..700&family=DM+Sans:wght@400;500;600;700', h:'"Fraunces",Georgia,serif', b:'"DM Sans",system-ui,sans-serif', hw:600, hl:'-.025em', h2t:'none', hs:'100%', dark:false,
  bg:'#fff8f1', alt:'#fcebdc', ink:'#2b1d14', card:'#ffffff', r:30, rb:'999px', accents:['#e2622b', '#d9467a', '#b7791f', '#5f8a2e', '#7c5cdb'], heroes:['centered', 'split'], order:['svc', 'bento', 'about', 'book', 'gal', 'rev', 'info', 'faq', 'cta'], mq:true},
 terroir: {l:'Terroir', d:'Authentique, artisanal, chaleureux', fonts:'Young+Serif&family=Work+Sans:wght@400;500;600', h:'"Young Serif",Georgia,serif', b:'"Work Sans",system-ui,sans-serif', hw:400, hl:'-.015em', h2t:'none', hs:'100%', dark:false,
  bg:'#f2eadb', alt:'#e7d9c1', ink:'#2a2118', card:'#f8f2e7', r:10, rb:'6px', accents:['#8c2f1b', '#2f5233', '#a35a14', '#5a3e2b', '#9a3412'], heroes:['full', 'split', 'centered'], order:['about', 'svc', 'bento', 'gal', 'rev', 'book', 'info', 'faq', 'cta'], mq:true, grain:true}
};

/* ---------- horaires ---------- */
const DTOK = {lun:0, mar:1, mer:2, jeu:3, ven:4, sam:5, dim:6, mo:0, tu:1, we:2, th:3, fr:4, sa:5, su:6};
const DNAME = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const DSHORT = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
function parseHours(text) {
 const s = [[], [], [], [], [], [], []]; let known = false;
 String(text || '').split(/\n|;/).forEach(line => {
  const L = line.trim().toLowerCase().replace(/[–—−]/g, '-');
  if (!L || /f[ée]ri[ée]|vacances|ph\b/.test(L)) return;
  if (/24\s*h?\s*\/\s*24|24\/7/.test(L)) { for (let i = 0; i < 7; i++) s[i] = [[0, 1440]]; known = true; return; }
  const cut = L.search(/\d|ferm|closed|off/);
  const dayPart = cut < 0 ? L : L.slice(0, cut), rest = cut < 0 ? '' : L.slice(cut);
  const days = [];
  const re = /(lun|mar|mer|jeu|ven|sam|dim|mo|tu|we|th|fr|sa|su)[a-zé]*\.?(?:\s*(?:-|au|à)\s*(lun|mar|mer|jeu|ven|sam|dim|mo|tu|we|th|fr|sa|su)[a-zé]*\.?)?/g;
  let m; while ((m = re.exec(dayPart))) { const a = DTOK[m[1]], b = m[2] != null ? DTOK[m[2]] : a; for (let i = a; ; i = (i + 1) % 7) { days.push(i); if (i === b) break; } }
  const ivs = []; const tr = /(\d{1,2})\s*[:h.]?\s*(\d{2})?\s*(?:-|à|a)\s*(\d{1,2})\s*[:h.]?\s*(\d{2})?/g;
  while ((m = tr.exec(rest))) { const a = +m[1] * 60 + +(m[2] || 0); let b = +m[3] * 60 + +(m[4] || 0); if (b <= a) b += 1440; if (a < 1440) ivs.push([a, b]); }
  const target = days.length ? days : (ivs.length ? [0, 1, 2, 3, 4, 5] : []);
  if (!target.length) return;
  if (/ferm|closed|off/.test(rest) && !ivs.length) { target.forEach(i => { s[i] = []; }); known = true; return; }
  if (ivs.length) { target.forEach(i => { s[i] = ivs.slice(); }); known = true; }
 });
 return {s, known};
}
const fT = m => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mm = m % 60; return h + 'h' + (mm ? String(mm).padStart(2, '0') : ''); };
const fIv = ivs => ivs.length ? ivs.map(([a, b]) => b - a >= 1440 ? '24h/24' : fT(a) + ' – ' + fT(b)).join(' · ') : 'Fermé';
const DEFH = {
 rdv:'Mar-Sam 9:00-19:00', table:'Mar-Sam 12:00-14:00, 19:00-22:00\nDim 12:00-14:30', commande:'Mar-Sam 7:00-19:30\nDim 7:00-13:00',
 devis:'Lun-Ven 8:00-18:00', sejour:'Lun-Dim 8:00-21:00', message:'Mar-Sam 10:00-19:00', none:'Lun-Sam 9:00-19:00', sante:'Lun-Ven 8:30-19:00\nSam 9:00-12:00'
};

/* ---------- prestations ---------- */
function parseServices(text) {
 const out = []; let cat = '';
 String(text || '').split('\n').forEach(raw => {
  const s = raw.trim(); if (!s) return;
  if (s[0] === '#') { cat = s.replace(/^#+\s*/, ''); return; }
  if (s[0] === '>') { if (out.length) out[out.length - 1].desc = s.replace(/^>\s*/, ''); return; }
  const parts = s.split(/\s+[-–—]\s+/);
  const it = {n:parts[0], p:'', dur:0, desc:'', cat};
  parts.slice(1).forEach(x => {
   const m = x.trim().match(/^(\d+)\s*(min|mn|h)\s*(\d+)?$/i);
   if (m) it.dur = /h/i.test(m[2]) ? +m[1] * 60 + +(m[3] || 0) : +m[1];
   else it.p = it.p ? it.p + ' - ' + x : (/^\d+([.,]\d+)?$/.test(x.trim()) ? x.trim() + ' €' : x);
  });
  out.push(it);
 });
 return out;
}
const fDur = m => !m ? '' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : '');

G.MoteurOutils = {esc, enc, hash, rng, pick, fx, norm, cap, mix, lum, contrast, onColor, ensure, hue, okHex, parseHours, parseServices, fT, fIv, fDur, DNAME, DSHORT, DEFH};
G.MoteurStyles = STYLES;
})(typeof window !== 'undefined' ? window : globalThis);
/* ---------- contenu par métier ---------- */
(function (G) {
'use strict';
const O = G.MoteurOutils;

const TP = {
 resto: {l:'Restaurant', styles:['editorial', 'terroir', 'lumiere'], motif:'orbit', mode:'table', svc:'La carte', ab:'La maison',
  tag:['Cuisine maison au cœur de {v}', 'Une table généreuse à {v}', 'Le goût du fait maison, à {v}'],
  about:['{n} vous accueille à {v}, le midi comme le soir. Des produits frais, une cuisine faite sur place et une salle où l\'on se sent bien.', 'Chez {n}, tout part du marché. On cuisine sur place, on sert généreusement et on prend le temps de bien vous recevoir.'],
  serv:'# Entrées\nVelouté de saison - 7 €\nTerrine maison et pickles - 8 €\n# Plats\nPlat du jour - 14 €\n> Selon le marché, à l\'ardoise\nPièce du boucher, frites maison - 19 €\nPoisson du moment - 18 €\n# Desserts\nDessert du jour - 6 €\nCafé gourmand - 7,50 €',
  words:['Fait maison', 'Produits frais', 'Midi et soir', 'Sur place ou à emporter'],
  k:{fast_food:{l:'Restauration rapide', styles:['nuit', 'douceur'], mode:'commande', svc:'Le menu', motif:'orbit',
   tag:['Rapide, bon et généreux à {v}', 'Sur place ou à emporter, à {v}'], about:['{n}, c\'est l\'adresse pour manger vite et bien à {v}. Commandez à l\'avance, c\'est prêt quand vous arrivez.'],
   serv:'# Menus\nMenu classique - 9,50 €\n> Sandwich, frites et boisson\nMenu enfant - 6 €\n# À la carte\nSandwich du moment - 6,50 €\nFrites maison - 3 €\nBoisson fraîche - 2 €', words:['Sur place', 'À emporter', 'Prêt en quelques minutes', 'Fait minute']}}},
 cafe: {l:'Café & bar', styles:['douceur', 'editorial'], motif:'orbit', mode:'table', svc:'À la carte', ab:'Le lieu', cta:'Réserver une table',
  tag:['Votre café de quartier à {v}', 'Le comptoir de {v}, du matin au soir'], about:['{n}, c\'est le comptoir où l\'on passe le matin et où l\'on revient le soir. Bienvenue à {v}.', 'Un café serré au comptoir, un verre en terrasse ou une table pour les amis. {n} vous attend à {v}.'],
  serv:'# Le matin\nEspresso - 1,80 €\nCappuccino - 3,50 €\nCroissant - 1,40 €\n# Le soir\nBière pression - 4 €\nVerre de vin - 4,50 €\nPlanche à partager - 14 €', words:['Café', 'Terrasse', 'Apéro', 'Entre amis'],
  k:{bar:{styles:['nuit', 'editorial'], tag:['Le bar de {v}', 'Un verre, de la musique, {v}'], words:['Cocktails', 'Bières', 'Apéro', 'Soirées']}, pub:{styles:['nuit', 'terroir'], l:'Pub', tag:['Le pub de {v}'], words:['Bières pression', 'Matchs', 'Apéro', 'Entre amis']}}},
 boulang: {l:'Boulangerie', styles:['douceur', 'terroir'], motif:'wheat', mode:'commande', svc:'Nos fournées', ab:'Le fournil', cta:'Commander',
  tag:['Pains et pâtisseries faits maison à {v}', 'Le bon pain de {v}', 'Chaque matin, des fournées chaudes à {v}'],
  about:['Chez {n}, tout est préparé sur place, chaque matin. Passez nous voir à {v} ou commandez à l\'avance, on vous le met de côté.', 'Le levain, le temps et du beurre de qualité. {n} pétrit et cuit sur place à {v}, du pain du quotidien aux gâteaux des grands jours.'],
  serv:'# Pains\nBaguette tradition - 1,30 €\nPain au levain - 3,90 €\nPain aux céréales - 4,20 €\n# Viennoiseries\nCroissant au beurre - 1,20 €\nPain au chocolat - 1,30 €\n# Pâtisseries\nTarte du moment - 3,80 €\nGâteau sur commande - à partir de 18 €\n> Pour 6 personnes, à commander 48 h avant',
  words:['Levain naturel', 'Cuit sur place', 'Viennoiseries pur beurre', 'Commandes'],
  k:{pastry:{l:'Pâtisserie', motif:'bloom', tag:['Pâtisseries maison à {v}', 'La pâtisserie de {v}'], serv:'# Gâteaux\nÉclair - 3,50 €\nTarte aux fruits - 3,90 €\nEntremets du moment - 4,50 €\n# Sur commande\nGâteau d\'anniversaire - à partir de 24 €\nPièce montée - sur devis', words:['Fait maison', 'Gâteaux sur commande', 'Fruits de saison', 'Mariages']},
   chocolate:{l:'Chocolatier', styles:['editorial', 'douceur'], tag:['Chocolats artisanaux à {v}'], serv:'# Chocolats\nBallotin 250 g - 22 €\nTablette du moment - 7 €\nOrangettes - 9 €\n# Cadeaux\nCoffret découverte - 29 €\nCommande d\'entreprise - sur devis', words:['Grands crus', 'Ballotins', 'Cadeaux', 'Fait main']}}},
 bouche: {l:'Commerce de bouche', styles:['terroir', 'editorial'], motif:'blob', mode:'commande', svc:'Nos produits', ab:'La maison', cta:'Commander',
  tag:['Des produits choisis avec soin à {v}'], about:['{n} sélectionne ses produits auprès de producteurs de confiance. Venez goûter à {v}, on vous conseille.'],
  serv:'# Au comptoir\nProduits de saison\nSpécialités de la maison\n# Sur commande\nPlateaux pour vos repas - à partir de 35 €\nPaniers cadeaux - à partir de 30 €', words:['Producteurs locaux', 'Conseils', 'Commandes', 'Fait maison'],
  k:{butcher:{l:'Boucherie', tag:['Boucherie artisanale à {v}', 'Le boucher de {v}'], about:['{n} choisit ses bêtes, les découpe et les prépare devant vous. Des viandes de qualité et des conseils de cuisson, à {v}.'], serv:'# La viande\nCôte de bœuf maturée - 32 €/kg\nEntrecôte - 29 €/kg\nVolaille fermière - 13 €/kg\n# Fait maison\nSaucisses et merguez - 14 €/kg\nPâté en croûte - 22 €/kg\n# Sur commande\nPlateau barbecue - à partir de 40 €\nRôtis de fête - sur commande', words:['Viandes de race', 'Découpe à la demande', 'Charcuterie maison', 'Barbecue']},
   cheese:{l:'Fromagerie', tag:['Fromagerie à {v}'], serv:'# Fromages\nComté 24 mois - 34 €/kg\nCamembert au lait cru - 6,50 €\nMaroilles - 9 €\n# Sur commande\nPlateau de fromages - à partir de 35 €\nRaclette, fondue - sur commande', words:['Lait cru', 'Affinage', 'Plateaux', 'Conseils']},
   deli:{l:'Épicerie fine & traiteur', styles:['editorial', 'terroir'], tag:['Épicerie fine et traiteur à {v}'], words:['Traiteur', 'Épicerie fine', 'Plats à emporter', 'Cadeaux']},
   greengrocer:{l:'Primeur', motif:'bloom', tag:['Fruits et légumes de saison à {v}'], serv:'# Saison\nPanier de légumes - 15 €\nPanier de fruits - 15 €\n# Sur commande\nCorbeille de fruits - à partir de 25 €', words:['De saison', 'Producteurs locaux', 'Paniers', 'Frais chaque jour']},
   seafood:{l:'Poissonnerie', styles:['editorial', 'lumiere'], motif:'flow', tag:['Le poisson du jour à {v}'], serv:'# Arrivage\nPoisson du jour - selon arrivage\nMoules de bouchot - 6 €/kg\n# Sur commande\nPlateau de fruits de mer - à partir de 45 €', words:['Arrivage', 'Fruits de mer', 'Plateaux', 'Conseils']},
   wine:{l:'Cave à vins', styles:['editorial', 'nuit', 'terroir'], motif:'orbit', mode:'message', tag:['Cave à vins à {v}', 'Le caviste de {v}'], serv:'# La cave\nVins de propriétaires\nChampagnes\nSpiritueux\n# Services\nConseils et accords\nCoffrets cadeaux - à partir de 25 €\nDégustations - sur réservation', words:['Vins de vignerons', 'Champagnes', 'Accords', 'Coffrets']},
   farm:{l:'Vente à la ferme', tag:['Produits de la ferme, à {v}']}, coffee:{l:'Torréfacteur', styles:['editorial', 'douceur'], motif:'orbit', tag:['Cafés torréfiés à {v}']}, tea:{l:'Maison de thé', styles:['editorial', 'douceur'], tag:['Thés et infusions à {v}']}}},
 coiff: {l:'Coiffeur', styles:['editorial', 'lumiere', 'douceur'], motif:'flow', mode:'rdv', svc:'Prestations', ab:'Le salon', step:15,
  tag:['Coiffure et barbe à {v}', 'Votre salon de coiffure à {v}', 'Une coupe qui vous ressemble, à {v}'],
  about:['{n} vous reçoit à {v}, avec ou sans rendez-vous. Prenez le temps, on s\'occupe du reste.', 'Un diagnostic honnête, une coupe soignée et des conseils pour l\'entretenir chez vous. C\'est comme ça que {n} travaille, à {v}.'],
  serv:'# Coupes\nCoupe homme - 18 € - 30 min\nCoupe femme, shampoing et brushing - 32 € - 45 min\nCoupe enfant - 12 € - 20 min\n# Couleur\nColoration - à partir de 45 € - 1h30\nMèches ou balayage - à partir de 60 € - 2h\n# Barbe\nTaille de barbe - 12 € - 20 min',
  words:['Coupe', 'Couleur', 'Barbe', 'Brushing', 'Conseils'],
  k:{barber:{l:'Barbier', styles:['nuit', 'editorial'], tag:['Barbier à {v}', 'Coupe et barbe, à {v}'], about:['Chez {n}, la coupe se fait aux ciseaux et la barbe à l\'ancienne. Installez-vous, on s\'occupe de tout, à {v}.'], serv:'# Coupes\nCoupe homme - 18 € - 30 min\nDégradé - 20 € - 30 min\nCoupe enfant - 12 € - 20 min\n# Barbe\nTaille de barbe - 12 € - 20 min\nRasage à l\'ancienne - 20 € - 30 min\n# Formules\nCoupe et barbe - 28 € - 45 min', words:['Dégradé', 'Barbe', 'Rasage', 'Serviette chaude']}}},
 beaute: {l:'Institut de beauté', styles:['editorial', 'douceur', 'lumiere'], motif:'bloom', mode:'rdv', svc:'Les soins', ab:'L\'institut', step:15,
  tag:['Institut de beauté à {v}', 'Un moment pour vous, à {v}'], about:['Un moment pour vous, au calme. {n} vous accueille à {v} sur rendez-vous.', 'Chez {n}, chaque soin commence par un échange. On prend le temps de vous écouter, puis de prendre soin de vous, à {v}.'],
  serv:'# Visage\nSoin éclat - 55 € - 1h\nSoin hydratant - 65 € - 1h15\n# Mains et pieds\nPose de vernis semi-permanent - 35 € - 45 min\nBeauté des pieds - 40 € - 50 min\n# Épilations\nSourcils - 12 € - 15 min\nJambes complètes - 32 € - 40 min',
  words:['Soins visage', 'Onglerie', 'Épilations', 'Détente'],
  k:{massage:{l:'Massages & bien-être', styles:['editorial', 'lumiere'], motif:'flow', tag:['Massages et bien-être à {v}'], serv:'# Massages\nMassage relaxant - 60 € - 1h\nMassage dos et nuque - 35 € - 30 min\nMassage aux pierres chaudes - 75 € - 1h15\n# Offrir\nCarte cadeau - à partir de 35 €', words:['Détente', 'Massages', 'Cartes cadeaux', 'Bien-être']},
   tattoo:{l:'Salon de tatouage', styles:['nuit'], motif:'flow', tag:['Tatouage à {v}', 'Studio de tatouage, {v}'], about:['{n} dessine chaque projet avec vous, puis le tatoue dans un studio propre et calme. Parlez-nous de votre idée, à {v}.'], serv:'# Projets\nRendez-vous projet - gratuit - 30 min\nPetite pièce - à partir de 80 € - 1h\nPièce moyenne - sur devis - 3h\n# Autres\nRetouche - 30 min', words:['Projets sur mesure', 'Flash', 'Dessin', 'Hygiène']},
   cosmetics:{l:'Parfumerie & cosmétiques', mode:'message', tag:['Cosmétiques et parfums à {v}']}}},
 fleur: {l:'Fleuriste', styles:['editorial', 'douceur'], motif:'bloom', mode:'commande', svc:'Bouquets & créations', ab:'L\'atelier', cta:'Commander un bouquet',
  tag:['Fleuriste à {v}', 'Des fleurs de saison, composées à la main à {v}'], about:['Chez {n}, chaque bouquet est composé à la main avec des fleurs de saison. Commandez en ligne, on le prépare pour l\'heure qui vous arrange.', '{n} compose vos bouquets pour un anniversaire, un merci ou juste pour le plaisir, à {v}.'],
  serv:'# Bouquets\nBouquet du moment - 35 €\nBouquet généreux - 55 €\nComposition sur mesure - à partir de 45 €\n# Événements\nMariage - sur devis\nDeuil - à partir de 60 €\n# Plantes\nPlantes d\'intérieur - à partir de 15 €', words:['Fleurs de saison', 'Bouquets', 'Mariages', 'Plantes']},
 garage: {l:'Garage', styles:['atelier'], motif:'blueprint', glyph:'gear', mode:'rdv', svc:'Nos services', ab:'L\'atelier', cta:'Prendre rendez-vous', step:30,
  tag:['Votre garage à {v}', 'Entretien et réparation toutes marques à {v}'], about:['{n} entretient et répare les véhicules de toutes marques à {v}. Devis clair avant chaque intervention, sans surprise sur la facture.'],
  serv:'Vidange et entretien - à partir de 89 € - 1h\nFreins, plaquettes et disques - sur devis - 2h\nPneus, montage et équilibrage - à partir de 25 € - 45 min\nDiagnostic électronique - 49 € - 45 min\nPréparation au contrôle technique - 1h\nClimatisation - 69 € - 1h',
  words:['Toutes marques', 'Entretien', 'Freins', 'Pneus', 'Diagnostic'],
  k:{tyres:{l:'Centre pneus', tag:['Vos pneus à {v}']}, car:{l:'Concession automobile', styles:['lumiere', 'atelier'], mode:'message', svc:'Nos services', tag:['Votre concession à {v}'], serv:'Véhicules neufs\nVéhicules d\'occasion\nReprise de votre véhicule\nFinancement\nAtelier et entretien'}, car_parts:{l:'Pièces auto', mode:'message'}, motorcycle:{l:'Moto', styles:['nuit', 'atelier'], tag:['Motos et entretien à {v}']}}},
 autoec: {l:'Auto-école', styles:['lumiere', 'atelier'], motif:'blueprint', glyph:'road', mode:'rdv', svc:'Formations', ab:'L\'auto-école', step:30,
  tag:['Auto-école à {v}', 'Le permis, sereinement, à {v}'], about:['{n} vous accompagne jusqu\'au permis, du code à l\'examen pratique, à {v}.'],
  serv:'Rendez-vous d\'inscription - gratuit - 30 min\nÉvaluation de départ - 45 € - 1h\nForfait permis B 20 h - à partir de 1 200 €\nConduite accompagnée\nCode de la route', words:['Permis B', 'Code', 'Conduite accompagnée', 'Moniteurs diplômés']},
 plomb: {l:'Plombier chauffagiste', styles:['atelier'], motif:'blueprint', glyph:'drop', mode:'devis', svc:'Nos interventions', ab:'L\'entreprise', tag:['Plomberie et chauffage à {v}', 'Votre plombier à {v}'],
  serv:'Dépannage fuite et débouchage\nInstallation sanitaire\nChauffe-eau et chaudière\nRénovation de salle de bain\nEntretien annuel', words:['Dépannage', 'Chauffage', 'Salle de bain', 'Entretien']},
 elec: {l:'Électricien', styles:['atelier'], motif:'blueprint', glyph:'bolt', mode:'devis', svc:'Nos interventions', ab:'L\'entreprise', tag:['Électricien à {v}', 'Votre électricien à {v}'],
  serv:'Dépannage électrique\nMise aux normes\nTableau électrique\nÉclairage et prises\nBornes de recharge', words:['Dépannage', 'Mise aux normes', 'Rénovation', 'Éclairage']},
 couvr: {l:'Couvreur', styles:['atelier'], motif:'blueprint', glyph:'roof', mode:'devis', svc:'Nos interventions', ab:'L\'entreprise', tag:['Couverture et toiture à {v}'],
  serv:'Réparation de toiture\nRemplacement de tuiles et d\'ardoises\nZinguerie et gouttières\nDémoussage et traitement\nIsolation des combles', words:['Toiture', 'Zinguerie', 'Démoussage', 'Isolation']},
 menuis: {l:'Menuisier', styles:['atelier', 'terroir'], motif:'blueprint', glyph:'roof', mode:'devis', svc:'Nos réalisations', ab:'L\'atelier', tag:['Menuiserie sur mesure à {v}'],
  serv:'Portes et fenêtres\nPlacards et dressings\nEscaliers\nAgencement intérieur\nTerrasses en bois', words:['Sur mesure', 'Bois', 'Fenêtres', 'Agencement']},
 bat: {l:'Rénovation', styles:['atelier'], motif:'blueprint', glyph:'roof', mode:'devis', svc:'Nos métiers', ab:'L\'entreprise', tag:['Rénovation intérieure et extérieure à {v}'],
  serv:'Maçonnerie\nPeinture intérieure et extérieure\nCarrelage et sols\nIsolation\nPlâtrerie', words:['Rénovation', 'Peinture', 'Carrelage', 'Maçonnerie']},
 jardin: {l:'Paysagiste', styles:['terroir', 'atelier'], motif:'bloom', mode:'devis', svc:'Nos services', ab:'L\'entreprise', tag:['Paysagiste à {v}', 'Votre jardin, entre de bonnes mains, à {v}'],
  serv:'Création de jardins\nTaille et élagage\nTonte et entretien\nClôtures et terrasses\nArrosage automatique', words:['Création', 'Entretien', 'Élagage', 'Terrasses']},
 sante: {l:'Cabinet de santé', styles:['lumiere'], motif:'orbs', mode:'rdv', svc:'Consultations', ab:'Le cabinet', step:30, hdef:'sante',
  tag:['Cabinet à {v}'], about:['{n} vous reçoit sur rendez-vous à {v}. Réservez votre créneau en ligne, on vous confirme rapidement.'],
  serv:'Première consultation - 45 min\nConsultation de suivi - 30 min', words:['Sur rendez-vous', 'Écoute', 'Suivi', 'Prévention'],
  k:{physiotherapist:{l:'Kinésithérapeute', tag:['Cabinet de kinésithérapie à {v}'], serv:'Rééducation - 30 min\nKiné du sport - 30 min\nRééducation post-opératoire - 30 min\nDrainage lymphatique - 45 min'},
   osteopath:{l:'Ostéopathe', tag:['Ostéopathe à {v}'], serv:'Consultation adulte - 60 € - 45 min\nConsultation enfant et nourrisson - 50 € - 30 min\nOstéopathie du sport - 60 € - 45 min'},
   podiatrist:{l:'Pédicure-podologue', tag:['Pédicure-podologue à {v}']}, psychotherapist:{l:'Psychothérapeute', styles:['lumiere', 'editorial'], tag:['Psychothérapeute à {v}'], serv:'Première séance - 50 min\nSéance individuelle - 50 min\nThérapie de couple - 1h15'},
   speech_therapist:{l:'Orthophoniste', tag:['Orthophoniste à {v}']}, dietitian:{l:'Diététicienne', tag:['Diététique et nutrition à {v}']}}},
 animaux: {l:'Animaux', styles:['douceur', 'lumiere'], motif:'blob', mode:'rdv', svc:'Nos services', ab:'Qui sommes-nous', step:30,
  tag:['Pour vos animaux, à {v}'], about:['{n} prend soin de vos compagnons à {v}. Sur rendez-vous.'], serv:'Consultation - 30 min\nVaccins - 20 min\nToilettage - 1h', words:['Chiens', 'Chats', 'Soins', 'Conseils'],
  k:{veterinary:{l:'Clinique vétérinaire', styles:['lumiere', 'douceur'], tag:['Clinique vétérinaire à {v}'], serv:'Consultation - 30 min\nVaccination - 20 min\nIdentification - 20 min\nChirurgie - sur rendez-vous'},
   pet_grooming:{l:'Toilettage', tag:['Toilettage à {v}'], serv:'Bain et brushing petit chien - 35 € - 1h\nToilettage complet - à partir de 45 € - 1h30\nCoupe des griffes - 10 € - 15 min'}, pet:{l:'Animalerie', mode:'message'}}},
 sport: {l:'Sport', styles:['nuit', 'atelier'], motif:'stripes', mode:'rdv', svc:'Les cours', ab:'La salle', cta:'Réserver une séance d\'essai', step:30,
  tag:['Bougez à {v}'], about:['{n} vous accueille à {v}, débutants comme confirmés. La première séance sert à se rencontrer et à fixer vos objectifs.'],
  serv:'Séance d\'essai - offerte - 1h\nCoaching individuel - 45 € - 1h\nCours collectif - 12 € - 1h\nAbonnement mensuel - à partir de 29 €', words:['Coaching', 'Cours collectifs', 'Tous niveaux', 'Séance d\'essai'],
  k:{dance:{l:'École de danse', styles:['editorial', 'nuit'], motif:'flow', tag:['Danser à {v}'], serv:'Cours d\'essai - offert - 1h\nDanse classique - 1h\nModern jazz - 1h\nDanses de salon - 1h'}, dancing_school:{l:'École de danse', styles:['editorial', 'nuit'], motif:'flow', tag:['Danser à {v}']}}},
 heberg: {l:'Hébergement', styles:['editorial', 'terroir'], motif:'orbit', mode:'sejour', svc:'Séjourner', ab:'La maison', cta:'Réserver un séjour',
  tag:['Séjourner à {v}', 'Une adresse pour poser vos valises à {v}'], about:['{n} vous accueille à {v} pour une nuit ou une semaine. Réservez directement, sans intermédiaire.'],
  serv:'Chambre double - à partir de 75 €\nChambre familiale - à partir de 95 €\nPetit-déjeuner - 10 €\nParking\nWi-Fi', words:['Chambres', 'Petit-déjeuner', 'Réservation directe', 'Calme'],
  k:{camp_site:{l:'Camping', styles:['terroir', 'douceur'], motif:'bloom', serv:'Emplacement tente - à partir de 18 €\nMobil-home - à partir de 60 €\nSanitaires\nAire de jeux'}, hotel:{l:'Hôtel'}, guest_house:{l:'Chambres d\'hôtes'}, chalet:{l:'Gîte'}, apartment:{l:'Location meublée'}}},
 photo: {l:'Photographe', styles:['nuit', 'editorial'], motif:'aperture', mode:'rdv', svc:'Séances', ab:'Le studio', step:30,
  tag:['Photographe à {v}'], about:['{n} réalise vos portraits et vos reportages à {v} et dans la région.'],
  serv:'Portrait en studio - 90 € - 1h\nPhotos d\'identité - 12 € - 15 min\nSéance famille - 150 € - 1h30\nMariage - sur devis', words:['Portraits', 'Mariages', 'Familles', 'Entreprises'],
  k:{photo:{l:'Boutique photo', styles:['lumiere'], mode:'message'}}},
 bout: {l:'Boutique', styles:['editorial', 'lumiere', 'douceur'], motif:'blob', mode:'message', svc:'En boutique', ab:'La boutique', cta:'Nous écrire',
  tag:['Votre boutique à {v}'], about:['{n} vous accueille à {v}. Passez découvrir la boutique, on vous conseille avec plaisir.'],
  serv:'Nouveautés chaque semaine\nIdées cadeaux\nConseils personnalisés\nArticle mis de côté sur demande', words:['Nouveautés', 'Idées cadeaux', 'Conseils', 'Commerce local'],
  k:{optician:{l:'Opticien', styles:['lumiere'], motif:'orbs', mode:'rdv', step:30, tag:['Opticien à {v}'], serv:'Examen de vue - 30 min\nChoix de lunettes - 30 min\nLentilles de contact - 30 min\nAjustage et réparation - 15 min'},
   bicycle:{l:'Vélos', styles:['atelier', 'lumiere'], motif:'blueprint', glyph:'gear', mode:'rdv', step:30, tag:['Vélos et réparations à {v}'], serv:'Révision complète - 59 € - 1h\nRéparation crevaison - 15 € - 20 min\nRéglage freins et vitesses - 25 € - 30 min\nVente de vélos'},
   clothes:{l:'Mode', tag:['Mode et accessoires à {v}']}, shoes:{l:'Chaussures'}, jewelry:{l:'Bijouterie', styles:['editorial'], tag:['Bijoux à {v}']}, books:{l:'Librairie', styles:['editorial', 'terroir'], tag:['Votre librairie à {v}']},
   furniture:{l:'Mobilier', styles:['editorial', 'lumiere']}, interior_decoration:{l:'Décoration', styles:['editorial', 'douceur']}, toys:{l:'Jouets', styles:['douceur']}, second_hand:{l:'Seconde main', styles:['terroir', 'douceur']}}}
};
const ATELIER_P = ['{n} intervient chez les particuliers et les professionnels à {v} et dans les environs. Devis clair, travail soigné, chantier laissé propre.', 'Un interlocuteur unique, du premier rendez-vous à la fin du chantier. {n} travaille à {v} et dans les communes voisines.'];

const CUI = [
 [/pizz|italian|italien|italia|trattoria|osteria|napoli|\broma\b|bella|mamma|pasta/, {l:'Pizzeria & cuisine italienne', styles:['editorial', 'terroir'], accents:['#b3261e', '#1e6b3a', '#a4432a'], tag:['Pizzas et cuisine italienne à {v}', 'Un air d\'Italie à {v}'],
  about:['{n} prépare ses pizzas à la commande, avec une pâte qui prend le temps de lever. Sur place ou à emporter, à {v}.', 'Chez {n}, on cuisine italien comme à la maison. Des pâtes, des pizzas et des desserts faits sur place, à {v}.'],
  serv:'# Pizzas\nMargherita - 10 €\n> Tomate, mozzarella, basilic frais\nRegina - 12 €\n> Tomate, mozzarella, jambon, champignons\nQuatre fromages - 13 €\n# Pâtes\nCarbonara - 13 €\nLasagnes maison - 14 €\n# Dolci\nTiramisu maison - 6 €\nPanna cotta - 5,50 €', words:['Pizzas', 'Pâtes fraîches', 'Tiramisu maison', 'À emporter']}],
 [/burger|smash/, {l:'Burgers', styles:['nuit', 'atelier'], tag:['Les burgers de {v}'], about:['Pain brioché, viande hachée minute et frites maison. {n} fait les burgers comme on les aime, à {v}.'],
  serv:'# Burgers\nClassic - 11 €\n> Bœuf, cheddar, oignons, sauce maison\nBacon - 13 €\nVeggie - 12 €\n# À côté\nFrites maison - 3,50 €\nMilkshake - 5 €', words:['Smash burgers', 'Frites maison', 'Milkshakes', 'À emporter']}],
 [/kebab|doner|turkish|tacos|grill/, {l:'Kebab & grillades', styles:['nuit', 'douceur'], mode:'commande', tag:['Kebab et grillades à {v}'], about:['{n} sert des grillades généreuses, du pain cuit sur place et des frites croustillantes, à {v}. Commandez à l\'avance, c\'est prêt quand vous arrivez.'],
  serv:'# Sandwichs\nKebab galette - 7,50 €\nKebab pain maison - 7,50 €\nTacos - 8 €\n# Assiettes\nAssiette grillades - 12 €\n# À côté\nFrites - 3 €\nBoisson - 2 €', words:['Pain maison', 'Grillades', 'Sur place', 'À emporter']}],
 [/sushi|japan|ramen|maki/, {l:'Cuisine japonaise', styles:['nuit', 'lumiere'], accents:['#e63946', '#e9c46a'], tag:['Cuisine japonaise à {v}', 'Sushis et cuisine japonaise à {v}'], about:['Chez {n}, les sushis sont roulés à la commande, sous vos yeux. Sur place, à emporter ou en livraison, à {v}.'],
  serv:'# Sushis\nPlateau découverte 18 pièces - 19 €\nSashimi saumon - 12 €\n# Makis\nCalifornia saumon avocat - 6,50 €\n# Chauds\nRamen - 13 €\nGyozas - 6 €', words:['Sushis', 'Makis', 'Ramen', 'À emporter']}],
 [/chinese|asian|asia\b|vietnam|thai|korean|\bwok|\bpho\b|\bnems?\b/, {l:'Cuisine asiatique', styles:['nuit', 'editorial'], accents:['#d62828', '#f4a261'], tag:['Cuisine asiatique à {v}', 'Saveurs d\'Asie à {v}'], about:['{n} cuisine au wok, à la commande, avec des légumes frais et des recettes de famille. Sur place ou à emporter, à {v}.'],
  serv:'# Entrées\nNems maison - 6 €\nRaviolis vapeur - 6,50 €\n# Plats\nPad thaï - 12 €\nBœuf aux oignons - 12,50 €\nCanard laqué - 14 €\n# Desserts\nPerles de coco - 4,50 €', words:['Au wok', 'Fait minute', 'Sur place', 'À emporter']}],
 [/indian|pakistan|curry|tandoori/, {l:'Cuisine indienne', styles:['terroir', 'editorial'], accents:['#c2410c', '#9a3412'], tag:['Cuisine indienne à {v}'], serv:'# Entrées\nSamossas - 6 €\nPakoras - 6,50 €\n# Plats\nPoulet tikka masala - 14 €\nCurry d\'agneau - 15 €\nDal végétarien - 11 €\n# Pains\nCheese naan - 4 €', words:['Tandoori', 'Curry', 'Naan', 'Épices']}],
 [/crepe|crêpe|galette|breton/, {l:'Crêperie', styles:['douceur', 'terroir'], tag:['Crêpes et galettes à {v}'], serv:'# Galettes\nComplète - 9,50 €\n> Jambon, œuf, emmental\nSavoyarde - 12 €\n# Crêpes\nBeurre sucre - 4 €\nCaramel beurre salé maison - 5,50 €\n# Boissons\nBolée de cidre - 3,50 €', words:['Galettes', 'Crêpes', 'Cidre', 'Caramel maison']}],
 [/frit|friture|fish_and_chips|chips|baraque/, {l:'Friterie', styles:['douceur', 'nuit'], mode:'commande', accents:['#e8a317', '#d9480f'], tag:['La friterie de {v}', 'Des frites comme on les aime, à {v}'], about:['À {n}, les frites sont coupées et cuites deux fois, comme il se doit dans le Nord. Commandez à l\'avance, c\'est prêt quand vous arrivez.'],
  serv:'# Frites\nPetite frite - 2,50 €\nGrande frite - 3,50 €\n# Fritures\nFricadelle - 2,50 €\nCervelas - 2,50 €\nPoulycroc - 2,80 €\n# Sandwichs\nAméricain - 7 €\nMitraillette - 7,50 €\n# Sauces\nAndalouse, samouraï, pickles - 0,50 €', words:['Frites fraîches', 'Mitraillettes', 'Sauces', 'Comme dans le Nord']}],
 [/lebanese|libanais|greek|grec|mediterranean|moroccan|marocain|couscous|tunis|algeri|oriental|mezze/, {l:'Cuisine méditerranéenne', styles:['terroir', 'editorial'], accents:['#c2410c', '#1f6b5c'], tag:['Saveurs méditerranéennes à {v}'], serv:'# Mezzés\nHoumous - 6 €\nTaboulé - 6 €\nFalafels - 7 €\n# Plats\nCouscous royal - 17 €\nTajine d\'agneau - 16 €\n# Desserts\nPâtisseries orientales - 5 €', words:['Mezzés', 'Couscous', 'Tajines', 'Fait maison']}],
 [/seafood|fish|poisson|huitre|oyster/, {l:'Poissons & fruits de mer', styles:['editorial', 'lumiere'], motif:'flow', tag:['Poissons et fruits de mer à {v}'], serv:'# La mer\nPlateau de fruits de mer - 39 €\nMoules frites - 16 €\nPoisson du jour - 19 €\n# Desserts\nDessert du jour - 7 €', words:['Arrivage du jour', 'Fruits de mer', 'Moules frites', 'Poisson']}],
 [/brasserie|french|regional|traditional|bistro|estaminet/, {l:'Brasserie & cuisine française', styles:['editorial', 'terroir'], words:['Cuisine du marché', 'Plats du jour', 'Desserts maison', 'Midi et soir']}]
];

function profile(d) {
 const base = TP[d.trade] || TP.bout;
 const x = d.x || {}, kind = x.k || '';
 let p = {...base, ...(base.k && base.k[kind] || {})};
 if (d.trade === 'coiff' && (/barber|male/.test(x.hd || '') || /barb|barber|\bmen\b/i.test(d.name || ''))) p = {...p, ...base.k.barber};
 if (d.trade === 'resto' || (d.trade === 'cafe' && x.cuisine)) {
  const hay = O.norm((x.cuisine || '') + ' ' + (d.name || ''));
  const hit = CUI.find(([re]) => re.test(hay));
  if (hit) p = {...p, ...hit[1], k:undefined};
 }
 if (!p.about) p.about = ATELIER_P;
 p.cta = p.cta || {rdv:'Prendre rendez-vous', table:'Réserver une table', commande:'Commander', devis:'Demander un devis', sejour:'Réserver un séjour', message:'Nous écrire', none:'Appeler'}[p.mode];
 return p;
}

function fill(s, d) {
 const v = d.cityName || 'votre ville';
 return String(s || '').replace(/\{n\}/g, d.name || 'Votre commerce')
  .replace(/(?<![\p{L}])([àÀ]|de) \{v\}/gu, (m, w) => {
   const lw = w.toLowerCase();
   if (/^les\s/i.test(v)) return (lw === 'de' ? 'des ' : 'aux ') + v.slice(4);
   if (/^le\s/i.test(v)) return (lw === 'de' ? 'du ' : 'au ') + v.slice(3);
   if (lw === 'de' && /^[aeiouyâêîôûéèœ]/i.test(v)) return "d'" + v;
   return w + ' ' + v;
  }).replace(/\{v\}/g, v);
}

/* Textes de départ pour un brouillon, variés selon le nom pour que deux commerces du même métier ne se ressemblent pas. */
function content(d) {
 const p = profile(d), r = O.rng(O.hash(d.name + '|' + d.trade));
 return {tag:fill(O.pick(p.tag, r), d), about:fill(O.pick(p.about, r), d), serv:p.serv || '', mode:p.mode};
}

G.MoteurContenu = {TP, CUI, profile, content, fill};
})(typeof window !== 'undefined' ? window : globalThis);
/* ---------- illustrations génératives (SVG, uniques par commerce) ---------- */
(function (G) {
'use strict';
const O = G.MoteurOutils, fx = O.fx;
const P = (d, cls, extra = '') => `<path d="${d}" class="${cls}" ${extra}/>`;

function flow(r) {
 let s = '<g class="sway">';
 const n = 26, ph0 = r() * 6.28, amp0 = 50 + r() * 40;
 for (let i = 0; i < n; i++) {
  const x0 = -70 + i * 28 + r() * 10, amp = amp0 + r() * 60, ph = ph0 + i * (.16 + r() * .08);
  let d = `M${fx(x0)} -40`;
  for (let k = 1; k <= 6; k++) { const y = -40 + k * 115; d += ` S${fx(x0 + Math.sin(ph + k * 1.1) * amp)} ${fx(y - 58)} ${fx(x0 + Math.sin(ph + k * 1.1 + .9) * amp * .7)} ${fx(y)}`; }
  const strong = i % 5 === 2;
  s += P(d, 'dr ' + (strong ? 'k1' : 'k2'), `pathLength="1" style="--d:${(i * .045).toFixed(2)}s" stroke-width="${strong ? 3.2 : 1.3}"`);
 }
 return s + '</g>';
}

function bloom(r) {
 let s = '<g class="spin" style="--t:140s">';
 const fills = ['f2', 'f3', 'f1', 'f4'];
 for (let l = 0; l < 4; l++) {
  const k = 7 + Math.floor(r() * 5) + l * 2, len = 260 - l * 55, w = 64 - l * 12, off = r() * 360;
  s += `<g class="grow" style="--d:${(.15 + l * .22).toFixed(2)}s">`;
  for (let j = 0; j < k; j++) {
   const a = off + j * 360 / k;
   s += P(`M0 0C${fx(w)} ${fx(-len * .3)} ${fx(w * .9)} ${fx(-len * .82)} 0 ${fx(-len)}C${fx(-w * .9)} ${fx(-len * .82)} ${fx(-w)} ${fx(-len * .3)} 0 0Z`, fills[l] + ' pl', `transform="translate(300 300) rotate(${fx(a)})"`);
  }
  s += '</g>';
 }
 return s + '<circle cx="300" cy="300" r="20" class="f1 grow" style="--d:1s"/></g>';
}

function orbit(r) {
 let s = '';
 [262, 214, 156, 108, 62].forEach((R, i) => { s += `<circle cx="300" cy="300" r="${R}" pathLength="1" class="dr ${i === 1 ? 'k1' : 'k2'}" stroke-width="${i === 1 ? 2.6 : 1.2}" style="--d:${(i * .14).toFixed(2)}s"/>`; });
 let ticks = '';
 for (let i = 0; i < 72; i++) { const a = i * 5 * Math.PI / 180, r1 = 238, r2 = i % 6 ? 246 : 256; ticks += `M${fx(300 + Math.cos(a) * r1)} ${fx(300 + Math.sin(a) * r1)}L${fx(300 + Math.cos(a) * r2)} ${fx(300 + Math.sin(a) * r2)}`; }
 s += `<g class="spin" style="--t:90s">${P(ticks, 'k2 fo', 'style="--d:.6s"')}</g>`;
 s += `<circle cx="300" cy="300" r="185" class="k2 dash spin" style="--t:60s;--dir:reverse"/>`;
 [[214, 9, 24], [156, 7, 36], [108, 12, 18], [262, 5, 48]].forEach(([R, rad, t], i) => {
  const a0 = r() * 360;
  s += `<g class="spin" style="--t:${t}s${i % 2 ? ';--dir:reverse' : ''}"><circle cx="${fx(300 + Math.cos(a0) * R)}" cy="${fx(300 + Math.sin(a0) * R)}" r="${rad}" class="${i === 2 ? 'f3' : 'f1'} grow" style="--d:${(1 + i * .15).toFixed(2)}s"/></g>`;
 });
 return s + '<circle cx="300" cy="300" r="34" class="f1 grow" style="--d:.9s"/>';
}

function wheat(r) {
 let s = '';
 const n = 5;
 for (let i = 0; i < n; i++) {
  const ang = -36 + i * 18 + (r() - .5) * 8, len = 400 + r() * 90, top = 640 - len, bend = (r() - .5) * 50;
  let g = P(`M300 640Q${fx(300 + bend)} ${fx(640 - len * .5)} 300 ${fx(top)}`, 'dr k1', `pathLength="1" stroke-width="2.4" style="--d:${(i * .12).toFixed(2)}s"`);
  const grains = 9 + Math.floor(r() * 3);
  for (let k = 0; k < grains; k++) {
   const y = top + 18 + k * 21, sz = 1 - k * .035, d = (.8 + i * .1 + k * .05).toFixed(2);
   [-1, 1].forEach(side => {
    const cx = 300 + side * 10 * sz, cy = y;
    g += `<ellipse cx="${fx(cx)}" cy="${fx(cy)}" rx="${fx(7.5 * sz)}" ry="${fx(17 * sz)}" transform="rotate(${side * 28} ${fx(cx)} ${fx(cy)})" class="${(k + i) % 3 ? 'f1' : 'f3'} fo" style="--d:${d}s"/>`;
    if (k < 5) g += P(`M${fx(cx + side * 4)} ${fx(cy - 14 * sz)}l${fx(side * 22)} ${fx(-46 * sz)}`, 'k2 fo', `style="--d:${d}s"`);
   });
  }
  g += `<ellipse cx="300" cy="${fx(top + 4)}" rx="6" ry="14" class="f1 fo" style="--d:${(1.3 + i * .1).toFixed(2)}s"/>`;
  s += `<g transform="rotate(${fx(ang)} 300 640)">${g}</g>`;
 }
 return `<g class="sway">${s}</g>`;
}

function blobPath(r, cx, cy, R, n = 8, j = .26) {
 const pts = [];
 for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = R * (1 - j + r() * j * 2); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
 let d = `M${fx(pts[0][0])} ${fx(pts[0][1])}`;
 for (let i = 0; i < n; i++) {
  const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
  d += `C${fx(p1[0] + (p2[0] - p0[0]) / 6)} ${fx(p1[1] + (p2[1] - p0[1]) / 6)} ${fx(p2[0] - (p3[0] - p1[0]) / 6)} ${fx(p2[1] - (p3[1] - p1[1]) / 6)} ${fx(p2[0])} ${fx(p2[1])}`;
 }
 return d + 'Z';
}
function blob(r) {
 let s = '';
 [[300, 300, 235, 'f2'], [345, 255, 150, 'f1'], [235, 360, 104, 'f3'], [395, 395, 52, 'f4']].forEach(([cx, cy, R, cl], i) => {
  const a = blobPath(r, cx, cy, R), b = blobPath(r, cx, cy, R), c = blobPath(r, cx, cy, R);
  s += `<path d="${a}" class="${cl} grow" style="--d:${(i * .18).toFixed(2)}s"><animate attributeName="d" dur="${16 + i * 5}s" repeatCount="indefinite" values="${a};${b};${c};${a}" calcMode="spline" keyTimes="0;.33;.66;1" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1"/></path>`;
 });
 let dots = '';
 for (let i = 0; i < 14; i++) dots += `<circle cx="${fx(60 + r() * 480)}" cy="${fx(60 + r() * 480)}" r="${fx(1.6 + r() * 2.4)}"/>`;
 return s + `<g class="fo" style="--d:1s"><g class="f5">${dots}</g></g>`;
}

const GLYPH = {
 roof:'M150 330L300 190L450 330M182 302V452H418V302M268 452V372H332V452M386 262V214H414V290',
 drop:'M300 168C300 168 404 292 404 364A104 104 0 0 1 196 364C196 292 300 168 300 168Z M258 372A44 44 0 0 0 300 410',
 bolt:'M334 158L218 334H300L268 462L392 278H310L352 158Z',
 road:'M196 520L282 178M404 520L318 178M300 498V458M300 418V384M300 350V326M300 298V282',
 gear:null
};
function gearPath(cx, cy, n = 10, R = 150, r2 = 122) {
 let d = '';
 for (let i = 0; i < n; i++) {
  const a = i / n * Math.PI * 2, w = Math.PI / n * .55;
  const pts = [[r2, a - w * 1.25], [R, a - w * .7], [R, a + w * .7], [r2, a + w * 1.25]];
  pts.forEach(([rr, aa], k) => { d += (i === 0 && k === 0 ? 'M' : 'L') + fx(cx + Math.cos(aa) * rr) + ' ' + fx(cy + Math.sin(aa) * rr); });
 }
 return d + `Z M${cx + 52} ${cy}A52 52 0 1 0 ${cx - 52} ${cy}A52 52 0 1 0 ${cx + 52} ${cy}`;
}
function blueprint(r, glyph) {
 let grid = '';
 for (let i = 0; i <= 600; i += 30) grid += `M${i} 0V600M0 ${i}H600`;
 let s = P(grid, 'k2 grid');
 const R = 205 + r() * 20;
 s += `<circle cx="300" cy="320" r="${fx(R)}" pathLength="1" class="dr k2" stroke-dasharray="4 7" style="--d:.1s"/>`;
 s += P(`M${fx(300 - R)} 320H${fx(300 + R)}M300 ${fx(320 - R)}V${fx(320 + R)}`, 'dr k2', 'pathLength="1" style="--d:.3s"');
 s += P(`M${fx(300 - R * .7)} ${fx(320 - R * .7)}L${fx(300 + R * .7)} ${fx(320 + R * .7)}`, 'dr k2', 'pathLength="1" style="--d:.45s"');
 const w = 380 + Math.round(r() * 60) * 10;
 s += P('M90 548H510M90 538V558M510 538V558M100 548l-10 -5v10zM500 548l10 -5v10z', 'k1 fo', 'style="--d:1.6s"');
 s += `<text x="300" y="538" class="tx fo" style="--d:1.7s" text-anchor="middle">${w * 10}</text>`;
 s += P('M548 120V500M538 120H558M538 500H558', 'k1 fo', 'style="--d:1.8s"');
 s += `<text x="560" y="314" class="tx fo" style="--d:1.9s" transform="rotate(90 560 314)" text-anchor="middle">${Math.round(w * 9.1)}</text>`;
 const gd = glyph === 'gear' || !GLYPH[glyph] ? gearPath(300, 320) : GLYPH[glyph];
 s += `<g${glyph === 'gear' ? ' class="spin" style="--t:40s;transform-origin:300px 320px"' : ''}>${P(gd, 'dr k1', 'pathLength="1" stroke-width="3.2" stroke-linejoin="round" style="--d:.6s"')}</g>`;
 [[300 - R, 320], [300 + R, 320], [300, 320 - R], [300, 320 + R]].forEach(([x, y], i) => { s += `<circle cx="${fx(x)}" cy="${fx(y)}" r="5" class="f1 fo" style="--d:${(1.2 + i * .1).toFixed(2)}s"/>`; });
 return s;
}

function orbs(r, uid) {
 let s = `<defs><radialGradient id="${uid}a"><stop offset="0" class="sa"/><stop offset="1" class="sz"/></radialGradient><radialGradient id="${uid}b"><stop offset="0" class="sb"/><stop offset="1" class="sz"/></radialGradient></defs>`;
 s += `<circle cx="${fx(200 + r() * 80)}" cy="${fx(220 + r() * 60)}" r="230" fill="url(#${uid}a)" class="float" style="--t:14s"/>`;
 s += `<circle cx="${fx(360 + r() * 60)}" cy="${fx(360 + r() * 60)}" r="200" fill="url(#${uid}b)" class="float" style="--t:18s;--dir:alternate-reverse"/>`;
 [70, 130, 190, 250].forEach((R, i) => { s += `<circle cx="300" cy="300" r="${R}" pathLength="1" class="dr k2" style="--d:${(.2 + i * .15).toFixed(2)}s"/>`; });
 s += P('M300 268V332M268 300H332', 'k1 fo', 'stroke-width="6" stroke-linecap="round" style="--d:1s"');
 return s;
}

function stripes(r) {
 let s = '<g transform="rotate(-22 300 300)">';
 for (let i = 0; i < 11; i++) {
  const h = 10 + Math.round(r() * 38), y = -140 + i * 82 + r() * 20, cl = i % 3 === 1 ? 'f1' : i % 3 === 2 ? 'f3' : 'f2';
  s += `<rect x="-300" y="${fx(y)}" width="1300" height="${h}" rx="${h / 2}" class="${cl} slide" style="--t:${(7 + r() * 6).toFixed(1)}s${i % 2 ? ';--dir:alternate-reverse' : ''}"/>`;
 }
 return s + '</g>';
}

function aperture(r) {
 const n = 7, R = 250, ri = 92, off = r() * 60;
 let s = `<circle cx="300" cy="300" r="${R}" pathLength="1" class="dr k1" stroke-width="2.6"/>`;
 let blades = '';
 for (let i = 0; i < n; i++) {
  const a = (off + i * 360 / n) * Math.PI / 180, b = a + 1.25;
  blades += `M${fx(300 + Math.cos(a) * ri)} ${fx(300 + Math.sin(a) * ri)}L${fx(300 + Math.cos(b) * R)} ${fx(300 + Math.sin(b) * R)}`;
 }
 let poly = '';
 for (let i = 0; i < n; i++) { const a = (off + i * 360 / n) * Math.PI / 180; poly += (i ? 'L' : 'M') + fx(300 + Math.cos(a) * ri) + ' ' + fx(300 + Math.sin(a) * ri); }
 s += `<g class="spin" style="--t:50s">${P(blades, 'dr k2', 'pathLength="1" stroke-width="1.6" style="--d:.4s"')}${P(poly + 'Z', 'f1 grow', 'style="--d:1.1s"')}</g>`;
 s += `<circle cx="300" cy="300" r="${R - 26}" class="k2 dash spin" style="--t:80s;--dir:reverse"/>`;
 return s;
}

function art(motif, seed, opts = {}) {
 const r = O.rng(seed), uid = 'g' + (seed % 9973) + (opts.uid || '');
 const inner = {flow, bloom, orbit, wheat, blob, orbs, stripes, aperture}[motif];
 const body = motif === 'blueprint' ? blueprint(r, opts.glyph) : motif === 'orbs' ? orbs(r, uid) : (inner || blob)(r);
 return `<svg class="mo mo-${motif}" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none">${body}</svg>`;
}

/* Logo : monogramme dans une forme propre au style */
const SKIP = /^(le|la|les|l|de|du|des|d|chez|au|aux|et|by|the|a|à|sarl|sas|eurl)$/i;
function initials(name) {
 const w = String(name || 'V').replace(/['’]/g, ' ').split(/[\s\-&.,]+/).filter(x => x && !SKIP.test(x) && /\p{L}/u.test(x));
 const src = w.length ? w : [String(name || 'V')];
 return (src.length > 1 ? src[0][0] + src[1][0] : src[0][0]).toUpperCase();
}
function logo(name, style) {
 const ini = O.esc(initials(name)), fs = ini.length > 1 ? 25 : 31;
 const shape = {
  lumiere:'<rect x="2" y="2" width="60" height="60" rx="17" class="lg-b"/>',
  editorial:'<circle cx="32" cy="32" r="30" class="lg-o"/>',
  nuit:'<circle cx="32" cy="32" r="31" class="lg-b"/>',
  atelier:'<rect x="2" y="2" width="60" height="60" rx="3" class="lg-b"/>',
  douceur:'<path d="M32 2C49 2 62 13 62 31C62 50 49 62 32 62C14 62 2 51 2 33C2 14 15 2 32 2Z" class="lg-b"/>',
  terroir:'<circle cx="32" cy="32" r="30" class="lg-b"/><circle cx="32" cy="32" r="25" class="lg-r"/>'
 }[style] || '';
 return `<svg viewBox="0 0 64 64" aria-hidden="true">${shape}<text x="32" y="${fs > 28 ? 43 : 41}" text-anchor="middle" class="lg-t" style="font-size:${fs}px">${ini}</text></svg>`;
}
/* Tampon rond au texte qui tourne */
function stamp(text, uid) {
 const t = O.esc(text.toUpperCase());
 return `<svg viewBox="0 0 200 200" class="stamp" aria-hidden="true"><defs><path id="${uid}" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1-148 0"/></defs><circle cx="100" cy="100" r="99" class="st-b"/><text class="st-t"><textPath href="#${uid}" textLength="462" lengthAdjust="spacing">${t}</textPath></text><path d="M100 78l6 16 16 6-16 6-6 16-6-16-16-6 16-6z" class="st-s"/></svg>`;
}

G.MoteurArt = {art, logo, stamp, initials};
})(typeof window !== 'undefined' ? window : globalThis);
/* ---------- script embarqué dans chaque site généré ---------- */
(function (G) {
'use strict';
/* RT est sérialisé tel quel dans le site : il ne doit rien utiliser d'extérieur. */
function RT(C) {
 const d = document, W = window, $ = (s, r) => (r || d).querySelector(s), $$ = (s, r) => [...(r || d).querySelectorAll(s)];
 const reduce = W.matchMedia('(prefers-reduced-motion: reduce)').matches, fine = W.matchMedia('(pointer: fine)').matches;
 const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
 const fT = m => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mm = m % 60; return h + 'h' + (mm ? String(mm).padStart(2, '0') : ''); };
 const fD = m => !m ? '' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : '');
 const capf = s => s.charAt(0).toUpperCase() + s.slice(1);
 const longDate = x => x.toLocaleDateString('fr-FR', {weekday:'long', day:'numeric', month:'long'});
 const same = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
 const DN = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
 const S = C.sched;
 d.documentElement.classList.add('js');

 /* ouvert ou fermé, en direct */
 function status(now) {
  now = now || new Date();
  const di = (now.getDay() + 6) % 7, m = now.getHours() * 60 + now.getMinutes();
  if (S.every(x => x.length && x[0][0] === 0 && x[0][1] >= 1440)) return {open:true, txt:'Ouvert 24h/24', short:'Ouvert'};
  const pv = S[(di + 6) % 7].find(([, b]) => b > 1440 && m < b - 1440);
  const cur = pv ? [0, pv[1] - 1440] : S[di].find(([a, b]) => m >= a && m < b);
  if (cur) { const left = cur[1] - m; return {open:true, txt:(left <= 45 ? 'Ferme bientôt, à ' : 'Ouvert, ferme à ') + fT(cur[1]), short:'Ouvert'}; }
  for (let k = 0; k < 8; k++) {
   const dd = (di + k) % 7, iv = S[dd].filter(([a]) => k > 0 || a > m).sort((x, y) => x[0] - y[0])[0];
   if (iv) return {open:false, txt:'Fermé, ouvre ' + (k === 0 ? 'à ' : k === 1 ? 'demain à ' : DN[(dd + 1) % 7] + ' à ') + fT(iv[0]), short:'Fermé'};
  }
  return {open:false, txt:'Fermé', short:'Fermé'};
 }
 function paint() {
  if (!C.known) return;
  const st = status();
  $$('[data-st]').forEach(el => { el.textContent = st.txt; const lv = el.closest('.live,.lv'); if (lv) lv.classList.toggle('off', !st.open); });
  $$('[data-stb]').forEach(el => { el.textContent = st.short; });
  const di = (new Date().getDay() + 6) % 7;
  $$('.hrs [data-day]').forEach(el => el.classList.toggle('today', +el.dataset.day === di));
 }
 paint(); setInterval(paint, 60000);

 /* intro */
 const intro = $('.intro');
 if (intro) { if (reduce) intro.remove(); else setTimeout(() => intro.remove(), 1900); }

 /* titres géants ajustés à la largeur */
 function fit() {
  $$('.fit,h2').forEach(el => {
   el.style.fontSize = '';
   const cs = parseFloat(getComputedStyle(el).fontSize), w = el.clientWidth, sw = el.scrollWidth;
   if (sw > w + 1) el.style.fontSize = Math.max(30, cs * w / sw * .985) + 'px';
  });
 }
 fit(); if (d.fonts && d.fonts.ready) d.fonts.ready.then(fit); addEventListener('resize', fit);

 /* apparitions au défilement et compteurs */
 function count(el) {
  const to = +el.dataset.count, t0 = performance.now(), dur = 1600;
  const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(2, -10 * k); el.textContent = Math.round(to * (k >= 1 ? 1 : e)); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
 }
 const io = 'IntersectionObserver' in W && !reduce ? new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); io.unobserve(e.target);
  if (e.target.dataset.count) count(e.target);
 }), {rootMargin:'0px 0px -6% 0px', threshold:.05}) : null;
 $$('.rv,[data-count]').forEach(el => { if (io) io.observe(el); else { el.classList.add('in'); if (el.dataset.count) el.textContent = el.dataset.count; } });

 /* en-tête, barre de progression, parallaxe, barre mobile */
 const hd = $('.hd'), prog = $('.prog'), mbar = $('.mbar'), hero = $('.hero'), px = $$('[data-px]');
 let ly = scrollY, tick = false;
 function onScroll() {
  tick = false;
  const y = scrollY, H = d.documentElement.scrollHeight - innerHeight;
  if (hd) { hd.classList.toggle('sc', y > 30); hd.classList.toggle('hide', y > ly && y > 480); }
  ly = y;
  if (prog) prog.style.transform = 'scaleX(' + (H > 0 ? Math.min(1, y / H) : 0) + ')';
  if (mbar) mbar.classList.toggle('on', y > (hero ? hero.offsetHeight * .5 : 300));
  if (!reduce && y < innerHeight * 1.5) px.forEach(el => { el.style.transform = 'translate3d(0,' + (y * +el.dataset.px).toFixed(1) + 'px,0)'; });
 }
 addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, {passive:true});
 onScroll();

 /* effets au pointeur */
 if (fine && !reduce) {
  $$('.mag').forEach(b => {
   b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * .2).toFixed(1) + 'px'); b.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + 'px'); });
   b.addEventListener('pointerleave', () => { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
  });
  d.addEventListener('pointermove', e => { const c = e.target.closest && e.target.closest('.spot'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, {passive:true});
  $$('.tilt').forEach(t => {
   t.addEventListener('pointermove', e => { const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; t.style.transform = 'perspective(1000px) rotateY(' + (x * 8).toFixed(2) + 'deg) rotateX(' + (-y * 8).toFixed(2) + 'deg) scale(1.01)'; });
   t.addEventListener('pointerleave', () => { t.style.transform = ''; });
  });
  const glow = $('.glow');
  if (glow && hero) {
   let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy, raf = 0;
   const loop = () => { gx += (tx - gx) * .07; gy += (ty - gy) * .07; glow.style.transform = 'translate(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px)'; raf = Math.abs(tx - gx) + Math.abs(ty - gy) > .4 ? requestAnimationFrame(loop) : 0; };
   hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (!raf) raf = requestAnimationFrame(loop); });
  }
 }
 if (reduce) $$('svg').forEach(s => s.pauseAnimations && s.pauseAnimations());

 /* onglets de la carte */
 $$('.tabs').forEach(tb => tb.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('button', tb).forEach(x => x.setAttribute('aria-selected', String(x === b)));
  $$('.tp', tb.parentElement).forEach(p => p.classList.toggle('on', p.dataset.c === b.dataset.c));
 }));

 /* galerie à faire glisser */
 $$('.gal').forEach(g => {
  let down = false, sx = 0, sl = 0;
  g.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = g.scrollLeft; g.classList.add('drag'); });
  addEventListener('pointerup', () => { down = false; g.classList.remove('drag'); });
  g.addEventListener('pointermove', e => { if (down) g.scrollLeft = sl - (e.clientX - sx); });
 });

 /* partager */
 $$('[data-share]').forEach(b => b.addEventListener('click', async () => {
  try { if (navigator.share) await navigator.share({title:d.title, url:location.href}); else { await navigator.clipboard.writeText(location.href); b.textContent = 'Lien copié'; } } catch (e) {}
 }));

 /* réservation */
 const bkRoot = $('#bk');
 const api = bkRoot ? booking(bkRoot) : null;
 $$('[data-book]').forEach(b => b.addEventListener('click', e => {
  if (!api) return;
  e.preventDefault(); api.pick(+b.dataset.book);
  const sec = $('#reserver'); if (sec) sec.scrollIntoView({behavior:reduce ? 'auto' : 'smooth', block:'start'});
 }));

 function booking(root) {
  const M = C.mode, sv = C.svcs || [];
  const B = {s:0, svc:-1, guests:2, day:null, time:null, items:[], q:{}, proj:'', addr:'', delay:'', when:'', arr:'', nights:2, ppl:2, msg:'', subj:'', f:{first:'', tel:'', mail:'', note:''}, done:false, sent:false};
  const STEPS = ({rdv:['Prestation', 'Date et heure', 'Coordonnées'], table:['Couverts', 'Date et heure', 'Coordonnées'], commande:['Votre commande', 'Retrait', 'Coordonnées'], devis:['Votre projet', 'Délai', 'Coordonnées'], sejour:['Votre séjour', 'Coordonnées'], message:['Votre demande', 'Coordonnées']})[M] || ['Coordonnées'];
  const TITLES = ({rdv:['Que souhaitez-vous ?', 'Choisissez votre créneau', 'Vos coordonnées'], table:['Vous serez combien ?', 'Quand venez-vous ?', 'Vos coordonnées'], commande:['Que souhaitez-vous ?', 'Quand passez-vous ?', 'Vos coordonnées'], devis:['Parlez-nous de votre projet', 'C\'est pour quand ?', 'Où vous joindre ?'], sejour:['Votre séjour', 'Vos coordonnées'], message:['Votre demande', 'Vos coordonnées']})[M] || ['Vos coordonnées'];
  if (M === 'rdv' && !sv.length) { STEPS.shift(); TITLES.shift(); }
  const last = STEPS.length - 1, dated = M === 'rdv' || M === 'table' || M === 'commande';
  root.innerHTML = '<div class="bkm spot"><div class="bks" aria-hidden="true">' + STEPS.map(x => '<i><span>' + esc(x) + '</span></i>').join('') + '</div><div class="bkp" aria-live="polite"></div></div><aside class="bka"></aside>';
  const pane = $('.bkp', root), aside = $('.bka', root), bars = $$('.bks i', root);
  let days = [], prev = -1;
  const kind = () => (M === 'rdv' && !sv.length) ? ['date', 'form'][B.s] : ({rdv:['svc', 'date', 'form'], table:['guests', 'date', 'form'], commande:['order', 'date', 'form'], devis:['proj', 'delay', 'form'], sejour:['stay', 'form'], message:['msg', 'form']})[M][B.s];

  function slots(dt) {
   const di = (dt.getDay() + 6) % 7, now = new Date(), today = same(dt, now), nm = now.getHours() * 60 + now.getMinutes();
   const du = M === 'rdv' ? ((sv[B.svc] && sv[B.svc].dur) || 30) : 0, st = C.step || 30;
   let out = [];
   S[di].forEach(([a, b]) => { b = Math.min(b, 1440); const end = M === 'table' ? b - 45 : M === 'commande' ? b - 10 : b - du; for (let t = Math.ceil(a / st) * st; t <= end; t += st) if (!today || t >= nm + C.lead) out.push(t); });
   out = out.filter((t, i, arr) => arr.indexOf(t) === i).sort((x, y) => x - y);
   if (out.length > 40) out = out.filter(t => t >= 480 && t <= 1320);
   return out;
  }
  const chips = (list, key, multi) => '<div class="chips">' + list.map((x, i) => { const on = multi ? B[key].includes(i) : B[key] === x; return '<button type="button" class="cb" data-' + key + '="' + (multi ? i : esc(x)) + '" aria-pressed="' + on + '">' + esc(multi ? x.n || x : x) + '</button>'; }).join('') + '</div>';
  const stepper = (key, min, max, label) => '<div class="stp"><button type="button" data-inc="' + key + '" data-v="-1" aria-label="Moins"' + (B[key] <= min ? ' disabled' : '') + '>−</button><output>' + B[key] + '</output><button type="button" data-inc="' + key + '" data-v="1" aria-label="Plus"' + (B[key] >= max ? ' disabled' : '') + '>+</button><span>' + label + '</span></div>';
  const fld = (id, label, val, type, extra) => '<div class="fld"><label for="bk-' + id + '">' + label + '</label>' + (type === 'area' ? '<textarea id="bk-' + id + '" rows="3"' + (extra || '') + '>' + esc(val) + '</textarea>' : '<input id="bk-' + id + '" type="' + (type || 'text') + '" value="' + esc(val) + '"' + (extra || '') + '>') + '</div>';
  const next = (label) => '<button type="button" class="btn mag" data-next>' + (label || 'Continuer') + ' <span class="ar">→</span></button>';

  function body() {
   const grp = () => { const g = []; sv.forEach((x, i) => { let y = g.find(z => z[0] === (x.cat || '')); if (!y) g.push(y = [x.cat || '', []]); y[1].push(i); }); return g; };
   switch (kind()) {
    case 'svc': {
     return grp().map(([cat, ids]) => (cat ? '<p class="bkl">' + esc(cat) + '</p>' : '') + '<div class="opt">' + ids.map(i => '<button type="button" class="op" data-svc="' + i + '" aria-pressed="' + (B.svc === i) + '"><span><b>' + esc(sv[i].n) + '</b>' + (sv[i].dur ? '<small>' + fD(sv[i].dur) + '</small>' : '') + '</span><span class="pr">' + esc(sv[i].p || '') + '</span></button>').join('') + '</div>').join('');
    }
    case 'guests':
     return stepper('guests', 1, C.maxGuests, B.guests > 1 ? 'personnes' : 'personne') + '<div class="chips">' + [1, 2, 3, 4, 5, 6, 8].map(n => '<button type="button" class="cb" data-gs="' + n + '" aria-pressed="' + (B.guests === n) + '">' + n + '</button>').join('') + '</div>' + (C.tel ? '<p class="hint">Plus de ' + C.maxGuests + ' personnes ? Appelez-nous au <a href="' + C.telHref + '">' + esc(C.tel) + '</a>.</p>' : '') + next();
    case 'order':
     return grp().map(([cat, ids]) => (cat ? '<p class="bkl">' + esc(cat) + '</p>' : '') + '<div class="opt two">' + ids.map(i => { const x = sv[i]; return '<div class="op qrow' + (B.q[i] ? ' sel' : '') + '"><span><b>' + esc(x.n) + '</b>' + (x.p ? '<small>' + esc(x.p) + '</small>' : '') + '</span><span class="q"><button type="button" data-q="' + i + '" data-v="-1" aria-label="Retirer ' + esc(x.n) + '"' + (B.q[i] ? '' : ' disabled') + '>−</button><output>' + (B.q[i] || 0) + '</output><button type="button" data-q="' + i + '" data-v="1" aria-label="Ajouter ' + esc(x.n) + '">+</button></span></div>'; }).join('') + '</div>').join('') + fld('msg', 'Une précision <small>facultatif</small>', B.msg, 'area', ' placeholder="Ex. bien cuite, pour 8 personnes, sans oignons…"') + '<p class="err" hidden></p>' + next('Choisir l\'heure de retrait');
    case 'date': {
     const t0 = new Date(); t0.setHours(0, 0, 0, 0); days = [];
     for (let k = 0; k < C.horizon; k++) { const dt = new Date(t0); dt.setDate(t0.getDate() + k); days.push({dt, n:slots(dt).length}); }
     if (!B.day || !days.some(x => same(x.dt, B.day) && x.n)) { const f = days.find(x => x.n); B.day = f ? f.dt : null; }
     if (!B.day) return '<p class="hint">Aucun créneau en ligne pour le moment.' + (C.tel ? ' Appelez-nous au <a href="' + C.telHref + '">' + esc(C.tel) + '</a>.' : '') + '</p>';
     const list = slots(B.day), cut = M === 'table' ? [[0, 960, 'Déjeuner'], [960, 1441, 'Dîner']] : [[0, 720, 'Matin'], [720, 1080, 'Après-midi'], [1080, 1441, 'Soir']];
     let i = 0;
     return '<div class="days">' + days.map((x, k) => '<button type="button" class="dy" data-day="' + k + '"' + (x.n ? '' : ' disabled') + ' aria-pressed="' + same(x.dt, B.day) + '"><small>' + (k === 0 ? 'auj.' : k === 1 ? 'dem.' : x.dt.toLocaleDateString('fr-FR', {weekday:'short'})) + '</small><b>' + x.dt.getDate() + '</b><small>' + (x.n ? x.dt.toLocaleDateString('fr-FR', {month:'short'}) : 'fermé') + '</small></button>').join('') + '</div>' +
      '<p class="bkd">' + esc(capf(longDate(B.day))) + '</p>' +
      cut.map(([a, b, lab]) => { const g = list.filter(t => t >= a && t < b); return g.length ? '<p class="bkl">' + lab + '</p><div class="sl">' + g.map(t => '<button type="button" data-t="' + t + '" style="--i:' + (i++) + '" aria-pressed="' + (B.time === t) + '">' + fT(t) + '</button>').join('') + '</div>' : ''; }).join('');
    }
    case 'proj':
     return '<p class="bkl">Type de travaux</p>' + chips(sv.map(x => x.n).concat(['Autre']), 'items', true) + fld('proj', 'Décrivez votre besoin', B.proj, 'area', ' placeholder="Ex. une fuite sous l\'évier, à réparer rapidement"') + fld('addr', 'Ville ou adresse du chantier <small>facultatif</small>', B.addr, 'text', ' autocomplete="street-address"') + '<p class="err" hidden></p>' + next();
    case 'delay':
     return '<p class="bkl">Délai souhaité</p>' + chips(['Urgent', 'Cette semaine', 'Ce mois-ci', 'Pas pressé'], 'delay') + '<p class="bkl">Quand vous rappeler ?</p>' + chips(['Dès que possible', 'Le matin', 'Le midi', 'En fin de journée'], 'when') + next();
    case 'stay': {
     const t = new Date(), iso = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
     return fld('arr', 'Date d\'arrivée', B.arr, 'date', ' min="' + iso(t) + '"') + '<p class="bkl">Nuits</p>' + stepper('nights', 1, 30, B.nights > 1 ? 'nuits' : 'nuit') + '<p class="bkl">Voyageurs</p>' + stepper('ppl', 1, 12, B.ppl > 1 ? 'personnes' : 'personne') + '<p class="err" hidden></p>' + next();
    }
    case 'msg':
     return '<p class="bkl">C\'est à propos de</p>' + chips(sv.slice(0, 5).map(x => x.n).concat(['Une question']), 'subj') + fld('msg', 'Votre message', B.msg, 'area', ' rows="5"') + '<p class="err" hidden></p>' + next();
    case 'form':
     return '<form class="bkf" novalidate><div class="two">' + fld('first', 'Prénom', B.f.first, 'text', ' autocomplete="given-name" required') + fld('tel', 'Téléphone', B.f.tel, 'tel', ' autocomplete="tel" inputmode="tel" required') + '</div>' + fld('mail', 'E-mail <small>facultatif</small>', B.f.mail, 'email', ' autocomplete="email"') +
      (dated ? fld('note', 'Un mot à ajouter <small>facultatif</small>', B.f.note, 'area', ' rows="2"') : '') + '<p class="err" hidden></p><button class="btn mag" type="submit">Envoyer la demande <span class="ar">→</span></button><p class="legal">Vos coordonnées servent uniquement à traiter cette demande.</p></form>';
   }
   return '';
  }

  function compose() {
   const L = [], dt = B.day && B.time != null ? longDate(B.day) + ' à ' + fT(B.time) : '';
   const s = sv[B.svc];
   if (M === 'rdv') L.push('Bonjour, je souhaiterais un rendez-vous' + (s ? ' pour ' + s.n + (s.dur ? ' (' + fD(s.dur) + ')' : '') : '') + ', le ' + dt + ' si possible.');
   if (M === 'table') L.push('Bonjour, je souhaiterais réserver une table pour ' + B.guests + ' personne' + (B.guests > 1 ? 's' : '') + ', le ' + dt + '.');
   if (M === 'commande') { const it = Object.keys(B.q).filter(i => B.q[i] > 0).map(i => B.q[i] + ' × ' + sv[i].n); L.push('Bonjour, je souhaiterais commander ' + (it.length ? it.join(', ') : 'ce qui suit') + ', pour un retrait le ' + dt + '.'); if (B.msg) L.push(B.msg); }
   if (M === 'devis') { const ty = B.items.map(i => (sv[i] || {n:'Autre'}).n); L.push('Bonjour, je souhaiterais un devis' + (ty.length ? ' (' + ty.join(', ') + ')' : '') + '.'); if (B.proj) L.push(B.proj); if (B.addr) L.push('Lieu ' + B.addr); if (B.delay) L.push('Délai ' + B.delay.toLowerCase()); if (B.when) L.push('Rappel ' + B.when.toLowerCase()); }
   if (M === 'sejour') { const a = B.arr ? new Date(B.arr + 'T12:00:00') : null; L.push('Bonjour, je souhaiterais réserver ' + B.nights + ' nuit' + (B.nights > 1 ? 's' : '') + (a ? ' à partir du ' + longDate(a) : '') + ', pour ' + B.ppl + ' personne' + (B.ppl > 1 ? 's' : '') + '.'); }
   if (M === 'message') L.push('Bonjour, ' + (B.subj && B.subj !== 'Une question' ? 'c\'est à propos de « ' + B.subj + ' ». ' : '') + B.msg);
   if (B.f.note) L.push(B.f.note);
   L.push(B.f.first + ', ' + B.f.tel + (B.f.mail ? ', ' + B.f.mail : ''));
   L.push('Envoyé depuis votre site');
   return L.filter(Boolean).join('\n');
  }
  function rows() {
   const r = [], s = sv[B.svc];
   if (M === 'rdv' && s) r.push(['Prestation', s.n + (s.p ? ' · ' + s.p : '')]);
   if (M === 'table') r.push(['Couverts', B.guests + (B.guests > 1 ? ' personnes' : ' personne')]);
   if (M === 'commande') { const n = Object.keys(B.q).filter(i => B.q[i] > 0); if (n.length) r.push(['Commande', n.map(i => B.q[i] + ' × ' + sv[i].n).join(', ')]); }
   if (dated && B.day && B.time != null) r.push([M === 'commande' ? 'Retrait' : 'Date', capf(longDate(B.day)) + ' à ' + fT(B.time)]);
   if (M === 'devis' && B.items.length) r.push(['Travaux', B.items.map(i => (sv[i] || {n:'Autre'}).n).join(', ')]);
   if (M === 'devis' && B.delay) r.push(['Délai', B.delay]);
   if (M === 'sejour') r.push(['Séjour', B.nights + (B.nights > 1 ? ' nuits' : ' nuit') + ', ' + B.ppl + (B.ppl > 1 ? ' personnes' : ' personne') + (B.arr ? ', arrivée le ' + new Date(B.arr + 'T12:00:00').toLocaleDateString('fr-FR', {day:'numeric', month:'long'}) : '')]);
   if (B.f.first) r.push(['Au nom de', B.f.first + (B.f.tel ? ' · ' + B.f.tel : '')]);
   return r;
  }
  function side() {
   const r = rows();
   aside.innerHTML = '<p class="bkl">Votre demande</p><h4>' + esc(C.name) + '</h4>' + (C.addr ? '<p class="mut">' + esc(C.addr) + '</p>' : '') +
    (r.length ? '<dl>' + r.map(([k, v]) => '<div><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>').join('') + '</dl>' : '<p class="mut sm">Vos choix s\'affichent ici au fur et à mesure.</p>') +
    '<p class="note">' + (C.demo ? 'Démonstration. Sur le site final, la demande arrive directement chez ' + esc(C.name) + '.' : esc(C.name) + ' vous confirme par téléphone ou par SMS.') + '</p>';
  }
  const ico = {sms:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H8l-4 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>', mail:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 6 9-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>', wa:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>', tel:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'};
  function done() {
   const msg = compose(), subj = ({rdv:'Demande de rendez-vous', table:'Réservation de table', commande:'Commande', devis:'Demande de devis', sejour:'Demande de séjour', message:'Message'})[M] || 'Demande';
   const L = [];
   if (C.sms) L.push('<a class="btn mag" data-sent href="sms:' + C.sms + '?&body=' + encodeURIComponent(msg) + '">' + ico.sms + ' Envoyer par SMS</a>');
   if (C.wa) L.push('<a class="btn' + (L.length ? ' o' : ' mag') + '" data-sent target="_blank" rel="noopener" href="https://wa.me/' + C.wa + '?text=' + encodeURIComponent(msg) + '">' + ico.wa + ' WhatsApp</a>');
   if (C.email) L.push('<a class="btn' + (L.length ? ' o' : ' mag') + '" data-sent href="mailto:' + C.email + '?subject=' + encodeURIComponent(subj + ' · ' + B.f.first) + '&body=' + encodeURIComponent(msg) + '">' + ico.mail + ' Par e-mail</a>');
   if (C.tel) L.push('<a class="btn o" href="' + C.telHref + '">' + ico.tel + ' Appeler</a>');
   const ics = dated && B.day && B.time != null ? '<button type="button" class="lnk" data-ics>Ajouter à mon agenda</button>' : '';
   return '<div class="done"><svg class="ck" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" pathLength="1"/><path d="M15 27l7 7 15-15" pathLength="1"/></svg>' +
    '<h3 tabindex="-1">' + (C.demo ? 'Merci ' + esc(B.f.first) + ', c\'est noté' : 'Plus qu\'un geste, ' + esc(B.f.first)) + '</h3>' +
    '<p class="mut">' + (C.demo ? 'Ceci est une démonstration. Sur le site final, votre demande arrive directement chez ' + esc(C.name) + ', qui vous confirme le créneau.' : 'Envoyez votre demande à ' + esc(C.name) + ', le message est déjà écrit. Vous recevrez la confirmation très vite.') + '</p>' +
    '<div class="recap">' + rows().map(([k, v]) => '<div><span>' + esc(k) + '</span><b>' + esc(v) + '</b></div>').join('') + '</div>' +
    '<div class="row c">' + L.join('') + '</div>' +
    '<p class="sent" hidden>Votre messagerie s\'est ouverte avec le message prêt. Il ne reste qu\'à appuyer sur Envoyer.</p>' +
    '<div class="row c sm">' + ics + '<button type="button" class="lnk" data-copy>Copier le message</button><button type="button" class="lnk" data-reset>Nouvelle demande</button></div></div>';
  }
  function render() {
   const anim = prev !== B.s || B.done;
   const dir = B.s < prev ? ' back' : '';
   prev = B.s;
   bars.forEach((b, i) => b.classList.toggle('on', B.done || i <= B.s));
   pane.innerHTML = B.done ? '<div class="pane' + (anim ? ' anim' : '') + '">' + done() + '</div>'
    : '<div class="pane' + (anim ? ' anim' + dir : '') + '"><div class="bkh"><div><span class="bkn">Étape ' + (B.s + 1) + ' sur ' + STEPS.length + '</span><h3 tabindex="-1">' + esc(TITLES[B.s]) + '</h3></div>' + (B.s > 0 ? '<button type="button" class="lnk" data-back>← Retour</button>' : '') + '</div>' + body() + '</div>';
   side();
   if (B.done) confetti();
  }
  function go(n, focus) {
   B.s = Math.max(0, Math.min(last, n)); render();
   const h = $('h3', pane); if (h && focus !== false) h.focus({preventScroll:true});
   if (focus === false) return;
   const r = root.getBoundingClientRect(); if (r.top < -40) root.scrollIntoView({behavior:reduce ? 'auto' : 'smooth', block:'start'});
  }
  function err(t) { const e = $('.err', pane); if (e) { e.textContent = t; e.hidden = false; } return false; }
  function valid() {
   const k = kind();
   if (k === 'order' && !Object.values(B.q).some(v => v > 0) && B.msg.trim().length < 3) return err('Choisissez au moins un article ou écrivez votre demande.');
   if (k === 'proj' && !B.items.length && B.proj.trim().length < 5) return err('Dites-nous en quelques mots ce dont vous avez besoin.');
   if (k === 'stay' && !B.arr) return err('Choisissez votre date d\'arrivée.');
   if (k === 'msg' && B.msg.trim().length < 3) return err('Écrivez votre message.');
   return true;
  }
  function confetti() {
   if (reduce) return;
   const c = d.createElement('div'); c.className = 'conf';
   for (let i = 0; i < 42; i++) {
    const s = d.createElement('i'), a = Math.random() * Math.PI * 2, v = 90 + Math.random() * 190;
    s.style.cssText = '--x:' + (Math.cos(a) * v).toFixed(0) + 'px;--y:' + (Math.sin(a) * v - 70).toFixed(0) + 'px;--r:' + (Math.random() * 720 - 360).toFixed(0) + 'deg;background:var(' + ['--acc', '--acc3', '--ink', '--soft2'][i % 4] + ');animation-delay:' + (Math.random() * .12).toFixed(2) + 's';
    c.appendChild(s);
   }
   $('.bkm', root).appendChild(c); setTimeout(() => c.remove(), 2000);
  }
  function ics() {
   const du = M === 'rdv' ? ((sv[B.svc] && sv[B.svc].dur) || 30) : M === 'table' ? 90 : 15;
   const s = new Date(B.day); s.setHours(0, B.time, 0, 0); const e = new Date(s.getTime() + du * 60000);
   const p = n => String(n).padStart(2, '0'), f = x => x.getFullYear() + p(x.getMonth() + 1) + p(x.getDate()) + 'T' + p(x.getHours()) + p(x.getMinutes()) + '00';
   const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//site//FR', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@site', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + f(s), 'DTEND:' + f(e),
    'SUMMARY:' + (M === 'table' ? 'Table chez ' : M === 'commande' ? 'Retrait chez ' : 'Rendez-vous chez ') + C.name + ' (à confirmer)', 'LOCATION:' + String(C.addr || '').replace(/([,;])/g, '\\$1'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
   const a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([t], {type:'text/calendar'})); a.download = 'rendez-vous.ics'; d.body.appendChild(a); a.click(); a.remove();
  }

  root.addEventListener('click', e => {
   const t = e.target.closest('button,a'); if (!t || !root.contains(t)) return;
   const ds = t.dataset;
   if (ds.back != null) return go(B.s - 1);
   if (ds.next != null) { if (valid()) go(B.s + 1); return; }
   if (ds.svc != null) { B.svc = +ds.svc; B.time = null; $$('[data-svc]', pane).forEach(x => x.setAttribute('aria-pressed', String(x === t))); side(); setTimeout(() => go(B.s + 1), 240); return; }
   if (ds.gs != null) { B.guests = +ds.gs; render(); return; }
   if (ds.inc) { const max = {guests:C.maxGuests, nights:30, ppl:12}[ds.inc]; B[ds.inc] = Math.max(1, Math.min(max, B[ds.inc] + +ds.v)); render(); return; }
   if (ds.q != null) { const i = +ds.q; B.q[i] = Math.max(0, Math.min(99, (B.q[i] || 0) + +ds.v)); render(); return; }
   if (ds.day != null) { B.day = days[+ds.day].dt; B.time = null; render(); return; }
   if (ds.t != null) { B.time = +ds.t; $$('[data-t]', pane).forEach(x => x.setAttribute('aria-pressed', String(x === t))); side(); setTimeout(() => go(B.s + 1), 240); return; }
   if (ds.items != null) { const i = +ds.items; B.items = B.items.includes(i) ? B.items.filter(x => x !== i) : B.items.concat(i); t.setAttribute('aria-pressed', String(B.items.includes(i))); side(); return; }
   if (ds.delay != null || ds.when != null || ds.subj != null) { const k = ds.delay != null ? 'delay' : ds.when != null ? 'when' : 'subj'; B[k] = ds[k]; $$('[data-' + k + ']', pane).forEach(x => x.setAttribute('aria-pressed', String(x === t))); side(); return; }
   if (ds.sent != null) { setTimeout(() => { const s = $('.sent', pane); if (s) s.hidden = false; }, 600); return; }
   if (ds.ics != null) return ics();
   if (ds.copy != null) { const m = compose(); (navigator.clipboard ? navigator.clipboard.writeText(m) : Promise.reject()).then(() => { t.textContent = 'Message copié'; }).catch(() => { t.textContent = 'Copie impossible'; }); return; }
   if (ds.reset != null) { Object.assign(B, {s:0, svc:-1, time:null, items:[], q:{}, proj:'', msg:'', subj:'', delay:'', when:'', done:false}); prev = -1; go(0); }
  });
  root.addEventListener('input', e => {
   const id = (e.target.id || '').replace('bk-', '');
   if (['first', 'tel', 'mail', 'note'].includes(id)) B.f[id] = e.target.value;
   else if (['proj', 'addr', 'msg', 'arr'].includes(id)) B[id] = e.target.value;
   const er = $('.err', pane); if (er) er.hidden = true;
   if (id === 'arr' || id === 'first' || id === 'tel') side();
  });
  root.addEventListener('submit', e => {
   e.preventDefault();
   const f = B.f, digits = f.tel.replace(/\D/g, '');
   if (f.first.trim().length < 2) return err('Indiquez votre prénom.');
   if (digits.length < 10) return err('Indiquez un numéro de téléphone valide.');
   if (f.mail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.mail)) return err('Cette adresse e-mail semble incomplète.');
   B.done = true; render(); const h = $('h3', pane); if (h) h.focus({preventScroll:true});
  });
  go(0, false);
  return {pick(i) {
   if (M === 'rdv' && sv[i]) { B.svc = i; B.time = null; B.done = false; go(1, false); }
   else if (M === 'commande' && sv[i]) { B.q[i] = (B.q[i] || 0) + 1; B.done = false; go(0, false); }
   else if (M === 'devis' && sv[i]) { if (!B.items.includes(i)) B.items.push(i); B.done = false; go(0, false); }
  }};
 }
}
G.MoteurRT = RT;
})(typeof window !== 'undefined' ? window : globalThis);
/* ---------- assemblage du site ---------- */
(function (G) {
'use strict';
const O = G.MoteurOutils, ST = G.MoteurStyles, Ct = G.MoteurContenu, A = G.MoteurArt, RT = G.MoteurRT;
const esc = O.esc, enc = O.enc;

const telIntl = raw => { const d = String(raw || '').replace(/[^\d+]/g, ''); return /^0\d{9}$/.test(d) ? '+33' + d.slice(1) : d; };
function mobileIntl(raw) {
 const d = String(raw || '').replace(/[^\d+]/g, '');
 const n = d.startsWith('+33') ? '0' + d.slice(3) : d.startsWith('0033') ? '0' + d.slice(4) : d;
 return /^0[67]\d{8}$/.test(n) ? '33' + n.slice(1) : '';
}
const MODES = {rdv:'Rendez-vous', table:'Réservation de table', commande:'Commande à emporter', devis:'Demande de devis', sejour:'Réservation de séjour', message:'Message', none:'Aucune'};
const SHORT = {rdv:'Réserver', table:'Réserver', commande:'Commander', devis:'Devis', sejour:'Réserver', message:'Contact', none:'Appeler'};

function resolve(d) {
 const p = Ct.profile(d);
 const seed = O.hash((d.name || '') + '|' + d.trade) + (+d.seed || 0) * 7919;
 const styleId = d.style && ST[d.style] ? d.style : O.pick(p.styles, O.rng(seed + 1));
 const st = ST[styleId];
 const pal = p.accents && p.accents.length ? p.accents : st.accents;
 let acc = O.okHex(d.color) ? d.color : O.pick(pal, O.rng(seed + 2));
 if (st.dark && O.lum(acc) < .08) acc = O.mix(acc, '#ffffff', .3);
 const mode = d.mode && d.mode !== 'auto' && MODES[d.mode] ? d.mode : p.mode;
 const H = O.parseHours(d.hours);
 const sched = H.known ? H.s : O.parseHours(O.DEFH[p.hdef || mode] || O.DEFH.none).s;
 const heroes = st.heroes.filter(h => h !== 'giant' || (d.name || '').length <= 18);
 const hero = O.pick(heroes.length ? heroes : ['split'], O.rng(seed + 3));
 const mob = mobileIntl(d.smsTo || d.phone);
 const email = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((d.email || '').trim()) ? d.email.trim() : '';
 const bookUrl = /^https?:\/\/\S+$/i.test((d.bookUrl || '').trim()) ? d.bookUrl.trim() : '';
 return {p, st, styleId, acc, pal, mode, known:H.known, sched, svcs:O.parseServices(d.serv), hero, sms:mob ? '+' + mob : '', wa:d.wa === false ? '' : mob, email, bookUrl,
  demo:mode !== 'none' && !mob && !email && !bookUrl, seed, motif:p.motif || 'blob'};
}

/* Résumé des horaires en une phrase */
function hoursSentence(s) {
 const DL = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
 const key = i => JSON.stringify(s[i]);
 const groups = [];
 for (let i = 0; i < 7; i++) { const g = groups[groups.length - 1]; if (g && g.k === key(i)) g.b = i; else groups.push({k:key(i), a:i, b:i}); }
 const days = g => g.a === g.b ? 'le ' + DL[g.a] : g.b - g.a === 1 ? 'le ' + DL[g.a] + ' et le ' + DL[g.b] : 'du ' + DL[g.a] + ' au ' + DL[g.b];
 const open = groups.filter(g => s[g.a].length), closed = groups.filter(g => !s[g.a].length);
 if (open.length === 1 && open[0].a === 0 && open[0].b === 6 && s[0][0][1] - s[0][0][0] >= 1440) return 'Ouvert 7 jours sur 7, 24h/24.';
 const parts = open.map(g => { const t = s[g.a].map(([a, b]) => 'de ' + O.fT(a) + ' à ' + O.fT(b)).join(' et '); const dd = days(g); return dd.charAt(0).toUpperCase() + dd.slice(1) + ', ' + t + '.'; });
 if (closed.length) { const c = closed.flatMap(g => { const r = []; for (let i = g.a; i <= g.b; i++) r.push(DL[i]); return r; }); parts.push('Fermé le ' + (c.length > 1 ? c.slice(0, -1).join(', ') + ' et le ' + c[c.length - 1] : c[0]) + '.'); }
 return parts.join(' ');
}

function split(name, styleId) {
 const words = String(name).trim().split(/\s+/);
 let i = 0;
 return words.map((w, k) => {
  const inner = [...w].map(ch => `<span class="ch" style="--i:${i++}">${esc(ch)}</span>`).join('');
  const em = words.length > 1 && k === words.length - 1 && (styleId === 'editorial' || styleId === 'nuit');
  return `<span class="wd">${em ? '<em>' + inner + '</em>' : inner}</span>`;
 }).join(' ');
}

function prH(s) {
 const m = String(s).match(/^\s*(?:à|a)\s+partir\s+de\s+|^\s*dès\s+/i);
 return m ? '<small>dès</small>' + esc(String(s).slice(m[0].length)) : esc(s);
}
const ICO = {
 tel:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
 cal:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/></svg>',
 pin:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
 wheel:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="15" r="5"/><path d="M10 4v6h5l3 6M10 4"/><circle cx="10" cy="3" r="1"/></svg>',
 sun:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg>',
 bag:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6zM9 8a3 3 0 0 1 6 0"/></svg>',
 bike:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="17" r="3.5"/><circle cx="18" cy="17" r="3.5"/><path d="M6 17l4-8h5l3 8M10 9l-1-3H7"/></svg>',
 card:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 10h18M7 15h4"/></svg>',
 leaf:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19C5 9 11 5 20 4c0 9-4 15-14 15zM5 19l7-7"/></svg>',
 moon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/></svg>',
 clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
 arrow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
};

/* Atouts réels, tirés des données OpenStreetMap et des horaires */
function perks(d, X) {
 const x = d.x || {}, out = [];
 if (/^(yes|designated)$/.test(x.wheel || '')) out.push(['wheel', 'Accessible en fauteuil']);
 if (x.outdoor === 'yes') out.push(['sun', 'Terrasse']);
 if (x.takeaway === 'yes') out.push(['bag', 'À emporter']);
 if (x.takeaway === 'only') out.push(['bag', 'Uniquement à emporter']);
 if (x.delivery === 'yes') out.push(['bike', 'Livraison']);
 if (x.cards === 'yes') out.push(['card', 'Carte bancaire acceptée']);
 if (/^(yes|only)$/.test(x.veg || '')) out.push(['leaf', 'Options végétariennes']);
 if (X.known) {
  if (X.sched[6].length) out.push(['clock', 'Ouvert le dimanche']);
  if (X.sched.some(ivs => ivs.some(([, b]) => b >= 22 * 60 && b < 1440 * 2))) out.push(['moon', 'Ouvert tard le soir']);
  if (X.sched.some(ivs => ivs.some(([a, b]) => a <= 11 * 60 + 30 && b >= 14 * 60 + 30 && b - a >= 7 * 60))) out.push(['clock', 'Sans interruption le midi']);
 }
 return out;
}

function css(V, X, o) {
 const st = X.st, sid = X.styleId;
 const extra = {
  lumiere:`.eyebrow{letter-spacing:.01em;text-transform:none;font-size:16px}.eyebrow::before{display:none}.h1{font-weight:800}
.tile,.sv,.bkm{border-color:transparent;box-shadow:0 1px 2px rgba(0,0,0,.04),0 18px 50px -28px rgba(0,0,0,.25)}.art{border-radius:40px}
.h-split::before,.h-center::before{content:"";position:absolute;right:-10vw;top:-10vh;width:70vw;aspect-ratio:1;border-radius:50%;background:radial-gradient(closest-side,var(--soft2),transparent);z-index:-1;opacity:.7}`,
  editorial:`body{counter-reset:sec}.h1{line-height:.88;letter-spacing:-.035em}.h1 em,h2 em{font-style:italic;color:var(--acc2)}h2{font-size:clamp(44px,6.4vw,92px);line-height:.95}
section[data-n] .eyebrow::before{counter-increment:sec;content:"N° " counter(sec,decimal-leading-zero);width:auto;height:auto;background:none;margin-right:6px;color:var(--mut)}
.btn{text-transform:uppercase;letter-spacing:.12em;font-size:12.5px;font-weight:600;min-height:52px;padding:0 30px}.nav .btn{font-size:12px}
.tile,.sv{background:transparent;border-color:var(--line2)}.mq span{font-style:italic;font-weight:400}.art{border-radius:3px}.mi b{font-size:25px;font-weight:400}
.big{font-size:clamp(28px,3.4vw,46px)!important;line-height:1.18!important}`,
  nuit:`.h1{text-transform:uppercase;line-height:.84}.h1 em{font-style:normal;color:var(--acc)}h2{line-height:.92}
.mq{background:var(--acc);color:var(--on);border:0;transform:rotate(-2deg) scale(1.03);margin:24px 0}.mq span::after{color:inherit}
.btn:hover{box-shadow:0 0 48px -6px var(--acc)}.tile,.sv,.bkm{background:var(--card)}.art{background:radial-gradient(120% 100% at 20% 0%,#1d1d23,#0f0f12)}
.eyebrow{color:var(--acc)}.sv:hover{border-color:var(--acc)}.big{font-family:var(--fb)!important;font-weight:600!important;letter-spacing:-.025em!important}`,
  atelier:`.h1{text-transform:uppercase;font-stretch:68%;font-weight:900;line-height:.84;letter-spacing:-.01em}h2{font-stretch:70%;font-weight:900;line-height:.9}
.hero{background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:44px 44px;background-position:-1px -1px}
.mq{background:var(--ink);color:var(--bg);border:0}.mq span{text-transform:uppercase;font-stretch:72%;font-weight:900}.mq span::after{content:"■";color:var(--acc)}
.btn{text-transform:uppercase;letter-spacing:.05em;font-weight:800;font-size:15px}.eyebrow{font-weight:800}.tile.acc .v{font-stretch:70%}.art{border-radius:4px}`,
  douceur:`.h1{font-weight:600;line-height:.95}.btn{box-shadow:0 12px 30px -14px var(--acc)}.btn:hover{transform:translate(var(--bx),var(--by)) translateY(-2px) rotate(-1.2deg)}
.alt{border-radius:clamp(28px,5vw,56px);margin-inline:clamp(0px,1.4vw,18px)}.tile,.sv,.bkm{border:0;box-shadow:0 2px 0 rgba(0,0,0,.03),0 22px 50px -32px rgba(90,40,10,.35)}
.mq{background:var(--soft);border:0}.mq span::after{content:"✿";color:var(--acc2)}.art{border-radius:44px}.eyebrow::before{width:8px;height:8px;border-radius:50%;background:var(--acc)}`,
  terroir:`.h1{line-height:.92}.tile,.sv{border:1.5px dashed var(--line2);background:transparent}.mq{background:var(--ink);color:var(--bg);border:0}.mq span::after{content:"✶";color:var(--acc3)}
.eyebrow::before{content:"✶";width:auto;height:auto;background:none;font-size:15px}.btn{letter-spacing:.02em}.art{border-radius:12px}.bkm{border-style:dashed}`
 }[sid] || '';
 const grain = st.grain ? `body::after{content:"";position:fixed;inset:-50%;z-index:90;pointer-events:none;opacity:${st.dark ? .07 : .09};background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}` : '';
 return `:root{${V}}
*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%;scroll-padding-top:90px}
main{overflow-x:clip}body{margin:0;background:var(--bg);color:var(--ink);font:400 17px/1.62 var(--fb);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;overflow-x:clip}
img,svg{display:block;max-width:100%}a{color:inherit}button{font:inherit;color:inherit}
::selection{background:var(--acc);color:var(--on)}
:focus-visible{outline:2px solid var(--acc2);outline-offset:3px}
.w{width:min(var(--max),100% - 2*var(--gut));margin-inline:auto}
h1,h2,h3,h4{font-family:var(--fh);font-weight:var(--hw);letter-spacing:var(--hl);font-stretch:var(--hs);line-height:1.04;margin:0;text-wrap:balance}
h2{font-size:clamp(38px,5.6vw,76px);margin-bottom:clamp(28px,4vw,56px);text-transform:var(--h2t)}
h3{font-size:22px;line-height:1.2}
p{margin:0 0 1em}
.eyebrow{display:inline-flex;align-items:center;gap:12px;font:600 13px/1 var(--fb);letter-spacing:.16em;text-transform:uppercase;color:var(--acc2);margin:0 0 22px}
.eyebrow::before{content:"";width:26px;height:1.5px;background:currentColor}
.lead{font-size:clamp(18px,1.7vw,22px);line-height:1.5;color:var(--mut);max-width:32em}
.mut{color:var(--mut)}.sm{font-size:14px}
section{padding:clamp(80px,11vw,160px) 0;position:relative}
.alt{background:var(--alt)}
.row{display:flex;flex-wrap:wrap;gap:12px;align-items:center}.row.c{justify-content:center}
.btn{--bx:0px;--by:0px;position:relative;display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:54px;padding:0 28px;border-radius:var(--rb);border:0;background:var(--acc);color:var(--on);font:600 16px/1 var(--fb);text-decoration:none;cursor:pointer;transform:translate(var(--bx),var(--by));transition:transform .45s cubic-bezier(.2,.8,.2,1),box-shadow .4s,background .25s,color .25s;isolation:isolate;overflow:hidden;white-space:nowrap}
.btn::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.38),transparent 65%);transform:translateX(-130%);transition:transform .9s cubic-bezier(.2,.8,.2,1);z-index:-1}
.btn:hover::after{transform:translateX(130%)}.btn:hover{box-shadow:0 16px 36px -14px var(--acc)}
.btn.o{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--line2)}.btn.o:hover{box-shadow:inset 0 0 0 1.5px var(--ink)}
.btn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}
.btn .ar{display:inline-block;transition:transform .35s}.btn:hover .ar{transform:translateX(5px)}
.lnk{background:none;border:0;padding:6px 2px;color:var(--mut);cursor:pointer;font-size:15px;text-decoration:underline;text-underline-offset:4px;text-decoration-color:var(--line2)}.lnk:hover{color:var(--ink)}
.prog{position:fixed;top:0;left:0;right:0;height:2px;background:var(--acc);transform-origin:0 50%;transform:scaleX(0);z-index:70}
.hd{position:fixed;top:0;left:0;right:0;z-index:60;transition:transform .5s cubic-bezier(.2,.8,.2,1),background .35s,box-shadow .35s,color .35s}
.hd .w{display:flex;align-items:center;gap:20px;height:var(--hh)}
.hd.sc{background:color-mix(in srgb,var(--bg) 84%,transparent);-webkit-backdrop-filter:saturate(1.6) blur(18px);backdrop-filter:saturate(1.6) blur(18px);box-shadow:0 1px 0 var(--line)}
.hd.hide{transform:translateY(-100%)}
.hd.lite:not(.sc){color:#fff}.hd.lite:not(.sc) .nav a:not(.btn){color:rgba(255,255,255,.8)}
@media(max-width:600px){.mk2{display:none}}.mk{height:var(--mk);white-space:nowrap;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#111;color:#fff;font:500 13px/1.3 var(--fb);padding:0 16px;text-align:center}.mk b{font-weight:600}
.logo{display:flex;align-items:center;gap:12px;text-decoration:none;font:var(--hw) 21px/1 var(--fh);letter-spacing:var(--hl);font-stretch:var(--hs);min-width:0}
.logo span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}@media(max-width:600px){.logo{font-size:clamp(15px,4.6vw,21px)}}
.logo svg{width:40px;height:40px;flex:none}
.lg-b{fill:var(--acc)}.lg-o{fill:none;stroke:currentColor;stroke-width:2}.lg-r{fill:none;stroke:var(--on);stroke-width:1.2;stroke-dasharray:2 3}
.lg-t{font-family:var(--fh);font-weight:var(--hw);fill:var(--on);font-stretch:var(--hs)}.lg-o~.lg-t{fill:currentColor}
.nav{margin-left:auto;display:flex;align-items:center;gap:30px;font-size:15px}
.nav a:not(.btn){text-decoration:none;color:var(--mut);transition:color .2s;position:relative}.nav a:not(.btn):hover{color:var(--ink)}
.nav a:not(.btn)::after{content:"";position:absolute;left:0;right:0;bottom:-6px;height:1.5px;background:currentColor;transform:scaleX(0);transform-origin:right;transition:transform .35s}
.nav a:not(.btn):hover::after{transform:scaleX(1);transform-origin:left}
.nav .btn{min-height:44px;padding:0 20px;font-size:15px}
.intro{position:fixed;inset:0;z-index:100;background:var(--acc);color:var(--on);display:grid;place-items:center;animation:iup 1s cubic-bezier(.76,0,.24,1) .85s forwards;pointer-events:none}
.intro span{font:var(--hw) clamp(30px,5vw,64px)/1 var(--fh);letter-spacing:var(--hl);font-stretch:var(--hs);opacity:0;transform:translateY(20px);animation:fin .6s cubic-bezier(.2,.8,.2,1) .1s forwards}
@keyframes iup{to{transform:translateY(-100%)}}
.hero{position:relative;min-height:100svh;display:flex;align-items:center;padding:calc(var(--hh) + var(--mk) + 40px) 0 80px;overflow:hidden;isolation:isolate}
.h1{font-size:clamp(54px,8.6vw,136px);line-height:.92;margin:0 0 26px}
.wd{display:inline-block;white-space:nowrap;overflow:hidden;vertical-align:top;padding:.16em .04em .12em;margin:-.16em -.04em -.12em}
.ch{display:inline-block;transform:translateY(108%);animation:rise 1.15s cubic-bezier(.19,1,.22,1) forwards;animation-delay:calc(var(--d0) + var(--i) * 28ms)}
@keyframes rise{to{transform:none}}
.fi{opacity:0;transform:translateY(20px);animation:fin 1.1s cubic-bezier(.19,1,.22,1) forwards;animation-delay:calc(var(--d0) + var(--d,.4s))}
@keyframes fin{to{opacity:1;transform:none}}
.live{display:inline-flex;align-items:center;gap:10px;padding:8px 16px 8px 12px;border-radius:999px;background:color-mix(in srgb,var(--card) 80%,transparent);box-shadow:inset 0 0 0 1px var(--line);font-size:14px;font-weight:600;margin-bottom:26px;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.live:has([data-st]:empty){display:none}
.dot{width:9px;height:9px;border-radius:50%;background:#30b158;box-shadow:0 0 0 0 rgba(48,177,88,.5);animation:pulse 2s infinite;flex:none}
.live.off .dot,.lv.off .dot{background:#e5484d;animation:none}
@keyframes pulse{70%{box-shadow:0 0 0 10px rgba(48,177,88,0)}100%{box-shadow:0 0 0 0 rgba(48,177,88,0)}}
.meta{display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:34px;font-size:15px;color:var(--mut)}.meta span{display:inline-flex;align-items:center;gap:8px}
.meta svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.7}
.glow{position:absolute;left:0;top:0;width:520px;height:520px;margin:-260px 0 0 -260px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--acc) 22%,transparent),transparent);pointer-events:none;z-index:-1;opacity:.9}
.art{position:relative;overflow:hidden;background:radial-gradient(120% 100% at 15% 0%,var(--soft2),var(--soft) 62%);border-radius:var(--r);transition:transform .7s cubic-bezier(.2,.8,.2,1);will-change:transform}
.art>svg,.art>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mo .k1{stroke:var(--acc);stroke-width:2}.mo .k2{stroke:var(--line2);stroke-width:1.2}.mo .f1{fill:var(--acc)}.mo .f2{fill:var(--soft2)}.mo .f3{fill:var(--acc3)}.mo .f4{fill:var(--bg)}.mo .f5{fill:var(--ink);opacity:.22}
.mo .pl{stroke:var(--line2);stroke-width:.8}.mo .grid{opacity:.45;stroke-width:.6}.mo .tx{fill:var(--mut);font:600 13px var(--fb);letter-spacing:.12em}.mo .dash{stroke-dasharray:2 10;stroke-width:2;fill:none}
.mo .sa{stop-color:var(--acc);stop-opacity:.6}.mo .sb{stop-color:var(--acc3);stop-opacity:.5}.mo .sz{stop-color:var(--bg);stop-opacity:0}
.mo path,.mo circle,.mo ellipse,.mo rect{vector-effect:non-scaling-stroke}
.dr{stroke-dasharray:1;stroke-dashoffset:1;animation:draw 2.6s cubic-bezier(.65,0,.35,1) forwards;animation-delay:calc(var(--d0) + var(--d,0s))}
@keyframes draw{to{stroke-dashoffset:0}}
.fo{opacity:0;animation:fo .9s ease forwards;animation-delay:calc(var(--d0) + var(--d,0s))}@keyframes fo{to{opacity:1}}
.grow{transform-box:view-box;transform-origin:300px 300px;transform:scale(.3);opacity:0;animation:grow 1.6s cubic-bezier(.19,1,.22,1) forwards;animation-delay:calc(var(--d0) + var(--d,0s))}
@keyframes grow{to{transform:none;opacity:1}}
.spin{transform-box:view-box;transform-origin:300px 300px;animation:spin var(--t,60s) linear infinite;animation-direction:var(--dir,normal)}@keyframes spin{to{transform:rotate(360deg)}}
.sway{transform-box:view-box;transform-origin:300px 640px;animation:sway 10s ease-in-out infinite alternate}@keyframes sway{from{transform:rotate(-2.2deg)}to{transform:rotate(2.2deg)}}
.float{animation:float var(--t,14s) ease-in-out infinite;animation-direction:var(--dir,alternate)}@keyframes float{to{transform:translate(46px,-34px)}}
.slide{animation:slide var(--t,9s) ease-in-out infinite;animation-direction:var(--dir,alternate)}@keyframes slide{to{transform:translateX(-140px)}}
.stamp{position:absolute;width:136px;height:136px;animation:spin 26s linear infinite;z-index:2}
.st-b{fill:var(--acc)}.st-t{fill:var(--on);font:600 15.5px var(--fb);letter-spacing:2px}.st-s{fill:var(--on)}
.h-split .hg{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);gap:clamp(36px,6vw,104px);align-items:center}
.h-split .ha{position:relative}.h-split .art{aspect-ratio:4/5}
.h-split .stamp{right:-34px;top:-34px}
.fc{position:absolute;left:-34px;bottom:44px;z-index:2;display:flex;align-items:center;gap:14px;padding:16px 20px;border-radius:18px;background:var(--card);color:var(--ink);box-shadow:0 24px 60px -24px rgba(0,0,0,.4);font-size:15px;animation:bob 7s ease-in-out infinite;margin:0}
.fc b{display:block;font:var(--hw) 20px/1.1 var(--fh);font-stretch:var(--hs)}.fc span{color:var(--mut);font-size:14px}
@keyframes bob{50%{transform:translateY(-10px)}}
.h-giant{align-items:flex-end;padding-bottom:clamp(48px,7vw,96px)}
.h-giant .h1{font-size:clamp(64px,15.5vw,260px);line-height:.84;white-space:nowrap;margin:0 0 clamp(24px,3vw,44px)}
.h-giant .gtop{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;margin-bottom:12px}.h-giant .gtop .live,.h-giant .gtop .eyebrow{margin:0}
.h-giant .gbot{display:flex;justify-content:space-between;align-items:flex-end;gap:28px;flex-wrap:wrap}.h-giant .lead{margin:0}
.h-giant .gart{position:absolute;right:-6vw;top:calc(var(--hh) + var(--mk));width:min(58vw,820px);aspect-ratio:1;z-index:-1;border-radius:50%;opacity:.95}
.kin{position:absolute;inset:0;z-index:-2;display:flex;flex-direction:column;justify-content:center;gap:1vw;opacity:.12;pointer-events:none;overflow:hidden}
.kin div{white-space:nowrap;font:800 17vw/1 var(--fh);text-transform:uppercase;color:transparent;-webkit-text-stroke:1.5px var(--ink);animation:kx 60s linear infinite;width:max-content}
.kin div:nth-child(2){animation-direction:reverse;-webkit-text-stroke-color:var(--acc)}@keyframes kx{to{transform:translateX(-50%)}}
.h-full{color:#fff;align-items:flex-end;padding-bottom:clamp(56px,8vw,120px)}
.h-full .fbg{position:absolute;inset:-10% 0 0;z-index:-2;background:linear-gradient(160deg,var(--deep1),var(--deep2))}
.h-full .fbg>svg,.h-full .fbg>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.h-full .fbg .mo-blob{filter:blur(46px) saturate(1.15);transform:scale(1.15)}.h-full .fbg .mo-orbit .f1,.h-full .fbg .mo-orbit .f3,.h-full .fbg .mo-orbit .f2{opacity:.4}.h-full .fbg .mo-blob .f5{display:none}
.h-full::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,0) 35%,rgba(0,0,0,.72))}
.h-full .lead{color:rgba(255,255,255,.84)}.h-full .eyebrow{color:#fff}.h-full .btn.o{color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.55)}.h-full .btn.o:hover{box-shadow:inset 0 0 0 1.5px #fff}
.h-full .live{background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 1px rgba(255,255,255,.25);color:#fff}.h-full .meta{color:rgba(255,255,255,.75)}
.h-full .h1{max-width:13ch}
.scroll{position:absolute;right:var(--gut);bottom:clamp(56px,8vw,120px);width:54px;height:54px;border-radius:50%;display:grid;place-items:center;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.5);text-decoration:none;animation:bob 3s ease-in-out infinite}
.h-center{text-align:center;min-height:auto;padding-bottom:0;flex-direction:column}
.h-center .w{display:flex;flex-direction:column;align-items:center}.h-center .lead{margin-inline:auto}.h-center .meta{justify-content:center}
.h-center .cwrap{position:relative;width:min(620px,88vw);margin:clamp(48px,6vw,80px) auto 0}
.h-center .art{aspect-ratio:1/1.02;border-radius:999px 999px var(--r) var(--r)}
.h-center .stamp{left:-40px;top:22%}
.mq{overflow:hidden;border-block:1px solid var(--line);padding:24px 0;position:relative;z-index:1;background:var(--bg)}
.mq .tr{display:flex;width:max-content;animation:kx 42s linear infinite}
.mq span{display:flex;align-items:center;gap:56px;padding-right:56px;white-space:nowrap;font:var(--hw) clamp(26px,3.6vw,48px)/1 var(--fh);letter-spacing:var(--hl)}
.mq span::after{content:"✦";color:var(--acc2);font-size:.55em}
.mq:hover .tr{animation-play-state:paused}
.js .rv{opacity:0;transform:translateY(36px);transition:opacity 1s cubic-bezier(.19,1,.22,1),transform 1.1s cubic-bezier(.19,1,.22,1);transition-delay:var(--dl,0s)}
.js .rv.in{opacity:1;transform:none}
.spot{position:relative;isolation:isolate}
.spot::before{content:"";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(420px circle at var(--mx,50%) var(--my,50%),color-mix(in srgb,var(--acc) 13%,transparent),transparent 65%);opacity:0;transition:opacity .4s;z-index:-1;pointer-events:none}
.spot:hover::before{opacity:1}
.shd{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap;margin-bottom:clamp(28px,4vw,56px)}.shd h2{margin:0}.shd .lead{margin:0}
.bento{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px}
.tile{grid-column:span 2;min-height:220px;padding:28px;border-radius:var(--r);background:var(--card);border:1px solid var(--line);display:flex;flex-direction:column;justify-content:space-between;gap:18px;text-decoration:none;overflow:hidden;transition:transform .5s cubic-bezier(.2,.8,.2,1),border-color .3s}
a.tile:hover{transform:translateY(-4px);border-color:var(--acc2)}
.tile.s3{grid-column:span 3}.tile.s4{grid-column:span 4}.tile.s6{grid-column:span 6}
.tile .k{font-size:14px;font-weight:600;color:var(--mut);letter-spacing:.02em}
.tile .v{font:var(--hw) clamp(34px,4vw,56px)/1 var(--fh);letter-spacing:var(--hl);font-stretch:var(--hs);margin:0}
.tile .v.s{font-size:clamp(22px,2.2vw,30px);line-height:1.2}
.tile .v{color:inherit!important;opacity:1!important}
.tile p{margin:0;color:var(--mut)}
.tile .go{display:inline-flex;align-items:center;gap:8px;font-weight:600;color:var(--acc2)}.tile .go svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;transition:transform .3s}a.tile:hover .go svg{transform:translateX(4px)}
.tile.acc{background:var(--acc);color:var(--on);border-color:transparent}.tile.acc .k,.tile.acc p{color:inherit;opacity:.8}
.tile.ink{background:var(--ink);color:var(--bg);border-color:transparent}.tile.ink .k,.tile.ink p{color:inherit;opacity:.7}
.tile.live2 .v{display:flex;align-items:center;gap:14px}.tile.live2 .dot{width:14px;height:14px}
.pills{display:flex;flex-wrap:wrap;gap:10px}.pills span{display:inline-flex;align-items:center;gap:9px;padding:10px 15px;border-radius:21px;line-height:1.3;box-shadow:inset 0 0 0 1px var(--line2);font-size:15px;font-weight:500}
.pills svg{width:18px;height:18px;fill:none;stroke:var(--acc2);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.svc{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:16px}
.sv{display:flex;flex-direction:column;gap:16px;min-height:200px;padding:28px;border-radius:var(--r);background:var(--card);border:1px solid var(--line);text-align:left;cursor:pointer;transition:transform .5s cubic-bezier(.2,.8,.2,1),border-color .3s,box-shadow .5s}
.sv:hover{transform:translateY(-5px);border-color:var(--acc2);box-shadow:0 30px 60px -36px rgba(0,0,0,.4)}
.sv h3{font-size:clamp(21px,1.8vw,25px)}.sv .ds{color:var(--mut);font-size:15px;margin:-6px 0 0}
.sv .ft2{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:12px}
.chip{display:inline-flex;white-space:nowrap;font-size:13px;font-weight:600;padding:6px 12px;border-radius:999px;background:var(--soft);color:var(--acc2)}
.sv .pr{font:var(--hw) 26px/1 var(--fh);font-stretch:var(--hs);white-space:nowrap;text-align:right}.sv .pr small,.op .pr small{font:500 13px var(--fb);color:var(--mut);margin-right:5px;letter-spacing:0}
.sv .bk-go{display:inline-flex;align-items:center;gap:8px;padding:0;border:0;background:none;cursor:pointer;font-weight:600;font-size:15px;color:var(--acc2)}.sv .bk-go::after{content:"";position:absolute;inset:0;border-radius:inherit}.sv:not(.bkc){cursor:default}.sv .bk-go svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;transition:transform .3s}.sv:hover .bk-go svg{transform:translateX(4px)}
.svh{grid-column:1/-1;margin:18px 0 0;font:600 13px var(--fb);letter-spacing:.14em;text-transform:uppercase;color:var(--mut)}
.tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:clamp(24px,3vw,40px)}
.tabs button{padding:11px 20px;border-radius:999px;border:1px solid var(--line2);background:transparent;color:var(--mut);cursor:pointer;font-weight:500;transition:all .3s}
.tabs button:hover{color:var(--ink);border-color:var(--ink)}.tabs button[aria-selected=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.tp{display:none}.tp.on{display:block;animation:fin .7s cubic-bezier(.19,1,.22,1) both}
.mn{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:clamp(32px,6vw,96px)}
.mi{display:grid;grid-template-columns:1fr auto;align-items:baseline;gap:4px 18px;padding:22px 0;border-bottom:1px solid var(--line)}
.mi b{font:var(--hw) 22px/1.25 var(--fh);letter-spacing:var(--hl);font-stretch:var(--hs)}
.mi .pr{font-weight:600;color:var(--acc2);white-space:nowrap}
.mi .ds{grid-column:1/-1;color:var(--mut);font-size:15px;margin:0}
.mi .add{grid-column:1/-1;justify-self:start;background:none;border:0;padding:4px 0;color:var(--acc2);font-weight:600;font-size:14px;cursor:pointer}
.nl{border-top:1px solid var(--line)}
.ni{display:grid;grid-template-columns:72px 1fr auto;align-items:center;gap:24px;width:100%;padding:30px 12px;border:0;border-bottom:1px solid var(--line);background:none;text-align:left;cursor:pointer;position:relative;isolation:isolate;overflow:hidden;transition:color .4s,padding .5s cubic-bezier(.2,.8,.2,1)}
.ni::before{content:"";position:absolute;inset:0;background:var(--acc);transform:scaleY(0);transform-origin:bottom;transition:transform .55s cubic-bezier(.2,.8,.2,1);z-index:-1}
.ni:hover{color:var(--on);padding-left:28px}.ni:hover::before{transform:scaleY(1)}
.ni .no{font:var(--hw) 17px var(--fh);color:var(--acc2);font-stretch:var(--hs)}.ni:hover .no{color:inherit}
.ni b{font:var(--hw) clamp(24px,3.2vw,44px)/1.05 var(--fh);letter-spacing:var(--hl);text-transform:var(--h2t);font-stretch:var(--hs)}
.ni svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:1.8;transition:transform .4s}.ni:hover svg{transform:rotate(-45deg)}
.ab{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.9fr);gap:clamp(40px,7vw,120px);align-items:center}.ab.solo{grid-template-columns:minmax(0,1fr)}.ab.solo .big{max-width:25em}.inf.solo{grid-template-columns:minmax(0,1fr)}.inf.solo .hrs{max-width:560px}
.big{font:var(--hw) clamp(26px,2.8vw,38px)/1.28 var(--fh);letter-spacing:var(--hl);font-stretch:var(--hs);margin:0 0 30px}
.sig{display:flex;align-items:center;gap:16px;margin:0 0 30px;font:var(--hw) 26px/1 var(--fh);font-style:italic}.sig::before{content:"";width:40px;height:1.5px;background:var(--acc)}
.ab .art{aspect-ratio:1}
.steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;counter-reset:st}
.step{padding:32px;border-radius:var(--r);background:var(--card);border:1px solid var(--line);counter-increment:st}
.step::before{content:counter(st,decimal-leading-zero);display:block;font:var(--hw) 64px/1 var(--fh);color:var(--acc);margin-bottom:28px;font-stretch:var(--hs)}
.step p{color:var(--mut);margin:10px 0 0}
.gal{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 var(--gut) 10px;scrollbar-width:none;cursor:grab}.gal.drag{cursor:grabbing;scroll-snap-type:none}
.gal img{flex:0 0 auto;height:clamp(280px,42vw,540px);width:auto;max-width:none;border-radius:var(--r);scroll-snap-align:center;user-select:none;-webkit-user-drag:none}
.qt{font:var(--hw) clamp(30px,4.4vw,60px)/1.12 var(--fh);letter-spacing:var(--hl);margin:0;max-width:20em;text-wrap:balance}
.qt::before{content:"“";display:block;font-size:2.2em;line-height:.6;color:var(--acc)}
.qa{margin-top:28px;color:var(--mut);display:flex;gap:10px;align-items:center}.qa svg{width:18px;height:18px;fill:var(--acc);stroke:none}
.bkhd{max-width:760px;margin-bottom:clamp(28px,4vw,52px)}
.bk{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,.85fr);gap:20px;align-items:start}
.bkm{position:relative;min-height:480px;padding:clamp(22px,3vw,44px);border-radius:calc(var(--r) + 6px);background:var(--card);border:1px solid var(--line);overflow:hidden}
.bks{display:flex;gap:10px;margin-bottom:30px}.bks i{flex:1;font-style:normal}
.bks i::before{content:"";display:block;height:4px;border-radius:2px;background:var(--line);background-image:linear-gradient(var(--acc),var(--acc));background-size:0 100%;background-repeat:no-repeat;transition:background-size .6s cubic-bezier(.2,.8,.2,1)}
.bks i.on::before{background-size:100% 100%}.bks span{display:block;margin-top:9px;font-size:12px;font-weight:600;color:var(--mut);letter-spacing:.04em}.bks i.on span{color:var(--ink)}
.bkh{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:24px}.bkh h3{font-size:clamp(26px,2.8vw,36px);outline:none}
.bkn{display:block;font-size:13px;color:var(--mut);margin-bottom:6px}
.pane.anim{animation:pin .6s cubic-bezier(.19,1,.22,1)}.pane.anim.back{animation-name:pback}
@keyframes pin{from{opacity:0;transform:translateX(30px)}}@keyframes pback{from{opacity:0;transform:translateX(-30px)}}
.bkl{font-size:13px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);margin:22px 0 12px}.bkl:first-child{margin-top:0}
.bkd{font:var(--hw) 20px var(--fh);margin:4px 0 0}
.opt{display:grid;gap:10px}@media(min-width:700px){.opt.two{grid-template-columns:1fr 1fr}}
.op{display:flex;justify-content:space-between;align-items:center;gap:16px;width:100%;padding:18px 20px;border-radius:16px;border:1px solid var(--line);background:transparent;text-align:left;cursor:pointer;transition:border-color .25s,background .25s,transform .25s}
.op:hover{border-color:var(--acc2)}.op[aria-pressed=true],.op.sel{border-color:var(--acc);background:var(--soft)}
.op b{display:block;font-weight:600}.op small{display:block;color:var(--mut);font-size:14px;margin-top:2px}.op .pr{font-weight:600;white-space:nowrap}
.qrow{cursor:default}.q{display:flex;align-items:center;gap:10px}.q button{width:38px;height:38px;border-radius:50%;border:1px solid var(--line2);background:var(--bg);cursor:pointer;font-size:20px;line-height:1}.q button:disabled{opacity:.35;cursor:default}.q output{min-width:1.6ch;text-align:center;font-weight:700}
.days{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x proximity;padding:2px 2px 8px;margin:0 -2px 14px;scrollbar-width:thin}
.dy{flex:0 0 74px;scroll-snap-align:start;display:flex;flex-direction:column;align-items:center;gap:3px;padding:12px 0;border-radius:16px;border:1px solid var(--line);background:transparent;cursor:pointer;transition:all .25s}
.dy b{font:var(--hw) 26px/1.05 var(--fh);font-stretch:var(--hs)}.dy small{font-size:12px;color:var(--mut);text-transform:capitalize}
.dy:hover:not(:disabled){border-color:var(--acc2)}.dy[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}.dy[aria-pressed=true] small{color:inherit;opacity:.7}
.dy:disabled{opacity:.38;cursor:not-allowed}
.sl{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:8px}
.sl button{padding:13px 0;border-radius:12px;border:1px solid var(--line);background:transparent;font-weight:600;cursor:pointer;opacity:0;animation:pop .45s cubic-bezier(.19,1,.22,1) forwards;animation-delay:calc(var(--i) * 16ms);transition:background .2s,border-color .2s,color .2s}
.sl button:hover{border-color:var(--acc2);color:var(--acc2)}.sl button[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:var(--on)}
@keyframes pop{from{opacity:0;transform:translateY(8px) scale(.96)}to{opacity:1;transform:none}}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.cb{padding:11px 17px;border-radius:999px;border:1px solid var(--line2);background:transparent;cursor:pointer;font-weight:500;transition:all .2s}
.cb:hover{border-color:var(--acc2)}.cb[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:var(--on)}
.stp{display:flex;align-items:center;gap:18px;margin:6px 0 22px}.stp button{width:54px;height:54px;border-radius:50%;border:1px solid var(--line2);background:transparent;font-size:24px;cursor:pointer;transition:all .2s}
.stp button:hover:not(:disabled){background:var(--ink);color:var(--bg)}.stp button:disabled{opacity:.3}
.stp output{font:var(--hw) 60px/1 var(--fh);min-width:1.4ch;text-align:center;font-stretch:var(--hs)}.stp span{color:var(--mut)}
.fld{display:grid;gap:7px;margin:0 0 16px}.fld label{font-size:14px;font-weight:600}.fld small{font-weight:400;color:var(--mut)}
.fld input,.fld textarea{width:100%;font:inherit;padding:15px 16px;border-radius:14px;border:1px solid var(--line2);background:var(--bg);color:var(--ink);transition:border-color .2s,box-shadow .2s}
.fld input:focus,.fld textarea:focus{outline:none;border-color:var(--acc);box-shadow:0 0 0 4px color-mix(in srgb,var(--acc) 18%,transparent)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}
.err{color:#d92d20;font-size:14px;font-weight:500;margin:4px 0 12px}
.hint{color:var(--mut);font-size:15px;margin:14px 0}.hint a{color:var(--acc2);font-weight:600}
.legal{font-size:13px;color:var(--mut);margin:14px 0 0}
.bkm [data-next],.bkf .btn{margin-top:22px}
.bka{position:sticky;top:110px;padding:28px;border-radius:calc(var(--r) + 6px);background:var(--alt);border:1px solid var(--line)}
.alt .bka{background:var(--bg)}
.bka h4{font-size:24px;margin:0 0 4px}.bka dl{display:grid;gap:14px;margin:22px 0 0;padding-top:18px;border-top:1px solid var(--line)}.bka dt{font-size:13px;color:var(--mut)}.bka dd{margin:2px 0 0;font-weight:600}
.bka .note{margin:22px 0 0;font-size:13px;color:var(--mut);display:flex;gap:8px}.bka .note::before{content:"";flex:none;width:8px;height:8px;margin-top:6px;border-radius:50%;background:var(--acc)}
.done{text-align:center;padding:14px 0 4px}.done h3{margin:6px 0 10px;font-size:clamp(28px,3vw,40px);outline:none}.done .mut{max-width:32em;margin:0 auto 22px}
.ck{width:84px;height:84px;margin:0 auto 14px}.ck circle,.ck path{fill:none;stroke:var(--acc);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1}
.ck circle{animation:draw .7s cubic-bezier(.65,0,.35,1) forwards}.ck path{stroke-width:3.4;animation:draw .45s cubic-bezier(.65,0,.35,1) .55s forwards}
.recap{display:grid;gap:0;max-width:460px;margin:0 auto 24px;text-align:left;border-top:1px solid var(--line)}.recap div{display:flex;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px solid var(--line);font-size:15px}.recap span{color:var(--mut)}.recap b{text-align:right}
.done .row.sm{margin-top:16px;gap:6px 18px}.sent{color:var(--acc2);font-weight:600;margin:16px 0 0}
.conf{position:absolute;left:50%;top:22%;width:0;height:0;pointer-events:none}.conf i{position:absolute;width:8px;height:14px;border-radius:2px;animation:cf 1.6s cubic-bezier(.12,.7,.25,1) forwards}
@keyframes cf{to{transform:translate(var(--x),calc(var(--y) + 140px)) rotate(var(--r));opacity:0}}
.bkx{padding:clamp(28px,4vw,52px);border-radius:calc(var(--r) + 6px);background:var(--card);border:1px solid var(--line);display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:space-between}.bkx p{margin:0;font-size:19px;max-width:30em}
.inf h2{font-size:clamp(40px,4.6vw,70px)}.inf{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:clamp(36px,6vw,96px);align-items:start}
.hrs{margin:0 0 36px;border-top:1px solid var(--line)}.hrs div{display:flex;justify-content:space-between;gap:16px;padding:13px 0;border-bottom:1px solid var(--line)}
.hrs div span:last-child{color:var(--mut);text-align:right}.hrs .today{font-weight:700}.hrs .today span:last-child{color:var(--acc2)}
.hrs .today span:first-child::after{content:"aujourd'hui";margin-left:10px;font-size:12px;font-weight:600;padding:3px 9px;border-radius:999px;background:var(--soft);color:var(--acc2)}
.ct{display:grid;gap:22px}.ct .k{display:block;font-size:13px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);margin-bottom:6px}
.ct a.v,.ct span.v{font:var(--hw) clamp(21px,2.2vw,28px)/1.25 var(--fh);letter-spacing:var(--hl);font-stretch:var(--hs);text-decoration:none}.ct a.v:hover{color:var(--acc2)}
.ct .sub{display:inline-flex;gap:8px;margin-top:8px;font-weight:600;color:var(--acc2);text-decoration:none}.ct .sub:hover{text-decoration:underline}
.mapw{position:relative;min-height:520px;height:100%;border-radius:var(--r);overflow:hidden;background:var(--alt);box-shadow:inset 0 0 0 1px var(--line)}
.mapw iframe{position:absolute;inset:0;width:100%;height:100%;border:0;filter:var(--mapf)}.mapw .art{position:absolute;inset:0;border-radius:0}
.mapw .pin{position:absolute;left:12px;bottom:12px;z-index:2;padding:10px 16px;border-radius:12px;background:var(--card);color:var(--ink);font-weight:600;font-size:14px;text-decoration:none;box-shadow:0 10px 30px -12px rgba(0,0,0,.35)}
.fq{max-width:900px}.fq details{border-bottom:1px solid var(--line)}
.fq summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:24px;padding:26px 0;font:var(--hw) clamp(20px,2.1vw,27px)/1.25 var(--fh);letter-spacing:var(--hl);font-stretch:var(--hs)}
.fq summary::-webkit-details-marker{display:none}
.fq summary i{position:relative;flex:none;width:34px;height:34px;border-radius:50%;box-shadow:inset 0 0 0 1px var(--line2);transition:background .3s,color .3s}
.fq summary i::before,.fq summary i::after{content:"";position:absolute;left:50%;top:50%;width:13px;height:1.6px;background:currentColor;transform:translate(-50%,-50%)}
.fq summary i::after{transform:translate(-50%,-50%) rotate(90deg);transition:transform .35s}
.fq details[open] summary i{background:var(--acc);color:var(--on);box-shadow:none}.fq details[open] summary i::after{transform:translate(-50%,-50%)}
.fq details p{color:var(--mut);margin:0;padding:0 0 26px;max-width:44em;font-size:18px}
.fq details[open] p{animation:fin .6s cubic-bezier(.19,1,.22,1)}
.cta{background:var(--acc);color:var(--on);text-align:center;overflow:hidden;isolation:isolate}
.cta h2{font-size:clamp(44px,8vw,128px);line-height:.92;margin:0 auto 36px;max-width:12em}
.cta .btn{background:var(--on);color:var(--acc)}.cta .btn.o{background:transparent;color:var(--on);box-shadow:inset 0 0 0 1.5px currentColor}
.cta .cart{position:absolute;inset:-30% -10%;z-index:-1;opacity:.16;--acc:var(--on);--line2:var(--on);--soft2:var(--on);--acc3:var(--on)}
.cta .cart svg{width:100%;height:100%}
.ft{padding:72px 0 calc(40px + var(--mb));border-top:1px solid var(--line);font-size:15px;color:var(--mut)}
.ft .fg{display:grid;grid-template-columns:1.6fr 1fr 1fr;gap:36px}.ft .logo{color:var(--ink);margin-bottom:16px}.ft .k{color:var(--ink);font-weight:600;margin:0 0 8px}.ft a{text-decoration:none}.ft a:hover{color:var(--ink)}
.ft .fb{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px 24px;margin-top:56px;padding-top:24px;border-top:1px solid var(--line);font-size:13px}
.ft details summary{cursor:pointer}.ft details p{margin:10px 0 0;max-width:560px}
.mbar{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:55;display:none;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px;padding:6px;border-radius:22px;background:color-mix(in srgb,var(--bg) 88%,transparent);-webkit-backdrop-filter:saturate(1.6) blur(18px);backdrop-filter:saturate(1.6) blur(18px);box-shadow:0 18px 50px -18px rgba(0,0,0,.45),inset 0 0 0 1px var(--line);transform:translateY(160%);transition:transform .6s cubic-bezier(.19,1,.22,1)}
.mbar.on{transform:none}
.mbar a{display:flex;flex-direction:column;align-items:center;gap:3px;padding:9px 4px;border-radius:16px;font-size:12px;font-weight:600;text-decoration:none;color:var(--ink)}
.mbar a.p{background:var(--acc);color:var(--on)}.mbar svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}
@media(max-width:1000px){.nav a:not(.btn){display:none}}
@media(max-width:900px){.h-split .hg,.ab,.inf,.bk{grid-template-columns:1fr}.h-split .art{aspect-ratio:5/4}.fc{left:14px;bottom:14px}.h-split .stamp{right:10px;top:-40px;width:104px;height:104px}
.bento{grid-template-columns:repeat(2,minmax(0,1fr))}.tile,.tile.s3,.tile.s4{grid-column:span 1}.tile.s6,.tile.wide,.tile.lng{grid-column:span 2}.bento{grid-auto-flow:dense}.tile .v{font-size:clamp(28px,8.4vw,40px)}.tile{min-height:170px;padding:22px}
.mn{grid-template-columns:1fr}.steps{grid-template-columns:1fr}.bka{position:static}.mapw{min-height:380px}.ft .fg{grid-template-columns:1fr}.h-giant .gart{width:90vw;right:-30vw;opacity:.6}.ni{grid-template-columns:44px 1fr auto;gap:14px;padding:24px 4px}}
@media(max-width:760px){:root{--hh:64px;--mb:84px}.mbar{display:grid}.hd .nav .btn{display:none}.hero{min-height:92svh}.h-center{min-height:auto}.h-center .stamp{left:-8px;width:96px;height:96px}
.two{grid-template-columns:1fr}.bkm{padding:22px 18px;min-height:0}.shd{display:block}.shd .lead{margin-top:14px}.tile .v{font-size:36px}.scroll{display:none}.h-full .h1{max-width:none}.dy{flex-basis:66px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}.js .rv{opacity:1;transform:none}}
${grain}
${extra}`;
}

/* Édition directe dans l'aperçu de l'appli (jamais dans le site téléchargé) */
function ED(Y) {
 var d = document, de = d.documentElement, post = function (m) { m.cs = 1; parent.postMessage(m, '*'); };
 var s = d.createElement('style');
 s.textContent = '[data-slot]{cursor:pointer}[data-slot]:hover{outline:3px dashed var(--acc);outline-offset:4px}'
  + '.ed-tag{position:fixed;z-index:300;pointer-events:none;padding:8px 13px;border-radius:999px;background:#111;color:#fff;font:600 13px/1 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3);display:none;white-space:nowrap}'
  + '[data-f]{outline:1.5px dashed transparent;outline-offset:8px;border-radius:4px;transition:outline-color .2s}[data-f]:hover{outline-color:var(--acc)}[data-f]:focus{outline:2px solid var(--acc);cursor:text}'
  + '.ed-add{position:absolute;right:clamp(16px,4vw,48px);bottom:clamp(20px,4vw,48px);z-index:6;padding:13px 20px;border-radius:999px;border:2px dashed currentColor;background:transparent;color:var(--ink);font:600 14px var(--fb);cursor:pointer;opacity:.75;transition:opacity .2s}.ed-add:hover{opacity:1}.h-full .ed-add{color:#fff}'
  + '.ed-ph{display:grid;place-items:center;aspect-ratio:4/5;border:2px dashed var(--line2);background:transparent!important;text-align:center;color:var(--mut);font:600 16px var(--fb);padding:20px;transition:border-color .2s,color .2s}.ed-ph:hover{border-color:var(--acc);color:var(--ink)}'
  + '.ed-ph small,.ed-gal small{display:block;font-weight:400;font-size:13px;margin-top:8px;opacity:.85}'
  + '.ed-gal{flex:0 0 auto;width:clamp(220px,30vw,380px);height:clamp(280px,42vw,540px);border-radius:var(--r);border:2px dashed var(--line2);background:transparent;color:var(--mut);font:600 16px var(--fb);cursor:pointer;scroll-snap-align:center;transition:border-color .2s,color .2s}.ed-gal:hover{border-color:var(--acc);color:var(--ink)}';
 d.head.appendChild(s);
 var tag = d.createElement('div'); tag.className = 'ed-tag'; d.body.appendChild(tag);
 d.addEventListener('mousemove', function (e) {
  var t = e.target.closest ? e.target.closest('[data-slot],[data-f]') : null;
  if (!t || t.matches('.ed-add,.ed-gal,.ed-ph') || d.activeElement === t) { tag.style.display = 'none'; return; }
  tag.textContent = t.hasAttribute('data-f') ? '✎ Clique pour modifier le texte' : (t.querySelector('img') || t.tagName === 'IMG' ? '📷 Remplacer la photo' : '📷 Mettre une photo ici');
  tag.style.display = 'block'; tag.style.left = Math.min(e.clientX + 16, innerWidth - tag.offsetWidth - 8) + 'px'; tag.style.top = (e.clientY + 18) + 'px';
 });
 d.addEventListener('mouseleave', function () { tag.style.display = 'none'; });
 d.addEventListener('click', function (e) {
  var t = e.target.closest ? e.target.closest('[data-slot]') : null; if (!t) return;
  e.preventDefault(); e.stopPropagation(); post({t:'slot', i:+t.getAttribute('data-slot')});
 }, true);
 [].forEach.call(d.querySelectorAll('[data-f]'), function (el) {
  try { el.contentEditable = 'plaintext-only'; } catch (x) { el.contentEditable = 'true'; }
  if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
  var tm;
  el.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { post({t:'text', f:el.getAttribute('data-f'), v:el.innerText.replace(/[ \t]+\n/g, '\n').trim()}); }, 250); });
  el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && el.getAttribute('data-f') === 'tag') { e.preventDefault(); el.blur(); } });
  el.addEventListener('focus', function () { tag.style.display = 'none'; });
 });
 if (Y > 0) { de.style.scrollBehavior = 'auto'; scrollTo(0, Y); setTimeout(function () { scrollTo(0, Y); de.style.scrollBehavior = ''; }, 80); }
 var sc; addEventListener('scroll', function () { clearTimeout(sc); sc = setTimeout(function () { post({t:'scroll', y:Math.round(scrollY)}); }, 150); }, {passive:true});
}

function build(d, photos = [], o = {}) {
 const PH = (photos || []).map(x => x ? (typeof x === 'string' ? {src:x} : x.src ? x : null) : null);
 const edit = !!o.edit, artMode = d.art === 'none' || d.art === 'plus' ? d.art : 'auto';
 const F = f => edit ? ` data-f="${f}"` : '';
 const X = resolve(d), st = X.st, p = X.p, sid = X.styleId, e = esc;
 const name = (d.name || 'Votre commerce').trim(), city = (d.cityName || '').trim();
 const bg = st.bg, ink = st.ink, acc = X.acc;
 const acc2 = O.ensure(acc, bg, 4.5), on = O.onColor(acc), acc3 = O.hue(acc, 38);
 const soft = O.mix(acc, bg, st.dark ? .84 : .87), soft2 = O.mix(acc3, bg, st.dark ? .72 : .66);
 const mut = O.ensure(O.mix(ink, bg, .4), bg, 4.6), line = O.mix(ink, bg, st.dark ? .84 : .87), line2 = O.mix(ink, bg, st.dark ? .66 : .72);
 const deep1 = O.mix(acc, '#000000', .35), deep2 = O.mix(acc, '#000000', .8);
 const mock = d.mock !== false;
 const intro = !o.noIntro;
 const V = [`--bg:${bg}`, `--alt:${st.alt}`, `--ink:${ink}`, `--mut:${mut}`, `--line:${line}`, `--line2:${line2}`, `--card:${st.card}`, `--acc:${acc}`, `--acc2:${acc2}`, `--acc3:${acc3}`, `--on:${on}`, `--soft:${soft}`, `--soft2:${soft2}`,
  `--deep1:${deep1}`, `--deep2:${deep2}`, `--fh:${st.h}`, `--fb:${st.b}`, `--hw:${st.hw}`, `--hl:${st.hl}`, `--hs:${st.hs}`, `--h2t:${st.h2t}`, `--r:${st.r}px`, `--rb:${st.rb}`, '--max:1240px', '--gut:clamp(20px,4vw,48px)', '--hh:76px',
  `--mk:${mock ? '34px' : '0px'}`, '--mb:0px', `--d0:${intro ? '1.25s' : '.15s'}`, '--mapf:none'].join(';');

 const tel = (d.phone || '').trim(), telHref = tel ? 'tel:' + telIntl(tel) : '';
 const full = [d.addr, d.city].filter(Boolean).join(', ');
 const maps = 'https://www.google.com/maps/search/?api=1&query=' + enc([name, full].filter(Boolean).join(' '));
 const hasGeo = d.lat != null && d.lon != null && d.lat !== '' && isFinite(d.lat) && isFinite(d.lon);
 const la = +d.lat, lo = +d.lon;
 const mapQ = full ? name + ', ' + full : hasGeo ? la.toFixed(6) + ',' + lo.toFixed(6) : '';
 const mapSrc = mapQ ? 'https://maps.google.com/maps?q=' + enc(mapQ) + '&z=16&hl=fr&output=embed' : '';
 const year = new Date().getFullYear(), since = /^(19|20)\d\d$/.test(String(d.since || '').trim()) ? +d.since : 0, yrs = since ? year - since : 0;
 const booking = X.mode !== 'none' && !X.bookUrl;
 const ctaHref = X.mode === 'none' ? (telHref || maps) : X.bookUrl || '#reserver';
 const ctaExt = X.bookUrl ? ' target="_blank" rel="noopener"' : '';
 const cta = X.mode === 'none' ? (tel ? 'Appeler' : 'Itinéraire') : p.cta, short = SHORT[X.mode];
 const PAIR = {flow:'orbs', bloom:'orbs', orbit:'aperture', wheat:'bloom', blob:'bloom', blueprint:'blueprint', orbs:'flow', stripes:'orbit', aperture:'orbit'};
 const art = (k, cls = '') => A.art(k === 1 ? PAIR[X.motif] || X.motif : X.motif, X.seed + k * 101, {glyph:p.glyph, uid:'a' + k}).replace('class="mo', 'class="mo ' + cls);
 const photo = (i, alt) => PH[i] ? `<img src="${PH[i].src}" alt="${e(alt)}">` : '';
 const heroImg = photo(0, name) || (artMode !== 'none' ? art(0) : '');
 const HV = !heroImg && X.hero === 'split' ? 'centered' : X.hero;
 const addHero = edit && !photo(0, name) ? '<button type="button" class="ed-add" data-slot="0">＋ Photo principale</button>' : '';
 const firstAddr = d.addr ? d.addr : city;
 const live = X.known ? '<span class="live"><i class="dot"></i><span data-st></span></span>' : '';
 const eyebrow = `<p class="eyebrow">${e(p.l)}${city ? ' · ' + e(city) : ''}</p>`;
 const ctas = `<a class="btn mag" href="${e(ctaHref)}"${ctaExt}>${e(cta)} <span class="ar">→</span></a>${tel && X.mode !== 'none' ? `<a class="btn o" href="${telHref}">${ICO.tel}${e(tel)}</a>` : full ? `<a class="btn o" href="${e(maps)}" target="_blank" rel="noopener">${ICO.pin}Itinéraire</a>` : ''}`;
 const gn = parseFloat(String(d.gnote || '').replace(',', '.')), gc = parseInt(String(d.gavis || '').replace(/\D/g, ''), 10) || 0;
 const gOk = gn >= 4 && gn <= 5 && gc >= 5, gTxt = gOk ? String(gn.toFixed(1)).replace('.', ',') + '/5 sur Google' + ' · ' + gc + ' avis' : '';
 const meta = (since || firstAddr || gOk) ? `<div class="meta">${gOk ? `<span>${ICO.star}${e(gTxt)}</span>` : ''}${since ? `<span>${ICO.star}Depuis ${since}</span>` : ''}${firstAddr ? `<span>${ICO.pin}${e(firstAddr)}</span>` : ''}</div>` : '';
 const stampTxt = (() => { let t = [p.l, city, since ? 'depuis ' + since : ''].filter(Boolean).join(' · ') + ' · '; while (t.length < 38) t += t; return t.slice(0, 46); })();
 const useStamp = ['editorial', 'douceur', 'terroir'].includes(sid);
 const h1 = `<h1 class="h1 fit">${split(name, sid)}</h1>`;
 const fc = X.known ? `<p class="fc lv"><i class="dot"></i><span><b data-stb></b><span data-st></span></span></p>` : since ? `<p class="fc"><span><b>Depuis ${since}</b><span>à ${e(city || 'vos côtés')}</span></span></p>` : '';

 /* héros */
 let hero;
 if (HV === 'giant') {
  hero = `<section class="hero h-giant" id="top">${sid === 'nuit' ? `<div class="kin" aria-hidden="true"><div>${(e(name) + ' · ').repeat(6)}</div><div>${(e(p.l) + ' · ').repeat(6)}</div></div>` : ''}<div class="glow"></div>
${heroImg ? `<div class="gart" data-px="0.12"><div class="art fi" data-slot="0" style="--d:.1s;width:100%;height:100%;border-radius:50%">${heroImg}</div></div>` : ''}${addHero}
<div class="w"><div class="gtop fi" style="--d:.2s">${live}${eyebrow}</div>${h1}<div class="gbot"><p class="lead fi"${F('tag')} style="--d:.7s">${e(d.tag)}</p><div class="row fi" style="--d:.85s">${ctas}</div></div></div></section>`;
 } else if (HV === 'full') {
  hero = `<section class="hero h-full" id="top"><div class="fbg" data-px="0.22"${heroImg ? ' data-slot="0"' : ''} style="--line2:rgba(255,255,255,.26);--soft2:${O.mix(acc3, '#000000', .35)};--bg:${deep2};--ink:#fff">${heroImg}</div>${addHero}
<div class="w"><div class="fi" style="--d:.15s">${live}</div><div class="fi" style="--d:.25s">${eyebrow}</div>${h1}<p class="lead fi"${F('tag')} style="--d:.7s">${e(d.tag)}</p><div class="row fi" style="--d:.85s">${ctas}</div>${meta.replace('class="meta"', 'class="meta fi" style="--d:1s"')}</div>
<a class="scroll" href="#offre" aria-label="Voir la suite"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 5v14M6 13l6 6 6-6"/></svg></a></section>`;
 } else if (HV === 'centered') {
  hero = `<section class="hero h-center" id="top"><div class="w"><div class="fi" style="--d:.1s">${live}</div><div class="fi" style="--d:.2s">${eyebrow}</div>${h1}<p class="lead fi"${F('tag')} style="--d:.7s">${e(d.tag)}</p><div class="row c fi" style="--d:.85s">${ctas}</div>${meta.replace('class="meta"', 'class="meta fi" style="--d:1s"')}
${heroImg ? `<div class="cwrap" data-px="-0.05"><div class="art tilt fi" data-slot="0" style="--d:.45s">${heroImg}</div>${useStamp ? A.stamp(stampTxt, 'stp0') : ''}${fc}</div>` : addHero}</div></section>`;
 } else {
  hero = `<section class="hero h-split" id="top"><div class="glow"></div><div class="w hg"><div><div class="fi" style="--d:.1s">${live}</div><div class="fi" style="--d:.2s">${eyebrow}</div>${h1}<p class="lead fi"${F('tag')} style="--d:.7s">${e(d.tag)}</p><div class="row fi" style="--d:.85s">${ctas}</div>${meta.replace('class="meta"', 'class="meta fi" style="--d:1s"')}</div>
<div class="ha" data-px="-0.06"><div class="art tilt fi" data-slot="0" style="--d:.35s">${heroImg}</div>${useStamp ? A.stamp(stampTxt, 'stp0') : ''}${fc}</div></div></section>`;
 }

 /* bandeau défilant */
 const words = [...new Set([...(p.words || []), ...X.svcs.slice(0, 3).map(s => s.n), city].filter(Boolean))].slice(0, 8);
 const mq = st.mq && words.length ? `<div class="mq" aria-hidden="true"><div class="tr">${[0, 1].map(() => words.map(w => `<span>${e(w)}</span>`).join('')).join('')}</div></div>` : '';

 /* l'essentiel */
 const tiles = [];
 if (X.known) tiles.push(`<a class="tile spot live2 lv" href="#infos"><span class="k">En ce moment</span><p class="v"><i class="dot"></i><span data-stb></span></p><span class="go"><span data-st></span></span></a>`);
 if (yrs >= 2) tiles.push(`<div class="tile acc"><span class="k">À ${e(city || 'votre service')} depuis ${since}</span><p class="v"><span data-count="${yrs}">${yrs}</span> ans</p><p>${e(name)}</p></div>`);
 if (full) tiles.push(`<a class="tile spot lng" href="${e(maps)}" target="_blank" rel="noopener"><span class="k">Adresse</span><p class="v s">${e(d.addr || '')}${d.addr ? '<br>' : ''}${e(d.city || '')}</p><span class="go">Itinéraire ${ICO.arrow}</span></a>`);
 if (tel) tiles.push(`<a class="tile spot lng" href="${telHref}"><span class="k">Téléphone</span><p class="v s">${e(tel)}</p><span class="go">Appeler ${ICO.arrow}</span></a>`);
 if (X.known) { const nd = X.sched.filter(x => x.length).length, hw = Math.round(X.sched.reduce((s, x) => s + x.reduce((t, [a, b]) => t + (b - a), 0), 0) / 60); tiles.push(nd === 7 ? `<div class="tile ink lng"><span class="k">Ouvert</span><p class="v">7 jours sur 7</p><p>${hw >= 168 ? 'Jour et nuit' : '<span data-count="' + hw + '">' + hw + '</span> heures par semaine'}</p></div>` : `<div class="tile ink lng"><span class="k">Ouvert</span><p class="v"><span data-count="${nd}">${nd}</span> jours sur 7</p><p><span data-count="${hw}">${hw}</span> heures par semaine</p></div>`); }
 const pk = perks(d, X);
 if (pk.length) tiles.push(`<div class="tile lng"><span class="k">Bon à savoir</span><div class="pills">${pk.map(([i, t]) => `<span>${ICO[i]}${e(t)}</span>`).join('')}</div></div>`);
 const sizes = {1:[6], 2:[3, 3], 3:[2, 2, 2], 4:[3, 3, 3, 3], 5:[3, 3, 2, 2, 2], 6:[2, 2, 2, 2, 2, 2]}[tiles.length] || [];
 const bento = tiles.length >= 2 ? `<section data-n><div class="w"><div class="shd rv"><div><p class="eyebrow">L'essentiel</p><h2>${e(name)}, en bref</h2></div></div><div class="bento">${tiles.map((t, i) => t.replace('class="tile', `style="--dl:${(i * .06).toFixed(2)}s" class="rv tile s${sizes[i] || 2}${(sizes[i] || 2) >= 3 ? ' wide' : ''}`)).join('')}</div></div></section>` : '';

 /* offre */
 const cats = [...new Set(X.svcs.map(s => s.cat))];
 let offer = '';
 if (X.svcs.length) {
  const bookable = booking && (X.mode === 'rdv' || X.mode === 'devis' || X.mode === 'commande');
  let inner;
  if (X.mode === 'devis') {
   inner = `<div class="nl">${X.svcs.map((s, i) => `<button type="button" class="ni rv" style="--dl:${(i * .05).toFixed(2)}s"${bookable ? ` data-book="${i}"` : ''}><span class="no">${String(i + 1).padStart(2, '0')}</span><b>${e(s.n)}</b>${ICO.arrow}</button>`).join('')}</div>`;
  } else if (X.mode === 'rdv' || (!cats.some(Boolean) && X.mode !== 'table' && X.mode !== 'commande')) {
   inner = `<div class="svc">${X.svcs.map((s, i) => {
    const head = s.cat && (i === 0 || X.svcs[i - 1].cat !== s.cat) ? `<p class="svh">${e(s.cat)}</p>` : '';
    return head + `<div class="sv spot rv${bookable ? ' bkc' : ''}" style="--dl:${((i % 6) * .05).toFixed(2)}s"><h3>${e(s.n)}</h3>${s.desc ? `<p class="ds">${e(s.desc)}</p>` : ''}<div class="ft2">${s.dur ? `<span class="chip">${O.fDur(s.dur)}</span>` : '<span></span>'}${s.p ? `<span class="pr">${prH(s.p)}</span>` : ''}</div>${bookable ? `<button type="button" class="bk-go" data-book="${i}" aria-label="${e(short + ', ' + s.n)}">${e(short)} ${ICO.arrow}</button>` : ''}</div>`;
   }).join('')}</div>`;
  } else {
   const groups = cats.map(c => [c, X.svcs.map((s, i) => [s, i]).filter(([s]) => s.cat === c)]);
   const list = arr => `<div class="mn">${arr.map(([s, i]) => `<div class="mi"><b>${e(s.n)}</b><span class="pr">${e(s.p || '')}</span>${s.desc ? `<p class="ds">${e(s.desc)}</p>` : ''}${bookable ? `<button type="button" class="add" data-book="${i}">+ Ajouter à ma commande</button>` : ''}</div>`).join('')}</div>`;
   inner = groups.length > 1 && groups.every(([c]) => c)
    ? `<div class="rv"><div class="tabs" role="tablist">${groups.map(([c], k) => `<button type="button" role="tab" data-c="${k}" aria-selected="${k === 0}">${e(c)}</button>`).join('')}</div>${groups.map(([c, arr], k) => `<div class="tp${k === 0 ? ' on' : ''}" data-c="${k}" role="tabpanel">${list(arr)}</div>`).join('')}</div>`
    : `<div class="rv">${list(X.svcs.map((s, i) => [s, i]))}</div>`;
  }
  const lead = {rdv:'Choisissez une prestation pour réserver directement votre créneau.', devis:'Cliquez sur un type de travaux pour décrire votre besoin.', commande:'Ajoutez ce qui vous fait envie, on le prépare pour l\'heure qui vous arrange.'}[X.mode];
  offer = `<section id="offre" data-n${sid === 'atelier' ? '' : ''}><div class="w"><div class="shd rv"><div><p class="eyebrow">${e(p.svc)}</p><h2>${e({rdv:'Nos prestations', table:'À la carte', commande:'À commander', devis:'Nos interventions', sejour:'Séjourner chez nous', message:'En boutique', none:'Nos services'}[X.mode] || p.svc)}</h2></div>${lead && bookable ? `<p class="lead">${lead}</p>` : ''}</div>${inner}</div></section>`;
 }

 /* la maison */
 const showOwner = d.showOwner && (d.first || '').trim();
 const abImg = photo(1, name + ', photo 2') || (artMode === 'plus' ? art(1) : '');
 const about = d.about ? `<section id="maison" data-n><div class="w ab${abImg || edit ? '' : ' solo'}"><div class="rv"><p class="eyebrow">${e(p.ab)}</p><p class="big"${F('about')}>${e(d.about)}</p>${showOwner ? `<p class="sig">${e(d.first.trim())}</p>` : ''}${pk.length && !bento ? `<div class="pills">${pk.map(([i, t]) => `<span>${ICO[i]}${e(t)}</span>`).join('')}</div>` : ''}<div class="row" style="margin-top:34px"><a class="btn mag" href="${e(ctaHref)}"${ctaExt}>${e(cta)} <span class="ar">→</span></a></div></div>
${abImg ? `<div class="rv" style="--dl:.12s"><div class="art tilt" data-slot="1">${abImg}</div></div>` : edit ? '<div class="rv"><div class="art ed-ph" data-slot="1"><span>＋ Ajouter une photo<small>la devanture, l\'équipe, l\'intérieur…</small></span></div></div>' : ''}</div></section>` : '';

 /* étapes pour les artisans */
 const steps = X.mode === 'devis' ? `<section data-n><div class="w"><div class="shd rv"><div><p class="eyebrow">Comment ça se passe</p><h2>Simple, du premier appel au chantier fini</h2></div></div><div class="steps">${[['Vous décrivez votre besoin', 'En ligne sur cette page ou par téléphone, en quelques minutes.'], ['On en parle et on chiffre', 'On vous rappelle, on vient voir si besoin et vous recevez un devis clair.'], ['On réalise, vous validez', 'Le travail est fait proprement, aux dates prévues ensemble.']].map(([t, x], i) => `<div class="step rv" style="--dl:${i * .08}s"><h3>${t}</h3><p>${x}</p></div>`).join('')}</div></div></section>` : '';

 /* réservation */
 const BH = {rdv:['Réservation en ligne', 'Réservez en quelques secondes', 'Choisissez votre prestation et votre créneau, ' + name + ' vous confirme rapidement.'],
  table:['Réservation', 'On vous garde une table', 'Indiquez le nombre de couverts et l\'heure. Vous recevez la confirmation par téléphone ou par SMS.'],
  commande:['Commande à emporter', 'Commandez, c\'est prêt quand vous arrivez', 'Choisissez vos produits et l\'heure de retrait. Plus d\'attente au comptoir.'],
  devis:['Devis', 'Parlez-nous de votre projet', 'Décrivez votre besoin en deux minutes. On vous rappelle pour en parler et vous envoyer un devis détaillé.'],
  sejour:['Réservation directe', 'Réservez sans intermédiaire', 'Indiquez vos dates, on vous répond rapidement avec nos disponibilités.'],
  message:['Contact', 'Une question, une envie ?', 'Écrivez-nous, on vous répond vite. Vous pouvez aussi faire mettre un article de côté.']}[X.mode];
 const book = X.mode === 'none' ? '' : `<section id="reserver" data-n><div class="w"><div class="bkhd rv"><p class="eyebrow">${e(BH[0])}</p><h2>${e(BH[1])}</h2><p class="lead">${e(BH[2])}</p></div>${X.bookUrl
  ? `<div class="bkx rv"><p>Les réservations se font sur notre page dédiée. Vous choisissez votre créneau et vous recevez la confirmation tout de suite.</p><div class="row"><a class="btn mag" href="${e(X.bookUrl)}" target="_blank" rel="noopener">${e(p.cta)} <span class="ar">→</span></a>${tel ? `<a class="btn o" href="${telHref}">${ICO.tel}${e(tel)}</a>` : ''}</div></div>`
  : `<div class="bk rv" id="bk"><noscript><p>${tel ? `Appelez-nous au <a href="${telHref}">${e(tel)}</a>.` : ''}</p></noscript></div>`}</div></section>`;

 /* galerie, avis */
 const GP = PH.map((x, i) => x && i >= 2 ? [x, i] : null).filter(Boolean), gNext = Math.max(2, ...GP.map(g => g[1] + 1));
 const gal = GP.length >= 2 || (edit && gNext < 8) ? `<section data-n><div class="w"><div class="shd rv"><div><p class="eyebrow">En images</p><h2>Chez ${e(name)}</h2></div></div></div><div class="gal rv">${GP.map(([x, i]) => `<img src="${x.src}" alt="${e(name)}, photo ${i}" loading="lazy" draggable="false" data-slot="${i}">`).join('')}${edit && gNext < 8 ? `<button type="button" class="ed-gal" data-slot="${gNext}">＋ Ajouter des photos<small>${GP.length < 2 ? 'La galerie apparaît à partir de 2 photos' : 'Jusqu\'à 6 photos'}</small></button>` : ''}</div></section>` : '';
 const rev = d.rev ? `<section data-n><div class="w rv"><p class="eyebrow">Ils en parlent</p><blockquote style="margin:0"><p class="qt">${e(d.rev)}</p><footer class="qa">${ICO.star}${e(d.revby || 'Avis client')}, avis Google</footer></blockquote></div></section>` : '';

 /* infos pratiques */
 const hrsRows = X.known ? `<div class="hrs">${X.sched.map((ivs, i) => `<div data-day="${i}"><span>${O.DNAME[i]}</span><span>${O.fIv(ivs)}</span></div>`).join('')}</div>` : (d.hours ? `<div class="hrs">${String(d.hours).split('\n').filter(Boolean).map(l => `<div><span>${e(l)}</span></div>`).join('')}</div>` : '');
 const reviews = 'https://www.google.com/maps/search/?api=1&query=' + enc([name, d.city].filter(Boolean).join(' ') + ' avis');
 const infos = `<section id="infos" data-n><div class="w inf${mapSrc ? '' : ' solo'}"><div class="rv"><p class="eyebrow">Infos pratiques</p><h2>Venir chez ${e(name)}</h2>${X.known ? `<p class="live" style="margin-bottom:22px"><i class="dot"></i><span data-st></span></p>` : ''}${hrsRows}
<div class="ct">${full ? `<div><span class="k">Adresse</span><span class="v">${e(d.addr || '')}${d.addr && d.city ? ', ' : ''}${e(d.city || '')}</span><br><a class="sub" href="${e(maps)}" target="_blank" rel="noopener">Itinéraire ${'→'}</a></div>` : ''}
${tel ? `<div><span class="k">Téléphone</span><a class="v" href="${telHref}">${e(tel)}</a></div>` : ''}${X.email ? `<div><span class="k">E-mail</span><a class="v" href="mailto:${e(X.email)}">${e(X.email)}</a></div>` : ''}
<div><a class="sub" href="${e(reviews)}" target="_blank" rel="noopener">${ICO.star.replace('<svg', '<svg width="16" height="16" style="fill:currentColor"')}${gc ? 'Voir les ' + gc + ' avis Google' : 'Voir les avis Google'}</a></div></div></div>
${mapSrc ? `<div class="mapw rv" style="--dl:.1s"><iframe src="${e(mapSrc)}" title="Plan d'accès, ${e(name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>` : ''}</div></section>`;

 /* questions */
 const fq = [];
 const tf = tel ? ' au ' + tel : '';
 ({rdv:() => fq.push(['Comment prendre rendez-vous ?', `En ligne sur cette page, en moins d'une minute, ou par téléphone${tf}. ${name} vous confirme le créneau.`]),
  table:() => fq.push(['Faut-il réserver ?', `C'est conseillé, surtout le week-end. Réservez en ligne en quelques secondes ou appelez-nous${tf}.`]),
  commande:() => fq.push(['Comment commander à l\'avance ?', 'Choisissez vos produits et l\'heure de retrait sur cette page. Votre commande vous attend au comptoir.']),
  devis:() => fq.push(['Comment obtenir un devis ?', `Décrivez votre besoin dans le formulaire ou appelez-nous${tf}. On vous rappelle pour en parler, puis vous recevez un devis détaillé.`]),
  sejour:() => fq.push(['Comment réserver ?', `Directement sur cette page ou par téléphone${tf}, sans passer par une plateforme.`]),
  message:() => fq.push(['Peut-on vous poser une question avant de passer ?', `Bien sûr. Écrivez-nous sur cette page ou appelez-nous${tf}.`])}[X.mode] || (() => {}))();
 if (X.known) fq.push(['Quels sont vos horaires ?', hoursSentence(X.sched)]);
 if (full) fq.push(['Où vous trouver ?', `${full}.${mapSrc ? ' Le plan est juste au-dessus.' : ''}`]);
 if (d.zone) fq.push(['Dans quel secteur intervenez-vous ?', d.zone + '.']);
 const x = d.x || {};
 if (x.takeaway === 'yes' && X.mode !== 'commande') fq.push(['Proposez-vous la vente à emporter ?', 'Oui, tout est disponible à emporter.']);
 if (/^(yes|designated)$/.test(x.wheel || '')) fq.push(['Le lieu est-il accessible en fauteuil ?', 'Oui, le lieu est accessible aux personnes à mobilité réduite.']);
 if (x.cards === 'yes') fq.push(['Peut-on payer par carte ?', 'Oui, la carte bancaire est acceptée.']);
 const faq = fq.length >= 2 ? `<section data-n><div class="w"><div class="shd rv"><div><p class="eyebrow">Questions fréquentes</p><h2>Bon à savoir</h2></div></div><div class="fq rv">${fq.slice(0, 5).map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${e(q)}<i aria-hidden="true"></i></summary><p>${e(a)}</p></details>`).join('')}</div></div></section>` : '';

 /* appel final */
 const CT = {rdv:'On vous garde un créneau ?', table:'On vous garde une table ?', commande:'Une envie ? Commandez.', devis:'Un projet ? Parlons-en.', sejour:'Envie de venir ?', message:'Une question ? Écrivez-nous.', none:'Passez nous voir.'}[X.mode];
 const ctaSec = `<section class="cta">${artMode !== 'none' ? `<div class="cart" aria-hidden="true">${art(3)}</div>` : ''}<div class="w"><h2 class="rv">${e(CT)}</h2><div class="row c rv" style="--dl:.1s"><a class="btn mag" href="${e(ctaHref)}"${ctaExt}>${e(cta)} <span class="ar">→</span></a>${tel && X.mode !== 'none' ? `<a class="btn o" href="${telHref}">${e(tel)}</a>` : ''}</div></div></section>`;

 /* pied de page */
 const me = (o.me || '').trim();
 const footer = `<footer class="ft"><div class="w"><div class="fg"><div><a class="logo" href="#top">${A.logo(name, sid)}<span>${e(name)}</span></a><p>${e(d.tag)}</p></div>
<div><p class="k">Adresse</p><p>${full ? `${e(d.addr || '')}${d.addr ? '<br>' : ''}${e(d.city || '')}` : e(city)}</p></div>
<div><p class="k">Contact</p><p>${tel ? `<a href="${telHref}">${e(tel)}</a><br>` : ''}${X.email ? `<a href="mailto:${e(X.email)}">${e(X.email)}</a><br>` : ''}<a href="#reserver">${e(cta)}</a></p></div></div>
<div class="fb"><span>© ${year} ${e(name)}</span><details><summary>Mentions légales</summary><p>Éditeur du site ${e(name)}${d.siren ? ', SIREN ' + e(d.siren) : ''}${full ? ', ' + e(full) : ''}${tel ? ', ' + e(tel) : ''}. Hébergeur ${d.host ? e(d.host) : 'à renseigner'}. Ce site ne dépose aucun cookie. Les demandes envoyées depuis ce site servent uniquement à vous répondre.</p></details>
<button type="button" class="lnk" data-share>Partager</button>${PH.some(x => x && x.credit) ? `<span class="crd">Photos d'illustration : ${PH.filter(x => x && x.credit).map(x => x.credit.u ? `<a href="${e(x.credit.u)}" target="_blank" rel="noopener">${e(x.credit.t)}</a>` : e(x.credit.t)).join(', ')}</span>` : ''}${d.credit !== false && me ? `<span>Site réalisé par ${e(me)}</span>` : ''}</div></div></footer>`;
 const mbar = `<nav class="mbar" aria-label="Actions rapides">${tel ? `<a href="${telHref}">${ICO.tel}<span>Appeler</span></a>` : ''}${X.mode !== 'none' ? `<a class="p" href="${e(ctaHref)}"${ctaExt}>${ICO.cal}<span>${e(short)}</span></a>` : ''}${full ? `<a href="${e(maps)}" target="_blank" rel="noopener">${ICO.pin}<span>Y aller</span></a>` : ''}</nav>`;

 const header = `<header class="hd${X.hero === 'full' ? ' lite' : ''}">${mock ? `<div class="mk">${me ? `Maquette proposée par&nbsp;<b>${e(me)}</b>${o.meTel ? '&nbsp;· ' + e(o.meTel) : ''}.&nbsp;` : 'Maquette.&nbsp;'}<span class="mk2">Ce site n'est pas encore officiel.</span></div>` : ''}<div class="w"><a class="logo" href="#top" aria-label="${e(name)}, accueil">${A.logo(name, sid)}<span>${e(name)}</span></a><nav class="nav" aria-label="Navigation">${offer ? `<a href="#offre">${e(p.svc)}</a>` : ''}${about ? `<a href="#maison">${e(p.ab)}</a>` : ''}<a href="#infos">Infos</a><a class="btn mag" href="${e(ctaHref)}"${ctaExt}>${e(short)}</a></nav></div></header>`;

 const secs = {bento, svc:offer, about, book, gal, rev, info:infos, faq, cta:ctaSec, steps};
 const order = st.order.slice();
 let alt = 0;
 const body = order.map(k => { let h = secs[k] || ''; if (!h || k === 'cta') return h; if (alt++ % 2 === 1) h = h.replace('<section', '<section class="alt"'); return h; }).join('\n');

 /* référencement */
 const LDT = {resto:'Restaurant', cafe:'CafeOrCoffeeShop', boulang:'Bakery', bouche:'FoodEstablishment', coiff:'HairSalon', beaute:'BeautySalon', fleur:'Florist', garage:'AutoRepair', plomb:'Plumber', elec:'Electrician', couvr:'RoofingContractor', menuis:'GeneralContractor', bat:'GeneralContractor', jardin:'HomeAndConstructionBusiness', sante:'MedicalBusiness', animaux:'VeterinaryCare', sport:'ExerciseGym', heberg:'LodgingBusiness', photo:'ProfessionalService', bout:'Store'};
 const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], hhmm = m => { m = Math.min(m, 1439); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
 const ld = {'@context':'https://schema.org', '@type':LDT[d.trade] || 'LocalBusiness', name, description:d.tag || undefined, telephone:tel ? telIntl(tel) : undefined, email:X.email || undefined,
  address:full ? {'@type':'PostalAddress', streetAddress:d.addr || undefined, postalCode:(d.city || '').match(/\d{5}/)?.[0], addressLocality:city || undefined, addressCountry:'FR'} : undefined,
  geo:hasGeo ? {'@type':'GeoCoordinates', latitude:+la.toFixed(6), longitude:+lo.toFixed(6)} : undefined,
  servesCuisine:d.trade === 'resto' && x.cuisine ? x.cuisine.split(';')[0] : undefined, foundingDate:since ? String(since) : undefined,
  openingHoursSpecification:X.known ? X.sched.flatMap((ivs, i) => ivs.map(([a, b]) => ({'@type':'OpeningHoursSpecification', dayOfWeek:'https://schema.org/' + DAYS[i], opens:hhmm(a), closes:hhmm(b >= 1440 ? 1439 : b)}))) : undefined};
 const cfg = {name, mode:X.mode, sched:X.sched, known:X.known, svcs:X.svcs.map(s => ({n:s.n, p:s.p, dur:s.dur, cat:s.cat})), tel, telHref, sms:X.sms, wa:X.wa, email:X.email, demo:X.demo,
  addr:full, step:p.step || (X.mode === 'table' ? 15 : 30), lead:X.mode === 'commande' ? 30 : 60, horizon:X.mode === 'commande' ? 7 : 21, maxGuests:10};
 const json = v => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
 const fav = 'data:image/svg+xml,' + enc(A.logo(name, sid).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" style="--acc:${acc};--on:${on}" `).replace(/class="lg-b"/g, `fill="${acc}"`).replace(/class="lg-o"/g, `fill="${bg}" stroke="${acc}" stroke-width="3"`).replace(/class="lg-r"/g, `fill="none" stroke="${on}" stroke-width="1.2"`).replace('class="lg-t"', `fill="${sid === 'editorial' ? acc : on}" font-family="Georgia,serif" font-weight="700"`));

 return `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${e(name)}${city ? ' · ' + e(p.l) + ' à ' + e(city) : ''}</title>
<meta name="description" content="${e(d.tag)}${full ? '. ' + e(name) + ', ' + e(full) + '.' : ''}">
<meta name="theme-color" content="${bg}"><link rel="icon" href="${fav}">
<meta property="og:title" content="${e(name)}"><meta property="og:description" content="${e(d.tag)}"><meta property="og:type" content="website"><meta property="og:locale" content="fr_FR">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=${st.fonts}&display=swap" rel="stylesheet">
<script>document.documentElement.classList.add('js')<\/script>
<script type="application/ld+json">${json(ld)}<\/script>
<style>${css(V, X, o)}</style></head>
<body class="st-${sid}">
${intro ? `<div class="intro" aria-hidden="true"><span>${e(name)}</span></div>` : ''}<div class="prog" aria-hidden="true"></div>
${header}
<main>
${hero}
${mq}
${body}
</main>
${footer}
${mbar}
<script>(${RT.toString()})(${json(cfg)});<\/script>
${edit ? `<script>(${ED.toString()})(${+o.scrollY || 0});<\/script>` : ''}
</body></html>`;
}

function describe(d) {
 const X = resolve(d);
 return {style:X.styleId, styleL:X.st.l, acc:X.acc, pal:X.pal, mode:X.mode, modeL:MODES[X.mode], hero:X.hero, known:X.known, sms:X.sms, wa:X.wa, email:X.email, bookUrl:X.bookUrl, demo:X.demo, label:X.p.l, styles:X.p.styles};
}

G.Moteur = {build, describe, resolve, content:Ct.content, profile:Ct.profile, STYLES:ST, MODES, mobileIntl, hoursSentence};
})(typeof window !== 'undefined' ? window : globalThis);
