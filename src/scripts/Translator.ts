// このファイルはバッチ処理スクリプトからのみ利用されるため、
// servicesディレクトリの外に配置します。

import { TranslationService as OpenAITranslator } from './TranslationService'; // 名前を変更してインポート
import { Ingredient } from '../types/Cosmetics';

export class Translator {
    private translator: OpenAITranslator;

    constructor() {
        this.translator = new OpenAITranslator();
    }

    async translate(ingredients: Ingredient[], productName: string) {
        return this.translator.translateIngredients(ingredients, productName);
    }
}
