// What you can see from the door. One picture, a thousand years, one long night from dusk to dawn.
const LP = {};
{
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((x, i) => Math.round(x + (B[i] - x) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); };
  const key = (ks, y) => { let i = 0; while (i < ks.length - 2 && y > ks[i + 1][0]) i++; const [a, ca] = ks[i], [b, cb] = ks[i + 1]; return mix(ca, cb, (y - a) / (b - a)); };
  LP.mix = mix;
  const TOP = [[0, '#cf6f64'], [110, '#8a4d68'], [260, '#34405f'], [430, '#152c44'], [650, '#0f2536'], [840, '#16364a'], [940, '#3d6577'], [1000, '#86adb6']];
  const LOW = [[0, '#f9c592'], [110, '#e58d74'], [260, '#7d6b86'], [430, '#2f5566'], [650, '#1f4753'], [840, '#3c6d78'], [940, '#b99c98'], [1000, '#f8d0b6']];
  const SEA = [[0, '#a7605f'], [110, '#744a63'], [260, '#2f4460'], [430, '#173a4c'], [650, '#123340'], [840, '#1f4f5e'], [940, '#557d88'], [1000, '#9dbfc0']];
  const LAND = [[0, '#6e3a3f'], [110, '#4c2d40'], [260, '#252b40'], [430, '#12232f'], [650, '#0d1d26'], [840, '#13303a'], [940, '#2b4a52'], [1000, '#54706e']];
  const WALL = [[0, '#57282f'], [130, '#46232f'], [300, '#2b2433'], [460, '#1c2a33'], [700, '#182c33'], [880, '#1d3339'], [1000, '#33393f']];
  LP.wall = y => key(WALL, y);
  LP.sky = y => [key(TOP, y), key(LOW, y)];
  const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const f = n => +n.toFixed(1);
  const SHAWL = ['#e9b44c', '#d8574a', '#f1e3d3', '#7fb7a6', '#c98bb0', '#e0803f', '#9db4d6', '#b9c46a'];

  // o: {year, side:'both'|'hill'|'shore', n: singer number, male, asleep: 0..1, w, h, id, figure}
  LP.draw = o => {
    const { year: y, side, w, h, id = 'v' } = o, S = Math.min(w, h * .8) / 100;
    const top = key(TOP, y), low = key(LOW, y), sea = key(SEA, y), land = key(LAND, y);
    const night = Math.max(0, Math.min(1, (y - 90) / 200)) * Math.max(0, Math.min(1, (985 - y) / 110));
    // the opening in the wall
    const jw = Math.max(5, w * .055), lint = Math.max(8, h * .06), step = Math.max(10, h * .075);
    const x0 = jw, x1 = w - jw, y0 = lint, y1 = h - step, W = x1 - x0, H = y1 - y0;
    const X = u => f(x0 + W * u), Y = v => f(y0 + H * v);
    let g = `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="url(#${id}s)"/>`;
    // stars turn slowly round a point up and to the left
    if (night > .02) {
      let st = ''; const turn = y / 1000 * 1.9;
      for (let i = 0; i < 110; i++) { const a = rnd(i) * 6.283 + turn, r = .08 + 1.25 * Math.sqrt(rnd(i + 90)), sx = .3 + r * Math.cos(a) * 1.1, sy = .1 + r * Math.sin(a) * .75; if (sx < 0 || sx > 1 || sy < 0 || sy > .5) continue; st += `<circle cx="${X(sx)}" cy="${Y(sy)}" r="${f(S * (.22 + .42 * rnd(i + 40) ** 2))}" opacity="${f(.35 + .6 * rnd(i + 7))}"/>`; }
      g += `<g fill="#fff4e2" opacity="${f(night)}">${st}</g>`;
    }
    // the moon crosses once
    const m = (y - 210) / 640;
    if (m > -.12 && m < 1.12) {
      const mx = 1.05 - 1.05 * m, my = .42 - .32 * Math.sin(Math.PI * Math.max(0, Math.min(1, m))), r = S * 6.4;
      g += `<circle cx="${X(mx)}" cy="${Y(my)}" r="${f(r)}" fill="#fbeed7"/><circle cx="${f(+X(mx) + r * .42)}" cy="${f(+Y(my) - r * .12)}" r="${f(r * .86)}" fill="${mix(top, low, my * 1.6)}"/>`;
    }
    const hz = .52; // horizon
    const lamp = (u, v, s, on = 1, refl = 0) => {
      const c = '#ffe2a0'; let q = '';
      if (refl) for (let k = 0; k < 4; k++) q += `<rect x="${f(+X(u) - s * (1 - k * .16))}" y="${f(+Y(v) + s * (2.6 + k * 2.1))}" width="${f(2 * s * (1 - k * .16))}" height="${f(s * .7)}" rx="${f(s * .35)}" fill="${c}" opacity="${f((.62 - k * .13) * on)}"/>`;
      return `<circle cx="${X(u)}" cy="${Y(v)}" r="${f(s * 3)}" fill="${c}" opacity="${f(.17 * on)}"/><circle cx="${X(u)}" cy="${Y(v)}" r="${f(s)}" fill="${c}" opacity="${on}"/>` + q;
    };
    const boat = (u, v, s, lit = 1, refl = 1) => {
      const x = +X(u), yy = +Y(v), d = land;
      return `<path d="M${f(x - 5.2 * s)} ${f(yy)}h${f(10.4 * s)}l${f(-2 * s)} ${f(2.3 * s)}h${f(-6.6 * s)}z" fill="${d}"/><path d="M${f(x)} ${f(yy)}v${f(-9 * s)}" stroke="${d}" stroke-width="${f(.7 * s)}"/>` + (lit ? lamp((x - x0) / W, (yy - 9.6 * s - y0) / H, 1.25 * s, 1, 0) + (refl ? Array.from({ length: 4 }, (_, k) => `<rect x="${f(x - s * (1.5 - k * .25))}" y="${f(yy + s * (3.6 + k * 2))}" width="${f(2 * s * (1.5 - k * .25))}" height="${f(s * .75)}" rx="${f(s * .4)}" fill="#ffe2a0" opacity="${f(.6 - k * .13)}"/>`).join('') : '') : '');
    };

    if (side === 'hill') {
      const pale = mix(low, '#ffffff', .1), far = mix(land, low, .55), mid = mix(land, low, .28);
      g += `<path d="M${X(0)} ${Y(.5)}L${X(.16)} ${Y(.42)}Q${X(.24)} ${Y(.38)} ${X(.34)} ${Y(.45)}T${X(.62)} ${Y(.4)}Q${X(.76)} ${Y(.33)} ${X(1)} ${Y(.45)}V${Y(.75)}H${X(0)}z" fill="${far}"/>`;
      // the valley full of fog, which people here call the sea
      const fog = mix(mix(sea, '#f3e9e2', .52), low, .18), lift = .02 * Math.sin(y / 37);
      const wave = (v, c, op, k) => `<path d="M${X(0)} ${Y(v)}${[0, 1, 2, 3].map(i => `q${f(W * .125)} ${f(-H * .022 * ((i + k) % 2 ? 1 : -.7))} ${f(W * .25)} 0`).join('')}V${Y(.86)}H${X(0)}z" fill="${c}" opacity="${op}"/>`;
      g += `<path d="M${X(0)} ${Y(.58)}Q${X(.12)} ${Y(.46)} ${X(.3)} ${Y(.56)}L${X(.42)} ${Y(.66)}H${X(0)}z" fill="${mid}"/>`;
      g += wave(.535 + lift, fog, .5, 0) + `<path d="M${X(.6)} ${Y(.7)}Q${X(.78)} ${Y(.47)} ${X(1)} ${Y(.53)}V${Y(.75)}z" fill="${mid}"/>` + wave(.585 + lift, fog, .75, 1) + wave(.635 + lift, mix(fog, '#ffffff', .14), .95, 0);
      // the near slope, a stone wall, and whoever is coming in
      g += `<path d="M${X(0)} ${Y(.8)}Q${X(.45)} ${Y(.68)} ${X(1)} ${Y(.74)}V${Y(1)}H${X(0)}z" fill="${land}"/>`;
      const slope = u => .8 - .245 * u * (1 - u) * 1.35 - .06 * u + .012;
      const ewes = y >= 470 ? 4 : y >= 430 ? 2 : 0, wool = mix(mix('#f4eadf', land, .22), sea, .15), dark = mix(land, '#000000', .25);
      const ewe = (u, s, lame) => { const x = +X(u), yy = +Y(slope(u)) + s * (lame ? 1.4 : 0); return `<g transform="translate(${f(x)} ${f(yy)}) scale(${f(s * 10) / 10})${lame ? ' rotate(5)' : ''}"><path d="M-3.4 0v4.2M-1.6 .5v4M2 .5v4M3.6 0${lame ? 'l-1 2.6' : 'v4.2'}" stroke="${dark}" stroke-width="1"/><path d="M-5.4 -1.4c-.6-2.4 1.2-3.8 2.7-3.5 .8-1.3 3-1.4 3.8-.2 1.7-.7 3.9.4 3.8 2.5 .9 1.6-.4 3.4-2.2 3.2-1.2 1-3 .8-3.7.1-1.3.8-4 .4-4.4-2.1z" fill="${wool}"/><path d="M-5 -3.9q-1.4-1.4-2.9-.4-1.8 1.4-1.4 2.6 1.6 1 3.2.2z" fill="${dark}"/></g>`; };
      const u0 = .56;
      for (let i = 0; i < ewes; i++) g += ewe(u0 + i * .115, S * .92, false);
      if (y >= 640) g += ewe(.985, S * .86, true);
      if (y >= 455) { // a dry stone wall
        const c1 = mix(land, low, .24), c2 = mix(land, low, .1); let q = '';
        for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const a = .4 + (i + (r % 2) * .5 + rnd(i + r * 9) * .16) * .075, v = .905 - (a - .4) * .035 + r * .031; q += `<rect x="${X(a)}" y="${Y(v)}" width="${f(W * .068)}" height="${f(H * .026)}" rx="${f(S * .9)}" fill="${rnd(i * 3 + r) > .5 ? c1 : c2}"/>`; }
        g += q;
      }
    } else {
      const u = side === 'shore' ? Math.max(0, Math.min(1, (y - 400) / 330)) : 0; // how far the sea has gone out for good
      const shoreLine = .74 - u * .185;
      g += `<path d="M${X(.0)} ${Y(hz)}V${Y(.455)}Q${X(.1)} ${Y(.43)} ${X(.2)} ${Y(.47)}T${X(.42)} ${Y(hz)}z" fill="${mix(land, low, .45)}"/>`;
      g += `<rect x="${x0}" y="${Y(hz)}" width="${f(W)}" height="${f(H * .5)}" fill="${sea}"/>`;
      for (let i = 0; i < 9; i++) { const v = hz + .015 + .021 * i * (1 + i * .03); if (v > shoreLine) break; const a = rnd(i + 3 + Math.floor(y / 60)) * .6; g += `<rect x="${X(a)}" y="${Y(v)}" width="${f(W * (.12 + .22 * rnd(i + 21)))}" height="${f(S * .55)}" fill="${low}" opacity="${f(.5 - i * .03)}"/>`; }
      const boats = side !== 'shore' || y < 610;
      if (boats) { // four come in; one is late
        g += boat(.93, hz + .018, S * .38, 1, 0);
        [[.38, .6, .62], [.55, .635, .78], [.73, .605, .7], [.88, .66, .92]].forEach(([a, b, s]) => { g += boat(a, Math.min(b, shoreLine - .035) - u * .05, S * s * (1 - u * .45)); });
      }
      const sand = mix(land, low, .3 - .1 * u);
      g += `<path d="M${X(0)} ${Y(shoreLine)}Q${X(.35)} ${Y(shoreLine - .025)} ${X(.6)} ${Y(shoreLine + .012)}T${X(1)} ${Y(shoreLine)}V${Y(1)}H${X(0)}z" fill="${sand}"/>`;
      if (u < .35) { // salt pans, and salt raked into heaps
        const sk = mix(low, top, .25), o1 = 1 - u / .35;
        const pan = (a, b, c, d, v, z) => `<path d="M${X(a)} ${Y(v)}L${X(b)} ${Y(v)}L${X(d)} ${Y(z)}L${X(c)} ${Y(z)}z" fill="${sk}" opacity="${f(.85 * o1)}"/>`;
        g += pan(.42, .62, .36, .62, .79, .855) + pan(.66, .88, .67, .95, .79, .855) + pan(.33, .61, .25, .61, .885, .985) + pan(.67, .97, .68, 1.08, .885, .985);
        const heap = (a, v, s) => `<path d="M${f(+X(a) - 6 * s)} ${Y(v)}Q${f(+X(a) - 2 * s)} ${f(+Y(v) - 7.4 * s)} ${X(a)} ${f(+Y(v) - 7.6 * s)}Q${f(+X(a) + 2.4 * s)} ${f(+Y(v) - 7 * s)} ${f(+X(a) + 6 * s)} ${Y(v)}z" fill="${mix('#fff6ee', land, night * .3)}"/><path d="M${X(a)} ${f(+Y(v) - 7.6 * s)}Q${f(+X(a) + 2.4 * s)} ${f(+Y(v) - 7 * s)} ${f(+X(a) + 6 * s)} ${Y(v)}H${f(+X(a) + 1 * s)}z" fill="${land}" opacity=".28"/>`;
        g += `<g opacity="${f(o1)}">` + heap(.64, .8, S * .62) + heap(.93, .87, S * .95) + heap(.645, .9, S * .8) + '</g>';
      }
      if (side === 'shore' && y >= 610) { // the street that grew where the water was
        const o2 = Math.min(1, .55 + (y - 610) / 90), hs = mix(land, low, .1), roof = mix(land, '#000000', .18);
        const lit = side === 'shore' ? (y < 640 ? 5 : Math.max(1, 5 - Math.floor((y - 640) / 80))) : 5;
        const H1 = [[.36, .115, .52, .66], [.49, .1, .545, .665], [.615, .09, .56, .665], [.72, .125, .53, .68], [.865, .15, .47, .7]];
        const order = [4, 1, 3, 2, 0]; // the order in which the windows go dark, last one stays
        g += `<g opacity="${f(o2)}">`;
        H1.forEach(([a, ww, t, b], i) => { g += `<path d="M${X(a)} ${Y(b + .05)}V${Y(t + .05)}L${X(a + ww / 2)} ${Y(t)}L${X(a + ww)} ${Y(t + .05)}V${Y(b + .05)}z" fill="${hs}"/><path d="M${X(a - .012)} ${Y(t + .056)}L${X(a + ww / 2)} ${Y(t - .008)}L${X(a + ww + .012)} ${Y(t + .056)}l${f(-W * .012)} ${f(H * .012)}L${X(a + ww / 2)} ${Y(t + .016)}L${X(a)} ${Y(t + .066)}z" fill="${roof}"/>`; });
        H1.forEach(([a, ww, t, b], i) => { const on = order.indexOf(i) >= 5 - lit, wx = +X(a + ww / 2), wy = +Y((t + b) / 2 + .035), q = S * 1.7; g += on ? `<circle cx="${f(wx)}" cy="${f(wy)}" r="${f(q * 2.6)}" fill="#ffe2a0" opacity=".16"/><rect x="${f(wx - q)}" y="${f(wy - q * 1.2)}" width="${f(q * 2)}" height="${f(q * 2.4)}" fill="#ffe2a0"/><path d="M${f(wx)} ${f(wy - q * 1.2)}v${f(q * 2.4)}M${f(wx - q)} ${f(wy)}h${f(q * 2)}" stroke="${hs}" stroke-width="${f(q * .28)}"/>` : `<rect x="${f(wx - q)}" y="${f(wy - q * 1.2)}" width="${f(q * 2)}" height="${f(q * 2.4)}" fill="${roof}"/>`; });
        g += `</g><path d="M${X(.36)} ${Y(1)}Q${X(.5)} ${Y(.8)} ${X(.47)} ${Y(.72)}L${X(.93)} ${Y(.745)}Q${X(.84)} ${Y(.85)} ${X(1)} ${Y(.95)}V${Y(1)}z" fill="${mix(sand, low, .16)}" opacity="${f(o2)}"/>`;
        for (let i = 0; i < 16; i++) { const a = .3 + .7 * rnd(i + 60), v = .78 + .2 * rnd(i + 80); if (a > .42 && a < .88) continue; g += `<path d="M${X(a)} ${Y(v)}q${f(-S)} ${f(-3 * S)} ${f(-1.6 * S)} ${f(-4 * S)}M${X(a)} ${Y(v)}q${f(.4 * S)} ${f(-3 * S)} ${f(1.4 * S)} ${f(-4.4 * S)}" stroke="${land}" stroke-width="${f(.7 * S)}" fill="none" opacity="${f(o2)}"/>`; }
      }
    }

    // someone on the step with a child over one shoulder
    let fig = '';
    if (o.figure !== false) {
      const s = S * (o.big || 1), bx = +X(.2), by = y1 + step * .28, sh = SHAWL[(o.n * 5 + ({ hill: 3, shore: 6 }[o.from || side] || 0)) % SHAWL.length], cl = mix(sh, land, .12 + .3 * night), dk = mix(cl, land, .4), hair = mix(['#2a1a18', '#4a2c22', '#6d6058', '#1d1a22'][(o.n * 7) % 4], land, .25), skin = mix(['#c98f6c', '#a86e4e', '#d8a27e'][o.n % 3], land, .1 + .25 * night);
      const a = o.asleep || 0, up = mix(cl, '#ffffff', .22);
      fig += `<g transform="translate(${f(bx)} ${f(by)}) scale(${f(s * 100) / 100})">`
        + `<path d="M-17 0C-18-14-15-25-9-31 -5-34 5-34 9-31 15-25 19-13 18 0z" fill="${cl}"/><path d="M4-33C12-31 19-14 18 0H7C10-10 9-24 4-33z" fill="${dk}"/>`
        + (o.male ? `<circle cx="0" cy="-40" r="6.6" fill="${hair}"/><path d="M-6.2-41.4Q0-51 6.2-41.4Q0-39.6-6.2-41.4z" fill="${dk}"/><path d="M-8.4-41.2Q0-38.4 8.4-41.2Q0-43-8.4-41.2z" fill="${dk}"/>`
          : o.n % 3 === 0 ? `<path d="M-7.6-33.5C-9.6-42-6-48.6 0-48.6S9.6-42 7.6-33.5Q0-30.6-7.6-33.5z" fill="${cl}"/><path d="M2-48.3C8-47.4 9.4-41 7.6-33.5Q5.6-32.6 3-32.2 6.4-40 2-48.3z" fill="${dk}"/>`
          : `<path d="M-3-35h6v4h-6z" fill="${skin}"/><circle cx="0" cy="-41" r="6.7" fill="${hair}"/><circle cx="${o.n % 2 ? 0 : 1}" cy="${o.n % 2 ? -48.6 : -36.5}" r="${o.n % 2 ? 3.3 : 3.6}" fill="${mix(hair, '#ffffff', .06)}"/>`)
        // the child: a round head on the shoulder, looking back at us until it sleeps
        + `<g transform="translate(9.6 ${f(-35.2 + a * 1.4)}) rotate(${f(10 + a * 16)})"><path d="M-6.4 3.4Q0-1 6.6 3.8 8 9 5 12H-4.6Q-8 8-6.4 3.4z" fill="${up}"/><circle cx="0" cy="-1" r="5.3" fill="${skin}"/><path d="M-5.3-1.6A5.3 5.3 0 0 1 5.3-1.6Q2.6-4.8-.4-4.2-3.4-4.4-5.3-1.6z" fill="${hair}"/>`
        + (a < .5 ? `<circle cx="-1.9" cy="0" r=".75" fill="#20151a"/><circle cx="2" cy="0" r=".75" fill="#20151a"/>` : `<path d="M-3-.1q1.1 1 2.2 0M.9-.1q1.1 1 2.2 0" stroke="#20151a" stroke-width=".6" fill="none" stroke-linecap="round"/>`)
        + `</g></g>`;
      if (o.two) { // the other sister, for as long as there are two of them
        const c2 = mix('#7fb7a6', land, .12 + .3 * night), d2 = mix(c2, land, .4);
        fig += `<g transform="translate(${f(+X(.66))} ${f(by)}) scale(${f(-s * 100) / 100} ${f(s * 100) / 100})"><path d="M-17 0C-18-14-15-25-9-31 -5-34 5-34 9-31 15-25 19-13 18 0z" fill="${c2}"/><path d="M-9-31C-15-25-18-14-17 0H-7C-10-10-10-22-9-31z" fill="${d2}"/><path d="M-3-35h6v4h-6z" fill="${skin}"/><circle cx="0" cy="-41" r="6.7" fill="${hair}"/><path d="M-3-40Q-1-28 -3.4-18Q0-14 3-18Q2-30 5-38z" fill="${hair}"/></g>`;
      }
    }
    // stones round the door, lit from outside
    const wall = key(WALL, y), edge = mix(wall, low, .34), dim = mix(wall, low, .14), stone = mix(wall, low, .22);
    let fr = `<path d="M0 ${f(y0)}L${f(x0)} ${f(y0)}V${f(y1)}L0 ${f(h - step * .35)}z" fill="${dim}"/><path d="M${w} ${f(y0)}L${f(x1)} ${f(y0)}V${f(y1)}L${w} ${f(h - step * .35)}z" fill="${edge}"/>`
      + `<path d="M${f(-w * .0)} ${f(lint * .12)}Q${f(w * .3)} 0 ${f(w * .62)} ${f(lint * .1)}T${w} ${f(lint * .05)}V${f(y0)}H0z" fill="${stone}"/><path d="M0 ${f(y0 - 1.2)}H${w}V${f(y0 + .6)}H0z" fill="${mix(wall, '#000000', .25)}"/>`
      + `<path d="M${f(x0)} ${f(y1)}H${f(x1)}L${w} ${f(h - step * .35)}V${f(h)}H0V${f(h - step * .35)}z" fill="${mix(wall, low, .42)}"/><path d="M0 ${f(h - step * .35)}H${w}V${f(h)}H0z" fill="${stone}"/>`;
    // the white line on the step: salt here, frost there
    let line = ''; const nL = 34; for (let i = 0; i < nL; i++) { const a = (i + rnd(i) * .8) / nL; line += `<circle cx="${f(x0 - jw * .3 + a * (W + jw * .6))}" cy="${f(y1 + step * (.24 + .1 * rnd(i + 5)))}" r="${f(S * (.5 + .75 * rnd(i + 9)))}"/>`; }
    fr += `<g fill="#fffaf3" opacity="${f(side === 'hill' && y < 440 ? .25 : .9)}">${line}</g>`;
    return `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2=".62"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient><clipPath id="${id}c"><rect x="${f(x0)}" y="${f(y0)}" width="${f(W)}" height="${f(H)}"/></clipPath></defs><g clip-path="url(#${id}c)">${g}</g>${fr}${fig}`;
  };
}
if (typeof module !== 'undefined') module.exports = LP;
