# VRChat Manifest Catalog v1

ボドゲのミカタで登録済みのゲームと版を探し、その版のVRChat用マニフェストを読むAPIです。ルールの正本はゲーム側に置き、VRChat側は公開済みの宣言だけを読みます。[実装案件 #184](https://github.com/KAFKA2306/rule-scribe-games/issues/184)

<a id="public-read-contract"></a>
## カタログと版を取得する

- `GET /api/vrchat/v1/catalog`：公開カタログを読む。
- `GET /api/vrchat/v1/manifests/{slug}/{ruleset_id}`：指定した版のマニフェストを読む。

どちらもJSONと `ETag` を返します。カタログと選択した版を保存し、操作のたびに読み直さず、再確認時に保存したETagを `If-None-Match` で送ります。一致すれば本文なしの `304 Not Modified` が返ります。

`Cache-Control: public, max-age=300, stale-while-revalidate=3600`

<a id="manifest-response-states"></a>
## 応答にマニフェストが含まれる条件

| 状態 | 意味 |
| --- | --- |
| `available` | BoardGameModule Manifest v1を `manifest` に返す |
| `not_registered` | 登録にその作品・版の組がない |
| `unavailable` | 登録済みで公開できる状態ではない |
| `unsupported` | 現行ランタイムに対応していない |
| `retired` | 公開を終了した |
| `invalid` | `playable` の登録はあるが、正本からその版を照合できなかった |

`manifest` を含めるのは `available` だけです。この条件は応答スキーマで定義します。

<a id="publication-registry"></a>
## 何を公開するかは登録で決める

`data/vrchat/module-bindings-v1.json` が公開登録の正本です。`(slug, rulesetId)` を [BoardGameModule Manifest v1](VRCHAT_MANIFEST_V1.md) の `ModuleBinding` に結び、`playable`、`unavailable`、`unsupported`、`retired` を記録します。`playable` 以外には機械可読の `reasonCode` が必要です。

初期登録は空です。公開前の全件調査、権利、阻害要因は #185、実行モジュールの互換性はVRMine #32で扱います。

<a id="fail-closed-behavior"></a>
## 同じ版のルールで組み立てる

`playable` の登録を返す前に、サーバーが `GameDetail`、指定どおりの `RuleSet` と Rule Graph、利用可能な Component Set・Property Definition、#183 の決定論的な投影結果を照合します。必須の識別子や Rule Graph が不足・不一致・無効なら、カタログと個別応答を `invalid` にします。別の版・言語・プラットフォームで補いません。

登録が `unavailable`、`unsupported`、`retired` なら、正本を再取得せずその状態を返します。

<a id="versioned-external-schemas"></a>
## 配布形式とゲームの宣言は別々に版を管理する

JSON Schema Draft 2020-12の定義は以下に置きます。

- `schemas/vrchat/manifest-catalog-v1.schema.json`
- `schemas/vrchat/manifest-read-response-v1.schema.json`
- `schemas/vrchat/board-game-module-manifest-v1.schema.json`（応答スキーマが参照）

<a id="revisions-and-compatibility"></a>
カタログは配布形式の `schemaVersion`、ゲーム宣言の `manifestSchemaVersion`、公開項目のSHA-256である `catalogRevision` を持ちます。各項目に `moduleId`、`moduleVersionRange`、状態、理由、マニフェストのパスを載せます。マニフェストは元の版のリビジョンと `generatedAt` を持ち、カタログや本文が変わればETagも変わります。

<a id="security-boundary"></a>
## 公開APIは読み取り専用

このAPIは `GET` のみで、認証情報やサービスロールの秘密を受け取りません。`moduleId` と対応機能はサーバー側の登録で決まり、クライアントから任意のモジュールを指定して公開状態を変えることはできません。

<a id="verification"></a>
## 既存の確認方法

`backend/tests/test_vrchat_catalog.py` は、空の登録、1回の取得での投影、状態・版・構成物参照、読み取り専用の経路、リビジョンとキャッシュ・`304` を扱います。

`scripts/validate_vrchat_catalog_schemas.py` は #183 のカード中心の例を用い、不正なSHA-256、`reasonCode` がない未公開項目、`available` に本文がない応答、それ以外に本文がある応答を拒否します。CIはこの形式確認にだけ `jsonschema` を使い、#183 の契約と併せてネットワークなしで確認します。

<a id="production-verification-state"></a>
## 2026年8月14日の公開記録

[PR #195](https://github.com/KAFKA2306/rule-scribe-games/pull/195) の統合版 `3458ccfe8e2c64aee67b3c3965a9b61781237de4` はVercelのビルド・環境確認を通過しました。当時は配布枠が `quota_saturated` のため、GitHub Actionsで本番デプロイと公開URLの確認を行っていません。コード側の確認と、公開された2経路の応答確認は別です。現在の公開状態はこの記録では分かりません。
