import { CosmeticProduct } from '../types/Cosmetics';
export declare class ImageGenerator {
    private openai;
    private outputDir;
    constructor();
    private buildPrompt;
    ensureProductImage(product: CosmeticProduct): Promise<string | undefined>;
}
//# sourceMappingURL=ImageGenerator.d.ts.map