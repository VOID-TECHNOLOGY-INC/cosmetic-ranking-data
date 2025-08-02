import { Ingredient, TranslationResponse } from '../types/Cosmetics';
export declare class TranslationService {
    private openaiApiKey;
    constructor();
    /**
     * 化粧品成分を中国語に翻訳し、わかりやすく説明
     */
    translateIngredients(ingredients: Ingredient[], productName: string, targetLanguage?: 'zh-CN' | 'zh-TW'): Promise<TranslationResponse>;
    /**
     * 翻訳プロンプトを構築
     */
    private buildTranslationPrompt;
    /**
     * OpenAI APIを呼び出し
     */
    private callOpenAI;
    /**
     * 翻訳レスポンスをパース
     */
    private parseTranslationResponse;
    /**
     * モック翻訳レスポンス（APIキーがない場合）
     */
    private getMockTranslation;
    /**
     * 基本的な日本語→中国語翻訳（モック）
     */
    private getMockChineseTranslation;
}
//# sourceMappingURL=TranslationService.d.ts.map