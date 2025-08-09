import { Ingredient, SourceInfo } from '../types/Cosmetics';
export declare class IngredientFetcher {
    private perplexityClient;
    constructor();
    fetchIngredients(productName: string, brand: string): Promise<{
        ingredients: Ingredient[];
        sources: SourceInfo[];
    }>;
}
//# sourceMappingURL=IngredientFetcher.d.ts.map