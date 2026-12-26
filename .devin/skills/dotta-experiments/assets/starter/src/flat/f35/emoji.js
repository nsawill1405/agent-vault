// Small pictures for the speech bubbles, in the same pixels as everything else. A line gets the one that fits what is said, see RULES; a new one is a grid and a rule.
const INK = { k: '#1a1208', y: '#ffd23e', o: '#f0932b', w: '#ffffff', r: '#f0463c', d: '#8a1f22', b: '#6ec3ff', B: '#2f7fd0', g: '#8d9aa6', G: '#5b6772', l: '#cfd9e0', v: '#8bd450', V: '#4c8f2c', n: '#a8622d', N: '#6b3a1a', p: '#ff8fa8', c: '#fff0b8' };
const FACE = ['....yyyy....', '..yyyyyyyy..', '.yyyyyyyyyy.', '.yyyyyyyyyy.', 'yyyyyyyyyyyy', 'yyyyyyyyyyyy', 'yyyyyyyyyyyy', 'yyyyyyyyyyyo', '.yyyyyyyyyo.', '.yyyyyyyyoo.', '..yyyyyooo..', '....oooo....'];
const face = (marks) => { const g = FACE.map((r) => [...r]); for (const [x, y, s] of marks) [...s].forEach((c, i) => { if (c !== ' ') g[y][x + i] = c; }); return g.map((r) => r.join('')); };
const ART = {
  grin: face([[3, 4, 'kk  kk'], [3, 5, 'kk  kk'], [2, 7, 'kwwwwwwk'], [3, 8, 'kwwwwk'], [4, 9, 'kkkk']]),
  laugh: face([[2, 3, 'k      k'], [3, 4, 'kk  kk'], [2, 5, 'k      k'], [0, 5, 'bb'], [0, 6, 'bb'], [10, 5, 'bb'], [10, 6, 'bb'], [2, 7, 'kwwwwwwk'], [3, 8, 'krrrrk'], [4, 9, 'kkkk']]),
  cool: face([[1, 3, 'kkkkkkkkkk'], [1, 4, 'kkwkkkkwkk'], [2, 5, 'kkk  kkk'], [8, 8, 'k'], [4, 9, 'kkkk']]),
  scared: face([[2, 3, 'www  www'], [2, 4, 'wkw  wkw'], [2, 5, 'www  www'], [4, 7, 'kkkk'], [4, 8, 'kddk'], [4, 9, 'kddk'], [5, 10, 'kk'], [1, 1, 'BB'], [1, 2, 'bbb']]),
  wink: face([[3, 4, 'kk'], [3, 5, 'kk'], [7, 5, 'kkk'], [8, 7, 'k'], [3, 8, 'kkkkk']]),
  flat: face([[2, 4, 'kkk  kkk'], [3, 5, 'kk  kk'], [3, 8, 'kkkkkk']]),
  dizzy: face([[2, 3, 'k k  k k'], [3, 4, 'k    k'], [2, 5, 'k k  k k'], [3, 8, 'kk  kk'], [2, 9, 'k  kk  k']]),
  yum: face([[3, 4, 'kk  kk'], [2, 5, 'k      k'], [2, 7, 'kkkkkkkk'], [6, 8, 'rrr'], [6, 9, 'rpr'], [7, 10, 'r']]),
  boom: ['.....o......', '..o..oo..o..', '..oo.oyo.oo.', '...oyyyyoo..', '.ooyywwyyo..', 'ooyywwwwyyoo', '..oywwwwyyo.', '.ooyywwyyooo', '..oyyyyyyo..', '.oo.oyyo.oo.', '.o...oo...o.', '.....o......'],
  missile: ['.........rrr', '........rrrr', '.......lwrrr', '......lwwlr.', '..gg.lwwwg..', '.gGGlwwwg...', '.gGlwwwg....', '...wwwgGg...', '..oogg.GGg..', '.oyyo..gg...', 'oyyo........', 'ooo.........'],
  flame: ['.....o......', '....oo......', '....ooo..o..', '...oooo.oo..', '..ooyoooooo.', '.ooyyyooooo.', '.ooyyyyyooo.', 'ooyyccyyyooo', 'ooyccccyyooo', '.oycwwccyoo.', '..oycwwcoo..', '....oooo....'],
  spark: ['.....y......', '.....y......', '....yyy.....', '....ycy...b.', '.yyyccc....b', 'yyccwwccyybb', '.yyyccc....b', '....ycy...b.', '....yyy.....', '.b...y......', 'bbb..y......', '.b..........'],
  cloud: ['............', '............', '....www.....', '...wwwwww...', '.wwwwwwwww..', 'wwwwwwwwwww.', 'wwwwwwwwwwww', 'llwwwwwwwwll', '.llllllllll.', '............', '............', '............'],
  target: ['...rrrrrr...', '..rwwwwwwr..', '.rwwrrrrwwr.', 'rwwrwwwwrwwr', 'rwrwwrrwwrwr', 'rwrwrrrrwrwr', 'rwrwrrrrwrwr', 'rwrwwrrwwrwr', 'rwwrwwwwrwwr', '.rwwrrrrwwr.', '..rwwwwwwr..', '...rrrrrr...'],
  eyes: ['............', '.lll....lll.', 'lwwwl..lwwwl', 'lwwwl..lwwwl', 'lwwwl..lwwwl', 'lkkwl..lkkwl', 'lkkwl..lkkwl', 'lkkwl..lkkwl', 'lwwwl..lwwwl', '.lll....lll.', '............', '............'],
  burger: ['............', '...oooooo...', '..ocoococoo.', '.oooocoooco.', '.oooooooooo.', '.vvvvvvvvvv.', 'vVvyyvVyyvVv', '.NNNNNNNNNN.', '.nNNNNNNNNn.', '.oooooooooo.', '..oooooooo..', '............'],
  coffee: ['...l..l.....', '..l..l......', '...l..l.....', '............', '.wwwwwwww...', '.wNNNNNNwww.', '.wNNNNNNw.w.', '.wwwwwwww.w.', '.wwwwwwwwww.', '.lwwwwwwl...', '..llllll....', '............'],
  thumb: ['.....yy.....', '....yyo.....', '....yyo.....', '...yyyo.....', '..yyyyyyyy..', 'bbyyyyyyyyo.', 'bByyyyyyyo..', 'bByyyyyyyyo.', 'bByyyyyyyo..', 'bbyyyyyyyo..', '..yyyyyoo...', '............'],
  bomb: ['.......oo.y.', '......G..y.y', '.....G....y.', '...GGGG.....', '..GGGGGG....', '.GGlGGGGG...', '.GlGGGGGG...', '.GGGGGGGG...', '.GGGGGGGG...', '..GGGGGG....', '...GGGG.....', '............'],
  fuel: ['............', '.rrrrrr.....', '.rwwwwr.r...', '.rwwwwr..r..', '.rwwwwr..rr.', '.rrrrrr..r..', '.rrrrrrr.r..', '.rrddrr.r.r.', '.rrddrr.r.r.', '.rrrrrr..r..', 'dddddddd....', '............'],
  arrow: ['.....vv.....', '....vvvv....', '...vvvvvv...', '..vvvvvvvv..', '.vvvvvvvvvv.', '...VvvvvV...', '....vvvv....', '....vvvv....', '....vvvv....', '....vvvv....', '....VVVV....', '............'],
  heart: ['............', '..rrr..rrr..', '.rpprrrrrrr.', '.rprrrrrrrr.', '.rrrrrrrrrr.', '.rrrrrrrrrd.', '..rrrrrrrd..', '...rrrrrd...', '....rrrd....', '.....rd.....', '............', '............'],
};
const RULES = [
  [/hungry|lunch/i, 'burger'], [/dinner/i, 'yum'], [/coffee/i, 'coffee'], [/not a no|only the best part/i, 'laugh'], [/improvement|show-off|it was not|we all saw/i, 'flat'], [/so does the pilot/i, 'dizzy'], [/my own nose|can not see a thing|milk/i, 'dizzy'], [/looks|for the camera|still got it|smooth|perform/i, 'cool'], [/miss me|did i miss/i, 'wink'], [/heading home|heart rate/i, 'heart'], [/nice shooting/i, 'thumb'],
  [/shooting|missiles?!|missile[s ].*(behind|ahead)|inbound|smoke in the air/i, 'scared'], [/fox|big one|cruise|again!|long rifle|from the bay/i, 'missile'], [/bombs away|rifle|pickle|ground target|bridge/i, 'bomb'], [/up we go|going high|everybody up|climbing|over the top/i, 'arrow'], [/splash|boom|impact|direct hit|that was mine|biggest/i, 'boom'], [/lock/i, 'target'], [/flares/i, 'spark'], [/guns/i, 'flame'], [/cloud|clear again|sky/i, 'cloud'], [/contact|tally|bandit|did you see|crossing|coming under/i, 'eyes'], [/fuel|tanks|race|six point|lighter/i, 'fuel'], [/loadout|hang something/i, 'missile'], [/target down|got him/i, 'boom'], [/lost him/i, 'flat'], [/f-16|ten minutes|seven out/i, 'flat'], [/trouble|got old|never gets|still in one/i, 'cool'], [/on the ground/i, 'wink'], [/missed us/i, 'laugh'], [/wing|wedge|places|switch/i, 'thumb'], [/dead ahead/i, 'scared'], [/one each|everybody takes/i, 'target'], [/hold on|break|hard turn|going around/i, 'flame'], [/too close|scared/i, 'scared'], [/nice|good|clean|green|form|home positions|line|stack|tight|quiet|calm/i, 'thumb'], [/engine|flap|what she can do|watch/i, 'grin'],
];
export const fits = (text) => RULES.find(([r]) => r.test(text))?.[1] || null;
const done = {};
export const draw = (name) => done[name] ||= `<svg viewBox="0 0 12 12" width="24" height="24" shape-rendering="crispEdges" aria-hidden="true">${Object.entries(ART[name].reduce((by, r, y) => { [...r].forEach((c, x) => { if (c !== '.') by[c] = (by[c] || '') + `M${x} ${y}h1v1h-1z`; }); return by; }, {})).map(([c, d]) => `<path fill="${INK[c]}" d="${d}"/>`).join('')}</svg>`;
export const names = Object.keys(ART);
