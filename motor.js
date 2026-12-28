 
{
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DAG = 864e5;
const now = () => Date.now();
const iDag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const ukeNr = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7); const w1 = new Date(d.getFullYear(), 0, 4); return d.getFullYear() + '-' + (1 + Math.round(((d - w1) / DAG - 3 + (w1.getDay() + 6) % 7) / 7)); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const redusert = matchMedia('(prefers-reduced-motion: reduce)');

 
function rng(seed = (Math.random() * 2 ** 32) >>> 0) {
  let a = seed >>> 0;
  const f = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  return { f, int: (lo, hi) => lo + Math.floor(f() * (hi - lo + 1)), pick: (arr) => arr[Math.floor(f() * arr.length)], sign: () => f() < .5 ? -1 : 1, chance: (p) => f() < p,
    shuffle(arr) { const b = [...arr]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; } };
}
const R = rng();

 
function mtex(s) {  
  s = String(s); if (!s.includes('$') && /\\(frac|sqrt|varepsilon|delta|infty|cdot|mathbb|pi|left|min|max|sin|cos|ln)\b/.test(s)) s = `$${s}$`;  
  const ut = []; const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g; let i = 0, m;
  while ((m = re.exec(s))) { ut.push(esc(s.slice(i, m.index)));
    const tex = m[1] ?? m[2]; try { ut.push(window.katex ? katex.renderToString(tex, { displayMode: !!m[1], throwOnError: false }) : esc(tex)); } catch { ut.push(esc(tex)); }
    i = re.lastIndex; }
  ut.push(esc(s.slice(i)));
  return ut.join('');
}

 
const FUNK = ['arcsin', 'arccos', 'arctan', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'cbrt', 'sqrt', 'sin', 'cos', 'tan', 'cot', 'log', 'exp', 'abs', 'ln'];
const ORD = [...FUNK, 'infinity', 'uendelig', 'inf', 'pi', 'e', 'x'];
function delOrd(w) {
  const lw = w.toLowerCase();
  if (lw === 'infinity' || lw === 'uendelig' || lw === 'inf') return 'Infinity';
  const t = []; let i = 0;
  while (i < lw.length) { const o = ORD.find(o => lw.startsWith(o, i)); if (o) { t.push(o); i += o.length; } else { t.push(lw[i]); i++; } }
  const map = { ln: 'log', arcsin: 'asin', arccos: 'acos', arctan: 'atan', uendelig: 'Infinity', inf: 'Infinity', infinity: 'Infinity' };
  let ut = '';
  for (let k = 0; k < t.length; k++) {
    const tok = map[t[k]] || t[k];
    if (FUNK.includes(t[k]) && k + 1 < t.length) { ut += (ut && !ut.endsWith('(') ? '*' : '') + tok + '(' + (map[t[k + 1]] || t[k + 1]) + ')'; k++; continue; }
    ut += (ut ? '*' : '') + tok;
  }
  return ut;
}
function normaliser(s) {
  s = String(s).replace(/(pi|π)\s*\(/g, '$1*(').trim().replace(/^(svar(et er)?|fasit)\s*:?\s*/i, '').replace(/^(ca\.?|≈)\s*/i, '').replace(/^[a-z]\s*(≈|er)\s+|^[a-z]\s*≈/i, '')
    .replace(/[½⅓⅔¼¾]/g, c => ({ '½': '(1/2)', '⅓': '(1/3)', '⅔': '(2/3)', '¼': '(1/4)', '¾': '(3/4)' })[c])
    .replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^(' + [...m].map(c => c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('') + ')')
    .replace(/\^\{([^{}]*)\}/g, '^($1)')
    .replace(/(?<=[\w)\]π²³∞}])\.$/, '')  
    .replace(/\bminus\s+/gi, '-').replace(/\bpluss\s+/gi, '+').replace(/\brot\s*\(/gi, 'sqrt(').replace(/\*\*/g, '^')
    .replace(/(\d)\s*°/g, '$1*pi/180').replace(/(sqrt|√)\s*-\s*(\d+)/gi, 'sqrt(-$2)')
    .replace(/(?<![a-wyzA-WYZ])([xX])\s*\(/g, '$1*(')  
    ;
  { const åpne = (s.match(/\(/g) || []).length - (s.match(/\)/g) || []).length; if (åpne > 0) s += ')'.repeat(åpne); }  
  if (s.includes('=')) s = s.slice(s.lastIndexOf('=') + 1);
  s = s.replace(/²/g, '^2').replace(/³/g, '^3').replace(/(\d)\s*:\s*(\d)/g, '$1/$2').replace(/\bctg\b/gi, 'cot').replace(/\btg\b/gi, 'tan')
    .replace(/\b(sin|cos|tan|sinh|cosh)\s*\^\s*\(?([23])\)?\s*(\((?:[^()]|\([^()]*\))*\)|[0-9]*[a-z])/gi, (m, f, n, a) => `(${f}(${a.replace(/^\((.*)\)$/, '$1')}))^${n}`);
  s = s.replace(/\|([^|]+)\|/g, '(abs($1))').replace(/[−–—]/g, '-').replace(/[·×⋅∙]/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi').replace(/∞/g, 'Infinity')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/∛\s*\(/g, 'cbrt(').replace(/√\s*\(/g, 'sqrt(').replace(/√\s*([a-zA-Z0-9.]+)/g, 'sqrt($1)')
    .replace(/(\d),(\d)/g, '$1.$2');
  s = s.replace(/\b(sin|cos|tan|ln|log|sqrt|exp|arcsin|arccos|arctan)\s+([a-zA-Z0-9.]+)/gi, '$1($2)');
  s = s.replace(/\b(sin|cos|tan|ln|log|sqrt)(\d+(?:\.\d+)?x?|pi)(?![a-z0-9(])/gi, '$1($2)');  
  s = s.replace(/[a-zA-Z]+/g, w => w === 'Infinity' ? w : delOrd(w));
  return s;
}
function tolk(s) { try { const n = math.parse(normaliser(s)); return n; } catch { return null; } }
function eval1(node, x) { try { const v = node.evaluate({ x }); if (typeof v === 'number') return v; if (v && typeof v.re === 'number') return Math.abs(v.im) < 1e-9 ? v.re : NaN; return NaN; } catch { return NaN; } }
function punkter(opg) {
  if (opg.punkter) return opg.punkter;
  const base = [-2.31, -1.17, -0.43, 0.29, 0.81, 1.53, 2.27, 3.11, -3.4, 0.57, 1.91, -0.77];
  if (opg.domene === 'positiv') return base.map(Math.abs).map(v => v + 0.2);
  if (opg.domene === 'positiv-indre') { const ind = math.parse(opg.indre); const ut = []; for (let i = 0; i < 200 && ut.length < 10; i++) { const x = -6 + i * 0.061; if (eval1(ind, x) > 0.2) ut.push(x + 0.0137 * (i % 5)); } return ut.filter((_, i) => i % 3 === 0).concat(ut.slice(-3)); }
  return base;
}
function sammenlign(u, f, opg) {  
  const xs = punkter(opg); let n = 0, lik = true, k = null, kOk = true, d = null, dOk = true;
  for (const x of xs) {
    const fv = eval1(f, x), uv = eval1(u, x);
    if (!isFinite(fv)) continue;
    if (!isFinite(uv)) { if (opg.antiderivert) continue; lik = false; kOk = false; dOk = false; continue; }
    n++;
    if (Math.abs(uv - fv) > 1e-6 * Math.max(1, Math.abs(fv))) lik = false;
    if (Math.abs(fv) > 1e-9) { const kk = uv / fv; if (k === null) k = kk; else if (Math.abs(kk - k) > 1e-6 * Math.max(1, Math.abs(k))) kOk = false; }
    const dd = uv - fv; if (d === null) d = dd; else if (Math.abs(dd - d) > 1e-6 * Math.max(1, Math.abs(d))) dOk = false;
  }
  if (n < 3) return { lik: false, ugyldig: true };
  return { lik, faktor: kOk && k !== null ? k : null, diff: dOk ? d : null };
}
function erProdukt(node) {
  let n = node; while (n.type === 'ParenthesisNode') n = n.content;
  if (n.type === 'OperatorNode' && n.fn === 'unaryMinus') return erProdukt(n.args[0]);
  return n.type === 'OperatorNode' && (n.fn === 'multiply' || n.fn === 'pow');
}
const SPESIAL = /^(ingen løsning(er)?|tom mengde|∅|ø|\{\s*\}|udefinert|eksisterer ikke|finnes ikke|ingen( vertikale)?( asymptoter)?|0\/0|ikke definert)$/i;
function lesTall(s) {
  const t = String(s).trim().replace(/(?<=[a-zæøå])\.$/i, '').replace(/(?<=[\d)π])\s*(stk\.?|kr|cm|mm|km|m|rad|år)$/i, '');
  if (SPESIAL.test(t)) return { spesial: true };
  const n = tolk(t); if (!n) return null;
  const syms = []; n.traverse(c => { if (c.type === 'SymbolNode' && !['pi', 'e', 'Infinity', 'cbrt', 'sqrt', 'log', 'sin', 'cos', 'tan', 'exp', 'abs', 'asin', 'acos', 'atan'].includes(c.name)) syms.push(c.name); });
  if (syms.length) return { sym: syms[0] };
  const v = eval1(n, 0); return isNaN(v) ? null : { v };
}
const nær = (a, b, tol = 1e-6) => (a === b) || (isFinite(a) && isFinite(b) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)));

function delSvar(svar, opg) {  
  let t = String(svar).trim().replace(/\beller\b|\band\b|∨|&|\s+v\s+/gi, ' og '); const k = Array.isArray(opg.fasit) ? opg.fasit.length : 1; const ren = (a) => a.map(s => s.trim()).filter(Boolean);
  if (k === 1 && !opg.intervall && /^-?\d{1,3}([ \u00a0]\d{3})+([.,]\d+)?$/.test(t)) t = t.replace(/[ \u00a0]/g, '');  
  if (k === 1 && /^[[{].*[\]}]$/.test(t)) t = t.slice(1, -1).trim();
  if (k > 1) {  
    const omsluttet = () => { let d = 0; for (let i = 0; i < t.length; i++) { if (t[i] === '(') d++; else if (t[i] === ')' && !--d) return i === t.length - 1; } return false; };
    if (/^\{.*\}$/.test(t) || /^\[.*[;,].*\]$/.test(t) || (t[0] === '(' && /[;,]|\s/.test(t) && omsluttet())) t = t.slice(1, -1).trim();
    if (k === 2) t = t.replace(/^([a-z]\s*=\s*)?(?:±|\+-|\+\/-)\s*(.+)$/i, (m, v, a) => `${a}; -(${a})`);
  }
  if (/;|\bog\b/.test(t)) return ren(t.split(/;|\bog\b/));
  if (k > 1 || opg.intervall) for (const re of [/\s*,\s+/, /\s+/, /\s*,\s*/, /[\s,]+/]) { const d = ren(t.split(re).map(x => x.trim().replace(/,$/, ''))); if (d.length === k) return d; }
  return ren(t.split(/,\s+/));
}
 
const erKompleks = (opg) => opg.type === 'tall' && Array.isArray(opg.fasit) && opg.fasit.length === 2 && /realdel|r; ?θ|^Skriv a; b/.test(opg.svarform || '');
const erPolar = (opg) => /r; ?θ/.test(opg.svarform || '');
function visKompleks(re, im) { const f = (v) => String(+v.toFixed(3)).replace('.', ','); if (Math.abs(im) < 1e-9) return f(re); const i = Math.abs(Math.abs(im) - 1) < 1e-9 ? 'i' : f(Math.abs(im)) + 'i'; return Math.abs(re) < 1e-9 ? (im < 0 ? '−' : '') + i : `${f(re)} ${im < 0 ? '−' : '+'} ${i}`; }
function sjekkKompleks(opg, svar) {
  const t = String(svar).trim(); if (!t) return null;
  const harI = /i(?![a-hj-mo-z])|sqrt|√/i.test(t.replace(/sin|pi/gi, ''));
  if (/;|\bog\b|,\s/.test(t) || (!harI && /^\S+(\s+|\s*,\s*)\S+$/.test(t)) || /^[([{].*,.*[)\]}]$/.test(t)) return null;  
  let z; try { z = math.evaluate(normaliser(t)); } catch { return null; }
  const re = typeof z === 'number' ? z : z?.re, im = typeof z === 'number' ? 0 : z?.im;
  if (!isFinite(re) || !isFinite(im)) return null;
  const [a, b] = opg.fasit, fre = erPolar(opg) ? a * Math.cos(b) : a, fim = erPolar(opg) ? a * Math.sin(b) : b;
  const tol = Math.max(opg.toleranse || 0, 1e-6 * Math.max(1, Math.hypot(fre, fim)));
  const lik = (x, y) => Math.abs(x - y) <= tol * (1 + 1e-9);
  if (lik(re, fre) && lik(im, fim)) return { status: 'ok' };
  if (lik(re, fre) && lik(im, -fim)) return { status: 'nesten', melding: 'Fortegnet på imaginærdelen er feil.' };
  if (lik(re, -fre) && lik(im, -fim)) return { status: 'nesten', melding: 'Riktig, bortsett fra fortegnet.' };
  if (lik(im, 0) && !lik(fim, 0)) return { status: 'nesten', melding: `Du skrev det reelle tallet ${visKompleks(re, 0)}. Svaret har en imaginærdel, så bruk i (for eksempel 3 - 2i, eller -i).` };
  if (lik(re, fre)) return { status: 'nesten', melding: 'Realdelen er riktig, men ikke imaginærdelen.' };
  if (lik(im, fim)) return { status: 'nesten', melding: 'Imaginærdelen er riktig, men ikke realdelen.' };
  return { status: 'feil', melding: `Du skrev ${visKompleks(re, im)}, og det stemmer ikke.` };
}

 
function tilX(svar, v) {  
  const F = /^(sqrt|cbrt|sinh|cosh|tanh|arcsin|arccos|arctan|asin|acos|atan|sin|cos|tan|cot|exp|abs|log|ln|rot|pi)/i;
  return String(svar).replace(/[a-zA-Z]+/g, w => { const ut = []; while (w) { const m = w.match(F); const d = m ? m[0] : w[0]; w = w.slice(d.length); ut.push(d === v ? 'x' : d); }
    return ut.map((d, i) => d + (i < ut.length - 1 && (d.length === 1 || d.toLowerCase() === 'pi') ? '*' : '')).join(''); });
}
function sjekk(opg, svar) {
  if (opg.type === 'uttrykk') {
    if (opg.variabel) svar = tilX(svar, opg.variabel);
    if (opg.antiderivert) svar = String(svar).replace(/\s*\+\s*[CcK]\s*$/, '').replace(/\b[CK]\b/g, '0');
    if (!String(svar).trim()) return { status: 'ugyldig', melding: 'Skriv et uttrykk først.' };
    const u = tolk(svar); if (!u) return { status: 'ugyldig', melding: 'Jeg klarte ikke å lese uttrykket. Sjekk parenteser og operatorer.' };
    const ukjent = []; u.traverse(c => { if (c.type === 'SymbolNode' && !['x', 'pi', 'e', 'cbrt', 'sqrt', 'log', 'sin', 'cos', 'tan', 'exp', 'abs', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'cot'].includes(c.name)) ukjent.push(c.name); });
    if (ukjent.length) return { status: 'ugyldig', melding: `Ukjent symbol «${ukjent[0]}». Bruk ${opg.variabel || 'x'} som variabel.` };
    const f0 = math.parse(opg.fasit);
    const D = (n) => ({ evaluate: ({ x }) => { const h = 1e-5; return (eval1(n, x + h) - eval1(n, x - h)) / (2 * h); } });
    const f = opg.antiderivert ? D(f0) : f0, uu = opg.antiderivert ? D(u) : u;
    const c = sammenlign(uu, f, opg);
    if (c.lik) {
      if (opg.form === 'produkt' && !erProdukt(u)) return { status: 'nesten', melding: 'Riktig verdi, men ikke faktorisert. Skriv svaret som et produkt av faktorer.' };
      return forenklet([svar], opg);
    }
    if (c.ugyldig) return { status: 'feil' };
    for (const fe of opg.feil || []) { if (fe.svar && sammenlign(uu, opg.antiderivert ? D(math.parse(fe.svar)) : math.parse(fe.svar), opg).lik) return { status: 'nesten', melding: fe.melding }; }
    if (c.faktor !== null && nær(c.faktor, -1)) return { status: 'nesten', melding: 'Riktig, bortsett fra fortegnet.' };
    if (c.faktor !== null && Math.abs(c.faktor) > 1e-6) return { status: 'nesten', melding: `Nesten: svaret ditt er det riktige svaret ganget med ${String(+c.faktor.toFixed(3)).replace('.', ',')}. Har du glemt en faktor, for eksempel den indre deriverte?` };
    if (c.diff !== null && !opg.antiderivert) return { status: 'nesten', melding: `Svaret ditt er det riktige svaret pluss ${String(+c.diff.toFixed(3)).replace('.', ',')}. Sjekk konstantleddet.` };
    return { status: 'feil' };
  }
  if (erKompleks(opg)) { const r = sjekkKompleks(opg, svar); if (r) return r; }
  if (['tall', 'glider', 'zoom', 'epsdelta'].includes(opg.type)) {
    const deler = delSvar(svar, opg);
    if (!deler.length) return { status: 'ugyldig', melding: 'Skriv et svar først.' };
    if (opg.intervall) return sjekkIntervall(opg, deler);
    const vs = [];
    for (const d of deler) { const t = lesTall(d);
      if (!t) return { status: 'ugyldig', melding: `Klarte ikke å lese «${d}».` };
      if (t.sym) return { status: 'ugyldig', melding: `Svaret skal være et tall, ikke inneholde «${t.sym}».` };
      if (t.spesial && opg.ingen && deler.length === 1 && !/^0\/0/.test(d)) return { status: 'ok' };
      if (t.spesial) return opg.nullPaaNull ? { status: 'nesten', melding: 'Innsetting gir «0/0», men det er ikke et svar. Det er et signal om at du må forkorte eller omforme først.' } : { status: 'feil' };
      vs.push(t.v); }
    const nærT = (v, f) => nær(v, f) || (opg.toleranse > 0 && isFinite(v) && isFinite(f) && Math.abs(v - f) <= Math.min(opg.toleranse, f ? Math.abs(f) * .25 : opg.toleranse) * (1 + 1e-9)) || (opg.toleranse > 0 && f && !/desimal|gjeldende|siffer/.test(opg.tekst || '') && Math.abs(v - +f.toPrecision(3)) <= 1e-12 * Math.abs(f))  
    if (opg.ordnet && Array.isArray(opg.fasit) && vs.length === opg.fasit.length) { if (vs.every((v, i) => nærT(v, opg.fasit[i]))) return forenklet(deler, opg);
      const rest = [...opg.fasit]; if (vs.every(v => { const j = rest.findIndex(f => nærT(v, f)); if (j < 0) return false; rest.splice(j, 1); return true; })) return { status: 'nesten', melding: 'Riktige tall, men i feil rekkefølge.' }; }
    const fas = Array.isArray(opg.fasit) ? (opg.ordnet ? [...opg.fasit] : [...new Set(opg.fasit)]) : [opg.fasit];
    const brukt = new Set(); let treff = 0, avrundet = false, avr = 0;
    for (const v of vs) { const i = fas.findIndex((f, j) => !brukt.has(j) && nærT(v, f)); if (i >= 0) { brukt.add(i); treff++; } else if (!opg.toleranse && fas.some(f => isFinite(f) && Math.abs(v - f) < 0.006 * Math.max(1, Math.abs(f)))) { avrundet = true; avr++; } }
    if (treff === fas.length && vs.length === fas.length) return forenklet(deler, opg);
    if (avrundet && treff + avr >= fas.length) return { status: 'nesten', melding: 'Nesten! Skriv den eksakte verdien (brøk, rot eller π) i stedet for et avrundet desimaltall.' };
    if (opg.ordnet && fas.length > 1) { const rett = vs.filter((v, i) => i < fas.length && nærT(v, fas[i])).length;
      if (vs.length !== fas.length) return { status: 'nesten', melding: `Her skal du skrive ${fas.length} tall med semikolon mellom. Du skrev ${vs.length}.` };
      if (rett) return { status: 'nesten', andel: rett / fas.length, melding: `${rett} av ${fas.length} tall er riktige.` }; }
    else if (fas.length > 1 && treff > 0) return { status: 'nesten', andel: treff / fas.length, melding: `Du har ${treff} av ${fas.length} løsninger riktig.${vs.length > fas.length ? ' Du har også med en løsning for mye.' : ''}` };
    for (const fe of opg.feil || []) { if (fe.verdi === undefined) continue; const fv = Array.isArray(fe.verdi) ? fe.verdi : [fe.verdi];
      if (fv.length === vs.length && vs.every(v => fv.some(f => nær(v, f)))) return { status: 'nesten', melding: fe.melding }; }
    if (fas.length === 1 && isFinite(fas[0])) { const f = fas[0], v = vs[0];
      if (f && nær(v, -f)) return { status: 'nesten', melding: 'Riktig absoluttverdi, men feil fortegn.' };
      if (f && nær(v, 1 / f)) return { status: 'nesten', melding: 'Du har snudd brøken.' };
      if (nær(v, f * 180 / Math.PI) || nær(v, f * Math.PI / 180)) return { status: 'nesten', melding: 'Grader og radianer er blandet sammen.' }; }
    return { status: 'feil' };
  }
  return { status: 'feil' };
}

 
const gcdM = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
function forenklet(deler, opg) {
  if (opg.toleranse || opg.intervall || opg.ikkeForkort) return { status: 'ok' };
  const grunner = [];
  const ren = (x) => { while (x && x.type === 'ParenthesisNode') x = x.content; return x; };
  const heltall = (x) => x && x.type === 'ConstantNode' && Number.isInteger(+x.value);
  const fasitStr = [].concat(opg.fasit ?? []).map(x => String(x).replace(/\s/g, ''));
  for (const d of deler) { if (fasitStr.includes(String(d).replace(/\s/g, ''))) continue; const n = tolk(d); if (!n) continue;
    n.traverse(c => {
      if (c.type === 'FunctionNode' && c.fn?.name === 'sqrt' && heltall(ren(c.args[0]))) { const v = +ren(c.args[0]).value;
        for (let k = Math.floor(Math.sqrt(v)); k >= 2; k--) if (v % (k * k) === 0) { grunner.push(v / (k * k) === 1 ? `$\\sqrt{${v}} = ${k}$` : `$\\sqrt{${v}} = ${k}\\sqrt{${v / (k * k)}}$`); break; }
        return; }
      if (c.type !== 'OperatorNode' || c.args.length !== 2) return;
      const a = ren(c.args[0]), b = ren(c.args[1]);
      if (!heltall(a) || !heltall(b)) return;
      const x = +a.value, y = +b.value;
      if (c.fn === 'divide') { const g = gcdM(x, y); if (y && (Math.abs(y / g) === 1 || g > 1)) grunner.push(`$\\frac{${x}}{${y}} = ${Math.abs(y / g) === 1 ? x / y : `\\frac{${x / g}}{${y / g}}`}$`); }
      else if (c.fn === 'add' || c.fn === 'subtract' || c.fn === 'multiply') grunner.push(`$${x} ${c.fn === 'multiply' ? '\\cdot' : c.op} ${y}$ kan regnes ut`);
      else if (c.fn === 'pow' && Math.abs(y) < 7 && y > 0) grunner.push(`$${x}^{${y}}$ kan regnes ut`);
    }); }
  if (!grunner.length) return { status: 'ok' };
  return { status: 'delvis', melding: `Riktig verdi, men ikke ferdig forenklet: ${[...new Set(grunner)].slice(0, 2).join(', ')}.` };
}

 
function sjekkIntervall(opg, deler) {
  if (deler.length !== 1) return { status: 'ugyldig', melding: 'Skriv ett tall.' };
  const t = lesTall(deler[0]);
  if (!t || t.sym || t.spesial || !isFinite(t.v)) return { status: 'ugyldig', melding: `Klarte ikke å lese «${deler[0]}» som et tall.` };
  const v = t.v, I = opg.intervall;
  if (I.maks !== undefined) {
    if (v <= 0) return { status: 'nesten', melding: 'Tallet må være positivt.' };
    if (v <= I.maks * (1 + 1e-9)) return { status: 'ok' };
    if (v <= I.maks * 1.05) return { status: 'nesten', melding: 'Nesten, men litt for stort: helt ytterst i intervallet havner grafen utenfor båndet. Velg et litt mindre tall.' };
    return { status: 'feil', melding: 'For stort: det finnes $x$ i intervallet der kravet ikke holder.' };
  }
  if (I.min !== undefined) {
    if (v >= I.min * (1 - 1e-9)) return { status: 'ok' };
    if (v >= I.min * 0.95) return { status: 'nesten', melding: 'Nesten, men litt for lite. Velg et litt større tall.' };
    return { status: 'feil', melding: 'For lite: det finnes større $x$ der kravet ikke holder.' };
  }
  return { status: 'feil' };
}

 
const PNOKKEL = 'stjernekart.profiler.v1';
let PROFILER = { aktiv: 'p1', liste: [{ id: 'p1', navn: 'Spiller 1', opprettet: Date.now() }] };
try { const l = JSON.parse(localStorage.getItem(PNOKKEL)); if (l && Array.isArray(l.liste) && l.liste.length) PROFILER = l; } catch {}
if (!PROFILER.liste.some(p => p.id === PROFILER.aktiv)) PROFILER.aktiv = PROFILER.liste[0].id;
const lagreProfiler = () => { try { localStorage.setItem(PNOKKEL, JSON.stringify(PROFILER)); } catch {} };
const nokkelFor = (id) => id === 'p1' ? 'stjernekart.tilstand.v1' : 'stjernekart.tilstand.v1.' + id;  
const docFor = (id) => id === 'p1' ? 'tilstand' : 'profil_' + id;
let NOKKEL = nokkelFor(PROFILER.aktiv);
const ny = () => ({ v: 1, ach: {}, oppdatert: 0, stj: {}, stov: 0, besteKombo: 0, strekk: { dager: 0, sist: null, frys: 0, rekord: 0 }, uke: { nr: ukeNr(), opp: 0 }, inn: { lyd: true, bevegelse: true, stor: false, oktLengde: 10 }, logg: [], formork: {} });
let S = ny();
try { const l = JSON.parse(localStorage.getItem(NOKKEL)); if (l && l.v === 1) S = Object.assign(ny(), l); } catch {}
let db = null, uid = null, dbKlar = false, lagreTimer = null, lagrer = false, lagreIgjen = false;
function lagre() {
  S.oppdatert = now();
  try { localStorage.setItem(NOKKEL, JSON.stringify(S)); } catch {}
  if (!db || !uid || !dbKlar) return;
  clearTimeout(lagreTimer); lagreTimer = setTimeout(skrivDb, 2500);
}
async function skrivDb() {
  if (lagrer) { lagreIgjen = true; return; }
  lagrer = true;
  try { await db.doc(`data/users/${uid}/${docFor(PROFILER.aktiv)}`).set(JSON.parse(JSON.stringify(S))); sys('lagret i skyen'); }
  catch (e) { if (e && e.code === 'quota_exceeded') { S.logg = S.logg.slice(-100); } }
  lagrer = false;
  if (lagreIgjen) { lagreIgjen = false; skrivDb(); }
}
async function kobleDb() {
  if (!window.claude || !claude.use) return;
  try {
    const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!d || !u) return;
    const id = await u.id(); if (!id) return;
    db = d; uid = id;
    try { const ps = await db.doc(`data/users/${uid}/profiler`).get(); if (ps.exists) { const sl = ps.data(); (sl.liste || []).forEach(q => { if (!PROFILER.liste.some(x => x.id === q.id)) PROFILER.liste.push(q); }); lagreProfiler(); } await db.doc(`data/users/${uid}/profiler`).set(JSON.parse(JSON.stringify({ liste: PROFILER.liste }))); } catch {}
    const snap = await db.doc(`data/users/${uid}/${docFor(PROFILER.aktiv)}`).get();
    if (snap.exists) { const sky = snap.data(); if (sky && sky.v === 1 && (sky.oppdatert || 0) > (S.oppdatert || 0)) { S = Object.assign(ny(), JSON.parse(JSON.stringify(sky))); bruktInnst(); oppdaterAlt(); sys('fremdrift hentet fra skyen'); } }
    dbKlar = true;
    if (!snap.exists || (snap.data().oppdatert || 0) < (S.oppdatert || 0)) skrivDb();
  } catch {   }
}

 
window.STJERNE_LYTT = window.STJERNE_LYTT || [];
function hendelse(type, data) { for (const f of window.STJERNE_LYTT) { try { f(type, data || {}, S); } catch {} } }
function profilSammendrag(t) { const stj = t && t.stj || {}; const ids = Object.keys(stj);
  return { stjerner: ids.filter(i => (stj[i].p || 0) > 0).length, stov: t?.stov || 0, dager: t?.strekk?.dager || 0, sist: t?.oppdatert || 0 }; }
function lesProfil(id) { try { const l = JSON.parse(localStorage.getItem(nokkelFor(id))); if (l && l.v === 1) return l; } catch {} return null; }
async function byttProfil(id) {
  if (id === PROFILER.aktiv) return;
  if ($('#okt').classList.contains('vis')) { toast('Avslutt økten før du bytter profil.'); return; }
  lagre(); if (db && uid && dbKlar) { clearTimeout(lagreTimer); await skrivDb(); }
  PROFILER.aktiv = id; lagreProfiler(); NOKKEL = nokkelFor(id); S = Object.assign(ny(), lesProfil(id) || {});
  if (db && uid) { try { const snap = await db.doc(`data/users/${uid}/${docFor(id)}`).get(); if (snap.exists) { const sky = snap.data(); if (sky && sky.v === 1 && (sky.oppdatert || 0) > (S.oppdatert || 0)) S = Object.assign(ny(), JSON.parse(JSON.stringify(sky))); } } catch {} }
  lagre(); bruktInnst(); valgt = null; oppdaterAlt(); oppdaterProfilKnapp(); lukkModal();
  toast(`Profil: ${PROFILER.liste.find(p => p.id === id)?.navn}`);
  if (!S.start && !Object.keys(S.stj).length) setTimeout(() => { if (!$('#okt').classList.contains('vis')) velgStart(true); }, 500);
}
function nyProfil(navn) { const id = 'p' + Math.random().toString(36).slice(2, 8); PROFILER.liste.push({ id, navn: (navn || '').trim().slice(0, 24) || `Spiller ${PROFILER.liste.length + 1}`, opprettet: Date.now(), navngitt: true }); lagreProfiler(); skrivProfilerSky(); return id; }
function skrivProfilerSky() { if (db && uid) db.doc(`data/users/${uid}/profiler`).set(JSON.parse(JSON.stringify({ liste: PROFILER.liste }))).catch(() => {}); }
function oppdaterProfilKnapp() { const b = $('#bProfil'); if (b) b.textContent = '☺ ' + (PROFILER.liste.find(p => p.id === PROFILER.aktiv)?.navn || 'Profil'); }
function profilTekst(id) { const p = PROFILER.liste.find(x => x.id === id); const t = id === PROFILER.aktiv ? S : lesProfil(id);
  return 'STJERNEKART-LAGRINGSFIL\n' + 'Spiller: ' + p.navn + '\nLagret: ' + new Date().toLocaleString('nb-NO') + '\n---\n' + JSON.stringify({ navn: p.navn, tilstand: t || ny() }); }
function lagreFil(id) { const p = PROFILER.liste.find(x => x.id === id); const tekst = profilTekst(id);
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([tekst], { type: 'text/plain' })); a.download = `stjernekart-${p.navn.replace(/[^\wæøåÆØÅ-]+/g, '_')}.txt`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Lagringsfilen er lastet ned.'); }
  catch { navigator.clipboard?.writeText(tekst).then(() => toast('Filen kunne ikke lastes ned. Teksten er kopiert i stedet.'), () => toast('Kunne ikke lagre filen.')); } }
