# 構成物カタログ v1

<a id="purpose"></a>
## 手元の版にあるカード・タイル・コマを調べる

「資源トークン」はゲームをまたいで使う概念（`Concept`）です。特定の版に入っているトークンは構成物（`Component`）として登録します。[概念分類](CONCEPT_TAXONOMY_V1.md)に個々のカードやタイルを並べず、構成物から概念と[ルール](RULE_GRAPH_V1.md)にたどれるようにします。

<a id="ruleset-boundary"></a>
カタログはゲームではなく、版ごとのルールセット（`ruleset_id`、#174）に属します。物理版とデジタル版で名前や `component_id` が同じでも、属性と能力は版ごとに保持します。

<a id="component-kinds"></a>
## 構成物・まとまり・能力

表示上の種類は `card`、`tile`、`token`、`die`、`board`、`figure`、`sheet`、`role`、`marker`、`track`、`other`。ゲーム固有の属性とは別です。

<a id="componentset"></a>
- **まとまり（`ComponentSet`）**：冒険者や地形タイルなどをまとめます。`component_set_id`、`ruleset_id`、正規名、根拠を持ち、種類と親のまとまりは任意です。例：`adventurers`、`quest-cards`、`terrain.tiles`、`resource.tokens`。
<a id="component"></a>
- **構成物（`Component`）**：版内で安定した `component_id`、`component_set_id`、正規名、種類、属性、能力、概念・ルールへの参照、根拠を持ちます。数量は任意です。
<a id="ability"></a>
- **能力（`Ability`）**：`ability_id`、概念・ルールへの参照と根拠を持ち、印刷・原資料の文言と整理した表示名は必要に応じて残します。カードに印刷された文言と、適用するルール（`RuleNode`）を区別します。

<a id="propertydefinition"></a>
## ゲーム固有の属性は、版ごとに型を決める

YROの `faction` や `combat_value` は共通の構成物テーブルに列を追加せず、ルールセットの `PropertyDefinition` で定義します。定義には `property_key`、言語別の `labels`、`value_type`、値の個数を示す `cardinality`、絞り込み・並べ替え可否（`filterable`・`sortable`）、根拠を持ちます。`unit` と列挙値は必要に応じて定義します。

<a id="typed-property-storage"></a>
| 型 | 保存列 |
| :--- | :--- |
| `text` | `text_value` |
| `integer` | `integer_value` |
| `number` | `number_value` |
| `boolean` | `boolean_value` |
| `enum` | `enum_value` |
| `concept_ref` | `concept_ref_id` |
| `component_ref` | `component_ref_id` |

Pydantic と PostgreSQL で同じ型を扱います。`component_properties` の1行に保存する値は型に合う1つ。型と `cardinality`（`one` / `many`）を複合外部キーで定義にそろえ、`one` は部分一意索引で1値に制限します。`component_ref` の参照先は同じルールセット内です。

<a id="concept--rule-bridges"></a>
## 概念・ルール・出典をたどる

構成物からは `component_concepts` と `component_rule_nodes`、能力からは `component_ability_concepts` と `component_ability_rule_nodes` を通じて、概念とルールへたどれます。

<a id="evidence-semantics"></a>
`verification_status` は `unknown`、`source_bound`、`verified`、`rejected`。`source_bound` と `verified` には `source_ids` が必須です。v1の出典は登録項目と資料の対応を示します。個々の属性や主張をどの根拠が支えるかは、#175 の `EvidenceBinding` で扱います。

## API

```http
GET /api/games/{slug}/component-sets?rule_set_id=...
GET /api/games/{slug}/components?rule_set_id=...&component_set_id=...&kind=...
GET /api/games/{slug}/components/{component_id}?rule_set_id=...
```

3経路とも `rule_set_id` を指定します。カタログ未登録の版では一覧と集合を `not_available` として返します。画面は登録状況に合わせて表示します（#176）。

<a id="required-generic-fixtures"></a>
同じモデルで、カード（列挙値・整数・概念参照）、タイル（数値）、ダイスやトークン（構成物への複数参照）を表現します。

## PostgreSQL

<a id="migration--cleanup"></a>
[移行 014](../backend/app/db/migrations/014_component_catalog.sql) は既存のゲーム・ルール・用語・画面に手を入れず、構成物テーブルを追加します。構成物はカタログに書き、旧 `structured_data.mechanics` とは分けます。出典付きデータの投入は #178 で扱います。

テーブルは `component_catalogs`、`component_sets`、`component_property_definitions`、`components`、`component_properties`、`component_abilities` と、概念・ルールを結ぶ上記4表です。全表で行レベルセキュリティ（RLS）を有効にし、サーバー側のサービスから読みます。

<a id="standards"></a>
<a id="related"></a>
- 原典：[SKOS](https://www.w3.org/TR/skos-reference/)、[PROV-O](https://www.w3.org/TR/prov-o/)、[SHACL](https://www.w3.org/TR/shacl/)。
- 関連仕様：全体設計 #148、ルールグラフ #149、概念分類 #150、構成物カタログ #173。
