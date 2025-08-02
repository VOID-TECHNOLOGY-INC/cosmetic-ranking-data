import axios from 'axios';

export interface GoogleSearchResult {
  imageUrl?: string;
  officialUrl?: string;
  title?: string;
}

export class GoogleSearchClient {
  private apiKey: string;
  private searchEngineId: string;

  constructor() {
    this.apiKey = process.env.GOOGLE_SEARCH_API_KEY || '';
    this.searchEngineId = process.env.GOOGLE_SEARCH_ENGINE_ID || '';

    if (!this.apiKey || !this.searchEngineId) {
      console.warn('⚠️ Google Custom Search APIの認証情報が設定されていません。画像・URL取得をスキップします。');
    }
  }

  /**
   * 商品検索してGoogle検索結果から画像とURLを取得
   */
  async searchProduct(brandName: string, productName: string): Promise<GoogleSearchResult | null> {
    if (!this.apiKey || !this.searchEngineId) {
      return null;
    }

    try {
      const query = `${brandName} ${productName} 化粧品 公式`;
      console.log(`  > Google検索中: "${query}"`);

      const response = await axios.get('https://www.googleapis.com/customsearch/v1', {
        params: {
          key: this.apiKey,
          cx: this.searchEngineId,
          q: query,
          searchType: 'image',
          num: 3,
          safe: 'active',
          imgType: 'photo',
          imgSize: 'medium'
        },
        timeout: 5000
      });

      if (response.data?.items && response.data.items.length > 0) {
        const firstResult = response.data.items[0];
        return {
          imageUrl: firstResult.link,
          officialUrl: firstResult.image?.contextLink || firstResult.displayLink,
          title: firstResult.title
        };
      }

      return null;
    } catch (error: any) {
      console.log(`  > ❌ Google検索エラー: ${error.message}`);
      return null;
    }
  }

  /**
   * 利用可能かチェック
   */
  isAvailable(): boolean {
    return !!(this.apiKey && this.searchEngineId);
  }
}