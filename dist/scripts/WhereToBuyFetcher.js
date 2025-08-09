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
        // 购买渠道は精度課題のため一旦返さない
        return { links: [], sources: [] };
    }
}
exports.WhereToBuyFetcher = WhereToBuyFetcher;
//# sourceMappingURL=WhereToBuyFetcher.js.map