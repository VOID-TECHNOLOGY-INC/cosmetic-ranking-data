"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IngredientFetcher = void 0;
const PerplexityClient_1 = require("./PerplexityClient");
class IngredientFetcher {
    constructor() {
        this.perplexityClient = new PerplexityClient_1.PerplexityClient();
    }
    async fetchIngredients(productName, brand) {
        console.log(`  > Perplexityに '${brand} - ${productName}' の成分を問い合わせ中...`);
        const prompt = `请仅以JSON数组返回日本化妆品「${brand} - ${productName}」的主要有效成分（最多5个）：
要求：
- name 使用中文
- inci 使用国际通用INCI名称
- function 使用中文（例如：保湿、美白有效成分、抗氧化、舒缓等）
严格只输出以下JSON格式：
[
  {
    "name": "成分名",
    "inci": "INCI Name",
    "function": "成分的角色"
  }
]`;
        try {
            const response = await this.perplexityClient.askWithCitations(prompt);
            const ingredients = response.data;
            // 出典情報があれば簡潔に表示
            if (response.citations && response.citations.length > 0) {
                console.log(`    📚 成分情報の出典: ${response.citations.length}件`);
            }
            const mappedIngredients = ingredients.map((ing) => ({
                name: ing.name || '不明',
                inci: ing.inci || 'N/A',
                function: ing.function || '不明',
            }));
            const sources = (response.citations || []).slice(0, 3).map((c) => ({
                title: c.title || '成分情報',
                url: c.url || '',
                date: c.date || '',
                type: 'ingredients',
            }));
            return { ingredients: mappedIngredients, sources };
        }
        catch (error) {
            console.error(`  > Perplexityからの成分取得に失敗: ${productName}`, error);
            // エラーが発生した場合は空で返す
            return { ingredients: [], sources: [] };
        }
    }
}
exports.IngredientFetcher = IngredientFetcher;
//# sourceMappingURL=IngredientFetcher.js.map