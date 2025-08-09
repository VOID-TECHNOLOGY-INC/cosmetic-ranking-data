export interface CosmeticProduct {
    id: string;
    normalizedKey?: string;
    name: {
        japanese: string;
        chinese: string;
    };
    brand: {
        japanese: string;
        chinese: string;
    };
    category: CosmeticCategory;
    price: {
        jpy: number;
        cny: number;
    };
    ranking: number;
    description?: string;
    imageUrl?: string;
    ingredients?: Ingredient[];
    japaneseDescription?: string;
    chineseDescription?: string;
    purchaseLinks?: PurchaseLink[];
    sources?: SourceInfo[];
    priceRange?: PriceRange;
}
export interface SourceInfo {
    title: string;
    url: string;
    date?: string;
    type: 'ranking' | 'ingredients' | 'purchase';
    sourceType?: 'official' | 'media' | 'user' | 'retail' | 'other';
    confidence?: number;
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
export interface CosmeticsDatabase {
    lastUpdated: string;
    exchangeRate: {
        jpy_to_cny: number;
    };
    products: CosmeticProduct[];
}
export interface PurchaseLink {
    name: string;
    url: string;
    price?: string;
    availability?: string;
}
export interface PriceRange {
    min: number;
    median: number;
    max: number;
}
//# sourceMappingURL=Cosmetics.d.ts.map