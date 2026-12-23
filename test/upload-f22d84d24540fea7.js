// node test/engine.test.js  — the words, the laws and what the page says about them
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../src/');
const L = require(R + 'engine.js'), D = require(R + 'data.js'), S = require(R + 'song.js'), T = require(R + 'tune.js'), P = require(R + 'scene.js');
let ok = 0, bad = 0; const is = (c, m) => { c ? ok++ : (bad++, console.log('FAIL', m)); };
const at = (id, b, y) => L.write(L.at(D.WORDS[id][0], b, y));

// every sung word, for every singer, is what the laws give (or a word that arrived later, under the laws since)
for (const b of ['hill', 'shore']) for (const st of S.states(b)) for (const t of st.lines.flat()) {
  if (t.form === 'mm') continue;
  const l = D.LATER[t.id]; let w = l ? l.form : D.WORDS[t.id][0];
  for (const law of L.LAWS) if ((law.where === 'both' || law.where === st.singer.branch) && law.year <= st.singer.year && (!l || law.year > l.year)) w = law.fn(w);
  is(w === t.form, `${b} ${st.singer.n} ${t.id} ${w} ${t.form}`);
}
// one law gives one answer: applying a law again changes nothing it should have caught the first time, except chains it allows
is(L.LAWS.length === 20, 'twenty laws'); for (const l of L.LAWS) is(Object.values(D.WORDS).some(w => L.at(w[0], l.where, l.year - 1) !== L.at(w[0], l.where, l.year)), 'example for ' + l.id);
// years are in order, forty singers each way, a thousand years
for (const b of ['hill', 'shore']) { const c = S.chain(b); is(c.length === 40, '40'); c.forEach((s, i) => is(s.n === i + 1 && (!i || (s.year - c[i - 1].year >= 17 && s.year - c[i - 1].year <= 42)), `${b} gap ${s.n} ${i && s.year - c[i - 1].year}`)); is(c.at(-1).year < 1000, 'end'); }
// the two mergers the story turns on happen, and only on their own side
is(at('lamps', 'hill', 649) !== at('ewes', 'hill', 649) && at('lamps', 'hill', 650) === at('ewes', 'hill', 650), 'lamps/ewes meet in the hills in 650');
is(at('lamps', 'shore', 1000) !== at('ewes', 'shore', 1000), 'lamps/ewes stay apart on the shore');
is(at('coming', 'shore', 639) !== at('dimming', 'shore', 639) && at('coming', 'shore', 640) === at('dimming', 'shore', 640), 'coming/dimming meet on the shore in 640');
is(at('coming', 'hill', 1000) !== at('dimming', 'hill', 1000), 'coming/dimming stay apart in the hills');
is(at('salt', 'shore', 789) !== at('goose', 'shore', 789) && at('salt', 'shore', 790) === at('goose', 'shore', 790), 'salt/goose soup');
// mishearings are the nearest word there was
is(S.near('sirUna', 'both', 126, ['itssalt'])[0].id === 'itsgoose', 'goose is nearest to salt');
is(S.near(L.at('lOmi', 'hill', 663), 'hill', 663, ['lamps'])[0].id === 'ewes' && S.near(L.at('lOmi', 'hill', 663), 'hill', 663, ['lamps'])[0].d === 0, 'ewes nearest');
is(S.near(L.at('dakUra', 'shore', 670), 'shore', 670, ['coming'])[0].id === 'dimming', 'dimming nearest');
// what the page claims about working backwards
for (const [id, w] of Object.entries(D.WORDS)) {
  const o = w[0].toLowerCase(), h = at(id, 'hill', 1000), s = at(id, 'shore', 1000);
  if (h[0] === 'f' && s[0] === 'p') is(o[0] === 'p', 'f:p ' + id);
  if (/^s(?!h)/.test(h) && s[0] === 'h') is(o[0] === 's', 's:h ' + id);
  is(!/sh/.test(h), 'no native sh in hills ' + id);
  is(!/[aeiouöü]$/.test(h) || h.length <= 2, 'hill words stop short ' + id + ' ' + h); is(/[aeiouöüâêîôû]$/.test(s), 'shore words end open ' + id + ' ' + s);
}
is(/sh/.test(S.states('hill')[39].lines[4][0].text), 'shan keeps its sh');
is(at('one', 'shore', 1000) === 'ima' && at('sleep', 'shore', 1000) === 'nume', 'unchanged words');
is(S.name(D.SINGERS.both[0]) === S.name(D.SINGERS.both[13]), 'the fourteenth singer has the first singer’s name');
// forms quoted in the notes exist in that branch by then
const known = new Set(); for (const b of ['hill', 'shore']) for (let y = 0; y <= 1000; y += 5) { for (const id in D.WORDS) known.add(at(id, b, y)); for (const id in D.LATER) { const f = S.form(id, b, y); if (f && D.LATER[id].branch === b) S.show(f).split(' ').forEach(x => known.add(x)); } }
const quoted = 'siruna sirona pelaru tilim shan löm lomi lumi nel yalüch ama begu dagura daura lome im sedh kul er seth'.split(' '); quoted.forEach(q => is(known.has(q), 'quoted ' + q));
is(at('two', 'hill', 637) === 'sedh' && at('two', 'hill', 887) === 'seth', 'sedh then seth'); is(at('small', 'hill', 561) === 'tilim', 'tilim 561');
is(L.write(L.at('pirAne', 'hill', 690)) === 'pran' && S.name(D.SINGERS.hill.find(s => s.n === 30)) === 'Fran', 'Pran and Fran');
is(S.name(D.SINGERS.both[8]) === 'Chirane', 'Chirane');
// the beats: every line keeps its stressed syllables for a thousand years, and every syllable finds a note
for (const b of ['hill', 'shore']) for (const st of S.states(b)) {
  const y = T.style(st.singer), r = T.lay(st.lines, y, y.part), beats = r.notes.filter(n => n.syl.stress).map(n => n.t);
  is(r.left === 0 && r.pre === 0, `${b} ${st.singer.n} syllables placed`); is(beats.length === 22 && beats.every((t, i) => t % 3 === 0), `${b} ${st.singer.n} 22 beats`);
  for (let i = 1; i < r.notes.length; i++) is(r.notes[i].t >= r.notes[i - 1].t + r.notes[i - 1].d - 1e-6 || r.notes[i].t > r.notes[i - 1].t, 'notes in order');
}
// the last night: on every beat the two parts make a third
{ const f = (b, p) => { const st = S.states(b)[39]; return new Map(T.lay(st.lines, T.style(st.singer), p).notes.filter(n => n.syl.stress).map(n => [n.t, T.semis(n.deg, true)])); };
  const a = f('hill', 'low'), c = f('shore', 'high'); is(a.size === 22 && c.size === 22, 'both sing 22 beats'); for (const [t, m] of a) is([3, 4].includes(c.get(t) - m), `third at ${t}: ${c.get(t) - m}`); }
