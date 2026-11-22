---
chapter: start
title: 最初のスライドを作る
description: 振り子の式をクリックで表示する2枚の原稿を使って、準備から投影、PDF の書き出しまでを確認します。
permalink: /start.html
---

## 変換する PC の準備
{: #install}

Python 3.9 以上、Typst CLI 0.15 以上を用意し、ターミナルで次の2つのバージョンを確認します。原稿の日本語フォントはこの PC のものを使います。サンプルが読み込む Touying 0.8.0 と、CeTZ を使う原稿の CeTZ 0.5.3 は、初回のコンパイル時に Typst が取得します。

```sh
python3 --version
typst --version
```

リポジトリのソース一式を持っている場合は、`pyproject.toml` があるディレクトリで次を実行します。`pipx` は CLI 専用の Python 環境を作ります。

```sh
pipx install .
typst-present --help
```

wheel を受け取った場合は、そのファイルがあるディレクトリで次を実行します。

```sh
pipx install ./typst_dynamic_presenter-0.5.0-py3-none-any.whl
```

以前の版を pipx で導入済みの場合は `--force` を付けて更新し、原稿を再変換します。すでに有効な Python 仮想環境を使っている場合は、ソースのルートで `python -m pip install .` でも導入できます。

## 原稿とヘルパーを同じ場所に置く
{: #manuscript}

```sh
typst-present --init my-talk
cd my-talk
```

これで `my-talk/presenter.typ` ができます。同じフォルダーに次の原稿を `first-talk.typ` という名前で保存します。[サンプル原稿をダウンロード](examples/first-talk.typ){: download="first-talk.typ" }

```typst
{% include_relative examples/first-talk.typ %}
```

## HTML を作って投影する
{: #build}

```sh
typst-present first-talk.typ
```

原稿の隣に `first-talk.html` ができ、既定のブラウザが開きます。端末の出力の末尾は **`(2 slides, 4 frames)`** です。スライド数は原稿のまとまり、フレーム数は段階ごとに実際に投影する画面の総数です。

| 送り操作 | 投影される内容 |
| --- | --- |
| 開いた直後 | 1枚目の見出しと問い。式を置く場所は確保済みです。 |
| 1回目 | 式がフェードインします。 |
| 2回目 | 式を表示したまま、周期が2倍になる例が加わります。 |
| 3回目 | 左方向のプッシュで、実験方法を書いた2枚目に移ります。 |

投影先へは生成した HTML を1ファイル渡し、JavaScript が有効なブラウザで開きます。図や数式は組版済みなので、投影先ではオフラインで再生できます。原稿を編集したら同じコマンドで再生成し、開いているブラウザを再読み込みしてください。

## 同じ原稿を PDF にする
{: #pdf}

```sh
typst compile first-talk.typ steps.pdf
typst compile --input handout=true first-talk.typ handout.pdf
```

`steps.pdf` は問い、式、注釈、実験方法の全4ページです。`handout.pdf` は各スライドの最終段階を採用した全2ページです。配布版に残したい内容は最終段階でも表示されるようにします。`handout=true` が効くのは、上の原稿がその入力を `config-common` に渡しているためです。

## リポジトリのデモを動かす
{: #demos}

リポジトリのルートで実行します。CLI をインストールせずに試す場合は `typst-present` の代わりに `python3 present.py` を使えます。

```sh
typst-present demo.typ
typst-present examples/alternatives.typ --root .
```

`demo.typ` は4枚・6フレームです。最初から右矢印を5回押すと、オブジェクトの移動、説明の表示、説明のフェード、プッシュ、単語の移動を順に確認できます。2つ目のデモでは、候補の切り替えや CeTZ の円の変形を試せます。`--root .` はサブディレクトリの原稿から親の `presenter.typ` を読み込むための指定です。
