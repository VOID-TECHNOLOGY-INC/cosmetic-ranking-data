"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageGenerator = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const openai_1 = __importDefault(require("openai"));
const crypto_1 = __importDefault(require("crypto"));
class ImageGenerator {
    constructor() {
        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey) {
            throw new Error('OpenAI APIキーが設定されていません。');
        }
        this.openai = new openai_1.default({ apiKey });
        this.outputDir = path_1.default.resolve(__dirname, '../../public/images');
        if (!fs_1.default.existsSync(this.outputDir)) {
            fs_1.default.mkdirSync(this.outputDir, { recursive: true });
        }
    }
    buildPrompt(product) {
        const brand = product.brand?.japanese || '';
        const name = product.name?.japanese || '';
        const category = product.category || 'skincare';
        return `プロダクト撮影のパックショット。日本の化粧品「${brand} ${name}」。カテゴリ: ${category}。白背景、正面、影は控えめ、ラベルは一般的・抽象化しブランド名は直接描かない、フォトリアリスティック、高解像度、eコマース向け。`;
    }
    async ensureProductImage(product) {
        try {
            const keySrc = String(product.normalizedKey || product.id);
            const hash = crypto_1.default.createHash('sha1').update(keySrc).digest('hex').slice(0, 12);
            const fileName = `${hash}.png`;
            const filePath = path_1.default.join(this.outputDir, fileName);
            const publicUrl = `/images/${fileName}`;
            if (fs_1.default.existsSync(filePath)) {
                return publicUrl;
            }
            const prompt = this.buildPrompt(product);
            console.log(`  🎨 画像生成中 (gpt-image-1): ${product.brand.japanese} - ${product.name.japanese}`);
            const result = await this.openai.images.generate({
                model: 'gpt-image-1',
                prompt,
                size: '1024x1024'
            });
            const b64 = result.data?.[0]?.b64_json;
            if (!b64) {
                console.log('  ⚠️ 画像生成結果が空でした');
                return undefined;
            }
            const buffer = Buffer.from(b64, 'base64');
            fs_1.default.writeFileSync(filePath, buffer);
            console.log(`  ✅ 画像保存: ${publicUrl}`);
            return publicUrl;
        }
        catch (error) {
            console.log('  ⚠️ 画像生成エラー:', error instanceof Error ? error.message : String(error));
            return undefined;
        }
    }
}
exports.ImageGenerator = ImageGenerator;
//# sourceMappingURL=ImageGenerator.js.map