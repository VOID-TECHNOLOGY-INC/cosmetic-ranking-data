"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PerplexityAmazonLinkFetcher = void 0;
const PerplexityClient_1 = require("./PerplexityClient");
class PerplexityAmazonLinkFetcher {
    constructor() {
        this.perplexityClient = new PerplexityClient_1.PerplexityClient();
    }
    /**
     * Perplexityを使用して商品のAmazonリンクを検索
     */
    async searchAmazonLink(brandName, productName) {
        try {
            console.log(`  > Perplexityに "${brandName} ${productName}" のAmazonリンクを問い合わせ中...`);
            const prompt = `以下の化粧品のAmazon.co.jpでの商品ページURLを調査してください：

商品名: ${brandName} ${productName}

以下のJSON形式で回答してください（他のテキストは一切含めないでください）：
{
  "url": "実際のAmazon.co.jpの商品ページURL（見つからない場合は空文字）",
  "title": "Amazon上の商品名",
  "price": "価格（見つからない場合は空文字）",
  "imageUrl": "商品画像URL（見つからない場合は空文字）"
}

注意事項：
- 必ずAmazon.co.jp（日本のAmazon）のURLを探してください
- 正確な商品を見つけられない場合は、urlを空文字にしてください
- 推測や架空のURLは含めないでください
- レスポンスはJSONのみにしてください`;
            const result = await this.perplexityClient.ask(prompt);
            if (result && typeof result === 'object') {
                const amazonLink = {
                    url: result.url || '',
                    title: result.title || '',
                    price: result.price || '',
                    imageUrl: result.imageUrl || ''
                };
                if (amazonLink.url && amazonLink.url.includes('amazon.co.jp')) {
                    console.log(`  ✅ Amazon日本リンク取得成功: ${amazonLink.title}`);
                    return amazonLink;
                }
                else {
                    console.log(`  ⚠️ 有効なAmazon日本リンクが見つかりませんでした`);
                    return null;
                }
            }
            console.log(`  ⚠️ Perplexityからの有効な回答を取得できませんでした`);
            return null;
        }
        catch (error) {
            console.log(`  > ❌ PerplexityでのAmazonリンク検索エラー: ${error.message}`);
            return null;
        }
    }
    /**
     * アソシエイトタグを追加してアソシエイトリンクに変換
     */
    addAssociateTag(amazonUrl, associateTag = 'takurosdeadli-22') {
        if (!amazonUrl || !amazonUrl.includes('amazon.co.jp')) {
            return amazonUrl;
        }
        try {
            const url = new URL(amazonUrl);
            url.searchParams.set('tag', associateTag);
            console.log(`  🔗 アソシエイトタグを追加: ${associateTag}`);
            return url.toString();
        }
        catch (error) {
            console.log(`  ⚠️ URLの解析に失敗: ${amazonUrl}`);
            return amazonUrl;
        }
    }
    /**
     * 商品のAmazonアソシエイトリンクを取得（アソシエイトタグ付き）
     */
    async getAmazonAssociateLink(brandName, productName) {
        const result = await this.searchAmazonLink(brandName, productName);
        if (result && result.url) {
            // アソシエイトタグを追加
            result.url = this.addAssociateTag(result.url);
            return result;
        }
        return result;
    }
    /**
     * 利用可能かチェック
     */
    isAvailable() {
        return true; // Perplexityが利用可能であれば常に使用可能
    }
}
exports.PerplexityAmazonLinkFetcher = PerplexityAmazonLinkFetcher;
//# sourceMappingURL=PerplexityAmazonLinkFetcher.js.map