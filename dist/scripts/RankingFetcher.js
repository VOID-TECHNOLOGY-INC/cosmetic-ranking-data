"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RankingFetcher = void 0;
// src/scripts/RankingFetcher.ts
const Cosmetics_1 = require("../types/Cosmetics");
const PerplexityClient_1 = require("./PerplexityClient");
// Amazon/Google関連のインポートを削除 
class RankingFetcher {
    constructor() {
        this.perplexityClient = new PerplexityClient_1.PerplexityClient();
    }
    async getJpyToCnyRate() {
        console.log('  > Perplexityに最新の為替レート(JPY→CNY)を問い合わせ中...');
        const prompt = '現在の日本円から中国人民元への為替レートを、JSON形式で数値のみ返してください。例: {"rate": 0.05}';
        try {
            const response = await this.perplexityClient.ask(prompt);
            const rate = response.rate;
            if (typeof rate === 'number' && rate > 0) {
                console.log(`  ✅ 最新レート取得完了: 1 JPY = ${rate} CNY`);
                return rate;
            }
            throw new Error('有効な為替レートが取得できませんでした。');
        }
        catch (error) {
            console.error('  > 為替レートの取得に失敗しました。デフォルト値を使用します。', error);
            return 0.05;
        }
    }
    async fetchRanking() {
        const exchangeRate = await this.getJpyToCnyRate();
        // 現在日付から3ヶ月前の期間を動的に計算
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;
        const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, 1);
        const startYear = threeMonthsAgo.getFullYear();
        const startMonth = threeMonthsAgo.getMonth() + 1;
        const prompt = `${startYear}年${startMonth}月〜${currentYear}年${currentMonth}月（直近3ヶ月間）の日本の化粧品ランキングトップ10を、以下のJSON形式で返してください。

【情報源の指定】
以下の信頼できる美容メディア・専門サイトからの情報を優先してください（優先度順）：
- @cosme（アットコスメ）公式のランキング・受賞ページ（最優先）
- 美的.com（@BITEKI）
- MAQUIA（マキア）
- VOCE（ヴォーチェ）
- LiPS（リップス）
- Beauty Bay
- 資生堂、ポーラ、コスメデコルテ等の公式サイト
- 百貨店コスメカウンター売上データ

【ランキング算出ルール】
以下の重み付けで総合スコアを算出して上位10件を選定してください：
- 専門メディア評価: 40%
- 販売データ: 30%
- ユーザー評価（@cosme、LiPS 等）: 20%
- トレンド（SNS・検索動向）: 10%

【出力要件】
- 必ず実在する具体的な商品名を挙げてください。
- nameとbrandには、日本語(japanese)と公式な中国語(chinese)の両方を含めてください。
- 日本円の価格(jpy)は必ず数値で記載してください。
- 説明(description)は必ず中国語で15〜30字で記載してください。
- categoryは 'skincare', 'makeup', 'haircare', 'fragrance' のいずれか適切なものを選択してください。
- 追加のテキストは不要です。必ず以下の形式で出力してください：

[
  {
    "name": { "japanese": "商品名", "chinese": "商品中文名" },
    "brand": { "japanese": "ブランド名", "chinese": "品牌中文名" },
    "category": "skincare",
    "price": { "jpy": 5000 },
    "ranking": 1,
    "description": "商品の特徴的な説明"
  }
]`;
        console.log('  > Perplexityにランキングを問い合わせ中...（@cosme最優先）');
        const response = await this.perplexityClient.askWithCitations(prompt);
        const rawProducts = response.data;
        const rankingSources = response.searchResults || [];
        // 出典情報があれば表示
        if (rankingSources.length > 0) {
            console.log(`  🔍 ランキング情報の出典:`);
            rankingSources.slice(0, 3).forEach((source, index) => {
                console.log(`    [${index + 1}] ${source.title || 'タイトル不明'}`);
                console.log(`        📄 ${source.url || 'URL不明'}`);
            });
        }
        const productsData = [];
        for (const [i, p] of rawProducts.entries()) {
            const japaneseName = p.name?.japanese || '名称不明';
            const japaneseBrand = p.brand?.japanese || 'ブランド不明';
            // 価格情報のみを取得
            let jpyPrice = p.price?.jpy || 0;
            productsData.push({
                id: `prod_${Date.now()}_${i}`,
                name: {
                    japanese: japaneseName,
                    chinese: p.name?.chinese || japaneseName,
                },
                brand: {
                    japanese: japaneseBrand,
                    chinese: p.brand?.chinese || japaneseBrand,
                },
                category: this.mapCategory(p.category || 'skincare'),
                price: {
                    jpy: jpyPrice,
                    cny: parseFloat((jpyPrice * exchangeRate).toFixed(2)),
                },
                ranking: p.ranking || i + 1,
                description: p.description || '説明なし',
            });
        }
        return { products: productsData, exchangeRate, rankingSources };
    }
    mapCategory(categoryStr) {
        const lowerCategory = categoryStr.toLowerCase();
        if (lowerCategory.includes('skin'))
            return Cosmetics_1.CosmeticCategory.SKINCARE;
        if (lowerCategory.includes('make'))
            return Cosmetics_1.CosmeticCategory.MAKEUP;
        if (lowerCategory.includes('hair'))
            return Cosmetics_1.CosmeticCategory.HAIRCARE;
        if (lowerCategory.includes('fragrance') || lowerCategory.includes('perfume') || lowerCategory.includes('香水'))
            return Cosmetics_1.CosmeticCategory.FRAGRANCE;
        if (lowerCategory.includes('clean'))
            return Cosmetics_1.CosmeticCategory.CLEANSING;
        if (lowerCategory.includes('sun'))
            return Cosmetics_1.CosmeticCategory.SUNSCREEN;
        return Cosmetics_1.CosmeticCategory.SKINCARE;
    }
}
exports.RankingFetcher = RankingFetcher;
//# sourceMappingURL=RankingFetcher.js.map