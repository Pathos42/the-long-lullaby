// A small singing voice, made from scratch: harmonics shaped by the resonances of a mouth, plus breath and consonant noise.
// Pure functions over arrays, so the same code is heard in the page and measured in the tests.
const LV = {};
{
  const L = typeof module !== 'undefined' ? require('./engine.js') : LL;
  const T = typeof module !== 'undefined' ? require('./tune.js') : LT;
  const SR = LV.SR = 24000, HOP = 96; // control step: 4 ms
  const TAU = Math.PI * 2;
  const rng = seed => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // resonances of the vowels, for a woman's voice, in Hz
  const VOW = {
    a: [820, 1350, 2800], e: [510, 2050, 2850], i: [330, 2500, 3200], o: [500, 900, 2750], u: [370, 820, 2650], ü: [340, 1900, 2550], ö: [490, 1600, 2500],
    â: [720, 1250, 2750], ê: [560, 1900, 2800], î: [380, 2300, 3000], ô: [540, 880, 2700], û: [420, 850, 2600], m: [280, 1050, 2300],
  };
  const NASALV = 'âêîôû';
  // consonants: dur s, voice level, resonances (0 = whatever the vowel has), noise level / centre / width, hiss through the mouth
  const CON = {
    m: { d: .085, v: .55, f: [270, 1000, 2250], n: 1 }, n: { d: .075, v: .52, f: [280, 1650, 2600], n: 1 },
    l: { d: .07, v: .62, f: [370, 1250, 2850] }, r: { d: .05, v: .42, f: [420, 1450, 2000] },
    w: { d: .075, v: .6, f: [330, 700, 2400] }, y: { d: .07, v: .6, f: [300, 2350, 3050] },
    b: { stop: 1, d: .065, v: .16, f: [220, 900, 2300], bf: 900, bw: 900, ba: .10 }, d: { stop: 1, d: .06, v: .16, f: [230, 1800, 2850], bf: 3800, bw: 2200, ba: .10 }, g: { stop: 1, d: .065, v: .15, f: [230, -250, 2500], bf: 1900, bw: 900, ba: .10 },
    p: { stop: 1, d: .09, v: 0, f: [260, 900, 2300], bf: 1000, bw: 1200, ba: .16, asp: .025 }, t: { stop: 1, d: .085, v: 0, f: [260, 1800, 2850], bf: 4300, bw: 2600, ba: .19, asp: .028 },
    k: { stop: 1, d: .09, v: 0, f: [260, -250, 2500], bf: 1950, bw: 900, ba: .2, asp: .034 },
    č: { stop: 1, d: .06, v: 0, f: [270, 2000, 2800], bf: 3300, bw: 1800, ba: .2, fr: .07 },
    s: { d: .115, v: 0, f: [300, 1700, 2700], nf: 6600, nw: 3000, na: .17 }, š: { d: .115, v: 0, f: [300, 1900, 2700], nf: 3300, nw: 1700, na: .19 },
    f: { d: .1, v: 0, f: [300, 1000, 2400], nf: 5200, nw: 6000, na: .085 }, θ: { d: .1, v: 0, f: [300, 1450, 2600], nf: 5800, nw: 5000, na: .08 },
    x: { d: .095, v: 0, f: [350, 1300, 2500], nf: 1600, nw: 900, na: .16 }, h: { d: .08, v: .04, f: [0, 0, 0], asp0: .5 },
    v: { d: .07, v: .42, f: [300, 1000, 2400], nf: 4800, nw: 5000, na: .035 }, ð: { d: .065, v: .42, f: [310, 1500, 2600], nf: 5400, nw: 4500, na: .03 }, ɣ: { d: .07, v: .42, f: [330, 1300, 2450], nf: 1500, nw: 900, na: .035 },
  };

  // Turn laid-out notes into control tracks, then into sound.
  // o: { beat, tonic, flatSix, size, breath, seed, from, to } from/to in beats choose a stretch
  LV.singing = function* (notes, o) {
    const rand = rng(o.seed || 1), lead = .35, tail = .5;
    const from = o.from ?? 0, to = o.to ?? 72;
    const ns = notes.filter(n => n.t >= from - 3 + 1e-6 && n.t < to).filter(n => n.t >= from || (o.pickup && n.syl.line === o.pickup.line && n.t < from)).filter(n => !o.pickup || n.syl.line === o.pickup.line);
    const sec = b => lead + (b - from) * o.beat + (o.pad || 0);
    const total = sec(to) + tail, N = Math.ceil(total * SR / HOP) + 2;
    const mk = v => new Float32Array(N).fill(v);
    const F = [mk(500), mk(1500), mk(2700)], AV = mk(0), AH = mk(0), NA = mk(0), NF = mk(4000), NW = mk(3000), NZ = mk(0), P = mk(0);
    const fr = t => Math.max(0, Math.min(N - 1, Math.round(t * SR / HOP)));
    const set = (tr, a, b, v) => { for (let i = fr(a), e = fr(b); i < e; i++) tr[i] = v; };
    const conDur = (s, first) => [...s].reduce((a, c) => { const k = CON[L.low(c)]; return a + (k ? k.d + (k.fr || 0) + (k.asp || 0) : 0); }, 0) * (s.length > 1 ? .82 : 1);
    const marks = [];

    ns.forEach((n, i) => {
      const nx = ns[i + 1], v = L.low(n.syl.v), vf = VOW[v] || VOW.a;
      const t0 = sec(n.t), tEndNote = sec(n.t + n.d);
      const joined = nx && Math.abs(nx.t - (n.t + n.d)) < .02;
      const on = conDur(n.syl.on), co = conDur(n.syl.co), nxOn = joined ? conDur(nx.syl.on) : 0;
      const end = joined ? sec(nx.t) - nxOn : tEndNote - .06;
      const vEnd = Math.max(t0 + .06, end - co);
      const putCons = (s, start, coda, soft = 1) => {
        let t = start; const sq = s.length > 1 ? .82 : 1;
        for (const ch of s) {
          const c = CON[L.low(ch)]; if (!c) continue;
          const f = c.f.map((x, k) => (x === 0 ? vf[k] : x < 0 ? Math.max(1100, vf[k] - x) : x));
          const d = c.d * sq;
          if (c.stop) {
            set(AV, t, t + d, c.v); F.forEach((tr, k) => set(tr, t, t + d, f[k])); set(NA, t, t + d, 0); set(AH, t, t + d, 0); t += d;
            const bl = c.fr ? c.fr * sq : .014, g = coda ? .55 : 1;
            set(NA, t, t + bl, c.ba * g); set(NF, t - .02, t + bl, c.bf); set(NW, t - .02, t + bl, c.bw);
            if (c.fr) { set(AV, t, t + bl, 0); F.forEach((tr, k) => set(tr, t, t + bl, f[k])); t += bl; }
            if (c.asp) { const a = c.asp * sq; set(AV, t, t + a, 0); set(AH, t, t + a, .32 * g); F.forEach((tr, k) => set(tr, t, t + a, (f[k] + vf[k]) / 2)); t += a; }
          } else {
            set(AV, t, t + d, c.v * soft); F.forEach((tr, k) => set(tr, t, t + d, f[k])); set(NZ, t, t + d, c.n || 0);
            set(NA, t, t + d, (c.na || 0) * (coda ? .8 : 1)); if (c.nf) { set(NF, t, t + d, c.nf); set(NW, t, t + d, c.nw); }
            set(AH, t, t + d, c.asp0 || 0); t += d;
          }
        }
      };
      putCons(n.syl.on, t0 - on, false);
      const lv = v === 'm' ? .6 : 1, acc = (n.syl.stress ? 1 : .8) * (1 - .1 * ((n.t % 12) / 12));
      // a note opens, eases, and at the end of a line is let go
      const long = vEnd - t0, rel = joined ? 0 : Math.min(.55, long * .5);
      for (let i = fr(t0), e = fr(vEnd); i < e; i++) { const x = i * HOP / SR - t0; AV[i] = lv * acc * (.72 + .28 * Math.min(1, x / .11)) * (1 - .3 * (1 - Math.exp(-x / .9))) * (rel && x > long - rel ? .12 + .88 * (.5 + .5 * Math.cos(Math.PI * (x - long + rel) / rel)) : 1); }
       set(NA, t0, vEnd, 0); set(AH, t0, vEnd, .035 + .03 * o.breath);
      set(NZ, t0, vEnd, v === 'm' ? 1 : NASALV.includes(v) ? .55 : 0);
      F.forEach((tr, k) => set(tr, t0, vEnd, vf[k]));
      if (co) { putCons(n.syl.co, vEnd, true, joined ? 1 : .3); }
      // the mouth moves early for what comes next, and stays put in silence
      const quietTo = joined ? sec(nx.t) - nxOn : nx ? sec(nx.t) - nxOn : total;
      if (!joined) { set(AV, end, quietTo, 0); set(AH, end, quietTo, 0); set(NA, end, quietTo, 0); F.forEach((tr, k) => { const x = tr[fr(end - .01)]; set(tr, end, quietTo, x); }); }
      // pitch
      const pits = [{ t: n.t, deg: n.deg }, ...n.slur];
      pits.forEach((p, k) => { const a = k ? sec(p.t) : t0 - on * .6 - .03, b = k < pits.length - 1 ? sec(pits[k + 1].t) : nx ? sec(nx.t) : total; set(P, a, b, o.tonic + T.semis(p.deg, o.flatSix)); });
      marks.push({ a: t0 - Math.min(on, .08), b: end, line: n.syl.line, tok: n.syl.tok });
      // a breath before a line that starts after a rest
      if (!joined && nx && sec(nx.t) - end > .35) { const b = sec(nx.t) - nxOn - .06, a = Math.max(end + .08, b - .34); set(AH, a, b, .075); F.forEach((tr, k) => set(tr, a, b, [600, 1500, 2600][k])); }
    });
    if (ns.length) { const f0 = P[fr(sec(ns[0].t))]; for (let i = 0; i < N; i++) if (!P[i]) P[i] = f0; else break; for (let i = 1; i < N; i++) if (!P[i]) P[i] = P[i - 1]; }

    // smooth the tracks (a moving average, run twice, is close to a soft S-curve)
    const smooth = (tr, ms) => { const w = Math.max(1, Math.round(ms / 8)); for (let pass = 0; pass < 2; pass++) { const s = new Float64Array(N + 1); for (let i = 0; i < N; i++) s[i + 1] = s[i] + tr[i]; for (let i = 0; i < N; i++) { const a = Math.max(0, i - w), b = Math.min(N, i + w + 1); tr[i] = (s[b] - s[a]) / (b - a); } } };
    F.forEach(tr => smooth(tr, 26)); smooth(AV, 22); smooth(AH, 14); smooth(NA, 6); smooth(NZ, 16); smooth(P, 34);

    // pitch with vibrato that arrives late, and a little wandering
    const f0 = new Float32Array(N); let held = 0, wob = 0, ph = rand() * 6, last = P[0];
    for (let i = 0; i < N; i++) {
      held = Math.abs(P[i] - last) > .03 || AV[i] < .3 ? 0 : held + HOP / SR; last = P[i];
      wob = wob * .985 + (rand() - .5) * .028; ph += TAU * 5.1 * HOP / SR;
      const vib = .26 * Math.min(1, Math.max(0, (held - .28) / .5)) * Math.sin(ph);
      f0[i] = 440 * 2 ** ((P[i] + vib + wob - 69) / 12);
    }

    // voice: for each control step the size and phase of every harmonic
    const K = 40, re = new Float32Array(K + 1), im = new Float32Array(K + 1), re1 = new Float32Array(K + 1), im1 = new Float32Array(K + 1);
    const out = new Float32Array(N * HOP), S = o.size || 1;
    const res = (f, fc, bw, o2) => { // one resonance, unity at 0 Hz
      const x = f / fc, d1 = 1 - x * x, d2 = x * bw / fc, m = d1 * d1 + d2 * d2; const r = o2[0], j = o2[1]; const a = d1 / m, b = -d2 / m; o2[0] = r * a - j * b; o2[1] = r * b + j * a;
    };
    const tmp = [0, 0];
    const frame = (i, R, I) => {
      const f = f0[i], f1 = Math.max(F[0][i] / S, f * 1.02), f2 = F[1][i] / S, f3 = F[2][i] / S, nz = NZ[i];
      let pow = 0;
      for (let k = 1; k <= K; k++) {
        const h = k * f; if (h > 8200) { R[k] = I[k] = 0; continue; }
        tmp[0] = 1; tmp[1] = 0;
        res(h, f1, 90 + 60 * nz, tmp); res(h, f2, 120 + 90 * nz, tmp); res(h, f3, 190, tmp); res(h, 3900 / S, 300, tmp); res(h, 4900 / S, 420, tmp);
        if (nz > .01) { const z = 1 - nz * .72 * Math.exp(-(((h - 900) / 380) ** 2)), lo = 1 + nz * .8 * Math.exp(-(((h - 260) / 130) ** 2)), hi = 1 / (1 + nz * h / 2200); tmp[0] *= z * lo * hi; tmp[1] *= z * lo * hi; }
        // the source: soft singing, so the upper harmonics fall away quickly
        const src = 1 / (1 + (h / 420) ** 1.55) * (1 + (h / 5200) ** 2) ** .8;
        R[k] = tmp[0] * src; I[k] = tmp[1] * src; pow += (R[k] ** 2 + I[k] ** 2) * (h < 500 ? .55 + .45 * h / 500 : 1);
      }
      const g = AV[i] * .16 / Math.sqrt(pow + 1e-9) ** .82;
      for (let k = 1; k <= K; k++) { R[k] *= g; I[k] *= g; }
    };
    frame(0, re, im);
    let phi = 0;
    // noise: three gentle band filters for breath, one for consonants
    const bp = () => ({ l: 0, b: 0 }), B = [bp(), bp(), bp()], C = [bp(), bp()];
    const run = (s, x, fc, bw) => { const g = Math.tan(Math.PI * Math.min(fc, SR * .45) / SR), k = bw / fc, a1 = 1 / (1 + g * (g + k)), v3 = x - s.l, v1 = a1 * (s.b + g * v3), v2 = s.l + g * v1; s.b = 2 * v1 - s.b; s.l = 2 * v2 - s.l; return v1 * k; };
    for (let i = 0; i < N - 1; i++) {
      if (i % 300 === 299) yield; // let the page breathe
      frame(i + 1, re1, im1);
      const base = i * HOP, voiced = AV[i] > 1e-4 || AV[i + 1] > 1e-4, noisy = AH[i] > 1e-4 || AH[i + 1] > 1e-4, fric = NA[i] > 1e-4 || NA[i + 1] > 1e-4;
      for (let j = 0; j < HOP; j++) {
        const u = j / HOP, f = f0[i] + (f0[i + 1] - f0[i]) * u; phi += TAU * f / SR; if (phi > TAU) phi -= TAU;
        let y = 0;
        if (voiced) {
          const c = Math.cos(phi), s = Math.sin(phi); let zr = 1, zi = 0;
          for (let k = 1; k <= K; k++) { const t = zr * c - zi * s; zi = zr * s + zi * c; zr = t; const a = re[k] + (re1[k] - re[k]) * u, b = im[k] + (im1[k] - im[k]) * u; if (!a && !b && k > 12) break; y += a * zi + b * zr; }
        }
        if (noisy) { const a = (AH[i] + (AH[i + 1] - AH[i]) * u) * (voiced ? .65 + .35 * Math.sin(phi) : 1), x = (rand() * 2 - 1) * a; y += .42 * run(B[0], x, F[0][i] / S, 260) + .5 * run(B[1], x, F[1][i] / S, 420) + .36 * run(B[2], x, F[2][i] / S, 700); }
        if (fric) { const a = NA[i] + (NA[i + 1] - NA[i]) * u, x = (rand() * 2 - 1) * a; y += .55 * run(C[1], run(C[0], x, NF[i], NW[i]), NF[i], NW[i] * 1.4); }
        out[base + j] = y;
      }
      re.set(re1); im.set(im1);
    }
    return { audio: out, marks, lead: lead + (o.pad || 0), total: N * HOP / SR };
  };

  LV.sing = (notes, o) => LV.run(LV.singing(notes, o));

  // one plucked string note, soft and short of brightness
  LV.pluck = (out, t, midi, amp, dur = 2.6) => {
    const f = 440 * 2 ** ((midi - 69) / 12), a = Math.round(t * SR), n = Math.min(out.length - a, Math.round(dur * SR));
    for (let k = 1; k <= 7; k++) {
      const fk = f * k * Math.sqrt(1 + .00035 * k * k); if (fk > 5000) break;
      const A = amp * [0, 1, .5, .3, .13, .08, .04, .02][k], dec = Math.exp(-(1.5 + k * .95) / SR), w = TAU * fk / SR; let e = A; const c = 2 * Math.cos(w); let s1 = Math.sin(-w), s2 = Math.sin(-2 * w);
      for (let i = 0; i < n; i++) { const s = c * s1 - s2; s2 = s1; s1 = s; const at = i < 96 ? i / 96 : 1, rel = n - i < 2400 ? (n - i) / 2400 : 1; out[a + i] += s * e * at * rel; e *= dec; }
    }
  };

  // sea or wind: slow swells of filtered noise. kind: {sea:0..1, wind:0..1}
  LV.air = (n, kind, seed) => {
    const out = new Float32Array(n), r = rng(seed); let p = 0, q = 0, z = 0; const per = 7.5 * SR;
    if (!(kind.sea > 0 || kind.wind > 0)) return out;
    for (let i = 0; i < n; i++) {
      const x = r() * 2 - 1, ph = (i / per) % 1, sw = ph < .35 ? (ph / .35) ** 2 : ((1 - ph) / .65) ** 1.6;
      p += .11 * (x - p); q += .012 * (x - q); z += .035 * ((p - q) - z);
      out[i] = kind.sea * .055 * (p - q) * (.18 + .82 * sw) + kind.wind * .09 * z * (.6 + .4 * Math.sin(i / SR * .7) * Math.sin(i / SR * .31 + 1));
    }
    return out;
  };

  // a small stone room, in stereo. parts: [{audio, pan -1..1, gain, wet}]
  LV.mix = (parts, len) => {
    const l = new Float32Array(len), r = new Float32Array(len), send = new Float32Array(len);
    for (const p of parts) { const a = (p.pan || 0) * .7 * Math.PI / 4 + Math.PI / 4, gl = Math.cos(a) * 1.414 * p.gain, gr = Math.sin(a) * 1.414 * p.gain, off = p.at || 0; for (let i = 0; i < p.audio.length && i + off < len; i++) { const x = p.audio[i]; l[i + off] += x * gl; r[i + off] += x * gr; send[i + off] += x * p.gain * (p.wet ?? 1); } }
    const D = [1031, 1327, 1523, 1801].map(d => ({ b: new Float32Array(d), i: 0, lp: 0 })), pre = new Float32Array(480); let pi = 0; const g = .79;
    for (let i = 0; i < len; i++) {
      const x = pre[pi]; pre[pi] = send[i]; pi = (pi + 1) % 480;
      const o = D.map(d => d.b[d.i]), sum = (o[0] + o[1] + o[2] + o[3]) * .5;
      for (let k = 0; k < 4; k++) { const d = D[k]; d.lp += .42 * ((o[k] - sum) * g + x * .5 - d.lp); d.b[d.i] = d.lp; d.i = (d.i + 1) % d.b.length; }
      l[i] += .34 * (o[0] - o[2] * .8 + o[3] * .3); r[i] += .34 * (o[1] - o[3] * .8 + o[2] * .3);
    }
    return [l, r];
  };

  // The whole song as one singer (or two) had it.
  // voices: [{lines, style, part, pan, gain}], common: {beat, tonic, flatSix, major, sea, wind}
  LV.song = function* (voices, c, range = [0, 72]) {
    const lead = .35, pad = c.pad || 0, len = Math.ceil(((range[1] - range[0]) * c.beat + lead + pad + 2.2) * SR), parts = [], marks = [];
    for (const [vi, v] of voices.entries()) {
      const { notes } = T.lay(v.lines, v.style, v.part);
      const r = yield* LV.singing(notes, { ...v.style, beat: c.beat, tonic: v.tonic ?? c.tonic, flatSix: c.flatSix, from: range[0], to: range[1], pad, pickup: c.pickup });
      parts.push({ audio: r.audio, pan: v.pan || 0, gain: v.gain ?? 1 }); r.marks.forEach(m => marks.push({ ...m, v: vi })); yield;
    }
    const str = new Float32Array(len), roots = T.roots(c.major), home = c.tonic % 12 + 36 + (c.tonic % 12 < 3 ? 12 : 0);
    if (c.string !== 0) for (let b = Math.ceil(range[0] / 3); b * 3 < range[1]; b++) {
      const t = lead + pad + (b * 3 - range[0]) * c.beat, m = home + T.semis(roots[b], c.flatSix);
      LV.pluck(str, t, m, .1); LV.pluck(str, t + 2 * c.beat, m + 7 + (T.semis(roots[b] + 4, c.flatSix) - T.semis(roots[b], c.flatSix) - 7), .05, 1.8);
    }
    parts.push({ audio: str, pan: -.15, gain: c.string ?? 1, wet: .7 }); yield;
    parts.push({ audio: LV.air(len, { sea: c.sea || 0, wind: c.wind || 0 }, 7), gain: 1, wet: 0 });
    const [l, r] = LV.mix(parts, len); yield;
    for (let i = 0; i < 1200 && i < len; i++) { const g = i / 1200; l[i] *= g; r[i] *= g; }
    for (let i = 0; i < 14000 && i < len; i++) { const g = i / 14000; l[len - 1 - i] *= g; r[len - 1 - i] *= g; }
    return { l, r, marks: marks.sort((a, b) => a.a - b.a), lead: lead + pad, dur: len / SR };
  };
  LV.run = g => { let x; do x = g.next(); while (!x.done); return x.value; };
}
if (typeof module !== 'undefined') module.exports = LV;
