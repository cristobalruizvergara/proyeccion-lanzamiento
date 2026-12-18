/* Proyección de números del lanzamiento · Criver
   Cálculos y estado compartidos por las propuestas A, B y C.
   Las fórmulas son las mismas de la planilla (ROUND y ROUNDUP(ROUND(x,6))). */

const DEF = {
  'webinar-semanal': {name:'Webinar semanal', kind:'high', cur:'CLP', roasMin:3,
    title:'Webinar semanal · martes 19:00',
    desc:'Todos los martes a las 19:00, desde el 12/1. Números de una semana con $200.000 al día de anuncios. Se vende en una llamada; ticket de USD 3.500 pasado a pesos.',
    extra:[['Tu % en este webinar','Agenda 10 % y cierre 20 %: con 30 % de asistencia, es lo que dio el webinar del 15/12 (agendó el 3 % de los registros). Ese registro salió a $5.947.']],
    fwd:{inv:1400000, cpr:6000, ticket:3580500, landing:.2, grupo:.5, p:[.3,.1,.2], m:[.3,.2,.3]},
    rev:{meta:10000000, ticket:3580500, cpr:6000, landing:.2, grupo:.5, p:[.3,.1,.2], m:[.3,.2,.3]}},
  'high': {name:'High ticket', kind:'high', cur:'USD', roasMin:3,
    title:'High ticket',
    desc:'Se vende en una llamada: registros → clase en vivo → agendan → compran.',
    fwd:{inv:5000, cpr:5, ticket:1500, landing:.2, grupo:.5, p:[.3,.2,.3], m:[.3,.2,.3]},
    rev:{meta:20000, ticket:1500, cpr:3, landing:.2, grupo:.5, p:[.25,.1,.4], m:[.3,.2,.3]}},
  'mid': {name:'Mid ticket', kind:'checkout', cur:'USD', roasMin:3,
    title:'Mid ticket',
    desc:'Se vende por checkout, sin llamada (hasta unos USD 1.000).',
    fwd:{inv:1000, cpr:.5, ticket:297, landing:.3, grupo:.5, p:[.3,.08,.5], m:[.3,.06,.5]},
    rev:{meta:100000, ticket:280, cpr:.4, landing:.3, grupo:.5, p:[.3,.08,.5], m:[.3,.06,.5]}},
  'low': {name:'Low ticket', kind:'checkout', cur:'USD', roasMin:3,
    title:'Low ticket',
    desc:'Checkout en vivo con ticket bajo (USD 1-500): necesita volumen y registros baratos.',
    fwd:{inv:10000, cpr:.4, ticket:47, landing:.3, grupo:.5, p:[.3,.2,.8], m:[.3,.06,.5]},
    rev:{meta:100000, ticket:97, cpr:1, landing:.3, grupo:.5, p:[.3,.06,.5], m:[.3,.06,.5]}},
  'parcelas': {name:'Parcelas', kind:'reserva', cur:'CLP', roasMin:3, ticketLabel:'Precio de la parcela',
    title:'Reserva de parcelas',
    desc:'En vez de agendar, reservan; de los que reservan, unos 3 de cada 4 compran. En pesos chilenos.',
    fwd:{inv:2000000, cpr:6000, ticket:65000000, landing:.3, grupo:.5, p:[.3,.05,.75], m:[.3,.05,.75]},
    rev:{meta:650000000, ticket:65000000, cpr:6000, landing:.3, grupo:.5, p:[.3,.05,.75], m:[.3,.05,.75]}}
};
const ORDER = ['webinar-semanal','high','mid','low','parcelas'];
const KIND = {
  high:{steps:['En vivo','Agendan','Compran'], of:['de los registros','de los que ven el vivo','de los que agendan'],
    src:[['Agenda · 20 %','Curso: 15-20 % de los que ven el vivo (10 % si filtras mucho).'],['Compra de las agendas · 30 %','Curso: cierre de 20-30 %.']]},
  checkout:{steps:['En vivo','Abren el checkout','Compran'], of:['de los registros','de los que ven el vivo','de los que abren el checkout'],
    src:[['Checkout · 6 % y 50 %','Referencia de mercado: 6 % del vivo abre el checkout y 1-3 % del vivo compra (3 % es bien).']]},
  reserva:{steps:['En vivo','Reservan','Compran'], of:['de los registros','de los que ven el vivo','de los que reservan'],
    src:[['Reserva · 5 % y 75 %','Lanzamientos inmobiliarios de Criver: de cada 4 reservas, unas 3 compran.']]}
};
const SRC_BASE = [
  ['Costo por registro','Curso: USD 1-4 es común; depende de tu nicho y país.'],
  ['Landing · 30 %','Curso: de los clics, 30 % se registra (mínimo 20 %). Sirve para saber cuántos clics necesitas.'],
  ['Se conecta al vivo · 30 %','Curso: asistencia de 25-30 % de los registros.']];
