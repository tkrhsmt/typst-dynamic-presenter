---
chapter: reference
title: CLI・関数リファレンス
description: typst-present の入力と出力、presenter.typ の公開関数、効果の引数と既定値をまとめています。
permalink: /reference.html
---

## コマンドライン
{: #cli}

```text
typst-present SOURCE.typ [-o OUTPUT.html] [--root DIR] [--build-only]
typst-present --init [DIR]
```

| 指定 | 動作 |
| --- | --- |
| `SOURCE.typ` | 既存の Typst 原稿を変換。既定の出力は原稿の拡張子を `.html` に替えたパス。 |
| `-o FILE`、`--output FILE` | 出力を `.html` または `.htm` に指定。相対パスはコマンドを実行した場所を基準にし、親ディレクトリがなければ作成。 |
| `--root DIR` | Typst が原稿や画像を読むプロジェクトルートを指定。`-o` の基準には影響しない。 |
| `--build-only` | HTML の書き出しで終了。自動でブラウザを開く動作を抑える。 |
| `--init [DIR]` | 同梱の `presenter.typ` を配置。省略時は現在のディレクトリ。変換用オプションおよび入力原稿とは併用不可。 |
| `-h`、`--help` | 利用できる引数を表示。 |

**ルートの解決順**は `--root`、環境変数 `TYPST_ROOT`、既定値の順です。インストール済み CLI の既定値は原稿の親ディレクトリです。直接 `python3 present.py` を実行した場合は、原稿がカレントディレクトリ配下にあればカレントディレクトリを、外部にあれば原稿の親を使います。

```sh
typst-present slides/talk.typ --root . --build-only -o build/talk.html
```

`--init` は既存のヘルパーが同じ内容なら成功し、異なる内容なら元のファイルを保って終了します。新版は別の空のディレクトリで `--init` して取り出し、手元の変更と比較して更新できます。

## 効果の早見表
{: #effects}

値は文字列で指定します。`duration` は0以上の整数で、単位はミリ秒です。`0` は即時切り替えです。

| 呼び出し | 選べる効果 | 省略時 |
| --- | --- | --- |
| `fx.transition(effect, ...)` | `morph-objects`、`morph-words`、`push` | 効果名は必須。650 ms |
| `fx.pause(animation: ...)` | `appear`、`fade`、`morph-objects`、`morph-words`、`push` | `appear`。フェードは450 ms、変形・プッシュは650 ms |
| `fx.only(...)`、`fx.uncover(...)` | `appear`、`fade` | `appear`。フェードは450 ms |
| 候補、書式、項目の切り替え関数 | `appear`、`fade`、`morph-objects`、`morph-words` | `appear`。フェードは450 ms、変形は650 ms |

`direction` は `transition` と `pause` で指定でき、`push` の移動方向として使われます。選択肢は `"left"`（既定）、`"right"`、`"up"`、`"down"` です。

## 段階、対応キー、描画
{: #helpers}

この文書では `#import "presenter.typ" as fx` を前提にしています。下表では `fx.` を省略しています。

| 関数と呼び出し例 | 意味 |
| --- | --- |
| `transition("push", direction: "left", duration: 650)` | 記述したスライドの最初の段階へ入る境界を設定。 |
| `pause(animation: "fade", duration: 450)` | 続く内容を次の段階へ送り、その境界に画面全体の効果を付ける。 |
| `uncover("2-")[本文]` | 非表示時も領域を確保。Touying の `cover-fn` を渡せる。 |
| `only(2)[本文]` | 指定範囲だけ内容をレイアウトする。 |
| `object("key")[内容]` | 通常の Typst 要素、または CeTZ 描画配列をオブジェクトとして対応付ける。 |
| `word("key")[表示語]` | 表示文字列から独立したキーで語を結ぶ。`object` と同様、キーは空でない文字列。 |
| `words("one two")`、`words(("地球", "月"))` | 英文の空白、または明示した語の配列に従ってキーを付ける。 |
| `touying-diagram(cetz, morph: true, ...)` | Touying の段階を解決して CeTZ に渡す。`morph` の既定値は `false`。 |
| `appear(step: 1)[本文]`、`fade(step: 1, duration: 450)[本文]` | 初期版原稿との互換関数。`step` は1以上の整数で、指定した回数を送った後から表示。`step: 1` は Touying の段階2。 |

## 候補、書式、項目の関数
{: #variants}

すべて下表の Touying 引数に加え、`animation`、`duration`、`key` を受け取ります。`key` の既定値は `none`。キーを付けるときは文字列で指定します。`duration: auto` は効果に合った既定時間を選びます。

| 関数 | 入力と使いどころ |
| --- | --- |
| `alternatives[A][B]` | 候補を順番に表示。`start`、`at`、`repeat-last`、`stretch`、`position` で開始位置や配置を指定。 |
| `alternatives-match(("1-2": [準備], "3": [完了]))` | 範囲と本文を対応付ける。重複時は先に一致した規則を採用。 |
| `alternatives-fn(start: 1, count: 3, i => [試行 #i])` | 段階から本文を生成。`count` または `end` を指定。 |
| `alternatives-cases(("1-2", "3"), i => ("準備", "完了").at(i))` | 一致したケースの番号（0始まり）を関数に渡して本文を生成。 |
| `effect(text.with(fill: blue), "2-")[本文]` | 指定した段階で本文に書式関数を適用。 |
| `animate(effects: (effect: swap[完了], subslides: 2))[準備中]` | 表示・書式・差し替えを規則で指定。複数の規則には配列を渡せる。 |
| `animate-hidden(...)`、`animate-removed(...)` | それぞれ領域を確保した非表示、または領域ごと取り除いた状態を起点にして規則を適用。 |
| `item-by-item[...]` | リストを項目ごとに表示。 |
| `item-by-item-fn(item-by-item-functions.current-bold)[...]` | Touying の項目用関数で、現在の項目の強調などを指定。 |

候補を差し替えたときの見え方と実際の原稿は、[候補の切り替えと CeTZ](diagrams.html) に掲載しています。
