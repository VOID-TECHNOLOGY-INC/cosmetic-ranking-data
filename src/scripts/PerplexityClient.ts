// src/scripts/PerplexityClient.ts
import axios from 'axios';

export class PerplexityClient {
  private apiKey: string;
  private apiUrl = 'https://api.perplexity.ai/chat/completions';

  constructor() {
    this.apiKey = process.env.PERPLEXITY_API_KEY!;
    if (!this.apiKey) {
      throw new Error('Perplexity APIキーが設定されていません。');
    }
  }

  async ask(prompt: string): Promise<any> {
    try {
      const response = await axios.post(this.apiUrl, {
        model: 'sonar-pro',
        messages: [{ role: 'user', content: prompt }]
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      return this.parseResponse(response.data);
    } catch (error) {
      console.error('❌ Perplexity API エラー:', error instanceof Error ? error.message : String(error));
      if (axios.isAxiosError(error) && error.response) {
        console.error('📄 エラーレスポンス:', error.response.status, error.response.data);
      }
      throw error;
    }
  }

  /**
   * 出典情報も含む詳細なレスポンスを取得
   */
  async askWithCitations(prompt: string): Promise<{ data: any; citations: any[]; searchResults: any[] }> {
    try {
      const response = await axios.post(this.apiUrl, {
        model: 'sonar-pro',
        messages: [{ role: 'user', content: prompt }]
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      const parsedData = this.parseResponse(response.data);
      const citations = response.data.citations || [];
      const searchResults = response.data.search_results || [];
      
      // 出典情報をログ出力
      if (searchResults.length > 0) {
        console.log(`  📚 信頼できる出典: ${searchResults.length}件`);
        searchResults.slice(0, 3).forEach((result: any, index: number) => {
          console.log(`    [${index + 1}] ${result.title || 'タイトル不明'}`);
          console.log(`        🔗 ${result.url || 'URL不明'}`);
          console.log(`        📅 ${result.date || '日付不明'}`);
        });
      }
      
      return { data: parsedData, citations, searchResults };
    } catch (error) {
      console.error('❌ Perplexity API エラー:', error instanceof Error ? error.message : String(error));
      if (axios.isAxiosError(error) && error.response) {
        console.error('📄 エラーレスポンス:', error.response.status, error.response.data);
      }
      throw error;
    }
  }

  private parseResponse(data: any): any {
    const content = data.choices[0].message.content;
    const match = content.match(/```json\s*([\s\S]*?)\s*```/);
    
    let jsonString = content;
    if (match && match[1]) {
      jsonString = match[1];
    } else {
      const arrayStartIndex = content.indexOf('[');
      const objectStartIndex = content.indexOf('{');
      
      let startIndex = -1;
      
      if (arrayStartIndex !== -1 && objectStartIndex !== -1) {
          startIndex = Math.min(arrayStartIndex, objectStartIndex);
      } else if (arrayStartIndex !== -1) {
          startIndex = arrayStartIndex;
      } else {
          startIndex = objectStartIndex;
      }
      
      if (startIndex !== -1) {
        jsonString = content.substring(startIndex);
      }
    }

    try {
      jsonString = jsonString.replace(/,\s*\]/g, ']').replace(/,\s*}/g, '}');
      return JSON.parse(jsonString);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('❌ JSONパースエラー:', errorMessage);
      console.error('📝 パースしようとした文字列:', jsonString);
      throw new Error('有効なJSONレスポンスをパースできませんでした');
    }
  }
}
