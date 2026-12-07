# ルールセットの識別（RuleSet Identity v1）

<a id="purpose"></a>
## 手元の版に合ったルールを選ぶ

同じ作品でも、物理版とBoard Game Arena版、翻訳版、改訂版、任意ルールで内容が変わります。作品は `Game`、実際に適用する一組のルールは `RuleSet` として区別します。ルールの進行・例外と、カードなどの構成物は、その `RuleSet` にひも付きます。

<a id="identity-boundary"></a>
## IDと版の情報を分ける

`ruleset_id` には `public.rule_sets.id` を使います。画面に出す版名や翻訳名はIDではありません。版を見分けるために、次の情報を個別に持ちます。

| 項目 | 意味 |
| :--- | :--- |
| `game_id` | 対象の作品 |
| `edition_label` | 版名 |
| `language_code` | 言語・地域（BCP 47相当） |
| `platform` | `physical`、`boardgamearena` など、出典で確認した実装先 |
| `revision_label` | 読者に示す改訂名 |
| `variant_label` | 派生ルールの名前 |
| `source_revision` | ルールブックやAPIなど、出典側の改訂識別子 |
| `version` | リポジトリ・DB内のレコードの版 |

`NULL` は不明を表します。移行時も読み取り時も、作品に残る旧データから版・プラットフォーム・改訂を推測して補いません。

<a id="lifecycle-and-verification"></a>
## 現役か、出典で確認できたか

<a id="status"></a>
`status` は `unknown`・`active`・`superseded`。`active` は `is_active=true`、`superseded` は `is_active=false` とします。移行時に根拠がなければ `unknown` のままです。

<a id="verification_status"></a>
`verification_status` は `unknown`・`source_bound`・`verified`・`rejected`。出典を結び付けたことと、どの版を指すか確認したことは別です。個別のルール文は [記述と出典の仕様](CLAIM_EVIDENCE_V1.md)（#175）に従います。

<a id="relations"></a>
## 派生・翻訳・改訂を結ぶ

`base_rule_set_id` と `relation_type` を対で登録します。関係は `derived_from`・`variant_of`・`translation_of`・`supersedes`。`variant_of` では `variant_label` が必須で、どの関係でも自分自身は指定できません。[PROV-O](https://www.w3.org/TR/prov-o/) に沿い、派生元はゲームを複製せずルールセット間で結びます。

<a id="postgresql-constraints"></a>
## 同じゲームの複数版を保持する

旧制約 `UNIQUE(game_id, version)` と「1作品につき有効なルールセット1件」を、版別の制約に置き換えます。

- `(game, edition, language, platform, revision, variant, version)` は一意。
- 有効なルールセットは、`version` を除いた同じ組み合わせ内で1件。物理版とBGA版、日本語版と英語版は同時に有効にできます。[PostgreSQLの部分索引](https://www.postgresql.org/docs/current/indexes-partial.html)

<a id="rule-graph-selection"></a>
<a id="api-response"></a>
## APIで版を選び、その版のルールを読む

1. `GET /api/games/{slug}/rule-sets` で候補を取得します。`RuleSetListResponse` は `status`、`game_id`、`slug`、`rulesets[]` を返します。移行前や未登録のゲームは `not_available` と空配列を返し、旧ゲーム項目から候補を補いません。
2. `GET /api/games/{slug}/rule-graph` に `rule_set_id` を渡して、指定した版だけを読みます。省略時に読めるのは有効な候補が1件の場合だけです。複数あるときは `not_available` を返し、更新順や版名で選びません。

<a id="presentation-projection-boundary"></a>
<a id="component-catalog-contract"></a>
## 手順もカードも、選んだ版にそろえる

[表示の仕様](PRESENTATION_PROJECTION_V1.md)（#151）は選択した版のルールグラフ・概念・出典から表示を作り、要求と出力で `rule_set_id` を追跡できるようにします。対象が一意に決まらなければ表示を作りません。進行・準備・得点・終了条件は別の版から補わず、出典の矛盾は [記述と出典の仕様](CLAIM_EVIDENCE_V1.md) で版ごとに保持します。

[構成物カタログ](COMPONENT_CATALOG_V1.md)（#173）も `ruleset_id` に属します。同名のカードでも、版によって異なる値や能力を別々に保持できます。

<a id="migration--rollback"></a>
## 既存のデータを残して切り替える

[移行013](../backend/app/db/migrations/013_ruleset_identity.sql) は、既存の `rule_sets` と未入力の版区分を保持し、一意性・派生関係・状態の制約を更新します。複数の版が有効になった後は、旧制約に戻せません。切り戻しが必要なら、データを保持したまま読み取りを停止します。

<a id="related-issues"></a>
関連仕様：全体設計 #148、ルールグラフ #149、表示 #151、構成物 #173、版の識別 #174、記述と出典 #175。
