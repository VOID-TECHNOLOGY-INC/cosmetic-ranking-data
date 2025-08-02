"use strict";
// このファイルはバッチ処理スクリプトからのみ利用されるため、
// servicesディレクトリの外に配置します。
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RankingFetcher = void 0;
const axios_1 = __importDefault(require("axios"));
const Cosmetics_1 = require("../types/Cosmetics");
class RankingFetcher {
    async fetchRanking() {
        // ... (RankingScraperServiceのロジックをここに移動)
        try {
            const perplexityApiKey = process.env.PERPLEXITY_API_KEY;
            if (!perplexityApiKey) {
                throw new Error('Perplexity APIキーが設定されていません。');
            }
            const response = await axios_1.default.post('https://api.perplexity.ai/chat/completions', {
                model: 'sonar',
                messages: [{
                        role: 'user',
                        content: `日本の人気化粧品トップ10のリストをJSON形式で返してください。商品説明を含めてください。追加のテキストは不要です。必ず以下の形式で出力してください：
            [
              {
                "name": "商品名",
                "brand": "ブランド名",
                "category": "skincare",
                "price": 5000,
                "ranking": 1,
                "description": "商品の簡単な説明"
              }
            ]`
                    }]
            }, {
                headers: {
                    'Authorization': `Bearer ${perplexityApiKey}`,
                    'Content-Type': 'application/json'
                }
            });
            return this.parsePerplexityResponse(response.data);
        }
        catch (error) {
            console.error('❌ Perplexity API エラー:', error instanceof Error ? error.message : String(error));
            if (axios_1.default.isAxiosError(error) && error.response) {
                console.error('📄 エラーレスポンス:', error.response.status, error.response.data);
            }
            throw error;
        }
    }
    parsePerplexityResponse(data) {
        const content = data.choices[0].message.content;
        // ```json タグに囲まれた部分を抽出
        const match = content.match(/```json\s*([\s\S]*?)\s*```/);
        let jsonString = content;
        if (match && match[1]) {
            jsonString = match[1];
        }
        else {
            // JSONが直接返される場合も考慮し、配列の始まりを探す
            const arrayStartIndex = content.indexOf('[');
            if (arrayStartIndex !== -1) {
                jsonString = content.substring(arrayStartIndex);
            }
        }
        try {
            // 不完全なJSONを修正しようと試みる
            // "Unexpected token ]"エラーなどを回避
            jsonString = jsonString.replace(/,\s*\]/g, ']').replace(/,\s*}/g, '}');
            const products = JSON.parse(jsonString);
            return products.map((p, i) => ({
                ...p,
                id: `prod_${Date.now()}_${i}`,
                category: this.mapCategory(p.category || 'skincare'),
                price: p.price || 0,
            }));
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            console.error('❌ JSONパースエラー:', errorMessage);
            console.error('📝 パースしようとした文字列:', jsonString);
            throw new Error('有効なJSONレスポンスをパースできませんでした');
        }
    }
    mapCategory(categoryStr) {
        const lowerCategory = categoryStr.toLowerCase();
        if (lowerCategory.includes('skin'))
            return Cosmetics_1.CosmeticCategory.SKINCARE;
        if (lowerCategory.includes('make'))
            return Cosmetics_1.CosmeticCategory.MAKEUP;
        if (lowerCategory.includes('clean'))
            return Cosmetics_1.CosmeticCategory.CLEANSING;
        if (lowerCategory.includes('sun'))
            return Cosmetics_1.CosmeticCategory.SUNSCREEN;
        return Cosmetics_1.CosmeticCategory.SKINCARE;
    }
}
exports.RankingFetcher = RankingFetcher;
//# sourceMappingURL=RankingFetcher.js.map