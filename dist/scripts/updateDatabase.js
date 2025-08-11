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
                // 正規化キーを先に付与（画像命名・重複統合の基準）
                const normalize = (v) => v
                    .normalize('NFKC')
                    .toLowerCase()
                    .replace(/\s+/g, '')
                    .replace(/[‐‑‒–—―ー・._\-\(\)\[\]【】{}（）\u3000]/g, '');
                product.normalizedKey = `${normalize(brandName)}:${normalize(productName)}`;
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
                            type: 'ranking',
                            sourceType: (source.url || '').includes('cosme.net') || (source.url || '').includes('istyle.co.jp') ? 'official' : 'media',
                            confidence: 0.8
                        });
                    });
                }
                // 成分情報の出典を追加
                if (ingResult.sources && ingResult.sources.length > 0) {
                    ingResult.sources.forEach((s) => product.sources.push({
                        ...s,
                        sourceType: (s.url || '').includes('brand') || (s.url || '').includes('official') ? 'official' : 'media',
                        confidence: 0.7
                    }));
                }
                // 购买渠道は現状スキップ
                product.purchaseLinks = [];
                // 画像生成（存在しない場合のみ生成）: normalizedKeyを使用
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
                // 仮の価格レンジ（単一価格から生成）
                if (typeof product.price?.jpy === 'number' && Number.isFinite(product.price.jpy)) {
                    const p = product.price.jpy;
                    product.priceRange = { min: Math.round(p * 0.9), median: p, max: Math.round(p * 1.1) };
                }
                return product;
            }));
            // 3. 正規化キーで重複を統合
            const mergedByKey = new Map();
            for (const p of updatedProducts) {
                const key = p.normalizedKey || p.id;
                if (!mergedByKey.has(key)) {
                    mergedByKey.set(key, p);
                    continue;
                }
                const prev = mergedByKey.get(key);
                // ランキングは小さい方を優先
                prev.ranking = Math.min(prev.ranking, p.ranking);
                // 価格は安い方を優先
                if (typeof p.price?.jpy === 'number' && (!prev.price?.jpy || p.price.jpy < prev.price.jpy)) {
                    prev.price = p.price;
                }
                // 価格レンジ統合
                const pr = prev.priceRange;
                const cr = p.priceRange;
                const minCandidates = [pr?.min, cr?.min, prev.price?.jpy, p.price?.jpy].filter((n) => typeof n === 'number' && Number.isFinite(n));
                if (minCandidates.length) {
                    const maxCandidates = [pr?.max, cr?.max, prev.price?.jpy, p.price?.jpy].filter((n) => typeof n === 'number' && Number.isFinite(n));
                    const medianCandidates = [pr?.median ?? prev.price?.jpy, cr?.median ?? p.price?.jpy].filter((n) => typeof n === 'number' && Number.isFinite(n));
                    prev.priceRange = {
                        min: Math.min(...minCandidates),
                        median: medianCandidates.length
                            ? Math.round(medianCandidates.reduce((a, b) => a + b, 0) / medianCandidates.length)
                            : Math.min(...minCandidates),
                        max: maxCandidates.length ? Math.max(...maxCandidates) : Math.min(...minCandidates)
                    };
                }
                // 画像URLは既存優先、無ければ追加
                if (!prev.imageUrl && p.imageUrl)
                    prev.imageUrl = p.imageUrl;
                // 成分はINCIでマージ
                const inciSet = new Set((prev.ingredients || []).map(i => i.inci));
                for (const ing of p.ingredients || []) {
                    if (!inciSet.has(ing.inci)) {
                        prev.ingredients = prev.ingredients || [];
                        prev.ingredients.push(ing);
                        inciSet.add(ing.inci);
                    }
                }
                // 出典はURLでユニーク化
                const urlSet = new Set((prev.sources || []).map(s => s.url));
                for (const s of p.sources || []) {
                    if (!urlSet.has(s.url)) {
                        prev.sources = prev.sources || [];
                        prev.sources.push(s);
                        urlSet.add(s.url);
                    }
                }
                mergedByKey.set(key, prev);
            }
            const mergedProducts = Array.from(mergedByKey.values()).sort((a, b) => a.ranking - b.ranking);
            // 4. データベース（JSONファイル）に保存
            console.log('\n💾 ステップ4: データベースに保存中...');
            fs_1.default.writeFileSync(DB_PATH, JSON.stringify({
                lastUpdated: new Date().toISOString(),
                exchangeRate: {
                    jpy_to_cny: exchangeRate
                },
                products: mergedProducts,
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