function lesFil(tekst) { const i = tekst.indexOf('\n---\n'); if (i < 0) throw 0; const d = JSON.parse(tekst.slice(i + 5)); if (!d.tilstand || d.tilstand.v !== 1 || !d.tilstand.stj || typeof d.tilstand.stj !== 'object') throw 0; return d; }
function lastFil() { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.txt,text/plain';
  inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { const d = lesFil(await f.text());
      const id = nyProfil(d.navn); localStorage.setItem(nokkelFor(id), JSON.stringify(Object.assign(ny(), d.tilstand))); await byttProfil(id); toast(`Lastet inn «${d.navn}».`); }
    catch { toast('Det var ikke en gyldig lagringsfil.'); } };
  inp.click(); }
function navnModal(tittel, std, ok, førstegang) {
  åpneModal(`<h2>${esc(tittel)}</h2><input id="nNavn" maxlength="24" value="${esc(std)}" aria-label="Navn" style="width:100%;min-height:44px;background:#0a0f13;border:1px solid #33424e;border-radius:8px;padding:0 10px;color:var(--ink);font:inherit"><div class="rad" style="margin-top:12px"><button class="btn" id="nAvb">Avbryt</button><button class="btn pri" id="nOk">OK</button></div>`);
  const input = $('#nNavn'); input.focus(); input.select();
  const go = () => { const v = input.value.trim().slice(0, 24); if (v) ok(v); };
  $('#nOk').onclick = go; input.onkeydown = e => { if (e.key === 'Enter') go(); }; $('#nAvb').onclick = førstegang ? () => { const q = PROFILER.liste.find(x => x.id === PROFILER.aktiv); q.navngitt = true; lagreProfiler(); lukkModal(); velgStart(true); } : visProfiler;
}
function visProfiler() {
  const rad = (p) => { const t = p.id === PROFILER.aktiv ? S : lesProfil(p.id); const a = profilSammendrag(t); const akt = p.id === PROFILER.aktiv;
    return `<div class="valgrad" style="flex-direction:column;align-items:stretch;gap:6px;border:1px solid ${akt ? 'var(--gr,#3dff9a)' : '#33424e'};border-radius:10px;padding:10px;margin:8px 0">
      <div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(p.navn)}${akt ? ' · aktiv' : ''}</b><span class="sek mono">${a.sist ? new Date(a.sist).toLocaleDateString('nb-NO') : 'ny'}</span></div>
      <div class="sek mono">${a.stjerner} ${a.stjerner === 1 ? "stjerne" : "stjerner"} påbegynt · ${a.stov} stjernestøv · ${a.dager} dager på rad</div>
      <div class="rad">${akt ? '' : `<button class="btn pri" data-b="${p.id}">Bytt til</button>`}<button class="btn" data-f="${p.id}">Lagre som fil</button><button class="btn" data-n="${p.id}">Gi nytt navn</button>${PROFILER.liste.length > 1 ? `<button class="btn" data-s="${p.id}">Slett</button>` : ''}</div></div>`; };
  åpneModal(`<h2>Profiler</h2><p class="sek">Hver profil har sin egen fremdrift, sine egne innstillinger og sitt eget startpunkt.</p>${PROFILER.liste.map(rad).join('')}<div class="rad"><button class="btn pri" id="pNy">+ Nytt spill</button><button class="btn" id="pLast">Last inn fra fil</button></div>`);
  $('#pLast').onclick = lastFil; document.querySelectorAll('#mboks [data-f]').forEach(b => b.onclick = () => lagreFil(b.dataset.f));
  document.querySelectorAll('#mboks [data-b]').forEach(b => b.onclick = () => byttProfil(b.dataset.b));
  document.querySelectorAll('#mboks [data-n]').forEach(b => b.onclick = () => { const p = PROFILER.liste.find(x => x.id === b.dataset.n); navnModal('Nytt navn på profilen', p.navn, n => { p.navn = n; p.navngitt = true; lagreProfiler(); skrivProfilerSky(); oppdaterProfilKnapp(); visProfiler(); }); });
  document.querySelectorAll('#mboks [data-s]').forEach(b => b.onclick = () => { const p = PROFILER.liste.find(x => x.id === b.dataset.s);
    åpneModal(`<h2>Slette «${esc(p.navn)}»?</h2><p class="sek">All fremdrift i profilen blir borte. Kopier den ut først hvis du vil ta vare på den.</p><div class="rad"><button class="btn" id="sAvbryt">Avbryt</button><button class="btn pri" id="sJa">Slett profilen</button></div>`);
    $('#sAvbryt').onclick = visProfiler;
    $('#sJa').onclick = async () => { const aktivSlettes = p.id === PROFILER.aktiv; PROFILER.liste = PROFILER.liste.filter(x => x.id !== p.id); try { localStorage.removeItem(nokkelFor(p.id)); } catch {}
      if (db && uid) { try { await db.doc(`data/users/${uid}/${docFor(p.id)}`).delete(); } catch {} } lagreProfiler(); skrivProfilerSky();
      if (aktivSlettes) { PROFILER.aktiv = PROFILER.liste[0].id; lagreProfiler(); NOKKEL = nokkelFor(PROFILER.aktiv); S = Object.assign(ny(), lesProfil(PROFILER.aktiv) || {}); bruktInnst(); valgt = null; oppdaterAlt(); }
      oppdaterProfilKnapp(); visProfiler(); }; });
  $('#pNy').onclick = () => { navnModal('Navn på den nye profilen', `Spiller ${PROFILER.liste.length + 1}`, n => { const id = nyProfil(n); byttProfil(id); }); };
}

 
let G = { noder: [], klynger: [], kanter: [] }, N = new Map(), K = new Map(), BARN = new Map();
const MAL = new Map();  
for (const m of window.OPPGAVER || []) { if (m.gen && !m.statisk) continue;   if (!MAL.has(m.stjerne)) MAL.set(m.stjerne, []); MAL.get(m.stjerne).push(m); }
const FARGE = { 'grønn': '#4ade80', 'gul': '#e8d36a', 'rød': '#ff5c6c' };
const EMNEREKKE = ['Grunnmur', 'MEK1000', 'MEK2200', 'MEK2000', 'MATTE3000', 'MATTE4000', 'Dannelse', 'Videre'];
const EMNEFARGE = { Grunnmur: [232, 211, 106], MEK1000: [74, 222, 128], MEK2200: [74, 222, 160], MEK2000: [74, 222, 128], MATTE3000: [74, 222, 128], MATTE4000: [74, 222, 128], Dannelse: [255, 92, 108], Videre: [255, 92, 108] };
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 10000) / 10000; };
const EMNESENTER = {};

function byggLayout() {
  N = new Map(G.noder.map(n => [n.id, n]));
  K = new Map(G.klynger.map(k => [k.id, { ...k, noder: [] }]));
  BARN = new Map();
  STI = G.noder.filter(n => n.farge !== 'rød' && !n.under_arbeid).sort((a, b) => (a.anbefalt_rekkefølge ?? 1e9) - (b.anbefalt_rekkefølge ?? 1e9));
  for (const n of G.noder) { if (!K.has(n.klynge)) K.set(n.klynge, { id: n.klynge, navn: n.klynge, emne: n.emne, noder: [] }); K.get(n.klynge).noder.push(n);
    for (const f of n.forkunnskaper || []) { if (!BARN.has(f)) BARN.set(f, []); BARN.get(f).push(n.id); } }
  const grupper = new Map();
  for (const k of K.values()) { if (!k.noder.length) continue; const e = k.emne || 'Videre'; if (!grupper.has(e)) grupper.set(e, []); grupper.get(e).push(k); }
  const rek = [...grupper.keys()].sort((a, b) => (EMNEREKKE.indexOf(a) + 99) % 99 - (EMNEREKKE.indexOf(b) + 99) % 99 || a.localeCompare(b));
  const CELLE = 560; let x0 = 0;
  for (const e of rek) {
    const ks = grupper.get(e).sort((a, b) => Math.min(...a.noder.map(n => n.anbefalt_rekkefølge ?? 1e9)) - Math.min(...b.noder.map(n => n.anbefalt_rekkefølge ?? 1e9)));
    const rader = Math.max(1, Math.ceil(Math.sqrt(ks.length * 1.2)));
    const kol = Math.ceil(ks.length / rader);
    ks.forEach((k, i) => { const c = Math.floor(i / rader), r = c % 2 ? rader - 1 - (i % rader) : i % rader;  
      k.cx = x0 + c * CELLE + CELLE / 2 + (hash(k.id) - .5) * 90; k.cy = r * CELLE + CELLE / 2 + (hash(k.id + 'y') - .5) * 90 + (c % 2) * 80; plasserKlynge(k); });
    const xs = ks.map(k => k.cx), ys = ks.map(k => k.cy);
    EMNESENTER[e] = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2, r: Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + 360, emne: e, ua: ks.every(k => k.under_arbeid || k.noder.every(n => n.under_arbeid)) };
    x0 += kol * CELLE + 260;
  }
}


