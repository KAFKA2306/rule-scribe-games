# ゲームと版を見分ける

同じ作品の日本語版と英語版は、作品を共有し、版とルールを分けます。逆に、同じ題名でも確認済みの作品IDが異なれば、別作品です。この区別で、検索名やURLを変えても手元の版に合ったルールを開けます。[設計の経緯 #90](https://github.com/KAFKA2306/rule-scribe-games/issues/90)

<a id="identity-levels"></a>\n<a id="names-and-urls"></a>
## 作品・版・検索名を分ける

| 何を指すか | 保存先 |
| --- | --- |
| 作品 | `game_works`。BoardGameGeekの作品ID（thing ID）は `game_works.bgg_id` |
| 版 | `games`。既存URLと参照先の単位。作品は `games.work_id`、BoardGameGeekの版IDは `games.bgg_version_id` |
| 表示名・検索名 | `game_title_aliases`。既存の `title`、`title_ja`、`title_en` も収録 |
| 過去のURL | `game_slug_aliases`。`games.slug` を変更すると、旧slugを同じ版の別名として自動で確保 |

作品名、翻訳名、slug、出版社、発売年、言語は一致候補を探す手がかりです。同一性の確定には、作品または版に対応する根拠を使います。別の版が確保した旧slugは、その版への参照として残ります。

<a id="duplicate-handling"></a>
## 一致候補を判定する

1. 検証済みの版IDが一致すれば、同じ版。
2. 検証済みの作品IDが一致すれば、同じ作品。版は版の根拠で別に照合する。
3. 検証済みの作品IDが異なれば、別作品。
4. 題名や別名だけが似ていれば `needs_review`。正規化した題名の衝突は `game_identity_duplicate_candidates` に出る。

<a id="edition-metadata"></a>
<a id="source-provenance"></a>
## 版の情報とルールの鮮度を読む

版は `edition_label`、`language_code`、`publisher`、`bgg_version_id` を持てます。同一性の状態は `identity_status`（`unverified`、`verified`、`needs_review`）です。

`source_revision` は観測した資料の版、`generated_from_source_revision` は生成時に使った版です。`game_generation_freshness` は両者が一致すれば現行、異なれば `stale`、照合に必要な根拠が欠ければ不明と示します。

<a id="legacy-migration-rule"></a>
<a id="audit"></a>
<a id="names-and-urls"></a>
## 既存データの移行

[移行SQL](../backend/app/db/migrations/003_canonical_game_identity.sql)は、既存の `games` の各行に同じUUIDで別々の作品を作ります。既存の行とURLを保ち、同じ作品らしい行は審査候補に回します。既存の `bgg_url` に数値IDがある場合だけ作品IDを補います。

本番移行では元の行数を保ち、`game_identity_audit_summary` の版・作品の件数、BGG IDの収録、言語・資料版の欠損、同名グループを重複候補とともに確認します。
