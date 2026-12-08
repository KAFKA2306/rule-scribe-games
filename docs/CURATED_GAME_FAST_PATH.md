# 公式資料からゲームを追加する

ゲームごとの正本は `data/curated-games/<slug>.json` です。ファイル名、`spec.slug`、コマンドの `GAME` を揃えます。候補から公開まで同じ行き先を使い、候補一覧・公式ルールブックやFAQの写し・ゲーム別の新しいseed SQLを増やしません。旧seedは移行履歴です。

<a id="canonical-source"></a>

| 段階 | 同じJSONに書くこと |
| --- | --- |
| `candidate` | `preference` は必須。公式資料と作品・版を調査中なら `source` と `game` は省略可 |
| `curated` | 根拠が揃ったら同じファイルに `source`・`game` を足して段階を変更。出典を確認したルールは `ruleset`、既存仕様で表せるゲーム固有の条件は `assertions` |

公開処理は `ruleset` を既存の RuleSet・RuleNode・Claim・Evidence に反映します。作品・版・言語・出典を一つの記録からたどれます。

<a id="change-and-merge-conditions"></a>
<a id="validation-performed-before-merge"></a>

## 手元で確認する

```bash
task game:add GAME=<slug>
```

このコマンドはJSONと項目間の条件・`assertions` を読み、公式資料にアクセスできるか、本番のslugが同じ作品・版・言語を指すかを確認します。生成物を作り直し、使った資料の版と `getCuratedRuleGuide(slug)` の読取結果を照合します。本番には書き込まず、配布用の認証も不要です。

変更に応じて `task game:check GAME=<slug>` でも確認できます。GitHub ActionsのCI通過はマージの必須条件ではありません。直接mainを変える場合も、JSONの仕様・出典の契約を守ります。

<a id="product-release-conditions"></a>
<a id="publishing-from-main"></a>

## mainから公開する

**カタログへの登録と、画面の配布は別です。**

| ワークフロー | 担当 |
| --- | --- |
| `Curated game release` | main pushで追加・変更されたゲームの公式資料と本番IDを再確認し、`curated` だけを本番カタログへ登録。登録後にカタログの結果を読み戻す |
| `Vercel Deployment` | 配布枠内で、本番画面を対象のmainコミットへ更新 |
| `Curated game release verification` | 上のどちらかの成功後に本番を確認。片方の完了が先なら確認が一度失敗しても、後から終わるワークフローが再度確認を起動 |

カタログの書き込みは既存の公開処理が `curated_game_fast_path_v2.py publish --game <slug>` を呼び出します。削除は別の廃止変更として扱い、公開処理では拒否します。ゲームJSONに変更がなければ本番環境の準備を省き、候補は書き込みません。本番の `SUPABASE_URL` と `SUPABASE_SERVICE_ROLE_KEY` は既存のVercel本番環境から読みます。ブラウザ用の公開・匿名キーとは別です。

<a id="generated-artifacts"></a>

## 生成物の置き場

`frontend/scripts/generate-curated-game-artifacts.mjs` が `frontend/src/lib/generatedCuratedRuleGuides.js` と `frontend/public/curated-guides-manifest.json` を作ります。Python側もこの生成処理を呼び出します。Gitに入れるのは正本のJSON。生成物はgitignoreの対象です。

<a id="production-verification"></a>
<a id="completion"></a>

## 公開結果を読む

カタログは本番APIと `/games/<slug>` で、作品・版と確認済み項目を照合します。画面配布を含む変更では、配布したコミットと `curated-guides-manifest.json` を確かめます。正本から生成物が再現でき、変更に必要なカタログ・画面の確認が済んだら完了です。マージ済みでも、必要な公開・確認が失敗した工程は `UNRELEASED/UNVERIFIED` です。

```bash
task game:verify GAME=<slug>
task game:release-check
```

ゲーム追加と無関係な配布基盤の修正は別の変更で扱います。
