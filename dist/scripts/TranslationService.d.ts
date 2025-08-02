import { Ingredient, TranslationResponse } from '../types/Cosmetics';
export declare class TranslationService {
    private openaiApiKey;
    constructor();
    translateIngredients(ingredients: Ingredient[], productName: string): Promise<TranslationResponse>;
    private buildTranslationPrompt;
    private parseTranslationResponse;
    private getMockTranslation;
}
//# sourceMappingURL=TranslationService.d.ts.map