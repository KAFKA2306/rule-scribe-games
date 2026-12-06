# 版と出典をそろえてルールを表示する

<a id="purpose"></a>

**同じ版の確認済みルールから、手順・用語集・検索向けデータを作る。** Presentation Projection v1は、選んだルールセット（`RuleSet`）の根拠を読み出すたびに照合します。表示文を別に保存しないため、根拠付きのルールが変われば、次の読み出しから表示も変わります。

```text
Game
  └─ RuleSet
       ├─ RuleNode <- accepted Claim <- supporting EvidenceBinding
       └─ Concept <- verified RuleNodeConcept / GameConcept
             ↓
      Presentation Projection
             ↓
   UI / SEO / JSON-LD adapter
```

<a id="core-rules"></a>

## 表示するルールの条件

1. `rule_set_id` で対象の版を指定します。物理版やBGA版を自動で選びません。基本ルールに `variant` を混ぜず、派生・バリアント版は別のルールセットを明示します。
2. `Claim.lifecycle_status=accepted` で、根拠の関係に `supports` があり、`contradicts` がない記述を採用します。`verification_status`、出典URL、出版社名だけでは確認済みにしません。
3. `Claim.normalized_payload.statement` が現在の `RuleNode.normalized_statement` と完全に一致する記述だけ使います。該当する主張が複数あれば、claim ID順で最初の一致を選びます。古い記述が先にあっても、現在の記述を隠しません。

不明・根拠不足・旧版・根拠が対立する情報は補わず、旧 `structured_data` も入力に使いません。

## API

```http
GET /api/games/{slug}/presentation?rule_set_id=...&language_code=ja
```

ゲーム自体が存在しない場合は404。ゲームは存在するがcanonical projection inputが不足する場合は200 + `status=not_available` とする。

## Sections

### QUICK RULES

accepted + supported + current statement一致を満たすbase RuleNodeから生成する。

対象:

- setup
- phase / turn / action
- condition / effect
- round_end
- exception / targeting / conflict_resolution
- scoring
- game_end / victory

### SETUP / GAME FLOW / END CONDITION / SCORING

QUICK RULESと同じcanonical ProjectedRuleをtype別に再投影する。同じRuleNodeを別本文へコピーしないため、詳細ルール更新とsummaryの乖離を防ぐ。

### GLOSSARY

次の全条件を満たすConceptだけを表示する。

- selected RuleSetの `rule_node_concepts` にverified linkがある
- game-level `game_concepts` がverifiedかつusage roleが`core`または`glossary`
- Conceptが`active`かつ`verified`
- requested languageのpreferred label、または英語preferred labelが存在する

RuleSetに紐づかないgame-level glossaryだけを推測表示しない。

<a id="synopsis"></a>
<a id="common-errors"></a>
<a id="pro-tips"></a>

### v1で表示できない項目

| 欄 | `not_available` になる理由 |
| --- | --- |
| SYNOPSIS | 概要の根拠を結び付ける仕様が未定義 |
| COMMON ERRORS | よくある間違いとルールを結ぶ仕組みが未実装 |
| PRO TIPS | 助言・戦略と根拠を結ぶ仕組みが未実装 |

旧 `structured_data.rule_mistakes` と `structured_data.pro_tips` は代用しません。

## Evidence trace

各ProjectedRuleは以下を保持する。

- canonical `rule_id`
- RuleNode type
- current canonical text
- sequence
- accepted `claim_id`
- `claim_lifecycle=accepted`
- `support_status=supported`
- supporting `source_ids`（最低1件）

Source URL等の詳細は#175 Evidence APIでtraceできる。ProjectionはEvidenceの複製storeにならない。

## SEO / JSON-LD

`projection_to_json_ld(projection, title)` がPresentation ProjectionからJSON-LDを決定論的に生成する。

- selected RuleSetは`PropertyValue(propertyID=ruleSet)`としてidentityを保持する
- QUICK RULESは`CreativeWork`として`subjectOf`へ投影する
- GLOSSARYは`DefinedTerm`として`about`へ投影する
- unavailableなCOMMON ERRORS / PRO TIPS等はJSON-LDへ混入しない
- JSON-LD自体はDBへ保存しない

既存SEO rendererは段階移行対象であり、#153のlegacy cleanupまでに同じProjection入力へ寄せる。

## Failure semantics

- Game missing -> 404
- unknown/wrong RuleSet -> `not_available`
- no accepted evidence-backed rules/concepts -> `not_available`
- backend read failure ->例外を`not_available`へ潰さず、server failureとして区別

## Tests

- accepted + supported only
- candidate / unknown / rejected exclusion
- contradiction exclusion
- stale Claim exclusion after RuleNode update
- stale Claimの後ろに現行Claimがある場合の選択
- variant exclusion from base projection
- explicit RuleSet required
- Evidence state / supporting source cardinality
- JSON-LDがcanonical Rule/Conceptだけを含む
- missing projection != missing game
- section status contract

## Related

- #148 Ontology v2
- #149 Rule Graph
- #150 Concept taxonomy
- #151 Presentation Projection
- #175 Claim/Evidence Binding
- #176 Components UI
- #153 legacy migration
