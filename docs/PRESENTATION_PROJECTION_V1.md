# 版と出典をそろえてルールを表示する

<a id="purpose"></a>

**Presentation Projection v1は、選んだ版の確認済みルールから、手順・用語集・検索向けデータを生成します。** 表示文は別に保存しません。正本のルールと根拠が更新されれば、次の読み出しから表示に反映されます。

<a id="core-rules"></a>

## 表示するルールの条件

1. 対象の `RuleSet` を `rule_set_id` で明示します。物理版やBGA版を自動で選ばず、基本ルールと `variant` は別のルールセットで扱います。
2. `Claim.lifecycle_status=accepted` で、根拠に `supports` があり `contradicts` がない記述を使います。出典URL・出版社名・`verification_status` だけでは採用しません。
3. `Claim.normalized_payload.statement` が現行の `RuleNode.normalized_statement` と完全に一致するものから、claim ID順で最初の一致を使います。旧版の記述、根拠不足、旧 `structured_data` は補完に使いません。

## API

```http
GET /api/games/{slug}/presentation?rule_set_id=...&language_code=ja
```

<a id="failure-semantics"></a>

| 応答 | 意味 |
| --- | --- |
| `404` | ゲームが見つからない |
| `200` ＋ `status=not_available` | ゲームはあるが、指定の版が不明・無効か、表示できるルール・用語がない |
| サーバーエラー | 読み取りに失敗した |

<a id="sections"></a>

## 表示欄と入力

<a id="quick-rules"></a>

- **QUICK RULES**：基本ルールの `RuleNode` から、準備、フェーズ・手番・行動、条件・効果、ラウンド終了、例外・対象指定・競合解決、得点、終了・勝利を表示します。

<a id="setup--game-flow--end-condition--scoring"></a>

- **SETUP / GAME FLOW / END CONDITION / SCORING**：QUICK RULESと同じ `ProjectedRule` を種別で分けます。詳しい説明と早見表が別々に更新されることを防ぎます。

<a id="glossary"></a>

- **GLOSSARY**：選択した版の `rule_node_concepts` とゲームの `game_concepts` の両方に検証済みのリンクがあり、後者の用途が `core` または `glossary` の語を使います。概念は `active` かつ `verified` で、指定言語か英語の優先ラベルが必要です。ゲームに紐づくだけで版との関係がない語は除きます。

<a id="synopsis"></a>
<a id="common-errors"></a>
<a id="pro-tips"></a>
<a id="v1で表示できない項目"></a>

SYNOPSISは概要の根拠を結ぶ仕様が未定義、COMMON ERRORSとPRO TIPSは間違い・助言を根拠に結ぶ機能が未実装のため `not_available`。旧 `structured_data.rule_mistakes` や `structured_data.pro_tips` は代用しません。

<a id="evidence-trace"></a>
<a id="seo--json-ld"></a>

## 根拠と検索向けデータ

各 `ProjectedRule` は `rule_id`、種別、現行の記述、順序、`claim_id`、`claim_lifecycle=accepted`、`support_status=supported`、根拠となる `source_ids`（1件以上）を持ちます。出典URLなどは #175 のEvidence APIでたどれます。

`projection_to_json_ld(projection, title)` は同じ表示用データから、版を `PropertyValue(propertyID=ruleSet)`、QUICK RULESを `subjectOf` の `CreativeWork`、GLOSSARYを `about` の `DefinedTerm` に変換します。取得できない欄は出力せず、JSON-LDは都度生成します。既存のSEO表示も #153 でこの入力に統合します。

<a id="tests"></a>

## 確認する振る舞い

未採用・根拠の対立・古い記述・別版を除き、古い主張の後に現行の主張があっても採用します。版の指定、出典件数、欄ごとの状態、JSON-LDの入力、404と `not_available` の区別を確認します。

<a id="related"></a>

関連：#148 Ontology v2、#149 Rule Graph、#150 Concept taxonomy、#151 Presentation Projection、#175 Claim/Evidence Binding、#176 Components UI、#153 legacy migration。
