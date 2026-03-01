# QRコード作成アプリ

テキストやURLからQRコードを生成するWebアプリケーション。

## 機能

- テキスト/URLからQRコード生成（リアルタイムプレビュー）
- QRコードサイズ変更（小/中/大）
- 前景色・背景色のカスタマイズ
- PNG/SVG形式でダウンロード
- URL自動検出・リンク表示
- 入力文字数カウント

## クイックスタート

```bash
docker compose up
```

ブラウザで http://localhost:8888 にアクセス。

## 技術スタック

- HTML / CSS / JavaScript
- [qrcode](https://www.npmjs.com/package/qrcode) - QRコード生成ライブラリ
- Nginx (Alpine) - Webサーバー
- Docker

## ディレクトリ構成

```
qrcode-generator/
├── PROMPT.md           # 要求仕様
├── README.md           # 本ファイル
├── Dockerfile          # コンテナイメージ定義
├── docker-compose.yml  # コンテナ実行設定
├── .gitignore
├── doc/                # ドキュメント
│   └── design.md
└── src/                # ソースコード
    ├── index.html
    ├── style.css
    └── app.js
```
