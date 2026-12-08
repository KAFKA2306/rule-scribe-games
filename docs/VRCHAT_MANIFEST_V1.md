# VRMineに渡すゲームの仕様（BoardGameModule Manifest v1）

選んだ一つのルールセットを、VRMineが読み込めるマニフェストに変換します。ルールの正本は `Game / RuleSet / RuleGraph / ComponentCatalog` のままです。実行は `moduleId` で指定した、検証済みのVRMineモジュールが担います。

<a id="purpose"></a>
<a id="source-boundary"></a>

## 変換に渡すもの

- `GameDetail` と、対象を明示した一つの `RuleSet`
- その版の `RuleGraphReadResponse` と、あれば同じ版の `ComponentCatalog`
- 対応する実行モジュールと機能を指定した `ModuleBinding`
- タイムゾーン付きの生成日時 `generatedAt`

変換時に時計・ネットワーク・DB・LLMを使わず、同じ入力から同じ `canonical_json()` を作ります。実行機能の対応状況は `ModuleBinding` に明示します。指定のない機能は `unknown`。ルール文や構成物の名前から推測しません。

<a id="identity-isolation"></a>

## どの版か一致しなければ停止する

`GameDetail.id` と `RuleSet.game_id`、ゲームのslugと `RuleGraphReadResponse.slug`、`RuleSet.ruleset_id` と `RuleGraphReadResponse.rule_set_id` を照合します。言語・版・出典の改訂が分かる場合はその情報も照合し、構成物一覧は `ComponentCatalog.ruleset_id` で同じ版に結びます。BGA版、物理版、モバイル版は版ごとに変換します。

<a id="contract"></a>

## マニフェストに入る情報

[JSON Schema](../schemas/vrchat/board-game-module-manifest-v1.schema.json) が出力の正本です。キーはcamelCaseです。

| 用途 | 項目 |
| --- | --- |
| ゲームと版 | `gameId`、`slug`、`rulesetId`、`locale`、`revision` |
| 実行モジュール | `moduleId`、`moduleVersionRange`、`supportedPlatforms`、`interactionProfile`、`playerCount` |
| 対応機能 | `capabilities` に全項目の `supported`・`unsupported`・`unknown` |
| ルールと根拠 | `rules` のルールID、`componentSetRefs`、`evidence` の出典・記述・根拠・確認情報への参照 |
| 形式と生成日時 | `schemaVersion`、`sourceSchemas`、`generatedAt` |

<a id="rule-references"></a>

`rules` は、準備・進行段階・手番・行動・条件・効果・得点・ラウンド終了・ゲーム終了・勝利・例外・対象指定・競合解決・派生ルールを、安定した `rule_id` で参照します。ルールブック全文、元の画像、任意のHTML、実行式、Udon／UdonSharpコードは契約の対象外です。

<a id="compatibility"></a>

## VRMineが読み込める条件

`schemaVersion` はマニフェストの形式、`sourceSchemas` は生成元のRuleSet・RuleGraph・ComponentCatalogの形式です。`moduleId` は表示名と独立した実行モジュールのID。VRMineが `moduleVersionRange` を解釈し、形式を理解できない場合や互換モジュールが導入されていない場合は停止します。

<a id="verification-fixtures"></a>
<a id="next-work"></a>

カード中心、タイル中心、ダイス・トークン中心の[入力例](../evaluation/vrchat/manifest-v1-fixtures.json)と[既存テスト](../backend/tests/test_vrchat_manifest.py)で契約を確認できます。[変換仕様 #183](https://github.com/KAFKA2306/rule-scribe-games/issues/183) · [カタログ配布 #184](https://github.com/KAFKA2306/rule-scribe-games/issues/184) · [移植可否と権利 #185](VRCHAT_READINESS_AUDIT_V1.md) · VRMine #32（実行モジュールの契約と登録）。
