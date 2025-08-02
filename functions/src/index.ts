import { setGlobalOptions } from "firebase-functions";
import { onRequest } from "firebase-functions/v2/https";
import express from "express";
import cors from "cors";
import * as fs from "fs";
import * as path from "path";

// コスト制御のために最大インスタンス数を設定
setGlobalOptions({ maxInstances: 10 });

const app = express();

// CORSを設定
app.use(cors({
  origin: true
}));

app.use(express.json());

// 化粧品データベースの型定義
interface CosmeticProduct {
  id: string;
  name: {
    japanese: string;
    chinese: string;
  };
  brand: {
    japanese: string;
    chinese: string;
  };
  category: string;
  price: {
    jpy: number;
    cny: number;
  };
  ranking: number;
  description?: string;
  ingredients?: any[];
  japaneseDescription?: string;
  chineseDescription?: string;
  sources?: any[];
}

interface CosmeticsDatabase {
  products: CosmeticProduct[];
  lastUpdated: string;
}

// データベースファイルの読み込み
function loadDatabase(): CosmeticsDatabase {
  try {
    const dbPath = path.join(__dirname, 'data', 'cosmetics-db.json');
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('データベース読み込みエラー:', error);
    return {
      products: [],
      lastUpdated: new Date().toISOString()
    };
  }
}

// ヘルスチェックエンドポイント
app.get('/health', (req: express.Request, res: express.Response) => {
  res.json({
    status: 'OK',
    message: '日本化粧品情報APIが稼働中です',
    timestamp: new Date().toISOString()
  });
});

// 化粧品ランキング取得エンドポイント
app.get('/api/cosmetics/ranking', async (req: express.Request, res: express.Response) => {
  try {
    const database = loadDatabase();
    res.json({
      success: true,
      data: database.products,
      lastUpdated: database.lastUpdated,
      message: '化粧品ランキングを取得しました'
    });
  } catch (error) {
    console.error('ランキング取得エラー:', error);
    res.status(500).json({
      success: false,
      error: 'ランキングの取得に失敗しました'
    });
  }
});

// Firebase Functions用にエクスポート
export const api = onRequest(app);