const SRC_END = [['Grupo de WhatsApp · 50 %','Lanzamientos de Criver.'],['ROAS · 3x o más','Curso: bajo 2x es mala señal.']];

/* ---------- estado ---------- */
const KEY = 'criver-proyeccion-v2';
const clone = o => JSON.parse(JSON.stringify(o));
const pick = d => ({cur:d.cur, roasMin:d.roasMin, fwd:clone(d.fwd), rev:clone(d.rev)});
let S = {dolar:1023, mode:'fwd', tabs:{}};
ORDER.forEach(id => S.tabs[id] = pick(DEF[id]));
function sane(t, d){
  const o = pick(d);
  if(!t || typeof t !== 'object') return o;
  if(t.cur === 'USD' || t.cur === 'CLP') o.cur = t.cur;
  if(isFinite(+t.roasMin)) o.roasMin = +t.roasMin;
  ['fwd','rev'].forEach(b => {
    if(!t[b]) return;
    Object.keys(o[b]).forEach(k => {
      if(Array.isArray(o[b][k])){ if(Array.isArray(t[b][k])) o[b][k] = o[b][k].map((v,i) => isFinite(+t[b][k][i]) ? +t[b][k][i] : v); }
      else if(isFinite(+t[b][k])) o[b][k] = +t[b][k];
    });
  });
  return o;
}
try{
  const sv = JSON.parse(localStorage.getItem(KEY) || 'null');
  if(sv){
    if(isFinite(+sv.dolar) && +sv.dolar > 0) S.dolar = +sv.dolar;
    if(sv.mode === 'rev') S.mode = 'rev';
    ORDER.forEach(id => S.tabs[id] = sane(sv.tabs && sv.tabs[id], DEF[id]));
  }
}catch(e){}
const save = () => { try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} };
let cur = ORDER[0];
function readHash(){
  let h = decodeURIComponent(location.hash.slice(1));
  if(!h) return;
  let [id, b] = h.split(':');
  if(id === 'webinar-13-1') id = 'webinar-semanal';
  if(!DEF[id]) return;
  cur = id;
  if(b){
    try{
      const j = JSON.parse(decodeURIComponent(escape(atob(b.replace(/-/g,'+').replace(/_/g,'/')))));
      S.tabs[id] = sane(j.t, DEF[id]);
      if(isFinite(+j.d) && +j.d > 0) S.dolar = +j.d;
      if(j.m === 'rev' || j.m === 'fwd') S.mode = j.m;
      save();
    }catch(e){}
    history.replaceState(null, '', '#' + id);
  }
}
readHash();

