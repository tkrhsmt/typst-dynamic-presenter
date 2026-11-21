---
chapter: reference
title: CLI・関数リファレンス
description: typst-present の入力と出力、presenter.typ の公開関数、効果の引数と既定値をまとめています。
permalink: /reference.html
---

## 関数を選ぶ
{: #functions}

関数名から、引数の型・既定値・記法、戻り値、段階ごとの出力に移れます。どのページでも同じ原稿のコードと実行結果を確認できます。コマンドを調べる場合は [CLI の引数](#cli)、効果を比較する場合は [効果の早見表](#effects) を参照してください。

### 段階表示・画面切り替え・図形・単語
{: #helpers}

| 関数 | 用途 |
| --- | --- |
{% assign entries = site.pages | where: "family", "helpers" | sort: "function" -%}
{% for entry in entries -%}
| [`fx.{{ entry.function }}`]({{ entry.url | relative_url }}) | {{ entry.description }} |
{% endfor %}

### 候補・項目・書式の切り替え
{: #variants}

| 関数 | 用途 |
| --- | --- |
{% assign entries = site.pages | where: "family", "variants" | sort: "function" -%}
{% for entry in entries -%}
| [`fx.{{ entry.function }}`]({{ entry.url | relative_url }}) | {{ entry.description }} |
{% endfor %}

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
