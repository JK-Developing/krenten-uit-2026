// Het scherm op elke telefoon. Tekent wat de spelleider doorgeeft en stuurt jouw antwoorden terug.
{
  const $ = s => document.querySelector(s), app = $('#app'), voet = $('#leider');
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const lees = (k, d) => { try { return JSON.parse(localStorage.getItem('k26_' + k)) ?? d; } catch (e) { return d; } };
  const zet = (k, v) => { try { v === null ? localStorage.removeItem('k26_' + k) : localStorage.setItem('k26_' + k, JSON.stringify(v)); } catch (e) { } };
  const rnd = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(36).padStart(2, '0')).join('').slice(0, n);
  const LETTERS = 'ABCDEFGHJKLMNPRSTUVWXYZ', maakCode = () => [...crypto.getRandomValues(new Uint32Array(5))].map(n => LETTERS[n % LETTERS.length]).join('');
  const schoon = c => String(c).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);

  let ik = lees('ik', null) || { id: rnd(10), s: rnd(24), naam: '', hat: HOEDEN[Math.random() * HOEDEN.length | 0] };
  zet('ik', ik);
  let S = null, net = null, L = null, code = '', ant = null, sleutel = '', dl = 0, laatst = 0, scherm = 'start', fout = '', stil = lees('stil', false), concept = {}, relays = 0, slot = null, zoek = 0;
  $('#luifel').innerHTML = luifel();

  // --- geluid, trillen, scherm aan houden ---
  let ac; const toon = (f, t = .12, na = 0, vol = .12, type = 'triangle') => {
    if (stil) return; try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + na; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(.001, s + t); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + t); } catch (e) { }
  };
  const klank = { plop: () => toon(420, .09), goed: () => [523, 659, 784].forEach((f, i) => toon(f, .2, i * .09)), mis: () => { toon(240, .2); toon(180, .3, .14); }, vraag: () => { toon(392, .1); toon(587, .16, .1); }, tik: () => toon(900, .04, 0, .05, 'square'), feest: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => toon(f, .28, i * .13)) };
  const tekenGeluid = () => $('#geluid').innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9Z" fill="currentColor" stroke-linejoin="round"/>${stil ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 9q2 3 0 6M20 6.500q4 5.500 0 11"/>'}</svg>`;
  $('#geluid').onclick = () => { stil = !stil; zet('stil', stil); tekenGeluid(); klank.plop(); }; tekenGeluid();
  const wakker = async () => { try { if (scherm === 'spel' && !document.hidden && (!slot || slot.released)) slot = await navigator.wakeLock.request('screen'); } catch (e) { } };
  document.addEventListener('visibilitychange', () => { wakker(); if (!document.hidden) { L ? L.uit() : hoi(); } });
  let mt; const melding = t => { const m = $('#melding'); m.textContent = t; m.classList.add('op'); clearTimeout(mt); mt = setTimeout(() => m.classList.remove('op'), 3200); };

  // --- verbinding ---
  const hoi = () => { if (!net && !L) return; const m = { ...ik, ant, kies: concept.kies }; L ? L.bericht(m) : net.stuur(m); };
  setInterval(() => { if (scherm === 'spel') hoi(); balk(); }, 2500);
  function ontvang(m) {
    if (!m || !m.sp || (S && (m.e < S.e || (m.e === S.e && m.n <= S.n)))) return;
    laatst = Date.now(); if (scherm !== 'spel') return;
    const nee = m.nee && m.nee[ik.id];
    if (nee && !m.sp.some(p => p.id === ik.id)) {
      const t = { weg: 'De spelleider heeft je uit het spel gehaald.', dicht: 'Het spel is al begonnen en de deur is dicht. Vraag de spelleider om hem open te zetten.', vol: 'Het spel zit vol.', naam: 'Die naam is al bezet (of leeg). Kies een andere naam.' }[nee];
      if (nee !== 'weg') { ik.id = rnd(10); zet('ik', ik); } // anders houdt de oude weigering je tegen
      return verlaat(t);
    }
    if (!S || m.q !== S.q || m.fase !== S.fase || m.beurt !== S.beurt) { concept = {}; dl = laatst + m.left; }
    else if (Math.abs(laatst + m.left - dl) > 1500) dl = laatst + m.left;
    const o = S; S = m; if (ant && ant.q !== S.q) ant = null;
    teken(); effect(o, m);
  }
  function effect(o, m) {
    if (!o) return; const p = m.sp.find(x => x.id === ik.id);
    if (m.fase === 'vraag' && m.q !== o.q) { klank.vraag(); scrollTo(0, 0); }
    else if (m.fase !== o.fase) {
      scrollTo(0, 0);
      if (m.fase === 'uitslag') { p && p.plus ? klank.goed() : klank.mis(); navigator.vibrate && p && p.plus && navigator.vibrate(60); }
      if (m.fase === 'einde') { klank.feest(); vuur(12000); }
    } else if (m.sp.length > o.sp.length || m.ok.length > o.ok.length) klank.plop();
  }
  async function doeMee(c) {
    code = c; scherm = 'spel'; S = null; ant = null; zoek = Date.now(); fout = ''; sleutel = ''; teken(); wakker();
    try { net = await verbind(c, 'speler', ontvang, n => { relays = n; balk(); hoi(); }); zet('sessie', { code: c }); hoi(); }
    catch (e) { verlaat('Verbinden lukt niet op deze telefoon. Werk je browser bij, of probeer Chrome of Safari.'); }
  }
  function verlaat(t = '') { net && net.sluit(false); net = null; S = null; ant = null; scherm = 'start'; fout = t; sleutel = ''; zet('sessie', null); document.body.style.setProperty('--grond', '#0c4250'); teken(); }
  async function openKluis(ww) {
    const K = window.KLUIS, un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    const b = await crypto.subtle.importKey('raw', new TextEncoder().encode(ww.trim().toLowerCase()), 'PBKDF2', false, ['deriveKey']);
    const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: un(K.s), iterations: K.n }, b, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un(K.i) }, k, un(K.d))));
  }
  async function leid(bank, oud) {
    scherm = 'spel'; S = null; ant = null; sleutel = ''; code = oud ? oud.H.code : maakCode();
    L = maakLeider({ bank, oud, opslag: 'k26_leider', opties: { code, open: false }, opStaat: s => { const k = structuredClone(s); net && net.stuur(k); ontvang(k); } });
    hoi(); L.uit(); wakker();
    net = await verbind(code, 'leider', m => L && L.bericht(m), n => { relays = n; balk(); n && L && L.uit(); });
    L && L.uit();
  }
  function stopSpel() { L.stop(); L = null; net && net.sluit(true); net = null; S = null; scherm = 'start'; sleutel = ''; voet.hidden = true; app.classList.remove('leidt'); document.body.style.setProperty('--grond', '#0c4250'); teken(); }

  // --- bouwstenen ---
  const sp = id => S.sp.find(p => p.id === id), naam = id => esc((sp(id) || { naam: 'Iemand' }).naam);
  const kr = p => Math.min(16, 2 + Math.floor(p.p / 14));
  const top = () => Math.max(1, ...S.sp.map(p => p.p));
  const pop = (p, o = {}) => bol({ id: p.id, hat: p.hat, krenten: kr(p), ...o });
  const en = ids => ids.length > 1 ? ids.slice(0, -1).map(naam).join(', ') + ' en ' + naam(ids.at(-1)) : ids.map(naam).join(''), popjes = ids => ids.filter(sp).map(i => pop(sp(i))).join('');
  const stand = () => { const r = [...S.sp].sort((a, b) => b.p - a.p); return `<div class="stand">${r.map(p => `<div class="rij">${pop(p, { extra: p.p && p.p === top() ? 'kroon' : '', hat: p.p && p.p === top() ? '' : p.hat })}<div class="n">${esc(p.naam)}<div class="b"><i style="width:${Math.round(p.p / top() * 100)}%"></i></div></div><div class="s">${p.plus ? `<small>+${p.plus}</small>` : ''}${p.p}</div></div>`).join('')}</div>`; };
  const prent = I => I.prent ? `<div class="prent">${PRENTEN[I.prent] || ''}</div>` : '';
  const klokje = () => S.fase === 'vraag' ? '<div class="klokje"><i id="tijd"></i></div>' : '';
  const kop = () => `<div class="kop">${ICOON[S.r]}<span>${esc(RONDES[S.r].n)}${S.tot > 1 ? `<br><span class="klein">${S.i} van ${S.tot}</span>` : ''}</span>${S.fase === 'vraag' ? '<em id="sec"></em>' : ''}</div>`;
  const wachtrij = () => `<div class="wachten" id="wacht">${S.sp.filter(p => p.on && !S.over.includes(p.id)).map(p => `<span data-id="${p.id}" class="${S.ok.includes(p.id) ? 'ja' : ''}">${pop(p)}</span>`).join('')}</div>`;
  const klaarTekst = t => `<p class="midden">${t}</p>${wachtrij()}`;
  const link = () => location.origin + location.pathname + '#' + code;
  const qr = () => { const q = qrcode(0, 'M'); q.addData(link()); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); };
  const aftel = () => { const d = new Date(2027, 0, 1) - Date.now(); if (d <= 0) return 'Het is 2027. De oliebollen zijn nog steeds uit 2026.'; const u = d / 36e5 | 0, m = d / 6e4 % 60 | 0, s = d / 1e3 % 60 | 0; return u > 48 ? 'Bewaar dit spel voor oudejaarsavond.' : `Nog ${u ? u + ' uur en ' : ''}${m} min${u ? '' : ' en ' + s + ' sec'} tot 2027`; };

  // --- schermen ---
  function start() {
    const c = schoon(decodeURIComponent(location.hash.slice(1))), oud = lees('leider', null);
    return `<div class="midden"><h1>De krenten uit 2026</h1></div><div class="kraam">${kraam()}</div>
    ${oud && lees('ww') ? '<button class="knop" data-do="hervat">Ga verder met jouw spel</button>' : ''}
    <form class="bord" id="mee"><h2>Schuif aan</h2>${fout ? `<p class="fout">${esc(fout)}</p>` : ''}
    <label for="code">Code van de spelleider<input class="code" id="code" maxlength="5" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="•••••" value="${esc(concept.code ?? c)}" required></label>
    <label for="naam">Jouw naam<input id="naam" maxlength="14" autocomplete="given-name" value="${esc(concept.naam ?? ik.naam)}" required></label>
    ${hoeden()}<button class="knop">Doe mee</button></form>
    <button class="knop stil" data-do="eigenaar">Ik ben de spelleider</button>`;
  }
  const hoeden = () => `<div><b>Kies je oliebol</b><div class="hoeden">${HOEDEN.map(h => `<button type="button" data-do="hoed" data-v="${h}" aria-label="${h}" aria-pressed="${h === ik.hat}">${bol({ id: ik.id, hat: h })}</button>`).join('')}</div></div>`;
  const eigenaar = () => `<form class="bord" id="open"><h2>Welkom, spelleider</h2><p>Met jouw wachtwoord open je de vragen. Daarna krijg je een code voor de anderen.</p>${fout ? `<p class="fout">${esc(fout)}</p>` : ''}
    <label for="ww">Wachtwoord<input id="ww" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" value="${esc(lees('ww', ''))}" required></label>
    <label for="naam">Jouw naam (je speelt zelf ook mee)<input id="naam" maxlength="14" value="${esc(ik.naam)}" required></label>${hoeden()}<button class="knop">Maak het spel</button></form><button class="knop stil" data-do="terug">Terug</button>`;
  function lobby() {
    const leeg = Math.max(0, Math.min(S.max, 9) - S.sp.length), k = (l, n, o) => `<div class="keuze"><span>${l}</span>${o.map(([v, t]) => `<button data-do="stel" data-k="${n}" data-v="${v}" aria-pressed="${S[n] === v}">${t}</button>`).join('')}</div>`;
    return `${L ? `<div class="bord codebord"><p><b>Geef deze code door</b></p><output>${code}</output><div class="qr">${qr()}</div><p class="klein">Scannen kan ook. Of ga naar ${esc(link().replace(/^https?:\/\//, '').replace(/#.*/, ''))}</p><button class="knop stil" data-do="kopie">Kopieer uitnodiging</button></div>` : `<h2>Je ligt in het vet, ${esc(ik.naam)}</h2><p>Wacht tot de spelleider begint. Pak alvast een servetje.</p>`}
    <h3>${S.sp.length} van ${S.max} aan tafel</h3><div class="gasten">${S.sp.map(p => `<div class="gast ${p.on ? '' : 'weg'}">${pop(p)}${esc(p.naam)}${L && p.id !== ik.id ? `<button data-do="weg" data-v="${p.id}" aria-label="${esc(p.naam)} verwijderen">×</button>` : ''}</div>`).join('')}${'<div class="gast"><div class="leeg"></div></div>'.repeat(leeg)}</div>
    ${L ? `<div class="bord instel"><h3>Zo spelen we</h3>${k('Aantal spelers', 'max', [4, 5, 6, 7, 8, 10].map(n => [n, n]))}${k('Hoe lang speel je?', 'duur', [[10, '10 min'], [15, '15 min'], [20, '20 min']])}${k('Bedenktijd per vraag', 'sec', [[20, '20 s'], [25, '25 s'], [35, '35 s']])}</div>` : ''}`;
  }
  function menu() {
    const mag = S.beurt === ik.id, vrij = S.ger.some(g => !g.op);
    return `<div><h2>${!vrij ? 'De schaal is leeg' : mag ? 'Jij mag kiezen' : `${naam(S.beurt)} kiest het volgende gerecht`}</h2><p>${vrij ? `Wie achter staat, kiest wat er op tafel komt. Nog ongeveer ${Math.max(1, Math.round(S.rest / 6e4))} min te gaan.` : 'Tijd voor de uitslag.'}</p></div>
    <div class="gerechten">${S.ger.map(g => { const r = RONDES[g.id]; return `<button class="gerecht ${g.op ? 'op' : ''}" style="--k:${r.k}" data-do="kies" data-v="${g.id}" ${g.op || !(mag || L) ? 'disabled' : ''}>${ICOON[g.id]}<span><b>${r.n}</b><small>${g.op ? 'Op' : r.s}</small></span></button>`; }).join('')}</div>
    <div class="bord"><h3>Krenten tot nu toe</h3>${stand()}</div><p class="midden" id="aftel">${aftel()}</p>`;
  }
  function vraag() {
    const I = S.item, klaar = S.ok.includes(ik.id) || ant, keus = ant && ant.v, uitg = S.over.includes(ik.id), ltr = i => `<i>${'ABCDEFGHIJK'[i]}</i>`;
    let b = '';
    if (I.k === 'mc' || I.k === 'kies') {
      b = `<h2>${esc(I.q)}</h2>${prent(I)}${I.k !== 'kies' ? '' : I.soort === 'meme' ? '<p>Op jezelf stemmen mag niet. Mooi geprobeerd.</p>' : '<p>Welk antwoord is echt? Je eigen bluf kun je niet kiezen.</p>'}<div class="opties">${I.o.map((o, i) => `<button class="optie" data-do="ant" data-v="${i}" aria-pressed="${keus === i}" ${klaar || (I.k === 'kies' && norm(o) === norm(lees('bluf', ''))) ? 'disabled' : ''}>${ltr(i)}<span>${esc(o)}</span></button>`).join('')}</div>${wachtrij()}`;
    } else if (I.k === 'wie') {
      b = `<h2>${esc(I.q)}</h2><p>Stem mee met de meerderheid voor 8 krenten.</p><div class="opties">${I.o.filter(sp).map(i => `<button class="optie" data-do="ant" data-v="${i}" aria-pressed="${keus === i}" ${klaar ? 'disabled' : ''}><i style="background:none">${pop(sp(i))}</i><span>${naam(i)}</span></button>`).join('')}</div>${wachtrij()}`;
    } else if (I.k === 'num') {
      const v = concept.num ?? Math.round((I.min + I.max) / 2);
      b = `<h2>${esc(I.q)}</h2>` + (klaar ? klaarTekst(`Jij zegt <b>${ant ? ant.v : ''}</b>. Nu de rest nog.`) : `<div class="bord"><div class="stel"><button data-do="plus" data-v="-10">−10</button><button data-do="plus" data-v="-1">−1</button><input id="num" inputmode="numeric" value="${v}" aria-label="Jouw schatting"><button data-do="plus" data-v="1">+1</button><button data-do="plus" data-v="10">+10</button></div><input type="range" id="schuif" min="${I.min}" max="${I.max}" value="${v}" aria-label="Schuif naar jouw schatting"><button class="knop" data-do="num">Zet vast</button></div><p class="midden">Wie het dichtst in de buurt zit, wint.</p>${wachtrij()}`);
    } else if (I.k === 'tekst') {
const bl = I.soort === 'bluf';
      b = `<h2>${esc(I.q)}</h2>${prent(I)}` + (klaar ? klaarTekst(bl ? 'Je bluf ligt in de pan. Nu niet lachen.' : 'Je meme staat in het vet. Nu de rest nog.') : `<form class="bord" id="schrijf"><label for="tekst">${bl ? 'Verzin een antwoord dat echt lijkt' : 'Jouw bijschrift'}<textarea id="tekst" maxlength="${bl ? 60 : 90}" required placeholder="${bl ? '' : 'Als je na de preek nog even wilt napraten…'}">${esc(concept.tekst || '')}</textarea></label><button class="knop">Lever in</button></form><p class="midden">${bl ? 'Elke persoon die in jouw bluf trapt levert je 5 krenten op.' : 'Straks stemmen we. Elke stem is 6 krenten.'}</p>${wachtrij()}`);
    } else if (I.k === 'doe') {
      b = `<div class="winnaar"><div class="wieg">${sp(I.wie) ? pop(sp(I.wie)) : ''}</div><h2>${uitg ? naam(I.wie) + ' staat op het podium' : 'Jij staat op het podium!'}</h2></div><div class="bord"><p class="briefje">${esc(I.q)}</p>${uitg ? '' : '<button class="knop" data-do="ant" data-v="1">Klaar, applaus graag</button>'}</div>${uitg ? '<p class="midden">Straks geef jij een cijfer. Aanmoedigen mag.</p>' : ''}`;
    } else if (I.k === 'cijfer') {
      b = uitg ? `<h2>De jury beraadt zich</h2><p>Blijf vriendelijk kijken, dat scheelt een halve bol.</p>${wachtrij()}` : `<h2>Hoeveel oliebollen krijgt ${naam(I.wie)}?</h2><div class="bord"><div class="rate">${[1, 2, 3, 4, 5].map(n => `<button data-do="ant" data-v="${n}" aria-pressed="${keus === n}" ${klaar ? 'disabled' : ''}>${bol({ id: 'j' + n, krenten: n * 2, mond: n < 2 ? 'oei' : n < 3 ? 'recht' : 'blij' })}${n}</button>`).join('')}</div></div>${wachtrij()}`;
    }
    return kop() + klokje() + b;
  }
  function uitslag() {
    const I = S.item, R = S.res, wie = v => Object.keys(R.keus).filter(i => R.keus[i] === v), p = sp(ik.id); let b = '';
    if (I.k === 'mc' || I.k === 'kies') b = `<h2>${I.soort === 'meme' ? 'De tafel heeft gelachen' : esc(I.q)}</h2>${prent(I)}<div class="opties">${I.o.map((o, i) => `<div class="optie ${i === R.g || (R.goed || []).includes(i) ? 'goed' : 'mis'}"><i>${'ABCDEFGHIJK'[i]}</i><span>${esc(o)}${R.van && R.van[i].length ? `<br><small>${I.soort === 'meme' ? 'door' : 'bluf van'} ${en(R.van[i])}</small>` : ''}</span><span class="wie">${popjes(wie(i))}</span></div>`).join('')}</div>${R.raak && R.raak.length ? `<p>${en(R.raak)} schreef het echte antwoord op en krijgt 10 krenten.</p>` : ''}`;
    else if (I.k === 'num') b = `<h2>${esc(I.q)}</h2><div class="bord"><div class="getal">${R.a}${I.u.startsWith('e ') ? 'e' : ''}${I.u ? `<small>${esc(I.u.replace(/^e /, ''))}</small>` : ''}</div></div><div class="opties">${Object.keys(R.keus).filter(sp).sort((x, y) => Math.abs(R.keus[x] - R.a) - Math.abs(R.keus[y] - R.a)).map((i, n) => `<div class="optie ${n ? '' : 'goed'}"><i style="background:none">${pop(sp(i))}</i><span>${naam(i)}</span><b>${R.keus[i]}</b></div>`).join('')}</div>`;
    else b = `<h2>${esc(I.q)}</h2><div class="winnaar"><div class="plop ${R.top.length > 1 ? 'groep' : ''}">${popjes(R.top)}</div><h2>${en(R.top) || 'Niemand'}${R.cijfer ? ` krijgt ${R.cijfer.toFixed(1).replace('.', ',')} van de 5` : ''}</h2></div>${I.k === 'cijfer' ? '' : `<div class="opties">${Object.keys(R.keus).filter(sp).map(i => `<div class="optie ${R.top.includes(R.keus[i]) ? 'goed' : ''}"><i style="background:none">${pop(sp(i))}</i><span>${naam(i)} koos ${naam(R.keus[i])}</span></div>`).join('')}</div>`}`;
    return `${kop()}${b}<p class="uitleg">${esc(R.f)}</p><div class="bord"><h3>${p && p.plus ? `Jij krijgt ${p.plus} krenten` : 'Geen krenten voor jou deze keer'}</h3>${stand()}</div>`;
  }
  function einde() {
    const t = S.titels, w = sp(t[0] && t[0].id), W = w ? S.sp.filter(p => p.p === w.p) : [];
    return `<div class="winnaar">${w ? `<div class="${W.length > 1 ? 'groep' : 'wieg'}">${W.map(p => pop(p, { hat: '', extra: 'kroon', krenten: 24 })).join('')}</div><h1>${W.length > 1 ? en(W.map(p => p.id)) + ' winnen samen!' : w.id === ik.id ? 'Jij wint!' : esc(w.naam) + ' wint!'}</h1><h2>${esc(t[0].t)}</h2><p>${esc(t[0].w)}</p>` : ''}</div>
    ${sp(S.krent) ? `<div class="bord titel krenterig">${bol({ id: S.krent, hat: sp(S.krent).hat, krenten: 1, mond: 'oei' })}<div><h2>Te krenterig</h2><p>${S.krent === ik.id ? 'Jij gaat' : naam(S.krent) + ' gaat'} met maar ${sp(S.krent).p} krenten te krenterig het nieuwe jaar in. In 2027 gul strooien dus, te beginnen met de afwas.</p></div></div>` : ''}
    <div class="bord titels" ${t.length < 2 ? 'hidden' : ''}><h3>En verder aan tafel</h3>${t.slice(1).filter(x => sp(x.id)).map(x => `<div class="titel">${pop(sp(x.id))}<div><h3>${esc(x.t)}</h3><b>${naam(x.id)}</b><p class="klein">${esc(x.w)}</p></div></div>`).join('')}</div>
    <div class="bord"><h3>Eindstand</h3>${stand()}</div>
    <p class="briefje">"Leer ons alzo onze dagen tellen, dat wij een wijs hart bekomen."</p><p class="midden">Psalm 90:12. Een gezegend 2027!</p><p class="midden"><b>Nog één rondje, zonder krenten:</b> noem om de beurt iets waar je in 2026 dankbaar voor bent.</p><p class="midden" id="aftel">${aftel()}</p>`;
  }
  const pauze = () => `<div class="winnaar"><div class="wieg">${pop(sp(ik.id))}</div><h1>Oliebollen\u00adpauze</h1><p>De klok staat stil. Handen afvegen voor je verder speelt.</p></div><div class="bord"><h3>Krenten tot nu toe</h3>${stand()}</div>`;
  const zoekt = () => `<div class="winnaar"><div class="wieg">${bol({ id: ik.id, hat: ik.hat })}</div><h2>We zoeken jouw tafel</h2><p id="zoektekst">Code ${esc(code)}</p></div><button class="knop stil" data-do="verlaat">Andere code invoeren</button>`;

  function teken() {
    let k, f;
    if (scherm !== 'spel') { k = scherm + fout; f = scherm === 'start' ? start : eigenaar; }
    else if (!S || !sp(ik.id)) { k = 'zoek'; f = zoekt; }
    else {
      const m = S.sp.map(p => p.id + p.on + p.p).join();
      if (S.pauze) { k = 'pauze' + m; f = pauze; }
      else if (S.fase === 'lobby') { k = 'lobby' + m + S.max + S.duur + S.sec; f = lobby; }
      else if (S.fase === 'menu') { k = 'menu' + m + S.beurt + S.ger.map(g => g.op).join(''); f = menu; }
      else if (S.fase === 'vraag') { k = 'vraag' + S.q + !!(S.ok.includes(ik.id) || ant); f = vraag; }
      else if (S.fase === 'uitslag') { k = 'uitslag' + S.q + S.sp.length; f = uitslag; } else { k = 'einde' + S.sp.length; f = einde; }
      document.body.style.setProperty('--grond', S.r && (S.fase === 'vraag' || S.fase === 'uitslag') ? RONDES[S.r].k : '#0c4250');
      if (S.r && f === vraag || f === uitslag) document.documentElement.style.background = RONDES[S.r].k; else document.documentElement.style.background = '';
    }
    if (k !== sleutel) { bewaar(); sleutel = k; app.innerHTML = f(); }
    if (S && S.fase === 'vraag') document.querySelectorAll('#wacht span').forEach(e => e.classList.toggle('ja', S.ok.includes(e.dataset.id)));
    app.classList.toggle('leidt', !!L); leiderBalk(); balk(); tik();
  }
  const bewaar = () => { const t = $('#tekst'), n = $('#num'), c = $('#code'), m = $('#naam'); if (t) concept.tekst = t.value; if (n) concept.num = +n.value || 0; if (c) concept.code = c.value; if (m) concept.naam = m.value; };
  let voetK = '';
  function leiderBalk() {
    if (!L || !S) { voet.hidden = true; voetK = ''; return; }
    voet.hidden = false; const open = S.ger.some(g => !g.op), t = S.pauze ? 'Speel verder' : S.fase === 'lobby' ? (S.sp.length < 2 ? 'Wacht op de anderen' : 'Begin met spelen') : S.fase === 'menu' ? (open ? 'Kies hierboven een gerecht' : 'Naar de uitslag') : S.fase === 'vraag' ? (S.item.k === 'doe' ? 'Klaar, nu jureren' : 'Nu onthullen') : S.fase === 'uitslag' ? 'Volgende' : 'Nog een keer spelen';
    const uit = (S.fase === 'lobby' && S.sp.length < 2) || (S.fase === 'menu' && open && !S.pauze), k = t + uit; if (k === voetK) return; voetK = k;
    voet.innerHTML = `<div><button class="knop" data-do="${S.fase === 'einde' ? 'opnieuw' : 'verder'}" ${uit ? 'disabled' : ''}>${t}</button><button class="meer" data-do="meer">Meer</button></div>`;
  }
  function balk() {
    const n = $('#net'), p = S && sp(ik.id); if (scherm !== 'spel') { n.textContent = ''; n.style.setProperty('--kleur', 'transparent'); $('#mij').innerHTML = ''; return; }
    const weg = !L && S && Date.now() - laatst > 10000, goed = relays > 0 && !weg;
    n.textContent = !relays ? 'Verbinden…' : weg ? 'Even wachten op de spelleider' : 'Code ' + code; n.style.setProperty('--kleur', goed ? '#7be0a0' : '#ffd34d');
    const h = p ? pop(p) + p.p : ''; if ($('#mij').dataset.h !== h) { $('#mij').dataset.h = h; $('#mij').innerHTML = h; }
    if (!S && zoek && Date.now() - zoek > 8000 && $('#zoektekst')) $('#zoektekst').textContent = relays ? `Geen spel gevonden met code ${code}. Klopt de code, en heeft de spelleider het spel open?` : 'Geen verbinding. Zet wifi even uit en probeer mobiel internet.';
  }
  let vorig = -1, nieuwjaar = Date.now() >= +new Date(2027, 0, 1);
  function tik() {
    if (S && S.fase === 'vraag') { const r = Math.max(0, dl - Date.now()), s = Math.ceil(r / 1000), b = $('#tijd'), t = $('#sec'); if (b) b.style.transform = `scaleX(${Math.min(1, r / S.dur)})`; if (t) t.textContent = s; if (s !== vorig && s <= 5 && s > 0 && !ant) klank.tik(); vorig = s; }
    const a = $('#aftel'); if (a) a.textContent = aftel();
    if (!nieuwjaar && Date.now() >= +new Date(2027, 0, 1)) { nieuwjaar = true; klank.feest(); vuur(30000); vraagDialoog(`<h2>Gelukkig nieuwjaar!</h2><p>Dit vuurwerk mag nog wel. Geef elkaar een hand, een zoen of een oliebol.</p><button class="knop" data-do="sluit">Op 2027</button>`); }
  }
  setInterval(tik, 250);

  // --- dialogen en acties ---
  function vraagDialoog(h) { document.querySelector('dialog')?.remove(); const d = document.createElement('dialog'); d.innerHTML = `<div>${h}</div>`; document.body.append(d); d.addEventListener('close', () => d.remove()); d.showModal(); }
  const sluit = () => document.querySelector('dialog')?.close();
  const antwoord = v => { if (ant || !S || S.fase !== 'vraag') return; ant = { q: S.q, v }; navigator.vibrate && navigator.vibrate(15); klank.plop(); teken(); hoi(); };
  const klem = v => Math.max(S.item.min, Math.min(S.item.max, Math.round(v) || 0));
  const doe = {
    hoed(b) { ik.hat = b.dataset.v; zet('ik', ik); document.querySelectorAll('.hoeden button').forEach(x => x.setAttribute('aria-pressed', x === b)); klank.plop(); },
    eigenaar() { scherm = 'eigenaar'; fout = ''; teken(); scrollTo(0, 0); }, terug() { scherm = 'start'; fout = ''; teken(); scrollTo(0, 0); },
    async hervat(b) { b.disabled = true; try { await leid(await openKluis(lees('ww')), lees('leider')); } catch (e) { scherm = 'eigenaar'; fout = 'Dat lukte niet. Vul je wachtwoord opnieuw in.'; teken(); } },
    verlaat() { verlaat(); }, sluit,
    async kopie() { const t = `Speel je mee? Ga naar ${link()} en vul je naam in. De code is ${code}.`; try { await navigator.clipboard.writeText(t); melding('Gekopieerd. Plak hem in jullie groepsapp.'); } catch (e) { melding('Kopiëren lukt niet. Lees de code gewoon voor.'); } },
    stel(b) { const v = +b.dataset.v; if (b.dataset.k === 'max' && v < S.sp.length) return melding('Er zitten al meer mensen aan tafel.'); L.stel(b.dataset.k, v); },
    weg(b) { const p = sp(b.dataset.v); vraagDialoog(`<h2>${esc(p.naam)} van tafel sturen?</h2><p>Deze persoon kan dan niet meer meedoen aan dit spel.</p><button class="knop" data-do="echtweg" data-v="${p.id}">Ja, verwijderen</button><button class="knop stil" data-do="sluit">Nee, blijf zitten</button>`); },
    echtweg(b) { sluit(); L.weg(b.dataset.v); },
    kies(b) { if (L) L.kies(b.dataset.v); else { concept.kies = { n: S.q, r: b.dataset.v }; b.style.opacity = .6; hoi(); } },
    ant(b) { const k = S.item.k; antwoord(k === 'wie' ? b.dataset.v : +b.dataset.v); },
    plus(b) { const n = $('#num'), v = klem((+n.value || 0) + +b.dataset.v); n.value = v; $('#schuif').value = v; },
    num() { antwoord(klem(+$('#num').value)); },
    verder() { L.knop(); },
    meer() {
      vraagDialoog(`<h2>Code ${code}</h2><div class="qr" style="margin:auto">${qr()}</div>${S.fase === 'lobby' ? '' : `<button class="knop stil" data-do="deur">${L.isOpen() ? 'Deur dicht: geen nieuwe spelers' : 'Deur open: laat nieuwe spelers toe'}</button>`}${S.fase === 'menu' || S.fase === 'uitslag' ? `<button class="knop stil" data-do="pauze">${S.pauze ? 'Speel verder' : 'Oliebollenpauze'}</button>` : ''}${S.fase === 'vraag' || S.fase === 'uitslag' ? '<button class="knop stil" data-do="stopronde">Stop dit gerecht</button>' : ''}${S.fase !== 'lobby' && S.fase !== 'einde' ? '<button class="knop stil" data-do="einde">Naar de uitslag</button>' : ''}${S.fase === 'lobby' ? '' : S.sp.filter(p => p.id !== ik.id).map(p => `<button class="knop stil" data-do="weg" data-v="${p.id}">Verwijder ${esc(p.naam)}</button>`).join('')}<button class="knop stil" data-do="stopspel">Spel sluiten</button><button class="knop" data-do="sluit">Terug naar het spel</button>`);
    },
    deur() { L.deur(!L.isOpen()); sluit(); melding(L.isOpen() ? 'De deur staat open.' : 'De deur is dicht.'); },
    pauze() { sluit(); L.pauze(); }, stopronde() { sluit(); L.stopRonde(); }, einde() { sluit(); L.einde(); }, opnieuw() { L.opnieuw(); },
    stopspel() { vraagDialoog('<h2>Spel sluiten?</h2><p>De code werkt daarna niet meer en de punten zijn weg.</p><button class="knop" data-do="echtstop">Ja, sluiten</button><button class="knop stil" data-do="sluit">Nee, we eten door</button>'); },
    echtstop() { sluit(); stopSpel(); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) doe[b.dataset.do](b); });
  document.addEventListener('input', e => {
    if (e.target.id === 'schuif') $('#num').value = e.target.value; if (e.target.id === 'num') $('#schuif').value = e.target.value;
    if (e.target.id === 'code') { const v = schoon(e.target.value); if (v !== e.target.value) e.target.value = v; }
  });
  document.addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target.id;
    if (f === 'schrijf') { const t = $('#tekst').value.trim(); if (t) { zet('bluf', t); antwoord(t); } return; }
    ik.naam = $('#naam').value.trim().slice(0, 14); zet('ik', ik); if (!ik.naam) return;
    if (f === 'mee') { const c = schoon($('#code').value); if (c.length !== 5) { fout = 'Een code heeft 5 letters.'; bewaar(); return teken(); } doeMee(c); scrollTo(0, 0); }
    if (f === 'open') {
      const b = e.target.querySelector('.knop'), ww = $('#ww').value; b.disabled = true; b.textContent = 'Even het vet verwarmen…';
      let bank; try { bank = await openKluis(ww); } catch (x) { fout = 'Dat wachtwoord klopt niet.'; sleutel = ''; return teken(); }
      zet('ww', ww); fout = ''; await leid(bank); scrollTo(0, 0);
    }
  });
  addEventListener('hashchange', () => { if (scherm === 'start') { concept.code = undefined; sleutel = ''; const c = $('#code'); if (c) c.value = ''; bewaar(); concept.code = undefined; app.innerHTML = start(); } });

  // Na herladen: meteen terug aan tafel.
  const ses = lees('sessie', null), h = schoon(decodeURIComponent(location.hash.slice(1)));
  if (ses && ses.code && ik.naam && (!h || h === ses.code)) doeMee(ses.code); else teken();
}
