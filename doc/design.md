# 設計ドキュメント

## ディレクトリ構成

```
qrcode-generator/
├── PROMPT.md           # 要求仕様
├── README.md           # プロジェクト概要
├── CONVERSATION.md     # 対話ログ
├── Dockerfile          # コンテナイメージ定義
├── docker-compose.yml  # コンテナ実行設定
├── .gitignore          # Git除外設定
├── doc/
│   └── design.md       # 本ファイル
└── src/
    ├── index.html      # HTMLテンプレート
    ├── style.css       # スタイルシート
    └── app.js          # アプリケーションロジック
```

## 使用ライブラリ一覧

| ライブラリ | バージョン | 用途 |
|-----------|-----------|------|
| qrcode | 1.5.3 | QRコード生成（Canvas/SVG出力対応） |
| Nginx | Alpine | 静的ファイル配信 |

※ CDN経由で読み込み: `https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js`

## コンテナレベルのデータフロー

```mermaid
flowchart LR
    subgraph Host["ホストマシン"]
        Browser["ブラウザ"]
    end

    subgraph Docker["Docker"]
        Nginx["Nginx コンテナ<br/>:80"]
    end

    subgraph External["外部サービス"]
        CDN["jsDelivr CDN"]
    end

    Browser -->|"HTTP :8888"| Nginx
    Nginx -->|"静的ファイル配信"| Browser
    Browser -->|"qrcode.js 取得"| CDN
```

## モジュールレベルのデータフロー

```mermaid
flowchart TB
    subgraph HTML["index.html"]
        Input["テキスト入力<br/>#text-input"]
        Options["オプション<br/>サイズ / 色"]
        Container["QRコード表示<br/>#qrcode-container"]
        Buttons["ダウンロードボタン"]
    end

    subgraph JS["app.js"]
        Handler["イベントハンドラ"]
        Generator["QRコード生成<br/>updateQRCode()"]
        Downloader["ダウンロード処理<br/>downloadPNG/SVG()"]
    end

    subgraph Library["qrcode.js"]
        ToCanvas["QRCode.toCanvas()"]
        ToString["QRCode.toString()"]
    end

    Input -->|"input イベント"| Handler
    Options -->|"change/input イベント"| Handler
    Handler -->|"debounce 150ms"| Generator
    Generator --> ToCanvas
    ToCanvas -->|"Canvas 要素"| Container
    Buttons -->|"click イベント"| Downloader
    Downloader --> ToString
    Downloader -->|"Blob 生成"| Browser["ダウンロード"]
```

## 状態遷移図

```mermaid
stateDiagram-v2
    [*] --> Empty: 初期表示

    Empty --> HasText: テキスト入力
    HasText --> Empty: テキスト削除
    HasText --> HasText: テキスト変更

    state HasText {
        [*] --> Generating
        Generating --> Rendered: QRコード生成完了
        Rendered --> Generating: オプション変更
    }

    HasText --> Download: ダウンロードボタン
    Download --> HasText: 完了
```

## 主要機能の実装方針

### リアルタイムプレビュー

- `input` イベントでデバウンス（150ms）処理
- 入力ごとに即座にQRコードを再生成

### URL検出

- 正規表現: `/^(https?:\/\/|www\.)[^\s]+$/i`
- URL検出時はリンクとして表示

### ダウンロード

- PNG: Canvas要素の `toDataURL()` を使用
- SVG: `QRCode.toString()` でSVG文字列を取得し、Blobとしてダウンロード

### レスポンシブ対応

- 縦長画面（9:16）を考慮したCSS設計
- `max-width: 400px` でコンテナ幅を制限
- モバイル時はダウンロードボタンを縦並びに
