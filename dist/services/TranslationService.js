"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TranslationService = void 0;
class TranslationService {
    constructor() {
        this.openaiApiKey = process.env.OPENAI_API_KEY || '';
    }
    /**
     * 化粧品成分を中国語に翻訳し、わかりやすく説明
     */
    async translateIngredients(ingredients, productName, targetLanguage = 'zh-CN') {
        try {
            if (!this.openaiApiKey) {
                // APIキーがない場合はモックレスポンスを返す
                return this.getMockTranslation(ingredients, productName);
            }
            const prompt = this.buildTranslationPrompt(ingredients, productName, targetLanguage);
            const translatedContent = await this.callOpenAI(prompt);
            return this.parseTranslationResponse(translatedContent, ingredients, productName);
        }
        catch (error) {
            console.error('翻訳エラー:', error);
            throw new Error('成分翻訳に失敗しました');
        }
    }
    /**
     * 翻訳プロンプトを構築
     */
    buildTranslationPrompt(ingredients, productName, targetLanguage) {
        const languageInstruction = targetLanguage === 'zh-TW' ? '繁體中文' : '簡體中文';
        return `
あなたは化粧品成分の専門家です。以下の日本の化粧品「${productName}」の成分リストを${languageInstruction}に翻訳し、中国人旅行者向けにわかりやすく説明してください。

成分リスト:
${ingredients.map(ing => `- ${ing.name} (${ing.inci}): ${ing.function} - ${ing.description || ''}`).join('\n')}

以下の形式でJSONレスポンスを返してください:
{
  "translatedIngredients": [
    {
      "originalName": "成分の日本語名",
      "chinese": "中国語翻訳",
      "inci": "INCI名",
      "function": "機能の中国語説明",
      "chineseExplanation": "効果・安全性の詳しい中国語説明",
      "safetyLevel": "safe/caution/avoid"
    }
  ],
  "summary": "商品全体の中国語要約",
  "safetyAssessment": "安全性評価（中国語）",
  "recommendedFor": ["推奨する肌タイプ（中国語配列）"]
}

注意事項:
- 化粧品成分の正確な中国語名を使用
- 中国の化粧品規制に配慮した説明
- 敏感肌への注意点も含める
- 旅行者が購入前に知っておくべき情報を重視`;
    }
    /**
     * OpenAI APIを呼び出し
     */
    async callOpenAI(prompt) {
        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.openaiApiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: 'gpt-4o-mini',
                    messages: [
                        {
                            role: 'system',
                            content: 'あなたは化粧品成分の専門家で、中国語翻訳も得意です。'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    max_tokens: 2000,
                    temperature: 0.3
                })
            });
            if (!response.ok) {
                throw new Error(`OpenAI API エラー: ${response.statusText}`);
            }
            const data = await response.json();
            return data.choices[0].message.content;
        }
        catch (error) {
            console.error('OpenAI API 呼び出しエラー:', error);
            throw error;
        }
    }
    /**
     * 翻訳レスポンスをパース
     */
    parseTranslationResponse(content, originalIngredients, productName) {
        try {
            // JSONコンテンツを抽出
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('有効なJSONレスポンスが見つかりません');
            }
            const parsed = JSON.parse(jsonMatch[0]);
            return {
                originalProduct: productName,
                translatedIngredients: parsed.translatedIngredients || [],
                summary: parsed.summary || '',
                safetyAssessment: parsed.safetyAssessment || '',
                recommendedFor: parsed.recommendedFor || []
            };
        }
        catch (error) {
            console.error('レスポンスパースエラー:', error);
            throw new Error('翻訳結果の解析に失敗しました');
        }
    }
    /**
     * モック翻訳レスポンス（APIキーがない場合）
     */
    getMockTranslation(ingredients, productName) {
        const translatedIngredients = ingredients.map(ing => ({
            ...ing,
            chinese: this.getMockChineseTranslation(ing.name),
            chineseExplanation: `${ing.name}的中文说明 - 这是一个有效的护肤成分`,
            safetyLevel: ing.safetyLevel || 'safe'
        }));
        return {
            originalProduct: productName,
            translatedIngredients,
            summary: `${productName} 是一款优质的日本护肤品，适合各种肌肤类型使用。`,
            safetyAssessment: '该产品成分安全，适合日常使用。',
            recommendedFor: ['所有肌肤类型', '敏感肌肤', '干性肌肤']
        };
    }
    /**
     * 基本的な日本語→中国語翻訳（モック）
     */
    getMockChineseTranslation(japaneseName) {
        const translations = {
            'ヒアルロン酸': '透明质酸',
            'ビタミンC': '维生素C',
            'コラーゲン': '胶原蛋白',
            'セラミド': '神经酰胺',
            'ナイアシンアミド': '烟酰胺',
            'レチノール': '视黄醇',
            'アルブチン': '熊果苷',
            '水': '水',
            'グリセリン': '甘油'
        };
        return translations[japaneseName] || japaneseName;
    }
}
exports.TranslationService = TranslationService;
//# sourceMappingURL=TranslationService.js.map