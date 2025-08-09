export interface GoogleSearchResult {
    imageUrl?: string;
    officialUrl?: string;
    title?: string;
}
export declare class GoogleSearchClient {
    private apiKey;
    private searchEngineId;
    constructor();
    /**
     * 商品検索してGoogle検索結果から画像とURLを取得
     */
    searchProduct(brandName: string, productName: string): Promise<GoogleSearchResult | null>;
    /**
     * 利用可能かチェック
     */
    isAvailable(): boolean;
}
//# sourceMappingURL=GoogleSearchClient.d.ts.map