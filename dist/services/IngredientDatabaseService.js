"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IngredientDatabaseService = void 0;
const axios_1 = __importDefault(require("axios"));
/**
 * 化粧品成分データベースサービス
 * オープンな化粧品データベースから成分情報を取得
 */
class IngredientDatabaseService {
    constructor() {
        this.databases = {
            // 欧州化粧品データベース（例）
            cosing: 'https://ec.europa.eu/growth/tools-databases/cosing/',
            // アメリカFDAデータベース（例）
            fda: 'https://www.accessdata.fda.gov/scripts/cder/daf/',
            // 日本化粧品工業連合会（例）
            jcia: 'https://www.jcia.org/'
        };
    }
    /**
     * 商品名から成分情報を取得
     */
    async getIngredientsByProduct(productName, brand) {
        try {
            // 実際の実装では複数のデータベースを検索
            const ingredients = await this.searchMultipleDatabases(productName, brand);
            if (ingredients.length === 0) {
                // データが見つからない場合はモックデータを返す
                return this.getMockIngredients(productName);
            }
            return ingredients;
        }
        catch (error) {
            console.error('成分検索エラー:', error);
            return this.getMockIngredients(productName);
        }
    }
    /**
     * INCI名から詳細な成分情報を取得
     */
    async getIngredientByINCIName(inciName) {
        try {
            // COSING データベースから情報を取得（仮実装）
            const ingredientData = await this.searchCOSINGDatabase(inciName);
            if (!ingredientData) {
                return this.getMockIngredientByINCIName(inciName);
            }
            // 配列の場合は最初の要素を返す
            if (Array.isArray(ingredientData)) {
                return ingredientData[0] || null;
            }
            return ingredientData;
        }
        catch (error) {
            console.error('INCI成分検索エラー:', error);
            return this.getMockIngredientByINCIName(inciName);
        }
    }
    /**
     * 複数のデータベースを検索
     */
    async searchMultipleDatabases(productName, brand) {
        const searchPromises = [
            this.searchCOSINGDatabase(productName),
            this.searchJCIADatabase(productName, brand),
            this.searchOpenFoodFactsCosmetics(productName)
        ];
        try {
            const results = await Promise.allSettled(searchPromises);
            const ingredients = [];
            results.forEach(result => {
                if (result.status === 'fulfilled' && result.value) {
                    if (Array.isArray(result.value)) {
                        ingredients.push(...result.value);
                    }
                    else {
                        ingredients.push(result.value);
                    }
                }
            });
            return this.deduplicateIngredients(ingredients);
        }
        catch (error) {
            console.error('データベース検索エラー:', error);
            return [];
        }
    }
    /**
     * COSING データベース検索（仮実装）
     */
    async searchCOSINGDatabase(query) {
        // 実際の実装ではCOSING APIを使用
        // 現在は利用できないため、モックデータを返す
        console.log(`COSING検索: ${query}`);
        return null;
    }
    /**
     * 日本化粧品工業連合会データベース検索（仮実装）
     */
    async searchJCIADatabase(productName, brand) {
        // 実際の実装ではJCIA APIまたはスクレイピングを使用
        console.log(`JCIA検索: ${productName} by ${brand}`);
        return null;
    }
    /**
     * Open Food Facts Cosmetics検索（仮実装）
     */
    async searchOpenFoodFactsCosmetics(productName) {
        try {
            // Open Food Facts Cosmetics APIは実在しないが、類似のオープンDBの例として
            const response = await axios_1.default.get(`https://world.openfoodfacts.org/api/v0/product/${encodeURIComponent(productName)}.json`);
            // 化粧品データベースが存在する場合の処理例
            if (response.data && response.data.product && response.data.product.ingredients) {
                return this.parseOpenFoodFactsIngredients(response.data.product.ingredients);
            }
        }
        catch (error) {
            console.log('Open Food Facts検索エラー（想定内）:', error instanceof Error ? error.message : String(error));
        }
        return null;
    }
    /**
     * Open Food Facts形式の成分データをパース
     */
    parseOpenFoodFactsIngredients(ingredientsData) {
        return ingredientsData.map((ing) => ({
            name: ing.text || ing.id,
            inci: ing.id || ing.text,
            function: ing.function || '不明',
            description: ing.description || '',
            safetyLevel: 'safe'
        }));
    }
    /**
     * 重複する成分を除去
     */
    deduplicateIngredients(ingredients) {
        const seen = new Set();
        return ingredients.filter(ingredient => {
            const key = ingredient.inci || ingredient.name;
            if (seen.has(key)) {
                return false;
            }
            seen.add(key);
            return true;
        });
    }
    /**
     * INCI名によるモック成分取得
     */
    getMockIngredientByINCIName(inciName) {
        const mockIngredients = this.getAllMockIngredients();
        return mockIngredients.find(ing => ing.inci.toLowerCase() === inciName.toLowerCase()) || null;
    }
    /**
     * 商品に応じたモック成分データ
     */
    getMockIngredients(productName) {
        const productLower = productName.toLowerCase();
        if (productLower.includes('化粧水') || productLower.includes('ローション')) {
            return this.getSkincareIngredients();
        }
        else if (productLower.includes('ファンデーション') || productLower.includes('メイク')) {
            return this.getMakeupIngredients();
        }
        else if (productLower.includes('クリーム')) {
            return this.getCreamIngredients();
        }
        else if (productLower.includes('日焼け止め') || productLower.includes('uv')) {
            return this.getSunscreenIngredients();
        }
        return this.getBasicIngredients();
    }
    /**
     * スキンケア商品の一般的な成分
     */
    getSkincareIngredients() {
        return [
            {
                name: '水',
                inci: 'Aqua',
                function: '溶媒',
                description: '製品のベースとなる成分',
                safetyLevel: 'safe'
            },
            {
                name: 'ヒアルロン酸ナトリウム',
                inci: 'Sodium Hyaluronate',
                function: '保湿剤',
                description: '優れた保水力を持つ保湿成分',
                safetyLevel: 'safe'
            },
            {
                name: 'グリセリン',
                inci: 'Glycerin',
                function: '保湿剤',
                description: '肌の水分を保持する成分',
                safetyLevel: 'safe'
            }
        ];
    }
    /**
     * メイクアップ商品の一般的な成分
     */
    getMakeupIngredients() {
        return [
            {
                name: '酸化チタン',
                inci: 'Titanium Dioxide',
                function: '顔料',
                description: '白色顔料、UV防御効果もある',
                safetyLevel: 'safe'
            },
            {
                name: '酸化鉄',
                inci: 'Iron Oxides',
                function: '顔料',
                description: '色付けのための天然系顔料',
                safetyLevel: 'safe'
            },
            {
                name: 'ジメチコン',
                inci: 'Dimethicone',
                function: 'エモリエント剤',
                description: 'なめらかな質感を与えるシリコーン',
                safetyLevel: 'safe'
            }
        ];
    }
    /**
     * クリーム商品の一般的な成分
     */
    getCreamIngredients() {
        return [
            {
                name: 'ミネラルオイル',
                inci: 'Mineral Oil',
                function: 'エモリエント剤',
                description: '肌をしっとりと保護するオイル',
                safetyLevel: 'safe'
            },
            {
                name: 'セテアリルアルコール',
                inci: 'Cetearyl Alcohol',
                function: '乳化剤',
                description: '水と油を混ぜ合わせる成分',
                safetyLevel: 'safe'
            }
        ];
    }
    /**
     * 日焼け止め商品の一般的な成分
     */
    getSunscreenIngredients() {
        return [
            {
                name: '酸化亜鉛',
                inci: 'Zinc Oxide',
                function: 'UV防御剤',
                description: '紫外線を物理的に遮断する成分',
                safetyLevel: 'safe'
            },
            {
                name: 'オクトクリレン',
                inci: 'Octocrylene',
                function: 'UV防御剤',
                description: 'UVA・UVBを化学的に防御',
                safetyLevel: 'safe'
            }
        ];
    }
    /**
     * 基本的な成分セット
     */
    getBasicIngredients() {
        return [
            {
                name: '水',
                inci: 'Aqua',
                function: '溶媒',
                description: '製品のベースとなる成分',
                safetyLevel: 'safe'
            },
            {
                name: 'グリセリン',
                inci: 'Glycerin',
                function: '保湿剤',
                description: '肌の水分を保持する成分',
                safetyLevel: 'safe'
            }
        ];
    }
    /**
     * 全モック成分データ
     */
    getAllMockIngredients() {
        return [
            ...this.getSkincareIngredients(),
            ...this.getMakeupIngredients(),
            ...this.getCreamIngredients(),
            ...this.getSunscreenIngredients()
        ];
    }
}
exports.IngredientDatabaseService = IngredientDatabaseService;
//# sourceMappingURL=IngredientDatabaseService.js.map