# 阿部睦｜犬と人の幸福学PROJECT — LINE Studio 統合案件

- 生成日: 2026-12-16
- 生成ツール: LINE Studio（CodexAppServer/LINEStudio）
- 元の依頼文: 今ある公式アカウントを見直して改善する

## 構成

| コンポーネント | フォルダ | 状態 | メモ |
|---|---|---|---|
| LINE 公式アカウント運用キット | `official/` | 生成済み |  |

## URL プレースホルダ（公開後に一括置換する）

| プレースホルダ | 入れる値 |
|---|---|
| `{{OFFICIAL_LINE_ADD_URL}}` | 公式アカウントの友だち追加 URL（https://lin.ee/...） |
| `{{MINIAPP_LIFF_URL}}` | ミニアプリの LIFF URL（https://miniapp.line.me/... 等） |
| `{{GAME_LIFF_URL}}` | ゲームの LIFF URL |
| `{{FUNNEL_URL}}` | ファネル LP の公開 URL |

置換例: `grep -rl '{{OFFICIAL_LINE_ADD_URL}}' . | xargs sed -i '' 's|{{OFFICIAL_LINE_ADD_URL}}|https://lin.ee/xxxx|g'`

## 公開の順番（推奨）

1. **official/**: LINE公式アカウント＋Messaging APIチャネルを作成 → 設定ガイド.md に従い `.env` → `npm run setup` で反映 → 友だち追加URLを控える
2. **miniapp/**: GitHub→Vercelでデプロイ → LINE Developersでミニアプリチャネル作成 → LINE入力情報.md の内容で申請
3. **game/**: LINEミニアプリ公開手順.md に従い Cocos で Web-Mobile ビルド → Vercel → ミニアプリ登録
4. **funnel/**: 各ページを GitHub Pages / Vercel へ → プレースホルダを実URLに置換して再公開
