# 尾ひれ / Tall Tail

**ばれない程度に、盛るゲーム。** ブラウザで遊べます。インストールは要りません。

▶ **https://github30.github.io/game2027/**

![じいちゃんが、両手をひろげて大きな魚の話をしている](assets/ogp.jpg)

あなたは、じいちゃん。あの夏ににがした魚は、ほんとうは20センチ。
孫は毎晩「どれくらい おっきかった？」と聞いてきます。両手をひろげて、きのうより少しだけ大きく答えてください。

- 盛りすぎると、ばれる。
- ひかえめすぎると、話が育たない。
- きのう自分がどれだけ盛ったかは、画面に出ない。**おぼえておくのは、あなた。**

孫は毎年育って、だんだん疑いぶかくなります。覚えておくことも、長さ、高さ、時間、人数と増えていきます。
ひととおり遊んで15分ほど。途中でやめても、つづきから話せます。

## 操作

| 聞かれること | タッチ・マウス | キーボード |
|---|---|---|
| 長さ | 横にひろげて、はなす | ← → で調整、Enter |
| 高さ | 上にのばして、はなす | ↑ ↓ で調整、Enter |
| 時間 | 押しつづけて、はなす | Space を押しつづける |
| 人数 | 一人ずつ、トントン | Space を人数ぶん |

セリフは、タップで先に進みます。日本語と英語に対応しています。

## しくみ

ビルドなしの静的サイトです。実行時に読みこむ外部ライブラリも、画像や音声の素材もありません。

- 絵: Canvas 2D に筆圧だけを描き、WebGL のシェーダーが紙の目とクレヨンの粉に変えています(`js/crayon.js`、`js/paper.js`)。
- 音: 効果音も曲も Web Audio でその場で合成しています(`js/audio.js`)。うまく盛れるたびに、一つの曲が2小節ずつ進みます。
- ルール: 描画から切り離してあり、テストがあります(`js/core.js`、`tests/`)。

```bash
npm start   # http://localhost:8000
npm test
```

ことば(`js/text.js`)を変えたら `tools/subset-fonts.py` でフォントを作り直してください。足りない文字があるとテストが落ちます。

`main` か公開用ブランチに push すると、テストのあと GitHub Pages に公開されます。

## フォント

Klee One、Yusei Magic、Yomogi、Zen Kurenaido を、使う文字だけに絞って同梱しています。いずれも [SIL Open Font License 1.1](assets/fonts/OFL.txt) です。

---

**English** — You are Grandpa. The fish that got away was 20 cm long. Every summer night your grandchild asks how big it was, and you answer with your hands: a little bigger than last night, but not so much that you get caught. The game never shows you what you said last time. Remembering your own lie is the whole trick.
