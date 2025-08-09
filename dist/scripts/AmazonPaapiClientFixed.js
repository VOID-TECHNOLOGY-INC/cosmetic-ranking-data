"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AmazonPaapiClientFixed = void 0;
// amazon-paapiライブラリを動的インポート
const amazonPaapi = require('amazon-paapi');
class AmazonPaapiClientFixed {
    constructor() {
        const accessKey = process.env.AMAZON_ACCESS_KEY || '';
        const secretKey = process.env.AMAZON_SECRET_KEY || '';
        const partnerTag = process.env.AMAZON_ASSOCIATE_TAG || '';
        if (!accessKey || !secretKey || !partnerTag) {
            throw new Error('Amazon APIの認証情報が.envファイルに設定されていません。');
        }
        // 公式ドキュメントに基づく日本マーケットプレイス設定
        this.commonParameters = {
            AccessKey: accessKey,
            SecretKey: secretKey,
            PartnerTag: partnerTag,
            PartnerType: 'Associates',
            Marketplace: 'www.amazon.co.jp' // 公式ドキュメント準拠
        };
        console.log('🔧 Amazon PA-API設定:');
        console.log(`  - Marketplace: ${this.commonParameters.Marketplace}`);
        console.log(`  - PartnerTag: ${partnerTag}`);
        console.log(`  - 注意: 日本マーケットプレイス専用認証情報が必要です`);
    }
    /**
     * 商品を検索してAmazonProductを返す
     */
    async searchProduct(productName) {
        try {
            console.log(`  > Amazon PA-APIに問い合わせ中: "${productName}"`);
            const requestParameters = {
                Keywords: productName,
                SearchIndex: 'Beauty', // 化粧品カテゴリ
                ItemCount: 1,
                Resources: [
                    'Images.Primary.Large',
                    'Images.Primary.Medium',
                    'ItemInfo.Title',
                    'Offers.Listings.Price'
                ]
            };
            const data = await amazonPaapi.SearchItems(this.commonParameters, requestParameters);
            if (data?.SearchResult?.Items && data.SearchResult.Items.length > 0) {
                const item = data.SearchResult.Items[0];
                // Amazon PA-APIからの価格取得
                let priceAmount = 0;
                if (item.Offers?.Listings?.[0]?.Price?.Amount) {
                    priceAmount = item.Offers.Listings[0].Price.Amount / 100; // Amazon APIは通常センチ単位
                }
                const result = {
                    asin: item.ASIN || '',
                    title: item.ItemInfo?.Title?.DisplayValue || '',
                    url: item.DetailPageURL || '',
                    imageUrl: item.Images?.Primary?.Large?.URL || item.Images?.Primary?.Medium?.URL || '',
                    price: priceAmount > 0 ? {
                        amount: priceAmount,
                        currency: 'JPY',
                        displayAmount: item.Offers?.Listings?.[0]?.Price?.DisplayAmount || ''
                    } : undefined
                };
                console.log(`  ✅ Amazon商品情報取得成功: ${result.title}`);
                return result;
            }
            else {
                console.log(`  ⚠️ Amazon検索結果なし: "${productName}"`);
                return null;
            }
        }
        catch (error) {
            // より詳細なエラー情報を表示
            if (error.response?.status === 429) {
                console.log(`  ⚠️ Amazon PA-API: レート制限 (Too Many Requests)`);
                throw new Error('Too Many Requests - フォールバック処理を実行');
            }
            else if (error.response?.status === 400) {
                console.log(`  ❌ Amazon PA-API: リクエストエラー (400) - 認証情報の確認が必要`);
                console.log(`  💡 ヒント: 日本マーケットプレイス専用認証情報を使用していますか？`);
                throw new Error('Authentication Error - フォールバック処理を実行');
            }
            else {
                console.log(`  > ❌ Amazon PA-APIエラー: ${error.message}`);
                throw error; // 他のエラーもそのまま投げる
            }
        }
    }
    /**
     * 認証情報が日本向けかどうかをチェック
     */
    checkCredentials() {
        const partnerTag = process.env.AMAZON_ASSOCIATE_TAG || '';
        // 日本のアソシエイトタグは通常 'xxx-22' の形式
        if (partnerTag.endsWith('-22')) {
            console.log('✅ 日本向けアソシエイトタグの形式を確認');
            return true;
        }
        else {
            console.log('⚠️ アソシエイトタグが日本向けではない可能性があります');
            return false;
        }
    }
    /**
     * 利用可能かチェック
     */
    isAvailable() {
        return !!(process.env.AMAZON_ACCESS_KEY && process.env.AMAZON_SECRET_KEY && process.env.AMAZON_ASSOCIATE_TAG);
    }
}
exports.AmazonPaapiClientFixed = AmazonPaapiClientFixed;
//# sourceMappingURL=AmazonPaapiClientFixed.js.map