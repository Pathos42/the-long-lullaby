// The tune: one bar to every stressed syllable, 24 bars, two parts a third apart.
const LT = {};
{
  const L = typeof module !== 'undefined' ? require('./engine.js') : LL;
  // Low part as first sung: [note on the beat, notes after it]. Numbers are steps above the home note. null = a bar of breath.
  LT.LOW = [
    [4, [3, 4]], [5, [4]], [4, [3, 4]], [3, [2, 2]],
    [2, [3, 3]], [4, [3, 2]], [1, [1]], [null, [2]],
    [3, [3]], [4, [4, 5]], [6, [5]], [null, []],
    [4, [4]], [3, [3]], [2, [2]], [1, [1]],
    [2, [1]], [0, [0, 1]], [2, [1]], [-1, [-1]],
    [4, [3]], [3, [2]], [2, [1, 1]], [0, [0]],
  ];
  LT.BARS = [4, 4, 4, 4, 4, 4]; // bars to a line
  LT.UP = 2; // the high part goes two steps (a third) above
  LT.semis = (deg, flatSix) => { const s = [0, 2, 3, 5, 7, flatSix ? 8 : 9, 10]; return s[((deg % 7) + 7) % 7] + 12 * Math.floor(deg / 7); };
  // the string underneath. Heard alone, the high part sounds as if home were two steps up: the same notes, in a major key.
  const MINOR = [0, 3, 0, 3, 0, 0, -1, -1, 3, 0, 4, 4, 4, 3, 0, -1, 0, 0, 0, -1, 0, 3, 0, 0];
  const MAJOR = [2, 5, 2, 5, 2, 2, -1, -1, 5, 2, -1, -1, 2, 5, 2, -1, 2, 2, 2, -1, 2, 5, 2, 2];
  LT.roots = major => (major ? MAJOR : MINOR);

  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };
  LT.style = s => {
    const h = hash(s.name + s.year), hill = s.branch === 'hill', shore = s.branch === 'shore';
    return {
      part: shore ? 'high' : s.n === 16 ? 'both' : 'low',
      beat: (s.n < 12 ? .45 : .49) + (hill ? .0011 * Math.max(0, s.n - 20) : 0) + (h - .5) * .03,
      tonic: (s.male ? 46 : shore ? 55 : 57) + Math.round((hash(s.name + 'k') - .5) * 3),
      flatSix: (hill && s.year >= 650) || (shore && s.year >= 694), // both sides flattened the same awkward note
      major: shore && s.year >= 694,
      melisma: !(hill && s.year >= 812),
      turns: shore && s.year >= 592,
      size: (s.male ? .86 : 1) + (h - .5) * .07,
      breath: .5 + .5 * hash(s.name + 'b'),
      seed: Math.floor(h * 1e6) + s.n,
    };
  };

  const rhythm = { 0: [3], 1: [2, 1], 2: [1.5, .5, 1], 3: [1, .5, .5, 1], 4: [1, .5, .5, .5, .5] };
  // Lay the words on the bars. Returns notes with a start and length in beats.
  LT.lay = (lines, st, part) => {
    const up = part === 'high' ? LT.UP : 0, flow = [];
    lines.forEach((line, li) => line.forEach((t, ti) => {
      if (t.form === 'mm') { flow.push(...[0, 1, 0].map((s, k) => ({ on: '', v: 'm', co: '', stress: !!s, line: li, tok: ti, k }))); return; }
      t.form.split(' ').forEach(w => {
        const sy = L.syll(w);
        sy.forEach((x, k) => flow.push({ ...x, stress: x.stress, line: li, tok: ti, k }));
      });
    }));
    const notes = [];
    let i = 0, bar = 0;
    // sounds before the very first beat, if any
    const pre = []; while (flow[i] && !flow[i].stress) pre.push(flow[i++]);
    for (let li = 0; li < 6; li++) for (let b = 0; b < LT.BARS[li]; b++, bar++) {
      const [s, ws] = LT.LOW[bar], t0 = bar * 3;
      const strong = s !== null && flow[i]?.stress && flow[i].line === li ? flow[i++] : null;
      const weak = [];
      // a bar of breath only takes the next line's upbeat
      const lastOfLine = b === LT.BARS[li] - 1;
      while (flow[i] && !flow[i].stress && (flow[i].line === li ? strong : (lastOfLine && (s === null || true)))) {
        if (flow[i].line !== li && s !== null && LT.LOW[bar + 1]?.[0] === null) break;
        weak.push(flow[i++]);
      }
      // line 2 and 3 hold their upbeat for the breath bar
      if (strong) {
        const r = rhythm[weak.length], ends = weak.length === 0;
        const nextNull = LT.LOW[bar + 1]?.[0] === null;
        const slur = [];
        const spare = ws.length - weak.length;
        if (st.melisma && spare > 0) { // the word is shorter than its notes: hold the vowel through them
          const rr = rhythm[ws.length];
          let at = t0 + rr[0];
          for (let k = 0; k < spare; k++) { slur.push({ t: at, deg: ws[k] + up }); at += rr[k + 1]; }
          notes.push({ syl: strong, t: t0, d: rr[0] + rr.slice(1, spare + 1).reduce((a, b) => a + b, 0), deg: s + up, slur, bar });
          weak.forEach((w, k) => { const j = spare + k; notes.push({ syl: w, t: at, d: rr[j + 1], deg: ws[j] + up, slur: [], bar }); at += rr[j + 1]; });
        } else {
          notes.push({ syl: strong, t: t0, d: r[0] + (ends && nextNull ? .6 : 0), deg: s + up, slur, bar });
          let at = t0 + r[0];
          weak.forEach((w, k) => { notes.push({ syl: w, t: at, d: r[k + 1], deg: (ws[Math.min(k, ws.length - 1)] ?? s) + up, slur: [], bar }); at += r[k + 1]; });
        }
        if (st.turns && [1, 5, 10, 17, 22].includes(bar)) { // shore singers lean on some notes from above
          const n = notes.findLast(n => n.syl === strong);
          n.slur = [{ t: n.t + .22, deg: n.deg + 1 }, { t: n.t + .5, deg: n.deg }, ...n.slur];
        }
      } else weak.forEach((w, k) => { const n = weak.length; notes.push({ syl: w, t: t0 + 3 - (n - k) * (n > 1 ? .5 : 1), d: n > 1 ? .5 : 1, deg: ws[Math.min(k, ws.length - 1)] + up, slur: [], bar }); });
    }
    return { notes, left: flow.length - i, pre: pre.length, beats: 72 };
  };
}
if (typeof module !== 'undefined') module.exports = LT;