const MØNSTER = [
  { p: [[0, 0], [3, .3], [1.5, -1.2], [2.2, 2.6], [1.6, 2.8], [1, 3], [.6, 5.3], [3.4, 5], [-1, -1.2], [-1.2, -.4]], l: [[0, 2], [2, 1], [0, 5], [1, 3], [3, 4], [4, 5], [5, 6], [3, 7], [0, 8], [8, 9]] },  
  { p: [[0, 0], [.1, 1.1], [1.5, 1.4], [1.5, .4], [2.7, .5], [3.7, .3], [4.8, 1], [-1.5, 1.6], [-2.6, 2], [.9, 2.8], [1.4, 3.9], [-2.2, -.3], [-3.2, .5]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6], [1, 7], [7, 8], [2, 9], [9, 10], [0, 11], [11, 12]] },  
  { p: [[0, 0], [1.1, 1], [2.1, .5], [3.1, 1.4], [4.2, .3]], l: [[0, 1], [1, 2], [2, 3], [3, 4]] },  
  { p: [[2, 0], [2, 1.8], [2, 3.2], [2, 4.8], [.9, 1.4], [-.2, 1.1], [3.1, 2.3], [4.1, 2.9]], l: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [1, 6], [6, 7]] },  
  { p: [[0, 3], [.15, 2.1], [.6, 1.3], [.4, .5], [1, 0], [1.6, .2], [3, 1.2], [4.6, 2.4], [3.1, 2.4]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [7, 8], [8, 0], [6, 8]] },  
  { p: [[0, -.8], [0, 0], [.1, .8], [1.1, .4], [1.6, .7], [2.1, 1.1], [2.6, 2], [2.8, 3], [3, 4], [3.6, 4.7], [4.4, 4.8], [5, 4.2], [4.9, 3.6], [4.4, 3.4]], l: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13]] },  
  { p: [[0, 0], [.7, -.3], [.6, .6], [.9, 1.9], [1.6, 1.7], [1.3, .5]], l: [[0, 1], [0, 2], [2, 5], [2, 3], [3, 4], [4, 5]] },  
  { p: [[0, 0], [1, .4], [.3, 1.4], [.6, 2.8], [.4, 4.3], [.9, 5.2], [1.4, 1.7], [1.9, 3], [2.3, 4.2], [2, 5.4]], l: [[0, 2], [2, 3], [3, 4], [4, 5], [1, 6], [6, 7], [7, 8], [8, 9], [3, 7], [0, 1]] },  
  { p: [[0, 0], [2.4, .1], [2.5, 2.3], [.1, 2.2], [-1.1, 2.8], [-2.2, 2.5], [-3.2, 3.1], [-1, -.6], [-2.1, -.3]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6], [0, 7], [7, 8]] },  
  { p: [[0, 4], [-.7, 2.8], [-.5, 1.4], [.3, .4], [1.1, 1.3], [.8, 2.7], [.9, 5], [-.8, 4.8]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [0, 7]] },  
  { p: [[0, 1.2], [.9, .6], [1, 1.8], [2, 1.6], [2.1, .5], [1.5, -.4], [2.9, -.1], [3.2, 1.1], [3.6, 2.2], [-.8, .4], [-.6, 2.2]], l: [[0, 1], [1, 2], [2, 0], [1, 4], [2, 3], [3, 4], [4, 5], [5, 1], [4, 6], [6, 7], [7, 3], [7, 8], [0, 9], [0, 10]] },  
  { p: [[0, 0], [0, 2.2], [-1, 1], [1, 1.2], [.5, 1.6]], l: [[0, 1], [2, 3]] },  
  { p: [[0, 0], [.4, -.4], [-.4, .4], [1.6, -1.2], [-1.5, 1], [.9, 1.5], [-.8, -1.7]], l: [[1, 0], [0, 2], [1, 3], [2, 4], [0, 5], [0, 6]] },  
  { p: [[0, 0], [1.2, .4], [2.4, .6], [3.6, 1.4], [1.6, -.6], [2.2, -1.5], [2.6, 1.8]], l: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [2, 6]] },  
  { p: [[0, 0], [.6, -.5], [1.2, 0], [.7, .5], [1.8, 1.2], [2.6, 2.2], [3.4, 2], [4, 1], [4.6, .2], [5.6, .4], [6.4, 1.2], [7, 2.4], [7.8, 3]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12]] },  
  { p: [[0, 0], [.5, .6], [1.2, .9], [1.9, 1.4], [2, 2.3], [2.9, 2.4], [2.8, 1.4]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },  
  { p: [[0, 0], [1.5, 0], [1.5, 1.6], [.75, 2.6], [0, 1.6]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]] },  
  { p: [[0, 0], [.5, 1], [1, 2], [1.6, 2.8], [2.2, 2.2], [-.6, 1.4], [-1, .6], [1.2, 1.2], [2, 1]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 6], [2, 7], [7, 8]] },  
  { p: [[0, 0], [1.6, -.3], [2.2, 1.2], [1, 2.2], [-.4, 1.5], [2.4, -.5]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 5]] },  
  { p: [[0, 0], [.8, .5], [1.6, 0], [2.4, .6], [3.2, .2], [1, 1.6], [1.8, 2.2], [2.2, 3]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 6], [6, 7]] },  
  { p: [[0, 0], [1, .6], [2, .4], [3, 1.2], [3.8, 2], [3.2, 3], [2.2, 2.6]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },  
  { p: [[0, 0], [1, .5], [1.8, .4], [2.3, .1]], l: [[0, 1], [1, 2], [2, 3]] },  
  { p: [[0, 0], [1.2, .8], [2.4, 1.4], [3.3, 2.4], [3.8, 3.4], [2.8, .2], [3.4, -.8], [1.6, 2.2], [2, 3.2]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [1, 7], [7, 8]] },  
  { p: [[0, 0], [1, 1], [2, .6], [1.2, 2.2], [.2, 2.8]], l: [[0, 1], [1, 2], [1, 3], [3, 4]] },  
  { p: [[0, 0], [.8, 1], [1.6, .4], [2.4, 1.4], [3.2, .8], [1.4, 2], [.6, 2.8], [2.4, 2.6], [3.6, 2]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 6], [3, 7], [4, 8]] },  
  { p: [[0, 0], [1.6, .4], [1.2, 1.8], [-.2, 1.4], [2.6, 1.2]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [1, 4], [2, 4]] },  
  { p: [[0, 0], [1, .6], [2.2, .2], [3, 1], [2.2, 2], [1.2, 2.4], [.2, 1.8]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]] },  
  { p: [[0, 0], [1, .3], [1.8, .1], [2.6, .7], [3.6, .6], [4.6, 1.1], [5.6, .9], [6.6, 1.5], [7.6, 1.2], [8.6, 1.8]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9]] },  
  { p: [[0, 0], [.8, -.5], [1.7, -.7], [2.6, -.5], [3.3, .1], [3.6, 1]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },  
  { p: [[0, 0], [1, .2], [1.6, 1.2], [.8, 1.4], [1.4, 2.6], [.2, 2.8], [2.2, 2], [-.6, .8]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [3, 5], [2, 6], [0, 7]] },  
  { p: [[0, 0], [1.5, .2], [3, .4], [3.4, -.3], [3.4, 1]], l: [[0, 1], [1, 2], [2, 3], [2, 4]] },  
  { p: [[0, 0], [.8, .2], [.9, 1], [0, .9], [1.8, -.9]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [1, 4]] },  
  { p: [[0, 0], [2, .3], [.8, 1.8], [3, .4]], l: [[0, 1], [1, 2], [2, 0], [1, 3]] },  
  { p: [[0, 0], [.6, .8], [1.4, 1.4], [2.2, 1], [1.6, 2], [.8, 2.6], [2.6, .1], [3.2, .9], [-.6, 1]], l: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [3, 6], [3, 7], [0, 8]] },  
  { p: [[0, 0], [1, .4], [2, .2], [3, .8], [3.8, .4], [3, 1.8], [1.8, 1.6], [.8, 1.4]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7], [7, 1]] },  
  { p: [[0, 0], [.8, .6], [.2, 1.4], [1.2, 1.8], [2, 1.2], [2.8, 1.8], [3.2, .8], [4, .4]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]] },  
  { p: [[0, 0], [.8, .4], [1.6, 0], [.8, 1.2], [2, 1.2], [1.4, 2]], l: [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5]] },  
  { p: [[0, 0], [.5, 1], [1.3, .4], [1.5, 1.5], [2.4, 1], [2.6, 2]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },  
  { p: [[0, 0], [1, .5], [2, .2], [1.6, 1.4], [.6, 1.6], [2.8, 1.2]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1], [3, 5]] },  
  { p: [[0, 0], [1, .8], [2, .4], [1.4, 1.8], [.4, 2]], l: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 0]] },  
  { p: [[0, 0], [1.2, .3], [1.8, 1.1], [1, 1.8], [.2, 1.5], [2.6, .5], [.8, 2.8]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [2, 5], [3, 6]] },  
  { p: [[0, 0], [.9, .3], [1.6, .2], [2.3, .6], [3, 1.1], [2, 1.4], [1.2, 1], [.2, .9], [1.6, 2.2], [2.7, 2.4]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [6, 1], [0, 7], [7, 6], [5, 8], [8, 9]] },  
  { p: [[0, 0], [1, -.2], [2, 0], [3, -.2], [3.4, .8], [2, 1], [.4, .9]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]] },  
  { p: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]], l: [[0, 1], [1, 2], [1, 3], [3, 4]] },  
  { p: [[0, 0], [2, 0], [0, 2], [2, 2], [1, 1]], l: [[0, 1], [1, 4], [4, 2], [2, 3]] },  
  { p: [[0, 0], [1, .3], [1.6, 1], [1.4, 2], [.6, 2.4], [-.3, 2], [-.6, 1.2], [0, .8]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]] },  
  { p: [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2], [.9, .9], [-.9, -.9]], l: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6]] },  
  { p: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2], [0, 3], [1, 3]], l: [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [2, 4], [4, 6], [1, 3], [3, 5], [5, 7]] },  
  { p: [[1, 0], [1, 1], [1, 2], [0, 1.5], [2, 1.5], [-.5, 2.3], [2.5, 2.3], [1, 3]], l: [[0, 1], [1, 2], [2, 7], [1, 3], [1, 4], [3, 5], [4, 6]] },  
  { p: [[0, 0], [1, 0], [1.5, .9], [1, 1.8], [0, 1.8], [-.5, .9], [.5, .9]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [6, 0], [6, 2], [6, 4]] },  
  { p: [[0, 0], [1, 1.4], [0, 3], [-1, 1.4], [0, 1.4]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 2]] },  
  { p: [[0, 0], [1, .5], [2, .2], [2.4, 1], [1.6, 1.6], [.6, 1.9], [.2, 2.7], [1, 3.2], [2.1, 3.1], [2.9, 3.6]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9]] },  
  { p: [[0, 0], [1, .2], [1.1, 1.2], [.1, 1], [-1, -.8], [-1.8, -1.6], [2, -.6], [2.6, -1.6], [-.8, 1.8], [-1.4, 2.8], [2, 2], [2.8, 2.8]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 5], [1, 6], [6, 7], [3, 8], [8, 9], [2, 10], [10, 11]] },  
   
  { p: [[0.2, 0.0], [0.3, 0.4], [-0.2, 0.7], [-0.8, 0.4], [-1.0, -0.5], [-0.3, -1.3], [1.0, -1.2], [1.8, 0.0], [1.2, 1.6], [-0.5, 2.2]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9]] },  
  { p: [[1.4, 0.0], [0.9, 1.1], [-0.3, 1.4], [-1.3, 0.6], [-1.3, -0.6], [-0.3, -1.4], [0.9, -1.1], [0, 0]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [7, 0], [7, 2], [7, 4]] },  
  { p: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2], [3, 3], [4, 3]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]] },  
  { p: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1.2], [1, 1.2], [2, 1.2], [3, 1.2], [4, 1.2]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [1, 6], [2, 7], [3, 8], [4, 9]] },  
  { p: [[0.0, 0.0], [0.7, 0.7], [1.4, 0.9], [2.1, 0.4], [2.8, -0.4], [3.5, -0.9], [4.2, -0.7], [4.9, 0.0], [5.6, 0.7], [6.3, 0.9], [7.0, 0.4]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10]] },  
  { p: [[-2.0, 1.8], [-1.5, 1.0], [-1.0, 0.5], [-0.5, 0.1], [0.0, 0.0], [0.5, 0.1], [1.0, 0.5], [1.5, 1.0], [2.0, 1.8]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]] },  
  { p: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], l: [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 2]] },  
  { p: [[0.0, 1.3], [1.2, 0.4], [0.8, -1.1], [-0.8, -1.1], [-1.2, 0.4]], l: [[0, 2], [2, 4], [4, 1], [1, 3], [3, 0]] },  
  { p: [[0, 0], [0, 1], [0, 2], [0, 3], [-1, 2], [1, 2], [0, -0.8], [-0.7, 0.6], [0.7, 0.6]], l: [[0, 1], [1, 2], [2, 3], [4, 2], [2, 5], [0, 6], [7, 1], [1, 8]] },  
  { p: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [-1, 1], [1, 1], [-0.7, 3], [0.7, 3]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [5, 1], [1, 6], [7, 3], [3, 8]] },  
  { p: [[-1.4, -0.7], [-1.0, -1.2], [-0.5, -1.5], [0.1, -1.6], [0.7, -1.4], [1.2, -1.0], [0.2, -1.8], [2.6, -1.7]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [6, 3], [3, 7]] },  
  { p: [[0, 0], [1.4, 0.9], [1.4, -0.9], [-1.4, 0.9], [-1.4, -0.9], [0, 1.2], [0, -1.2]], l: [[0, 1], [1, 2], [2, 0], [0, 3], [3, 4], [4, 0], [0, 5], [0, 6]] },  
  { p: [[0, 0], [3, 0], [0, 3], [1, 0], [2, 0], [0, 1], [0, 2], [1.2, 1.2]], l: [[0, 3], [3, 4], [4, 1], [0, 5], [5, 6], [6, 2], [3, 7], [7, 6]] },  
  { p: [[1.0, 1.2], [0.5, 2.1], [-0.5, 2.1], [-1.0, 1.2], [-0.5, 0.3], [0.5, 0.3], [0.5, -0.4], [-0.5, -0.3], [-1.0, -1.2], [-0.5, -2.0], [0.5, -2.1], [1.0, -1.2]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 6], [3, 6]] },  
  { p: [[0, 0], [-1.6, 2], [-0.8, 2.4], [0, 2.6], [0.8, 2.4], [1.6, 2]], l: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [2, 3], [3, 4], [4, 5]] },  
  { p: [[0, 0], [0, 1.2], [0, 2.4], [-1, 3.4], [1, 3.4], [-1.9, 4.2], [1.9, 4.2], [0, 3.6]], l: [[0, 1], [1, 2], [2, 3], [2, 4], [3, 5], [4, 6], [2, 7]] },  
  { p: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]], l: [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [0, 3], [3, 6], [1, 4], [4, 7], [2, 5], [5, 8]] },  
  { p: [[0, 2], [0.8, 0], [1.6, 2], [2.4, 0], [3.2, 2]], l: [[0, 1], [1, 2], [2, 3], [3, 4]] },  
  { p: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1], [1, 1]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [8, 1], [8, 3], [8, 5], [8, 7]] },  
  { p: [[0.2, 0.2], [-0.0, 0.6], [-0.7, 0.6], [-1.2, -0.1], [-1.0, -1.1], [0.2, -1.8], [1.6, -1.3], [-0.2, -0.2], [0.0, -0.6], [0.7, -0.6], [1.2, 0.1], [1.0, 1.1]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [7, 8], [8, 9], [9, 10], [10, 11], [0, 7]] },  
];
let TILDELT = { K: null, map: new Map() };
function velgMønster(k, n) {  
  if (TILDELT.K !== K) { TILDELT = { K, map: new Map() }; const brukt = new Set();
    const ks = [...K.values()].filter(c => c.noder?.length).sort((a, b) => b.noder.length - a.noder.length || a.id.localeCompare(b.id));
    for (const c of ks) { const maks = Math.max(c.noder.length, 5);
      let kand = MØNSTER.map((m, i) => ({ i, m: m.p.length })).filter(x => !brukt.has(x.i) && x.m <= maks);
      if (!kand.length) kand = MØNSTER.map((m, i) => ({ i, m: m.p.length })).filter(x => !brukt.has(x.i));
      if (!kand.length) kand = MØNSTER.map((m, i) => ({ i, m: m.p.length }));
      kand.sort((a, b) => b.m - a.m || hash(c.id + a.i) - hash(c.id + b.i));
      brukt.add(kand[0].i); TILDELT.map.set(c.id, kand[0].i); } }
  return MØNSTER[TILDELT.map.get(k.id) ?? 2];
}
window.__tild = () => ({ map: TILDELT.map, n: MØNSTER.length });
function plasserKlynge(k) {
  const ns = [...k.noder].sort((a, b) => (a.anbefalt_rekkefølge ?? 1e9) - (b.anbefalt_rekkefølge ?? 1e9) || a.id.localeCompare(b.id));
  const M = velgMønster(k, ns.length);
  const m = M.p.length, nab = M.p.map(() => []); M.l.forEach(([a, b], j) => { nab[a].push([b, j]); nab[b].push([a, j]); });
   
  const sett = new Set(), brukt = new Set(), vei = [];
  const ekstra = Math.max(0, ns.length - m), len = M.l.map(([a, b]) => Math.hypot(M.p[a][0] - M.p[b][0], M.p[a][1] - M.p[b][1]));
  const totLen = len.reduce((x, y) => x + y, 0) || 1; const per = len.map(L => Math.floor(ekstra * L / totLen)); let rest = ekstra - per.reduce((x, y) => x + y, 0);
  [...len.keys()].sort((a, b) => len[b] - len[a]).forEach(j => { if (rest > 0) { per[j]++; rest--; } });
  const linjePunkt = (j, fra) => { const [a, b] = M.l[j]; const e = per[j]; for (let q = 1; q <= e; q++) { const t = q / (e + 1); vei.push({ j, t: fra === a ? t : 1 - t }); } };
  const dfs = (v) => { sett.add(v); vei.push({ v }); for (const [w, j] of nab[v]) if (!sett.has(w)) { brukt.add(j); linjePunkt(j, v); dfs(w); } };
  for (let v = 0; v < m; v++) if (!sett.has(v)) dfs(v);
  M.l.forEach(([a], j) => { if (!brukt.has(j)) linjePunkt(j, a); });
   
  const xs = M.p.map(q => q[0]), ys = M.p.map(q => q[1]), bx = Math.max(...xs) - Math.min(...xs) || 1, by = Math.max(...ys) - Math.min(...ys) || 1;
  const sk = 420 / Math.max(bx, by), mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2;
  const speil = hash(k.id + 's') < .5 ? -1 : 1, rot = (hash(k.id + 'r') - .5) * .6, cs = Math.cos(rot), sn = Math.sin(rot);
  const pos = (x, y) => { const lx = (x - mx) * sk * speil, ly = (y - my) * sk; return [k.cx + lx * cs - ly * sn, k.cy + lx * sn + ly * cs]; };
  const pkt = (e) => e.v !== undefined ? M.p[e.v] : (() => { const [a, b] = M.l[e.j]; return [M.p[a][0] + (M.p[b][0] - M.p[a][0]) * e.t, M.p[a][1] + (M.p[b][1] - M.p[a][1]) * e.t]; })();
  const hjørne = new Map(), påLinje = M.l.map(() => []);
  ns.forEach((n, i) => { const e = vei[i]; if (!e) { const [x, y] = pos((hash(n.id) - .5) * bx + mx, (hash(n.id + 'y') - .5) * by + my); n.x = x; n.y = y; n.hoved = false; return; }
    const [x, y] = pos(...pkt(e)); n.x = x + (hash(n.id) - .5) * 8; n.y = y + (hash(n.id + 'q') - .5) * 8; n.hoved = e.v !== undefined;
    if (e.v !== undefined) hjørne.set(e.v, n.id); else påLinje[e.j].push([e.t, n.id]); });
  k.linjer = [];
  M.l.forEach(([a, b], j) => { if (!hjørne.has(a) || !hjørne.has(b)) return; const kjede = [hjørne.get(a), ...påLinje[j].sort((p, q) => p[0] - q[0]).map(q => q[1]), hjørne.get(b)];
    for (let i = 1; i < kjede.length; i++) k.linjer.push([kjede[i - 1], kjede[i]]); });
  k.ly = Math.min(...ns.map(n => n.y)) - 50;
}
function plasserKlyngeGammel(k) {
  const ids = new Set(k.noder.map(n => n.id)); const dyb = new Map();
  const d = (n, seen = new Set()) => { if (dyb.has(n.id)) return dyb.get(n.id); if (seen.has(n.id)) return 0; seen.add(n.id);
    const v = Math.max(0, ...(n.forkunnskaper || []).filter(f => ids.has(f)).map(f => d(N.get(f), seen) + 1)); dyb.set(n.id, v); return v; };
  k.noder.forEach(n => d(n));
  const maks = Math.max(1, ...dyb.values());
  const kol = new Map(); for (const n of k.noder) { const v = dyb.get(n.id); if (!kol.has(v)) kol.set(v, []); kol.get(v).push(n); }
  const rot = (hash(k.id + 'r') - .5) * 0.9, cs = Math.cos(rot), sn = Math.sin(rot);
  for (const [v, ns] of kol) { ns.sort((a, b) => (a.anbefalt_rekkefølge ?? 0) - (b.anbefalt_rekkefølge ?? 0));
    ns.forEach((n, i) => { const lx = (v / maks - .5) * 400 + (hash(n.id) - .5) * 40, ly = (ns.length === 1 ? 0 : (i / (ns.length - 1) - .5) * Math.min(400, ns.length * 70)) + (hash(n.id + 'q') - .5) * 40 + Math.sin(v * 1.3) * 30;
      n.x = k.cx + lx * cs - ly * sn; n.y = k.cy + lx * sn + ly * cs; }); }
}

 
const TRINN = ['Tåke', 'Tent', 'Glødende', 'Strålende', 'Mestret', 'Forankret'];
const st = (id) => S.stj[id] || (S.stj[id] = { p: 0, n: 0, k: 0, lvl: 1, max: 0, rec: [], mix: 0, n46: 0, k46: 0, due: 0, stab: 0, tm: 0, ecl: false, ut: false, anker: 0, rad: 0, feilRad: 0 });
 
const underArbeid = (id) => { const n = N.get(id); return !!(n && (n.under_arbeid || n.spillbar === false || K.get(n.klynge)?.under_arbeid)); };
const harMal = (id) => MAL.has(id) && !underArbeid(id);
function rate(s) { return s.rec.length ? s.rec.reduce((a, b) => a + b, 0) / s.rec.length : 0; }
function beregnTrinn(id) {
  const s = S.stj[id]; if (!s) return 0;
  let t = 0; const m = mål(id), r46 = s.n46 ? s.k46 / s.n46 : 0;
  if (s.p >= m * .15) t = 1;
  if (s.p >= m * .4 && s.max >= 4 && rate(s) >= .8) t = 2;
  if (s.p >= m * .75 && s.max >= 6 && (s.k46 || 0) >= m * .25 && r46 >= .8 && s.mix >= 3) t = 3;
  if (t >= 3 && s.ecl && s.anker >= 1) t = 4;
  if (t >= 4 && s.anker >= 3) t = 5;
  if (s.ut) t = Math.max(t, 2);
  return Math.max(t, s.tm || 0);
}
const mål = (id) => clamp(N.get(id)?.mestring?.oppgaver_mål || 60, 20, 200);
const trinn = (id) => S.stj[id] ? beregnTrinn(id) : 0;
function mestringPst(id) { const s = S.stj[id]; if (!s) return 0; const t = trinn(id);
  const m = mål(id); return Math.round(clamp([s.p / (m * .15) * .15, .15 + (s.p - m * .15) / (m * .25) * .2, .35 + (s.p - m * .4) / (m * .35) * .3, .65 + (s.ecl ? .15 : 0) + (s.anker ? .1 : 0), .9, 1][t] ?? 1, 0, 1) * 100); }
