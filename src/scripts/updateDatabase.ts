import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import { RankingFetcher } from './RankingFetcher';
import { IngredientFetcher } from './IngredientFetcher';
import { WhereToBuyFetcher } from './WhereToBuyFetcher';
import { Translator } from './Translator';
import { ImageGenerator } from './ImageGenerator';
import { CosmeticProduct, Ingredient, SourceInfo } from '../types/Cosmetics';

const DB_PATH = path.join(__dirname, '..', 'data', 'cosmetics-db.json');

class DatabaseUpdater {
  private rankingFetcher = new RankingFetcher();
  private ingredientFetcher = new IngredientFetcher();
  private translator = new Translator();
  private whereToBuyFetcher = new WhereToBuyFetcher();
  private imageGenerator = new ImageGenerator();

  async runUpdate() {
    console.log('🚀 データベース更新プロセス開始...');

    try {
      // 1. 化粧品ランキングと為替レートを取得
      console.log('📊 ステップ1: Perplexityから最新情報を取得中...');
      const { products, exchangeRate, rankingSources } = await this.rankingFetcher.fetchRanking();
      console.log(`✅ ランキング取得完了: ${products.length}件の商品`);

      // 全ての商品の情報取得と翻訳を並行して実行
      const updatedProducts = await Promise.all(products.map(async (product, index) => {
        const logPrefix = `[${index + 1}/${products.length}]`;
        const productName = product.name.japanese;
        const brandName = product.brand.japanese;

        console.log(`${logPrefix} 🔍 商品処理中: ${brandName} - ${productName}`);
        
        // 成分情報を取得
        const ingResult = await this.ingredientFetcher.fetchIngredients(productName, brandName);
        product.ingredients = ingResult.ingredients;
        console.log(`  ${logPrefix} ✅ 成分取得完了: ${ingResult.ingredients.length}件`);

        // 出典情報を追加
        product.sources = [];
        // ランキング出典を追加
        if (rankingSources.length > 0) {
          rankingSources.slice(0, 2).forEach((source: any) => {
            product.sources!.push({
              title: source.title || '出典不明',
              url: source.url || '',
              date: source.date || '',
              type: 'ranking',
              sourceType: (source.url || '').includes('cosme.net') || (source.url || '').includes('istyle.co.jp') ? 'official' : 'media',
              confidence: 0.8
            });
          });
        }

        // 成分情報の出典を追加
        if (ingResult.sources && ingResult.sources.length > 0) {
          ingResult.sources.forEach((s) => product.sources!.push({
            ...s,
            sourceType: (s.url || '').includes('brand') || (s.url || '').includes('official') ? 'official' : 'media',
            confidence: 0.7
          } as SourceInfo));
        }

        // 购买渠道は現状スキップ
        product.purchaseLinks = [];

        // 画像生成（存在しない場合のみ生成）
        try {
          const url = await this.imageGenerator.ensureProductImage(product as unknown as CosmeticProduct);
          if (url) {
            (product as any).imageUrl = url;
            console.log(`  ${logPrefix} 🖼️ 画像セット: ${url}`);
          }
        } catch (e) {
          console.log(`  ${logPrefix} ⚠️ 画像生成スキップ`);
        }

        // 成分情報を中国語に翻訳
        if (ingResult.ingredients.length > 0) {
          console.log(`  ${logPrefix} 🈳 翻訳中...`);
          try {
            const translation = await this.translator.translate(ingResult.ingredients, productName);
            product.chineseDescription = translation.summary;
            product.ingredients = product.ingredients.map((ing: Ingredient) => {
              const translatedIng = translation.translatedIngredients.find((t: any) => t.inci === ing.inci);
              return translatedIng ? { ...ing, ...translatedIng } : ing;
            });
            console.log(`  ${logPrefix} ✅ 翻訳完了`);
          } catch (translationError) {
            console.error(`  ${logPrefix} ❌ 翻訳エラー: ${productName}`);
          }
        }
        // 正規化キーの付与（ブランド+商品名の正規化）
        const normalize = (v: string) => v.toLowerCase().replace(/\s+/g, '').replace(/[\-ー・_]/g, '');
        (product as any).normalizedKey = `${normalize(brandName)}:${normalize(productName)}`;

        // 仮の価格レンジ（単一価格から生成）
        if (product.price?.jpy) {
          const p = product.price.jpy;
          (product as any).priceRange = { min: Math.round(p * 0.9), median: p, max: Math.round(p * 1.1) };
        }

        return product;
      }));

      // 4. データベース（JSONファイル）に保存
      console.log('\n💾 ステップ4: データベースに保存中...');
      fs.writeFileSync(DB_PATH, JSON.stringify({
        lastUpdated: new Date().toISOString(),
        exchangeRate: {
            jpy_to_cny: exchangeRate
        },
        products: updatedProducts,
      }, null, 2));

      console.log(`\n🎉 データベース更新完了！ ${updatedProducts.length}件の商品を ${DB_PATH} に保存しました。`);

    } catch (error) {
      console.error('❌ データベース更新中に致命的なエラーが発生しました:', error);
      process.exit(1);
    }
  }
}

// スクリプトを実行
const updater = new DatabaseUpdater();
updater.runUpdate();
