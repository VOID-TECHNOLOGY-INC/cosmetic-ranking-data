export declare class PerplexityClient {
    private apiKey;
    private apiUrl;
    constructor();
    ask(prompt: string): Promise<any>;
    /**
     * 出典情報も含む詳細なレスポンスを取得
     */
    askWithCitations(prompt: string): Promise<{
        data: any;
        citations: any[];
        searchResults: any[];
    }>;
    private parseResponse;
}
//# sourceMappingURL=PerplexityClient.d.ts.map