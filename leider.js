// De spelleider: draait alleen op de telefoon van de eigenaar en bepaalt alles.
const RONDES = {
  nieuws: { n: 'Krenten uit het nieuws', s: 'Wat gebeurde er in 2026?', k: '#0f5a6d' },
  memes: { n: 'Memes voor beginners', s: 'En maak er zelf een', k: '#7a2f8a' },
  geloof: { n: 'Onder de kansel', s: 'Bijbel en belijdenis', k: '#6b1f45' },
  synode: { n: 'Synode\u00adbroodjes', s: 'De CGK, met een knipoog', k: '#8a3315' },
  lopen: { n: 'Kilometer\u00advreters', s: 'Hele en halve marathons', k: '#0d6258' },
  dieren: { n: 'Het spreekuur', s: 'Bij de dierenarts', k: '#565312' },
  school: { n: 'Bij de direc\u00adtrice', s: 'Terug naar de basisschool', k: '#28584a' },
  regio: { n: 'Rondje Vecht en Vleuten', s: 'Maarssen-Dorp, Vleuten en omstreken', k: '#1a5787' },
  bluf: { n: 'Bluf met poeder\u00adsuiker', s: 'Verzin een antwoord, fop de rest', k: '#94254d' },
  wie: { n: 'Wie van ons?', s: 'Stem op elkaar', k: '#3d4a8f' },
  doe: { n: 'Op het podium', s: 'Doe-opdrachten met jury', k: '#a43c10' }
};
// Zo veel vragen per gerecht. Samen past dat in ongeveer twintig minuten; de spelklok bewaakt het einde.
const AANTAL = { bluf: 1, wie: 1, doe: 2 }, STANDAARD = 2;
const schud = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');

