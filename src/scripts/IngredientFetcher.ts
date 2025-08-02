// src/scripts/IngredientFetcher.ts
import { Ingredient } from '../types/Cosmetics';
import { PerplexityClient } from './PerplexityClient';

export class IngredientFetcher {
  private perplexityClient: PerplexityClient;

  constructor() {
    this.perplexityClient = new PerplexityClient();
  }

  async fetchIngredients(productName: string, brand: string): Promise<Ingredient[]> {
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
      
      return ingredients.map((ing: any) => ({
        name: ing.name || '不明',
        inci: ing.inci || 'N/A',
        function: ing.function || '不明',
      }));
    } catch (error) {
      console.error(`  > Perplexityからの成分取得に失敗: ${productName}`, error);
      // エラーが発生した場合は空の配列を返す
      return [];
    }
  }
}
