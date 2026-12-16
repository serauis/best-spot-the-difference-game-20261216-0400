// difference-catalog.js — the six rooms of Grandma's house, every hidden difference
// (position, radius, kind), and the memory line each find unlocks. Pure data, no drawing.
export const PANEL_W = 560;
export const PANEL_H = 420;

const d = (id, x, y, r, kind, label, memory) => ({ id, x, y, r, kind, label, memory });

export const SCENES = [
  {
    id: 'kitchen', title: 'Room 1 · Grandma’s Kitchen', time: 150, hints: 3,
    intro: 'The house is sold on Sunday. Before the movers come, put every memory back where it belongs — start with the kitchen.',
    differences: [
      d('cat', 412, 362, 34, 'missing', 'Miso the cat has vanished', 'Miso always slept by the stove, exactly where the sun landed.'),
      d('kettle', 196, 208, 30, 'color', 'The kettle changed colour', 'The red kettle whistled in B-flat. Grandma sang along, off-key.'),
      d('jars', 452, 92, 30, 'count', 'A jam jar is gone from the shelf', 'Four jars of plum jam: one for each grandchild, never three.'),
      d('clock', 292, 66, 28, 'text', 'The kitchen clock tells another time', 'That clock ran ten minutes fast so nobody missed the bus.'),
      d('flowers', 306, 282, 30, 'color', 'The table flowers changed colour', 'She cut fresh zinnias every Friday, orange as traffic cones.'),
    ],
  },
  {
    id: 'garden', title: 'Room 2 · The Garden', time: 160, hints: 3,
    intro: 'Outside, the garden she planted the year you were born is still arguing with the weeds.',
    differences: [
      d('sunflower', 92, 150, 34, 'missing', 'A sunflower is missing', 'The tall sunflower was planted for your first day of school.'),
      d('birdhouse', 462, 108, 30, 'color', 'The birdhouse roof changed colour', 'Grandpa painted that roof blue the summer the swallows came.'),
      d('apples', 330, 128, 34, 'count', 'Apples vanished from the tree', 'She counted the apples every August and lied about the number.'),
      d('watering', 168, 336, 32, 'moved', 'The watering can moved', 'The can lived by the tomatoes. Always by the tomatoes.'),
      d('butterfly', 252, 196, 26, 'added', 'A butterfly appeared', '“A visitor,” she’d say, whenever a butterfly landed.'),
      d('fence', 500, 300, 30, 'pattern', 'A fence board lost its stripes', 'You painted those stripes aged seven. She never repainted them.'),
    ],
  },
  {
    id: 'piano', title: 'Room 3 · The Piano Room', time: 170, hints: 3,
    intro: 'Every Sunday the piano room smelled of tea and somebody practising scales badly.',
    differences: [
      d('candles', 118, 168, 30, 'count', 'A candle is missing from the piano', 'Three candles for three verses of the birthday song.'),
      d('photo', 452, 96, 32, 'missing', 'The wedding photo is gone', '1958. She is laughing at something outside the frame.'),
      d('metronome', 356, 176, 26, 'moved', 'The metronome slid along the piano', 'It ticked at 72, because 60 was “for cowards”.'),
      d('curtain', 70, 120, 34, 'pattern', 'The curtain lost its dots', 'Polka-dot curtains: her one act of interior-design rebellion.'),
      d('teacup', 238, 330, 28, 'color', 'The teacup changed colour', 'The green cup was for guests. The chipped one was hers.'),
      d('books', 496, 250, 30, 'count', 'Books vanished from the shelf', 'Hymn books, cookbooks, and one scandalous novel, hidden.'),
      d('lamp', 168, 250, 30, 'lit', 'The lamp went out', 'She read under that lamp until the print got “too small”.'),
    ],
  },
  {
    id: 'attic', title: 'Room 4 · The Attic', time: 180, hints: 2,
    intro: 'The attic keeps what the house could not say out loud: trunks, toys, and forty years of string.',
    differences: [
      d('kite', 110, 110, 34, 'missing', 'The kite is gone', 'The kite that took the roof tiles with it, Easter 1994.'),
      d('trunk', 300, 330, 36, 'open', 'The trunk lid opened', 'Inside: letters tied with the good ribbon, not the string.'),
      d('globe', 462, 170, 32, 'color', 'The globe’s oceans changed colour', 'She spun it and promised to visit wherever her finger landed.'),
      d('boxes', 203, 359, 30, 'count', 'A storage box vanished', '“Misc.”, “Misc. 2”, and “Misc. — DO NOT OPEN”.'),
      d('window', 292, 92, 32, 'added', 'A moon appeared in the round window', 'From here she watched storms roll over the whole street.'),
      d('rocking', 452, 322, 34, 'moved', 'The rocking horse moved', 'Four grandchildren, one horse, zero injuries. A miracle.'),
      d('hat', 210, 196, 28, 'color', 'The hat on the stand changed colour', 'The purple hat was for funerals and for showing off.'),
      d('sign', 392, 84, 30, 'text', 'The attic sign changed its words', 'Her handwriting: “ATTIC — mind the beam, mind your manners.”'),
    ],
  },
  {
    id: 'porch', title: 'Room 5 · The Porch at Dusk', time: 190, hints: 2,
    intro: 'Dusk on the porch: two chairs, one radio, and the street performing its evening show.',
    differences: [
      d('lanterns', 154, 173, 30, 'count', 'A paper lantern is missing', 'Lanterns from the street party she refused to take down.'),
      d('radio', 452, 266, 30, 'text', 'The radio dial moved', 'The dial lived on the station that played the old songs.'),
      d('chair', 150, 300, 36, 'missing', 'Grandpa’s chair is gone', 'His chair faced the gate, so he could wave at everyone.'),
      d('moon', 492, 70, 28, 'size', 'The moon grew', '“Same moon,” she said, “wherever you end up living.”'),
      d('cat2', 330, 356, 30, 'added', 'Miso appeared on the steps', 'Miso followed the smell of supper like a small grey train.'),
      d('plant', 500, 330, 30, 'color', 'The porch plant’s pot changed colour', 'That geranium survived three winters and one football.'),
      d('stars', 250, 66, 30, 'count', 'Stars vanished from the sky', 'She knew three constellations and invented the rest.'),
      d('bike', 84, 356, 34, 'moved', 'The bicycle rolled away', 'The bike with the bell that announced you two streets early.'),
      d('door', 292, 210, 32, 'open', 'The front door opened', 'The door was never locked before nine. Never.'),
    ],
  },
  {
    id: 'bedroom', title: 'Room 6 · Grandma’s Bedroom', time: 210, hints: 2,
    intro: 'The last room. On the dresser, an envelope with your name on it, in her handwriting.',
    differences: [
      d('quilt', 210, 300, 40, 'pattern', 'The quilt lost a patch', 'Every patch is a dress she wore. The blue one is the wedding.'),
      d('letter', 448, 238, 28, 'added', 'A letter appeared on the dresser', '“For the one who notices things,” the envelope says.'),
      d('mirror', 448, 110, 34, 'missing', 'Her reflection-side photo vanished', 'A photo tucked in the mirror: Grandpa, aged nineteen, grinning.'),
      d('slippers', 120, 378, 30, 'moved', 'The slippers moved', 'Slippers placed ready for morning, toes pointing at the day.'),
      d('vase', 356, 238, 26, 'color', 'The dresser vase changed colour', 'The vase held whatever the garden was showing off that week.'),
      d('curtain2', 84, 120, 32, 'pattern', 'The bedroom curtain lost its stripes', 'Stripes she sewed herself, slightly crooked, entirely proud.'),
      d('books2', 502, 326, 28, 'count', 'Bedside books vanished', 'One novel, one psalm book, one seed catalogue. In that order.'),
      d('clock2', 292, 70, 26, 'text', 'The bedroom clock changed', 'This clock ran ten minutes slow, “to make mornings kinder”.'),
      d('plant2', 516, 120, 28, 'size', 'The window plant shrank', 'The plant she talked to. It clearly worked.'),
      d('rug', 292, 384, 36, 'color', 'The rug changed colour', 'The rug where you built blanket forts and lost chess, badly.'),
    ],
  },
];

export const FINALE_LINES = [
  '“If you found all of this,” the letter says, “you were paying attention.”',
  '“A house is just the differences you remember. Keep noticing.”',
  'You call the estate agent from the porch. The sign comes down before dusk.',
];
