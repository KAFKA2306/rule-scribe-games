# ボドゲのミカタの資料

[ボドゲのミカタ](https://bodoge-no-mikata.vercel.app/)の仕様・編集ガイドです。開発の入口は[README](../README.md)。

## ゲームを追加する

- [ゲーム追加ガイド](CURATED_GAME_FAST_PATH.md)：一次資料を準備し、ゲームを登録する。
- [ルールの書き方](CONTENT_GUIDELINES.md)：初めて遊ぶ人が卓で使える説明を書く。
- [作業規約](../AGENTS.md)：開発時の判断は現行の実装・設定と照らす。

## ルールと出典をどう結び付けるか

| 知りたいこと | 仕様 |
| --- | --- |
| 版・言語・プラットフォーム・改訂の区別 | [ルールセットの識別](RULESET_IDENTITY_V1.md) |
| ルールの流れと記述の関係 | [ルールグラフ](RULE_GRAPH_V1.md) |
| 言語が違っても同じ概念を結ぶ方法 | [用語と概念](CONCEPT_TAXONOMY_V1.md) |
| カードやタイルなどの記録 | [構成物カタログ](COMPONENT_CATALOG_V1.md) |
| 記述の根拠と出典の食い違い | [記述と出典](CLAIM_EVIDENCE_V1.md) |

## 設計の背景を読む

- [旧マスターガイド](PROJECT_MASTER_GUIDE.md)・[構成図](diagrams.md)
- [AIプロンプトの設計メモ](prompts_strategy.md)・[画像生成の調査メモ](画像生成AI.md)
