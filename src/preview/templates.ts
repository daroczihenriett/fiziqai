/** Parts that can be inserted into a lesson, in menu order */
export const templates = {
  text: {label: 'Szöveg', markdown: 'Ide írd a szöveget.'},
  heading: {label: 'Alcím', markdown: '## Új alcím'},
  theorem: {label: 'Tétel', markdown: ':::theorem[A tétel neve]\nA tétel szövege.\n:::'},
  example: {
    label: 'Szemléletes példa',
    markdown: ':::example[A példa címe]\nA példa szövege.\n:::',
  },
  experiment: {
    label: 'Kísérlet',
    markdown: ':::experiment[A kísérlet címe]\n1. Első lépés\n2. Második lépés\n:::',
  },
  exercise: {
    label: 'Feladat megoldással',
    markdown:
      ':::exercise[A feladat címe]\nA feladat szövege.\n:::\n\n:::solution\n1. **Adatok:** …\n2. **Számolás:** …\n3. **Válasz:** …\n:::',
  },
  question: {
    label: 'Kérdés',
    markdown:
      ':::question\nA kérdés szövege?\n\n- [x] helyes válasz\n- [ ] rossz válasz\n- [ ] rossz válasz\n\nMagyarázat, ami a helyes válasz után jelenik meg.\n:::',
  },
  chart: {
    label: 'Grafikon',
    markdown:
      ':::chart[A grafikon címe]\n| t (s) | s (m) |\n| --- | --- |\n| 0 | 0 |\n| 1 | 2 |\n| 2 | 4 |\n:::',
  },
  simulation: {label: 'Szimuláció', markdown: '::simulation[]'},
  picture: {label: 'Kép', markdown: '![]()'},
  video: {label: 'YouTube vagy PhET', markdown: '[A videó címe]()'},
  extra: {
    label: 'Kiegészítés',
    markdown: ':::extra[A kiegészítés címe]\nLenyitható, haladó részlet.\n:::',
  },
  note: {label: '📝 Megjegyzés', markdown: ':::note\nÍrd ide, min kell még dolgozni.\n:::'},
};

export type TemplateName = keyof typeof templates;
