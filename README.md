# moving-capture

部屋を撮影して、撮影画像を **ZIP でダウンロード**するだけの静的 Web アプリです。
[`moving-inventory`](https://github.com/ShogoHirasawa) の撮影フロー（ガイド付き全方位撮影）だけを切り出したもので、解析・3D 生成などのサーバー機能は含みません。

- 完全にクライアント側で完結（API・APIキー・サーバーなし）
- GitHub Pages でホスト → 信頼された HTTPS なので、スマホ（iOS/Android）でもカメラ・方位センサーが動きます

## 使い方（スマホ）

1. 公開URL `https://shogohirasawa.github.io/moving-capture/` を開く
2. カメラ・モーションセンサーの許可を与える
3. ガイドに従って撮影
4. 完了後 **「📦 画像をZIPでダウンロード」** をタップ

ZIP には以下が含まれます:

- `compressed/` … 圧縮後の JPEG
- `original/` … 圧縮前の元画像
- `metadata.json` … 各画像の方位・ピッチ・撮影時刻など

## 開発

```bash
npm install
npm run dev      # http://localhost:3000/moving-capture/
npm run build    # 静的エクスポート → out/
```

`main` に push すると GitHub Actions が `out/` をビルドして GitHub Pages へ自動デプロイします（`.github/workflows/deploy.yml`）。

## 技術構成

Next.js 16（`output: 'export'` による静的サイト）/ React 19 / Tailwind CSS v4 / JSZip