/* ---------- números ---------- */
const R = x => Math.round(+x.toFixed(9));
const U = x => Math.ceil(+(+x).toFixed(6));
const grp = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function fnum(n, dec){
  if(!isFinite(n)) n = 0;
  const neg = n < 0; n = Math.abs(n);
  const [i, d] = n.toFixed(dec || 0).split('.');
  return (neg ? '-' : '') + grp(i) + (d && +d ? ',' + d : '');
}
function body(v, c){ return c === 'CLP' ? fnum(Math.round(v)) : (Math.abs(v) < 100 && Math.round(v*100) % 100 !== 0 ? fnum(v, 2) : fnum(Math.round(v))); }
function money(v, c){ return v == null ? '—' : (c === 'CLP' ? '$' : 'USD ') + body(v, c); }
const pctTxt = p => String(+(p*100).toFixed(2)).replace('.', ',');
const xTxt = r => (r < 10 ? r.toFixed(2) : r.toFixed(1)).replace('.', ',') + 'x';
function other(v, c){
  if(!(v > 0) || !(S.dolar > 0)) return '';
  return c === 'CLP' ? '≈ USD ' + fnum(Math.round(v/S.dolar)) : '≈ $' + fnum(Math.round(v*S.dolar));
}
function parseNum(s){
  s = String(s).replace(/[^\d.,]/g, '');
  if(!s) return 0;
  if(s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else { const p = s.split('.'); if(!(p.length === 2 && p[1].length !== 3)) s = s.replace(/\./g, ''); }
  const n = parseFloat(s); return isFinite(n) ? n : 0;
}
function vs(p, m){
  if(!(m > 0)) return ['', ''];
  if(p > m*1.1) return ['up', '▲ sobre mercado'];
  if(p < m*0.9) return ['dn', '▼ bajo mercado'];
  return ['eq', '● en mercado'];
}

function calcFwd(f){
  const reg = f.cpr > 0 ? R(f.inv/f.cpr) : 0;
  const clics = f.landing > 0 ? R(reg/f.landing) : 0;
  const n1 = R(reg*f.p[0]), n2 = R(n1*f.p[1]), n3 = R(n2*f.p[2]);
  const m1 = R(reg*f.m[0]), m2 = R(m1*f.m[1]), m3 = R(m2*f.m[2]);
  const grupo = R(reg*f.grupo);
  const res = (v, e) => ({ventas:v, a:v*f.ticket, roas: f.inv > 0 ? v*f.ticket/f.inv : 0, cpv: v > 0 ? f.inv/v : null, z: e > 0 ? f.inv/e : null});
  return {clics, n:[reg,n1,n2,n3], grupo, mkClics:clics, mkN:[reg,m1,m2,m3], mkGrupo:grupo, res:res(n3, n1), mk:res(m3, m1)};
}
function calcRev(r){
  const ventas = (r.meta > 0 && r.ticket > 0) ? U(r.meta/r.ticket) : 0;
  const back = q => { const a = q[2] > 0 ? U(ventas/q[2]) : 0, b = q[1] > 0 ? U(a/q[1]) : 0, g = q[0] > 0 ? U(b/q[0]) : 0; return [g, b, a, ventas]; };
  const n = back(r.p), mkN = back(r.m);
  const clk = g => r.landing > 0 ? U(g/r.landing) : 0;
  const fact = ventas*r.ticket;
  const res = g => { const inv = g*r.cpr; return {ventas, a:inv, roas: inv > 0 ? fact/inv : 0, cpv: ventas > 0 ? inv/ventas : null, z:fact}; };
  return {clics:clk(n[0]), n, grupo:R(n[0]*r.grupo), mkClics:clk(mkN[0]), mkN, mkGrupo:R(mkN[0]*r.grupo), res:res(n[0]), mk:res(mkN[0])};
}

/* ---------- lo que muestra cada pestaña ---------- */
function vm(){
  const d = DEF[cur], t = S.tabs[cur], c = t.cur, K = KIND[d.kind], md = S.mode, b = t[md];
  const r = md === 'fwd' ? calcFwd(b) : calcRev(b);
  const tl = d.ticketLabel || 'Ticket de la oferta';
  const inputs = md === 'fwd'
    ? [['fwd.inv','Inversión en anuncios','money'],['fwd.cpr','Costo por registro','money'],['fwd.ticket',tl,'money'],['roasMin','ROAS mínimo','x']]
    : [['rev.meta','Quiero facturar','money'],['rev.ticket',tl,'money'],['rev.cpr','Costo por registro','money'],['roasMin','ROAS mínimo','x']];
  const rows = [
    {id:'clics', name:'Clics en el anuncio', val:r.clics, mk:r.mkClics},
    {id:'reg', name:'Registros', pct:md+'.landing', pv:b.landing, of:'de los clics', val:r.n[0], mk:r.mkN[0]},
    {id:'n1', name:K.steps[0], pct:md+'.p.0', mkp:md+'.m.0', pv:b.p[0], mv:b.m[0], of:K.of[0], val:r.n[1], mk:r.mkN[1]},
    {id:'n2', name:K.steps[1], pct:md+'.p.1', mkp:md+'.m.1', pv:b.p[1], mv:b.m[1], of:K.of[1], val:r.n[2], mk:r.mkN[2]},
    {id:'n3', name:K.steps[2], pct:md+'.p.2', mkp:md+'.m.2', pv:b.p[2], mv:b.m[2], of:K.of[2], val:r.n[3], mk:r.mkN[3], last:true},
    {id:'grupo', name:'Grupo de WhatsApp', pct:md+'.grupo', pv:b.grupo, of:'de los registros', val:r.grupo, mk:r.mkGrupo, side:true, note:'aparte: no cambia el embudo'}
  ];
  rows.forEach(w => { w.badge = w.mkp ? vs(w.pv, w.mv) : ['', '']; });
  const lab = md === 'fwd'
    ? ['Ventas','Facturación','ROAS','Costo por venta','Costo por persona en vivo']
    : ['Ventas','Inversión que necesitas','ROAS','Costo por venta','Facturas con esas ventas'];
  const fmt = o => [fnum(o.ventas), money(o.a, c), xTxt(o.roas), money(o.cpv, c), md === 'fwd' ? money(o.z, c) : money(o.z, c)];
  return {d, t, c, md, b, inputs, rows, lab, res:fmt(r.res), mk:fmt(r.mk), raw:r,
    pass: r.res.roas >= t.roasMin, mkPass: r.mk.roas >= t.roasMin,
    sub1: other(r.res.a, c), mkSub1: other(r.mk.a, c),
    src: SRC_BASE.concat(K.src, SRC_END, d.extra || []),
    desc: md === 'fwd'
      ? d.desc
      : `Para cuando dicen «quiero facturar ${money(t.rev.meta, c)}»: pones la meta, el ticket, el costo por registro y cada %, y te dice cuántas ventas y registros necesitas, y cuánto invertir. Tiene sus propios números, aparte de «Desde la inversión».`};
}

/* ---------- piezas de HTML que usan las 3 propuestas ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const H = {
  tabs: () => ORDER.map(id => `<button class="tab" data-tab="${id}" aria-selected="${id === cur}">${esc(DEF[id].name)}</button>`).join(''),
  mode: () => `<div class="seg mode"><button data-mode="fwd" aria-pressed="${S.mode === 'fwd'}">Desde la inversión</button><button data-mode="rev" aria-pressed="${S.mode === 'rev'}">Al revés: desde la meta</button></div>`,
  cur: () => `<div class="seg cur"><button data-cur="USD" aria-pressed="${S.tabs[cur].cur === 'USD'}">USD</button><button data-cur="CLP" aria-pressed="${S.tabs[cur].cur === 'CLP'}">CLP</button></div>`,
  dolar: () => `<label class="dolar">Dólar $<input id="dolar" inputmode="decimal" value="${fnum(S.dolar, 2)}" aria-label="Valor del dólar"></label>`,
  acts: () => `<button class="lnk" data-act="reset">Volver al ejemplo</button><button class="lnk pri" data-act="link">Copiar link</button>`,
  input: (path, kind, cls) => {
    const pre = kind === 'money' ? `<span class="pre">${S.tabs[cur].cur === 'CLP' ? '$' : 'USD'}</span>` : '';
    const suf = kind === 'x' ? '<span class="suf">x</span>' : kind === 'pct' ? '<span class="suf">%</span>' : '';
    return `<label class="in ${kind} ${cls || ''}">${pre}<input inputmode="decimal" autocomplete="off" data-p="${path}" data-k="${kind}">${suf}</label>`;
  },
  src: v => `<details class="srcs"><summary>¿De dónde salen los % de mercado?</summary><dl>${v.src.map(([a,b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></details>`
};

function getP(p){ const t = S.tabs[cur]; return p === 'roasMin' ? t.roasMin : p.split('.').reduce((o,k) => o[k], t); }
function setP(p, v){ const t = S.tabs[cur]; if(p === 'roasMin'){ t.roasMin = v; return; } const ks = p.split('.'), l = ks.pop(); ks.reduce((o,k) => o[k], t)[l] = v; }
function fill(inp){
  const v = getP(inp.dataset.p), k = inp.dataset.k;
  inp.value = k === 'pct' ? pctTxt(v) : k === 'x' ? String(v).replace('.', ',') : body(v, S.tabs[cur].cur);
}

/* llena todo lo que tenga data-o con los números del momento */
function paint(){
  const v = vm(), set = (k, txt) => $$(`[data-o="${k}"]`).forEach(el => el.textContent = txt);
  v.rows.forEach(w => {
    set(`row.${w.id}.val`, fnum(w.val)); set(`row.${w.id}.mk`, fnum(w.mk));
    $$(`[data-o="row.${w.id}.badge"]`).forEach(el => { el.className = 'badge ' + w.badge[0]; el.textContent = w.badge[1]; });
    if(!w.mkp) set(`row.${w.id}.mkpct`, w.pct ? pctTxt(w.pv) + ' %' : '');
  });
  v.lab.forEach((l, i) => { set(`lab.${i}`, l); set(`res.${i}`, v.res[i]); set(`mk.${i}`, v.mk[i]); });
  set('res.sub1', v.sub1); set('mk.sub1', v.mkSub1);
  $$('[data-o="ok"]').forEach(el => { el.className = 'ok ' + (v.pass ? 'si' : 'no'); el.textContent = (v.pass ? '✓ pasa el ' : '✗ bajo el ') + String(v.t.roasMin).replace('.', ',') + 'x'; });
  $$('[data-o="mkok"]').forEach(el => { el.className = 'ok ' + (v.mkPass ? 'si' : 'no'); el.textContent = (v.mkPass ? '✓ pasa el ' : '✗ bajo el ') + String(v.t.roasMin).replace('.', ',') + 'x'; });
  set('desc', v.desc);
  v.inputs.forEach(([p]) => { const k = p.split('.').pop(); set(`h.${p}`, (k === 'ticket' || k === 'meta') ? other(getP(p), v.c) : ''); });
  if(window.onPaint) window.onPaint(v);
}
function draw(){ window.render(vm()); $$('input[data-p]').forEach(fill); paint(); }

/* ---------- eventos ---------- */
document.addEventListener('input', e => {
  const inp = e.target;
  if(inp.id === 'dolar'){ S.dolar = parseNum(inp.value); save(); paint(); return; }
  if(!inp.dataset || !inp.dataset.p) return;
  let v = parseNum(inp.value); if(inp.dataset.k === 'pct') v = v/100;
  setP(inp.dataset.p, v); save(); paint();
});
document.addEventListener('focusout', e => {
  const inp = e.target;
  if(inp.id === 'dolar'){ inp.value = fnum(S.dolar, 2); return; }
  if(inp.dataset && inp.dataset.p) fill(inp);
});
document.addEventListener('focusin', e => { if(e.target.matches && e.target.matches('input')) setTimeout(() => e.target.select(), 0); });
document.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target.matches('input')) e.target.blur(); });
document.addEventListener('click', e => {
  const q = s => e.target.closest(s);
  let el;
  if((el = q('[data-tab]'))){ cur = el.dataset.tab; history.replaceState(null, '', '#' + cur); draw(); return; }
  if((el = q('[data-mode]'))){ S.mode = el.dataset.mode; save(); draw(); return; }
  if((el = q('[data-cur]'))){ S.tabs[cur].cur = el.dataset.cur; save(); draw(); return; }
  if(!(el = q('[data-act]'))) return;
  if(el.dataset.act === 'reset' && confirm('¿Volver a los números de ejemplo de «' + DEF[cur].name + '»? Se borran los cambios de esta pestaña.')){
    S.tabs[cur] = pick(DEF[cur]); save(); draw(); toast('Listo: volvió al ejemplo');
  }
  if(el.dataset.act === 'link'){
    const b = btoa(unescape(encodeURIComponent(JSON.stringify({t:S.tabs[cur], d:S.dolar, m:S.mode})))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    const url = location.origin + location.pathname + '#' + cur + ':' + b;
    const done = () => toast('Link copiado: abre esta pestaña con tus números');
    if(navigator.clipboard) navigator.clipboard.writeText(url).then(done, () => prompt('Copia este link:', url)); else prompt('Copia este link:', url);
  }
});
window.addEventListener('hashchange', () => { readHash(); draw(); });
let _tt;
function toast(m){
  let el = $('#toast'); if(!el){ el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
  el.textContent = m; el.classList.add('on'); clearTimeout(_tt); _tt = setTimeout(() => el.classList.remove('on'), 2200);
}
