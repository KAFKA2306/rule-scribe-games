# ゲーム情報の再生成：旧設計

このメモは、Geminiでゲーム情報を再生成する**当時の案**です。現在の登録方法は[ゲーム追加ガイド](CURATED_GAME_FAST_PATH.md)、検索と登録の分け方は[構成図](diagrams.md)にあります。

<a id="core-philosophy"></a>
<a id="api-specification"></a>
<a id="implementation-rules"></a>
## 当時の仕組み

旧案の入口は `PATCH /api/games/{slug}?regenerate=true`。入力の確認、Geminiによる生成、JSONの検査、DBへの保存を1回の同期処理で行い、成功時は更新結果を200で返す設計でした。途中で失敗したら500で止め、原因はサーバーログに残します。

`fill_missing_only=true` なら空欄と `null` だけを埋め、既定の `false` なら他の項目も更新する案でした。どちらでも `id` と `slug` は維持し、タイトル変更でURLを変えません。

<a id="anti-patterns-forbidden"></a>
途中結果を成功として返さず、その場で止めるのが設計の要点でした。[旧案の全文](https://github.com/KAFKA2306/rule-scribe-games/blob/87d315891021776f49316f2cb65edda6bc32468e/docs/prompts_strategy.md)。
