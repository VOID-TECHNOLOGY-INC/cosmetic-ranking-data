import fs from 'fs';
import path from 'path';
import OpenAI from 'openai';
import { CosmeticProduct } from '../types/Cosmetics';

export class ImageGenerator {
  private openai: OpenAI;
  private outputDir: string;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OpenAI APIキーが設定されていません。');
    }
    this.openai = new OpenAI({ apiKey });
    this.outputDir = path.resolve(__dirname, '../../public/images');
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  private buildPrompt(product: CosmeticProduct): string {
    const brand = product.brand?.japanese || '';
    const name = product.name?.japanese || '';
    const category = product.category || 'skincare';
    return `プロダクト撮影のパックショット。日本の化粧品「${brand} ${name}」。カテゴリ: ${category}。白背景、正面、影は控えめ、ラベルは一般的・抽象化しブランド名は直接描かない、フォトリアリスティック、高解像度、eコマース向け。`;
  }

  async ensureProductImage(product: CosmeticProduct): Promise<string | undefined> {
    try {
      const baseKey = (product.normalizedKey || product.id)
        .toString()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
      const fileName = `${baseKey || product.id}.png`;
      const filePath = path.join(this.outputDir, fileName);
      const publicUrl = `/images/${fileName}`;

      if (fs.existsSync(filePath)) {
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
      fs.writeFileSync(filePath, buffer);
      console.log(`  ✅ 画像保存: ${publicUrl}`);
      return publicUrl;
    } catch (error) {
      console.log('  ⚠️ 画像生成エラー:', error instanceof Error ? error.message : String(error));
      return undefined;
    }
  }
}


