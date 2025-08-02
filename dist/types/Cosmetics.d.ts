export interface CosmeticProduct {
    id: string;
    name: string;
    brand: string;
    category: CosmeticCategory;
    price: number;
    priceRange: string;
    ranking: number;
    description?: string;
    ingredients?: Ingredient[];
    imageUrl?: string;
    japaneseDescription?: string;
    chineseDescription?: string;
}
export interface Ingredient {
    name: string;
    japanese?: string;
    chinese?: string;
    inci: string;
    function: string;
    description?: string;
    chineseExplanation?: string;
    safetyLevel?: 'safe' | 'caution' | 'avoid';
    allergyInfo?: string;
}
export declare enum CosmeticCategory {
    SKINCARE = "skincare",
    MAKEUP = "makeup",
    CLEANSING = "cleansing",
    SUNSCREEN = "sunscreen",
    FRAGRANCE = "fragrance",
    HAIRCARE = "haircare"
}
export interface CosmeticRanking {
    category: CosmeticCategory;
    products: CosmeticProduct[];
    lastUpdated: Date;
    source: string;
}
export interface TranslationRequest {
    ingredients: Ingredient[];
    productName: string;
    targetLanguage: 'zh-CN' | 'zh-TW';
}
export interface TranslationResponse {
    originalProduct: string;
    translatedIngredients: Ingredient[];
    summary: string;
    safetyAssessment: string;
    recommendedFor: string[];
}
//# sourceMappingURL=Cosmetics.d.ts.map