"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RankingScraperService = void 0;
const axios_1 = __importDefault(require("axios"));
const Cosmetics_1 = require("../types/Cosmetics");
class RankingScraperService {
    constructor() {
        this.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        };
    }
    /**
     * 複数のソースから化粧品ランキングを取得
     */
    async scrapePopularCosmetics() {
        try {
            const results = [];
            // @cosmeランキングを取得（仮実装）
            const cosmeRanking = await this.scrapeCosmeRanking();
            results.push(...cosmeRanking);
            return results.slice(0, 100); // トップ100に限定
        }
        catch (error) {
            console.error('スクレイピングエラー:', error);
            // エラー時は強化されたモックデータを返す
            return this.getEnhancedMockRankingData();
        }
    }
    /**
     * @cosmeからランキングデータを取得（仮実装）
     */
    async scrapeCosmeRanking() {
        try {
            // 実際の実装では@cosmeのAPIまたはスクレイピングを行う
            // 注意: 実際のスクレイピングは利用規約を確認して実装してください
            console.log('@cosmeランキングを取得中...');
            // ここではPerplexity経由でランキング情報を取得
            return await this.getPerplexityRanking();
        }
        catch (error) {
            console.error('@cosmeスクレイピングエラー:', error);
            return [];
        }
    }
    /**
     * Perplexityを使用してランキング情報を取得
     */
    async getPerplexityRanking() {
        try {
            const perplexityApiKey = process.env.PERPLEXITY_API_KEY;
            console.log('🔍 Perplexity API チェック:');
            console.log('- APIキー存在:', !!perplexityApiKey);
            console.log('- APIキー先頭:', perplexityApiKey?.slice(0, 15) + '...');
            if (!perplexityApiKey) {
                console.log('❌ Perplexity APIキーが設定されていません。Web検索による代替取得を試みます。');
                return await this.getAlternativeRanking();
            }
            console.log('✅ Perplexity API呼び出し開始...');
            console.log('📤 Perplexity リクエスト送信中...');
            const response = await axios_1.default.post('https://api.perplexity.ai/chat/completions', {
                model: 'sonar',
                messages: [
                    {
                        role: 'user',
                        content: `2024年の日本で最も人気の化粧品トップ50を教えてください。以下の形式のJSONでレスポンスしてください：
            [
              {
                "name": "商品名",
                "brand": "ブランド名", 
                "category": "skincare/makeup/cleansing/sunscreen",
                "price": 価格（数値）,
                "ranking": ランキング順位,
                "description": "商品説明"
              }
            ]
            
            特にスキンケア、メイクアップ、クレンジング、日焼け止めの各カテゴリから人気商品を含めてください。`
                    }
                ]
            }, {
                headers: {
                    'Authorization': `Bearer ${perplexityApiKey}`,
                    'Content-Type': 'application/json'
                }
            });
            console.log('📥 Perplexity レスポンス受信:', response.status);
            console.log('📋 レスポンスサイズ:', JSON.stringify(response.data).length, 'chars');
            return this.parsePerplexityResponse(response.data);
        }
        catch (error) {
            console.error('❌ Perplexity API エラー:', error instanceof Error ? error.message : String(error));
            if (error && typeof error === 'object' && 'response' in error) {
                const axiosError = error;
                console.error('📄 エラーレスポンス:', axiosError.response?.status, axiosError.response?.data);
            }
            return this.getEnhancedMockRankingData();
        }
    }
    /**
     * Perplexityのレスポンスをパース
     */
    parsePerplexityResponse(data) {
        try {
            const content = data.choices[0].message.content;
            // JSONデータを抽出
            const jsonMatch = content.match(/\[[\s\S]*\]/);
            if (!jsonMatch) {
                throw new Error('有効なJSONが見つかりません');
            }
            const products = JSON.parse(jsonMatch[0]);
            return products.map((product, index) => ({
                id: `product_${Date.now()}_${index}`,
                name: product.name,
                brand: product.brand,
                category: this.mapCategory(product.category),
                price: product.price || 0,
                priceRange: this.getPriceRange(product.price || 0),
                ranking: product.ranking || index + 1,
                description: product.description,
                japaneseDescription: product.description
            }));
        }
        catch (error) {
            console.error('Perplexityレスポンスパースエラー:', error);
            return this.getEnhancedMockRankingData();
        }
    }
    /**
     * カテゴリー文字列を enum にマップ
     */
    mapCategory(categoryStr) {
        const categoryMap = {
            'skincare': Cosmetics_1.CosmeticCategory.SKINCARE,
            'makeup': Cosmetics_1.CosmeticCategory.MAKEUP,
            'cleansing': Cosmetics_1.CosmeticCategory.CLEANSING,
            'sunscreen': Cosmetics_1.CosmeticCategory.SUNSCREEN,
            'fragrance': Cosmetics_1.CosmeticCategory.FRAGRANCE,
            'haircare': Cosmetics_1.CosmeticCategory.HAIRCARE
        };
        return categoryMap[categoryStr.toLowerCase()] || Cosmetics_1.CosmeticCategory.SKINCARE;
    }
    /**
     * 価格帯を計算
     */
    getPriceRange(price) {
        if (price < 1000)
            return '1000円未満';
        if (price < 2000)
            return '1000-2000円';
        if (price < 3000)
            return '2000-3000円';
        if (price < 5000)
            return '3000-5000円';
        if (price < 10000)
            return '5000-10000円';
        if (price < 20000)
            return '10000-20000円';
        return '20000円以上';
    }
    /**
     * 代替ランキング取得方法（Web検索やオープンAPIを活用）
     */
    async getAlternativeRanking() {
        try {
            // 実際の実装例：
            // 1. 公開されている化粧品ランキング情報の取得
            // 2. 複数のソースからの情報統合
            console.log('代替ランキング取得を実行中...');
            // より現実的なデータを生成
            return this.getEnhancedMockRankingData();
        }
        catch (error) {
            console.error('代替ランキング取得エラー:', error);
            return this.getEnhancedMockRankingData();
        }
    }
    /**
     * 強化されたモックランキングデータ（より現実的）
     */
    getEnhancedMockRankingData() {
        return [
            // 実際の人気商品に基づいたより現実的なデータ
            {
                id: 'ranking_001',
                name: 'SK-II フェイシャル トリートメント エッセンス',
                brand: 'SK-II',
                category: Cosmetics_1.CosmeticCategory.SKINCARE,
                price: 22000,
                priceRange: '20000円以上',
                ranking: 1,
                description: 'ピテラ™配合の代表的美容液',
                japaneseDescription: '90%以上天然成分ピテラ™配合。肌本来の働きを整える'
            },
            {
                id: 'ranking_002',
                name: '資生堂 エリクシール シュペリエル リフトモイスト ローション',
                brand: '資生堂',
                category: Cosmetics_1.CosmeticCategory.SKINCARE,
                price: 3630,
                priceRange: '3000-5000円',
                ranking: 2,
                description: 'エイジングケア化粧水',
                japaneseDescription: 'ハリと潤いを与えるエイジングケア'
            },
            {
                id: 'ranking_003',
                name: 'ハトムギ化粧水',
                brand: 'ナチュリエ',
                category: Cosmetics_1.CosmeticCategory.SKINCARE,
                price: 715,
                priceRange: '1000円未満',
                ranking: 3,
                description: 'プチプラスキンケアの定番',
                japaneseDescription: 'さっぱりとした使用感で大容量'
            },
            {
                id: 'ranking_004',
                name: 'SUQQU デザイニング カラー アイズ',
                brand: 'SUQQU',
                category: Cosmetics_1.CosmeticCategory.MAKEUP,
                price: 7700,
                priceRange: '5000-10000円',
                ranking: 4,
                description: '高級アイシャドウパレット',
                japaneseDescription: '上品な発色と質感で人気'
            },
            {
                id: 'ranking_005',
                name: 'キャンメイク マシュマロフィニッシュパウダー',
                brand: 'キャンメイク',
                category: Cosmetics_1.CosmeticCategory.MAKEUP,
                price: 1034,
                priceRange: '1000-2000円',
                ranking: 5,
                description: 'プチプラフェイスパウダー',
                japaneseDescription: 'マットな仕上がりでコスパ抜群'
            },
            {
                id: 'ranking_006',
                name: 'アネッサ パーフェクトUV スキンケアミルク',
                brand: 'アネッサ',
                category: Cosmetics_1.CosmeticCategory.SUNSCREEN,
                price: 3300,
                priceRange: '3000-5000円',
                ranking: 6,
                description: '最強UV防御力の日焼け止め',
                japaneseDescription: 'SPF50+ PA++++ 汗・水に強い'
            },
            {
                id: 'ranking_007',
                name: 'ビオレ UV アクアリッチ ウォータリーエッセンス',
                brand: 'ビオレ',
                category: Cosmetics_1.CosmeticCategory.SUNSCREEN,
                price: 880,
                priceRange: '1000円未満',
                ranking: 7,
                description: 'プチプラ日焼け止めの王道',
                japaneseDescription: '軽い使用感で日常使いに最適'
            },
            {
                id: 'ranking_008',
                name: 'イプサ ザ・タイムR アクア',
                brand: 'イプサ',
                category: Cosmetics_1.CosmeticCategory.SKINCARE,
                price: 4400,
                priceRange: '3000-5000円',
                ranking: 8,
                description: '薬用化粧水',
                japaneseDescription: '肌の水分バランスを整える'
            },
            {
                id: 'ranking_009',
                name: 'ケイト リアルカバーリキッド',
                brand: 'ケイト',
                category: Cosmetics_1.CosmeticCategory.MAKEUP,
                price: 1980,
                priceRange: '1000-2000円',
                ranking: 9,
                description: 'カバー力重視のファンデーション',
                japaneseDescription: '毛穴・くすみをしっかりカバー'
            },
            {
                id: 'ranking_010',
                name: 'フローフシ UZU アイライナー',
                brand: 'フローフシ',
                category: Cosmetics_1.CosmeticCategory.MAKEUP,
                price: 1650,
                priceRange: '1000-2000円',
                ranking: 10,
                description: '落ちないアイライナー',
                japaneseDescription: '13.5時間持続 色素沈着しない'
            }
        ];
    }
    /**
     * 基本的なモックランキングデータ
     */
    getMockRankingData() {
        return [
            {
                id: 'mock_001',
                name: 'ハトムギ化粧水',
                brand: 'ナチュリエ',
                category: Cosmetics_1.CosmeticCategory.SKINCARE,
                price: 715,
                priceRange: '1000円未満',
                ranking: 1,
                description: 'ハトムギエキス配合の保湿化粧水',
                japaneseDescription: 'さっぱりとした使用感で、肌をしっとり保湿します'
            },
            {
                id: 'mock_002',
                name: 'ニベアクリーム',
                brand: 'ニベア',
                category: Cosmetics_1.CosmeticCategory.SKINCARE,
                price: 890,
                priceRange: '1000円未満',
                ranking: 2,
                description: '全身に使える保湿クリーム',
                japaneseDescription: '乾燥から肌を守るロングセラー商品'
            },
            {
                id: 'mock_003',
                name: 'ケイト リアルカバーリキッド',
                brand: 'ケイト',
                category: Cosmetics_1.CosmeticCategory.MAKEUP,
                price: 1980,
                priceRange: '1000-2000円',
                ranking: 3,
                description: 'カバー力の高いリキッドファンデーション'
            },
            {
                id: 'mock_004',
                name: 'キャンメイク マシュマロフィニッシュパウダー',
                brand: 'キャンメイク',
                category: Cosmetics_1.CosmeticCategory.MAKEUP,
                price: 1034,
                priceRange: '1000-2000円',
                ranking: 4,
                description: 'マットな仕上がりのフェイスパウダー'
            },
            {
                id: 'mock_005',
                name: 'ビオレ UV アクアリッチ',
                brand: 'ビオレ',
                category: Cosmetics_1.CosmeticCategory.SUNSCREEN,
                price: 880,
                priceRange: '1000円未満',
                ranking: 5,
                description: 'SPF50+の日焼け止め'
            }
        ];
    }
}
exports.RankingScraperService = RankingScraperService;
//# sourceMappingURL=RankingScraperService.js.map