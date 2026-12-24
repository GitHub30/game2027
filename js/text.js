// Every word in the game, in Japanese and English.

import { sayMetres, hours, believed } from './core.js';

const ja = {
  lang: 'ja',
  title: '尾ひれ', tagline: 'ばれない程度に、盛るゲーム。',
  start: 'はなしを はじめる', resume: 'つづきから', restart: 'はじめから', other: 'English',
  friend: L => `ともだちの じいちゃんは、${L}の 魚を にがしたらしい。`,
  tap: 'タップで つぎへ', soundOn: '音を出す', soundOff: '音を消す', menu: 'メニュー', backToTitle: 'タイトルへ もどる', close: 'とじる',
  sound: 'おと あり推奨', credits: 'つかった フォント', plus: p => `＋${p}%`, times: x => `×${x}`, plusN: n => `＋${n}人`, sameTag: 'おなじ', minus: p => `−${p}%`, minusN: n => `−${n}人`,

  len: m => { const { n, u } = sayMetres(m); return n + { cm: 'センチ', m: 'メートル', km: 'キロ' }[u]; },
  dur: s => { const h = hours(s), d = Math.floor(h / 24); if (h < 1) return '30分'; if (d) return `${d}日と${Math.round(h - d * 24)}時間`; return `${Math.floor(h)}時間${h % 1 ? '半' : ''}`; },
  ppl: n => `${n}人`,

  prologue: ['あの夏、じいちゃんは\n魚を 一匹、にがした。', '二十センチの、ちいさな 魚だった。', 'あなたは、じいちゃん。', '今夜から 毎晩、\nその魚の 話をする。'],
  summer: ['5さいの なつ', '7さいの なつ', '9さいの なつ', '12歳の 夏', '15歳の 夏', '28歳の 夏'],
  mark: a => (a < 12 ? `${a}さい` : `${a}歳`),
  night: ['一日目の夜', '二日目の夜', '三日目の夜', '四日目の夜'],
  date: d => `8月${d}日`,
  pillar: [
    ['孫が、とまりに きた。'],
    ['背が、のびた。', '一年ぶりで、こまかいことは\nもう おぼえていないらしい。'],
    ['また のびた。', 'なんでも 聞きたがる。'],
    ['すこし、うたがいぶかく なった。'],
    ['じいちゃんの 背を、こした。', 'スマホから、目を あげない。'],
  ],
  hint: { L: '横に ひろげて、はなす', H: '上に のばして、はなす', T: '押しつづけて、はなす', N: 'ひとりずつ、トントン', free: 'すきなだけ、ひろげる' },
  keys: { L: '左右の キーで ひろげて、Enter', H: '上下の キーで のばして、Enter', T: 'スペースを 押しつづけて、はなす', N: 'スペースを 人数ぶん、トントン', free: '右の キーを、押しつづける' },
  rule: ['ちょっとずつなら、ばれない。', 'きのう 言ったことは、\nおぼえておくこと。'],
  caughtRule: ['盛りすぎると、ばれる。', 'ホタルが ぜんぶ 飛んでいったら、\n孫は もう 寝てしまう。'],
  marks: { prev: 'きのう', prevYear: 'きょねん', prevTrue: 'ほんとう', prevGuess: 'まごの予想', limit: 'ばれる' },

  ask: {
    L: [
      ['じいちゃん、にがした さかな、\nどれくらい おっきかった？', 'さかなの はなし、もういっかい！\nどれくらいだった？', 'きょうも さかな！ どれくらい？', 'あした かえるから、\nさいごに もういっかい！'],
      ['ねえ、あの さかな、\nどれくらい 大きかったんだっけ？', 'さかな、どれくらいだった？', '大きさは？'],
      ['じいちゃん、あの魚、\n何メートルだっけ？', '大きさは？', 'で、大きさは けっきょく？'],
      ['で、魚は どれくらいだったの？', '長さは？', '長さ、もういっかい 言って'],
      ['……で、何メートルだっけ', '……長さは'],
    ],
    H: [null,
      ['その さかな、ジャンプした？\nこれくらい？', 'どこまで とんだ？', 'ジャンプは？'],
      ['どのくらい 高く とんだっけ？', 'ジャンプは どこまで とどいた？', 'どこまで とんだ？'],
      ['高さは？', 'どこまで 跳んだ？', '跳んだ高さは？'],
      ['跳んだ高さは', '……ジャンプは'],
    ],
    T: [null, null,
      ['どれくらい たたかったの？\nこれくらい？', 'どれくらい ねばった？', 'たたかった時間は？'],
      ['何時間 たたかったんだっけ？', '時間は？'],
      ['何時間 ねばったの'],
    ],
    N: [null, null, null,
      ['ひとりで 引っぱったの？\nばあちゃんと ポチも いた？', '何人で 引っぱったんだっけ？', 'ぜんぶで 何人？'],
      ['何人がかり だっけ', '……人数は'],
    ],
  },
  more: { H: 'いやいや、もっとじゃ', T: 'なんの、もっと 長かった', N: 'いやいや、もっと おった' },
  lastYear: ['去年は たしか、これくらいじゃった', 'こっちは、これくらい'],

  ok: [
    ['おっきい！', 'すごーい！', 'へえーっ！'],
    ['すごい！', 'かっこいい！', 'いいなあ！'],
    ['すげえ！', 'やばいね、それ', 'まじで！'],
    ['へえ、すごいじゃん', 'ふうん、やるね', 'なかなかだね'],
    ['へえ', '……ふうん', 'すごいね'],
  ],
  edge: [
    ['おっっっきーーい！！', 'すっごーーーい！！'],
    ['えーっ！？ すごすぎ！！', 'うそみたい！！'],
    ['……まじか！！', 'ぎりぎり しんじる！！'],
    ['……ほんとに？ ……まあ、いいか', '……じいちゃん、すごすぎない？'],
    ['……ふっ', '……それは、すごいね'],
  ],
  same: [
    ['うん、しってる！', 'きのうと おなじだ'],
    ['うん、いっしょだね', 'しってるー'],
    ['うん、それは 聞いた', 'だよね'],
    ['はいはい、いつもの', '変わらないね'],
    ['知ってる', 'うん'],
  ],
  over: [
    ['うそだあ！\nそんなに おっきくなかったよ！', 'えー？ きのうと ちがう！', 'きゅうに おっきくなった！'],
    ['えー？ きのうは\nそんなじゃ なかったよ', 'じいちゃん、それは うそでしょ', 'おおげさ！'],
    ['じいちゃん、盛ってない？', '急に ふえたね', 'それは ないわ'],
    ['いや、さすがに ふえすぎ', 'いま、盛ったよね', '盛った 盛った'],
    ['盛りすぎ', 'はい、うそ', 'いやいや'],
  ],
  overYear: [null, 'きょねんと ぜんぜん ちがうよ！', '去年と ちがいすぎ！', '一年で 育ちすぎでしょ', 'さすがに 去年と 違いすぎ'],
  overGuess: 'えー、それは うそでしょ',
  under: [
    ['あれ？ ちっちゃく なってる！', 'きのうの ほうが おっきかった！'],
    ['あれ、へってるよ？', 'きのうより ちいさくない？'],
    ['じいちゃん、へってる', 'きのうの ほうが すごかったよ'],
    ['縮んでない？', 'へってるけど'],
    ['縮んでる', '減ってる'],
  ],
  crowd: 'さいごの ほう、\n人間じゃ ないよね？',
  oops: ['お、おう。そうじゃった、そうじゃった', 'む、むかしの ことじゃからな', 'おっと。きのうと おなじじゃった', '……年を とると いかんのう', 'これは 一本 とられた'],
  bed: ['もう ねる！', 'もう いいよ。おやすみ！', 'はいはい、おやすみ', 'もう 寝るね', '……おやすみ'],
  noMore: 'その夏、話の つづきは なかった。',
  secret: [
    [['kid', 'かきかき……'], ['gp', 'なにを 書いとるんじゃ？'], ['kid', 'ひみつ！']],
    [['gp', 'また なにか 書いとるのう'], ['kid', 'えへへ。しゅくだい']],
    [['gp', '宿題か？'], ['kid', '……まあ、そんなとこ']],
    [['gp', 'まだ 書いとるのか'], ['kid', 'べつに。ひまだから']],
    [['gp', 'もう 書かんのか、あれ'], ['kid', '……なんのこと？']],
  ],
  home: ['孫は、帰っていった。', '八月が、おわった。', '夏は、いつも みじかい。', '来年は もう 来ないかも、と 言っていた。', '「じゃあね」と 言って、\n手だけ ふって 帰った。'],
  grew: (a, b) => `魚は ${a}から ${b}に 育った。`,

  empty: ['つぎの夏、孫は 来なかった。', 'そのつぎの夏も。', '聞く人が いないと、\n魚は 大きくならない。'],
  years: '十三年。',
  last: [['kid', 'ただいま、じいちゃん'], ['gp', '……おお。よう 来た'], ['kid', 'ねえ。あの魚の 話、して'], ['gp', '……魚？'], ['kid', 'うん。にがした魚。\nどれくらい 大きかった？']],
  truth: 'ほんとうは、これくらいじゃが……',
  scale: [
    [2.3, '学校より 大きかった', 'うん'],
    [3.9, '山より 大きかった', 'うん'],
    [6.2, '日本より 大きかった', 'うん。それで？'],
    [7.4, '地球より 大きかった', 'うん'],
    [8.9, '月まで とどいた', '……うん'],
    [11.6, '太陽の、もっと むこうまで', 'うん。見えるよ'],
    [16.6, '星から 星まで あった', '……うん'],
    [21.2, '天の川より 大きかった', 'うん'],
    [26.2, '宇宙に、はいらんかった', '……うん'],
  ],
  nudge: ['……それだけ？', '……もっと、おっきかったでしょ', '……まだ、もっと'],
  thisBig: '……これくらいじゃ。',
  answer: ['うん。', '……おっきかったね。'],

  epilogue: ['つぎの年、じいちゃんの 家を\nかたづけた。', '押し入れの 奥から、\n古い ノートが 出てきた。'],
  cover: ['なつやすみ', 'かんさつにっき', 'じいちゃんの さかな'],
  lastPage: line => ({ head: '8月15日　はれ', body: ['十三年ぶりに、はかった。', 'じいちゃんの さかなは、', `${line}。`, '新記録。'] }),
  note: 'なんじゃ。\nぜんぶ ばれとったか。',
  noteBy: 'じい',
  stuck: 'さいしょの 一枚が、\nクレヨンで 表紙に くっついていた。', peel: 'ぺりっ',
  first: { head: '8がつ 1にち　はれ', body: ['じいちゃんと つりに いった。', 'さかなが つれたけど、にげちゃった。', '20センチくらいの ちいさい さかな。', 'じいちゃんが しょんぼり してたから、', '「おっきかったね！」って いった。', 'そしたら、じいちゃんが わらった。'] },
  proverb: 'にがした魚は、大きい。',

  end: { head: 'じいちゃんの にがした魚', L: '全長', H: '跳んだ高さ', T: 'たたかった時間', N: '引っぱった人数', nights: n => `${n}夜ぶんの 話`, best: '自己ベスト', diary: '観察日記を よむ', share: 'この話を ひろめる', again: 'もういちど 話す', copied: 'コピーしました', graph: 'さかなの せいちょう' },
  share: v => `じいちゃんの にがした魚は、全長${ja.len(v.L)}。${ja.len(v.H)}の高さまで跳び、${ja.dur(v.T)}たたかい、${ja.ppl(v.N)}で引っぱっても、にげられた。 #尾ひれ`,
  diaryNav: { prev: 'まえ', next: 'つぎ', close: 'とじる' },
};

