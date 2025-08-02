export interface CosmeticProduct {
  id: string;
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
  ingredients?: Ingredient[];
  japaneseDescription?: string;
  chineseDescription?: string;
  sources?: SourceInfo[];
}

export interface SourceInfo {
  title: string;
  url: string;
  date?: string;
  type: 'ranking' | 'ingredients';
}

export interface Ingredient {
  name: string;
  japanese?: string;
  chinese?: string;
  inci: string; // International Nomenclature of Cosmetic Ingredients
  function: string;
  description?: string;
  chineseExplanation?: string;
  safetyLevel?: 'safe' | 'caution' | 'avoid';
  allergyInfo?: string;
}

export enum CosmeticCategory {
  SKINCARE = 'skincare',
  MAKEUP = 'makeup',
  CLEANSING = 'cleansing',
  SUNSCREEN = 'sunscreen',
  FRAGRANCE = 'fragrance',
  HAIRCARE = 'haircare'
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
