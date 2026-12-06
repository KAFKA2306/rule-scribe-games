# ゲームを探してルールを読むまで

[ボドゲのミカタ](https://bodoge-no-mikata.vercel.app/)では、登録済みのゲームを探す経路と、根拠資料をそろえてゲームを登録する経路を分けています。検索結果が空でも、その場で新しいゲームデータは作りません。

<a id="search--metadata-generation-flow"></a>
## 探す：作品名から、版と根拠にたどる

**Reactの画面 → FastAPIの公開API → 登録済みのゲーム・ルール・出典**

一覧と絞り込みは `GET /api/games`、名前検索の入口は `GET /api/search` です。[公開APIの定義](../backend/app/routers/games.py)には、ゲーム詳細、ルールセット、出典を読む経路があります。作品を選んだあとは、手元の版に合うルールと、その記述を支える資料を確認できます。

<a id="component-architecture"></a>
## 登録する：出典をそろえてから公開する

**公式資料 → `data/curated-games/<slug>.json` → main → 公開カタログ**

作品が同じでも、版・言語・プラットフォームが違えばルールを分けます。登録と更新は[ゲーム追加ガイド](CURATED_GAME_FAST_PATH.md)、ルールと出典の関係は[記述と出典の仕様](CLAIM_EVIDENCE_V1.md)を参照してください。

検索時にGeminiで生成してDBへ保存する案と、その失敗時の挙動は[旧構成図](https://github.com/KAFKA2306/rule-scribe-games/blob/0fa688eaf87d815237b3341bcff9e67e94b2d0f5/docs/diagrams.md)に残しています。
