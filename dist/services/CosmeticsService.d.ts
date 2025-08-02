import { CosmeticProduct, CosmeticCategory } from '../types/Cosmetics';
export declare class CosmeticsService {
    private database;
    constructor();
    /**
     * ローカルデータベースを読み込む
     */
    private loadDatabase;
    /**
     * 全ての化粧品ランキングを取得
     */
    getPopularCosmetics(): Promise<CosmeticProduct[]>;
    /**
     * カテゴリ別に化粧品を取得
     */
    getCosmeticsByCategory(category: CosmeticCategory): Promise<CosmeticProduct[]>;
    /**
     * 特定の商品の詳細情報を取得
     */
    getProductDetails(productId: string): Promise<CosmeticProduct | null>;
    /**
     * データベースの最終更新日時を取得
     */
    getDbLastUpdated(): string;
}
//# sourceMappingURL=CosmeticsService.d.ts.map