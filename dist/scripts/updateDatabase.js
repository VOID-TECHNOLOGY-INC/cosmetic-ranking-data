"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const dotenv_1 = __importDefault(require("dotenv"));
const RankingFetcher_1 = require("./RankingFetcher");
const IngredientFetcher_1 = require("./IngredientFetcher");
const Translator_1 = require("./Translator");
dotenv_1.default.config();
const DB_PATH = path_1.default.join(__dirname, '..', 'data', 'cosmetics-db.json');
class DatabaseUpdater {
    constructor() {
        this.rankingFetcher = new RankingFetcher_1.RankingFetcher();
        this.ingredientFetcher = new IngredientFetcher_1.IngredientFetcher();
        this.translator = new Translator_1.Translator();
    }
    async runUpdate() {
        console.log('🚀 データベース更新プロセス開始...');
        try {
            // 1. 化粧品ランキングを取得
            console.log('📊 ステップ1: Perplexityから最新ランキングを取得中...');
            const products = await this.rankingFetcher.fetchRanking();
            console.log(`✅ ランキング取得完了: ${products.length}件の商品`);
            // 全ての商品の情報取得と翻訳を並行して実行
            const updatedProducts = await Promise.all(products.map(async (product, index) => {
                const logPrefix = `[${index + 1}/${products.length}]`;
                console.log(`${logPrefix} 🔍 商品処理中: ${product.brand} - ${product.name}`);
                // 成分情報を取得
                const ingredients = await this.ingredientFetcher.fetchIngredients(product.name, product.brand);
                product.ingredients = ingredients;
                console.log(`  ${logPrefix} ✅ 成分取得完了: ${ingredients.length}件`);
                // 成分情報を中国語に翻訳
                if (ingredients.length > 0) {
                    console.log(`  ${logPrefix} 🈳 翻訳中...`);
                    try {
                        const translation = await this.translator.translate(ingredients, product.name);
                        product.chineseDescription = translation.summary;
                        product.ingredients = product.ingredients.map((ing) => {
                            const translatedIng = translation.translatedIngredients.find((t) => t.inci === ing.inci);
                            return translatedIng ? { ...ing, ...translatedIng } : ing;
                        });
                        console.log(`  ${logPrefix} ✅ 翻訳完了`);
                    }
                    catch (translationError) {
                        console.error(`  ${logPrefix} ❌ 翻訳エラー: ${product.name}`);
                    }
                }
                return product;
            }));
            // 4. データベース（JSONファイル）に保存
            console.log('\n💾 ステップ4: データベースに保存中...');
            fs_1.default.writeFileSync(DB_PATH, JSON.stringify({
                lastUpdated: new Date().toISOString(),
                products: updatedProducts,
            }, null, 2));
            console.log(`\n🎉 データベース更新完了！ ${updatedProducts.length}件の商品を ${DB_PATH} に保存しました。`);
        }
        catch (error) {
            console.error('❌ データベース更新中に致命的なエラーが発生しました:', error);
            process.exit(1);
        }
    }
}
// スクリプトを実行
const updater = new DatabaseUpdater();
updater.runUpdate();
//# sourceMappingURL=updateDatabase.js.map