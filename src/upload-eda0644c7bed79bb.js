// The page itself.
{
  const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const cap = s => s[0].toUpperCase() + s.slice(1), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let side = 'hill', n = 1, asleep = 0;
  const states = () => LS.states(side), cur = () => states()[n - 1];

  // ── Pictures ─────────────────────────────────────────────────────────────
  const door = (el, w, h, o) => { el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.alt)}">${LP.draw({ w, h, ...o })}</svg>`; };
  const view = st => { const s = st.singer; return s.branch === 'hill' ? (s.year < 640 ? 'a valley full of fog' : 'ewes coming in over a foggy valley, one of them lame') : s.branch === 'shore' && s.year >= 610 ? 'a street of houses, its windows going dark' : 'four boats with lamps coming in, and one far out'; };
  const picture = () => { const st = cur(), s = st.singer; door($('d1'), 300, 480, { year: s.year, side: s.branch, n: s.n, male: s.male, two: s.n === 16, asleep, id: 'a', alt: `${s.n === 16 ? 'Two sisters sit in a doorway with a child.' : 'Someone sits in a doorway with a child on one shoulder.'} Outside: ${view(st)}.` }); };
  const opening = a => door($('d0'), 440, 387, { year: 0, side: 'both', n: 1, asleep: a, id: 'o', big: 1.25, alt: 'A woman sits in a doorway at dusk with a child on her shoulder. Outside are salt heaps and four boats with lamps, and one far out.' });
  const pair = a => {
    door($('d2'), 300, 405, { year: 985, side: 'shore', from: 'hill', n: 40, asleep: a, id: 'l', alt: 'The woman from the hills sits at one door with her child.' });
    door($('d3'), 300, 405, { year: 985, side: 'shore', n: 40, asleep: a, id: 'r', alt: 'On the other side of the wall, a woman of the shore sits at hers.' });
  };

  // ── The thread that forks ────────────────────────────────────────────────
  const thread = () => {
    const el = $('ts'), W = $('th').clientWidth || 350, pad = 22, X = i => pad + (W - 2 * pad) * (i - 1) / 39, mid = 37, up = 20, dn = 54;
    const yOf = (i, b) => (i <= 16 ? mid : mid + ((b === 'hill' ? up : dn) - mid) * Math.min(1, (i - 16) / 4) ** .8);
    const path = b => { let d = `M${X(1)} ${mid}L${X(16)} ${mid}`; for (let i = 16.5; i <= 40; i += .5) d += `L${X(i).toFixed(1)} ${yOf(i, b).toFixed(1)}`; return d; };
    const other = side === 'hill' ? 'shore' : 'hill';
    let dots = '';
    for (const b of [other, side]) for (const e of LD.EVENTS) if (e.branch === b || (e.branch === 'both' && b === side)) dots += `<circle cx="${X(e.at).toFixed(1)}" cy="${yOf(e.at, b).toFixed(1)}" r="3.6" fill="${b === side ? '#ffdf9a' : '#ffffff66'}"/>`;
    el.innerHTML = `<path d="${path(other)}" fill="none" stroke="#ffffff55" stroke-width="2"/><path d="${path(side)}" fill="none" stroke="#fff4e8" stroke-width="3"/>${dots}`
      + `<circle cx="${X(n).toFixed(1)}" cy="${yOf(n, side).toFixed(1)}" r="16" fill="#ffdf9a" opacity=".28"/><circle cx="${X(n).toFixed(1)}" cy="${yOf(n, side).toFixed(1)}" r="9" fill="#ffdf9a"/>`;
  };

  // ── The song on the page ─────────────────────────────────────────────────
  const line = (l, li) => { const words = l.map((t, i) => `<button class="w${t.changed ? ' new' : ''}${t.id === 'hum' ? ' gone' : ''}" data-l="${li}" data-i="${i}">${esc(t.text)}${LD.PUNCT[li][i] || ''}</button>`); return words.join(''); };
  const examples = (law, st) => {
    const out = [], b = st.singer.branch;
    const add = (id) => { const w = LD.WORDS[id]; if (!w) return; const a = LL.write(LL.at(w[0], b, law.year - 1)), z = LL.write(LL.at(w[0], b, law.year)); if (a !== z && !out.some(o => o[0] === a)) out.push([a, z]); };
    st.lines.flat().forEach(t => add(t.id)); if (!out.length) Object.keys(LD.WORDS).forEach(id => out.length < 1 && add(id));
    return out.slice(0, 3);
  };
  const note = st => {
    const ps = st.events.map(e => `<p>${esc(e.note).replace(/^([^.]+\.)/, '<b>$1</b>')}</p>`);
    for (const l of st.laws) ps.push(st.events.length ? `<p>Also, ${esc(l.name)}.</p>` : `<p><b>${esc(cap(l.name))}.</b> ${examples(l, st).map(([a, z]) => `${esc(cap(a))} is now ${esc(z)}`).join('. ')}.</p>`);
    if (!ps.length) ps.push(`<p>${st.singer.n === 1 ? 'This is how it was the first time. Drag the thread below to hand it on.' : st.singer.n === 16 ? 'Two parts, a third apart. This is the last time they are sung together.' : 'Handed on without a change.'}</p>`);
    if (st.singer.n === 40) ps.push(st.singer.branch === 'shore' ? '<p>Dwira is what a thousand years have made of Dosira.</p>' : '<p>Tlim was nobody’s name until somebody misheard it.</p>', `<p><a href="#meet" style="color:var(--lamp)">In year 1000 the two songs meet</a></p>`);
    return ps.join('');
  };
  const draw = () => {
    const st = cur(), s = st.singer;
    $('song').style.setProperty('--wall', LP.wall(s.year));
    $('yr').textContent = `Year ${s.year}`; $('nm').textContent = LS.name(s); $('sy').textContent = s.says;
    $('ln').innerHTML = st.lines.map((l, li) => `<div class="line" data-n="${li}"><div class="words" lang="art-x-old">${line(l, li)}</div><div class="sense${st.senseChanged.includes(li) ? ' new' : ''}">${esc(st.sense[li])}</div></div>`).join('');
    $('nt').innerHTML = note(st);
    $('gen').value = n; $('gen').setAttribute('aria-valuetext', `Singer ${n}, ${LS.name(s)}, year ${s.year}`);
    $('bh').setAttribute('aria-pressed', side === 'hill'); $('bs').setAttribute('aria-pressed', side === 'shore');
    picture(); thread();
  };
  const goTo = (k, keep) => { k = Math.max(1, Math.min(40, k)); if (k === n && !keep) return; n = k; if (!keep) { stop(); asleep = 0; } draw(); };

  const caption = (li, hit) => { const st = LS.states('hill')[0]; $('cap').innerHTML = `<div class="words" lang="art-x-old">${st.lines[li].map((t, i) => `<span class="${hit && hit.has(`0-${li}-${i}`) ? 'lit' : ''}">${esc(t.text)}${LD.PUNCT[li][i] || ''}</span>`).join('')}</div><div class="sense">${esc(st.sense[li])}</div>`; };

  // ── Sound ────────────────────────────────────────────────────────────────
  let ctx = null, live = false, job = 0, nodes = [], raf = 0, active = null;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const wake = () => {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume?.()?.catch?.(() => {}); } catch { ctx = null; }
  };
  const now = () => (live ? ctx.currentTime : performance.now() / 1000); // live is settled once, at the start of each song
  const build = async (gen, me) => { let x; do { x = gen.next(); await wait(0); if (me !== job) return null; } while (!x.done); return x.value; };
  const start = (o, at, gain = 1.35) => {
    if (!live) return;
    const b = ctx.createBuffer(2, o.l.length, LV.SR); b.getChannelData(0).set(o.l); b.getChannelData(1).set(o.r);
    const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = gain; s.buffer = b; s.connect(g).connect(ctx.destination); s.start(Math.max(ctx.currentTime, at)); nodes.push({ s, g });
  };
  const label = (b, on) => { if (!b) return; b.dataset.t ||= b.lastElementChild.textContent; if (on) b.dataset.on = 1; else delete b.dataset.on; b.lastElementChild.textContent = on ? 'Stop' : b.dataset.t; };
  const unlight = () => { document.querySelectorAll('.lit').forEach(e => e.classList.remove('lit')); document.querySelectorAll('.now').forEach(e => e.classList.remove('now')); $('ln').classList.remove('hush'); };
  function stop() {
    job++; cancelAnimationFrame(raf);
    for (const { s, g } of nodes) try { g.gain.setTargetAtTime(0, ctx.currentTime, .06); s.stop(ctx.currentTime + .4); } catch {}
    nodes = []; label(active, false); active = null; unlight();
  }
  const begin = b => { const same = active === b; stop(); if (same) return 0; wake(); active = b; label(b, true); return ++job; };
  const settle = async () => { for (let i = 0; i < 60 && ctx && ctx.state !== 'running'; i++) await wait(25); live = !!ctx && ctx.state === 'running'; }; // a moment for the phone to allow sound
  const light = (marks, t, on) => { const hit = new Set(); let li = -1; for (const m of marks) if (t >= m.a && t < m.b) { hit.add(`${m.v}-${m.line}-${m.tok}`); li = m.line; } on(hit, li); };
  const world = s => ({ sea: s.branch === 'hill' ? 0 : s.branch === 'shore' ? Math.max(.12, 1 - (s.year - 400) / 260) : 1, wind: s.branch === 'hill' ? .9 : 0 });
  const parts = st => { const y = LT.style(st.singer); return y.part === 'both' ? [{ lines: st.lines, style: y, part: 'low', pan: -.45, gain: .8 }, { lines: st.lines, style: { ...y, seed: 5, size: y.size * 1.05 }, part: 'high', pan: .45, gain: .72 }] : [{ lines: st.lines, style: y, part: y.part }]; };

  // one singer, the whole song. where: 'hero' or 'stage'
  const sing = async (btn, hero) => {
    const me = begin(btn); if (!me) return;
    const st = hero ? LS.states('hill')[0] : cur(), y = LT.style(st.singer);
    const o = await build(LV.song(parts(st), { ...y, ...world(st.singer) }), me); if (!o) return;
    await settle(); if (me !== job) return;
    const t0 = now() + .08; start(o, t0); let was = -1, capKey = '';
    const tick = () => {
      if (me !== job) return; const t = now() - t0;
      light(o.marks, t, (hit, li) => {
        if (hero) { const key = [li, ...hit].join(); if (li >= 0 && key !== capKey) caption(li, hit), capKey = key; }
        else { document.querySelectorAll('#ln .w').forEach(w => w.classList.toggle('lit', hit.has(`0-${w.dataset.l}-${w.dataset.i}`))); if (li >= 0) { $('ln').classList.add('hush'); document.querySelectorAll('#ln .line').forEach(l => l.classList.toggle('now', +l.dataset.n === li)); } }
        const a = t > o.lead + 45 * y.beat ? 1 : 0; if (a !== was) { was = a; if (hero) opening(a); else { asleep = a; picture(); } }
      });
      if (t > o.dur) stop(); else raf = requestAnimationFrame(tick);
    };
    tick();
  };

  // each singer sings one line and hands it on
  const relay = async btn => {
    const me = begin(btn); if (!me) return;
    if (n === 40) { n = 1; draw(); } asleep = 0;
    const chain = states(), beat = .47, first = n, q = []; let t0 = 0;
    await settle(); if (me !== job) return;
    const make = async k => {
      const st = chain[k], li = (k - first + 1) % 6, y = LT.style(st.singer), base = y.part === 'high' ? 55 : 56, p = parts(st).map(v => ({ ...v, tonic: st.singer.male ? 44 : 56 }));
      const o = await build(LV.song(p, { ...y, ...world(st.singer), beat, tonic: 56, pad: 1.3, pickup: { line: li } }, [li * 12, li * 12 + 12]), me);
      return o && { o, k, li };
    };
    let k = first - 1, at = 0; const span = 12 * beat;
    const feed = async () => {
      while (k < 40 && me === job) {
        if (t0 && at - (now() - t0) > span * 1.6) { await wait(200); continue; }
        const x = await make(k); if (!x || me !== job) return;
        if (!t0) t0 = now() + .1 + x.o.lead;
        if (now() > t0 + at - x.o.lead) at = now() - t0 + x.o.lead + .05; // a slow phone: let the next singer come in late rather than cut off
        x.at = at; start(x.o, t0 + at - x.o.lead); q.push(x); at += span; k++;
      }
    };
    feed();
    const tick = () => {
      if (me !== job) return;
      if (t0) {
        const t = now() - t0, x = q.findLast(x => t >= x.at - .7);
        if (x) {
          if (x.k + 1 !== n) { n = x.k + 1; draw(); }
          light(x.o.marks, t - x.at + x.o.lead, hit => { $('ln').classList.add('hush'); document.querySelectorAll('#ln .line').forEach(l => l.classList.toggle('now', +l.dataset.n === x.li)); document.querySelectorAll('#ln .w').forEach(w => w.classList.toggle('lit', hit.has(`0-${w.dataset.l}-${w.dataset.i}`))); });
        }
        if (k >= 40 && t > at + 1.5) return stop();
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
  };

  // both, a thousand years on
  const both = async btn => {
    const me = begin(btn); if (!me) return;
    const a = LS.states('hill')[39], b = LS.states('shore')[39], ya = LT.style(a.singer), yb = LT.style(b.singer), beat = .5;
    const o = await build(LV.song([{ lines: a.lines, style: { ...ya, flatSix: true }, part: 'low', pan: -.6, gain: .85 }, { lines: b.lines, style: { ...yb, flatSix: true }, part: 'high', pan: .6, gain: .72 }], { beat, tonic: 56, flatSix: true, major: false, sea: .35, wind: 0 }), me); if (!o) return;
    await settle(); if (me !== job) return;
    const t0 = now() + .08; start(o, t0); let was = -1;
    const tick = () => {
      if (me !== job) return; const t = now() - t0;
      light(o.marks, t, hit => document.querySelectorAll('#duo [data-k]').forEach(w => w.classList.toggle('lit', hit.has(w.dataset.k))));
      const s = t > o.lead + 45 * beat ? 1 : 0; if (s !== was) { was = s; pair(s); }
      if (t > o.dur) stop(); else raf = requestAnimationFrame(tick);
    };
    tick();
  };

  // one word on its own
  const say = async (form, branch, male) => {
    stop(); wake(); const me = ++job;
    const sy = form.split(' ').flatMap(w => LL.syll(w)); let t = 0;
    const notes = sy.map(s => { const d = s.stress ? 1.7 : .8, x = { syl: { ...s, line: 0, tok: 0 }, t, d, deg: s.stress ? 2 : 0, slur: [], bar: 0 }; t += d; return x; });
    const r = LV.sing(notes, { beat: .34, tonic: branch === 'shore' ? 59 : 57, size: 1, breath: .7, seed: 3, from: 0, to: t });
    const [l, rr] = LV.mix([{ audio: r.audio, gain: 1 }], Math.ceil((r.total + .8) * LV.SR));
    await settle(); if (me === job) start({ l, r: rr }, now());
  };

  // ── Where a word has been ────────────────────────────────────────────────
  const history = (li, i) => {
    const st = cur(), s = st.singer, t = st.lines[li][i], h = LS.slot(side, li, i, s.year), rows = [];
    h.forEach((x, k) => {
      if (!k) { rows.push([0, x.form, `“${x.means}”`, 'both']); return; }
      const b = x.singer.branch;
      x.laws.forEach((l, j) => { const law = LL.LAWS.find(q => q.id === l.id); rows.push([l.year, l.form, cap(law.name) + '.', b]); });
      if (x.event) rows.push([x.year, x.form, x.event.note, b]);
    });
    const other = side === 'hill' ? 'shore' : 'hill', o = s.branch !== 'both' && LS.states(other).findLast(q => q.singer.year <= s.year + 12), ot = o && o.lines[li][i];
    $('hs').innerHTML = `<header><div><h2 id="hw">${esc(t.text)}</h2><p>${t.means === 'hummed, not said' ? 'Hummed, not said' : t.means === 'nobody knows' ? 'Nobody knows what it means' : `Means “${esc(t.means)}”`} to ${esc(LS.name(s))}, year ${s.year}.</p></div><button data-close>Close</button></header>`
      + `<ol>${rows.map(([y, f, why, b]) => `<li><span class="yr">${y}</span><button class="f" data-say="${esc(f)}" data-b="${b}">${esc(LS.show(f))}</button><small>${esc(why)}</small></li>`).join('')}</ol>`
      + '<p class="yr">Tap a form to hear it.</p>' + (ot ? `<p class="over">In the same place ${other === 'hill' ? 'up in the hills' : 'down on the shore'}, year ${o.singer.year}: <span>${esc(ot.text)}</span>, ${ot.means === 'nobody knows' ? 'which nobody understands' : ot.means === 'hummed, not said' ? 'a hum' : `“${esc(ot.means)}”`}.</p>` : '');
    const d = $('hist'); d.showModal ? d.showModal() : d.setAttribute('open', ''); d.scrollTop = 0;
  };

  // ── Lower down ───────────────────────────────────────────────────────────
  const fillDuo = () => {
    const a = LS.states('hill')[39], b = LS.states('shore')[39], z = LS.states('hill')[0];
    // "and" leans on the word after it, so it shares a column
    const cols = l => { const out = []; let pre = null; l.forEach((t, i) => { if (t.id === 'and') pre = [t, i]; else { out.push(pre ? [pre, [t, i]] : [[t, i]]); pre = null; } }); return out; };
    $('duo').innerHTML = z.lines.map((l, li) => { const A = cols(a.lines[li]), B = cols(b.lines[li]), Z = cols(l); const cell = (c, v, k) => `<span class="${k}">${c.map(([t, i]) => (v === null ? esc(t.text) : `<span data-k="${v}-${li}-${i}" class="${k}" style="display:inline">${esc(t.text)}</span>`)).join(' ')}</span>`;
      return `<div class="l"><div class="g">${Z.map((c, i) => `<div class="c">${cell(c, null, 'o')}${cell(A[i], 0, 'h')}${cell(B[i], 1, 's')}</div>`).join('')}</div><div class="m"><span class="h">${esc(a.sense[li])}</span><br><span class="s">${esc(b.sense[li])}</span></div></div>`; }).join('');
  };
  const ways = () => {
    const w = LL.borrow($('word').value);
    if (!w) { $('ways').innerHTML = '<p>Try a word with some letters from A to Z in it.</p>'; return; }
    $('ways').innerHTML = ['hill', 'shore'].map(b => { const tr = LL.trace(w, b); return `<div><h3 class="h3${b[0]}">${b === 'hill' ? 'Up in the hills' : 'Down on the shore'}</h3><ol>${tr.map(x => `<li><span class="yr">${x.year}</span><button class="f" data-say="${esc(x.form)}" data-b="${b}">${esc(LL.write(x.form))}</button><small>${esc(x.law ? cap(LL.LAWS.find(l => l.id === x.law).name) + '.' : 'How the first village would have said it.')}</small></li>`).join('')}${tr.length === 1 ? '<li><span class="yr">1000</span><span>Not one law touched it.</span></li>' : ''}</ol></div>`; }).join('');
  };
  const fillLaws = () => {
    const t = { both: 'Before the split', hill: 'In the hills', shore: 'On the shore' };
    $('laws').innerHTML = ['both', 'hill', 'shore'].map(b => `<div class="law" style="border-top:2px solid"><h3>${t[b]}</h3></div>` + LL.LAWS.filter(l => l.where === b).map(l => {
      const ex = Object.values(LD.WORDS).map(w => [LL.write(LL.at(w[0], b, l.year - 1)), LL.write(LL.at(w[0], b, l.year)), w[1]]).filter(([a, z]) => a !== z).slice(0, 2);
      return `<div class="law"><b>${l.year}. ${esc(cap(l.name))}</b><span>${esc(l.says)}</span><span class="ex">${ex.map(([a, z]) => `${esc(a)} to ${esc(z)}`).join(', ')}</span><small>${esc(l.real)}</small></div>`; }).join('')).join('');
  };
  const fillDict = () => { $('dict').innerHTML = Object.values(LD.WORDS).filter(w => w[1] !== 'its goose').map(([f, m, later]) => `<tr><td>${esc(m)}</td>${[['both', 0], ['hill', 1000], ['shore', 1000]].map(([b, y]) => `<td>${b === 'shore' && later?.shore?.includes('no longer') ? '' : esc(LL.write(LL.at(f, b, y)))}${later && later[b] && later[b] !== m ? `<small>${esc(later[b])}</small>` : ''}</td>`).join('')}</tr>`).join(''); };

  // ── Hands ────────────────────────────────────────────────────────────────
  $('p0').onclick = () => sing($('p0'), true);
  $('p1').onclick = () => sing($('p1'));
  $('p2').onclick = () => relay($('p2'));
  $('p3').onclick = () => both($('p3'));
  $('go').onclick = e => { e.preventDefault(); $('song').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); };
  const pick = b => { if (side === b) return; side = b; if (active === $('p1') || active === $('p2')) stop(); asleep = 0; draw(); };
  $('bh').onclick = () => pick('hill'); $('bs').onclick = () => pick('shore');
  $('gen').addEventListener('input', () => goTo(+$('gen').value));
  { // drag along the thread; up or down past the fork changes sides
    const th = $('th'); let down = false;
    const at = e => { const r = th.getBoundingClientRect(), k = Math.round(1 + 39 * (e.clientX - r.left - 22) / (r.width - 44)), v = (e.clientY - r.top) / r.height; if (e.type === 'pointerdown' && k > 18) { if (v < .4) pick('hill'); else if (v > .6) pick('shore'); } goTo(k); };
    th.addEventListener('pointerdown', e => { down = true; try { th.setPointerCapture(e.pointerId); } catch {} at(e); });
    th.addEventListener('pointermove', e => { if (down) at(e); });
    for (const x of ['pointerup', 'pointercancel']) th.addEventListener(x, () => { down = false; $('gen').focus({ preventScroll: true }); });
  }
  $('ln').addEventListener('click', e => { const w = e.target.closest('.w'); if (w) history(+w.dataset.l, +w.dataset.i); });
  $('hist').addEventListener('click', e => { if (e.target === $('hist') || e.target.closest('[data-close]')) { $('hist').close ? $('hist').close() : $('hist').removeAttribute('open'); } });
  document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b && b.dataset.say !== 'mm') say(b.dataset.say, b.dataset.b); });
  $('sf').addEventListener('submit', e => { e.preventDefault(); ways(); $('word').blur(); });
  const ro = new ResizeObserver(thread); ro.observe($('th'));
  addEventListener('pagehide', stop);

  const boot = () => { opening(0); caption(0); pair(0); draw(); fillDuo(); ways(); fillLaws(); fillDict(); };
  boot();
}
