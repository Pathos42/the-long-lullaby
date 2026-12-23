// The village: its words, its song and the people who sang it.
const LD = {};
{
  // word: [old form, what it meant, {hill: later meaning, shore: later meaning}]
  LD.WORDS = {
    sleep: ['nUme', 'sleep!'], small: ['tilIma', 'my small one', { hill: 'Tlim, a girl’s name' }], went: ['sOte', 'has gone out'],
    sea: ['pelAru', 'the sea', { hill: 'fog', shore: '(no longer said)' }], and: ['wa', 'and'], left: ['mAte', 'has left'],
    itssalt: ['sirUna', 'its salt', { hill: 'frost' }], ondoor: ['wanAri', 'on the door'], count: ['tesOmo', 'I count'],
    lamps: ['lOmi', 'lamps', { hill: '(taken for ewes)', shore: 'windows' }], coming: ['dakUra', 'coming in', { shore: '(taken for going dark)' }],
    one: ['Ima', 'one', { hill: '(only in the song)' }], two: ['sEdi', 'two', { hill: '(only in the song)' }], three: ['kUlo', 'three', { hill: '(only in the song)' }], four: ['hAri', 'four', { hill: '(only in the song)' }],
    late: ['nElu', 'late, slow', { hill: 'lame', shore: 'late' }], nightly: ['yalUki', 'every night', { hill: 'always' }], home: ['mOye', 'comes home'],
    lamp: ['lOma', 'lamp', { shore: 'window' }], ewe: ['lUma', 'ewe'], ewes: ['lUmi', 'ewes'], dimming: ['dahUra', 'going dark'],
    salt: ['sIru', 'salt'], goose: ['sIro', 'goose'], itsgoose: ['sirOna', 'its goose'], door: ['wAna', 'door'], night: ['lUki', 'night'],
    mother: ['Ama', 'mother'], old: ['bEku', 'old'], father: ['pAde', 'father'], sister: ['kIna', 'sister'], brother: ['rOki', 'brother'], child: ['gUmi', 'child'],
    hand: ['wIre', 'hand'], eye: ['kIdo', 'eye'], mouth: ['dUne', 'mouth'], bread: ['hApi', 'bread'], milk: ['mIlu', 'milk'], soup: ['sUpe', 'soup'],
    boat: ['tUga', 'boat', { hill: 'trough' }], water: ['hAsi', 'water'], river: ['tAmo', 'river'], sand: ['pElo', 'sand'], stone: ['hEbu', 'stone'], hill: ['gOla', 'hill'],
    road: ['rUda', 'road'], moon: ['bEla', 'moon'], star: ['sOpi', 'star'], wind: ['gIru', 'wind'], rain: ['hUdi', 'rain'], cold: ['kAsu', 'cold'],
    fire: ['hOna', 'fire'], roof: ['kApu', 'roof'], cradle: ['bAto', 'cradle'], song: ['yOri', 'song'], rope: ['dAri', 'rope'], needle: ['tEka', 'needle'],
    wool: ['wOsu', 'wool'], dog: ['nEku', 'dog'], bird: ['pInu', 'bird'], eel: ['lEpi', 'eel'],
  };
  // words that came later: branch, year they arrived, form then
  LD.LATER = {
    shan: { form: 'šAn', branch: 'hill', year: 610, means: 'one', from: 'borrowed from the traders in the pass' },
    hum: { form: 'mm', branch: 'shore', year: 430, means: 'hummed, not said', from: 'a hum where a word used to be' },
    oldmother: { form: 'ama bEgu', branch: 'shore', year: 460, means: 'the old mother', from: 'ama, mother + begu, old' },
    grandmother: { form: 'amabEgu', branch: 'shore', year: 480, means: 'Grandmother', from: 'ama begu, “old mother”, said as one word' },
  };

  // the lullaby: six lines of word ids
  LD.SONG = [
    ['sleep', 'small', 'went', 'sea'],
    ['and', 'left', 'itssalt', 'ondoor'],
    ['count', 'lamps', 'coming'],
    ['one', 'two', 'three', 'four'],
    ['one', 'late', 'nightly', 'one'],
    ['sleep', 'sleep', 'home', 'sea'],
  ];
  LD.PUNCT = [[',', '.', '', ''], ['', '', '', '.'], ['', '', ':'], [',', ',', ',', '.'], ['', '.', ',', '.'], [',', '.', '', '.']];
  LD.SENSE = [
    'Sleep, my small one. The sea has gone out',
    'and left its salt on the door.',
    'I count the lamps as they come in:',
    'one, two, three, four.',
    'One is late. Every night, one.',
    'Sleep, sleep. The sea comes home.',
  ];

  // [year, name (old form), the one plain sentence, male?]
  const shared = [
    [0, 'dosIra', 'Five boats had gone out. She made it up on the doorstep, to keep the child quiet and herself busy.'],
    [22, 'tekOru', 'He was the child. He remembered the song all his life, and nothing about the evening.', 1],
    [49, 'sohEri', 'Learned it from her father, who only sang when he was mending nets, and stopped when he saw her listening.'],
    [75, 'harEnu', 'Never said an h in her life, nor did any of her friends. Her mother said that was the end of the song.'],
    [98, 'malUte', 'Had six children and sang it to the first two. The others got it from them.'],
    [126, 'yadIma', 'Was taught it by a brother of five. As long as she lived, the sea left its goose on the door.'],
    [149, 'wesOma', 'Asked what the goose was doing there. Put the salt back.'],
    [177, 'nubEli', 'Sang it to a calf one bad winter. It worked on the calf.'],
    [201, 'kirAne', 'Was born Kirane and buried Chirane, and never moved house.'],
    [228, 'betUli', 'Learned it for a child who did not live, and sang it to her sister’s.'],
    [252, 'tomEha', 'Could not hold a tune. Her children got the words from her and the notes from a neighbour.'],
    [279, 'lidAku', 'Went deaf at thirty. After that she kept time by the child’s breathing, so her family has sung it slower ever since.'],
    [306, 'namOdi', 'Spoke so softly that her grandmother thought she was hiding something.'],
    [333, 'dosIra', 'Was named after somebody. Nobody could tell her who.'],
    [358, 'sohEri', 'Had two daughters and one bed. She taught them both at once: the elder took the tune, and the younger went above it.'],
    [384, 'nubEli', 'Sang it in two parts until the salt pans failed. One sister went up into the hills with the low part. One stayed on the shore with the high.', 0, 'pirAne'],
  ];
  const hill = [
    [409, 'malUte', 'Her mother sang the low half and left room for the other. She took the pauses for part of the song.'],
    [433, 'dosIra', 'Told her son that the white stuff filling the valley was the sea. She meant to put him right later.'],
    [459, 'betUli', 'Scraped the door with a knife every morning until May. She never wondered what the second line was about.'],
    [486, 'tekOru', 'A shepherd. He sang it to the lambs he was rearing by hand, and later, with less success, to a daughter.', 1],
    [511, 'wesOma', 'Did not sing it. She said it, flatly, in the dark, like a list. No version ever worked faster.'],
    [537, 'sohEri', 'Swallowed the ends of her words, as the young did. The old asked where she was going in such a hurry.'],
    [561, 'nubEli', 'Thought tilim was the name of the girl in the song. It was pretty, so she gave it to her daughter.'],
    [588, 'tilIma', 'The first Tilim. Until she was seven she believed the song was about her, and then she had a brother.'],
    [612, 'harEnu', 'Bought needles from the traders in the pass, and learned to count the way they did so as not to be cheated.'],
    [637, 'betUli', 'Asked her mother what im, sedh, kul, er meant. Her mother said that was just how it went.'],
    [663, 'mosAne', 'Had never seen anyone carry a lamp outdoors. She had forty ewes.'],
    [690, 'kelImo', 'Had twins, and had to sing it twice through, because the second one noticed.'],
    [712, 'kirAne', 'Kept a lame ewe three years longer than was sensible, because of the song.'],
    [739, 'pirAne', 'Her grandmother went on calling her Pran. The children thought it was the old woman’s teeth.'],
    [765, 'wesOma', 'Nursed eleven people through the fever and buried nine. She sang it to all of them. It was the only one she had.'],
    [788, 'garEno', 'Learned it from the woman who nursed her. Her own mother had sung a different one, and that one is lost.'],
    [812, 'tilIma', 'Sang only when the cradle came down, and let the small notes go. She was tired.'],
    [838, 'ronIke', 'Drove a cart. He sang it to the mule, not knowing that his daughter was awake in the back.', 1],
    [861, 'dosIra', 'Married into the next valley and was told she had the words wrong. She had them right.'],
    [887, 'etUna', 'Called a drowsy child imseth. By the time she was old, everyone did.'],
    [912, 'orIma', 'Her daughters sang it to her at the end, with two lines the wrong way round. She let them.'],
    [938, 'malUte', 'A visiting schoolmaster wrote it down as she sang. He corrected three words and was wrong about all of them.'],
    [963, 'kelImo', 'Always sang it standing at the open door, because her mother had. There is nothing to see from the door.'],
    [989, 'tilIma', 'Takes the fleeces down to the shore every spring. Her daughter will not settle in a strange bed.'],
  ];
  const shore = [
    [411, 'kelImo', 'Was taught the high half and told that there was another. She never heard it.'],
    [436, 'harEnu', 'Lost three uncles in one week. Where the song says the sea, she hummed.'],
    [463, 'betUli', 'Sang “the old mother” where her mother had hummed. Nobody on the shore would call the sea by its name after dark.'],
    [488, 'tomEha', 'Took the old mother for somebody’s grandmother, and asked after her health.'],
    [515, 'wesOma', 'Raised nine children, none of them hers. All nine say that theirs is the right version.'],
    [540, 'dosIra', 'Put a pinch of salt on the doorstep every night, because the song said to. It kept the slugs off.'],
    [566, 'sohEri', 'Her father was the last man on the shore who could say an s. The children thought he was hissing at them.'],
    [592, 'tekOru', 'A ferryman. He sang it on the last crossing, and then had to wake people up to get off.', 1],
    [618, 'lukIra', 'Remembered boats at the end of the street. By then it was grass, and the water was an hour’s walk away.'],
    [644, 'yadIma', 'Said daura for a boat coming in and daura for a lamp going out. You could tell from the rest of the sentence.'],
    [670, 'malUte', 'There were no boats to count. From the bed she could see the whole street, and the lamps going out one by one.'],
    [694, 'nubEli', 'Thought it was a cheerful tune. Nobody had told her about the part that goes underneath.'],
    [721, 'harEnu', 'Had a cold the whole winter that she taught it. Her grandson says that is why they talk like that.'],
    [762, 'pirAne', 'Sang it through a wall to a child with the fever, because she was not allowed in.'],
    [783, 'hulEra', 'Was the child behind the wall. All her life she sang it a little too loudly.'],
    [805, 'namOdi', 'Lived when the words for salt and goose became the same word. There was at least one bad soup.'],
    [828, 'betUli', 'Was paid to sing it to a rich man’s baby in the town, and sent the money home to her own.'],
    [853, 'hadOsi', 'Was the rich man’s baby. He sang it to his daughter himself, and people remarked on it.', 1],
    [877, 'tilIma', 'Could remember only the first line and the counting. She asked three neighbours for the rest, and they disagreed.'],
    [902, 'sohEri', 'Timed eggs by it. Twice through for soft, three times for hard.'],
    [926, 'wesOma', 'Stopped singing the year her son left. Started again when he came home with a baby and no explanation.'],
    [951, 'mosAne', 'Never put out the last lamp until everyone was in. If you asked, she said it was for Grandmother.'],
    [975, 'lidAku', 'Has outlived her husband, her brother and both of the people who said she sang flat.'],
    [998, 'dosIra', 'Lets the room over the salt store to people passing through. The walls are thin.'],
  ];
  const mk = (rows, branch, off) => rows.map(([year, name, says, male, name2], i) => ({ n: off + i, year, name, name2, says, male: !!male, branch }));
  LD.SINGERS = { both: mk(shared, 'both', 1), hill: mk(hill, 'hill', 17), shore: mk(shore, 'shore', 17) };

  // Things that happened to the song which no sound law did. at = singer number.
  // put: [line, slot, new word id]; sense: {line: english}; slots: which words the note belongs to
  LD.EVENTS = [
    { branch: 'both', at: 6, means: 'its goose', kind: 'misheard', slots: [[1, 2]], put: [[1, 2, 'itsgoose']], sense: { 1: 'and left its goose on the door.' },
      note: 'Misheard. Siruna, “its salt”, and sirona, “its goose”, are one vowel apart.' },
    { branch: 'both', at: 7, means: 'its salt', kind: 'mended', slots: [[1, 2]], put: [[1, 2, 'itssalt']], sense: { 1: 'and left its salt on the door.' },
      note: 'Mended. The goose lasted one lifetime.' },

    { branch: 'hill', at: 18, means: 'fog', kind: 'new meaning', slots: [[0, 3], [5, 3]], sense: { 0: 'Sleep, my small one. The fog has gone out', 5: 'Sleep, sleep. The fog comes home.' },
      note: 'New meaning. Nobody up here has seen the sea, but something white fills the valley and goes out again. Pelaru is fog now.' },
    { branch: 'hill', at: 19, means: 'frost', kind: 'new meaning', slots: [[1, 2]], sense: { 1: 'and left its frost on the door.' },
      note: 'New meaning. What fog leaves on a door is not salt. In the song, siruna is frost.' },
    { branch: 'hill', at: 23, means: 'a girl’s name', kind: 'misheard', slots: [[0, 1]], sense: { 0: 'Sleep, Tilim. The fog has gone out' },
      note: 'Misheard. Tilim, “my small one”, had stopped being a word anyone used, so it became somebody.' },
    { branch: 'hill', at: 25, means: 'one', kind: 'borrowed', slots: [[4, 0], [4, 3]], put: [[4, 0, 'shan'], [4, 3, 'shan']],
      note: 'Borrowed. Shan, “one”, came with the needles. No home-made hill word has an sh in it.' },
    { branch: 'hill', at: 26, means: 'nobody knows', kind: 'forgotten', slots: [[3, 0], [3, 1], [3, 2], [3, 3]], sense: { 3: '(that’s just how it goes)' },
      note: 'Forgotten. Everybody counts in the traders’ numbers now. The old ones are left in one line of one song.' },
    { branch: 'hill', at: 27, means: 'ewes', kind: 'misheard', slots: [[2, 1]], put: [[2, 1, 'ewes']], sense: { 2: 'I count the ewes as they come in:' },
      note: 'Two words met. Lomi, lamps, and lumi, ewes, have both worn down to löm. Only one of them still made sense.' },
    { branch: 'hill', at: 29, means: 'lame', kind: 'new meaning', slots: [[4, 1]], sense: { 4: 'One is lame. Every night, one.' },
      note: 'New meaning. Nel was “slow”. Said of a ewe, it is “lame”.' },
    { branch: 'hill', at: 34, means: 'always', kind: 'new meaning', slots: [[4, 2]], sense: { 4: 'One is lame. There is always one.' },
      note: 'New meaning. Yalüch, “every night”, has loosened into “always”.' },
    { branch: 'hill', at: 36, means: 'sleepy', kind: 'new meaning', slots: [[3, 0], [3, 1], [3, 2], [3, 3]], join: true, sense: { 3: 'sleepy, and something or other.' },
      note: 'New word. Im, seth was “one, two”. Said to enough drowsy children, imseth means “sleepy”.' },

    { branch: 'shore', at: 18, means: 'hummed, not said', kind: 'not said', slots: [[0, 3], [5, 3]], put: [[0, 3, 'hum'], [5, 3, 'hum']], sense: { 0: 'Sleep, my small one. The … has gone out', 5: 'Sleep, sleep. The … comes home.' },
      note: 'Not said. After the drownings the word was bad luck, so there is a hum where the sea was.' },
    { branch: 'shore', at: 19, means: 'the old mother', kind: 'replaced', slots: [[0, 3], [5, 3]], put: [[0, 3, 'oldmother'], [5, 3, 'oldmother']],
      sense: { 0: 'Sleep, my small one. The old mother has gone out', 1: 'and left her salt on the door.', 5: 'Sleep, sleep. The old mother comes home.' },
      note: 'Replaced. Ama begu, “old mother”, is a polite way round the sea’s real name.' },
    { branch: 'shore', at: 20, means: 'Grandmother', kind: 'new meaning', slots: [[0, 3], [5, 3]], put: [[0, 3, 'grandmother'], [5, 3, 'grandmother']],
      sense: { 0: 'Sleep, my small one. Grandmother has gone out', 5: 'Sleep, sleep. Grandmother comes home.' },
      note: 'New meaning. The two words became one, and people forgot that it had ever meant the sea.' },
    { branch: 'shore', at: 27, means: 'going dark', kind: 'misheard', slots: [[2, 2]], put: [[2, 2, 'dimming']], sense: { 2: 'I count the lamps as they go dark:' },
      note: 'Two words met. Dagura, coming in, and daura, going dark, are both daura now. With no boats left, only one made sense.' },
    { branch: 'shore', at: 31, means: 'windows', kind: 'new meaning', slots: [[2, 1]], sense: { 2: 'I count the windows going dark:' },
      note: 'New meaning. From the bed, a lamp and a lit window are the same thing, and lome is what people call windows now.' },
  ];
}
if (typeof module !== 'undefined') module.exports = LD;
