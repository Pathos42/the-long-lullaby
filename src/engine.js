// Sound-change engine. One character per sound; a capital vowel is the stressed one.
// Works in Node (tests) and in the page (concatenated by build.js).
const LL = {};
{
  const W = 'aeiouüöâêîôû', S = 'AEIOUÜÖÂÊÎÔÛ', V = W + S;
  LL.isV = c => V.includes(c);
  LL.isS = c => S.includes(c);
  const up = c => (W.includes(c) ? S[W.indexOf(c)] : c), low = c => (S.includes(c) ? W[S.indexOf(c)] : c);
  LL.up = up; LL.low = low;
  const re = (s, f = 'gu') => new RegExp(s.replaceAll('#V', `[${V}]`).replaceAll('#W', `[${W}]`).replaceAll('#S', `[${S}]`).replaceAll('#C', `[^${V}]`), f);
  const map = (o, keepCase) => c => { const l = low(c), r = o[l]; return r === undefined ? c : (l !== c ? up(r) : r); };
  const nasal = map({ a: 'â', e: 'ê', i: 'î', o: 'ô', u: 'û', ü: 'û', ö: 'ô' });

  // ── The laws ─────────────────────────────────────────────────────────────
  // where: 'both' (before the split), 'hill', 'shore'. Each fn maps a whole word to a whole word.
  LL.LAWS = [
    { id: 'h', where: 'both', year: 74, real: 'Latin lost its h the same way: homo, “man”, is uomo in Italian.', name: 'h falls silent', says: 'Every h is dropped, at the start of a word or inside it.',
      fn: w => w.replace(/h/g, '') },
    { id: 'ch', where: 'both', year: 200, real: 'English did this too. Dutch still says kin where English says chin.', name: 'k becomes ch before i', says: 'k turns into ch wherever an i follows it.',
      fn: w => w.replace(/k(?=[iI])/g, 'č') },
    { id: 'soft', where: 'both', year: 305, real: 'Listen to a Spanish speaker say nada.', name: 'b, d, g go soft', says: 'Between vowels, b becomes v, d becomes dh (as in “this”) and g becomes gh.',
      fn: w => w.replace(re('(?<=#V)[bdg](?=#V)'), c => ({ b: 'v', d: 'ð', g: 'ɣ' }[c])) },

    { id: 'umlaut', where: 'hill', year: 455, real: 'This is why English has foot and feet, mouse and mice.', name: 'vowels lean towards i', says: 'When the next syllable has an i, a becomes e, o becomes ö and u becomes ü.',
      fn: w => w.replace(re('[aouAOU](?=#C*[iI])'), map({ a: 'e', o: 'ö', u: 'ü' })) },
    { id: 'ends', where: 'hill', year: 530, real: 'English name once had two syllables.', name: 'word endings drop', says: 'An unstressed vowel at the end of a word is lost, unless it is the only one.',
      fn: w => (w.match(re('#V')) || []).length > 1 ? w.replace(re('#W$'), '') : w },
    { id: 'uo', where: 'hill', year: 650, real: 'German did this: older künic is now König, “king”.', name: 'ü opens to ö before m and n', says: 'ü becomes ö when m or n follows.',
      fn: w => w.replace(/[üÜ](?=[mn])/g, map({ ü: 'ö' })) },
    { id: 'squeeze', where: 'hill', year: 685, real: 'Say police quickly.', name: 'the vowel before the beat is squeezed out', says: 'A weak e or i just before the stressed syllable is lost if l, r or s follows it.',
      fn: w => w.replace(re('(?<=^#C)[ei](?=[lrs]#S)'), '') },
    { id: 'f', where: 'hill', year: 735, real: 'It is how Latin pater lines up with English father.', name: 'p becomes f', says: 'Every p becomes f. Any hill word with a p in it came from somewhere else, later.',
      fn: w => w.replace(/p/g, 'f') },
    { id: 'str', where: 'hill', year: 800, real: 'The t in English stream got in this way.', name: 'sr becomes str', says: 'A t slips in between s and r.',
      fn: w => w.replace(/sr/g, 'str') },
    { id: 'hard', where: 'hill', year: 850, real: 'German Hund, “dog”, ends in a t when you say it.', name: 'last sounds harden', says: 'At the end of a word, b, d, g, v, dh, gh become p, t, k, f, th, kh.',
      fn: w => w.replace(/[bdgvðɣ]$/, c => ({ b: 'p', d: 't', g: 'k', v: 'f', ð: 'θ', ɣ: 'x' }[c])) },
    { id: 'pale', where: 'hill', year: 930, real: 'English does it every time anyone says about or sofa.', name: 'weak a fades to e', says: 'Every unstressed a becomes e.',
      fn: w => w.replace(/a/g, 'e') },

    { id: 'voice', where: 'shore', year: 450, real: 'Latin vita, “life”, is vida in Spanish.', name: 'p, t, k pick up a hum', says: 'Between vowels, p becomes b, t becomes d and k becomes g.',
      fn: w => w.replace(re('(?<=#V)[ptk](?=#V)'), c => ({ p: 'b', t: 'd', k: 'g' }[c])) },
    { id: 'v', where: 'shore', year: 505, real: 'German did it: Wasser, “water”, starts with a v sound.', name: 'w becomes v', says: 'Every w becomes v.',
      fn: w => w.replace(/w/g, 'v') },
    { id: 'sh', where: 'shore', year: 555, real: 'Latin has septem, “seven”, where Greek has hepta.', name: 's becomes h', says: 'Every s becomes h. (The old h was long gone by then.)',
      fn: w => w.replace(/s/g, 'h') },
    { id: 'wear', where: 'shore', year: 640, real: 'Latin vita, Spanish vida, French vie.', name: 'b, d, g wear away', says: 'Between vowels, b, d, g, dh and gh are lost altogether.',
      fn: w => w.replace(re('(?<=#V)[bdgðɣ](?=#V)'), '') },
    { id: 'nose', where: 'shore', year: 705, real: 'Latin luna, “moon”, is lua in Portuguese, and was once said through the nose.', name: 'n goes up the nose', says: 'Between vowels, n is lost and the vowel before it is said through the nose, which is written with a hat: â, û.',
      fn: w => w.replace(re('(#V)n(?=#V)'), (_, v) => nasal(v)).replace(re('[âêîôû](?=([AEOIUÂÊÎÔÛ]))'), '§').replace(/§([AEIOU])/g, (_, v) => nasal(v)).replace(/§/g, '') },
    { id: 'lower', where: 'shore', year: 790, real: 'Latin lupus, “wolf”, is lupo in Italian.', name: 'last vowels sink', says: 'At the end of a word, after a consonant, weak i becomes e and weak u becomes o.',
      fn: w => w.replace(re('(?<=#C)[iu]$'), c => ({ i: 'e', u: 'o' }[c])) },
    { id: 'melt', where: 'shore', year: 840, real: 'Polish ł used to be an l and is now a w.', name: 'l melts', says: 'Between vowels, l becomes y next to an i and w everywhere else.',
      fn: w => w.replace(re('(?<=(#V))l(?=(#V))'), (_, a, b) => (/[iIîÎ]/.test(a + b) ? 'y' : 'w')) },
    { id: 'touch', where: 'shore', year: 885, real: 'Latin aurum, “gold”, is oro in Spanish.', name: 'touching vowels run together', says: 'h is lost between vowels, and vowels that touch then join: au becomes o, eu becomes ö, oe becomes we, eo becomes yo.',
      fn: w => w.replace(re('(?<=#V)h(?=#V)'), '')
        .replace(/aU/g, 'O').replace(/âU/g, 'Ô').replace(/Au$/, 'O')
        .replace(re('a(?=#S)'), '').replace(/Eu$/, 'Ö')
        .replace(/Oe$/, 'wE').replace(/Oa$/, 'wA')
        .replace(re('[ei](?=#S)'), 'y').replace(re('[ou](?=#S)'), 'w').replace(/([yw])\1/g, '$1') },
    { id: 'tch', where: 'shore', year: 940, real: 'It is why English nature has a ch in the middle.', name: 't becomes ch before i and y', says: 't before i or y becomes ch, and swallows the y.',
      fn: w => w.replace(/ty/g, 'č').replace(/t(?=[iIîÎ])/g, 'č') },
  ];
  LL.lawsFor = b => LL.LAWS.filter(l => l.where === 'both' || l.where === b);

  // Every stage of a word from one year to another. b: 'both' | 'hill' | 'shore'
  LL.trace = (w, b, from = 0, to = 1000) => {
    const out = [{ form: w, year: from, law: null }];
    for (const l of LL.lawsFor(b)) {
      if (l.year <= from && from > 0) continue;
      if (l.year > to) break;
      const n = l.fn(w);
      if (n !== w) { out.push({ form: n, year: l.year, law: l.id }); w = n; }
    }
    return out;
  };
  LL.at = (w, b, year, from = 0) => LL.trace(w, b, from, year).at(-1).form;

  // ── Writing ──────────────────────────────────────────────────────────────
  const spell = { č: 'ch', ð: 'dh', θ: 'th', ɣ: 'gh', x: 'kh', š: 'sh' };
  LL.write = w => [...w].map(c => spell[low(c)] || low(c)).join('');

  // ── Syllables, for singing ───────────────────────────────────────────────
  const onsets = /^(?:[^aeiou]?|[ptkbdgfsčθx][lrwy]|str|s[ptkmnlw]|t[ls]|ts|k[ls]|pl|dl|[mnhv][wy])$/;
  LL.syll = w => {
    const cs = [...w], vs = cs.map((c, i) => (V.includes(c) ? i : -1)).filter(i => i >= 0);
    if (!vs.length) return [{ on: w, v: '', co: '', stress: false }];
    const out = [];
    let start = 0;
    vs.forEach((vi, k) => {
      const next = vs[k + 1];
      let end;
      if (next === undefined) end = cs.length;
      else { const mid = cs.slice(vi + 1, next); let take = 0; while (take < mid.length && !onsets.test(mid.slice(take).join(''))) take++; end = vi + 1 + take; }
      out.push({ on: cs.slice(start, vi).join(''), v: cs[vi], co: cs.slice(vi + 1, end).join(''), stress: S.includes(cs[vi]) });
      start = end;
    });
    // a diphthong (vowel + weak i/u straight after a stressed one) stays one syllable
    return out;
  };

  // ── How alike two words sound ────────────────────────────────────────────
  const vow = { a: [0, 1, 0], e: [1, 0, 0], i: [2, 0, 0], o: [1, 2, 1], u: [2, 2, 1], ü: [2, 0, 1], ö: [1, 0, 1] };
  const hat = { â: 'a', ê: 'e', î: 'i', ô: 'o', û: 'u' };
  const con = { // place 0 lips … 5 throat, manner 0 stop … 4 glide, voice
    p: [0, 0, 0], b: [0, 0, 1], m: [0, 2, 1], f: [.5, 1, 0], v: [.5, 1, 1], w: [0, 4, 1], θ: [1, 1, 0], ð: [1, 1, 1],
    t: [1.5, 0, 0], d: [1.5, 0, 1], n: [1.5, 2, 1], s: [1.5, 1, 0], l: [1.5, 3, 1], r: [1.5, 3.4, 1], č: [2.5, .6, 0], š: [2.5, 1, 0], y: [3, 4, 1],
    k: [4, 0, 0], g: [4, 0, 1], ɣ: [4, 1, 1], x: [4, 1, 0], h: [5, 1, 0] };
  const sub = (a, b) => {
    if (a === b) return 0;
    const la = low(a), lb = low(b), st = (a !== la) === (b !== lb) ? 0 : .35;
    const na = hat[la] ? 1 : 0, nb = hat[lb] ? 1 : 0, va = vow[hat[la] || la], vb = vow[hat[lb] || lb];
    if (va && vb) return Math.min(1, st + (na !== nb ? .2 : 0) + .25 * Math.abs(va[0] - vb[0]) + .2 * Math.abs(va[1] - vb[1]) + .1 * Math.abs(va[2] - vb[2]));
    const ca = con[la], cb = con[lb];
    if (ca && cb) return Math.min(1, .16 * Math.abs(ca[0] - cb[0]) + .18 * Math.abs(ca[1] - cb[1]) + .2 * Math.abs(ca[2] - cb[2]) + .08);
    return 1.6;
  };
  LL.dist = (a, b) => {
    a = [...a]; b = [...b];
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i * .8]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j * .8;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + .8, d[i][j - 1] + .8, d[i - 1][j - 1] + sub(a[i - 1], b[j - 1]));
    return d[a.length][b.length] / Math.max(a.length, b.length);
  };

  // ── Putting any word through it ──────────────────────────────────────────
  // Borrow a word from the reader into the old language: only its sounds, and a vowel after every consonant.
  LL.borrow = raw => {
    let s = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 's').replace(/[^a-z]/g, '');
    s = s.replace(/tch|ch/g, 'ki').replace(/sch|sh/g, 's').replace(/ph/g, 'p').replace(/th/g, 't').replace(/ck/g, 'k').replace(/qu/g, 'kuw').replace(/x/g, 'ks')
      .replace(/c(?=[eiy])/g, 's').replace(/[cq]/g, 'k').replace(/z/g, 's').replace(/f/g, 'p').replace(/v/g, 'w').replace(/j/g, 'y')
      .replace(/([bdgkpt])h/g, '$1').replace(/y(?![aeiou])/g, 'i')
      .replace(/ee|ie|ea/g, 'i').replace(/oo|ou/g, 'u').replace(/([a-z])\1+/g, '$1');
    if (!s) return '';
    let out = '';
    for (let i = 0; i < s.length; i++) {
      out += s[i];
      if (!'aeiou'.includes(s[i]) && !(s[i + 1] && 'aeiou'.includes(s[i + 1]))) {
        const prev = [...out].reverse().find(c => 'aeiou'.includes(c)) || 'u';
        out += i === s.length - 1 ? (prev === 'i' || prev === 'e' ? 'i' : 'u') : prev;
      }
    }
    out = out.replace(/iyi/g, 'i');
    const vs = [...out].map((c, i) => ('aeiou'.includes(c) ? i : -1)).filter(i => i >= 0);
    const at = vs.length > 1 ? vs.at(-2) : vs[0];
    return out.slice(0, at) + up(out[at]) + out.slice(at + 1);
  };
}
if (typeof module !== 'undefined') module.exports = LL;
