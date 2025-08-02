# 日本化粧品情報アプリ

中国人旅行者向けの日本の化粧品情報を提供するWebアプリケーションです。

## 主な機能

- 🏆 **化粧品ランキング取得**: 日本の人気化粧品トップ100を取得
- 🧪 **成分分析**: オープンなデータベースから詳細な成分情報を取得
- 🈳 **中国語翻訳**: LLMを使用して成分を中国語でわかりやすく説明
- 🛡️ **安全性評価**: 中国の化粧品規制に配慮した安全性情報
- 🌐 **多言語対応**: 簡体中文・繁体中文対応

## 技術スタック

- **Backend**: TypeScript + Express.js
- **Database**: Firebase (予定)
- **AI/LLM**: OpenAI GPT-4
- **Data Sources**: 
  - Perplexity API (ランキング情報)
  - オープン化粧品データベース (成分情報)
  - Webスクレイピング (@cosme, LIPSなど)

## セットアップ

### 1. 依存関係のインストール

\`\`\`bash
npm install
\`\`\`

### 2. 環境変数の設定

\`.env\`ファイルを作成し、以下の環境変数を設定してください：

\`\`\`env
# API Keys
OPENAI_API_KEY=your_openai_api_key_here
PERPLEXITY_API_KEY=your_perplexity_api_key_here

# Server Configuration
PORT=3000
NODE_ENV=development

# Firebase Configuration (将来の実装用)
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_API_KEY=your_api_key
\`\`\`

### 3. 開発サーバーの起動

\`\`\`bash
# 開発モード（TypeScriptファイルを直接実行）
npm run dev

# または、ビルドしてから実行
npm run build
npm start
\`\`\`

## API エンドポイント

### 基本情報

- **ベースURL**: \`http://localhost:3000\`
- **ヘルスチェック**: \`GET /health\`

### 化粧品情報

#### 1. 人気ランキング取得
\`\`\`http
GET /api/cosmetics/ranking
\`\`\`

レスポンス例：
\`\`\`json
{
  "success": true,
  "data": [
    {
      "category": "skincare",
      "products": [
        {
          "id": "sk001",
          "name": "ハトムギ化粧水",
          "brand": "ナチュリエ",
          "price": 715,
          "ranking": 1,
          "description": "さっぱりとした使用感の化粧水"
        }
      ],
      "lastUpdated": "2024-01-01T00:00:00.000Z",
      "source": "cosme.net"
    }
  ]
}
\`\`\`

#### 2. 商品詳細情報取得
\`\`\`http
GET /api/cosmetics/{productId}
\`\`\`

レスポンス例：
\`\`\`json
{
  "success": true,
  "data": {
    "id": "sk001",
    "name": "ハトムギ化粧水",
    "brand": "ナチュリエ",
    "ingredients": [
      {
        "name": "ヒアルロン酸",
        "inci": "Hyaluronic Acid",
        "function": "保湿剤",
        "description": "優れた保湿効果を持つ成分",
        "safetyLevel": "safe"
      }
    ]
  }
}
\`\`\`

#### 3. 成分中国語翻訳
\`\`\`http
POST /api/translate/ingredients
Content-Type: application/json

{
  "ingredients": [
    {
      "name": "ヒアルロン酸",
      "inci": "Hyaluronic Acid",
      "function": "保湿剤"
    }
  ],
  "productName": "ハトムギ化粧水"
}
\`\`\`

レスポンス例：
\`\`\`json
{
  "success": true,
  "data": {
    "originalProduct": "ハトムギ化粧水",
    "translatedIngredients": [
      {
        "originalName": "ヒアルロン酸",
        "chinese": "透明质酸",
        "inci": "Hyaluronic Acid",
        "function": "保湿成分",
        "chineseExplanation": "透明质酸是一种优秀的保湿成分，能够吸收大量水分...",
        "safetyLevel": "safe"
      }
    ],
    "summary": "这是一款安全有效的日本保湿化妆水",
    "safetyAssessment": "该产品成分安全，适合各种肌肤类型使用",
    "recommendedFor": ["所有肌肤类型", "干性肌肤"]
  }
}
\`\`\`

## プロジェクト構造

\`\`\`
src/
├── index.ts                    # メインサーバーファイル
├── types/
│   └── Cosmetics.ts           # 型定義
└── services/
    ├── CosmeticsService.ts    # 化粧品情報管理
    ├── TranslationService.ts  # LLM翻訳サービス
    ├── RankingScraperService.ts # ランキング取得
    └── IngredientDatabaseService.ts # 成分DB連携
\`\`\`

## 開発計画

### Phase 1: 基本機能（現在）
- [x] TypeScriptプロジェクトセットアップ
- [x] 基本的なAPI構造
- [x] モックデータによる動作確認
- [ ] 実際のランキングデータ取得
- [ ] 成分データベース連携

### Phase 2: AI機能強化
- [ ] OpenAI GPT-4との連携
- [ ] 中国語翻訳品質向上
- [ ] 安全性評価機能
- [ ] ユーザー向け説明文生成

### Phase 3: Frontend開発
- [ ] React.jsによるWebUI
- [ ] 商品検索・フィルタ機能
- [ ] お気に入り機能
- [ ] 多言語対応UI

### Phase 4: デプロイメント
- [ ] Firebase hosting設定
- [ ] 本番環境用API設定
- [ ] パフォーマンス最適化
- [ ] SEO対応

## 注意事項

### データソースについて
- **Webスクレイピング**: 各サイトの利用規約を必ず確認してください
- **API利用**: 適切なAPI キー管理と利用制限の遵守
- **データベース**: オープンデータソースの利用条件確認

### 法的考慮事項
- 化粧品の成分情報は医療アドバイスではありません
- 中国の化粧品輸入規制に関する最新情報の確認が必要
- 個人輸入に関する法的制限の周知

## コントリビューション

プルリクエストや Issue の投稿を歓迎します。大きな変更を行う前に、まず Issue で議論してください。

## ライセンス

MIT License