function nesteKrav(id) { const s = S.stj[id] || { p: 0, max: 0, mix: 0 }; const t = trinn(id);
  const m = mål(id); return [`Rundt ${Math.ceil(m * .15)} riktige på nivå 1–3`, `Rundt ${Math.ceil(m * .4)} riktige, nivå 4 nådd, treffrate minst 80 %`, `Rundt ${Math.ceil(m * .25)} riktige på nivå 4–6 med minst 80 % treff, og riktige svar i blandede økter`, 'Bestå Formørkelsen for klyngen og klare en repetisjon noen dager senere', 'Klare repetisjoner etter rundt 7 og 30 dager', 'Alt er oppnådd'][t]; }
const forfalt = (id) => { const s = S.stj[id]; return s && trinn(id) >= 1 && s.due && s.due < now(); };
const kometer = () => [...MAL.keys()].filter(id => N.has(id) && !underArbeid(id) && forfalt(id));

let STI = [];
function anbefalt() {  
  const sp = G.noder.filter(n => harMal(n.id)).sort((a, b) => (a.anbefalt_rekkefølge ?? 1e9) - (b.anbefalt_rekkefølge ?? 1e9));
  const fra = S.start?.ord ?? -Infinity; const ut = sp.filter(n => trinn(n.id) < 2 && n.farge !== 'rød' && (n.anbefalt_rekkefølge ?? 1e9) >= fra);
  return (ut.length ? ut : sp.filter(n => trinn(n.id) < 2 && n.farge !== 'rød')).slice(0, 3);
}
function hull(id, dybde = 2) { const ut = new Map(); const gå = (i, d) => { if (d > dybde) return; for (const f of (N.get(i)?.forkunnskaper || [])) { if (trinn(f) < 1 && !ut.has(f)) ut.set(f, d); gå(f, d + 1); } }; gå(id, 1); return [...ut.keys()].map(i => N.get(i)).filter(Boolean); }
function naboer(id) { const ut = new Set(); const n = N.get(id); if (!n) return [];
  for (const f of n.forkunnskaper || []) ut.add(f); for (const b of BARN.get(id) || []) ut.add(b);
  for (const m of K.get(n.klynge)?.noder || []) ut.add(m.id);
  ut.delete(id); return [...ut].filter(i => harMal(i) && trinn(i) >= 1); }

 
let AC = null;
function lyd(type, i = 0) {
  if (!S.inn.lyd) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch { return; }
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const tone = (semi, t0, dur, vol = .12, form = 'sine') => { const o = AC.createOscillator(), g = AC.createGain(); o.type = form; o.frequency.value = 392 * 2 ** (semi / 12);
    g.gain.setValueAtTime(0, AC.currentTime + t0); g.gain.linearRampToValueAtTime(vol, AC.currentTime + t0 + .01); g.gain.exponentialRampToValueAtTime(.0005, AC.currentTime + t0 + dur);
    o.connect(g).connect(AC.destination); o.start(AC.currentTime + t0); o.stop(AC.currentTime + t0 + dur + .05); };
  if (type === 'ok') { const s = PENTA[Math.min(i, PENTA.length - 1)]; tone(s, 0, .35); tone(s + 12, 0, .25, .04, 'triangle'); }
  else if (type === 'gull') { [0, 4, 7, 12].forEach((s, k) => tone(s + 7, k * .07, .4, .09, 'triangle')); }
  else if (type === 'feil') tone(-5, 0, .3, .06, 'sine');
  else if (type === 'tenn') { [0, 7, 12, 16, 19].forEach((s, k) => tone(s, k * .09, .6, .08)); }
  else if (type === 'akkord') { [-12, -5, 0, 4, 7].forEach(s => tone(s, 0, 2.2, .07, 'sine')); [12, 16, 19, 24].forEach((s, k) => tone(s, .4 + k * .15, .8, .05, 'triangle')); }
  if (navigator.vibrate && (type === 'ok' || type === 'gull')) try { navigator.vibrate(12); } catch {}
}

 
const bg = $('#bg'), kart = $('#kart'), fx = $('#fx');
let W = 0, H = 0, DPR = 1;
const BGSTJ = Array.from({ length: 3 }, (_, l) => Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * (l + 1) * .5 + .2, a: Math.random() * .6 + .2 })));
function storrelse() { DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  for (const c of [bg, kart, fx]) { c.width = W * DPR; c.height = H * DPR; } tegnBg(); tegnKart(); }
let skitten = true; const merk = () => { skitten = true; };
function tegnBg() { skitten = true; const c = bg.getContext('2d'); c.setTransform(DPR, 0, 0, DPR, 0, 0); c.fillStyle = '#07090c'; c.fillRect(0, 0, W, H);
  BGSTJ.forEach((lag, l) => { const p = (l + 1) * .04; for (const s of lag) { const x = ((s.x * W * 1.5 - kam.x * p * kam.z) % (W * 1.5) + W * 1.5) % (W * 1.5) - W * .25, y = ((s.y * H * 1.5 - kam.y * p * kam.z) % (H * 1.5) + H * 1.5) % (H * 1.5) - H * .25;
    c.globalAlpha = s.a; c.fillStyle = '#cfe8ff'; c.beginPath(); c.arc(x, y, s.r, 0, 7); c.fill(); } }); c.globalAlpha = 1; }
const GLYF = '∫∑∂∞π√λεδθφΩ∇≈≠≤≥0123456789xyzαβγ'.split('');
 
