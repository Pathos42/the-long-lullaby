// NODE_PATH=<where jsdom is> node test/page.test.js  — loads the built page with stand-ins for layout and sound, and uses it
const { JSDOM, VirtualConsole } = require('jsdom'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'), sleep = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, bad = 0; const is = (c, m) => { c ? ok++ : (bad++, console.log('FAIL', m)); };
const open = audio => { const errs = [], played = [], vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/Could not load/.test(e.message)) errs.push(e.message); }); vc.on('error', (...a) => errs.push(a.join(' ')));
  let off = 0; const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
    w.matchMedia = () => ({ matches: false }); w.ResizeObserver = class { constructor(f) { this.f = f; } observe() { this.f(); } }; w.Element.prototype.scrollIntoView = () => {}; w.Element.prototype.setPointerCapture = () => {};
    w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); }; w.HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
    const p0 = w.performance.now.bind(w.performance); w.performance.now = () => p0() + off * 1000;
    if (audio) w.AudioContext = class { constructor() { this.state = 'suspended'; } resume() { setTimeout(() => { this.state = 'running'; }, 120); return Promise.resolve(); } get currentTime() { return w.performance.now() / 1000; } createBuffer(c, n) { const d = [new Float32Array(n), new Float32Array(n)]; return { n, getChannelData: i => d[i] }; } createBufferSource() { const s = { connect: g => g, start: t => played.push([t, s.buffer.n]), stop() {} }; return s; } createGain() { return { gain: { setTargetAtTime() {} }, connect() {} }; } };
  } }); const w = dom.window, d = w.document; return { w, d, $: i => d.getElementById(i), errs, played, skip: s => { off += s; }, go: v => { const g = d.getElementById('gen'); g.value = v; g.dispatchEvent(new w.Event('input')); }, lit: q => [...d.querySelectorAll(q + ' .lit')].map(e => e.textContent) }; };
const until = async f => { for (let i = 0; i < 400 && !f(); i++) await sleep(25); };
const run = async audio => {
  const p = open(audio); await sleep(40); const { $, d } = p, T = audio ? 'sound: ' : 'silent: ';
  is($('yr').textContent === 'Year 0' && d.querySelectorAll('#ln .w').length === 23, T + 'opens on the first song');
  for (const b of ['bh', 'bs']) { $(b).click(); for (let i = 1; i <= 40; i++) { p.go(i); is($('sy').textContent.length > 20 && $('nt').textContent.length > 10 && $('d1').querySelector('svg') && !/undefined|NaN|null/.test($('song').innerHTML), T + b + i); if (i % 3 === 1) d.querySelectorAll('#ln .w').forEach((w, k) => { if (k % 4 === i % 4) { w.click(); is($('hist').hasAttribute('open') && $('hs').querySelectorAll('li').length >= 1 && !/undefined|NaN/.test($('hs').innerHTML), 'history'); d.querySelector('[data-close]').click(); is(!$('hist').hasAttribute('open'), 'closes'); } }); } }
  $('p0').click(); await until(() => d.querySelector('#cap .lit')); p.skip(16.6); await sleep(60); is(/one, two/.test($('cap').textContent), T + 'opening caption follows ' + $('cap').textContent); $('p0').click();
  p.go(40); $('p1').click(); await until(() => d.querySelector('#ln .lit')); await sleep(40); is(p.lit('#ln').length === 1, T + 'a word lights ' + p.lit('#ln')); is($('p1').textContent.trim() === 'Stop', T + 'stop shown');
  p.skip(27); await sleep(60); is(/M-3-.1q/.test($('d1').innerHTML), T + 'child asleep'); p.skip(30); await sleep(60); is($('p1').textContent.trim() === 'Sing' && !p.lit('#ln').length, T + 'ends');
  $('p1').click(); await until(() => d.querySelector('#ln .lit')); $('p1').click(); await sleep(50); is($('p1').textContent.trim() === 'Sing', T + 'stops when pressed');
  p.go(36); p.played.length = 0; $('p2').click(); for (let i = 0; i < 5; i++) { await until(() => d.querySelector('#ln .lit') && $('gen').value == 36 + i); p.skip(3); await sleep(500); } await sleep(300); p.skip(8); await sleep(100); is($('yr').textContent === 'Year 998', T + 'handed on to the last: ' + $('yr').textContent); is($('p2').textContent.trim() === 'Hand it on', T + 'relay ends'); if (audio) is(p.played.length === 5, 'five lines ' + p.played.length);
  $('p3').click(); await until(() => d.querySelectorAll('#duo .lit').length === 2); is(p.lit('#duo').length === 2, T + 'both light ' + p.lit('#duo')); $('p3').click();
  for (const w of ['Zoë', '', '12', 'strengths', '<b>x']) { $('word').value = w; $('sf').dispatchEvent(new p.w.Event('submit', { cancelable: true })); is($('ways').textContent.length > 10 && !/undefined/.test($('ways').innerHTML), 'typed ' + w); }
  const says = d.querySelector('#ways [data-say]') || d.querySelector('[data-say]'); says && says.click(); await sleep(200);
  is($('dict').children.length > 50, 'word list'); is(d.querySelectorAll('.law .ex').length === 20 && [...d.querySelectorAll('.law .ex')].every(e => e.textContent), 'laws have examples');
  is(!p.errs.length, T + p.errs.join(' | ')); p.w.close();
};
Promise.all([run(true), run(false)]).then(() => { console.log(`${ok} passed, ${bad} failed`); process.exit(bad ? 1 : 0); });
