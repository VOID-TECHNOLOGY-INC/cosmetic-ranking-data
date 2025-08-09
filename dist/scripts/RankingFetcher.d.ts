import { CosmeticProduct } from '../types/Cosmetics';
export declare class RankingFetcher {
    private perplexityClient;
    constructor();
    private getJpyToCnyRate;
    fetchRanking(): Promise<{
        products: CosmeticProduct[];
        exchangeRate: number;
        rankingSources: any[];
    }>;
    private mapCategory;
}
//# sourceMappingURL=RankingFetcher.d.ts.map