https://bodoge-no-mikata.vercel.app/

# ボドゲのミカタ（RuleScribe Games）

遊ぶゲームを選び、手元の版に合ったルールと出典を確認するためのサイトです。作品名の日本語・英語表記や別名で探し、ゲームごとのページで版、用語、ルールの流れ、構成物を読めます。

## 版と出典を分ける

ゲーム本体と、版・言語・プラットフォームごとのルールを分けて管理します。各記述（`Claim`）は、対象のルールセット（`RuleSet`）と根拠（`Evidence`）へ結び付けます。画面は選択した版の確認済みデータから生成します。

## 開発する

```bash
task setup
task dev
task lint
```

ゲームを追加・更新する入口は `data/curated-games/<slug>.json` と次のコマンドです。

```bash
task game:add GAME=<slug>
```

このコマンドはPRの準備と読み取り確認を行い、マージ後に公開処理が反映します。

- `frontend/`：React/Viteの画面とゲーム別ページ
- `api/`・`backend/app/`：Vercelの入口、FastAPIとSupabaseによるルール・出典の提供
- `docs/`：仕様と運用。[Issueの書き方](docs/ISSUE_GUIDE.md)

MIT © 2026 RuleScribe Games contributors
