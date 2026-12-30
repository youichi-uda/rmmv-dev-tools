[English](README.md)

# RMMV Dev Tools — RPGツクールMVプラグイン開発用 VS Code 拡張機能

RPGツクールMVプラグイン開発者のための、初の本格的なVS Code拡張機能です。無料14機能 + Pro 17機能で、アノテーション補完、テストプレイデバッグ、競合検出、TypeScriptワークフローなどをカバーします。

> 2010年代のJavaScript開発のような環境でMVプラグインを書くのはもう終わり。シンタックスハイライト、バリデーション、IntelliSense、デバッグ環境 — すべてMVのプラグインアノテーションシステムに特化して設計されています。

[![VS Marketplace](https://img.shields.io/visual-studio-marketplace/v/abyo-software.rmmv-dev-tools)](https://marketplace.visualstudio.com/items?itemName=abyo-software.rmmv-dev-tools)
[![Discord](https://img.shields.io/discord/1234567890?label=Discord)](https://discord.gg/YtzTJgQgJD)

## なぜ RMMV Dev Tools？

RPGツクールMVのプラグイン開発には、ほとんど専用ツールが存在しませんでした。既存の拡張機能はメンテナンス終了済み、またはスニペットのみ。この拡張機能は完全な開発環境を提供します：

- **高速に書く** — アノテーション補完、@type候補、プラグインテンプレート
- **バグを早期発見** — リアルタイムバリデーション、競合検出、素材参照チェック
- **デバッグを楽に** — ワンクリックデバッガー設定、変数編集、ライブゲームプレビュー
- **プロジェクトを把握** — 依存関係グラフ、クラス階層、データベースブラウザ

## 無料機能（14個）

### アノテーション支援

| 機能 | 説明 |
|------|------|
| **シンタックスハイライト** | `/*:`, `/*:ja`, `/*~struct~` ブロックをカラーコード表示。スコープタグ、型タグ、依存タグ、メタデータを色分け |
| **スマートタグ補完** | コンテキスト対応の `@tag` 補完。`@param` 内: `@text`, `@desc`, `@type`, `@min` 等。トップレベル: `@param`, `@command`, `@base` 等 |
| **@type 補完** | MVの24種以上の型値（`string`, `actor`, `struct<>`, `switch[]` 等）を説明付きで表示 |
| **バリデーション** | タイプミス検出（`@commnd`）、不正な型（`@type numbre`）、スコープ違反（`@command` 内の `@min`）、`@plugindesc` 不足 |
| **ホバードキュメント** | `@tag` や `@type` にホバーすると説明を表示 |
| **フォーマッター** | アノテーションブロック内のタグを正規順序に並べ替え |
| **カラープロバイダー** | `@default` タグ内の16進カラーにインラインカラーピッカーを表示 |

### プロジェクトツール

| 機能 | 説明 |
|------|------|
| **プラグイン競合検出** | 同一プロトタイプメソッドを複数プラグインが上書きしていることを静的解析で検出。CodeLensで警告表示 |
| **素材参照チェック** | `@dir` と `@require` タグをプロジェクトファイルと照合。不足素材を検出 |
| **IntelliSense セットアップ** | ワンクリックで `jsconfig.json` を生成。`$gameParty`, `Window_Base` 等の補完を有効化 |
| **プラグインテンプレート** | 正しいアノテーションブロックとボイラープレートコード付きの新規プラグインを生成 |
| **クイックアクションパネル** | 全コマンドをサイドバーパネルに整理して表示 |
| **データベースブラウザ** | アクター、アイテム、武器など全データベースファイルをサイドバーツリーで閲覧 |
| **ノートタグインデックス** | `data/*.json` をスキャンしてプロジェクト内の全ノートタグを一覧表示 |

## Pro機能（17個）— $12 買い切り

Gumroadライセンスキーで有効化。サブスクリプション不要。オフラインで動作。

### TypeScript ワークフロー（v1.1.0 新機能）

| 機能 | 説明 |
|------|------|
| **TypeScript セットアップ** | ワンクリックで `tsconfig.json`、`ts/plugins/`、RMMV型定義（72+クラス、250+インターフェース）をセットアップ。`$gameParty`, `Window_Base`, `Scene_Map` 等の完全なIntelliSenseが有効に。 |
| **TypeScript 自動ビルド** | ファイル監視で `ts/plugins/*.ts` → `js/plugins/*.js` を保存時に自動コンパイル。ステータスバーにビルド状態を表示。エラーはProblemsパネルに表示。`.ts` 削除時に対応する `.js`/`.js.map` も自動削除。設定 `rmmv.typescript.builder` でビルダーを選択可能: `tsc`（既定・型チェックあり）または `esbuild`（型チェックなしで高速。コミット前などに **RMMV: TypeScript 型チェック (tsc)** を実行）。esbuild でも `/*:` / `/*~struct~` のプラグイン注釈ブロックは保持されます（その他のコメントは出力されません）。 |
| **TypeScript テンプレート＆スニペット** | プラグインテンプレートウィザードがTypeScript出力に対応。TS専用スニペット5種（`this:` 型付き `rmmz-alias`、`rmmz-command`、`rmmz-plugin` 等）。デバッガーはソースマップ対応で `.ts` にブレークポイント設定可能。 |

### テストプレイ＆デバッグ

| 機能 | 説明 |
|------|------|
| **デバッガーセットアップ** | ワンクリックで `launch.json` を生成。VS Code内蔵JSデバッガを使用。F5で起動、ブレークポイント、ステップ実行、**Variablesパネルで変数編集**。デバッグポート自動修復。 |
| **クイックシーンリロード** | プラグインを保存 → 現在のシーンが新しいコードでリロード。タイトルからの再起動不要。 |
| **ライブゲームプレビュー** | 実行中のゲームのスクリーンショットをVS Codeウェブビューにリアルタイム表示 |
| **テストプレイコンソール** | ゲーム内のconsole.log/warn/errorをVS Codeに取り込み |
| **ゲーム状態インスペクター** | マップ、パーティ、所持金、スイッチ、変数をサイドバーにライブ表示。自動更新対応 |

### コード分析＆リファクタリング

| 機能 | 説明 |
|------|------|
| **アノテーションプレビュー** | RPGツクールのプラグインマネージャでの表示をライブウェブビューで確認 |
| **依存関係グラフ** | `@base`/`@orderAfter`/`@orderBefore` をインタラクティブに可視化。循環依存を検出。 |
| **パラメータリネーム** | `@param`/`@arg` タグのリネーム — `@parent` 参照やコード内の `parameters["name"]` も自動更新 |
| **多言語同期チェック** | `/*:` と `/*:ja` ブロックの構造一致を検証。不一致をCodeLensで警告。 |

### データ＆プロジェクト管理

| 機能 | 説明 |
|------|------|
| **データホバー（Pro）** | `$dataActors[3]` にホバー → アクター名/ステータス表示。`$gameVariables.value(5)` → 変数名表示 |
| **計算式評価** | ダメージ/回復計算式にホバー → 評価結果をインライン表示 |
| **ノートタグエディター** | アクター、職業、アイテム、敵キャラのノートタグをビジュアルWYSIWYGエディターで編集 |
| **クラス階層ブラウザ** | RMMVクラス継承ツリーを検索可能なサイドバーで表示 — Scene, Window, Sprite, Gameオブジェクト |
| **プラグインレジストリ** | プラグインの更新チェックと互換性情報の表示 |

## ゲームのリリース前に

> **メモ:** デバッグポート（`--remote-debugging-port`）は本来 VS Code でのデバッグ専用です。旧バージョンの Dev Tools はこれをプロジェクトの `package.json` に書き込んでおり、RPG ツクール MV で書き出した **Mac 用**のゲームには引き継がれます（Windows・Linux 用には影響しません）。残っている場合は、書き出す前に、コマンドパレット（またはサイドバー）から `RMMV: リリース準備` を実行するか、通知の「削除する」を押して消してください。ご自身の引数は残します。

## はじめに

1. [VS Marketplace](https://marketplace.visualstudio.com/items?itemName=abyo-software.rmmv-dev-tools) からインストール
2. VS Code で RPGツクールMV のプロジェクトフォルダを開く
3. `js/rpg_core.js` を検出すると自動的に有効化

### クイックスタートコマンド

| コマンド | 説明 |
|---------|------|
| `RMMV: Setup IntelliSense` | コアスクリプト補完用の `jsconfig.json` を生成 |
| `RMMV: Setup Debugger` | F5デバッグ用の `launch.json` を生成 |
| `RMMV: New Plugin` | 新規プラグインファイルを生成（JS / TS 選択可） |
| `RMMV: Setup TypeScript` | TypeScriptプラグイン開発環境をセットアップ（Pro） |
| `RMMV: Activate Pro License` | Gumroadライセンスキーを入力 |

## 動作要件

- VS Code 1.75.0以上
- RPGツクールMVプロジェクト（`js/rpg_core.js` を含む）

## Proライセンス

[Gumroad](https://y1uda.gumroad.com/l/rmmv?wanted=true) で $12〜 の買い切りライセンスを購入できます。

- 買い切り、サブスクリプションなし
- 有効化後はオフラインで動作
- 17個の追加機能が即座にアンロック

## サポート

- [Discord](https://discord.gg/YtzTJgQgJD)
- [GitHub Issues](https://github.com/youichi-uda/rmmv-dev-tools/issues)

## ライセンス

本拡張機能はプロプライエタリソフトウェアです。無料機能は制限なく使用できます。Pro機能にはライセンスキーが必要です。詳細は [LICENSE.md](LICENSE.md) をご覧ください。
