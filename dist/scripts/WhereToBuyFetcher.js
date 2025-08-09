"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhereToBuyFetcher = void 0;
const PerplexityClient_1 = require("./PerplexityClient");
class WhereToBuyFetcher {
    constructor() {
        this.perplexityClient = new PerplexityClient_1.PerplexityClient();
    }
    /**
     * 指定商品について主要購入先リンク（Amazon/楽天/Yahoo/公式/@cosme SHOP）を取得
     */
    async fetchPurchaseLinks(brandName, productName) {
        console.log(`  > Perplexityに購入先リンクを問い合わせ中...: ${brandName} ${productName}`);
        const prompt = `日本の化粧品「${brandName} ${productName}」について、正確な購入先URLを以下のJSON配列で返してください。架空のURLは絶対に含めないでください。
[
  { "name": "Amazon.co.jp", "url": "https://www.amazon.co.jp/...", "price": "", "availability": "" },
  { "name": "楽天市場", "url": "https://item.rakuten.co.jp/...", "price": "", "availability": "" },
  { "name": "Yahoo!ショッピング", "url": "https://store.shopping.yahoo.co.jp/...", "price": "", "availability": "" },
  { "name": "公式サイト", "url": "https://...", "price": "", "availability": "" },
  { "name": "@cosme SHOP", "url": "https://www.cosme.com/...", "price": "", "availability": "" }
]
制約:
- 各URLは実在の正確な商品ページに限定
- 見つからない場合は、その要素を配列に含めない
- 追加の説明文は一切不要、JSONのみ返す`;
        const { data, searchResults } = await this.perplexityClient.askWithCitations(prompt);
        const links = Array.isArray(data)
            ? data
                .filter((x) => x && typeof x.url === 'string' && x.url.startsWith('http'))
                .map((x) => ({
                name: String(x.name || ''),
                url: String(x.url || ''),
                price: x.price ? String(x.price) : undefined,
                availability: x.availability ? String(x.availability) : undefined,
            }))
            : [];
        const sources = (searchResults || []).slice(0, 3).map((s) => ({
            title: s.title || '購入先情報',
            url: s.url || '',
            date: s.date || '',
            type: 'purchase',
        }));
        return { links, sources };
    }
}
exports.WhereToBuyFetcher = WhereToBuyFetcher;
//# sourceMappingURL=WhereToBuyFetcher.js.map