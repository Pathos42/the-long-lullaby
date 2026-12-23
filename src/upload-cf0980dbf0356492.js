// The song as each singer had it: sound laws from the engine, plus what people did to it.
const LS = {};
{
  const L = typeof module !== 'undefined' ? require('./engine.js') : LL;
  const D = typeof module !== 'undefined' ? require('./data.js') : LD;

  // the form of word id in a branch in a year (or null before it exists)
  LS.form = (id, branch, year) => {
    const l = D.LATER[id];
    if (l) return l.form === 'mm' ? 'mm' : year < l.year ? null : L.trace(l.form, l.branch, l.year, year).at(-1).form;
    return L.at(D.WORDS[id][0], branch, year);
  };
  LS.show = f => (f === 'mm' ? 'mm' : L.write(f));
  LS.chain = b => (b === 'both' ? D.SINGERS.both : [...D.SINGERS.both, ...D.SINGERS[b]]);

  const cache = {};
  // every state of the song down one line of singers
  LS.states = b => cache[b] ||= (() => {
    const slots = D.SONG.map(l => l.map(id => ({ id, means: D.WORDS[id][1], since: 1, joined: false })));
    const sense = [...D.SENSE];
    let prev = null;
    return LS.chain(b).map(s => {
      const br = s.branch, evs = D.EVENTS.filter(e => e.branch === br && e.at === s.n);
      const senseChanged = [];
      for (const e of evs) {
        for (const [l, i, id] of e.put || []) slots[l][i].id = id;
        for (const [l, i] of e.slots) slots[l][i].means = e.means;
        if (e.join) { slots[3][0].joined = true; slots[3][2].joined = true; slots[3][2].means = slots[3][3].means = 'nobody knows'; }
        for (const k in e.sense || {}) { sense[k] = e.sense[k]; senseChanged.push(+k); }
      }
      const last = prev ? prev.singer.year : -1;
      const laws = L.lawsFor(br).filter(x => x.year > last && x.year <= s.year);
      // the hill name follows the hill's own laws: Tilim is later squeezed to Tlim
      const lines = slots.map((line, li) => line.map((t, i) => {
        const form = LS.form(t.id, br, s.year), text = LS.show(form);
        const was = prev && prev.lines[li][i];
        return { id: t.id, form, text, means: t.means, joined: t.joined, changed: !!was && (was.text !== text || was.means !== t.means) };
      }));
      const cap = lines[0][1].text;
      const sn = sense.map(x => x.replace(/Tilim/, cap[0].toUpperCase() + cap.slice(1)));
      const st = { singer: s, lines, sense: sn, events: evs, laws, senseChanged: prev ? sn.map((x, i) => (x !== prev.sense[i] ? i : -1)).filter(i => i >= 0) : [] };
      return (prev = st);
    });
  })();
  LS.name = s => {
    const f = n => { const w = L.write(L.at(n, s.branch, s.year)); return w[0].toUpperCase() + w.slice(1); };
    return s.name2 ? `${f(s.name)} and ${f(s.name2)}` : f(s.name);
  };
  // the history of one place in the song: every form it has had, and why it changed
  LS.slot = (b, li, i, upto = 1000) => {
    const out = [];
    let p = null;
    for (const st of LS.states(b)) {
      if (st.singer.year > upto) break;
      const t = st.lines[li][i];
      if (!p || t.text !== p.text || t.means !== p.means) {
        const e = st.events.find(e => e.slots.some(([a, c]) => a === li && c === i));
        const laws = p && p.id === t.id && t.text !== p.text ? L.trace(...(D.LATER[t.id] ? [D.LATER[t.id].form, b, D.LATER[t.id].year] : [D.WORDS[t.id][0], b, 0]), st.singer.year)
          .filter(x => x.law && x.year > p.year).map(x => ({ id: x.law, form: x.form, year: x.year })) : [];
        out.push({ year: st.singer.year, text: t.text, means: t.means, form: t.form, id: t.id, laws, event: e || null, singer: st.singer });
      }
      p = { ...t, year: st.singer.year };
    }
    return out;
  };
  // which known words sound like this one, in this branch and year
  LS.near = (form, branch, year, skip = []) => Object.keys(D.WORDS).filter(id => !skip.includes(id))
    .map(id => ({ id, form: L.at(D.WORDS[id][0], branch, year) })).map(x => ({ ...x, d: L.dist(form, x.form) })).sort((a, b) => a.d - b.d);
  LS.homophones = (branch, year) => {
    const m = {};
    for (const id in D.WORDS) (m[L.write(L.at(D.WORDS[id][0], branch, year))] ||= []).push(id);
    return Object.values(m).filter(x => x.length > 1);
  };
}
if (typeof module !== 'undefined') module.exports = LS;
