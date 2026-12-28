

window.SPORKOBLING = (M_) => {
if (!window.SPOR) return;
const { sjekk, lesTall, normaliser, mtex, visTilbake, lyd, avgjør } = M_;
let O = null; const synk = () => (O = M_.O());
const css = document.createElement('style');
css.textContent = `#spor{margin-top:12px;display:flex;flex-direction:column;gap:10px}
#spor .boks{background:#101a22;border:1px solid var(--line);border-radius:12px;padding:12px}
#spor .katex{color:var(--ink)}#spor table{border-collapse:collapse;width:100%;font-family:var(--mono)}
#spor td{text-align:center;padding:10px 4px}#spor td:last-child{border-left:1px solid var(--mute)}#spor tr.valgt{background:#16303a}
#spor canvas{width:100%;height:280px;background:#0a0f13;border:1px solid #33424e;border-radius:10px;touch-action:none}
#spor .ja{color:var(--mx)}#spor .nei{color:var(--err)}`;
document.head.appendChild(css);
const KJEDE = ['grenseverdi', 'integral', 'differensiallikning'];  
const data = () => synk() && O.opg && O.plan && SPOR[O.opg.id];
const prøve = () => O.modus === 'formørkelse' || O.modus === 'utprøving';
function vert() { let v = document.getElementById('spor'); if (!v) { v = document.createElement('div'); v.id = 'spor'; document.getElementById('hint').before(v); } return v; }
function boks(h) { const d = document.createElement('div'); d.className = 'boks'; d.innerHTML = h || ''; vert().appendChild(d); setTimeout(() => d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 30); return d; }
function knapp(d, tekst, f, kl = '') { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + kl; b.style.margin = '4px 6px 0 0'; b.textContent = tekst; b.onclick = f; d.appendChild(b); return b; }
const hjulpet = () => { O.hint = Math.max(O.hint, 1); };

 
function vurder(c, s) {
  if (!s.trim()) return 'ugyldig';
  if (c.type === 'rad') {
    const d = s.split(/;|\s+/).filter(Boolean).map(t => lesTall(t)); if (d.length !== c.a.length || d.some(t => !t || t.v === undefined || !isFinite(t.v))) return 'ugyldig';
    const v = d.map(t => t.v), i = c.a.findIndex(a => Math.abs(a) > 1e-9), k = v[i] / c.a[i];
    return Math.abs(k) > 1e-9 && v.every((x, j) => Math.abs(x - k * c.a[j]) < 1e-6 * Math.max(1, Math.abs(x))) ? 'ok' : 'feil';
  }
  if (c.type === 'uttrykk') return uttrykk(c, s);
  const r = sjekk({ type: c.type, fasit: c.a, antiderivert: c.anti, toleranse: c.tol, ordnet: c.ordnet, ikkeForkort: true }, s);
  return r.status === 'ok' || r.status === 'delvis' ? 'ok' : r.status === 'ugyldig' ? 'ugyldig' : 'feil';
}
const PUNKTER = [-7.3, -5.1, -3.4, -2.31, -1.17, -0.77, -0.43, -0.21, -0.07, 0.07, 0.13, 0.29, 0.43, 0.57, 0.71, 0.81, 0.93, 1.07, 1.3, 1.53, 1.91, 2.27, 2.7, 3.11, 4.1, 5.3, 8.9];
function uttrykk(c, s) {
  let u, f;
  try { u = math.parse(normaliser(c.anti ? s.replace(/\s*\+\s*[CcK]\s*$/, '') : s)).compile(); f = math.parse(c.a).compile(); } catch { return 'ugyldig'; }
  const ev = (g, x) => { try { const v = g.evaluate({ x }); if (typeof v === 'number') return v; return v && typeof v.re === 'number' && Math.abs(v.im) < 1e-9 ? v.re : NaN; } catch (e) { if (/Undefined symbol/.test(e.message)) throw e; return NaN; } };
  const D = (g, x) => { const h = 1e-6; return (ev(g, x + h) - ev(g, x - h)) / (2 * h); };
  let n = 0;
  try {
    for (const x of PUNKTER) {
      const a = c.anti ? D(f, x) : ev(f, x); if (!isFinite(a)) continue;
      const b = c.anti ? D(u, x) : ev(u, x); if (!isFinite(b)) { if (c.anti) continue; return 'feil'; }
      if (Math.abs(a - b) > (c.anti ? 1e-4 : 1e-6) * Math.max(1, Math.abs(a))) return 'feil';
      n++;
    }
  } catch { return 'ugyldig'; }
  return n >= 3 ? 'ok' : 'feil';
}
function spør(tittel, c, ferdig) {
  const d = boks(`<div class="sek mono">${tittel}</div><div>${mtex(c.q)}</div>`);
  const w = document.createElement('div'); w.className = 'inn';
  const inn = document.createElement('input'); inn.autocomplete = 'off'; inn.autocapitalize = 'off'; inn.spellcheck = false; inn.setAttribute('aria-label', 'Mellomsvar'); w.appendChild(inn); d.appendChild(w);
  const t = document.createElement('div'); t.className = 'taster';
  for (const k of c.type === 'uttrykk' ? ['x', '^', '(', ')', '/', '-', '√(', 'π', 'e^', 'ln(', 'sin(', 'cos('] : ['-', '/', ';', '√(', 'π', 'e^']) knapp(t, k, () => { const p = inn.selectionStart ?? inn.value.length; inn.value = inn.value.slice(0, p) + k + inn.value.slice(inn.selectionEnd ?? p); inn.focus(); inn.selectionStart = inn.selectionEnd = p + k.length; });
  t.querySelectorAll('button').forEach(b => b.className = ''); d.appendChild(t);
  const m = document.createElement('div'); d.appendChild(m);
  const rad = document.createElement('div'); d.appendChild(rad);
  const slutt = (ok, s) => { rad.remove(); t.remove(); inn.disabled = true; m.innerHTML = ok ? '<span class="ja">✓ Riktig så langt.</span>' : '<span class="nei">Ikke helt her.</span>'; ferdig(ok, d); };
  const sjekkNå = () => { const r = vurder(c, inn.value); if (r === 'ugyldig') { m.textContent = c.type === 'rad' ? `Skriv ${c.a.length} tall skilt med semikolon.` : 'Jeg klarte ikke å lese det. Dette teller ikke som feil.'; return; } slutt(r === 'ok', inn.value); };
  knapp(rad, 'Sjekk', sjekkNå, 'cy'); knapp(rad, 'Vet ikke', () => slutt(false));
  inn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); sjekkNå(); } });
}

 
function spor(e) {
  hjulpet(); const cps = e.c.slice(0, -1), halver = KJEDE.includes(e.m); let n = 0;
  const funnet = (i) => {
    const d = boks(i < cps.length
      ? `<b class="nei">Her glapp det.</b><div>${mtex(cps[i].q)}</div><div>${mtex(cps[i].why)}</div>`
      : `<b class="ja">Mellomregningene dine stemmer.</b><div>Feilen ligger i siste steget: ${mtex(e.c[e.c.length - 1].q)}</div>`);
    d.insertAdjacentHTML('beforeend', '<div class="sek">Rett opp herfra og skriv svaret på nytt. Stjernen får halv uttelling.</div>');
    const i2 = document.getElementById('svarInn'); if (i2) i2.value = '';
  };
  const neste = (lo, hi) => {
    if (lo >= hi) return funnet(lo);
    const m = halver ? (lo + hi) >> 1 : lo;
    spør(`sporspørsmål ${++n} · hva fikk du her?`, cps[m], (ok, d) => ok ? neste(m + 1, hi) : halver ? neste(lo, m) : funnet(m));
    const d = vert().lastElementChild;
    knapp(d, 'Jeg brukte en annen metode', () => { d.querySelectorAll('button,input').forEach(b => b.disabled = true);
      boks('<b>Sammenlign linje for linje</b>' + cps.map(c => `<div>${mtex(c.q)}<br>${mtex(c.why)}</div>`).join('<hr style="border:0;border-top:1px solid var(--line)">')); });
  };
  neste(0, cps.length);
}
function stegForSteg(e) {
  hjulpet(); const cps = e.c.slice(0, -1);
  const neste = i => { if (i >= cps.length) { boks(`<b class="ja">Da mangler bare sluttsvaret.</b><div>${mtex(e.c[e.c.length - 1].q)} Skriv det i svarfeltet øverst.</div>`); return; }
    spør(`steg ${i + 1} av ${cps.length}`, cps[i], (ok, d) => { if (!ok) d.insertAdjacentHTML('beforeend', `<div>${mtex(cps[i].why)}</div>`); neste(i + 1); }); };
  neste(0);
}

 
function brett(sys) {
  hjulpet();
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a || 1n; };
  const Q = (p, q = 1n) => { if (q < 0n) { p = -p; q = -q; } const g = gcd(p, q); return [p / g, q / g]; };
  const les = s => { const m = String(s).trim().replace(/−/g, '-').replace(/,/g, '.').match(/^(-?)(\d+)(?:\.(\d+))?(?:\/(\d+))?$/); if (!m || m[4] === '0') return null;
    const des = m[3] || ''; return Q((m[1] ? -1n : 1n) * BigInt(m[2] + des), 10n ** BigInt(des.length) * BigInt(m[4] || 1)); };
  const vis = ([p, q]) => (q === 1n ? String(p) : `${p}/${q}`).replace('-', '−');
  const start = sys.M.map(r => r.map(les)); if (start.some(r => r.some(v => !v))) return;
  let M = start.map(r => [...r]), a = null, b = null; const logg = [];
  const d = boks('');
  const tegn = melding => {
    d.innerHTML = `<b>Matrisebrett</b><div class="sek">Trykk raden du vil endre, så raden du vil bruke. Kolonner: ${sys.navn.join(', ')} | høyre side</div>`;
    const tb = document.createElement('table');
    M.forEach((r, i) => { const tr = document.createElement('tr'); if (i === a || i === b) tr.className = 'valgt';
      tr.innerHTML = `<td class="sek">R${i + 1}</td>` + r.map(v => `<td>${vis(v)}</td>`).join('');
      tr.onclick = () => { if (a === null) a = i; else if (i === a) a = b = null; else b = i; tegn(); }; tb.appendChild(tr); });
    d.appendChild(tb);
    if (logg.length) d.insertAdjacentHTML('beforeend', `<div class="sek mono">${logg.slice(-6).join('<br>')}</div>`);
    if (melding) d.insertAdjacentHTML('beforeend', `<div class="nei">${melding}</div>`);
    if (a !== null) {
      const w = document.createElement('div'); w.className = 'inn';
      w.innerHTML = `<input autocomplete="off" aria-label="Faktor k" placeholder="k, f.eks. -2 eller 1/3">`; const inn = w.firstChild; d.appendChild(w);
      const k = () => { const v = les(inn.value); if (!v) tegn('Skriv k som heltall eller brøk.'); return v; };
      knapp(d, '- (minus)', () => { inn.value = inn.value.startsWith('-') ? inn.value.slice(1) : '-' + inn.value; inn.focus(); });
      if (b !== null) knapp(d, `R${a + 1} + k·R${b + 1}`, () => { const v = k(); if (!v) return; M[a] = M[a].map((x, j) => Q(x[0] * v[1] * M[b][j][1] + v[0] * M[b][j][0] * x[1], x[1] * v[1] * M[b][j][1])); logg.push(`R${a + 1} + (${vis(v)})·R${b + 1}`); a = b = null; tegn(); }, 'pri');
      if (b !== null) knapp(d, 'Bytt radene', () => { [M[a], M[b]] = [M[b], M[a]]; logg.push(`R${a + 1} ↔ R${b + 1}`); a = b = null; tegn(); });
      knapp(d, `k·R${a + 1}`, () => { const v = k(); if (!v) return; if (!v[0]) return tegn('k kan ikke være 0.'); M[a] = M[a].map(x => Q(x[0] * v[0], x[1] * v[1])); logg.push(`(${vis(v)})·R${a + 1}`); a = b = null; tegn(); });
    }
    knapp(d, 'Start på nytt', () => { M = start.map(r => [...r]); a = b = null; logg.length = 0; tegn(); });
  };
  tegn();
}
function kladd() {
  const gammel = document.getElementById('kladd'); if (gammel) { gammel.remove(); return; }
  const d = boks(''); d.id = 'kladd'; const c = document.createElement('canvas'); d.appendChild(c);
  c.width = c.clientWidth * 2; c.height = 560; let p = null;
  const xy = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
  c.onpointerdown = e => { p = xy(e); c.setPointerCapture(e.pointerId); }; c.onpointerup = c.onpointercancel = () => p = null;
  c.onpointermove = e => { if (!p) return; const g = c.getContext('2d'), n = xy(e); g.strokeStyle = '#f2f5f7'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(...p); g.lineTo(...n); g.stroke(); p = n; };
  knapp(d, 'Tøm arket', () => c.width = c.width);
}

 
M_.byttKnapper(gmlKnapper => function (fase) {
  gmlKnapper(fase);
  if (fase !== 'svar') return;
  synk(); document.getElementById('spor')?.remove(); O.sporTilbudt = false;
  const e = data(), rad = document.getElementById('knapper'), før = rad.querySelector('.sek');
  const ny = (t, f) => { const b = knapp(rad, t, () => { synk(); if (!O.ferdig) { document.getElementById('tilbake').className = ''; f(b); } }); b.style.margin = '0'; rad.insertBefore(b, før); return b; };
  if (e && !prøve()) ny('Steg for steg', b => { b.disabled = true; stegForSteg(e); });
  if (e?.sys && !prøve()) ny('Matrisebrett', b => { b.disabled = true; brett(e.sys); });
  ny('Kladdeark', kladd);
  if (e) document.getElementById('hKilde').textContent += ' · ✎ papir';
});
M_.byttSvar(gmlSvar => function () {
  const e = data(), s = document.getElementById('svarInn');
  if (!e || !s || O.ferdig || O.sporTilbudt || prøve() || e.c.length < 2) return gmlSvar();
  let res; try { res = sjekk(O.opg, s.value); } catch { return gmlSvar(); }
  if (!(res.status === 'feil' || (res.status === 'nesten' && O.nestenBrukt))) return gmlSvar();
  O.sporTilbudt = true; O.forsøk++; lyd('feil');
  visTilbake('nesten', `${res.melding ? mtex(res.melding) + ' ' : ''}Vil du finne linja der det gikk galt, uten å se løsningen?<br>`, 'Ikke riktig ennå', true);
  const tb = document.getElementById('tilbake');
  knapp(tb, 'Finn hvor det glapp', () => { if (synk().ferdig) return; tb.className = ''; spor(e); }, 'pri');
  knapp(tb, 'Prøv igjen selv', () => { tb.className = ''; s.focus(); });
  knapp(tb, 'Vis løsning', () => avgjør(false, res));
});
window.__spor = { vurder, data };
};
