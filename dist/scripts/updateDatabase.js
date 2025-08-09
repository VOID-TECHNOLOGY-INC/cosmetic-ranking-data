"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../../.env') });
const RankingFetcher_1 = require("./RankingFetcher");
const IngredientFetcher_1 = require("./IngredientFetcher");
const WhereToBuyFetcher_1 = require("./WhereToBuyFetcher");
const Translator_1 = require("./Translator");
const ImageGenerator_1 = require("./ImageGenerator");
const DB_PATH = path_1.default.join(__dirname, '..', 'data', 'cosmetics-db.json');
class DatabaseUpdater {
    constructor() {
        this.rankingFetcher = new RankingFetcher_1.RankingFetcher();
        this.ingredientFetcher = new IngredientFetcher_1.IngredientFetcher();
        this.translator = new Translator_1.Translator();
        this.whereToBuyFetcher = new WhereToBuyFetcher_1.WhereToBuyFetcher();
        this.imageGenerator = new ImageGenerator_1.ImageGenerator();
    }
    async runUpdate() {
        console.log('🚀 データベース更新プロセス開始...');
        try {
            // 1. 化粧品ランキングと為替レートを取得
            console.log('📊 ステップ1: Perplexityから最新情報を取得中...');
            const { products, exchangeRate, rankingSources } = await this.rankingFetcher.fetchRanking();
            console.log(`✅ ランキング取得完了: ${products.length}件の商品`);
            // 全ての商品の情報取得と翻訳を並行して実行
            const updatedProducts = await Promise.all(products.map(async (product, index) => {
                const logPrefix = `[${index + 1}/${products.length}]`;
                const productName = product.name.japanese;
                const brandName = product.brand.japanese;
                console.log(`${logPrefix} 🔍 商品処理中: ${brandName} - ${productName}`);
                // 成分情報を取得
                const ingResult = await this.ingredientFetcher.fetchIngredients(productName, brandName);
                product.ingredients = ingResult.ingredients;
                console.log(`  ${logPrefix} ✅ 成分取得完了: ${ingResult.ingredients.length}件`);
                // 出典情報を追加
                product.sources = [];
                // ランキング出典を追加
                if (rankingSources.length > 0) {
                    rankingSources.slice(0, 2).forEach((source) => {
                        product.sources.push({
                            title: source.title || '出典不明',
                            url: source.url || '',
                            date: source.date || '',
                            type: 'ranking'
                        });
                    });
                }
                // 成分情報の出典を追加
                if (ingResult.sources && ingResult.sources.length > 0) {
                    ingResult.sources.forEach((s) => product.sources.push(s));
                }
                // 購入先リンクの取得
                try {
                    const { links, sources: purchaseSources } = await this.whereToBuyFetcher.fetchPurchaseLinks(brandName, productName);
                    if (links.length > 0) {
                        product.purchaseLinks = links;
                        // 出典として購入先情報の出典も追加
                        (purchaseSources || []).forEach((s) => product.sources.push(s));
                        console.log(`  ${logPrefix} 🛒 購入先リンク追加: ${links.length}件`);
                    }
                }
                catch (e) {
                    console.log(`  ${logPrefix} ⚠️ 購入先リンク取得に失敗`);
                }
                // 画像生成（存在しない場合のみ生成）
                try {
                    const url = await this.imageGenerator.ensureProductImage(product);
                    if (url) {
                        product.imageUrl = url;
                        console.log(`  ${logPrefix} 🖼️ 画像セット: ${url}`);
                    }
                }
                catch (e) {
                    console.log(`  ${logPrefix} ⚠️ 画像生成スキップ`);
                }
                // 成分情報を中国語に翻訳
                if (ingResult.ingredients.length > 0) {
                    console.log(`  ${logPrefix} 🈳 翻訳中...`);
                    try {
                        const translation = await this.translator.translate(ingResult.ingredients, productName);
                        product.chineseDescription = translation.summary;
                        product.ingredients = product.ingredients.map((ing) => {
                            const translatedIng = translation.translatedIngredients.find((t) => t.inci === ing.inci);
                            return translatedIng ? { ...ing, ...translatedIng } : ing;
                        });
                        console.log(`  ${logPrefix} ✅ 翻訳完了`);
                    }
                    catch (translationError) {
                        console.error(`  ${logPrefix} ❌ 翻訳エラー: ${productName}`);
                    }
                }
                return product;
            }));
            // 4. データベース（JSONファイル）に保存
            console.log('\n💾 ステップ4: データベースに保存中...');
            fs_1.default.writeFileSync(DB_PATH, JSON.stringify({
                lastUpdated: new Date().toISOString(),
                exchangeRate: {
                    jpy_to_cny: exchangeRate
                },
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