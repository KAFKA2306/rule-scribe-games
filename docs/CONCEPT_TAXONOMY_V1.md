# 概念分類 v1

仕様の正本：Issue #150  
スキーマ：`1.0`

<a id="purpose"></a>
## 同じ用語から、ゲームごとのルールをたどる

「トリック」の一般的な意味と、スカルキングでどのカードが勝つかは別の情報です。一般の定義は概念に、作品や版に固有の処理はルールに置き、両方を `concept_id` で結びます。表示名を変えても参照先は変わりません。

<a id="skos-alignment"></a>
## 概念の名前と関係

[W3C SKOS](https://www.w3.org/TR/skos-reference/) に沿って、概念と言葉を分けます。言語ごとに優先名 `prefLabel` は最大1件、別名 `altLabel` は複数持てます。関係は直接の上位 `broader`、下位 `narrower`、関連 `related` です。間接的な上下関係は直接の関係として登録せず、同じ概念の組に階層関係と `related` を併記しません。保存方式に RDF は必須ではありません。

<a id="concept-types"></a>
概念の種類は、仕組み `mechanic`、構成物 `component`、資源 `resource`、状態 `state`、プレイヤーの行動 `player_action`、情報構造 `information_structure`、相互作用 `interaction_pattern`、ルールの型 `rule_pattern`。表示名が同じでも、意味の異なる種類は分けます。

<a id="lifecycle"></a>
通常の概念は `active`、廃止は `deprecated`、統合は `merged` で表します。廃止後も旧IDを参照できます。統合時は `replaced_by_concept_id` に移行先を記録します。

<a id="verification-and-provenance"></a>
概念・関係・ゲームやルールとの結び付きは、`unknown`・`source_bound`・`verified` を区別します。`source_url` と `source_locator` で根拠の箇所を示し、根拠を確かめた記述だけを `verified` にします。

<a id="game-linkage"></a>
## 作品固有の使い方を結ぶ

`game_concepts` はゲームの版と概念を結び、中心なら `core`、補助なら `supporting`、用語解説なら `glossary` とします。ゲーム画面と Mechanical DNA は、表記の一致ではなく概念IDを使います。

<a id="rule-graph-linkage-and-backlinks"></a>
`rule_node_concepts` は [ルールグラフ](RULE_GRAPH_V1.md) の一つのルールと概念を結びます。`reference_kind` は、用語を使う `mentions`、作品固有の意味を定める `defines`、ルールの適用に必要な `requires`、通常の働きを変える `modifies` の4種類です。この結び付きから、概念を使う作品・版・ルールを逆引きできます。

<a id="linked-glossary-projection"></a>
## 用語集で読む

ゲーム画面で用語を選ぶと、定義、関連概念、このゲームでのルール、同じ概念を使う別のゲームを確認できます。対応付けがまだないゲームでは従来のキーワードを表示します。

- `GET /api/games/{slug}/glossary?language_code=ja`：用語集。概念ID、表示名・別名、定義、関連概念、ルール参照。
- `GET /api/concepts/{concept_id}`：概念の定義と関係、ゲーム・ルールからの参照。
- `GET /api/games/{slug}/concepts`：ゲームと概念の対応一覧。

<a id="legacy-migration"></a>
従来の `structured_data.mechanics` と `keywords` は、Unicode NFKC、大小文字の同一視、空白・ハイフン・アンダースコアの正規化をしたうえで照合します。統合済みを除く既存概念に一意に一致した場合だけ結び付け、候補なしは未解決、複数候補は要確認とします。この照合で概念の新規登録や検証状態の変更は行いません。

<a id="schemaorg-projection"></a>
<a id="primary-references"></a>
公開用の構造化データでは、[Schema.org DefinedTerm](https://schema.org/DefinedTerm) の `termCode` に概念ID、`name` に優先名、`alternateName` に別名、`description` に定義、`inDefinedTermSet` に分類体系（[DefinedTermSet](https://schema.org/DefinedTermSet)）を出せます。正本の識別子は `concept_id` です。
