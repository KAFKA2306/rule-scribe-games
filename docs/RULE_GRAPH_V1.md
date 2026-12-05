# ルールグラフ v1

仕様の正本：Issue #149  
スキーマ：`1.0`

<a id="purpose"></a>
## 同じルールを、詳細・早見表・図に使う

確認済みのルールを「準備」「条件」「効果」などの要素に分け、順番や例外を関係として記録する。たとえば、ある条件でだけ追加の手番が発生するなら、その条件と効果を結び付ける。この記録を詳しいルール、Quick Rules、UGUG、図解、ルール別APIで共用する。`rules_content`、`setup_summary`、`gameplay_summary`、`end_game_summary` は従来の表示欄として残す。

根拠がないルールはグラフに入れない。`unknown` と `unverified` はそのまま扱う。

<a id="identity-and-provenance-boundary"></a>
## 版と出典を区別する

グラフは一つの版（`games.id`）に属し、作品本体（`game_works.id`）にも結び付けられる。表示を生成するときに版や言語の情報が失われないよう、`language_code`、`edition_label`、`source_revision` を有効な `rule_set` に持つ。

ルール要素には `source_claim_ref`、`evidence_ref`、`source_url`、`source_locator` を付けられる。これらは #71 と #139 が定める出典・信頼度の記録に接続するための識別子。

<a id="node-types"></a>
## ルールの要素

| 種類 | 意味 |
| --- | --- |
| `setup` | 開始前の準備 |
| `phase` | 名前のあるフェーズ |
| `turn` | 手番や起動の順番 |
| `action` | プレイヤーが取れる行動 |
| `condition` | ルールが適用される条件 |
| `effect` | 状態の変化や行動の結果 |
| `scoring` | 得点や進行のルール |
| `round_end` | ラウンド・ハンド・章の終了 |
| `game_end` | ゲームの終了 |
| `victory` | 勝者や成功の判定 |
| `exception` | 基本ルールを上書き・限定する例外 |
| `targeting` | 選べる人や物 |
| `conflict_resolution` | 同点・優先順位・同時発生の処理 |
| `variant` | 任意ルールや別ルールとの差分 |

<a id="edge-types"></a>
## 要素どうしの関係

- `contains`: フェーズに行動が含まれるなどの構成関係。
- `next`: 正式な進行順。
- `condition_effect`: `condition` から `effect` への対応。APIは起点と終点の種類も照合する。
- `results_in`: 行動の結果や状態の変化。
- `overrides`: 例外から、その例外が上書きする基本ルールへ。
- `targets`: 対象の選び方から、選べる対象・行動・効果へ。
- `variant_of`: 任意ルールから、変更される基本ルールへ。
- `requires`: 前提や依存関係。

<a id="postgresql-layout"></a>
## PostgreSQLでの対応

```mermaid
erDiagram
    GAMES ||--o{ RULE_SETS : edition
    GAME_WORKS ||--o{ RULE_SETS : work
    RULE_SETS ||--o{ RULE_NODES : contains
    RULE_SETS ||--o{ RULE_EDGES : contains
    RULE_NODES ||--o{ RULE_EDGES : from
    RULE_NODES ||--o{ RULE_EDGES : to
```

## API

`GET /api/games/{slug}/rule-graph`

要素の種類を絞るには、任意の `types` を繰り返す。

`?types=game_end&types=scoring&types=exception`

応答の状態：

- `available`: 有効な正本のルールセットがある。
- `not_available`: ゲームはあるが、グラフが未登録、DB未移行、または代替のローカルDBを使用中。

`not_available` のときは要素と関係を空で返す。

<a id="legacy-migration-map"></a>
## 従来の表示欄から移すとき

| 従来の欄 | 移行先 |
| --- | --- |
| `setup_summary` | 一つ以上の `setup` |
| `gameplay_summary` | `phase` / `turn` / `action` / `condition` / `effect` などの要素と進行順 |
| `end_game_summary` | `game_end`。勝利条件にも根拠があれば `victory` |
| `rules_content` の得点説明 | `scoring` |
| FAQや既知の例外 | `exception` + `overrides` |
| プレイヤーやカードを対象にする際の制約 | `targeting` + `targets` |
| 任意の遊び方 | `variant` + `variant_of` |

版・言語・出典を結び付けられない従来の説明は、未解決のまま扱う。

<a id="projection-rules"></a>
## 表示を生成するとき

Quick Rules と今後のUGUG・図解は、グラフの要素から生成する。文を短くしても、`rule_id` で元の記述へたどれるようにする。グラフにないルールは足さない。

<a id="validation"></a>
## スキーマとDBの制約

Pydanticは `rule_id` の重複、存在しない要素への参照、条件と効果の組み合わせの誤り、`not_available` なのに要素がある応答、未定義の種類を拒否する。

SQLは要素の種類と参照先を制約する。有効なルールセットを一つに絞る単位は、ゲーム全体ではなく、ゲーム・版・言語・プラットフォーム・改訂・派生ルールの組み合わせ。たとえば、同じゲームの物理版とBoard Game Arena版は同時に有効にできる。[ルールセットの識別](RULESET_IDENTITY_V1.md)・[DBの一意制約](../backend/app/db/migrations/013_ruleset_identity.sql)。

<a id="primary-references"></a>
## 一次資料

- W3C PROV-O: https://www.w3.org/TR/prov-o/
- W3C SHACL Recommendation: https://www.w3.org/TR/shacl/