function maakLeider({ bank, opslag, oud, opties, opStaat }) {
  let S, H;
  if (oud) ({ S, H } = oud); else {
    S = { e: Date.now(), n: 0, max: 6, sec: 25, duur: 20, fase: 'lobby', sp: [], nee: {}, ger: Object.keys(RONDES).map(id => ({ id, op: 0 })), beurt: '', q: 0, ok: [] };
    H = { geheim: {}, ban: [], rij: [], cur: null, ant: {}, st: {}, dl: 0, t0: 0, pauze: 0, ...opties };
  }
  const gezien = {}; let laatst = 0, dood = false;
  const sp = id => S.sp.find(p => p.id === id), actief = () => S.sp.filter(p => p.on);
  const rest = () => S.duur * 6e4 - ((H.pauze || Date.now()) - H.t0);
  const uit = () => { S.n++; S.rest = H.t0 ? Math.max(0, rest()) : 0; S.left = H.dl ? Math.max(0, H.dl - Date.now()) : 0; laatst = Date.now(); try { localStorage.setItem(opslag, JSON.stringify({ S, H })); } catch (e) { } opStaat(S); };
  const st = id => H.st[id] ||= { snel: 0, goed: 0, fop: 0, vroom: 0, loop: 0, podium: 0, stem: 0, lach: 0 };

  function vraag(item, sec, slaOver = []) {
    S.q++; S.fase = 'vraag'; S.item = item; S.ok = []; S.res = null; S.over = slaOver; H.ant = {};
    S.sp.forEach(p => p.plus = 0); S.dur = sec * 1000; H.dl = Date.now() + S.dur; uit();
  }
  function start(it) {
    H.cur = it;
    if (it.t === 'mc') { const o = schud([it.a, ...it.w]); it.o = o; it.g = o.indexOf(it.a); vraag({ k: 'mc', q: it.q, o }, S.sec); }
    else if (it.t === 'num') vraag({ k: 'num', q: it.q, min: it.min, max: it.max, u: it.u }, S.sec);
    else if (it.t === 'wie') vraag({ k: 'wie', q: it.q, o: S.sp.map(p => p.id) }, S.sec);
    else if (it.t === 'bluf' || it.t === 'meme') vraag({ k: 'tekst', q: it.q, soort: it.t, prent: it.prent }, 60);
    else if (it.t === 'doe') { if (!sp(it.wie)) return volgende(); vraag({ k: 'doe', q: it.q, wie: it.wie }, it.sec + 10, S.sp.map(p => p.id).filter(i => i !== it.wie)); }
  }
  function geef(id, n, waarvoor) { const p = sp(id); if (!p || !n) return; p.plus += n; p.p += n; if (waarvoor) st(id)[waarvoor] += 1; }
  function klaar(res) { S.fase = 'uitslag'; S.res = res; H.dl = 0; S.ok = []; uit(); }

  function sluitVraag() {
    const it = H.cur, k = S.item.k, a = H.ant, ids = Object.keys(a).filter(sp), keus = Object.fromEntries(ids.map(i => [i, a[i].v]));
    if (k === 'mc') {
      ids.forEach(i => { if (a[i].v === it.g) { geef(i, 10 + Math.round(5 * a[i].rest), 'goed'); st(i).snel += a[i].rest; if (S.r === 'geloof' || S.r === 'synode') st(i).vroom++; if (S.r === 'lopen') st(i).loop++; } });
      klaar({ g: it.g, keus, f: it.f });
    } else if (k === 'num') {
      const d = i => Math.abs(a[i].v - it.a), rang = [...new Set(ids.map(d))].sort((x, y) => x - y);
      ids.forEach(i => { const r = rang.indexOf(d(i)); geef(i, d(i) === 0 ? 15 : [10, 6, 3][r] || 0, r === 0 ? 'goed' : ''); if (r === 0 && (S.r === 'geloof' || S.r === 'synode')) st(i).vroom++; });
      klaar({ a: it.a, keus, f: it.f });
    } else if (k === 'wie') {
      const t = {}; ids.forEach(i => t[a[i].v] = (t[a[i].v] || 0) + 1); const m = Math.max(0, ...Object.values(t)), top = Object.keys(t).filter(i => t[i] === m);
      ids.forEach(i => top.includes(a[i].v) && geef(i, 8)); top.forEach(i => { geef(i, 3); st(i).stem++; });
      klaar({ top, keus, f: top.length === 1 ? 'De meerderheid heeft gesproken. Voor de genoemde: 3 troostkrenten.' : top.length ? 'Gelijke stand! Iedereen die genoemd is krijgt 3 troostkrenten.' : 'Niemand durfde te stemmen.' });
    } else if (k === 'tekst' && it.t === 'bluf') {
      const groep = {}; it.raak = [];
      ids.forEach(i => { const t = norm(a[i].v); if (!t) return; if (t === norm(it.a)) return it.raak.push(i); (groep[t] ||= { t: a[i].v.trim(), van: [] }).van.push(i); });
      it.o = schud([{ t: it.a, van: null }, ...Object.values(groep)]);
      vraag({ k: 'kies', soort: 'bluf', q: it.q, o: it.o.map(o => o.t) }, S.sec + 10);
    } else if (k === 'tekst') {
      it.o = schud(ids.map(i => ({ t: a[i].v.trim(), van: [i] }))); if (it.o.length < 2) return volgende();
      vraag({ k: 'kies', soort: 'meme', q: 'Welke is het leukst?', prent: it.prent, o: it.o.map(o => o.t) }, S.sec + 10);
    } else if (k === 'kies' && it.t === 'meme') {
      const t = it.o.map((_, n) => ids.filter(i => a[i].v === n).length), m = Math.max(...t); it.o.forEach((o, n) => { geef(o.van[0], t[n] * 6); if (t[n] && t[n] === m) st(o.van[0]).lach++; });
      klaar({ goed: t.map((x, n) => x && x === m ? n : -1).filter(n => n >= 0), keus, van: it.o.map(o => o.van), f: 'Elke stem is 6 krenten waard. Humor loont, soms.' });
    } else if (k === 'kies') {
      const g = it.o.findIndex(o => !o.van); it.raak.forEach(i => geef(i, 10));
      ids.forEach(i => { const o = it.o[a[i].v]; if (!o.van) geef(i, 10, 'goed'); else o.van.forEach(j => geef(j, 5, 'fop')); });
      klaar({ g, keus, van: it.o.map(o => o.van || []), raak: it.raak, f: it.f });
    } else if (k === 'doe') vraag({ k: 'cijfer', q: it.q, wie: it.wie }, 15, [it.wie]);
    else if (k === 'cijfer') {
      const c = ids.map(i => a[i].v), g = c.length ? c.reduce((x, y) => x + y, 0) / c.length : 3, n = Math.round(g * 4); geef(it.wie, n); st(it.wie).podium = Math.max(st(it.wie).podium, g);
      klaar({ top: [it.wie], keus, cijfer: g, f: g >= 4.5 ? 'De jury staat op de banken.' : g >= 3 ? 'Een degelijke prestatie met genoeg poedersuiker.' : 'De jury was streng. Neem een oliebol ter troost.' });
    }
  }
  function volgende() {
    if (rest() < 30000) einde(); else if (H.rij.length) { S.i++; start(H.rij.shift()); } else menu();
  }
  function menu() {
    if (S.ger.every(g => g.op) || rest() < 75000) return einde();
    H.cur = null; H.dl = 0; S.fase = 'menu'; S.item = S.res = null; S.ok = []; S.sp.forEach(p => p.plus = 0);
    const k = actief(), laag = Math.min(...k.map(p => p.p)), l = schud(k.filter(p => p.p === laag)); S.beurt = (l.find(p => p.id !== S.beurt) || l[0] || {}).id || ''; uit();
  }
  function kies(id) {
    const g = S.ger.find(x => x.id === id); if (S.fase !== 'menu' || S.pauze || !g || g.op) return;
    g.op = 1; S.r = id; if (id === 'memes') { H.rij = [{ ...schud(bank.memes)[0] }, { t: 'meme', q: 'Zet er een tekst bij', prent: schud(bank.prenten)[0] }]; S.i = 0; S.tot = 2; return volgende(); }
    const n = AANTAL[id] || STANDAARD; let v = schud(bank[id]).map(x => ({ ...x }));
    if (id === 'doe') { const w = schud(actief().map(p => p.id)); v = w.slice(0, n).map((w, i) => ({ ...v[i], wie: w })); }
    else v = v.slice(0, n);
    H.rij = v; S.i = 0; S.tot = v.length; volgende();
  }
  function einde() {
    H.dl = 0; H.t0 = 0; H.pauze = 0; S.pauze = 0; H.rij = []; S.fase = 'einde'; S.sp.forEach(p => p.plus = 0); S.item = S.res = null; S.ok = [];
    const r = [...S.sp].sort((a, b) => b.p - a.p), vrij = new Set(S.sp.map(p => p.id)), T = [];
    if (r[0]) { T.push({ id: r[0].id, t: 'De perfecte krentenbol', w: `Tot de rand gevuld met ${r[0].p} krenten. Voller krijg je hem niet.` }); vrij.delete(r[0].id); }
    const l = r[r.length - 1]; S.krent = l && l.p < r[0].p ? l.id : ''; vrij.delete(S.krent);
    const pr = [['lach', 'Mememinister', 'Maakte de meme waar de tafel om lachte.'], ['fop', 'Meesterbluffer', 'Fopte de meeste mensen. Zondag even bijpraten met de ouderling.'], ['vroom', 'Ouderling van dienst', 'Scoorde het best onder de kansel en op de synode.'], ['loop', 'Haas van Maarssen', 'Liep het hardst bij de marathonvragen.'], ['podium', 'Publiekslieveling', 'Kreeg het mooiste cijfer van de jury.'], ['stem', 'Onderwerp van gesprek', 'Werd het vaakst genoemd bij "Wie van ons?".'], ['snel', 'Snelste vinger', 'Had het antwoord al voor de vraag uit was.']];
    for (const [k, t, w] of pr) { const b = [...vrij].sort((x, y) => st(y)[k] - st(x)[k])[0]; if (b && st(b)[k] > 0) { T.push({ id: b, t, w }); vrij.delete(b); } }
    [...vrij].forEach(id => T.push({ id, t: 'Poedersuiker\u00adprijs', w: 'Weinig krenten, wel de meeste smaak.' }));
    S.titels = T; uit();
  }
  function bericht(m) {
    if (dood || !m || typeof m.id !== 'string' || typeof m.s !== 'string' || m.id.length > 20 || m.s.length > 40) return;
    let p = sp(m.id), anders = false;
    if (H.ban.includes(m.s)) { if (S.nee[m.id] !== 'weg') { S.nee[m.id] = 'weg'; uit(); } return; }
    if (p && H.geheim[m.id] !== m.s) return;
    if (!p) {
      const naam = String(m.naam || '').trim().slice(0, 14), nee = !naam ? 'naam' : S.fase !== 'lobby' && !H.open ? 'dicht' : S.sp.length >= S.max ? 'vol' : S.sp.some(x => norm(x.naam) === norm(naam) && norm(naam)) ? 'naam' : '';
      if (nee) { if (S.nee[m.id] !== nee) { if (Object.keys(S.nee).length > 20) S.nee = {}; S.nee[m.id] = nee; uit(); } return; }
      delete S.nee[m.id]; H.geheim[m.id] = m.s; p = { id: m.id, naam, hat: HOEDEN.includes(m.hat) ? m.hat : HOEDEN[0], p: 0, plus: 0, on: 1 }; S.sp.push(p); anders = true;
    }
    gezien[m.id] = Date.now(); if (!p.on) { p.on = 1; anders = true; }
    if (m.kies && S.fase === 'menu' && S.beurt === m.id && m.kies.n === S.q) return kies(m.kies.r);
    if (m.ant && S.fase === 'vraag' && m.ant.q === S.q && !S.ok.includes(m.id) && !S.over.includes(m.id)) {
      const v = m.ant.v, k = S.item.k, o = S.item.o;
      const goed = k === 'tekst' ? typeof v === 'string' && v.trim() && v.length <= 200 : k === 'num' ? Number.isFinite(v) : k === 'doe' ? true : k === 'cijfer' ? [1, 2, 3, 4, 5].includes(v) : k === 'wie' ? o.includes(v) : Number.isInteger(v) && v >= 0 && v < o.length && !(k === 'kies' && (H.cur.o[v].van || []).includes(m.id));
      if (goed) { H.ant[m.id] = { v, rest: Math.max(0, Math.min(1, (H.dl - Date.now()) / S.dur)) }; S.ok.push(m.id); anders = true; }
    }
    if (anders) { if (!compleet()) uit(); }
  }
  function compleet() {
    if (S.fase !== 'vraag') return false; const w = actief().filter(p => !S.over.includes(p.id));
    if (w.length && w.every(p => S.ok.includes(p.id))) { sluitVraag(); return true; } return false;
  }
  const klok = setInterval(() => {
    const nu = Date.now(); let anders = false;
    for (const p of S.sp) if (p.on && nu - (gezien[p.id] ||= nu) > 16000) { p.on = 0; anders = true; }
    if (S.fase === 'vraag' && H.dl && nu > H.dl + 700) return sluitVraag();
    if (anders) { if (!compleet()) uit(); } else if (nu - laatst > 3000) uit();
  }, 500);
  return {
    S: () => S, bericht, kies, einde, uit,
    code: H.code,
    knop() { if (S.pauze) this.pauze(); else if (S.fase === 'lobby') { H.t0 = Date.now(); menu(); } else if (S.fase === 'vraag') sluitVraag(); else if (S.fase === 'uitslag') volgende(); else if (S.fase === 'menu') einde(); },
    stel(k, v) { S[k] = v; uit(); }, deur(v) { H.open = v; }, isOpen: () => !!H.open,
    weg(id) { H.ban.push(H.geheim[id]); S.sp = S.sp.filter(p => p.id !== id); S.nee[id] = 'weg'; if (S.beurt === id && S.fase === 'menu') return menu(); if (!compleet()) uit(); },
    pauze() { if (H.pauze) { H.t0 += Date.now() - H.pauze; H.pauze = 0; } else H.pauze = Date.now(); S.pauze = H.pauze ? 1 : 0; uit(); },
    stopRonde() { H.rij = []; menu(); },
    opnieuw() { S.sp.forEach(p => { p.p = 0; p.plus = 0; }); S.ger.forEach(g => g.op = 0); H.t0 = 0; H.pauze = 0; S.pauze = 0; S.r = ''; H.st = {}; H.rij = []; H.cur = null; H.dl = 0; S.fase = 'lobby'; S.item = S.res = null; uit(); },
    stop() { dood = true; clearInterval(klok); try { localStorage.removeItem(opslag); } catch (e) { } }
  };
}
