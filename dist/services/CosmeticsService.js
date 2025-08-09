"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CosmeticsService = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const DB_PATH = path_1.default.join(__dirname, '..', 'data', 'cosmetics-db.json');
class CosmeticsService {
    constructor() {
        this.loadDatabase();
    }
    /**
     * ローカルデータベースを読み込む
     */
    loadDatabase() {
        try {
            const dbContent = fs_1.default.readFileSync(DB_PATH, 'utf-8');
            this.database = JSON.parse(dbContent);
            console.log(`📚 データベース読み込み完了: ${this.database.products.length}件の商品`);
        }
        catch (error) {
            console.error('❌ データベースの読み込みに失敗しました:', error);
            this.database = { lastUpdated: '', products: [] };
        }
    }
    /**
     * 全ての化粧品ランキングを取得
     */
    async getPopularCosmetics() {
        return this.database.products;
    }
    /**
     * データベース全体を取得（lastUpdated含む）
     */
    async getDatabaseInfo() {
        return this.database;
    }
    /**
     * カテゴリ別に化粧品を取得
     */
    async getCosmeticsByCategory(category) {
        return this.database.products.filter(p => p.category === category);
    }
    /**
     * 特定の商品の詳細情報を取得
     */
    async getProductDetails(productId) {
        return this.database.products.find(p => p.id === productId) || null;
    }
    /**
     * データベースの最終更新日時を取得
     */
    getDbLastUpdated() {
        return this.database.lastUpdated;
    }
}
exports.CosmeticsService = CosmeticsService;
//# sourceMappingURL=CosmeticsService.js.map