const en = {
  lang: 'en',
  title: 'Tall Tail', tagline: 'Stretch the truth. Just not too far.',
  start: 'Begin the story', resume: 'Continue', restart: 'Start over', other: '日本語',
  friend: L => `Word is your friend’s grandpa lost a fish ${L} long.`,
  tap: 'Tap to go on', soundOn: 'Turn sound on', soundOff: 'Turn sound off', menu: 'Menu', backToTitle: 'Back to title', close: 'Close',
  sound: 'Best with sound', credits: 'Fonts', plus: p => `+${p}%`, times: x => `×${x}`, plusN: n => `+${n}`, sameTag: 'the same', minus: p => `−${p}%`, minusN: n => `−${n}`,

  len: m => { const { n, u } = sayMetres(m); return `${n} ${u}`; },
  dur: s => { const h = hours(s), d = Math.floor(h / 24); if (h < 1) return 'half an hour'; if (d) return `${d} day${d > 1 ? 's' : ''} and ${Math.round(h - d * 24)} hours`; return h === 1 ? 'an hour' : `${Math.floor(h)}${h % 1 ? '½' : ''} hours`; },
  ppl: n => (n === 1 ? 'just me' : `${n} people`),

  prologue: ['That summer, Grandpa\nlet a fish get away.', 'It was a little one. Twenty centimetres.', 'You are Grandpa.', 'Every night from now on,\nyou will tell the story of that fish.'],
  summer: ['Summer, age 5', 'Summer, age 7', 'Summer, age 9', 'Summer, age 12', 'Summer, age 15', 'Summer, age 28'],
  mark: a => `age ${a}`,
  night: ['First night', 'Second night', 'Third night', 'Fourth night'],
  date: d => `August ${d}`,
  pillar: [
    ['The grandchild came to stay.'],
    ['Taller.', 'A whole year has gone by.\nThe details are hazy.'],
    ['Taller again.', 'And full of questions.'],
    ['A little harder to fool.'],
    ['Taller than Grandpa now.', 'Hardly looks up from the phone.'],
  ],
  hint: { L: 'Spread your arms, then let go', H: 'Reach up, then let go', T: 'Hold on… then let go', N: 'Tap once for each helper', free: 'As wide as you like' },
  keys: { L: 'Arrow keys to spread, then Enter', H: 'Arrow keys to reach up, then Enter', T: 'Hold Space… then let go', N: 'Press Space for each helper', free: 'Hold the right arrow key' },
  rule: ['A little at a time, and nobody minds.', 'Just remember what you said last night.'],
  caughtRule: ['Too much, and you get caught.', 'When the last firefly leaves,\nit’s bedtime.'],
  marks: { prev: 'last night', prevYear: 'last year', prevTrue: 'the truth', prevGuess: 'the guess', limit: 'caught' },

  ask: {
    L: [
      ['Grandpa, the fish that got away…\nhow big was it?', 'Tell me about the fish again!\nHow big was it?', 'Fish story! How big?', 'We go home tomorrow.\nOne last time!'],
      ['Hey, how big was\nthat fish again?', 'How big was the fish?', 'And how big?'],
      ['Grandpa, how many metres\nwas that fish?', 'How long was it?', 'So how long was it, really?'],
      ['So how big was this fish?', 'Length?', 'Say the length again'],
      ['…so how many metres was it', '…length?'],
    ],
    H: [null,
      ['Did the fish jump?\nThis high?', 'How high did it jump?', 'And the jump?'],
      ['How high did it jump again?', 'How far up did it get?', 'How high did it go?'],
      ['Height?', 'How high did it leap?', 'And the height?'],
      ['How high was it', '…and the jump'],
    ],
    T: [null, null,
      ['How long did you fight it?\nThis long?', 'How long did you hold on?', 'And how long was the fight?'],
      ['How many hours was the fight?', 'And the time?'],
      ['How long did it take'],
    ],
    N: [null, null, null,
      ['Did you pull it in alone?\nWith Grandma and the dog?', 'How many of you were pulling?', 'How many, all together?'],
      ['How many people was it', '…head count?'],
    ],
  },
  more: { H: 'Oh no. Higher than that.', T: 'Longer. Much longer.', N: 'More than that. Plenty more.' },
  lastYear: ['Last year it was… about so', 'And this was about so'],

  ok: [
    ['It’s big!', 'Wooow!', 'Whoa!'],
    ['Amazing!', 'So cool!', 'I wish I’d seen it!'],
    ['No way!', 'That’s wild', 'Seriously?!'],
    ['Huh. Not bad', 'Hm, impressive', 'Pretty good'],
    ['Huh', '…okay', 'Wow'],
  ],
  edge: [
    ['It’s HUUUUGE!!', 'WOOOOOW!!'],
    ['Whaaat?! That’s insane!!', 'Unbelievable!!'],
    ['…for real?!', 'I just about believe you!!'],
    ['…really? …fine, okay', '…isn’t that a bit much, Grandpa?'],
    ['…heh', '…okay, that’s something'],
  ],
  same: [
    ['Yep, I know!', 'Same as yesterday'],
    ['Yep, same', 'I know that one'],
    ['Yeah, you told me', 'Right'],
    ['Yeah yeah, the usual', 'Hasn’t changed'],
    ['I know', 'Yeah'],
  ],
  over: [
    ['Nuh-uh!\nIt wasn’t THAT big!', 'Hey! That’s not what you said yesterday!', 'It got big all of a sudden!'],
    ['Huh? It wasn’t like that\nyesterday', 'Grandpa, that’s a fib', 'You’re exaggerating!'],
    ['Grandpa, are you stretching it?', 'That went up fast', 'No way, no'],
    ['Okay, that’s way too much', 'You just made that up', 'Stretched it'],
    ['Too much', 'Nope, lie', 'Come on'],
  ],
  overYear: [null, 'That’s nothing like last year!', 'Way off from last year!', 'It grew that much in a year?', 'Not even close to last year'],
  overGuess: 'Nooo, that’s a fib',
  under: [
    ['Huh? It got smaller!', 'It was bigger yesterday!'],
    ['Wait, it shrank?', 'Isn’t that smaller than yesterday?'],
    ['Grandpa, it’s shrinking', 'Yesterday’s was better'],
    ['Did it shrink?', 'That’s less, though'],
    ['It shrank', 'That’s less'],
  ],
  crowd: 'The ones at the back\naren’t human, are they?',
  oops: ['Er, right. Right you are', 'W-well, it was a long time ago', 'Oops. Same as last night, it was', '…old age, you know', 'You’ve got me there'],
  bed: ['I’m going to bed!', 'Never mind. Good night!', 'Yeah, yeah. Good night', 'I’m off to bed', '…night'],
  noMore: 'There was no more story that summer.',
  secret: [
    [['kid', 'Scribble, scribble…'], ['gp', 'What are you writing there?'], ['kid', 'It’s a secret!']],
    [['gp', 'Scribbling again, are we?'], ['kid', 'Hehe. Homework']],
    [['gp', 'Homework?'], ['kid', '…something like that']],
    [['gp', 'Still at it?'], ['kid', 'It’s nothing. I’m just bored']],
    [['gp', 'Don’t you write any more?'], ['kid', '…write what?']],
  ],
  home: ['The grandchild went home.', 'August came to an end.', 'Summer is always short.', 'Might not come next year, they said.', '“See you,” with a wave,\nand that was all.'],
  grew: (a, b) => `The fish grew from ${a} to ${b}.`,

  empty: ['The next summer, nobody came.', 'Nor the one after that.', 'With no one to tell,\nthe fish stopped growing.'],
  years: 'Thirteen years.',
  last: [['kid', 'I’m home, Grandpa'], ['gp', '…oh. You came'], ['kid', 'Hey. Tell me about the fish'], ['gp', '…the fish?'], ['kid', 'Yeah. The one that got away.\nHow big was it?']],
  truth: 'Really, it was about so…',
  scale: [
    [2.3, 'Bigger than the school', 'Mm'],
    [3.9, 'Bigger than the mountains', 'Mm'],
    [6.2, 'Bigger than Japan', 'Mm. And then?'],
    [7.4, 'Bigger than the Earth', 'Mm'],
    [8.9, 'It reached the Moon', '…mm'],
    [11.6, 'Past the Sun, and further still', 'Yeah. I can see it'],
    [16.6, 'From one star to the next', '…mm'],
    [21.2, 'Bigger than the Milky Way', 'Mm'],
    [26.2, 'It didn’t fit in the universe', '…mm'],
  ],
  nudge: ['…is that all?', '…it was bigger than that, wasn’t it?', '…bigger than that'],
  thisBig: '…about this big.',
  answer: ['Yeah.', '…it was HUGE, wasn’t it.'],

  epilogue: ['The next year, we cleared out\nGrandpa’s house.', 'At the back of a closet\nwas an old notebook.'],
  cover: ['Summer Homework', 'Observation Diary', 'Grandpa’s Fish'],
  lastPage: line => ({ head: 'August 15. Sunny.', body: ['Measured it again after thirteen years.', 'Grandpa’s fish:', `${line[0].toLowerCase() + line.slice(1)}.`, 'A new record.'] }),
  note: 'Well, well.\nSo you knew all along.',
  noteBy: 'Grandpa',
  stuck: 'The very first page was stuck\nto the cover with crayon.', peel: 'Peel…',
  first: { head: 'August 1. Sunny.', body: ['Went fishing with Grandpa.', 'We caught a fish but it got away.', 'It was a little one, about 20 cm.', 'Grandpa looked sad,', 'so I said, “It was HUGE!”', 'And then Grandpa laughed.'] },
  proverb: 'The one that got away\nis always the biggest.',

  end: { head: 'The one Grandpa lost', L: 'Length', H: 'Leap', T: 'Fight', N: 'Helpers', nights: n => `${n} nights of stories`, best: 'your best', diary: 'Read the diary', share: 'Spread the tale', again: 'Tell it again', copied: 'Copied', graph: 'Growth of the Fish' },
  share: v => `The fish my grandpa lost was ${en.len(v.L)} long. It leapt ${en.len(v.H)} high, fought for ${en.dur(v.T)}, and ${v.N} of us still couldn’t land it. #TallTail`,
  diaryNav: { prev: 'Back', next: 'Next', close: 'Close' },
};

