import { AmazonProduct } from '../types/Amazon';
export declare class AmazonPaapiClientFixed {
    private commonParameters;
    constructor();
    /**
     * 商品を検索してAmazonProductを返す
     */
    searchProduct(productName: string): Promise<AmazonProduct | null>;
    /**
     * 認証情報が日本向けかどうかをチェック
     */
    checkCredentials(): boolean;
    /**
     * 利用可能かチェック
     */
    isAvailable(): boolean;
}
//# sourceMappingURL=AmazonPaapiClientFixed.d.ts.map