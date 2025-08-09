export interface AmazonLinkResult {
    url?: string;
    title?: string;
    price?: string;
    imageUrl?: string;
}
export declare class PerplexityAmazonLinkFetcher {
    private perplexityClient;
    constructor();
    /**
     * Perplexityを使用して商品のAmazonリンクを検索
     */
    searchAmazonLink(brandName: string, productName: string): Promise<AmazonLinkResult | null>;
    /**
     * アソシエイトタグを追加してアソシエイトリンクに変換
     */
    addAssociateTag(amazonUrl: string, associateTag?: string): string;
    /**
     * 商品のAmazonアソシエイトリンクを取得（アソシエイトタグ付き）
     */
    getAmazonAssociateLink(brandName: string, productName: string): Promise<AmazonLinkResult | null>;
    /**
     * 利用可能かチェック
     */
    isAvailable(): boolean;
}
//# sourceMappingURL=PerplexityAmazonLinkFetcher.d.ts.map