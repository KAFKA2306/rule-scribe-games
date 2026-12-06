# ゲームページを検索で見つけられるようにする

検索結果からゲームページを開いた人が、作品名・人数・時間・ルールを読めるようにします。サーバーが返すHTMLに、確認済みの版に対応した本文と、検索エンジンや共有先が読む情報を入れます。

| 確かめたいこと | 見る場所 |
| --- | --- |
| ゲーム名、説明、ルール本文、正規URL、OGP、JSON-LD | [ゲームページのHTML生成](../backend/app/services/seo_renderer.py) |
| 検索エンジンに知らせるページの一覧 | [公開サイトマップ](https://bodoge-no-mikata.vercel.app/sitemap.xml)と[生成処理](../backend/app/services/sitemap.py) |
| 巡回の指示とサイトマップの参照先 | [robots.txt](../frontend/public/robots.txt) |

公開後は対象ページのHTMLを開き、Google Search Consoleの「URL検査」で登録状況を確認します。必要なら再クロールを依頼します。サイトマップへの掲載と検索結果への登録は別です。2025年12月27日の記録では、送信49ページに対し、登録はトップページ1件でした。

[ボドゲのミカタのnote](https://note.com/bodogenomikata)は、ゲーム紹介から本体へ案内する入口です。
