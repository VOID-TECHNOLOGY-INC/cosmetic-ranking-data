import { Ingredient, TranslationResponse } from '../types/Cosmetics';
import axios from 'axios';

export class TranslationService {
  private openaiApiKey: string;

  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY || '';
    if (!this.openaiApiKey) {
      console.warn('⚠️ OpenAI APIキーが設定されていません。翻訳機能はモックモードで動作します。');
    }
  }

  async translateIngredients(
    ingredients: Ingredient[], 
    productName: string
  ): Promise<TranslationResponse> {
    if (!this.openaiApiKey) {
      return this.getMockTranslation(ingredients, productName);
    }

    try {
      const prompt = this.buildTranslationPrompt(ingredients, productName);
      const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: '你是化妆品成分领域的专家，同时精通中日互译。请严格使用简体中文输出，不要包含任何除JSON以外的文字。' },
          { role: 'user', content: prompt }
        ],
        max_tokens: 2000,
        temperature: 0.2
      }, {
        headers: { 'Authorization': `Bearer ${this.openaiApiKey}` }
      });

      const content = response.data.choices[0].message.content;
      return this.parseTranslationResponse(content, productName);
    } catch (error) {
      console.error('❌ OpenAI API エラー:', error instanceof Error ? error.message : String(error));
      if (axios.isAxiosError(error) && error.response) {
        console.error('📄 エラーレスポンス:', error.response.status, error.response.data);
      }
      throw error;
    }
  }

  private buildTranslationPrompt(ingredients: Ingredient[], productName: string): string {
    return `
日本の化粧品「${productName}」の以下の成分リストを簡体中文に翻訳し、専門家として中国人旅行者向けに分かりやすく説明してください。

### 成分リスト
${ingredients.map(ing => `- ${ing.name} (${ing.inci}): ${ing.function}`).join('\n')}

### 出力形式 (必ずこのJSON形式で返してください)
{
  "translatedIngredients": [
    {
      "inci": "INCI名",
      "chinese": "中国語翻訳",
      "function": "機能の中国語説明",
      "chineseExplanation": "効果・安全性の詳しい中国語説明"
    }
  ],
  "summary": "商品全体の特長・効果の中国語での要約",
  "safetyAssessment": "安全性に関する評価（中国語）",
  "recommendedFor": ["推奨する肌タイプ（例：干性皮肤, 油性皮肤, 敏感性皮肤）"]
}`;
  }
  
  private parseTranslationResponse(content: string, productName: string): TranslationResponse {
    try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error('有効なJSONレスポンスが見つかりません');
        const parsed = JSON.parse(jsonMatch[0]);
        return {
            originalProduct: productName,
            ...parsed
        };
    } catch(e) {
        console.error("JSON parse error", e);
        throw e;
    }
  }

  private getMockTranslation(ingredients: Ingredient[], productName: string): TranslationResponse {
    return {
      originalProduct: productName,
      translatedIngredients: ingredients.map(ing => ({ ...ing, chinese: `mock-${ing.name}`, chineseExplanation: 'これはモック翻訳です。' })),
      summary: 'これはモックの製品概要です。',
      safetyAssessment: '安全性は高いと評価されています（モック）。',
      recommendedFor: ['すべての肌タイプ']
    };
  }
}