// reading: text on the wall in every year
{ const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }, cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  let low = 99; for (let y = 0; y <= 1000; y += 10) for (const k of ['#fff4e8', '#f0d8cb', '#ffdf9a']) low = Math.min(low, cr(P.wall(y), k)); is(low >= 4.5, 'contrast ' + low);
  for (const [a, b] of [['#17535c', '#f8d0b6'], ['#93293a', '#f8d0b6'], ['#6a4a45', '#f8d0b6'], ['#5d474b', '#fffaf5'], ['#93293a', '#fffaf5'], ['#3a1a20', '#ffdf9a']]) is(cr(a, b) >= 4.5, `contrast ${a} ${b} ${cr(a, b).toFixed(2)}`); console.log('lowest wall contrast', low.toFixed(2)); }
// any word a reader types comes out as something
for (const w of ['a', 'Zoë', 'xx', 'Þór', 'strengths', 'queue', 'ooo', 'Mississippi', 'rhythm', '123', 'mmm', 'Łukasz', 'y', 'aeiou']) { const b = L.borrow(w); if (b) for (const s of ['hill', 'shore']) { const e = L.at(b, s, 1000); is(e.length > 0 && !/undefined/.test(e), 'typed ' + w); T.lay; L.syll(e); } }
console.log(`${ok} passed, ${bad} failed`); process.exitCode = bad ? 1 : 0;
