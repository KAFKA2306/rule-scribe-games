# 記述と出典を結び付ける（Claim / Evidence Binding v1）

<a id="purpose"></a>
<a id="資料を一冊選ぶだけでは個々の記述の根拠にならない"></a>

**手元の版について、表示された記述を資料の該当箇所までたどれるようにする。** 同じルールブックでも、対象年齢と終了条件は別々に裏付ける。

<a id="canonical-entities"></a>
<a id="何を記録するか"></a>

## 記述・資料・根拠

<a id="evidencesource"></a>
<a id="sourcelocator"></a>
<a id="claim"></a>
<a id="evidencebinding"></a>

| 名前 | 記録するもの |
| --- | --- |
| `RuleSet` | 記述の対象となる版・言語 |
| `Claim` | 固定の `claim_id`、`ruleset_id`、種類、正規化した内容、対象、生成元、審査状態（`unknown`・`candidate`・`accepted`・`rejected`） |
| `EvidenceSource` | 固定の `source_id`、URLまたは資料ID、種類、取得時の情報、判明している出版元・プラットフォーム・言語・改訂・日付、`trust_metadata`（#139） |
| `SourceLocator` | ページ、節、アンカー、セレクター、API内のパス、外部の表やリプレイなど資料内の位置。不明なら `locator_id=NULL` |
| `EvidenceBinding` | 記述と資料の関係。`supports`（支持）、`contradicts`（反証）、`contextualizes`（背景）、`unresolved`（未判定） |

資料は複数の版・記述で共有できる。関係は対象の版に属する記述ごとに付け、支持と反証を両方残す。公式資料でも、その記述を支える根拠が揃って初めて `verified` と扱う。

<a id="target-contract"></a>

## 記述の対象は一つ

構成物の根拠は `game_metadata` で代用せず、カタログ内の対象を指す。外部キーは `rule_set_id` を含め、別の版の項目と結び付けない。

<a id="rulenode"></a>
<a id="component"></a>
<a id="componentset"></a>
<a id="propertydefinition"></a>
<a id="componentproperty"></a>
<a id="ability"></a>
<a id="game-metadata"></a>

| `target_type` | 対象の指定 |
| --- | --- |
| `rule_node` | `rule_id` |
| `component` | `component_id`。構成物の名称・数量など |
| `component_set` | `component_set_id`。集合の存在・識別・分類 |
| `property_definition` | `property_key`。項目名・値の型・個数の制約 |
| `component_property` | `component_id`・`property_key`・`ordinal`。#173のキーを使い、UIには別のDB UUIDを持たせない |
| `ability_printed_text` / `ability_normalized` | 同じ `ability_id` でも、印刷文の転記とルールとしての解釈を別の記述にする |
| `game_metadata` | `field_path`（例：`min_age`）。版・言語・プラットフォームをまたいで共有しない |

同じカードでも、コストは確認済み、陣営は未確認という状態を保持できる。

<a id="support-status"></a>

## 根拠で掲載を決める

| 支持 | 反証 | 状態 |
| --- | --- | --- |
| あり | なし | `supported` |
| あり | あり | `contested` |
| なし | あり | `contradicted` |
| なし | なし | `unresolved` |

[表示の仕様](PRESENTATION_PROJECTION_V1.md)（#151）は、審査が `accepted` で、関係が `supported`（`SUPPORTED`）の記述だけを候補にする（`projection_eligible=true`）。`trust_metadata`、出版元、URLのドメインや対象全体の `verification_status` は、個々の記述の裏付けとは別。

## API

対象から根拠を探す：

```http
GET /api/games/{slug}/evidence?rule_set_id=...&target_type=rule_node&rule_id=...
GET /api/games/{slug}/evidence?rule_set_id=...&target_type=component&component_id=...
GET /api/games/{slug}/evidence?rule_set_id=...&target_type=component_set&component_set_id=...
GET /api/games/{slug}/evidence?rule_set_id=...&target_type=property_definition&property_key=...
GET /api/games/{slug}/evidence?rule_set_id=...&target_type=component_property&component_id=...&property_key=...&ordinal=0
GET /api/games/{slug}/evidence?rule_set_id=...&target_type=ability_printed_text&ability_id=...
GET /api/games/{slug}/evidence?rule_set_id=...&target_type=game_metadata&field_path=min_age
```

記述IDから探す：

```http
GET /api/games/{slug}/claims/{claim_id}?rule_set_id=...
```

どちらも `rule_set_id` を明示し、別のゲーム・版から補完しない。読み取り障害は `EvidenceReadError`。根拠がない場合の `not_available` や404と区別する。

<a id="legacy-fields"></a>
<a id="database"></a>

## 保存と移行

- [移行015](../backend/app/db/migrations/015_claim_evidence.sql)で `evidence_sources`、`source_locators`、`claims`、`evidence_bindings` を作る。関係は `(claim, source, locator, relation)` で一意。位置が不明な場合も部分一意索引で `(claim, source, relation)` の重複を防ぐ。4表ともRLSを有効にし、匿名の公開書き込みは追加しない。
- [移行018](../backend/app/db/migrations/018_component_evidence_targets.sql)は、既存の5種類と記述を残し、`component`・`component_set`・`property_definition` を加える。既存データを保持したまま適用できることはPostgreSQLの契約テストで扱う。
- 旧 `rule_nodes.source_claim_ref / evidence_ref / source_url / source_locator` とComponent Catalog v1の `source_ids` は移行用。掲載判定には記述ごとの関係を使う。旧読み取り経路の廃止条件は移行 #153 で定める。

<a id="projection--release-gate"></a>

## 公開時に見ること

#71の出典チェックでは、支持なし、未採用、反証あり、別の版への接続拒否、位置不明の資料への架空位置付けを検知する。集計の入口は `claim_evidence_audit_summary.claims_without_support` と `claims_not_accepted`。

<a id="primary-standards"></a>
<a id="related"></a>

参照：[W3C PROV-O](https://www.w3.org/TR/prov-o/)・[W3C SHACL](https://www.w3.org/TR/shacl/)。関連：#71 出典、#139 信頼性、#148 全体設計、#149 ルールグラフ、#151 表示、#173 構成物、#174 版の識別、#175 記述と出典、#178 構成物の取り込み。
