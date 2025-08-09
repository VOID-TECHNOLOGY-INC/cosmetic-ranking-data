import { PurchaseLink, SourceInfo } from '../types/Cosmetics';
export declare class WhereToBuyFetcher {
    private perplexityClient;
    constructor();
    /**
     * 指定商品について主要購入先リンク（Amazon/楽天/Yahoo/公式/@cosme SHOP）を取得
     */
    fetchPurchaseLinks(brandName: string, productName: string): Promise<{
        links: PurchaseLink[];
        sources: SourceInfo[];
    }>;
}
//# sourceMappingURL=WhereToBuyFetcher.d.ts.map