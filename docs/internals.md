---
chapter: internals
title: 変換の仕組みと開発
description: 原稿のどの情報が HTML に入り、送り操作がどう SVG の動きになるかを、同梱デモの値に沿って追います。
permalink: /internals.html
---

## 原稿から単体 HTML まで
{: #pipeline}

| 担当 | 入力 | 出力と役割 |
| --- | --- | --- |
| `presenter.typ` | Touying の原稿と段階指定 | 表示範囲や候補の解決を Touying に委ね、動的ビルド時に対応キー、フェード、境界の情報を付ける。 |
| `present.py` の `build` | 原稿、プロジェクトルート | `typst compile` で各物理ページを SVG 化し、`typst eval` でスライドの開始位置と pause 境界を取得する。 |
| `present.py` の `read_page` | 1ページ分の SVG | 描画順を保って描画範囲をグループ化し、キーと効果をプレーヤー用属性へ変換する。 |
| `player/index.html`、`stage.css`、`stage.js` | SVG 群と開始位置 | データ、スタイル、スクリプトをひとつの HTML に埋め込み、ブラウザで隣接フレームを切り替える。 |

CLI はコンパイルとメタデータ取得の両方に `--input dynamic-presenter=1` と同じ `--root` を渡します。通常の `typst compile` では投影用の印を付けずに組版するため、同じ原稿で静的な出力も得られます。

## スライド数とフレーム数が違う理由
{: #frames}

`demo.typ` の HTML 内には `pages` が6個あり、それぞれ `svg` と `transition` を持ちます。`starts` は論理スライドの先頭に当たる物理ページ番号（1始まり）で、デモの値は `[1, 2, 5, 6]` です。

| 物理ページ | 論理スライド | 状態 |
| --- | --- | --- |
| 1 | 1 | 月の公転 |
| 2、3、4 | 2 | 軌道図に到着、1つ目の説明、2つ目の説明 |
| 5 | 3 | 地球から月を見る |
| 6 | 4 | 月から地球を見る |

プレーヤーは `starts` でスライド番号と段階番号を計算します。Touying の開始メタデータがない原稿では各物理ページを独立したスライドとして扱います。

## SVG を重ねて動かす
{: #player}

変換器は SVG の ID と、それを指す字形やクリッピングなどの参照をページ単位の ID に書き換えます。切り替え中に2ページを同じ DOM に置いても、参照先が区別できます。`tdp:` ラベルからは `data-object`、`data-word`、`data-fade`、`data-variant` などを生成します。CeTZ のグループは開始・終了マーカーで囲んだ描画から復元します。

送り操作では次の SVG を配置し、変更前後の状態を一時的に重ねます。変形時には一致したキーの要素を測定し、バウンディングボックスと座標変換から位置・大きさを補間します。前進と後退のどちらでも、隣接する2フレームのうち後のページに記録された境界効果を参照します。

SVG に埋め込まれた画像の元データは、同じものを HTML 内に1回だけ保存します。ブラウザは空き時間に前後のフレームを組み立て、画像をデコードします。投影とルーペは同じ画像 URL を使います。画像を含むスライドの一覧には、変換時に作成した長辺480ピクセル以下のサムネイルを使います。

局所的な候補切り替えは同一スライド内で、前後で候補が変わった領域に対して再生します。`only` や `uncover` の要素フェードは前進時の表示開始に働きます。連続操作では前のアニメーションを終了してから次を処理します。ルーペは Shadow DOM 内に表示中の SVG を複製し、元と同じタイミングで動かします。

## 出力の保護とテスト
{: #tests}

中間 SVG は一時ディレクトリに作ります。HTML は出力先と同じディレクトリの一時ファイルに書き、成功後に `os.replace` で差し替えます。コンパイルエラーやキーの重複で変換が失敗したときは、それまで使えていた出力が残ります。

リポジトリのルートで次を実行します。

```sh
python3 -m unittest discover -s tests
```

`tests/test_presenter.py` は CLI を通してデモや検証用原稿を変換し、段階数、効果、PDF・静的 SVG の内容、数式のレイアウト、既存出力の保護を検査します。インストール済みコマンドを対象にする場合は `TYPST_PRESENT_CLI=typst-present` を設定します。

ブラウザ上の変形途中の座標、透明度、逆送り、投影ツールも確認する場合は、`CHROMIUM` に Chrome・Chromium・Brave の実行ファイルのパスを指定して同じテストを実行します。テストはローカルの HTTP サーバーを起動し、ヘッドレスブラウザで `tests/playback.js` を実行します。

## CLI を配布する
{: #wheel}

```sh
python3 -m pip wheel --no-deps . -w dist
```

`pyproject.toml` の設定に従い、CLI、プレーヤー3ファイル、`presenter.typ` を含む wheel が `dist/` にできます。CLI の入口は `typst_dynamic_presenter.present:main` です。変換を引き継ぐ人には wheel と原稿一式、発表だけを行う人には完成した HTML を渡します。

## このドキュメントを更新する
{: #documentation}

各章の本文は `docs/` 直下の Markdown、目次は `docs/_data/chapters.yml`、共通レイアウトは `docs/_layouts/manual.html` にあります。GitHub Pages の公開元は `main` ブランチの `/docs` です。変更を反映すると Jekyll が HTML を生成します。公開の結果はリポジトリの Actions で `pages build and deployment` を確認できます。

入門のコード例とダウンロード用原稿は同じ `docs/examples/first-talk.typ` を使っています。トップのデモは `demo.typ`、各関数の実行例は `docs/functions/examples/*.typ` から作ります。原稿、ヘルパー、プレーヤーを変更したら、リポジトリのルートで次を実行し、更新した HTML を原稿と一緒にコミットしてください。

```sh
python3 scripts/build_docs_examples.py
```
