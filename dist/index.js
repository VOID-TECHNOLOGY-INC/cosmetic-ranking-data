"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const CosmeticsService_1 = require("./services/CosmeticsService");
dotenv_1.default.config();
const app = (0, express_1.default)();
const port = process.env.PORT || 3000;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.static('public'));
const cosmeticsService = new CosmeticsService_1.CosmeticsService();
// 基本的なヘルスチェックエンドポイント
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: '日本化粧品情報APIが稼働中です' });
});
// 環境変数確認用エンドポイント（デバッグ用）
app.get('/debug/env', (req, res) => {
    res.json({
        hasOpenAI: !!process.env.OPENAI_API_KEY,
        hasPerplexity: !!process.env.PERPLEXITY_API_KEY,
        openaiPrefix: process.env.OPENAI_API_KEY?.slice(0, 10) + '...',
        perplexityPrefix: process.env.PERPLEXITY_API_KEY?.slice(0, 10) + '...',
        nodeEnv: process.env.NODE_ENV,
        port: process.env.PORT
    });
});
// 日本の人気化粧品ランキングを取得
app.get('/api/cosmetics/ranking', async (req, res) => {
    try {
        const dbInfo = await cosmeticsService.getDatabaseInfo();
        res.json({
            success: true,
            data: dbInfo.products,
            lastUpdated: dbInfo.lastUpdated,
            message: '化粧品ランキングを取得しました'
        });
    }
    catch (error) {
        console.error('ランキング取得エラー:', error);
        res.status(500).json({
            success: false,
            error: 'ランキングの取得に失敗しました'
        });
    }
});
// 特定の化粧品の詳細情報を取得（成分情報含む）
app.get('/api/cosmetics/:productId', async (req, res) => {
    try {
        const { productId } = req.params;
        const productDetails = await cosmeticsService.getProductDetails(productId);
        res.json({
            success: true,
            data: productDetails,
            message: '商品詳細を取得しました'
        });
    }
    catch (error) {
        console.error('商品詳細取得エラー:', error);
        res.status(500).json({
            success: false,
            error: '商品詳細の取得に失敗しました'
        });
    }
});
// 翻訳エンドポイントはバッチ処理に移行したため不要
app.listen(port, () => {
    console.log(`🚀 サーバーが http://localhost:${port} で起動しました`);
});
exports.default = app;
//# sourceMappingURL=index.js.map