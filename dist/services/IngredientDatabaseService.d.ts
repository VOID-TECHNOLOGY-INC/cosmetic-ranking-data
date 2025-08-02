import { Ingredient } from '../types/Cosmetics';
/**
 * 化粧品成分データベースサービス
 * オープンな化粧品データベースから成分情報を取得
 */
export declare class IngredientDatabaseService {
    private readonly databases;
    /**
     * 商品名から成分情報を取得
     */
    getIngredientsByProduct(productName: string, brand: string): Promise<Ingredient[]>;
    /**
     * INCI名から詳細な成分情報を取得
     */
    getIngredientByINCIName(inciName: string): Promise<Ingredient | null>;
    /**
     * 複数のデータベースを検索
     */
    private searchMultipleDatabases;
    /**
     * COSING データベース検索（仮実装）
     */
    private searchCOSINGDatabase;
    /**
     * 日本化粧品工業連合会データベース検索（仮実装）
     */
    private searchJCIADatabase;
    /**
     * Open Food Facts Cosmetics検索（仮実装）
     */
    private searchOpenFoodFactsCosmetics;
    /**
     * Open Food Facts形式の成分データをパース
     */
    private parseOpenFoodFactsIngredients;
    /**
     * 重複する成分を除去
     */
    private deduplicateIngredients;
    /**
     * INCI名によるモック成分取得
     */
    private getMockIngredientByINCIName;
    /**
     * 商品に応じたモック成分データ
     */
    private getMockIngredients;
    /**
     * スキンケア商品の一般的な成分
     */
    private getSkincareIngredients;
    /**
     * メイクアップ商品の一般的な成分
     */
    private getMakeupIngredients;
    /**
     * クリーム商品の一般的な成分
     */
    private getCreamIngredients;
    /**
     * 日焼け止め商品の一般的な成分
     */
    private getSunscreenIngredients;
    /**
     * 基本的な成分セット
     */
    private getBasicIngredients;
    /**
     * 全モック成分データ
     */
    private getAllMockIngredients;
}
//# sourceMappingURL=IngredientDatabaseService.d.ts.map