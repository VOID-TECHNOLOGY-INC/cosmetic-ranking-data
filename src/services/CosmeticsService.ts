import fs from 'fs';
import path from 'path';
import { CosmeticProduct, CosmeticCategory } from '../types/Cosmetics';

interface CosmeticsDatabase {
  lastUpdated: string;
  products: CosmeticProduct[];
}

const DB_PATH = path.join(__dirname, '..', 'data', 'cosmetics-db.json');

export class CosmeticsService {
  private database!: CosmeticsDatabase;

  constructor() {
    this.loadDatabase();
  }

  /**
   * ローカルデータベースを読み込む
   */
  private loadDatabase() {
    try {
      const dbContent = fs.readFileSync(DB_PATH, 'utf-8');
      this.database = JSON.parse(dbContent);
      console.log(`📚 データベース読み込み完了: ${this.database.products.length}件の商品`);
    } catch (error) {
      console.error('❌ データベースの読み込みに失敗しました:', error);
      this.database = { lastUpdated: '', products: [] };
    }
  }

  /**
   * 全ての化粧品ランキングを取得
   */
  async getPopularCosmetics(): Promise<CosmeticProduct[]> {
    return this.database.products;
  }

  /**
   * データベース全体を取得（lastUpdated含む）
   */
  async getDatabaseInfo(): Promise<CosmeticsDatabase> {
    return this.database;
  }

  /**
   * カテゴリ別に化粧品を取得
   */
  async getCosmeticsByCategory(category: CosmeticCategory): Promise<CosmeticProduct[]> {
    return this.database.products.filter(p => p.category === category);
  }

  /**
   * 特定の商品の詳細情報を取得
   */
  async getProductDetails(productId: string): Promise<CosmeticProduct | null> {
    return this.database.products.find(p => p.id === productId) || null;
  }
  
  /**
   * データベースの最終更新日時を取得
   */
  getDbLastUpdated(): string {
    return this.database.lastUpdated;
  }
}
