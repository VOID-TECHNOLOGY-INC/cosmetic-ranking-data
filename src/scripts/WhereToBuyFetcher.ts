import { PurchaseLink, SourceInfo } from '../types/Cosmetics';
import { PerplexityClient } from './PerplexityClient';

export class WhereToBuyFetcher {
  private perplexityClient: PerplexityClient;

  constructor() {
    this.perplexityClient = new PerplexityClient();
  }

  /**
   * 指定商品について主要購入先リンク（Amazon/楽天/Yahoo/公式/@cosme SHOP）を取得
   */
  async fetchPurchaseLinks(brandName: string, productName: string): Promise<{ links: PurchaseLink[]; sources: SourceInfo[] }> {
    // 购买渠道は精度課題のため一旦返さない
    return { links: [], sources: [] };
  }
}