// ───────────────────────────────────────────── the diary, written from what really happened

const ratio = (a, b) => { const r = a / b; return r >= 10 ? Math.round(r) : Math.round(r * 10) / 10; };

/** Lines for one night. `e` maps a question to its log entry; `v` is the story as it then stood. */
const pages = {
  ja(s, n, e, v, extra) {
    const { len, dur, ppl } = ja, L = len(v.L), H = v.H && len(v.H), T = v.T && dur(v.T), N = v.N && ppl(v.N);
    const was = e.L ? len(e.L.prev) : L, caught = Object.entries(e).find(([, x]) => !believed(x.v));
    const grew = e.L && believed(e.L.v) && L !== was, D = grew ? len(Math.abs(e.L.kept - e.L.prev)) : null;
    const X = caught && { L: len, H: len, T: dur, N: ppl }[caught[0]](caught[1].now), big = caught && caught[1].v === 'over';
    if (extra.bed) return s < 2 ? ['きょうは おこって さきに ねた。', 'ほんとうは おこってない。'] : ['きょうは おこったふりを して 先に 寝た。', 'ほんとうは おこってない。'];
    if (s === 0) {
      if (caught) return [`じいちゃんが きゅうに ${X}って いった。`, big ? '「うそだあ」って いったら、' : '「ちいさくなってる」って いったら、', 'じいちゃんが あわてた。', `さかなは ${L}に もどった。`];
      if (!grew) return [`じいちゃんの さかな、${L}。`, 'きのうと おなじ。', 'じいちゃん、ねむかったのかな。'];
      return [
        [`じいちゃんの さかなは ${L}だって。`, 'ほんとうは 20センチ。', `${D} おおきくなった。`, 'ないしょに しておく。'],
        [`きょうの さかな、${L}。`, `きのうより ${D} のびた。`, '「すごい」って いうと、', 'じいちゃんの はなが ふくらむ。'],
        [`きょうは ${L}。${D} のびた。`, 'まいばん すこしずつ おおきくなる。', 'あさがおみたい。'],
        [`${L}。${extra.nights}にちで ${ratio(v.L, .2)}ばい。`, 'あした かえる。', 'らいねんは どれくらいに なるかな。'],
      ][n];
    }
    if (s === 1) {
      const nums = n === 0 ? [`一年ぶりに はかったら、${L}だった。`, L === was ? 'きょねんと おなじ。' : `きょねんは ${was}。すごい せいちょう。`, `きょうから ジャンプも はかる。${H}。`] : [`さかな ${L}。ジャンプ ${H}。`];
      if (caught) return [...nums.slice(-2), `とちゅうで ${X}って いったから、`, '「うそでしょ」って とめた。', 'ほんとうは もっと 聞きたかった。'];
      return [...nums, ...[[], ['じいちゃんは 話すとき、', 'うでが のびる。すごく のびる。'], ['じゆうけんきゅうは、これに する。']][n]];
    }
    if (s === 2) {
      const nums = [`長さ ${L}、高さ ${H}、${T}。`];
      if (caught && n < 2) return [...nums, `いっかい ${X}って 言ったので、`, 'さすがに つっこんだ。', 'じいちゃんは あせると 汗が 飛ぶ。'];
      return [...nums, ...[[`${T}の あいだ、`, 'トイレは どうしたんだろう。'], ['じいちゃんが ちょっと 上を 見るときは、', 'だいたい 盛ってる。'], ['去年 これを 先生に 見せたら、', '「この魚は 実在しますか」と 聞かれた。', '「います」と 答えた。']][n]];
    }
    if (s === 3) {
      const nums = [`長さ ${L}、高さ ${H}。`, `${T}、${N}で。`];
      if (caught && n < 2) return [...nums, `${X}は さすがに 言いすぎ。`, 'でも、言い直すときの 顔が いい。'];
      return [...nums, ...[['この村に、', 'そんなに 人は いないと 思う。'], ['後ろのほうは たぶん 人じゃない。', 'じいちゃんは 楽しそうだった。'], ['友だちに 話したら、', '「そんなの うそだ」と 言われた。', '知ってる。']][n]];
    }
    return n === 0
      ? [ratio(v.L, extra.yearAgo) === 1 ? `${L}。去年と おなじ。` : `${L}。去年の ${ratio(v.L, extra.yearAgo)}倍。`, 'もう 観察日記って 年でも ないけど、', '数字だけ 書いておく。']
      : [`${L}、${H}、${N}。`, 'じいちゃんの 声が、少し 小さくなった。', '来年も、聞く。'];
  },
  en(s, n, e, v, extra) {
    const { len, dur } = en, L = len(v.L), H = v.H && len(v.H), T = v.T && dur(v.T), N = v.N;
    const was = e.L ? len(e.L.prev) : L, caught = Object.entries(e).find(([, x]) => !believed(x.v));
    const grew = e.L && believed(e.L.v) && L !== was, D = grew ? len(Math.abs(e.L.kept - e.L.prev)) : null;
    const X = caught && { L: len, H: len, T: dur, N: k => `${k} people` }[caught[0]](caught[1].now), big = caught && caught[1].v === 'over';
    if (extra.bed) return ['Went to bed angry.', 'I wasn’t really angry.'];
    if (s === 0) {
      if (caught) return [`Grandpa suddenly said ${X}.`, big ? 'I said “nuh-uh!”' : 'I said “it got smaller!”', 'and he got all flustered.', `The fish went back to ${L}.`];
      if (!grew) return [`Grandpa’s fish: ${L}.`, 'Same as yesterday.', 'Maybe Grandpa was sleepy.'];
      return [
        [`Grandpa says the fish was ${L}.`, 'Really it was 20 cm.', `It grew ${D}.`, 'I won’t tell him.'],
        [`Today’s fish: ${L}.`, `${D} more than yesterday.`, 'When I say “wow”', 'his nose gets bigger too.'],
        [`Today: ${L}. It grew ${D}.`, 'It gets a little bigger every night.', 'Like a sunflower.'],
        [`${L}. That’s ${ratio(v.L, .2)} times bigger in ${extra.nights} days.`, 'We go home tomorrow.', 'I wonder how big it’ll be next year.'],
      ][n];
    }
    if (s === 1) {
      const nums = n === 0 ? [`Measured it after a year: ${L}.`, L === was ? 'Same as last year.' : `Last year it was ${was}. Good growth.`, `Now measuring the jump too: ${H}.`] : [`Fish: ${L}. Jump: ${H}.`];
      if (caught) return [...nums.slice(-2), `He said ${X}, so I went`, '“no way” and stopped him.', 'I kind of wanted to hear more.'];
      return [...nums, ...[[], ['When Grandpa tells stories', 'his arms get longer. A lot longer.'], ['This is my science project now.']][n]];
    }
    if (s === 2) {
      const nums = [`${L} long, ${H} high, ${T}.`];
      if (caught && n < 2) return [...nums, `At one point he said ${X}.`, 'I had to say something.', 'He sweats when he’s caught.'];
      return [...nums, ...[[`${T[0].toUpperCase() + T.slice(1)}.`, 'What did he do about the toilet?'], ['When Grandpa looks up for a second,', 'he’s about to stretch it.'], ['I showed this to my teacher last year.', 'She asked, “Does this fish exist?”', 'I said yes.']][n]];
    }
    if (s === 3) {
      const nums = [`${L} long, ${H} high.`, `${T[0].toUpperCase() + T.slice(1)}, ${N} people.`];
      if (caught && n < 2) return [...nums, `${X} was pushing it.`, 'But I like his face when he backs down.'];
      return [...nums, ...[['I don’t think this village', 'has that many people.'], ['The ones at the back aren’t human.', 'Grandpa was enjoying himself.'], ['I told a friend about it.', '“That’s a lie,” they said.', 'I know.']][n]];
    }
    return n === 0
      ? [ratio(v.L, extra.yearAgo) === 1 ? `${L}. Same as last year.` : `${L}. ${ratio(v.L, extra.yearAgo)} times last year’s.`, 'I’m too old for an observation diary.', 'Just writing down the numbers.']
      : [`${L}, ${H}, ${N} people.`, 'Grandpa’s voice is a little quieter.', 'I’ll listen again next year.'];
  },
};

const weather = { ja: ['はれ', 'はれ', 'くもり', 'はれ', 'ゆうだち'], en: ['Sunny', 'Sunny', 'Cloudy', 'Sunny', 'Rain at dusk'] };

/** One diary page: heading and body lines. */
export function diaryPage(t, night) {
  const { s, n, day, e, v } = night, w = weather[t.lang][(s * 2 + n) % 5];
  const head = t.lang === 'ja' ? (s === 0 ? `8がつ ${day}にち　${w}` : `8月${day}日　${w}`) : `August ${day}. ${w}.`;
  return { head, body: pages[t.lang](s, n, e, v, night) };
}

export const TEXT = { ja, en };
export const detectLang = () => ((navigator.languages?.[0] || navigator.language || 'ja').toLowerCase().startsWith('ja') ? 'ja' : 'en');
