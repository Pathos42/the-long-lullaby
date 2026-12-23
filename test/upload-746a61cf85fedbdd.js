// node test/audio.test.js [part of 4]  — renders every singer and measures the sound
const path = require('path'), R = path.join(__dirname, '../src/'), S = require(R + 'song.js'), T = require(R + 'tune.js'), V = require(R + 'voice.js');
let ok = 0, bad = 0, worst = 0; const is = (c, m) => { c ? ok++ : (bad++, console.log('FAIL', m)); };
const part = process.argv[2] === undefined ? null : +process.argv[2], GAIN = 1.35;
const list = [...S.states('hill').map(s => ['hill', s]), ...S.states('shore').slice(16).map(s => ['shore', s])].filter((_, i) => part === null || i % 4 === part);
const pitch = (x, a, guess) => { // autocorrelation round the expected pitch
  const n = 1100, lo = Math.floor(V.SR / (guess * 1.16)), hi = Math.ceil(V.SR / (guess * .86)); let best = -1, bl = 0; const c = [];
  for (let l = lo - 1; l <= hi + 1; l++) { let s = 0, p = 0, q = 0; for (let i = 0; i < n; i++) { const u = x[a + i], v = x[a + i + l]; s += u * v; p += u * u; q += v * v; } c[l] = s / Math.sqrt(p * q + 1e-12); if (l >= lo && l <= hi && c[l] > best) { best = c[l]; bl = l; } }
  const d = (c[bl - 1] - c[bl + 1]) / (2 * (c[bl - 1] - 2 * c[bl] + c[bl + 1]) || 1); return [V.SR / (bl + d), best]; };
const cents = [];
const check = (name, o) => { let pk = 0, e = 0, j = 0, nan = false; for (let i = 1; i < o.l.length; i++) { const x = o.l[i]; if (!(x === x)) nan = true; pk = Math.max(pk, Math.abs(x), Math.abs(o.r[i])); e += x * x; j = Math.max(j, Math.abs(x - o.l[i - 1])); }
  worst = Math.max(worst, pk * GAIN); is(!nan, name + ' has numbers'); is(pk * GAIN < .98, `${name} clips ${(pk * GAIN).toFixed(2)}`); const rms = Math.sqrt(e / o.l.length); is(rms > .06 && rms < .25, `${name} level ${rms.toFixed(3)}`); is(j < .3, `${name} jump ${j.toFixed(2)}`); };
for (const [b, st] of list) {
  const y = T.style(st.singer), mk = y.part === 'both' ? [['low', .8, -.45], ['high', .72, .45]] : [[y.part, 1, 0]];
  check(`${b} ${st.singer.n}`, V.run(V.song(mk.map(([p, g, pan]) => ({ lines: st.lines, style: y, part: p, gain: g, pan })), { ...y, sea: 1, wind: b === 'hill' ? .9 : 0 })));
  const p = y.part === 'both' ? 'low' : y.part, { notes } = T.lay(st.lines, y, p), dry = V.sing(notes, y);
  for (const n of notes) if (n.syl.stress && !n.slur.length && n.d >= 1.5) { const a = Math.round((dry.lead + n.t * y.beat + .24) * V.SR), want = 440 * 2 ** ((y.tonic + T.semis(n.deg, y.flatSix) - 69) / 12), [f, c] = pitch(dry.audio, a, want); if (c > .8) cents.push(Math.abs(1200 * Math.log2(f / want))); else is(false, `${b} ${st.singer.n} unvoiced at ${n.t} (${c.toFixed(2)})`); }
}
if (part === null || part === 0) { const a = S.states('hill')[39], b = S.states('shore')[39]; check('both', V.run(V.song([{ lines: a.lines, style: { ...T.style(a.singer), flatSix: true }, part: 'low', gain: .85, pan: -.6 }, { lines: b.lines, style: { ...T.style(b.singer), flatSix: true }, part: 'high', gain: .72, pan: .6 }], { beat: .5, tonic: 56, flatSix: true, sea: .35 }))); }
cents.sort((a, b) => a - b); const p95 = cents[Math.floor(cents.length * .95)]; is(p95 < 45, 'in tune, 95% within ' + p95.toFixed(0));
console.log(`${ok} passed, ${bad} failed; loudest peak ${worst.toFixed(2)}; pitch error: half within ${cents[cents.length >> 1].toFixed(0)} cents, 95% within ${p95.toFixed(0)} (${cents.length} notes)`); process.exitCode = bad ? 1 : 0;
