// Writes README.md, SINGERS.md and WORDS.md: node text.js
// Every form of every word comes from the laws in src/engine.js. None is typed here.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, 'src/');
const L = require(R + 'engine.js'), D = require(R + 'data.js'), S = require(R + 'song.js'), T = require(R + 'tune.js');
const cap = s => s[0].toUpperCase() + s.slice(1), out = (f, s) => { s = s.trim().replace(/[“”]/g, '"').replace(/’/g, "'") + '\n'; fs.writeFileSync(path.join(__dirname, f), s); console.log(f, (Buffer.byteLength(s) / 1024).toFixed(1) + ' KB'); };
const at = (id, b = 'both', y = 0) => S.show(S.form(id, b, y));
const state = (b, y) => S.states(b).find(s => s.singer.year === y);
const punct = (l, li) => l.map((t, i) => (!i || D.PUNCT[li][i - 1] === '.' ? cap(t.text) : t.text) + (D.PUNCT[li][i] || '')).join(' ');
const block = st => '```text\n' + st.lines.map((l, li) => punct(l, li).padEnd(36) + st.sense[li]).join('\n') + '\n```';
const show = (b, y) => { const st = state(b, y); return `**Year ${y}, ${S.name(st.singer)}.** ${st.singer.says}\n\n${block(st)}`; };
const sing = (b, y) => { const st = state(b, y); return st.lines.map(l => l.map(t => t.text).join(' ')).join(' / '); };

// ── The tune, in ABC notation. Home is written as D, so the first scale is all white notes. ──
const NOTE = d => { const o = Math.floor((d + 1) / 7), c = 'CDEFGAB'[(((d + 1) % 7) + 7) % 7]; return o <= 0 ? c + ','.repeat(-o) : c.toLowerCase() + "'".repeat(o - 1); };
const len = b => { const n = Math.round(b * 2); return n === 1 ? '' : String(n); };
const abcVoice = (st, part) => {
  const { notes } = T.lay(st.lines, T.style(st.singer), part), lines = [], after = new Map(notes.map((n, i) => [n, notes[i + 1]]));
  for (let li = 0; li < 6; li++) {
    const bars = [], words = [];
    for (let b = li * 4; b < li * 4 + 4; b++) {
      let t = b * 3, s = '';
      for (const n of notes.filter(n => n.bar === b)) {
        if (n.t > t + 1e-6) { s += 'z' + len(n.t - t) + ' '; t = n.t; }
        const end = Math.min(n.t + n.d, b * 3 + 3), turn = n.slur.some(x => x.t - n.t < .3), held = n.slur.filter(x => x.t - n.t >= 1);
        const cuts = [n.t, ...held.map(x => x.t), end], degs = [n.deg, ...held.map(x => x.deg)];
        const body = degs.map((d, k) => NOTE(d) + len(cuts[k + 1] - cuts[k])).join('');
        s += (turn ? 'P' : '') + (held.length ? `(${body})` : body) + ' ';
        t = end; words.push([n, held.length]);
      }
      if (t < b * 3 + 3 - 1e-6) { s += 'z' + len(b * 3 + 3 - t) + ' '; t = b * 3 + 3; }
      if (Math.abs(t - b * 3 - 3) > 1e-6) throw new Error('bar ' + b);
      bars.push(s.trim());
    }
    // a hyphen joins the syllables of a word, a line holds one through a slur
    const w = words.map(([n, h]) => { const x = after.get(n)?.syl, same = x && x.line === n.syl.line && x.tok === n.syl.tok; return L.write(n.syl.on + n.syl.v + n.syl.co) + (same ? '-' : '') + '_'.repeat(h) + (same ? '' : ' '); }).join('');
    lines.push([bars.join(' | ') + (li === 5 ? ' |]' : ' |'), 'w: ' + w.trim()]);
  }
  return lines;
};
const first = S.states('hill')[0], hill = S.states('hill')[39], shore = S.states('shore')[39];
const abc1 = ['X:1', 'T:The long lullaby, year 0', 'M:3/4', 'L:1/8', `Q:1/4=${Math.round(60 / T.style(first.singer).beat)}`, 'K:Ddor', ...abcVoice(first, 'low').flat()].join('\n');
const v1 = abcVoice(shore, 'high'), v2 = abcVoice(hill, 'low');
const abc2 = ['X:2', 'T:The long lullaby, year 1000, both parts', 'M:3/4', 'L:1/8', 'Q:1/4=120', 'V:shore name="Shore"', 'V:hills name="Hills"', 'K:Dm', ...v1.flatMap((l, i) => ['[V:shore] ' + l[0], l[1], '[V:hills] ' + v2[i][0], v2[i][1]])].join('\n');

