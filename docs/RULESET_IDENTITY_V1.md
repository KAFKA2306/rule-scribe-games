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

## Lifecycle and verification

### status

- `unknown`
- `active`
- `superseded`

`superseded` RuleSetは`is_active=false`でなければなりません。`active` RuleSetは`is_active=true`でなければなりません。既存recordはmigration時に根拠なく`active`へ昇格させず、`status=unknown`を保持します。

### verification_status

- `unknown`
- `source_bound`
- `verified`
- `rejected`

出典URLが付いている状態と、どの版のルールかを確認できた状態は別です。ルール個々の記述は[記述と出典の仕様](CLAIM_EVIDENCE_V1.md)（#175）で扱います。

## Relations

RuleSet間の関係は`base_rule_set_id + relation_type`で明示します。

- `derived_from`
- `variant_of`
- `translation_of`
- `supersedes`

`variant_of`は`variant_label`必須です。self relationは禁止します。

PROV-Oのderivation semanticsと整合するよう、派生関係はGame identityの複製ではなくRuleSet間relationとして保持します。

Primary reference: https://www.w3.org/TR/prov-o/

## PostgreSQL constraints

旧schemaの以下を廃止します。

```text
UNIQUE(game_id, version)
UNIQUE active RuleSet per game
```

これらは同一Gameに物理版+BGA版、またはja+enを同時保持できないためです。

v1ではidentity軸ごとに:

- `(game, edition, language, platform, revision, variant, version)` の重複を禁止
- active uniquenessは同じidentity軸の組み合わせ内だけに限定

します。異なるplatform/languageのactive RuleSetは同時に存在できます。

PostgreSQL partial unique index reference: https://www.postgresql.org/docs/current/indexes-partial.html

<a id="rule-graph-selection"></a>
## ルールグラフは版を指定して読む

候補は `GET /api/games/{slug}/rule-sets` で取得します。`GET /api/games/{slug}/rule-graph` に `rule_set_id` を渡すと、そのゲームに属する指定のルールセットだけを読みます。

版を指定せずに読めるのは、後方互換のため有効なルールセットが1件だけの場合です。複数あるときは `not_available` を返します。更新順や版名で代わりの版を選ぶことはありません。

## Presentation Projection boundary

#151 Presentation Projection は別truth storeを作らず、必ず選択済みRuleSetのRule Graph / Concept / Evidenceから生成します。

- projection request/outputは対象`rule_set_id`を追跡可能にする
- active RuleSetが複数ある場合、projection側でpublisher/BGAや言語を自動mergeしない
- `rule_set_id`未選択でtruth boundaryが一意でなければfail-closedする
- Quick Rules / setup / scoring / end condition等を別RuleSetから継ぎ合わせない
- source間の矛盾は上書きで消さず、#175のClaim/Evidence BindingでRuleSetごとに保持する

これにより、同じGameのpublisher rulesとplatform implementationで記述が異なっても、表示projectionが暗黙に混合しません。

## API response

`RuleSetListResponse`は:

- `status`
- `game_id`
- `slug`
- `rulesets[]`

を返します。migration未適用、またはcanonical RuleSet未登録の場合は、Gameが存在していても`status=not_available`・空配列を返し、legacy Game fieldからRuleSetを生成しません。

## Component Catalog contract

#173で導入するComponent Catalogは必ず`ruleset_id`へ所属させます。同名カードでも、改訂版・digital implementation・variantで値や能力が異なる場合に上書きしないためです。

## Migration / rollback

Migration: `backend/app/db/migrations/013_ruleset_identity.sql`

- 既存`rule_sets`を破棄しないadditive migration
- edition/language/platform/revisionの自動backfillをしない
- old one-active-per-game indexを削除
- identity-scope uniquenessへ移行
- relation/lifecycle/verification constraintsを追加

Rollbackで旧`one active per game`制約を復元すると複数RuleSetを表現できなくなるため、production dataに複数active identityが入った後は単純rollbackしません。必要時はread pathをfail-closedにし、dataを保持したままapplication側を停止します。

## Related issues

- #148 Ontology v2
- #149 Rule Graph
- #151 Presentation Projection
- #173 Component Catalog
- #174 RuleSet identity
- #175 Claim/Evidence Binding