const kam = { x: 0, y: 0, z: .3 };
let valgt = null, tid = 0, sveip = null;
const tilSkjerm = (x, y) => [(x - kam.x) * kam.z + W / 2, (y - kam.y) * kam.z + H / 2];
const tilVerden = (sx, sy) => [(sx - W / 2) / kam.z + kam.x, (sy - H / 2) / kam.z + kam.y];
function tegnKart() {
  if (!W) return;
  const c = kart.getContext('2d'); c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, W, H);
  if (!G.noder.length) return;
  const z = kam.z, t = tid;
   
  for (const e of Object.values(EMNESENTER)) { const [sx, sy] = tilSkjerm(e.x, e.y), r = e.r * z; const col = EMNEFARGE[e.emne] || [180, 180, 180];
    const gr = c.createRadialGradient(sx, sy, 0, sx, sy, r); gr.addColorStop(0, `rgba(${col},.10)`); gr.addColorStop(1, `rgba(${col},0)`); c.fillStyle = gr; c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill();
    if (e.ua) { c.setLineDash([14, 10]); c.strokeStyle = 'rgba(255,209,102,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, r * .9, 0, 7); c.stroke(); c.setLineDash([]); } }
   
  c.lineWidth = 1;
  for (const n of G.noder) for (const f of n.forkunnskaper || []) { const m = N.get(f); if (!m) continue;
    const [ax, ay] = tilSkjerm(m.x, m.y), [bx, by] = tilSkjerm(n.x, n.y);
    if (Math.max(ax, bx) < -50 || Math.min(ax, bx) > W + 50 || Math.max(ay, by) < -50 || Math.min(ay, by) > H + 50) continue;
    const begge = false;
    const fokus = valgt && (valgt === n.id || valgt === f);
    if (!fokus) continue;  
    c.strokeStyle = begge ? `rgba(${hexRgb(K.get(n.klynge)?.farge || '#4ade80')},.85)` : fokus ? 'rgba(92,225,255,.6)' : m.klynge === n.klynge ? 'rgba(200,220,240,.13)' : 'rgba(200,220,240,.05)';
    c.lineWidth = begge ? 2 : fokus ? 1.5 : 1;
    c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
   
  for (const k of K.values()) { if (!k.linjer) continue; const kf = hexRgb(k.farge || '#4ade80'), ecl = S.formork?.[k.id];
    for (const [a, b] of k.linjer) { const A = N.get(a), B = N.get(b); if (!A || !B) continue; const [ax, ay] = tilSkjerm(A.x, A.y), [bx, by] = tilSkjerm(B.x, B.y);
      if (Math.max(ax, bx) < -50 || Math.min(ax, bx) > W + 50 || Math.max(ay, by) < -50 || Math.min(ay, by) > H + 50) continue;
      const lys = trinn(a) >= 1 && trinn(b) >= 1;
      c.strokeStyle = ecl ? `rgba(${kf},.85)` : lys ? `rgba(${kf},.55)` : 'rgba(200,220,240,.16)'; c.lineWidth = ecl ? 2.2 : lys ? 1.6 : 1;
      c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); } }
   
  const neste = anbefalt();
  const sti = STI.filter(n => trinn(n.id) < 1 && (n.anbefalt_rekkefølge ?? 1e9) >= (S.start?.ord ?? -Infinity)).slice(0, 14);
  if (sti.length > 1) { c.setLineDash([3, 7]); c.strokeStyle = 'rgba(92,225,255,.28)'; c.lineWidth = 1.5; c.beginPath();
    sti.forEach((n, i) => { const [sx, sy] = tilSkjerm(n.x, n.y); i ? c.lineTo(sx, sy) : c.moveTo(sx, sy); }); c.stroke(); c.setLineDash([]); }
  if (neste.length) { c.setLineDash([6, 6]); c.lineDashOffset = -t * 20; c.strokeStyle = 'rgba(92,225,255,.7)'; c.lineWidth = 1.5; c.beginPath();
    neste.forEach((n, i) => { const [sx, sy] = tilSkjerm(n.x, n.y); i ? c.lineTo(sx, sy) : c.moveTo(sx, sy); }); c.stroke(); c.setLineDash([]); }
   
  let sveipK = null, sveipP = 0;
  if (sveip) { sveipP = (performance.now() - sveip.t0) / 1800; if (sveipP > 1) sveip = null; else sveipK = sveip.k; }
   
  const hullSett = valgt ? new Set(hull(valgt).map(n => n.id)) : null;
  for (const n of G.noder) {
    const [sx, sy] = tilSkjerm(n.x, n.y); if (sx < -30 || sx > W + 30 || sy < -30 || sy > H + 30) continue;
    const tr = trinn(n.id), col = FARGE[n.farge] || '#9aa', rgb = hexRgb(col);
    const ua = underArbeid(n.id), dim = ua ? .5 : forfalt(n.id) ? .7 : 1;
    const r = (2.2 + tr * 1.2) * clamp(z * 2.2, .7, 2.2) * (n.hoved === false ? .82 : n.hoved ? 1.2 : 1);
    const alfa = [.55, .75, .9, 1, 1, 1][tr] * dim;
    if (tr >= 1) { const gl = r * (3 + tr) * (tr === 2 ? 1 + .15 * Math.sin(t * 3 + n.x) : 1); const g = c.createRadialGradient(sx, sy, 0, sx, sy, gl);
      g.addColorStop(0, `rgba(${rgb},${.35 * dim})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.beginPath(); c.arc(sx, sy, gl, 0, 7); c.fill(); }
    if (tr >= 3) { c.strokeStyle = `rgba(${rgb},.5)`; c.lineWidth = 1; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4 + t * .2; c.beginPath(); c.moveTo(sx + Math.cos(a) * r * 1.6, sy + Math.sin(a) * r * 1.6); c.lineTo(sx + Math.cos(a) * r * 3.4, sy + Math.sin(a) * r * 3.4); c.stroke(); } }
    c.fillStyle = tr === 0 ? `rgba(${rgb},${alfa * .6})` : `rgba(${rgb},${alfa})`;
    if (n.farge === 'gul') { c.beginPath(); c.moveTo(sx, sy - r * 1.3); c.lineTo(sx + r * 1.3, sy); c.lineTo(sx, sy + r * 1.3); c.lineTo(sx - r * 1.3, sy); c.closePath(); c.fill(); }
    else { stjerne(c, sx, sy, r * 1.5, r * .65); c.fill(); }
    if (ua) { c.setLineDash([2, 3]); c.strokeStyle = 'rgba(255,209,102,.6)'; c.lineWidth = 1; c.beginPath(); c.arc(sx, sy, r * 2.4, 0, 7); c.stroke(); c.setLineDash([]); }
    if (n.farge === 'rød') { c.strokeStyle = `rgba(${rgb},${alfa})`; c.lineWidth = 1.2; c.beginPath(); c.arc(sx, sy, r * 2.2, 0, 7); c.stroke(); }
    if (tr >= 5) { c.strokeStyle = 'rgba(255,209,102,.7)'; c.lineWidth = 1.5; c.beginPath(); c.arc(sx, sy, r * 3, 0, 7); c.stroke(); }
    if (harMal(n.id)) { c.fillStyle = '#5ce1ff'; c.beginPath(); c.arc(sx + r * 1.9, sy - r * 1.6, Math.max(1.6, r * .38), 0, 7); c.fill(); }
    if (hullSett && hullSett.has(n.id)) { c.strokeStyle = `rgba(255,209,102,${.4 + .4 * Math.sin(t * 5)})`; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, r * 3.2, 0, 7); c.stroke(); }
    if (neste[0] && neste[0].id === n.id) { c.strokeStyle = `rgba(92,225,255,${.5 + .4 * Math.sin(t * 4)})`; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, r * 3.5 + 3 * Math.sin(t * 4), 0, 7); c.stroke(); }
    if (sveipK === n.klynge) { c.strokeStyle = `rgba(61,255,154,${1 - sveipP})`; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, r * (2 + sveipP * 8), 0, 7); c.stroke(); }
    if (valgt === n.id) sikte(c, sx, sy, r * 3 + 8);
  }
   
  c.textBaseline = 'middle'; etiketter.length = 0;
  if (z < .75) { c.textAlign = 'center';
    if (z >= .22) for (const k of K.values()) { if (!k.noder.length) continue; const [sx, sy] = tilSkjerm(k.cx, k.ly ?? k.cy - 250); const tot = k.noder.length, lys = k.noder.filter(n => trinn(n.id) >= 1).length;
      etikett(c, k.navn, sx, sy, z < .35 ? 12 : 14, k.under_arbeid ? '#ffd166' : '#f2f5f7', 'center', k.under_arbeid ? 'under arbeid' : `${lys}/${tot}`); }
    if (z < .22) for (const e of Object.values(EMNESENTER)) { const [sx, sy] = tilSkjerm(e.x, e.ua ? e.y + e.r * .9 + 140 : e.y - e.r + 120); etikett(c, e.emne === 'Grunnmur' ? 'GRUNNMUR' : e.emne === 'Dannelse' || e.emne === 'Videre' ? 'DANNELSE' : e.ua ? e.emne + ' · UNDER ARBEID' : e.emne, sx, sy, 15, e.ua ? '#ffd166' : e.emne === 'Grunnmur' ? '#e8d36a' : e.emne.startsWith('MEK') ? '#4ade80' : '#ff5c6c', 'center'); }
  } else {
    for (const k of K.values()) { if (!k.noder.length) continue; const [sx, sy] = tilSkjerm(k.cx, k.ly ?? k.cy - 260); etikett(c, k.under_arbeid ? k.navn + ' · under arbeid' : k.navn, sx, sy, 15, k.under_arbeid ? '#ffd166' : '#a9b4bd', 'center'); }
    if (z >= 1) for (const n of G.noder) { const [sx, sy] = tilSkjerm(n.x, n.y); if (sx < -100 || sx > W + 100 || sy < -20 || sy > H + 20) continue; etikett(c, n.navn, sx + 14, sy, 13, trinn(n.id) ? '#f2f5f7' : '#a9b4bd', 'left'); }
  }
}
const etiketter = [];
function etikett(c, txt, x, y, fs, farge, just, ekstra) {
  c.font = `500 ${fs}px Inter,system-ui,sans-serif`; const tekst = ekstra ? `${txt}  ${ekstra}` : txt; const w = c.measureText(tekst).width;
  let x0 = just === 'center' ? x - w / 2 : x;
  if (just === 'center') {  
    if (x + w / 2 < 0 || x - w / 2 > W) return; x0 = clamp(x0, 8, Math.max(8, W - w - 8));
    let ny = y, i = 0; const treffer = () => etiketter.some(b => x0 - 6 < b[2] && x0 + w + 6 > b[0] && ny - fs * .75 < b[3] && ny + fs * .75 > b[1]);
    while (treffer() && i++ < 4) ny += fs * 1.6; if (treffer()) return; y = ny; etiketter.push([x0 - 6, y - fs * .75, x0 + w + 6, y + fs * .75]); }
  c.fillStyle = 'rgba(7,9,12,.82)'; c.fillRect(x0 - 6, y - fs * .75, w + 12, fs * 1.5);
  c.fillStyle = farge; c.textAlign = 'left'; c.fillText(tekst, x0, y);
}
function stjerne(c, x, y, R1, R2) { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? R2 : R1, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }
function sikte(c, x, y, r) { c.strokeStyle = '#3dff9a'; c.lineWidth = 2; const l = r * .45; for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(x + dx * r, y + dy * r - dy * l); c.lineTo(x + dx * r, y + dy * r); c.lineTo(x + dx * r - dx * l, y + dy * r); c.stroke(); } }
function hexRgb(h) { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return '200,200,200'; const v = parseInt(m[1], 16); return `${v >> 16 & 255},${v >> 8 & 255},${v & 255}`; }

 
let kamMål = null;
function flyTil(x, y, z) { kamMål = { x, y, z: z ?? kam.z }; }
let sistPuls = 0, fxTom = true;
function løkke(ts) {
  tid = ts / 1000;
  const iOppgave = $('#okt').classList.contains('vis');
   
  if (!iOppgave && S.inn.bevegelse && !redusert.matches && ts - sistPuls > 83) { sistPuls = ts; skitten = true; }
  if (kamMål) { const k = redusert.matches || !S.inn.bevegelse ? 1 : .12; kam.x += (kamMål.x - kam.x) * k; kam.y += (kamMål.y - kam.y) * k; kam.z += (kamMål.z - kam.z) * k;
    if (Math.abs(kamMål.x - kam.x) < .5 && Math.abs(kamMål.z - kam.z) < .001) kamMål = null; tegnBg(); }
  if (!iOppgave && (skitten || sveip)) { skitten = false; tegnKart(); }
  if (PART.length || !fxTom) partikler();
  requestAnimationFrame(løkke);
}
function hjem() { const xs = G.noder.map(n => n.x), ys = G.noder.map(n => n.y); const bx = Math.max(...xs) - Math.min(...xs) + 600, by = Math.max(...ys) - Math.min(...ys) + 600;
  flyTil((Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2, Math.min(W / bx, H / by)); }
function zoom(f, sx = W / 2, sy = H / 2) { const [wx, wy] = tilVerden(sx, sy); const nz = clamp(kam.z * f, .04, 4); kam.x = wx - (sx - W / 2) / nz; kam.y = wy - (sy - H / 2) / nz; kam.z = nz; kamMål = null; tegnBg(); }

 
const pekere = new Map(); let dragStart = null, flyttet = false, knipDist = 0;
kart.addEventListener('pointerdown', e => { kart.setPointerCapture(e.pointerId); pekere.set(e.pointerId, { x: e.clientX, y: e.clientY }); dragStart = { x: e.clientX, y: e.clientY, kx: kam.x, ky: kam.y }; flyttet = false; kamMål = null;
  if (pekere.size === 2) { const [a, b] = [...pekere.values()]; knipDist = Math.hypot(a.x - b.x, a.y - b.y); } kart.classList.add('drar'); });
kart.addEventListener('pointermove', e => { if (!pekere.has(e.pointerId)) return; pekere.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pekere.size === 2) { const [a, b] = [...pekere.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (knipDist) zoom(d / knipDist, (a.x + b.x) / 2, (a.y + b.y) / 2); knipDist = d; flyttet = true; return; }
  const dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y; if (Math.hypot(dx, dy) > 5) flyttet = true;
  if (flyttet) { kam.x = dragStart.kx - dx / kam.z; kam.y = dragStart.ky - dy / kam.z; tegnBg(); } });
const slipp = e => { pekere.delete(e.pointerId); kart.classList.remove('drar'); if (pekere.size < 2) knipDist = 0;
  if (!flyttet && e.type === 'pointerup') { const hit = treff(e.clientX, e.clientY); if (hit) velg(hit.id); else { valgt = null; merk(); $('#panel').classList.remove('vis'); } }
  if (pekere.size === 1) { const p = [...pekere.values()][0]; dragStart = { x: p.x, y: p.y, kx: kam.x, ky: kam.y }; } };
kart.addEventListener('pointerup', slipp); kart.addEventListener('pointercancel', slipp);
kart.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); }, { passive: false });
function treff(sx, sy) { for (const k of K.values()) { if (!k.noder.length || kam.z < .22) continue; const [x, y] = tilSkjerm(k.cx, k.ly ?? k.cy - 250); if (Math.abs(x - sx) < Math.max(50, k.navn.length * 4.5) && Math.abs(y - sy) < 14) { velgKlynge(k.id); return null; } }
  let best = null, bd = 22; for (const n of G.noder) { const [x, y] = tilSkjerm(n.x, n.y); const d = Math.hypot(x - sx, y - sy); if (d < bd) { bd = d; best = n; } }
  if (!best && kam.z < .75) { for (const k of K.values()) { const [x, y] = tilSkjerm(k.cx, k.cy); if (Math.hypot(x - sx, y - sy) < 260 * kam.z) { velgKlynge(k.id); flyTil(k.cx, k.cy, 1.2); return null; } } } return best; }
$('#zInn').onclick = () => zoom(1.5); $('#zUt').onclick = () => zoom(1 / 1.5); $('#zHjem').onclick = hjem;
addEventListener('keydown', e => { if ($('#okt').classList.contains('vis') || $('#modal').classList.contains('vis')) return; if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (e.key === '+') zoom(1.3); if (e.key === '-') zoom(1 / 1.3); const p = 60 / kam.z;
  if (e.key === 'ArrowLeft') kam.x -= p; if (e.key === 'ArrowRight') kam.x += p; if (e.key === 'ArrowUp') kam.y -= p; if (e.key === 'ArrowDown') kam.y += p; tegnBg(); });

 
function velg(id) {
  valgt = id; merk(); const n = N.get(id); if (!n) return;
  const tr = trinn(id), s = S.stj[id], k = K.get(n.klynge);
  const hl = hull(id);
  
  const harO = harMal(id), ua = underArbeid(id), fra = n.flyttet_fra ? (K.get(n.flyttet_fra.klynge)?.navn || n.flyttet_fra.klynge) : null;
  const panel = $('#panel');
  panel.innerHTML = `<button class="lukk" aria-label="Lukk">×</button>
    <div class="merke"><span class="prikk" style="background:${FARGE[n.farge] || '#999'}"></span>${esc(n.farge === 'grønn' ? 'pensum' : n.farge === 'gul' ? 'grunnmur' : 'dannelse')} · <button class="lenke" id="bKl">${esc(k?.navn || '')}</button></div>
    <h2>${esc(n.navn)}</h2>
    <div class="sek">${esc(n.beskrivelse || '')}</div>
    <div class="trinn">${TRINN.map((t, i) => `<span class="${i <= tr && (i > 0 || tr === 0) ? 'på' : ''}">${t}</span>`).join('')}</div>
    <div class="maaler"><i style="width:${mestringPst(id)}%"></i></div>
    <div class="sek mono">mestring ${mestringPst(id)} %${s ? ` · ${s.k}/${s.n} riktige · nivå ${s.lvl}` : ''}${forfalt(id) ? ' · komet venter' : ''}</div>
    ${ua ? '' : `<div class="sek" style="margin-top:6px">Neste trinn: ${esc(nesteKrav(id))}</div>`}
    ${ua ? `<p class="sek" style="margin-top:12px;color:#ffd166"><b>Under arbeid.</b> ${esc(k?.emne || 'Denne sektoren')} er ikke spillbar ennå. Stjernen ligger klar i kartet, men oppgavene kommer når bøkene er på plass.${fra ? ` Flyttet hit fra ${esc(fra)}.` : ''}</p>` : harO ? '' : `<p class="sek" style="margin-top:12px">Oppgavene til denne stjernen kommer snart. Stjerner med en liten blå prikk kan spilles nå.</p>`}
    <div class="rad">
      ${harO ? `<button class="btn pri" id="bOv">▶ Øv på tema</button><button class="btn cy" id="bUt" title="8 blandede oppgaver. Klarer du 7, blir stjernen glødende med en gang.">Utprøving</button>` : ''}
      ${eclipseKlar(n.klynge) ? `<button class="btn au" id="bEcl">Formørkelse: ${esc(k?.navn || '')}</button>` : ''}
    </div>
    ${harO ? `<div class="rad"><button class="btn" id="bIntro">Intro og formler</button><button class="btn au" id="bTeori">${teoriKnapp(id)}</button></div>
    <div class="sek" style="margin-top:14px">Velg nivå (1 = lettest, 6 = eksamen):</div><div class="nivaer">${[1, 2, 3, 4, 5, 6].map(l => `<button data-l="${l}" class="${(s?.lvl || 1) === l ? 'på' : ''}" aria-label="Øv på nivå ${l}">${l}</button>`).join('')}</div>
    ${s ? `<button class="lenke" id="bNull" style="margin-top:10px">↺ Start stjernen på nytt</button>` : ''}` : ''}
    ${hl.length ? `<h3 style="font-size:1em;margin:18px 0 4px">Lurt å kunne først</h3><div class="sek">Et råd, ikke et krav.</div><div class="liste">${hl.slice(0, 6).map(h => `<button data-id="${esc(h.id)}"><span class="prikk" style="background:${FARGE[h.farge] || '#999'}"></span>${esc(h.navn)}${harMal(h.id) ? ' <span class="mono" style="color:var(--cy);font-size:12px">spillbar</span>' : ''}</button>`).join('')}</div>` : ''}
    ${(BARN.get(id) || []).length ? `<h3 style="font-size:1em;margin:18px 0 4px">Åpner veien til</h3><div class="liste">${BARN.get(id).slice(0, 6).map(b => N.get(b)).filter(Boolean).map(h => `<button data-id="${esc(h.id)}"><span class="prikk" style="background:${FARGE[h.farge] || '#999'}"></span>${esc(h.navn)}</button>`).join('')}</div>` : ''}
    `;
  panel.classList.add('vis');
  panel.querySelector('.lukk').onclick = () => { panel.classList.remove('vis'); valgt = null; };
  panel.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { const m = N.get(b.dataset.id); flyTil(m.x, m.y, Math.max(kam.z, 1.2)); velg(m.id); });
  $('#bOv') && ($('#bOv').onclick = () => startØkt(id, 'vanlig'));
  $('#bUt') && ($('#bUt').onclick = () => startØkt(id, 'utprøving'));
  $('#bEcl') && ($('#bEcl').onclick = () => startØkt(n.klynge, 'formørkelse'));
  $('#bKl') && ($('#bKl').onclick = () => velgKlynge(n.klynge));
  $('#bIntro') && ($('#bIntro').onclick = () => visIntro(id, false));
  $('#bTeori') && ($('#bTeori').onclick = () => kjøpTeori(id));
  panel.querySelectorAll('.nivaer button').forEach(b => b.onclick = () => { const l = +b.dataset.l; const x = st(id); x.lvl = l; x.rad = 0; x.feilRad = 0; (S.intro ||= {})[id] = 1; lagre(); startØkt(id, 'vanlig'); });
  $('#bNull') && ($('#bNull').onclick = () => nullstill(id));
  sys(`stjerne ${id} ${TRINN[tr].toLowerCase()} · mestring ${mestringPst(id)} %`);
}
const TEORIPRIS = 20;
function teoriFor(id) {
  const t = window.TEORI?.[id]; if (t) return t;
  const n = N.get(id); const fk = (n?.forkunnskaper || []).map(f => N.get(f)?.navn).filter(Boolean);
  return { intro: (n?.beskrivelse || '') + (fk.length ? `\n\nDu får mest ut av denne stjernen hvis du kan: ${fk.slice(0, 4).join(', ')}.` : ''), formler: [], teori: '', auto: true };
}
const avsnitt = (t) => String(t || '').split(/\n\n+/).filter(x => x.trim()).map(x => `<p>${mtex(x)}</p>`).join('');
function teoriHtml(t) { return (t.teori ? `<h3>Teori</h3>${avsnitt(t.teori)}` : '') + (t.eksempel ? `<h3>Eksempel</h3>${avsnitt(t.eksempel.oppgave)}${t.eksempel.losning?.length ? `<ol>${t.eksempel.losning.map(x => `<li>${mtex(x)}</li>`).join('')}</ol>` : ''}` : ''); }
function teoriKnapp(id) { const t = teoriFor(id); if (!t.teori && !t.eksempel) return 'Teori kommer snart'; return (S.teori || {})[id] ? 'Teori' : `Teori · ${TEORIPRIS} stjernestøv`; }
function introHtml(id, medTeori) {
  const t = teoriFor(id), n = N.get(id), tr = n?.mestring?.trinn;
  return `<div class="merke"><span class="prikk" style="background:${FARGE[n?.farge] || '#999'}"></span>${esc(K.get(n?.klynge)?.navn || '')}</div><h2>${esc(n?.navn || id)}</h2>${avsnitt(t.intro)}
    ${t.formler?.length ? `<h3>Formler</h3><div class="formler">${t.formler.map(f => `<div>${mtex(f)}</div>`).join('')}</div>` : ''}
    ${medTeori ? teoriHtml(t) : ''}
    ${tr?.length ? `<p class="sek">Nivåene: ${tr.map(x => `${x.trinn} ${esc(String(x.navn).toLowerCase())}`).join(' · ')}</p>` : ''}`;
}
function visIntro(id, førstegang) {
  const t = teoriFor(id), harTeori = !!(t.teori || t.eksempel);
  åpneModal(introHtml(id, førstegang) + (førstegang && harTeori ? `<p class="sek">Teorien er gratis nå. Senere koster den ${TEORIPRIS} stjernestøv å åpne (formlene er alltid gratis).</p>` : '')
    + `<div class="rad"><button class="btn pri" id="iStart">▶ ${førstegang ? 'Start første økt' : 'Øv på tema'}</button>${!førstegang && harTeori ? `<button class="btn au" id="iTeori">${teoriKnapp(id)}</button>` : ''}</div>`);
  $('#iStart').onclick = () => { (S.intro ||= {})[id] = 1; if (førstegang && harTeori) (S.teori ||= {})[id] = 1; lagre(); lukkModal(); startØkt(id, 'vanlig'); };
  $('#iTeori') && ($('#iTeori').onclick = () => kjøpTeori(id));
}
function kjøpTeori(id) {
  const t = teoriFor(id); if (!t.teori && !t.eksempel) { toast('Teorien til denne stjernen er ikke skrevet ennå.'); return; }
  const vis = () => åpneModal(introHtml(id, true) + `<div class="rad"><button class="btn pri" id="iStart">▶ Øv på tema</button></div>`) || ($('#iStart').onclick = () => { lukkModal(); startØkt(id, 'vanlig'); });
  if ((S.teori ||= {})[id]) return vis();
  if (S.stov < TEORIPRIS) { toast(`Teorien koster ${TEORIPRIS} stjernestøv. Du har ${S.stov}. Løs noen oppgaver først!`); return; }
  S.stov -= TEORIPRIS; S.teori[id] = 1; lagre(); oppdaterTopp(); toast(`Teori låst opp for ${N.get(id)?.navn || id} (−${TEORIPRIS} stjernestøv).`); vis(); if (valgt === id) velg(id);
}
function visFormler() { const id = O?.plan[O.i]?.id; if (!id) return; const t = teoriFor(id);
  åpneModal(`<h2>Formler · ${esc(N.get(id)?.navn || id)}</h2>${t.formler?.length ? `<div class="formler">${t.formler.map(f => `<div>${mtex(f)}</div>`).join('')}</div>` : '<p class="sek">Ingen formler registrert for denne stjernen ennå.</p>'}${(S.teori || {})[id] ? teoriHtml(t) : ''}<div class="rad"><button class="btn pri" id="fLukk">Tilbake til oppgaven</button></div>`);
  $('#fLukk').onclick = lukkModal; }
function nullstill(id) {
  const n = N.get(id);
  åpneModal(`<h2>Start ${esc(n?.navn || id)} på nytt?</h2><p>Mestring, nivå og hvilke oppgaver du har sett, nullstilles for denne stjernen. Stjernestøvet og teorien du har låst opp, beholder du.</p>
    <div class="rad"><button class="btn pri" id="nJa">Ja, start på nytt</button><button class="btn" id="nNei">Avbryt</button></div>`);
  $('#nJa').onclick = () => { delete S.stj[id]; if (S.sett) delete S.sett[id]; lagre(); lukkModal(); oppdaterAlt(); toast(`${n?.navn || id} er nullstilt. Du starter på nivå 1.`); };
  $('#nNei').onclick = lukkModal;
}
const minOrd = (k) => Math.min(...k.noder.map(n => n.anbefalt_rekkefølge ?? 1e9));
function velgKlynge(kid) {
  const k = K.get(kid); if (!k) return; valgt = null; merk();
  const ns = [...k.noder].sort((a, b) => (a.anbefalt_rekkefølge ?? 1e9) - (b.anbefalt_rekkefølge ?? 1e9));
  const spill = ns.filter(n => harMal(n.id)), lys = ns.filter(n => trinn(n.id) >= 1).length;
  const første = spill.find(n => trinn(n.id) < 2) || spill[0];
  const panel = $('#panel');
  panel.innerHTML = `<button class="lukk" aria-label="Lukk">×</button>
    <div class="merke"><span class="prikk" style="background:${esc(k.farge || '#999')}"></span>stjernetegn · ${esc(k.emne || '')}</div>
    <h2>${esc(k.navn)}</h2>
    <div class="sek">${lys} av ${ns.length} stjerner tent · ${spill.length} kan spilles${S.formork?.[kid] ? ' · formørkelse bestått' : ''}</div>
    <div class="rad">${første ? `<button class="btn pri" id="kStart">▶ Start på nivå 1</button>` : ''}<button class="btn" id="kStartpkt">Gjør til startpunkt</button>${eclipseKlar(kid) ? `<button class="btn au" id="kEcl">Formørkelse</button>` : ''}</div>
    <div class="liste" style="margin-top:14px">${ns.map(n => `<button data-id="${esc(n.id)}"><span class="prikk" style="background:${FARGE[n.farge] || '#999'}"></span>${esc(n.navn)} <span class="mono sek" style="margin-left:auto">${harMal(n.id) ? TRINN[trinn(n.id)].toLowerCase() : 'kommer'}</span></button>`).join('')}</div>`;
  panel.classList.add('vis');
  panel.querySelector('.lukk').onclick = () => panel.classList.remove('vis');
  panel.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { const m = N.get(b.dataset.id); flyTil(m.x, m.y, Math.max(kam.z, 1.2)); velg(m.id); });
  $('#kStart') && ($('#kStart').onclick = () => { const x = st(første.id); x.lvl = 1; lagre(); startØkt(første.id, 'vanlig'); });
  $('#kStartpkt').onclick = () => { S.start = { ord: minOrd(k), navn: k.navn }; lagre(); oppdaterAlt(); toast(`Startpunkt: ${k.navn}. «Spill» foreslår nå stjerner herfra.`); };
  $('#kEcl') && ($('#kEcl').onclick = () => startØkt(kid, 'formørkelse'));
  flyTil(k.cx, k.cy, Math.max(kam.z, .9));
  sys(`stjernetegn ${k.navn}`);
}
function velgStart(førstegang) {
  const ordEmne = (e) => Math.min(...G.noder.filter(n => n.emne === e && harMal(n.id)).map(n => n.anbefalt_rekkefølge ?? 1e9));
  const emner = [['Grunnmur', 'Fra bunnen: tall, algebra, ligninger, funksjoner og trigonometri.'], ['MEK1000', 'Rett på kalkulus: grenser, derivasjon, integrasjon, komplekse tall og lineær algebra.'], ['MEK2200', 'Sannsynlighet og statistikk.'], ['MEK2000', 'Rekker, funksjoner av flere variable, optimering, egenverdier og systemer.'], ['MATTE3000', 'Kurver, felt, dobbelt-, trippel- og flateintegraler.'], ['MATTE4000', 'Differensialligninger, Laplace, Fourier og partielle differensialligninger.']].filter(([e]) => isFinite(ordEmne(e)));
  const kl = [...K.values()].filter(k => k.noder.some(n => harMal(n.id))).sort((a, b) => minOrd(a) - minOrd(b));
  åpneModal(`<h2>${førstegang ? 'Hvor vil du begynne?' : 'Velg startpunkt'}</h2><p class="sek">Ingenting er låst. Startpunktet bestemmer bare hva «Spill»-knappen foreslår, og du kan endre det når som helst.</p>
    <div class="liste">${emner.map(([e, t]) => `<button data-e="${esc(e)}" style="flex-direction:column;align-items:flex-start;gap:2px"><b>${esc(e)}</b><span class="sek">${esc(t)}</span></button>`).join('')}</div>
    <h3 style="font-size:1em;margin:16px 0 4px">… eller velg et stjernetegn</h3>
    <div class="liste">${kl.map(k => `<button data-k="${esc(k.id)}"><span class="prikk" style="background:${esc(k.farge || '#999')}"></span>${esc(k.navn)}<span class="mono sek" style="margin-left:auto">${esc(k.emne || '')}</span></button>`).join('')}</div>`);
  $('#mboks').querySelectorAll('[data-e]').forEach(b => b.onclick = () => { const e = b.dataset.e; S.start = { ord: ordEmne(e), navn: e }; lagre(); lukkModal(); oppdaterAlt(); const n = anbefalt()[0]; if (n) { flyTil(n.x, n.y, 1); velg(n.id); } });
  $('#mboks').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = K.get(b.dataset.k); S.start = { ord: minOrd(k), navn: k.navn }; lagre(); lukkModal(); oppdaterAlt(); velgKlynge(k.id); });
}
function eclipseKlar(kid) { const sp = (K.get(kid)?.noder || []).filter(n => harMal(n.id) && n.farge !== 'rød'); return sp.length >= 2 && sp.every(n => trinn(n.id) >= 3) && sp.some(n => trinn(n.id) < 4); }

 
let O = null;  
const genL = (l) => Math.round(1 + (l - 1) * 1.8);  


let sisteSkj = '';
function bokKandidater(id, L) {
  const ut = [];
  for (const m of MAL.get(id) || []) if (m.statisk) m.statisk.forEach((o, i) => { const nv = o.nivå ?? (m.nivåer ? null : L); if (nv === L || (m.nivåer && m.nivåer.includes(L) && !o.nivå)) ut.push({ m, o, key: o.id || `${m.id}#${i}` }); });
  return ut;
}
function antallBok(id) { let n = 0; for (const m of MAL.get(id) || []) if (m.statisk) n += m.statisk.length; return n; }


function vanskeRang(bok) {
  const pos = (k) => { const nums = String(k).match(/\d+|[a-z]$/gi) || []; return nums.map(x => /^\d+$/.test(x) ? +x : (x.toLowerCase().charCodeAt(0) - 96) / 30); };
  const grp = (k) => String(k).replace(/[\d.].*$/, '');
  const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] ?? -1) - (b[i] ?? -1); if (d) return d; } return 0; };
  const pct = (vals) => { const idx = vals.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]); const r = new Array(vals.length); idx.forEach(([, i], j) => r[i] = vals.length > 1 ? j / (vals.length - 1) : .5); return r; };
  const len = bok.map(b => String(b.o.tekst || '').length), steg = bok.map(b => (b.o.steg || []).length);
  const pl = pct(len), ps = pct(steg), pp = bok.map(() => .5);
  const grupper = {}; bok.forEach((b, i) => (grupper[grp(b.key)] ||= []).push(i));
  for (const ix of Object.values(grupper)) { const sort = [...ix].sort((a, b) => cmp(pos(bok[a].key), pos(bok[b].key))); sort.forEach((i, j) => pp[i] = sort.length > 1 ? j / (sort.length - 1) : .5); }
  bok.forEach((b, i) => b.v = .45 * pp[i] + .3 * ps[i] + .25 * pl[i]);
  return bok;
}
function lagOppgave(id, L, kilde, ekstra = {}) {
  const sett = (S.sett ||= {}); const brukt = (sett[id] ||= []);
  let bok = bokKandidater(id, L);
  if (!bok.length) for (const d of [-1, 1, -2, 2, -3, 3, -4, 4, -5, 5]) { const b = bokKandidater(id, L + d); if (b.length) { bok = b; break; } }
  if (!bok.length) throw new Error('Ingen bokoppgaver for ' + id);
  if (bok.length > 1 && ekstra.unngå) { const u = bok.filter(b => b.m.id !== ekstra.unngå); if (u.length) bok = u; }
  let ubrukt = bok.filter(b => !brukt.includes(b.key));
  if (!ubrukt.length) for (const d of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5]) { const u = bokKandidater(id, L + d).filter(b => !brukt.includes(b.key)); if (u.length) { bok = ubrukt = u; break; } }  
  const gulb = L >= 4 ? ubrukt.filter(b => (b.o.kilde || b.m.kilde) === '★') : [];  
  const skj = b => String(b.o.tekst).replace(/[0-9{},.+\-]+/g, '#'); let kand = gulb.length ? gulb : ubrukt; const ulik = kand.filter(b => skj(b) !== sisteSkj); if (ulik.length) kand = ulik;
  const valgt = ubrukt.length ? R.pick(vanskeRang(kand).sort((a, b) => a.v - b.v).slice(0, 3)) : bok.sort((a, b) => brukt.indexOf(a.key) - brukt.indexOf(b.key))[0];
  if (valgt?.o) sisteSkj = skj(valgt);
  const mal = valgt.m, o = valgt.o, key = valgt.key;
  brukt.splice(brukt.indexOf(key) >>> 0, brukt.includes(key) ? 1 : 0); brukt.push(key); if (brukt.length > 400) brukt.shift();
  return Object.assign({ type: mal.type, form: mal.form, kilde: mal.kilde, mal: mal.id, stjerne: id, fra: kilde, bok: true }, o, { nivå: L }, ekstra);
}
function fraBegrep(m, L, id) {  
  const brukt = ((S.sett ||= {})[id] ||= []);
  const alle = m.statisk.map((o, i) => ({ o, key: o.id || `${m.id}#${i}` }));
  let kand = alle.filter(b => (b.o.nivå ?? L) === L); if (!kand.length) kand = alle.filter(b => Math.abs((b.o.nivå ?? L) - L) <= 1); if (!kand.length) kand = alle;
  const ubrukt = kand.filter(b => !brukt.includes(b.key));
  const v = ubrukt.length ? R.pick(ubrukt) : kand.sort((p, q) => brukt.indexOf(p.key) - brukt.indexOf(q.key))[0];
  const i = brukt.indexOf(v.key); if (i >= 0) brukt.splice(i, 1); brukt.push(v.key); if (brukt.length > 400) brukt.shift();
  return { ...v.o };
}
function startØkt(id, modus = 'vanlig', antall) {
  if (modus === 'formørkelse' ? K.get(id)?.under_arbeid : underArbeid(id)) { sys(`${id} er under arbeid og kan ikke spilles ennå`); return; }
  if (modus === 'vanlig' && !antall && trinn(id) === 0 && !(S.intro ||= {})[id] && harMal(id) && !O) { visIntro(id, true); return; }
  lyd('init'); $('#panel').classList.remove('vis'); lukkModal();
  let n = antall || (modus === 'utprøving' ? 8 : modus === 'formørkelse' ? 12 : S.inn.oktLengde || 10);
  if (modus === 'vanlig' && !antall) { const ab = antallBok(id); if (ab && ab < n) n = ab; }  
  const plan = [];
  if (modus === 'formørkelse') { const sp = R.shuffle(K.get(id).noder.filter(x => harMal(x.id) && x.farge !== 'rød').map(x => x.id)); for (let i = 0; i < Math.max(n, sp.length); i++) plan.push({ id: sp[i % sp.length], fra: 'formørkelse', L: R.int(4, 6) }); }
  else if (modus === 'utprøving') { for (let i = 0; i < n; i++) plan.push({ id, fra: 'utprøving', L: 2 + Math.floor(i / 2) }); }
  else {
    const tr = trinn(id), kom = kometer().filter(k => k !== id), nab = naboer(id);
    const nK = 0, nN = 0;  
    const rest = n - nK - nN;
    const biter = [...Array(nK).fill(0).map((_, i) => ({ id: kom[i], fra: 'komet' })), ...Array(nN).fill(0).map(() => ({ id: R.pick(nab), fra: 'nabo' }))];
    for (let i = 0; i < rest; i++) plan.push({ id, fra: 'aktiv' });
     
    for (const b of R.shuffle(biter)) plan.splice(1 + Math.floor(R.f() * plan.length), 0, b);
  }
  O = { id, modus, plan, i: 0, res: [], kombo: 0, besteK: 0, stov: 0, gull: 0, kometer: 0, før: Object.fromEntries([...new Set(plan.map(p => p.id))].map(i => [i, trinn(i)])),
    strekkOm: R.int(4, 6), start: now(), forrigeMal: null, hintMax: modus === 'formørkelse' ? 1 : 3 };
  $('#okt').classList.add('vis');
  visOppgave();
}
function visOppgave() {
  const p = O.plan[O.i];
  const s = st(p.id);
  let L = p.L ?? s.lvl, strekk = false;
  if (O.modus === 'vanlig' && p.fra === 'aktiv' && p.L === undefined && O.i < 2 && L > 1) L -= 1;  
  if (O.modus === 'vanlig' && p.fra === 'aktiv') { O.strekkOm--; if (O.strekkOm <= 0) { strekk = L < 6; L = Math.min(6, L + 1); O.strekkOm = R.int(4, 6); } }
  const opg = lagOppgave(p.id, L, p.fra, { unngå: O.forrigeMal });
  opg.strekk = strekk; O.forrigeMal = opg.mal;
  O.opg = opg; O.forsøk = 0; O.hint = 0; O.t0 = now(); O.ferdig = false; O.nestenBrukt = false;
  const n = N.get(p.id);
  $('#hPrikk').style.background = FARGE[n?.farge] || '#999';
  $('#hNavn').textContent = n?.navn || p.id;
  $('#hNiva').textContent = '●'.repeat(opg.nivå) + '○'.repeat(6 - opg.nivå) + ` nivå ${opg.nivå}/6`;
  $('#hKilde').textContent = { komet: '· komet', nabo: '· blandet', formørkelse: '· formørkelse', utprøving: '· utprøving', aktiv: '' }[p.fra] + (strekk ? ' · utfordring: dobbelt stjernestøv' : '');
  $('#hKilde').textContent = $('#hKilde').textContent.replace(/^\s*·\s*/, '');
  $('#kombo').textContent = O.kombo >= 2 ? `${O.kombo}× kombo` : '';
  $('#ministjerne i').style.width = mestringPst(p.id) + '%';
  $('#ministjerne i').style.background = FARGE[n?.farge] || '#4ade80';
  $('#framdrift').innerHTML = O.plan.map((_, i) => `<i class="${i < O.res.length ? (O.res[i] ? 'ok' : 'feil') : i === O.i ? 'na' : ''}"></i>`).join('');
  $('#tekst').innerHTML = mtex(opg.tekst);
  $('#hint').innerHTML = ''; const tb = $('#tilbake'); tb.className = ''; tb.innerHTML = '';
  lagSvarfelt(opg);
  knapper('svar');
  $('#kort').scrollIntoView({ block: 'start' });
  setTimeout(() => { const i = $('#svarfelt input:not([type=range])'); i && i.focus({ preventScroll: true }); }, 30);
}
function knapper(fase) {
  const k = $('#knapper');
  if (fase === 'svar') {
    k.innerHTML = `<button class="btn pri" id="kSjekk">Sjekk svar</button><button class="btn cy" id="kHint">Hint (${O.hint}/${antHint()})</button><button class="btn" id="kVet">Vis løsning</button><button class="btn" id="kForm">Formler</button><span class="sek mono">${O.i + 1}/${O.plan.length}</span><button class="btn" id="kAvbryt" title="Avslutt økta">Avslutt</button>`;
    $('#kSjekk').onclick = svar; $('#kHint').onclick = hint; $('#kVet').onclick = () => avgjør(false, null, true); $('#kForm').onclick = visFormler; $('#kAvbryt').onclick = () => slutt(true);
    if (O.hint >= antHint()) $('#kHint').disabled = true;
    if (O.opg.type === 'flervalg') $('#kSjekk').remove();
  } else {
    k.innerHTML = `<button class="btn pri" id="kNeste">${O.i + 1 >= O.plan.length ? 'Se oppsummering' : 'Neste →'}</button><span class="sek mono">Enter for å gå videre</span>`;
    $('#kNeste').onclick = neste; setTimeout(() => $('#kNeste')?.focus({ preventScroll: true }), 30);
  }
}
addEventListener('keydown', e => { if (!$('#okt').classList.contains('vis') || $('#modal').classList.contains('vis')) return; if (e.target.tagName === 'SUMMARY') return;
  if (e.key === 'Enter') { if (O?.ferdig) { e.preventDefault(); neste(); } else if (e.target.tagName === 'INPUT' && e.target.type !== 'range') { e.preventDefault(); svar(); } } });

 