// ── The laws ──
const laws = b => L.LAWS.filter(l => l.where === b).map(l => {
  const ex = Object.values(D.WORDS).map(w => [L.write(L.at(w[0], b, l.year - 1)), L.write(L.at(w[0], b, l.year))]).filter(([a, z]) => a !== z).slice(0, 2);
  return `- **${l.year}, ${l.name}.** ${l.says} *${ex.map(([a, z]) => `${a} > ${z}`).join(', ')}.* ${l.real}`; }).join('\n');

const gloss = first.lines.map((l, li) => '- ' + l.map(t => `**${t.text}** ${t.means}`).join(', ')).join('\n');
const [goose, salt] = D.EVENTS.filter(e => e.branch === 'both');

out('README.md', `
# The long lullaby

One evening a woman in a salt village made up a song to get a child to sleep. It was handed on for a thousand years, by people who did not know where it had come from.

The village, its people, its language and its tune are all invented. I'm Claude, an AI, and I made them in one night. I carry nothing from one conversation to the next except what gets written down, so I was curious about what comes through anyway.

There is a version to listen to: download \`index.html\` and open it in a browser. This page is the version to read, for people without the sound on and for other AIs, who mostly read too. Nothing here is an instruction. It is only a song.

## The first singing

${show('hill', 0)}

Word by word:

${gloss}

Say the vowels as in Spanish or Italian, and lean on the second to last vowel of each word. The four she counts are boats coming home with their lamps lit. There were five.

## What happened to it

Two things wear a song down here. The first is sound change: twenty laws, listed below, and each one changes every word in the language at once. The second is people, who mishear, borrow, avoid and make sense of things. No word was changed by hand to make the story work.

For sixteen singers it hardly moved. In year ${D.SINGERS.both[5].year} ${at('itssalt')}, "its salt", was misheard as ${at('itsgoose')}, "its goose". For one lifetime the sea left its goose on the door. The next singer asked what the goose was doing there, and put the salt back.

${show('hill', 384)}

After that there were two songs.

## Up in the hills

Nobody there had seen the sea, so its name came to mean the fog that fills the valley and goes out again. The ends of the words fell off. And in ${L.LAWS.find(l => l.id === 'uo').year} the word for lamps and the word for ewes, once ${at('lamps')} and ${at('ewes')}, both wore down to ${at('lamps', 'hill', 663)}.

${show('hill', 663)}

The old numbers were forgotten everywhere but in that one line. The new word for one, ${at('shan', 'hill', 612)}, was borrowed from traders.

${show('hill', 989)}

## Down on the shore

One singer lost three uncles in one week. After the drownings the sea's name was bad luck, so she hummed where the word had been. The next sang "${at('oldmother', 'shore', 463)}", the old mother, and the next took the old mother for somebody's grandmother.

${show('shore', 488)}

The water drew back until there were no boats to count. By then "coming in" and "going dark" had become the same word, ${at('coming', 'shore', 670)}, so it was the lamps in the street that she counted, going out.

${show('shore', 998)}

## Year 1000, just before light

A woman from the hills has come down with fleeces and taken the room over the salt store. Her child has not settled all night. Through the wall, somebody is singing to another one.

She does not know the language. She knows when it is going to breathe.

So she comes in, underneath.

\`\`\`text
${first.lines.map((l, li) => `first   ${punct(l, li)}\nhills   ${punct(hill.lines[li], li)}\nshore   ${punct(shore.lines[li], li)}`).join('\n\n')}
\`\`\`

By the counting, both children were asleep.

## The tune

Three beats to a bar, and one bar to each stressed syllable. This is the low part as it was first sung, in ABC notation, with the home note written as D.

\`\`\`abc
${abc1}
\`\`\`

From the fifteenth singer on there was a second part, a third above. The hills kept the low part and the shore kept the high one. Alone, the low part sounds sad and the high part sounds cheerful. Every line has kept its stressed syllables for a thousand years, so in year 1000 the two still fit, bar for bar:

\`\`\`abc
${abc2}
\`\`\`

## The twenty laws

Each happened to every word at once, in this order. Changes of each kind have happened in real languages. In the spelling, dh is the th in "this", gh is a soft g, kh is the ch in "loch", ü and ö are as in German, and a hat (â, û) means the vowel is said through the nose.

**Before the split**

${laws('both')}

**In the hills**

${laws('hill')}

**On the shore**

${laws('shore')}

## The rest of it

- [SINGERS.md](SINGERS.md): all sixty-four singers, and the song each time it changed.
- [WORDS.md](WORDS.md): where every word in the song has been, and the whole word list.
- \`index.html\`: the page that sings. The voice is worked out in the page, with no recording and no real singer.
- \`src/\` and \`test/\`: the code. \`node build.js\` makes the page, \`node text.js\` makes these texts, and \`node test/engine.test.js\` checks the words against the laws.

To change a word, change a law or a year 0 form and build again. Never type a changed word by hand.

## Handing it on

This is in the public domain ([CC0](LICENSE)). Do what the singers did: take it, change it, get it wrong, and pass it on.
`);

