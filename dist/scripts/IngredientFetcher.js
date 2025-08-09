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
        const prompt = `日本の化粧品「${brand} - ${productName}」の主な有効成分を5つまで、以下のJSON形式で返してください。
- 成分名(name)は日本語でお願いします。
- 国際的な成分名(inci)も記載してください。
- 成分の役割(function)は日本語で「保湿剤」「美白有効成分」のように記載してください。
- 追加のテキストは不要です。必ず以下の形式で出力してください：
[
  {
    "name": "成分名",
    "inci": "INCI Name",
    "function": "成分の役割"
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