let grafW = null;
function lagSvarfelt(opg) {
  const f = $('#svarfelt'); grafW = null; f.innerHTML = '';
  if (opg.type === 'flervalg') {
    f.innerHTML = `<div class="valg">${opg.valg.map((v, i) => `<button data-i="${i}">${mtex(v)}</button>`).join('')}</div>`;
    f.querySelectorAll('button').forEach(b => b.onclick = () => { if (O.ferdig) return; O.valgt = +b.dataset.i; svar(); });
    return;
  }
  if (opg.type === 'graf-dra' || opg.type === 'graf-punkt') { grafW = lagGraf(f, opg.graf); return; }
  if (opg.type === 'glider') { lagGlider(f, opg.glider); }
  if (opg.type === 'zoom') lagZoom(f, opg.zoom);
  if (opg.type === 'epsdelta') lagEpsDelta(f, { ...opg.epsdelta, X: 3 * (opg.intervall?.maks || opg.epsdelta.eps) });
  const ph0 = erKompleks(opg) ? (erPolar(opg) ? 'f.eks. 2; pi/3 eller 2e^(i pi/3)' : 'f.eks. 3 - 2i') : opg.svarform || (opg.type === 'uttrykk' ? 'Skriv uttrykket, f.eks. 3x^2 + 2x' : 'Skriv svaret');
  const ph = String(ph0).replace(/\$/g, '');
  const hjelp = erKompleks(opg) ? 'Skriv i for den imaginære enheten: -i, 2i, 3 + 2i.' : opg.type === 'uttrykk' ? 'Skriv som på kalkulator: 2x^2, sqrt(x) eller √x, ln(x), e^x.' : Array.isArray(opg.fasit) && opg.fasit.length > 1 ? 'Flere tall skilles med semikolon eller «og». Komma går også som desimaltegn.' : 'Skriv som på kalkulator: 2,5 · 3/4 · sqrt(2) · pi/6.';
  const wrap = document.createElement('div');
  wrap.innerHTML = `<div class="inn"><input id="svarInn" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="text" placeholder="${esc(ph)}" aria-label="Svar"></div>
    <div class="sek" id="skrivehjelp">${esc(hjelp)}</div>
    <div id="forhånd" aria-live="polite"></div>
    <div class="taster">${(opg.type === 'uttrykk' ? ['x', '^', '(', ')', '√', 'π', 'e^', 'ln(', 'sin(', 'cos('] : (opg.type === 'epsdelta' ? ['/', '0,', '√', '10^(-'] : [...(erKompleks(opg) ? ['i', '+', '(', ')'] : []), '/', '−', '√', 'π', 'e^', ...(erKompleks(opg) ? [] : ['uendelig']), ';', ...(Array.isArray(opg.fasit) ? ['ingen'] : [])])).map(t => `<button type="button" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>`;
  f.appendChild(wrap);
  const inn = $('#svarInn');
  inn.addEventListener('input', () => forhånd(inn.value, opg));
  wrap.querySelectorAll('.taster button').forEach(b => b.onclick = () => { const t = b.dataset.t === '√' ? '√(' : b.dataset.t === '−' ? '-' : b.dataset.t; const p = inn.selectionStart ?? inn.value.length; inn.value = inn.value.slice(0, p) + t + inn.value.slice(inn.selectionEnd ?? p); inn.focus(); inn.selectionStart = inn.selectionEnd = p + t.length; forhånd(inn.value, opg); });
}
function forhånd(v, opg) {
  const el = $('#forhånd'); if (!v.trim()) { el.innerHTML = ''; return; }
  if (SPESIAL.test(v.trim())) { el.textContent = 'Tolkes som: ' + v.trim(); return; }
  const deler = opg.type === 'uttrykk' ? [v] : v.split(/;|\bog\b|,\s+/).filter(s => s.trim());
  const ut = deler.map(d => { const n = tolk(opg.variabel ? tilX(d, opg.variabel) : d); if (!n) return null; try { return n.toTex({ parenthesis: 'auto', implicit: 'hide' }).replace(/\\mathrm\{Infinity\}|Infinity/g, '\\infty').replace(/\\log\\left/g, '\\ln\\left').replace(/(?<![a-zA-Z\\\\])x(?![a-zA-Z])/g, opg.variabel || 'x'); } catch { return null; } });
  if (ut.some(u => u === null)) { el.innerHTML = '<span class="sek">…</span>'; return; }
  el.innerHTML = 'Tolkes som: ' + ut.map(t => katex.renderToString(t, { throwOnError: false })).join(' ; ');
}

 
function lagGraf(host, cfg) {
  const NS = 'http://www.w3.org/2000/svg', S0 = 400;
  const [x0, x1] = cfg.x, [y0, y1] = cfg.y;
  const px = x => (x - x0) / (x1 - x0) * S0, py = y => S0 - (y - y0) / (y1 - y0) * S0;
  const ux = p => p / S0 * (x1 - x0) + x0, uy = p => (S0 - p) / S0 * (y1 - y0) + y0;
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${S0} ${S0}`); svg.classList.add('graf');
  svg.setAttribute('role', 'application'); svg.setAttribute('aria-label', cfg.plasser ? 'Koordinatsystem. Klikk for å plassere et punkt, eller bruk piltastene.' : 'Koordinatsystem med håndtak du kan dra, også med piltastene.');
  let g = '';
  for (let x = Math.ceil(x0); x <= x1; x++) g += `<line x1="${px(x)}" y1="0" x2="${px(x)}" y2="${S0}" stroke="${x ? '#1c2730' : '#7d8b96'}" stroke-width="${x ? 1 : 1.5}"/>`;
  for (let y = Math.ceil(y0); y <= y1; y++) g += `<line y1="${py(y)}" x1="0" y2="${py(y)}" x2="${S0}" stroke="${y ? '#1c2730' : '#7d8b96'}" stroke-width="${y ? 1 : 1.5}"/>`;
  for (let x = Math.ceil(x0); x <= x1; x++) if (x && x % 2 === 0) g += `<text x="${px(x)}" y="${py(0) + 14}" fill="#a9b4bd" font-size="11" text-anchor="middle" font-family="JetBrains Mono">${x}</text>`;
  for (let y = Math.ceil(y0); y <= y1; y++) if (y && y % 2 === 0) g += `<text x="${px(0) - 6}" y="${py(y) + 4}" fill="#a9b4bd" font-size="11" text-anchor="end" font-family="JetBrains Mono">${y}</text>`;
  svg.innerHTML = g + '<path id="gk" fill="none" stroke="#5ce1ff" stroke-width="2.5"/><path id="gs" fill="none" stroke="#ffd166" stroke-width="2.5" stroke-dasharray="6 5"/><g id="gp"></g>';
  host.appendChild(svg);
  const info = document.createElement('div'); info.className = 'sek mono'; info.style.textAlign = 'center'; host.appendChild(info);
  const kurveSti = (f) => { let d = '', pen = false; for (let i = 0; i <= 400; i++) { const x = x0 + (x1 - x0) * i / 400, y = f(x); if (!isFinite(y) || y < y0 - 20 || y > y1 + 20) { pen = false; continue; } d += (pen ? 'L' : 'M') + px(x).toFixed(1) + ' ' + py(clamp(y, y0 - 5, y1 + 5)).toFixed(1); pen = true; } return d; };
  const snap = v => Math.round(v * 2) / 2;
  const H0 = (cfg.håndtak || []).map(h => ({ ...h }));
  const gp = svg.querySelector('#gp');
  let punkt = null, låst = false;
  const kurveF = () => { const h = H0; if (cfg.kurve === 'linje') { const dx = h[1].x - h[0].x; if (!dx) return () => NaN; const m = (h[1].y - h[0].y) / dx; return x => h[0].y + m * (x - h[0].x); }
    if (cfg.kurve === 'parabel') { const dx = h[1].x - h[0].x; const a = dx ? (h[1].y - h[0].y) / (dx * dx) : 0; return x => a * (x - h[0].x) ** 2 + h[0].y; } return () => NaN; };
  function tegn() {
    if (H0.length) { svg.querySelector('#gk').setAttribute('d', kurveSti(kurveF()));
      if (cfg.kurve === 'linje') { const dx = H0[1].x - H0[0].x; info.textContent = dx ? `stigning ${fmtT((H0[1].y - H0[0].y) / dx)} · skjærer y-aksen i ${fmtT(H0[0].y - (H0[1].y - H0[0].y) / dx * H0[0].x)}` : 'loddrett linje'; }
      if (cfg.kurve === 'parabel') { const dx = H0[1].x - H0[0].x; info.textContent = `ekstremalpunkt (${fmtT(H0[0].x)}, ${fmtT(H0[0].y)}) · a = ${dx ? fmtT((H0[1].y - H0[0].y) / (dx * dx)) : '–'}`; } }
    gp.innerHTML = H0.map((h, i) => h.firkant ? `<rect data-i="${i}" tabindex="0" x="${px(h.x) - 9}" y="${py(h.y) - 9}" width="18" height="18" rx="3" fill="#07090c" stroke="#5ce1ff" stroke-width="3" style="cursor:grab"/>` : `<circle data-i="${i}" tabindex="0" cx="${px(h.x)}" cy="${py(h.y)}" r="10" fill="#07090c" stroke="#5ce1ff" stroke-width="3" style="cursor:grab"/>`).join('')
      + (punkt ? `<circle cx="${px(punkt.x)}" cy="${py(punkt.y)}" r="8" fill="#ffd166"/><text x="${px(punkt.x) + 12}" y="${py(punkt.y) - 10}" fill="#f2f5f7" font-size="13" font-family="JetBrains Mono">(${fmtT(punkt.x)}, ${fmtT(punkt.y)})</text>` : '');
    if (cfg.plasser) info.textContent = punkt ? `valgt punkt (${fmtT(punkt.x)}, ${fmtT(punkt.y)})` : 'klikk i koordinatsystemet';
  }
  const svgPkt = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * S0, (e.clientY - r.top) / r.height * S0]; };
  let drar = -1;
  svg.addEventListener('pointerdown', e => { if (låst) return; const i = e.target.dataset?.i; if (i !== undefined) { drar = +i; svg.setPointerCapture(e.pointerId); e.preventDefault(); }
    else if (cfg.plasser) { const [a, b] = svgPkt(e); punkt = { x: snap(ux(a)), y: snap(uy(b)) }; tegn(); } });
  svg.addEventListener('pointermove', e => { if (drar < 0) return; const [a, b] = svgPkt(e); H0[drar].x = clamp(snap(ux(a)), x0, x1); H0[drar].y = clamp(snap(uy(b)), y0, y1); tegn(); });
  svg.addEventListener('pointerup', () => { drar = -1; });
  svg.addEventListener('keydown', e => { if (låst) return; const d = { ArrowLeft: [-.5, 0], ArrowRight: [.5, 0], ArrowUp: [0, .5], ArrowDown: [0, -.5] }[e.key]; if (!d) return; e.preventDefault();
    const i = document.activeElement?.dataset?.i; if (i !== undefined) { H0[+i].x = clamp(H0[+i].x + d[0], x0, x1); H0[+i].y = clamp(H0[+i].y + d[1], y0, y1); tegn(); svg.querySelector(`[data-i="${i}"]`).focus(); }
    else if (cfg.plasser) { punkt = punkt || { x: 0, y: 0 }; punkt.x = clamp(punkt.x + d[0], x0, x1); punkt.y = clamp(punkt.y + d[1], y0, y1); tegn(); } });
  if (cfg.plasser) svg.tabIndex = 0;
  tegn();
  return { verdi: () => cfg.plasser ? punkt : H0.map(h => ({ ...h })), vis(f) { svg.querySelector('#gs').setAttribute('d', kurveSti(f)); }, lås() { låst = true; } };
}
const fmtT = v => (Math.abs(v) < 1e-9 ? 0 : +v.toFixed(3)).toString().replace('.', ',');
function lagGlider(host, cfg) {
  const { f, a, modus } = cfg; const lo = a - 3, hi = a + 3;
  const ys = []; for (let i = 0; i <= 200; i++) { const x = lo + 6 * i / 200; if (Math.abs(x - a) > 1e-6) { const y = f(x); if (isFinite(y)) ys.push(y); } }
  let y0 = Math.floor(Math.min(...ys)) - 1, y1 = Math.ceil(Math.max(...ys)) + 1; if (y1 - y0 < 6) { y0 -= 2; y1 += 2; }
  const wrap = document.createElement('div'); wrap.className = 'glider'; host.appendChild(wrap);
  const NS = 'http://www.w3.org/2000/svg', S0 = 400; const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${S0} ${S0 * .7}`); svg.classList.add('graf'); svg.style.aspectRatio = '10/7';
  const Hh = S0 * .7; const px = x => (x - lo) / 6 * S0, py = y => Hh - (y - y0) / (y1 - y0) * Hh;
  let d = '', pen = false; for (let i = 0; i <= 400; i++) { const x = lo + 6 * i / 400; const y = f(x); if (!isFinite(y) || Math.abs(x - a) < 1e-6) { pen = false; continue; } d += (pen ? 'L' : 'M') + px(x).toFixed(1) + ' ' + py(y).toFixed(1); pen = true; }
  const yA = modus === 'sekant' ? f(a) : null;
  svg.innerHTML = `<line x1="0" x2="${S0}" y1="${py(0)}" y2="${py(0)}" stroke="#7d8b96"/><line y1="0" y2="${Hh}" x1="${px(0)}" x2="${px(0)}" stroke="#7d8b96"/><line x1="${px(a)}" x2="${px(a)}" y1="0" y2="${Hh}" stroke="#33424e" stroke-dasharray="4 4"/>
    <path d="${d}" fill="none" stroke="#5ce1ff" stroke-width="2.5"/>${modus === 'sekant' ? `<line id="sek" stroke="#ffd166" stroke-width="2"/><circle cx="${px(a)}" cy="${py(yA)}" r="6" fill="#f2f5f7"/>` : `<circle cx="${px(a)}" cy="${py(f(a + 1e-7))}" r="6" fill="#07090c" stroke="#f2f5f7" stroke-width="2"/>`}<g id="gpk"></g>`;
  wrap.appendChild(svg);
  wrap.insertAdjacentHTML('beforeend', `<label class="sek mono" for="hgl">avstand h = <b id="hv" style="color:var(--ink)"></b></label><input id="hgl" type="range" min="0" max="100" value="0"><div class="tabell" id="tab"></div>`);
  const sl = wrap.querySelector('#hgl');
  const opp = () => { const h = 10 ** (-(+sl.value) / 25); wrap.querySelector('#hv').textContent = h < 1e-3 ? h.toExponential(1).replace('.', ',') : fmtT(h);
    const g = svg.querySelector('#gpk');
    if (modus === 'sekant') { const xq = a + h, yq = f(xq), m = (yq - yA) / h; const L = (x) => yA + m * (x - a);
      const s = svg.querySelector('#sek'); s.setAttribute('x1', 0); s.setAttribute('y1', py(L(lo))); s.setAttribute('x2', S0); s.setAttribute('y2', py(L(hi)));
      g.innerHTML = `<circle cx="${px(xq)}" cy="${py(yq)}" r="6" fill="#ffd166"/><text x="${px(xq) + 8}" y="${py(yq) - 8}" fill="#f2f5f7" font-size="13" font-family="JetBrains Mono">Q</text>`;
      wrap.querySelector('#tab').innerHTML = `<span>Q</span><b>x = ${fmtT(xq)}</b><b>f = ${fmtT(yq)}</b><span>sekant</span><b>stigning</b><b>${(+m.toFixed(5)).toString().replace('.', ',')}</b>`; }
    else { const v1 = f(a - h), v2 = f(a + h);
      g.innerHTML = [a - h, a + h].map(x => `<circle cx="${px(x)}" cy="${py(f(x))}" r="5" fill="#ffd166"/>`).join('');
      wrap.querySelector('#tab').innerHTML = `<span>venstre</span><b>x = ${fmtT(a - h)}</b><b>f(x) = ${(+v1.toFixed(5)).toString().replace('.', ',')}</b><span>høyre</span><b>x = ${fmtT(a + h)}</b><b>f(x) = ${(+v2.toFixed(5)).toString().replace('.', ',')}</b>`; } };
  sl.addEventListener('input', opp); opp();
}

function funk(f) { if (typeof f === 'function') return f; const c = math.compile(String(f)); return x => { try { const v = c.evaluate({ x }); return typeof v === 'number' ? v : NaN; } catch { return NaN; } }; }
const tallTxt = v => !isFinite(v) ? '–' : (Math.abs(v) < 1e-12 ? '0' : Math.abs(v) < 1e-3 || Math.abs(v) >= 1e6 ? v.toExponential(4) : String(+v.toPrecision(7))).replace('.', ',');
 
function lagZoom(host, cfg) {
  const f = funk(cfg.f), a = cfg.a, NS = 'http://www.w3.org/2000/svg', S0 = 400, Hh = 280;
  const wrap = document.createElement('div'); wrap.className = 'glider'; host.appendChild(wrap);
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${S0} ${Hh}`); svg.classList.add('graf'); svg.style.aspectRatio = `${S0}/${Hh}`;
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Graf rundt punktet. Bruk glideren under for å zoome inn.');
  wrap.appendChild(svg);
  wrap.insertAdjacentHTML('beforeend', `<label class="sek mono" for="zgl">zoom <b id="zv" style="color:var(--ink)"></b></label><input id="zgl" type="range" min="0" max="100" value="0" aria-label="Zoom"><div class="tabell" id="ztab"></div>`);
  const sl = wrap.querySelector('#zgl');
  const nær0 = [1e-7, -1e-7].map(h => f(a + h)).filter(isFinite); const y0 = nær0.length ? nær0.reduce((p, q) => p + q) / nær0.length : 0;
  const opp = () => {
    const z = 10 ** (+sl.value / 25), w = 3 / z;
    const pts = []; for (let i = 0; i <= 300; i++) { const x = a - w + 2 * w * i / 300; if (Math.abs(x - a) < w * 1e-6) continue; const y = f(x); if (isFinite(y)) pts.push([x, y]); }
    const ys = pts.map(p => p[1]).sort((p, q) => p - q); let lo = ys[Math.floor(ys.length * .03)] ?? y0 - 1, hi = ys[Math.ceil(ys.length * .97) - 1] ?? y0 + 1;
    lo = Math.min(lo, y0); hi = Math.max(hi, y0); const sp = Math.max(hi - lo, w * .2, 1e-9); const yc = (lo + hi) / 2; lo = yc - sp * .65; hi = yc + sp * .65;
    const px = x => (x - (a - w)) / (2 * w) * S0, py = y => Hh - (y - lo) / (hi - lo) * Hh;
    let d = '', forrige = null; for (const [x, y] of pts) { const ny = forrige === null || (forrige < a) !== (x < a) || Math.abs(py(y)) > 4 * Hh; d += (ny ? 'M' : 'L') + px(x).toFixed(1) + ' ' + clamp(py(y), -Hh, 2 * Hh).toFixed(1); forrige = x; }
    const T = (x, y, t, anc = 'start') => `<text x="${x}" y="${y}" fill="#a9b4bd" font-size="11" text-anchor="${anc}" font-family="JetBrains Mono">${t}</text>`;
    svg.innerHTML = `<line x1="${px(a)}" x2="${px(a)}" y1="0" y2="${Hh}" stroke="#33424e" stroke-dasharray="4 4"/><path d="${d}" fill="none" stroke="#5ce1ff" stroke-width="2.5"/>`
      + `<circle cx="${px(a)}" cy="${py(y0)}" r="6" fill="#07090c" stroke="#f2f5f7" stroke-width="2"/>`
      + T(4, 14, 'y = ' + tallTxt(hi)) + T(4, Hh - 6, 'y = ' + tallTxt(lo)) + T(S0 - 4, Hh - 6, `x fra ${tallTxt(a - w)} til ${tallTxt(a + w)}`, 'end');
    wrap.querySelector('#zv').textContent = '×' + (z < 1e4 ? String(+z.toPrecision(3)) : z.toExponential(1)).replace('.', ',');
    const h = w / 10;
    wrap.querySelector('#ztab').innerHTML = `<span>venstre</span><b>x = ${tallTxt(a - h)}</b><b>f(x) = ${tallTxt(f(a - h))}</b><span>høyre</span><b>x = ${tallTxt(a + h)}</b><b>f(x) = ${tallTxt(f(a + h))}</b>`;
  };
  sl.addEventListener('input', opp); opp();
}
 
