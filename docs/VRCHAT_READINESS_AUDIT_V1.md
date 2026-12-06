# VRChat移植の準備状況 v1

[Issue #185](https://github.com/KAFKA2306/rule-scribe-games/issues/185)

<a id="purpose"></a>

## 何が揃えば移植に進めるか

VRMineで動かすためのルール、実行モジュール、素材の権利を版ごとに確認する。判定は正本の `RuleSet` ごとに1件。正本のルールセットがないゲームも `blocked` の1件を残す。

<a id="readiness-decision"></a>

| 優先順 | 判定 | 条件 |
| ---: | :--- | :--- |
| 1 | `unsupported` | 版が無効・旧版、または実行環境が非対応と明示 |
| 2 | `blocked` | データや実行環境が不足、または必須の機能が非対応 |
| 3 | `review-required` | 根拠や権利の確認が必要、または必要機能が未確定 |
| 4 | `ready` | 上の条件に該当しない |

`promotableToCatalog` は `readinessStatus == ready` と同じ。#184で `playable` に進めるのは `ready` のみ。

<a id="source-of-truth-boundary"></a>
<a id="rule-coverage"></a>

## ルールは版ごとに、項目単位の根拠から読む

`GameDetail`、`RuleSet`、`RuleGraphReadResponse`、`ComponentCatalog` と構成物一覧、#184の版付き `module-bindings-v1.json`、#183の決定論的なマニフェスト生成処理を使う。旧 `structured_data.mechanics`、自由記述、作品名やBGG分類、LLMの解釈から実行可否を決めない。

版ごとに準備、進行（`phase` または `turn`）、行動、処理（`effect` または `conflict_resolution`）、終了、勝利の6項目を確認する。不足はデータ不足。既存の `RuleNode` は `source_bound` または `verified` で、該当項目の `evidence_ref` があるときに根拠として使う。文書URLや主張の参照だけでは項目を裏づけられない。#175の根拠移行が済んでいなければ `review-required` とする。

版をまたいで穴埋めしない。同じ言語・版・プラットフォームに複数の有効なルールセットがあれば `AMBIGUOUS_ACTIVE_RULESET_IDENTITY` とする。本番の `StrictVrchatReadinessAuditService` がこの判定を担い、カタログのページ送りとは分ける。

<a id="capability-requirements"></a>

## 実行機能は、必要と書かれたものだけを拾う

#183の対象は `turn-based`、`simultaneous`、`hidden-information`、`deck`、`dice`、`tokens`、`board`、`score`、`timer`、`realtime`、`dexterity`。項目単位で根拠が付いた `source_bound` または `verified` の `RuleNode` が、`metadata.vrchat_capabilities` に明示した場合だけ `required` または `not-required` とする。

```json
{
  "vrchat_capabilities": {
    "deck": "required",
    "hidden-information": "required",
    "dexterity": "not-required"
  }
}
```

カードだけでは山札・シャッフル・ドロー、タイルだけでは盤面状態、人形やマーカーだけでは汎用トークン、勝利条件だけでは数値スコアを必要とする根拠にならない。明示された条件同士が矛盾すれば根拠不足。根拠がなければ `unknown` とする。

<a id="component-completeness"></a>

構成物の全件掲載を証明する項目は現行v1にないため、カタログがあっても `COMPONENT_COMPLETENESS_UNKNOWN`。#178で完全・部分・不明の状態を扱えるようになれば、その状態を参照する。

<a id="runtime-reconciliation"></a>

## 実行モジュールと素材の権利

#184の実行モジュールは `(slug, rulesetId)` の完全一致で照合する。

- 登録がない：`MODULE_BINDING_NOT_REGISTERED`
- 必須機能が `supported` ではない：`REQUIRED_RUNTIME_CAPABILITY_MISSING`
- 公開状態が `unsupported`：`unsupported`
- 互換性と正本の入力が揃う：#183の生成処理が成功した場合のみ `manifestProjectable=true`

VRMine #32で、実際に導入されたモジュールと版・機能を実行側の台帳から読めるようにする。それまではRuleScribe側の登録を使い、不足モジュールは `blocked` とする。

<a id="rights-policy"></a>

素材の既定は `generic-only`。出典URL、出版社、公開の有無から、絵・カード画像・アイコン・ルールブック等の再利用権を推定しない。現在は各版に `SOURCE_ASSET_REUSE_UNVERIFIED` が付くため、他の条件が揃っても `review-required` とする。汎用の形状、VRMine独自のUI、確認済みのゲーム仕様は、元の素材を複製せず実装できる。将来の権利定義では「許可」「不許可」「未知だが代替可」「素材が必須で停止」を区別する。

<a id="full-catalog-artifact"></a>

## 全件結果を読む

`scripts/audit_vrchat_readiness.py` は指定されたSupabaseを100件ずつ読み、ローカルへの代替や0ゲームを失敗とする。JSONは型付きの全件結果、CSVはゲーム・版ごとに1行。阻害条件の存在は監査結果であり、全件を漏れなく判定できていればワークフローは成功とする。

PRはコンパイル・lint・固定データでの契約確認だけ。本番認証情報を使う読み取り専用の全件実行は、信頼された `main` へのpush、`workflow_dispatch`、または日次スケジュールに限る。本番環境の情報を取得し、全ゲームが結果に含まれることを確認してJSONとCSVを保存する。

<a id="relationship-to-184-production-deployment"></a>

## 本番公開とは別の判定

#184のAPI実装はマージ済みだが、公開先での疎通確認と、#183のマニフェストだけではなくカタログ応答全体のJSON Schema検証が残る。#185はマージ済みの仕様とSupabaseの正本を使う。#184の本番確認とVRMineの実行条件が揃うまで、#185の結果をVRChatで遊べることの証明には使わない。
