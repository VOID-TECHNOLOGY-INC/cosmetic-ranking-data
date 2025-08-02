import { CosmeticProduct } from '../types/Cosmetics';
export declare class RankingScraperService {
    private readonly headers;
    /**
     * 複数のソースから化粧品ランキングを取得
     */
    scrapePopularCosmetics(): Promise<CosmeticProduct[]>;
    /**
     * @cosmeからランキングデータを取得（仮実装）
     */
    private scrapeCosmeRanking;
    /**
     * Perplexityを使用してランキング情報を取得
     */
    private getPerplexityRanking;
    /**
     * Perplexityのレスポンスをパース
     */
    private parsePerplexityResponse;
    /**
     * カテゴリー文字列を enum にマップ
     */
    private mapCategory;
    /**
     * 価格帯を計算
     */
    private getPriceRange;
    /**
     * 代替ランキング取得方法（Web検索やオープンAPIを活用）
     */
    private getAlternativeRanking;
    /**
     * 強化されたモックランキングデータ（より現実的）
     */
    private getEnhancedMockRankingData;
    /**
     * 基本的なモックランキングデータ
     */
    private getMockRankingData;
}
//# sourceMappingURL=RankingScraperService.d.ts.map