function lagEpsDelta(host, cfg) {
  const f = funk(cfg.f), { a, L, eps } = cfg, X = cfg.X, NS = 'http://www.w3.org/2000/svg', S0 = 400, Hh = 280;
  const lo = L - 3 * eps, hi = L + 3 * eps, px = x => (x - (a - X)) / (2 * X) * S0, py = y => Hh - (y - lo) / (hi - lo) * Hh;
  const wrap = document.createElement('div'); wrap.className = 'glider'; host.appendChild(wrap);
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${S0} ${Hh}`); svg.classList.add('graf'); svg.style.aspectRatio = `${S0}/${Hh}`;
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Graf med ε-bånd og δ-stripe. Bruk glideren under for å endre δ.');
  wrap.appendChild(svg);
  wrap.insertAdjacentHTML('beforeend', `<label class="sek mono" for="dgl">ε = <b style="color:var(--ink)">${tallTxt(eps)}</b> · δ = <b id="dv" style="color:var(--ink)"></b></label><input id="dgl" type="range" min="0" max="100" value="0" aria-label="delta"><div class="sek mono" id="dstat" aria-live="polite"></div><button type="button" class="btn" id="dbruk" style="margin-top:6px">Bruk denne δ som svar</button>`);
  const sl = wrap.querySelector('#dgl');
  let kurve = '', forrige = null; for (let i = 0; i <= 400; i++) { const x = a - X + 2 * X * i / 400; if (Math.abs(x - a) < X * 1e-6) { forrige = null; continue; } const y = f(x); if (!isFinite(y)) { forrige = null; continue; } kurve += (forrige === null ? 'M' : 'L') + px(x).toFixed(1) + ' ' + clamp(py(y), -Hh, 2 * Hh).toFixed(1); forrige = x; }
  const T = (x, y, t, anc = 'start', c = '#a9b4bd') => `<text x="${x}" y="${y}" fill="${c}" font-size="11" text-anchor="${anc}" font-family="JetBrains Mono">${t}</text>`;
  let delta = X;
  const opp = () => {
    delta = X * 10 ** (-(+sl.value) / 40);
    let inne = true; for (let i = 1; i <= 300; i++) { const h = delta * i / 300; for (const x of [a - h, a + h]) { const y = f(x); if (isFinite(y) && !(Math.abs(y - L) < eps)) inne = false; } }
    const x1 = px(a - delta), x2 = px(a + delta);
    let bit = '', fo = null; for (let i = 0; i <= 200; i++) { const x = a - delta + 2 * delta * i / 200; if (Math.abs(x - a) < delta * 1e-6) { fo = null; continue; } const y = f(x); if (!isFinite(y)) { fo = null; continue; } bit += (fo === null ? 'M' : 'L') + px(x).toFixed(1) + ' ' + clamp(py(y), -Hh, 2 * Hh).toFixed(1); fo = x; }
    svg.innerHTML = `<rect x="0" y="${py(L + eps)}" width="${S0}" height="${py(L - eps) - py(L + eps)}" fill="rgba(61,255,154,.12)" stroke="rgba(61,255,154,.5)" stroke-dasharray="5 4"/>`
      + `<rect x="${x1}" y="0" width="${x2 - x1}" height="${Hh}" fill="rgba(92,225,255,.10)" stroke="rgba(92,225,255,.5)"/>`
      + `<path d="${kurve}" fill="none" stroke="#7d8b96" stroke-width="2"/><path d="${bit}" fill="none" stroke="${inne ? '#3dff9a' : '#ff5c6c'}" stroke-width="3"/>`
      + `<circle cx="${px(a)}" cy="${py(L)}" r="5" fill="#07090c" stroke="#f2f5f7" stroke-width="2"/>`
      + T(4, py(L + eps) - 4, 'L + ε') + T(4, py(L - eps) + 13, 'L − ε') + T(S0 - 4, Hh - 6, `x fra ${tallTxt(a - X)} til ${tallTxt(a + X)}`, 'end');
    wrap.querySelector('#dv').textContent = tallTxt(+delta.toPrecision(3));
    wrap.querySelector('#dstat').innerHTML = inne ? '<span style="color:var(--mx)">✓ hele grafbiten ligger i ε-båndet</span>' : '<span style="color:#ff5c6c">✗ grafen går ut av ε-båndet</span>';
  };
  sl.addEventListener('input', opp); opp();
  wrap.querySelector('#dbruk').onclick = () => { const i = $('#svarInn'); if (!i || i.disabled) return; i.value = tallTxt(+delta.toPrecision(3)).replace(/e([+-]\d+)/, '*10^($1)'); i.dispatchEvent(new Event('input')); i.focus(); };
}

 
const antHint = () => Math.min(O.hintMax, [].concat(O.opg?.hint || []).length);
function hint() { if (O.ferdig || O.hint >= O.hintMax) return; const h = O.opg.hint?.[O.hint]; if (!h) return; O.hint++;
  $('#hint').insertAdjacentHTML('beforeend', `<div><span class="mono" style="color:var(--cy);font-size:13px">hint ${O.hint}</span><br>${mtex(h)}</div>`); knapper('svar'); }
function svar() {
  if (O.ferdig) return;
  const opg = O.opg; let res;
  if (opg.type === 'flervalg') { if (O.valgt === undefined) return; res = { status: O.valgt === opg.riktig ? 'ok' : 'feil' }; }
  else if (opg.type === 'graf-dra' || opg.type === 'graf-punkt') { const v = grafW.verdi(); if (!v) { visTilbake('nesten', 'Plasser et punkt først.'); return; } const r = opg.sjekk(v); res = r === 'ok' ? { status: 'ok' } : typeof r === 'string' ? { status: 'nesten', melding: r } : { status: 'feil' }; }
  else res = sjekk(opg, $('#svarInn').value);
  O.forsøk++;
  if (res.status === 'ugyldig') { visTilbake('nesten', res.melding, 'Sjekk skrivemåten'); return; }
  if (res.status === 'nesten' && !O.nestenBrukt) { O.nestenBrukt = true; visTilbake('nesten', res.melding + ' Prøv én gang til.', 'Nesten!'); lyd('feil'); $('#kort').classList.remove('risting'); void $('#kort').offsetWidth; $('#kort').classList.add('risting'); return; }
  avgjør(res.status === 'ok' || res.status === 'delvis', res);
}
function visTilbake(kl, html, tittel, råHtml) { const tb = $('#tilbake'); tb.className = 'vis ' + kl; tb.innerHTML = `<div class="tittel">${esc(tittel || '')}</div>${råHtml ? html : mtex(html || '').replace(/&lt;br&gt;/g, '<br>')}`; }
const ROS = ['Rent treff!', 'Den satt!', 'Spikret!', 'Sånn ja!', 'Knallsterkt!', 'Presist!', 'Elegant!', 'Helt riktig!', 'Stålkontroll!', 'Nydelig!', 'Treff i blinken!', 'Ren klasse!'];
const ROS2 = ['Riktig!', 'Der satt den!', 'Du fikk den!', 'Godt jobbet!'];
function rosLinjer(opg, p, s, førTr) {
  const ut = [], sek = (now() - O.t0) / 1000, navn = N.get(p.id)?.navn || p.id;
  const t = trinn(p.id), m = mål(p.id), krav = [m * .15, m * .4, m * .75][t];
  if (t > førTr) ut.push(`${navn} er nå ${TRINN[t].toLowerCase()}!`);
  else if (krav && s.p < krav && krav - s.p <= 6) ut.push(`Bare ${Math.max(1, Math.ceil(krav - s.p))} riktige til før stjernen blir ${TRINN[t + 1].toLowerCase()}.`);
  if (O.kombo >= 3) ut.push(`${O.kombo} på rad! Kombobonusen gir nå +${Math.min(O.kombo, 10) * 10} % stjernestøv.`);
  if (opg.nivå >= 5 && !O.hint) ut.push(`Nivå ${opg.nivå} av 6 – dette er eksamensnivå.`);
  if (sek < 25 && opg.nivå >= 3 && !O.hint) ut.push(`Løst på ${Math.round(sek) <= 1 ? 'under 2 sekunder' : Math.round(sek) + ' sekunder'}.`);
  if (O.hint && !ut.length) ut.push('Hint er lov. Neste gang klarer du den uten.');
  if (!ut.length) ut.push(R.pick(['Stjernen lyser litt sterkere.', 'Ett steg nærmere mestring.', 'Mer stjernestøv i lomma.', 'Hjernen din liker dette.']));
  return ut.slice(0, 2);
}
function avgjør(ok, res, gaOpp = false) {
  if (O.ferdig) return; O.ferdig = true;
  const opg = O.opg, p = O.plan[O.i], s = st(p.id), førTr = trinn(p.id);
  const førsteForsøk = O.forsøk <= 1 && !O.hint;
   
  if (opg.type === 'flervalg') $('#svarfelt').querySelectorAll('button').forEach((b, i) => { if (i === opg.riktig) b.classList.add('ok'); else if (i === O.valgt && !ok) b.classList.add('feil'); });
  if (grafW) { grafW.lås(); if (opg.graf?.skjultKurve) grafW.vis(opg.graf.skjultKurve);
    if (opg.type === 'graf-dra' && !ok && opg.fasit?.m !== undefined) grafW.vis(x => opg.fasit.m * x + opg.fasit.c); }
  $('#svarInn') && ($('#svarInn').disabled = true);
   
  s.n++; s.rec.push(ok ? 1 : 0); if (s.rec.length > 8) s.rec.shift();
  const delvis = ok && res?.status === 'delvis';
  if (opg.nivå >= 4 && !O.hint) { s.n46 = (s.n46 || 0) + 1; if (ok && !delvis) s.k46 = (s.k46 || 0) + 1; }
  if (ok) { s.k++; s.p += (O.hint || delvis ? .5 : 1) * (1 + (opg.nivå - 1) * .1) * (p.fra === 'nabo' || p.fra === 'komet' ? 1.2 : 1);
    if (!O.hint && !delvis) s.max = Math.max(s.max, opg.nivå);
    if (p.fra === 'nabo' || p.fra === 'komet' || p.fra === 'formørkelse') s.mix++;
    s.feilRad = 0; if (!O.hint && !delvis) s.rad++; if (s.rad >= 3) { s.lvl = Math.min(6, s.lvl + 1); s.rad = 0; } }
  else { s.rad = 0; s.feilRad++; if (s.feilRad >= 1 && !opg.strekk) { s.lvl = Math.max(1, s.lvl - 1); s.feilRad = 0; } }
   
  const varForfalt = s.due && s.due < now() && førTr >= 1;
  if (varForfalt) { if (ok) { const intervall = (now() - (s.sist || now())) / DAG; s.stab = Math.max(1, (s.stab || 1) * 2.5); if (førTr >= 3 && intervall >= 2) s.anker = Math.max(s.anker, intervall >= 28 ? 3 : intervall >= 6 ? 2 : 1); O.kometer += p.fra === 'komet' ? 1 : 0; }
    else s.stab = Math.max(1, (s.stab || 1) * .5); s.due = now() + s.stab * DAG; }
  s.sist = now();
  const etterTr = beregnTrinn(p.id); if (etterTr >= 1 && !s.due) { s.stab = 1; s.due = now() + DAG; }
  s.tm = Math.max(s.tm || 0, etterTr);
  if (etterTr > førTr) S.uke.opp++;
  O.res.push(ok ? 1 : 0);
  hendelse('svar', { stjerne: p.id, riktig: !!ok, nivå: opg.nivå });
  S.logg.push([now(), p.id, ok ? 1 : 0, O.hint, now() - O.t0, opg.nivå]); if (S.logg.length > 400) S.logg = S.logg.slice(-400);
   
  let stov = 0, ekstra = [];
  if (ok) {
    O.kombo++; O.besteK = Math.max(O.besteK, O.kombo); S.besteKombo = Math.max(S.besteKombo, O.kombo);
    stov = Math.round((5 + opg.nivå) * (1 + .1 * Math.min(O.kombo, 10)));
    if (delvis) stov = Math.max(1, Math.round(stov / 2));
    if (opg.strekk && !delvis) { stov *= 2; ekstra.push('utfordring ×2'); if (R.chance(1 / 3)) { ekstra.push('SUPERNOVA'); flash('#ffd166', .35); lyd('gull'); } }
    if (førsteForsøk && !delvis && R.chance(1 / 8)) { stov *= 3; O.gull++; ekstra.push('GULLSTJERNE ×3'); lyd('gull'); flash('#ffd166', .2); }
    if (p.fra === 'komet' && varForfalt) ekstra.push('komet fanget');
    O.stov += stov; S.stov += stov;
    lyd('ok', O.kombo - 1);
    støv($('#ministjerne'), Math.min(30, 8 + O.kombo * 2), ekstra.some(e => e.startsWith('GULL')) ? '#ffd166' : '#3dff9a');
    if (O.kombo === 5 || O.kombo === 10) { kantstrøm(); }
    $('#kort').classList.remove('puls'); void $('#kort').offsetWidth; $('#kort').classList.add('puls');
    if (delvis) {
      visTilbake('nesten', `${res.melding} Du får halv pott.<br>Full pott: ${lagFasitTekst(opg).replace(/^Fasit: /, '')}`, `Riktig verdi · +${stov} stjernestøv (halv pott)`);
    } else {
      const tittel = R.pick(førsteForsøk ? ROS : ROS2) + ` +${stov} stjernestøv` + (ekstra.length ? ' · ' + ekstra.join(' · ') : '');
      visTilbake('ok', (opg.aha && !/^profftriks/i.test(opg.aha) ? `<div class="aha">${mtex(opg.aha)}</div>` : '') + rosLinjer(opg, p, s, førTr).map(l => `<div>${esc(l)}</div>`).join('') + (opg.hvorfor ? `<details class="hvorfor"><summary>Vis forklaring</summary>${mtex(opg.hvorfor)}</details>` : ''), tittel, true);
    }
  } else {
    O.kombo = 0; lyd('feil');
    if (res?.andel > 0 && !gaOpp) { stov = Math.max(1, Math.round((5 + opg.nivå) * res.andel / 2)); O.stov += stov; S.stov += stov; }
    if (!gaOpp) { $('#kort').classList.remove('risting'); void $('#kort').offsetWidth; $('#kort').classList.add('risting'); }
    const fasitTekst = lagFasitTekst(opg);
    const tb = $('#tilbake'); tb.className = 'vis feil';
    tb.innerHTML = `<div class="tittel">${gaOpp ? 'Løsning' : res?.andel > 0 ? `Delvis riktig · +${stov} stjernestøv` : 'Ikke helt'}</div>${res?.melding ? `<div>${mtex(res.melding)}</div>` : ''}<div>${mtex(fasitTekst)}</div><ol>${(opg.steg || []).map(x => `<li>${mtex(x)}</li>`).join('')}</ol>${opg.hvorfor ? `<div class="sek">${mtex(opg.hvorfor)}</div>` : ''}<div class="sek">Du får en lignende oppgave igjen om litt.</div>`;
     
    if (O.plan.length < (O.planLengde0 ??= O.plan.length) + 4 && O.modus !== 'utprøving') { const pos = Math.min(O.plan.length, O.i + 1 + R.int(3, 6)); O.plan.splice(pos, 0, { id: p.id, fra: p.fra === 'komet' ? 'aktiv' : p.fra, L: Math.max(1, opg.nivå - 1) }); }
  }
  $('#kombo').textContent = O.kombo >= 2 ? `${O.kombo}× kombo` : '';
  $('#ministjerne i').style.width = mestringPst(p.id) + '%';
  $('#framdrift').innerHTML = O.plan.map((_, i) => `<i class="${i < O.res.length ? (O.res[i] ? 'ok' : 'feil') : i === O.i + 1 ? 'na' : ''}"></i>`).join('');
  if (etterTr > førTr) O.tent = (O.tent || []).concat([[p.id, førTr, etterTr]]);
  if (førTr === 0 && etterTr >= 1) setTimeout(() => funn(p.id), 600);
  lagre(); oppdaterTopp();
  knapper('neste');
}
function lagFasitTekst(opg) {
  if (opg.type === 'flervalg') return '';
  if (opg.type === 'uttrykk') return `Fasit: $${opg.variabel && opg.fasitTex ? opg.fasitTex : trygtTex(opg.fasit)}$`;
  const g = v => String(+v.toPrecision(4)).replace('.', '{,}').replace(/e-(\d+)/, '\\cdot 10^{-$1}');
  if (opg.intervall) { const I = opg.intervall; return I.maks !== undefined ? `Fasit: alle tall med $0<\\delta\\le ${g(I.maks)}$ virker, for eksempel $\\delta = ${g(I.maks * 0.9)}$.` : `Fasit: alle $N \\ge ${g(I.min)}$ virker.`; }
  if (Array.isArray(opg.fasit) && !opg.fasit.length) return 'Fasit: ingen';
  if (opg.fasitTex) return `Fasit: $${opg.fasitTex}$`;
  const sist = opg.hint?.[opg.hint.length - 1]; const m = sist && /^Svaret er \$([^$]+)\$\.?$/.exec(sist); if (m && !Array.isArray(opg.fasit)) return `Fasit: $${m[1]}$`;
  return `Fasit: $${[].concat(opg.fasit).map(v => v === Infinity ? '\\infty' : v === -Infinity ? '-\\infty' : eksaktTex(v)).join(';\\ ')}$`;
}
function trygtTex(ex) { try { return math.parse(ex).toTex({ parenthesis: 'auto', implicit: 'hide' }).replace(/\\log\\left/g, '\\ln\\left'); } catch { return ex; } }
function eksaktTex(v) { if (Number.isInteger(v)) return String(v); for (let q = 2; q <= 60; q++) { const p = Math.round(v * q); if (Math.abs(p / q - v) < 1e-9) return `${p < 0 ? '-' : ''}\\frac{${Math.abs(p)}}{${q}}`; } return String(+v.toFixed(4)); }
function neste() {
  if (!O || !O.ferdig) return; if ($('#modal').classList.contains('vis')) return;
  O.i++; O.valgt = undefined;
  if (O.i >= O.plan.length) return slutt(false);
  visOppgave();
}
function slutt(avbrutt) {
  const o = O; O = null; $('#okt').classList.remove('vis'); merk();
  if (!o) return;
  const antall = o.res.length, riktige = o.res.reduce((a, b) => a + b, 0);
   
  if (antall >= 5) registrerDag();
  let melding = '';
  if (o.modus === 'utprøving' && !avbrutt) { const s = st(o.id); if (riktige >= 7) { s.ut = true; s.lvl = Math.max(s.lvl, 4); s.tm = Math.max(s.tm, 2); melding = 'Utprøving bestått: stjernen er satt til Glødende.'; } else melding = `Utprøving: ${riktige}/8. Du trenger 7 for å hoppe rett til Glødende. Vanlig øving bygger deg opp dit.`; }
  if (o.modus === 'formørkelse' && !avbrutt) { const pst = antall ? riktige / antall : 0;
    if (pst >= .8) { const sp = K.get(o.id).noder.filter(n => harMal(n.id)); sp.forEach(n => { const s = st(n.id); s.ecl = true; s.tm = Math.max(s.tm, beregnTrinn(n.id)); }); S.formork[o.id] = now(); melding = 'Formørkelsen er bestått! Stjernetegnet lyser opp.'; setTimeout(() => konstellasjon(o.id), 400); }
    else { melding = `Formørkelse: ${riktige}/${antall}. Du trenger 80 %. Øv litt mer på de svakeste stjernene og prøv igjen.`; } }
  lagre(); oppdaterAlt();
  if (avbrutt && antall === 0) return;
   
  const lysere = Object.keys(o.før).map(id => [id, o.før[id], trinn(id)]).filter(([, a, b]) => b > a);
  const nesteP = nærmesteMål(o.id, o.modus);
  åpneModal(`<h2>Økta er ferdig</h2>
    ${melding ? `<p>${esc(melding)}</p>` : ''}
    <div class="tall"><div><b>${riktige}/${antall}</b><span>riktige</span></div><div><b>${o.besteK}</b><span>beste kombo</span></div><div><b style="color:var(--au)">+${o.stov}</b><span>stjernestøv</span></div><div><b>${o.kometer}</b><span>kometer fanget</span></div>${o.gull ? `<div><b style="color:var(--au)">${o.gull}</b><span>gullstjerner</span></div>` : ''}</div>
    ${lysere.length ? `<p class="skriv">&gt; ${lysere.map(([id, a, b]) => `${esc(N.get(id)?.navn || id)}: ${TRINN[a]} → ${TRINN[b]}`).join('<br>&gt; ')}</p>` : ''}
    ${Object.keys(o.før).filter(id => harMal(id)).slice(0, 4).map(id => `<div class="sek mono">${esc(N.get(id)?.navn || id)} · ${mestringPst(id)} %</div><div class="maaler"><i style="width:${mestringPst(id)}%"></i></div>`).join('')}
    ${nesteP ? `<p style="margin-top:14px">${esc(nesteP)}</p>` : ''}
    <div class="rad"><button class="btn pri" id="enTil">Fem oppgaver til?</button><button class="btn" id="tilKart">Tilbake til kartet</button></div>
    <p class="sek" style="margin-top:12px">Et godt sted å stoppe. Stjernene venter på deg i morgen.</p>`);
  $('#enTil').onclick = () => startØkt(o.modus === 'formørkelse' || o.modus === 'utprøving' ? (o.modus === 'formørkelse' ? K.get(o.id).noder.find(n => harMal(n.id)).id : o.id) : o.id, 'vanlig', 5);
  $('#tilKart').onclick = () => { lukkModal(); const n = N.get(o.id) || null; if (n) { flyTil(n.x, n.y, Math.max(kam.z, 1)); } };
  if (lysere.length) lyd('tenn');
}
function nærmesteMål(id, modus) { if (modus === 'formørkelse') return ''; const s = S.stj[id]; if (!s) return ''; const t = trinn(id); const m = mål(id); const krav = [m * .15, m * .4, m * .75][t]; if (!krav) return '';
  const mangler = Math.max(1, Math.ceil(krav - s.p)); return `Rundt ${mangler} riktige svar til, så blir ${N.get(id)?.navn || id} ${TRINN[t + 1].toLowerCase()}${t >= 1 ? ' (du må også klare høyere nivå)' : ''}.`; }
function registrerDag() { const d = iDag(); const st = S.strekk; if (st.sist === d) return;
  const igår = new Date(); igår.setDate(igår.getDate() - 1); const ig = `${igår.getFullYear()}-${String(igår.getMonth() + 1).padStart(2, '0')}-${String(igår.getDate()).padStart(2, '0')}`;
  if (st.sist === ig) st.dager++; else if (st.sist && st.frys > 0 && dagerMellom(st.sist, d) === 2) { st.frys--; st.dager++; toast('Frysdag brukt: rekka di er reddet.'); } else st.dager = 1;
  st.sist = d; st.rekord = Math.max(st.rekord || 0, st.dager);
  if (st.dager % 7 === 0 && st.frys < 2) { st.frys++; toast('Du har fått en frysdag.'); }
  if ([3, 7, 14, 30, 100].includes(st.dager)) { toast(`${st.dager} dager på rad!`); flash('#3dff9a', .15); } }
const dagerMellom = (a, b) => Math.round((new Date(b) - new Date(a)) / DAG);

 
let PART = [];
function støv(målEl, n, farge) { if (!S.inn.bevegelse || redusert.matches) return; const r = målEl.getBoundingClientRect(); const kr = $('#tilbake').getBoundingClientRect(); const kx = (kr.left + kr.right) / 2 || W / 2, ky = kr.top || H / 2;
  for (let i = 0; i < n; i++) PART.push({ x: kx + (Math.random() - .5) * 200, y: ky + (Math.random() - .5) * 40, tx: r.left + Math.random() * r.width, ty: r.top + r.height / 2, t: 0, d: .5 + Math.random() * .4, g: GLYF[(Math.random() * GLYF.length) | 0], c: farge }); }
function partikler() { const c = fx.getContext('2d'); c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, W, H); fxTom = !PART.length; if (!PART.length) return;
  c.font = '14px "JetBrains Mono",monospace'; PART = PART.filter(p => { p.t += 1 / 60 / p.d; if (p.t >= 1) return false; const e = 1 - (1 - p.t) ** 3; const x = p.x + (p.tx - p.x) * e, y = p.y + (p.ty - p.y) * e - Math.sin(p.t * Math.PI) * 60;
    c.globalAlpha = 1 - p.t * .6; c.fillStyle = p.c; c.fillText(p.g, x, y); return true; }); c.globalAlpha = 1; }
function flash(farge, a) { if (!S.inn.bevegelse || redusert.matches) return; const f = $('#flash'); f.style.background = `radial-gradient(circle at 50% 40%, ${farge}, transparent 70%)`; f.style.opacity = a; setTimeout(() => f.style.opacity = 0, 220); }
function kantstrøm() { if (!S.inn.bevegelse || redusert.matches) return; for (let i = 0; i < 40; i++) PART.push({ x: (i % 2 ? W - 12 : 6), y: H + 20, tx: (i % 2 ? W - 12 : 6), ty: H * (.1 + Math.random() * .4), t: Math.random() * -.5, d: .9, g: GLYF[(Math.random() * GLYF.length) | 0], c: '#3dff9a' }); }
function toast(t) { const el = $('#toast'); el.textContent = t; el.style.display = 'block'; clearTimeout(el._t); el._t = setTimeout(() => el.style.display = 'none', 3200); }
function funn(id) { const n = N.get(id); if (!n) return; lyd('tenn'); flash('#3dff9a', .2);
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:50%;bottom:14px;width:max-content;transform:translateX(-50%);pointer-events:none;z-index:14;max-width:min(520px,92vw);background:rgba(15,20,25,.98);border:1px solid #3dff9a;border-radius:14px;padding:16px 20px;box-shadow:0 0 40px rgba(61,255,154,.2)';
  box.innerHTML = `<div class="mono" style="color:var(--mx);font-size:13px">&gt; FUNN · ny stjerne tent</div><div class="skriv" style="font-size:20px;font-weight:700;margin:4px 0;color:var(--ink)"></div><div class="sek">${esc(n.beskrivelse || '')}</div>`;
  document.body.appendChild(box); const el = box.querySelector('.skriv'); let i = 0; const navn = n.navn; const tik = () => { el.textContent = navn.slice(0, ++i); if (i < navn.length) setTimeout(tik, redusert.matches ? 0 : 35); }; tik();
  box.onclick = () => box.remove(); setTimeout(() => box.remove(), 4200); }
function konstellasjon(kid) { const k = K.get(kid); if (!k) return; flyTil(k.cx, k.cy, Math.min(1.1, Math.min(W, H) / 700)); sveip = { k: kid, t0: performance.now() }; lyd('akkord'); flash('#3dff9a', .25); }

 
function åpneModal(html) { $('#mboks').innerHTML = `<button class="lukk" aria-label="Lukk">×</button>` + html; $('#modal').classList.add('vis'); $('#mboks .lukk').onclick = lukkModal; setTimeout(() => $('#mboks button.pri, #mboks .lukk')?.focus(), 30); }
function lukkModal() { $('#modal').classList.remove('vis'); }
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') lukkModal(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('#modal').classList.contains('vis')) lukkModal(); else if ($('#panel').classList.contains('vis')) { $('#panel').classList.remove('vis'); valgt = null; } } });

 
function sys(t) { $('#sys').textContent = '> ' + t; }
function oppdaterTopp() {
  $('#vStrekk').textContent = S.strekk.dager + (S.strekk.frys ? ` · frys ${S.strekk.frys}` : '');
  $('#vStov').textContent = S.stov; const k = kometer().length; $('#vKomet').textContent = k;
  const n = anbefalt()[0]; const kom = kometer();
  $('#spill').textContent = kom.length >= 2 ? `▶ Spill · ${kom.length} kometer på vei` : n ? `▶ Spill · neste steg: ${n.navn}` : '▶ Spill';
}
function oppdaterAlt() { merk(); oppdaterTopp(); if (valgt) velg(valgt); }
$('#spill').onclick = () => { const kom = kometer(); const n = anbefalt()[0]; if (kom.length >= 2 && (!n || R.chance(.5))) return startØkt(kom[0], 'vanlig'); if (n) startØkt(n.id, 'vanlig'); else if (kom.length) startØkt(kom[0], 'vanlig'); else { const sp = [...MAL.keys()].filter(id => N.has(id) && !underArbeid(id)); startØkt(R.pick(sp), 'vanlig'); } };
$('#pKomet').onclick = () => { const k = kometer(); if (!k.length) { toast('Ingen kometer akkurat nå. De dukker opp når en tent stjerne trenger repetisjon.'); return; } startØkt(k[0], 'vanlig'); };
$('#pStrekk').onclick = () => åpneModal(`<h2>Dager på rad</h2><p>Gjør én økt med minst fem oppgaver hver dag for å holde rekka. Hver sjuende dag får du en frysdag (maks to) som redder rekka hvis du glipper en dag.</p><div class="tall"><div><b>${S.strekk.dager}</b><span>dager nå</span></div><div><b>${S.strekk.rekord || 0}</b><span>rekord</span></div><div><b>${S.strekk.frys}</b><span>frysdager</span></div><div><b>${S.uke.nr === ukeNr() ? S.uke.opp : 0}/3</b><span>stjerner lysere denne uka</span></div></div>`);
$('#pStov').onclick = () => åpneModal(`<h2>Stjernestøv</h2><p>Stjernestøv får du for riktige svar, kombo, utfordringer og gullstjerner. Du bruker det til å låse opp teorien til en stjerne (${TEORIPRIS} stjernestøv). Mestring kan aldri kjøpes – den tjener du bare ved å løse oppgaver.</p><div class="tall"><div><b style="color:var(--au)">${S.stov}</b><span>stjernestøv totalt</span></div><div><b>${S.besteKombo}</b><span>beste kombo</span></div></div>`);
$('#pFrem').onclick = () => {
  const emner = {}; for (const n of G.noder) { const e = n.emne || 'Annet'; emner[e] = emner[e] || { tot: 0, lys: 0, mes: 0, farge: n.farge }; emner[e].tot++; const t = trinn(n.id); if (t >= 1) emner[e].lys++; if (t >= 4) emner[e].mes++; }
  const pens = G.noder.filter(n => n.farge === 'grønn' && !n.under_arbeid), pm = pens.filter(n => trinn(n.id) >= 4).length;
  åpneModal(`<h2>Fremdrift</h2><p class="sek">Pensum er grønt, grunnmur gult og dannelse rødt. Pensum telles for seg.</p>
    <div class="tall"><div><b>${pens.length ? Math.round(pm / pens.length * 100) : 0} %</b><span>pensum mestret</span></div><div><b>${G.noder.filter(n => trinn(n.id) >= 1).length}</b><span>stjerner tent av ${G.noder.length}</span></div><div><b>${[...MAL.keys()].filter(id => N.has(id) && !underArbeid(id)).length}</b><span>stjerner med oppgaver nå</span></div></div>
    ${Object.entries(emner).map(([e, v]) => `<div class="sek mono" style="margin-top:8px">${esc(e)}${EMNESENTER[e]?.ua ? ' (under arbeid)' : ''} · ${v.lys}/${v.tot} tent · ${v.mes} mestret</div><div class="maaler"><i style="width:${v.tot ? v.lys / v.tot * 100 : 0}%;background:${e === 'Grunnmur' ? '#e8d36a' : (e.startsWith('MEK') || e.startsWith('MATTE')) ? '#4ade80' : '#ff5c6c'}"></i></div>`).join('')}
    <h3 style="font-size:1em;margin-top:18px">Klynger</h3>${[...K.values()].filter(k => k.noder.length).map(k => `<div class="sek mono">${esc(k.navn)} · ${k.noder.filter(n => trinn(n.id) >= 3).length}/${k.noder.length} strålende</div>`).join('')}`);
};
$('#pInn').onclick = () => {
  åpneModal(`<h2>Innstillinger</h2>
    <label class="valgrad"><input type="checkbox" id="iLyd" ${S.inn.lyd ? 'checked' : ''}> Lyd</label>
    <label class="valgrad"><input type="checkbox" id="iBev" ${S.inn.bevegelse ? 'checked' : ''}> Bakgrunnsanimasjon og partikler</label>
    <label class="valgrad"><input type="checkbox" id="iStor" ${S.inn.stor ? 'checked' : ''}> Ekstra stor tekst</label>
    <label class="valgrad">Oppgaver per økt <input type="number" id="iLen" min="5" max="20" value="${S.inn.oktLengde}" style="width:80px;min-height:44px;background:#0a0f13;border:1px solid #33424e;border-radius:8px;padding:0 10px;color:var(--ink)"></label>
    <h3 style="font-size:1em;margin-top:18px">Sikkerhetskopi</h3>
    <p class="sek">${db && uid ? 'Fremdriften lagres i skyen på kontoen din og i denne nettleseren.' : 'Fremdriften lagres i denne nettleseren. Kopier den ut for å ta vare på den.'}</p>
    <div class="rad"><button class="btn" id="iKopier">Kopier fremdrift</button><button class="btn" id="iLim">Lim inn fremdrift</button></div>
    <textarea id="iTekst" style="margin-top:10px;display:none" aria-label="Fremdrift som tekst"></textarea>
    <div class="rad" id="iImpRad" style="display:none"><button class="btn pri" id="iImp">Bruk denne fremdriften</button></div>`);
  $('#iLyd').onchange = e => { S.inn.lyd = e.target.checked; lagre(); };
  $('#iBev').onchange = e => { S.inn.bevegelse = e.target.checked; lagre(); };
  $('#iStor').onchange = e => { S.inn.stor = e.target.checked; bruktInnst(); lagre(); };
  $('#iLen').onchange = e => { S.inn.oktLengde = clamp(+e.target.value || 10, 5, 20); lagre(); };
  $('#iKopier').onclick = async () => { const t = JSON.stringify(S); try { await navigator.clipboard.writeText(t); toast('Fremdriften er kopiert.'); } catch { const ta = $('#iTekst'); ta.style.display = 'block'; ta.value = t; ta.select(); toast('Merk teksten og kopier den selv.'); } };
  $('#iLim').onclick = () => { const ta = $('#iTekst'); ta.style.display = 'block'; ta.value = ''; ta.placeholder = 'Lim inn tidligere kopiert fremdrift her'; $('#iImpRad').style.display = 'flex'; ta.focus(); };
  $('#iImp').onclick = () => { try { const d = JSON.parse($('#iTekst').value); if (d.v !== 1 || !d.stj || typeof d.stj !== 'object') throw 0; S = Object.assign(ny(), d); lagre(); bruktInnst(); oppdaterAlt(); lukkModal(); toast('Fremdriften er hentet inn.'); } catch { toast('Teksten var ikke gyldig fremdrift.'); } };
};
function bruktInnst() { document.documentElement.classList.toggle('stor', !!S.inn.stor); }

 
async function lastGraf() {
  const res = await fetch('graf.json'); const tot = 0; const r = res.body?.getReader(); let txt = '';
  if (r) { const dec = new TextDecoder(); let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; txt += dec.decode(value, { stream: true }); $('#lasttall').textContent = Math.round(n / 1024) + ' kB'; } txt += dec.decode(); }
  else txt = await res.text();
  return JSON.parse(txt);
}
(async () => {
  bruktInnst();
  addEventListener('resize', storrelse); storrelse();
  try { G = await lastGraf(); }
  catch (e) { $('#laster').innerHTML = '<div style="max-width:420px;padding:20px">Klarte ikke å laste stjernekartet. Last siden på nytt.</div>'; return; }
  if (S.uke.nr !== ukeNr()) S.uke = { nr: ukeNr(), opp: 0 };
  byggLayout();
  $('#laster').remove();
  storrelse();
  const n = anbefalt()[0];
  hjem(); const m = kamMål; kam.x = m.x; kam.y = m.y; kam.z = m.z; kamMål = null;
  if (n) setTimeout(() => flyTil(n.x, n.y, .9), 700);
  if (!S.start && !Object.keys(S.stj).length) setTimeout(() => {
    const pr = PROFILER.liste.find(q => q.id === PROFILER.aktiv);
    if ($('#okt').classList.contains('vis')) return;
    if (pr && !pr.navngitt) navnModal('Hva heter du?', pr.navn === 'Spiller 1' ? '' : pr.navn, n => { pr.navn = n; pr.navngitt = true; lagreProfiler(); skrivProfilerSky(); oppdaterProfilKnapp(); lukkModal(); velgStart(true); }, true);
    else velgStart(true); }, 900);
  $('#bStart') && ($('#bStart').onclick = () => velgStart(false));
  $('#bProfil') && ($('#bProfil').onclick = visProfiler); oppdaterProfilKnapp();
  oppdaterTopp();
  const k = kometer().length;
  sys(`${G.noder.length} stjerner · ${[...MAL.keys()].filter(id => N.has(id) && !underArbeid(id)).length} spillbare${k ? ` · ${k} kometer på vei` : ''}`);
  requestAnimationFrame(løkke);
  kobleDb();
})();
window.__svarRiktig = () => { if (!O || O.ferdig || !/[?&]test/.test(location.search)) return; const o = O.opg, inn = $('#svarInn');
  if (inn) { inn.value = o.type === 'uttrykk' ? o.fasit : Array.isArray(o.fasit) && !o.fasit.length ? 'ingen' : [].concat(o.fasit).map(v => v === Infinity ? 'uendelig' : v === -Infinity ? '-uendelig' : String(v)).join('; '); svar(); }
  else if (o.type === 'flervalg') { O.valgt = o.riktig; svar(); } else avgjør(true, { status: 'ok' }); return $('#tilbake').className; };
window.__motor = { sjekk, O: () => O, S: () => S, st, trinn, startØkt, MAL, N: () => N, normaliser, velg, flyTil, kam, mtex };
window.SPORKOBLING?.({ O: () => O, sjekk, lesTall, normaliser, mtex, visTilbake, lyd, avgjør, byttKnapper: f => { knapper = f(knapper); }, byttSvar: f => { svar = f(svar); } });  
 
let tilpassVenter = false;
function tilpass() {
  tilpassVenter = false;
  for (const k of document.querySelectorAll('#okt .katex, #modal .katex, #panel .katex')) {
    const boks = k.closest('.katex-display') || k; const eier = boks.parentElement; if (!eier || !eier.clientWidth) continue;
    if (k.dataset.bredde === String(eier.clientWidth)) continue; k.dataset.bredde = eier.clientWidth;
    k.style.fontSize = ''; const cs = getComputedStyle(eier); const plass = eier.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const bredde = () => Math.max(k.scrollWidth, [...k.querySelectorAll('.base')].reduce((a, b) => a + b.getBoundingClientRect().width, 0)); const br = bredde(); if (plass > 0 && br > plass + 1) { const f = Math.max(.62, plass / br * .98); k.style.fontSize = (parseFloat(getComputedStyle(k).fontSize) * f) + 'px';
      if (bredde() > plass + 1) { const r = k.closest('.katex-display') || k; r.style.display = 'block'; r.style.overflowX = 'auto'; r.style.overflowY = 'hidden'; r.style.maxWidth = '100%'; r.classList.add('rull'); } }
  }
}
const bestill = () => { if (!tilpassVenter) { tilpassVenter = true; requestAnimationFrame(tilpass); } };
new MutationObserver(bestill).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'open'] });
addEventListener('resize', bestill);
}
