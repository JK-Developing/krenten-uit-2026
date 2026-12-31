// Alle tekeningen: oliebollen, de kraam, icoontjes en het vuurwerk.
const HOEDEN = ['feestmuts', 'hoge hoed', 'bril', 'strik', 'snor', 'aureool', 'zweetband', 'sjaal'];
const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
const hash = t => [...String(t)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) | 0;

function klodder(r, cx, cy, R, n, ruw, plat = 1) {
  const p = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, d = R * (1 - ruw / 2 + r() * ruw); return [cx + Math.cos(a) * d, cy + Math.sin(a) * d * plat]; });
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], f = q => q.map(v => v.toFixed(1)).join(' ');
  return 'M' + f(m(p[n - 1], p[0])) + p.map((q, i) => 'Q' + f(q) + ' ' + f(m(q, p[(i + 1) % n]))).join('') + 'Z';
}
const hoed = {
  'feestmuts': '<path d="M33 27 55 -4 66 25Q49 33 33 27Z" fill="#dc2f1f"/><path d="M41 16 60 10 62 16 37 22Z" fill="#fff"/><circle cx="55" cy="-3" r="5" fill="#ffd34d"/>',
  'hoge hoed': '<path d="M35 1H65L63 24H37Z" fill="#2a1512"/><path d="M36.500 16H63.500L63 23H37Z" fill="#dc2f1f"/><path d="M26 23Q50 31 74 23L73 28Q50 36 27 28Z" fill="#2a1512"/>',
  'bril': '<g fill="#fff8" stroke="#2a1512" stroke-width="2.600"><circle cx="39" cy="53" r="10"/><circle cx="62" cy="53" r="10"/><path d="M49 52Q50.500 50 52 52M29 51 19 47M72 51 81 47" fill="none"/></g>',
  'strik': '<path d="M50 87 32 78Q29 88 33 97ZM50 87 68 78Q71 88 67 97Z" fill="#dc2f1f"/><circle cx="50" cy="87.500" r="5" fill="#a51a0d"/>',
  'snor': '<path d="M50 63Q41 58 34 65 29 69 25 64 27 75 38 73 47 72 50 66 53 72 62 73 73 75 75 64 71 69 66 65 59 58 50 63Z" fill="#2a1512"/>',
  'aureool': '<ellipse cx="50" cy="9" rx="21" ry="6" fill="none" stroke="#ffd34d" stroke-width="4.500"/>',
  'zweetband': '<path d="M18 38Q50 25 83 38L82 46Q50 34 18 46Z" fill="#fff"/><path d="M18 40.500Q50 28 82.500 40.500L82.300 43.500Q50 31.500 18 43.500Z" fill="#dc2f1f"/>',
  'sjaal': '<path d="M18 73Q50 92 82 73L82 82Q50 101 18 82Z" fill="#14808f"/><path d="M62 85 73 82 77 102 66 104Z" fill="#0f6673"/>',
  'kroon': '<path d="M29 25 26 3 39 13 50 -3 61 13 74 3 71 25Q50 33 29 25Z" fill="#ffd34d"/><circle cx="50" cy="19" r="3.500" fill="#dc2f1f"/><circle cx="37" cy="17" r="2.500" fill="#14808f"/><circle cx="63" cy="17" r="2.500" fill="#14808f"/>'
};
// Een oliebol met gezicht. krenten = hoeveel krentjes er te zien zijn (max 24).
function bol({ id = 'x', hat = '', krenten = 3, mond = 'blij', extra = '' } = {}) {
  const r = rng(hash(id)), lijf = klodder(r, 50, 57, 37, 11, .13), suiker = klodder(r, 47, 30, 23, 9, .4, .5);
  let k = '';
  for (let i = 0, n = Math.min(24, Math.max(0, krenten)); i < n; i++) {
    const a = i * 2.4 + r(), d = (i > 15 ? 13 : 23) + r() * 9, x = 50 + Math.cos(a) * d, y = 59 + Math.sin(a) * d * .92;
    k += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.600" ry="2.800" transform="rotate(${r() * 180 | 0} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#3b1426"/>`;
  }
  const m = { blij: '<path d="M41 65Q50 76 60 65Q50 69 41 65Z" fill="#5a1d10"/>', oei: '<ellipse cx="50" cy="69" rx="4.500" ry="5.500" fill="#5a1d10"/>', recht: '<path d="M43 68H58" stroke="#5a1d10" stroke-width="3" stroke-linecap="round"/>' }[mond];
  return `<svg viewBox="0 -10 100 116" aria-hidden="true"><ellipse cx="51" cy="96" rx="33" ry="6" fill="#0003"/><path d="${lijf}" fill="url(#deeg)"/><path d="${suiker}" fill="#fffaf3" opacity=".93"/>${k}<circle cx="39" cy="53" r="6.200" fill="#fff"/><circle cx="62" cy="53" r="6.200" fill="#fff"/><circle cx="40.500" cy="54" r="3.200" fill="#2a1512"/><circle cx="63.500" cy="54" r="3.200" fill="#2a1512"/>${m}${hoed[hat] || ''}${extra ? hoed[extra] : ''}</svg>`;
}
function luifel() {
  let s = '';
  for (let i = 0; i < 20; i++) s += `<path d="M${i * 20} 0h20v20a10 12 0 0 1-20 0z" fill="${i % 2 ? '#fffaf3' : '#dc2f1f'}"/>`;
  return `<svg viewBox="0 0 400 34" preserveAspectRatio="none">${s}<path d="M0 0H400V5H0Z" fill="#0002"/></svg>`;
}
function kraam() {
  const r = rng(26);
  const knal = (x, y, R, c, n = 12) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, X = Math.cos(a), Y = Math.sin(a); return `<path d="M${x + X * R * .35} ${y + Y * R * .35}L${x + X * R} ${y + Y * R}" stroke="${c}" stroke-width="3" stroke-linecap="round"/><circle cx="${x + X * R * 1.2}" cy="${y + Y * R * 1.2}" r="2.200" fill="${c}"/>`; }).join('');
  const sterren = Array.from({ length: 26 }, () => `<circle cx="${r() * 400 | 0}" cy="${r() * 130 | 0}" r="${(.8 + r()).toFixed(1)}" fill="#fff" opacity=".7"/>`).join('');
  const zet = (o, x, y, b) => bol(o).replace('<svg ', `<svg x="${x}" y="${y}" width="${b}" height="${b * 1.16}" `);
  let doek = '';
  for (let i = 0; i < 9; i++) { const a = 60 + i * 280 / 9, b = 32 + i * 336 / 9, w = 336 / 9; doek += `<path d="M${a} 92H${a + 280 / 9}L${b + w} 142a${w / 2} 13 0 0 1-${w} 0Z" fill="${i % 2 ? '#fffaf3' : '#dc2f1f'}"/><path d="M${b} 142a${w / 2} 13 0 0 0 ${w} 0Z" fill="#0000001c"/>`; }
  const lamp = Array.from({ length: 9 }, (_, i) => { const x = 58 + i * 35.5, y = 160 + Math.sin(i / 8 * 3.14) * 12; return `<circle cx="${x}" cy="${y + 6}" r="5" fill="${['#ffd34d', '#ff8f7d', '#fff'][i % 3]}"/>`; }).join('');
  return `<svg viewBox="0 0 400 340" role="img" aria-label="Een oliebollenkraam in de oudejaarsnacht"><path d="M0 0H400V340H0Z" fill="url(#nacht)"/>${sterren}
  ${knal(76, 46, 27, '#ffd34d')}${knal(322, 40, 32, '#ff8f7d', 14)}${knal(214, 30, 19, '#fffaf3', 10)}
  <path d="M0 262V214h22v-20l14-14 14 14v14h26v-30h32v50h184v-44l22-20 22 20v24h30v-14h34v68Z" fill="#0a3b48"/><path d="M340 194v-46l7-22 7 22v46Z" fill="#0a3b48"/><path d="M343 118h8M347 113v12" stroke="#0a3b48" stroke-width="2.500"/>
  <g fill="#ffd34d" opacity=".85"><path d="M31 214h9v11h-9zM84 196h8v11h-8zM318 210h8v11h-8z"/></g>
  <path d="M0 300Q200 286 400 300V340H0Z" fill="#fffaf3"/>
  <path d="M46 140H354V304H46Z" fill="#7d2416"/><path d="M46 140H354V166H46Z" fill="#0003"/><path d="M58 152H342V236H58Z" fill="#ffe3a6"/><path d="M58 152H342V176Q200 190 58 176Z" fill="#0002"/>
  <path d="M58 162Q200 190 342 162" fill="none" stroke="#2a1512" stroke-width="2"/>${lamp}
  ${zet({ id: 'a', krenten: 5, hat: 'hoge hoed' }, 76, 172, 62)}${zet({ id: 'c', krenten: 4, hat: 'aureool' }, 264, 170, 62)}${zet({ id: 'top', krenten: 6, hat: 'feestmuts' }, 160, 148, 82)}${zet({ id: 'd', krenten: 5, hat: 'bril' }, 120, 184, 58)}${zet({ id: 'e', krenten: 3, hat: 'snor' }, 224, 184, 58)}
  <path d="M36 236H364L358 252H42Z" fill="#fffaf3"/><path d="M42 252H358V304H42Z" fill="#dc2f1f"/><path d="M42 252H358V260H42Z" fill="#0002"/>
  <path d="M126 258H274V298H126Z" fill="#2a1512" transform="rotate(-1.500 200 278)"/><text x="200" y="286" text-anchor="middle" font-family="Titan" font-size="24" fill="#fffaf3" transform="rotate(-1.500 200 278)">2 voor 12</text>
  ${doek}<path d="M58 88H342V96H58Z" fill="#a51a0d"/></svg>`;
}
const ic = d => `<svg viewBox="0 0 60 60" aria-hidden="true">${d}</svg>`;
const ICOON = {
  nieuws: ic('<path d="M8 12H46V50H14Q8 50 8 44Z" fill="#fffaf3"/><path d="M46 22h7v22q0 6-6 6h-3z" fill="#e5cdb8"/><path d="M14 18H40V24H14Z" fill="#dc2f1f"/><path d="M14 30H25V42H14Z" fill="#14808f"/><path d="M29 31H40M29 36H40M29 41H40" stroke="#2a1512" stroke-width="2.500"/>'),
  geloof: ic('<path d="M30 16Q18 8 6 13V47Q18 43 30 50 42 43 54 47V13Q42 8 30 16Z" fill="#fffaf3"/><path d="M30 16Q42 8 54 13V47Q42 43 30 50Z" fill="#ead3c0"/><path d="M38 9V38L42 33 46 37V10Z" fill="#dc2f1f"/><path d="M18 20V36M12 25H24" stroke="#2a1512" stroke-width="3"/>'),
  synode: ic('<path d="M12 54V30L30 17 48 30V54Z" fill="#fffaf3"/><path d="M24 26V12L30 2 36 12V26L30 20Z" fill="#fffaf3"/><path d="M7 33 30 15 53 33 50 37 30 21 10 37Z" fill="#dc2f1f"/><path d="M25 54V42a5 5 0 0 1 10 0V54Z" fill="#2a1512"/><path d="M30 22 33 28 28 33 32 38" fill="none" stroke="#2a1512" stroke-width="2"/>'),
  lopen: ic('<path d="M6 34Q8 22 16 24 22 32 31 27L38 33Q45 37 53 39 56 46 52 48H9Q5 44 6 34Z" fill="#dc2f1f"/><path d="M5 46H55Q56 53 50 53H11Q5 53 5 46Z" fill="#fffaf3"/><path d="M24 33 30 29M29 36 35 32" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M2 16H16M6 9H24" stroke="#ffd34d" stroke-width="3" stroke-linecap="round"/>'),
  dieren: ic('<path d="M14 20Q4 14 6 32 10 38 16 34ZM46 20Q56 14 54 32 50 38 44 34Z" fill="#96531a"/><path d="M30 10Q48 10 47 32 46 52 30 52 14 52 13 32 12 10 30 10Z" fill="#fffaf3"/><path d="M34 11Q48 12 47 30 36 30 34 11Z" fill="#cf8430"/><circle cx="23" cy="29" r="3" fill="#2a1512"/><circle cx="38" cy="29" r="3" fill="#2a1512"/><path d="M25 37Q30 34 35 37 33 42 30 42 27 42 25 37Z" fill="#2a1512"/><path d="M27 45h7v6q-3.500 4-7 0Z" fill="#ff8f7d"/>'),
  school: ic('<path d="M5 8H55V42H5Z" fill="#96531a"/><path d="M9 12H51V38H9Z" fill="#22463a"/><path d="M15 26 20 18 25 26M17 23H23M31 18V26M31 22Q37 20 37 24 37 27 31 26" stroke="#fffaf3" stroke-width="2.500" fill="none"/><path d="M14 33H34" stroke="#ffd34d" stroke-width="2.500"/><path d="M15 42 9 56M45 42 51 56" stroke="#96531a" stroke-width="4"/>'),
  regio: ic('<path d="M0 44Q15 38 30 44T60 44V60H0Z" fill="#5fc1d1"/><path d="M10 42V24H50V42Z" fill="#fffaf3"/><path d="M6 25 16 12H44L54 25Z" fill="#dc2f1f"/><path d="M27 12V5H33V12Z" fill="#fffaf3"/><path d="M16 29h5v7h-5zM39 29h5v7h-5zM27 29h6v13h-6z" fill="#2a1512"/><path d="M4 52Q12 48 20 52M34 53Q42 49 50 53" stroke="#fff" stroke-width="2.500" fill="none"/>'),
  bluf: ic('<path d="M6 14Q30 24 54 14 56 44 30 52 4 44 6 14Z" fill="#fffaf3"/><path d="M30 19Q44 19 54 14 56 44 30 52Z" fill="#ffb3a7"/><path d="M14 28Q19 23 24 28 19 31 14 28ZM36 28Q41 23 46 28 41 31 36 28Z" fill="#2a1512"/><path d="M19 38Q30 48 41 36" stroke="#2a1512" stroke-width="3" fill="none" stroke-linecap="round"/>'),
  wie: ic('<circle cx="17" cy="24" r="10" fill="#cf8430"/><circle cx="43" cy="24" r="10" fill="#cf8430"/><circle cx="30" cy="20" r="13" fill="#eeb35b"/><path d="M8 54Q10 36 30 36T52 54Z" fill="#dc2f1f"/><path d="M26 17Q26 12 31 13 36 15 32 20 30 21 30 24" stroke="#2a1512" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="30" cy="28.500" r="2" fill="#2a1512"/>'),
  doe: ic('<path d="M20 6H40V28Q40 36 30 36T20 28Z" fill="#fffaf3"/><path d="M20 14H40M20 21H40" stroke="#2a1512" stroke-width="2.500"/><path d="M14 24V28Q14 42 30 42T46 28V24" stroke="#ffd34d" stroke-width="4" fill="none"/><path d="M30 42V54M19 55H41" stroke="#ffd34d" stroke-width="4"/>'),
  memes: ic('<path d="M5 9H55V51H5Z" fill="#fffaf3"/><path d="M9 13H51V47H9Z" fill="#7fd8e6"/><circle cx="30" cy="31" r="13" fill="#eeb35b"/><path d="M19 26H28V31H20ZM32 26H41V30L33 31Z" fill="#2a1512"/><path d="M28 27H32" stroke="#2a1512" stroke-width="2"/><path d="M24 36Q31 42 37 35" stroke="#2a1512" stroke-width="2.500" fill="none"/><path d="M13 17H47M16 45H44" stroke="#fff" stroke-width="3.500"/>')
};
// Eigen tekeningen voor de memeronde.
const PRENTEN = (() => {
  const zet = (o, x, y, b) => bol(o).replace('<svg ', `<svg x="${x}" y="${y}" width="${b}" height="${b * 1.16}" `), doek = (d, l) => `<svg viewBox="0 0 360 230" role="img" aria-label="${l}">${d}</svg>`;
  const ping = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-13 24-20 29-6 29ZM13 24 20 29 6 29Z" fill="#f08a24"/><path d="M0-34Q17-34 17-10 22 14 14 26H-14Q-22 14-17-10-17-34 0-34Z" fill="#1b2430"/><path d="M-17-6Q-31 8-24 18L-15 8ZM17-6Q31 8 24 18L15 8Z" fill="#1b2430"/><path d="M-9-12Q0-6 9-12 14 12 8 24H-8Q-14 12-9-12Z" fill="#fff" opacity="var(--v,1)"/></g>`;
  return {
    pinguin: doek(`<path d="M0 0H360V230H0Z" fill="#bfe3ec"/><path d="M0 130 60 62 104 110 170 34 232 108 284 66 360 134V160H0Z" fill="#7fb4c6"/><path d="M170 34 196 65 178 62 166 74 150 57ZM60 62 76 80 62 78 48 76ZM284 66 304 84 286 82 270 78Z" fill="#fff"/><path d="M0 142Q180 118 360 142V230H0Z" fill="#fff"/><path d="M196 160Q190 180 150 200 110 216 74 220" stroke="#cfe3ea" stroke-width="7" fill="none" stroke-dasharray="3 12" stroke-linecap="round"/><g style="--v:0">${ping(198, 142, .62)}</g>${ping(36, 196, .95)}${ping(82, 206, 1)}${ping(292, 200, 1)}${ping(332, 188, .9)}${ping(250, 210, .85)}`, 'Een pinguïn loopt in zijn eentje bij de groep vandaan, richting de bergen'),
    laatste: doek(`<path d="M0 0H360V230H0Z" fill="#14687a"/><path d="M0 150H360V230H0Z" fill="#96531a"/><path d="M0 150H360V158H0Z" fill="#0002"/><ellipse cx="180" cy="188" rx="104" ry="24" fill="#fffaf3"/><ellipse cx="180" cy="185" rx="78" ry="16" fill="#e5cdb8"/>${zet({ id: 'top', krenten: 6, mond: 'oei' }, 128, 74, 104)}<path d="M-6 96Q50 88 88 118 98 128 84 130L64 128 92 142Q96 152 82 150L44 142Q20 146-6 142Z" fill="#f2c39b"/><path d="M-6 88 22 90V150H-6Z" fill="#dc2f1f"/><path d="M366 86Q310 80 274 112 264 122 278 124L298 121 270 138Q268 148 282 145L318 136Q340 140 366 136Z" fill="#b9794d"/><path d="M366 78 338 81V142H366Z" fill="#ffd34d"/>`, 'De laatste oliebol op de schaal, met van twee kanten een grijpende hand'),
    vergadering: doek(`<path d="M0 0H360V230H0Z" fill="#6b1f45"/><circle cx="180" cy="34" r="22" fill="#fffaf3"/><path d="M180 34V20M180 34 171 27" stroke="#2a1512" stroke-width="3.500" stroke-linecap="round"/>${zet({ id: 'v1', krenten: 5, hat: 'bril', mond: 'recht' }, 14, 62, 86)}${zet({ id: 'v2', krenten: 4, hat: 'snor', mond: 'recht' }, 96, 54, 86)}${zet({ id: 'v3', krenten: 6, hat: 'hoge hoed', mond: 'oei' }, 178, 54, 86)}${zet({ id: 'v4', krenten: 3, hat: 'aureool', mond: 'blij' }, 260, 62, 86)}<path d="M0 150H360V230H0Z" fill="#96531a"/><path d="M0 150H360V159H0Z" fill="#cf8430"/>${[48, 130, 214, 296].map((x, i) => `<path d="M${x} 166h24v16q0 8-8 8h-8q-8 0-8-8z" fill="#fffaf3"/><path d="M${x + 24} 170q9 0 8 6t-9 6" stroke="#fffaf3" stroke-width="3" fill="none"/>${i == 1 ? '' : `<ellipse cx="${x + 12}" cy="167" rx="11" ry="2.500" fill="#3b1426"/>`}`).join('')}<path d="M150 196h64v26h-64z" fill="#fffaf3" transform="rotate(-4 180 208)"/><path d="M158 204h46M158 210h40M158 216h44" stroke="#2a1512" stroke-width="1.800" transform="rotate(-4 180 208)"/>`, 'Vier oliebollen in een vergadering die al veel te lang duurt')
  };
})();
const vuur = (() => {
  let deel = [], tot = 0, bezig = 0;
  const cv = document.getElementById('vuurwerk'), c = cv.getContext('2d');
  function loop() {
    const w = innerWidth, h = innerHeight; c.clearRect(0, 0, w, h);
    if (Date.now() < tot && Math.random() < .045) {
      const x = w * (.15 + Math.random() * .7), y = h * (.12 + Math.random() * .4), k = ['#ffd34d', '#ff8f7d', '#fffaf3', '#7fd8e6'][Math.random() * 4 | 0];
      for (let i = 0; i < 44; i++) { const a = Math.random() * 6.283, v = 1 + Math.random() * 3.6; deel.push({ x, y, u: Math.cos(a) * v, v: Math.sin(a) * v, l: 1, k }); }
    }
    deel = deel.filter(p => (p.l -= .014) > 0);
    for (const p of deel) { p.x += p.u; p.y += p.v; p.v += .035; p.u *= .985; c.globalAlpha = p.l; c.fillStyle = p.k; c.beginPath(); c.arc(p.x, p.y, 2.600, 0, 7); c.fill(); }
    if (deel.length || Date.now() < tot) requestAnimationFrame(loop); else { bezig = 0; cv.hidden = true; }
  }
  return ms => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    tot = Math.max(tot, Date.now() + ms); if (bezig) return; bezig = 1;
    const d = Math.min(2, devicePixelRatio || 1); cv.hidden = false; cv.width = innerWidth * d; cv.height = innerHeight * d; c.setTransform(d, 0, 0, d, 0, 0); loop();
  };
})();