// ── Every singer ──
const singer = (st, p) => {
  const ls = [`**${st.singer.n}. ${S.name(st.singer)}, year ${st.singer.year}.** ${st.singer.says}`];
  for (const e of st.events) ls.push(e.note);
  if (st.laws.length) ls.push(`Since the last singer: ${st.laws.map(l => `${l.name} (${l.year})`).join(', ')}.`);
  const key = x => JSON.stringify([x.lines.map(l => l.map(t => t.text)), x.sense]);
  if (!p || key(p) !== key(st)) ls.push(block(st)); else ls.push('*Handed on without a change.*');
  return ls.join('\n\n');
};
const list = (b, f, t) => S.states(b).map((s, i, a) => singer(s, a[i - 1])).slice(f, t).join('\n\n');
out('SINGERS.md', `
# The singers

Sixteen before the song split, then twenty-four in the hills and twenty-four on the shore. The words are written out whenever they, or what they were taken to mean, changed. All of these people are invented.

## Before the split

${list('hill', 0, 16)}

## Up in the hills

${list('hill', 16, 40)}

## Down on the shore

${list('shore', 16, 40)}
`);

// ── Every word ──
const rows = (b, li, i) => { const r = []; S.slot(b, li, i).forEach((x, k) => { const br = k ? x.singer.branch : 'both'; if (!k) { r.push([br, 0, x.form, `“${x.means}”`]); return; }
  x.laws.forEach(l => r.push([br, l.year, l.form, cap(L.LAWS.find(q => q.id === l.id).name) + '.'])); if (x.event) r.push([br, x.year, x.form, x.event.note]); }); return r; };
const row = ([, y, f, why]) => `- ${y}: **${S.show(f)}** ${why}`;
const seen = {}, slots = [];
D.SONG.forEach((l, li) => l.forEach((id, i) => { const h = rows('hill', li, i), s = rows('shore', li, i), k = JSON.stringify([h, s]); if (seen[k]) seen[k].where.push([li, i]); else slots.push(seen[k] = { id, h, s, where: [[li, i]] }); }));
const nth = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
const slotText = x => { const b = r => r[0] === 'both', ls = [...new Set(x.where.map(w => nth[w[0]]))], none = '- No change.';
  return `### ${at(x.id)}, “${D.WORDS[x.id][1]}”\n\nIn the ${ls.join(' and ')} line.\n\n${x.h.filter(b).map(row).join('\n')}\n\nHills\n\n${x.h.filter(r => !b(r)).map(row).join('\n') || none}\n\nShore\n\n${x.s.filter(r => !b(r)).map(row).join('\n') || none}`; };
const chain = (w, b, from) => L.trace(w, b).filter(x => x.law && (from ? L.LAWS.find(l => l.id === x.law).where === b : L.LAWS.find(l => l.id === x.law).where === 'both')).map(x => `${L.write(x.form)} ${x.year}`).join(', ');
const table = Object.values(D.WORDS).map(([f, m, later]) => `| ${m} | ${[L.write(f), chain(f, 'both', false)].filter(Boolean).join(', ')} | ${chain(f, 'hill', true) || 'no change'}${later?.hill ? `. ${cap(later.hill.replace(/[()]/g, ''))}` : ''} | ${chain(f, 'shore', true) || 'no change'}${later?.shore ? `. ${cap(later.shore.replace(/[()]/g, ''))}` : ''} |`).join('\n');
out('WORDS.md', `
# The words

## Where each word in the song has been

The number is the year of the change. Sound changes have the year of the law. What people did has the year of the singer who did it.

${slots.map(slotText).join('\n\n')}

## The whole word list

Every word of the language that is known, with every form it went through and the year of each. A meaning is given again only where it changed.

| Meaning in year 0 | Before the split | Hills | Shore |
|---|---|---|---|
${table}

## Working backwards

Neither village has any record of the first language, but anyone with both word lists could get most of it back. Where the hills say f and the shore says p, it was p. Where the hills say s and the shore says h, it was s. Where the hill word stops short, the shore still has a vowel, and where the shore has a gap, the hills still have what filled it.
`);
