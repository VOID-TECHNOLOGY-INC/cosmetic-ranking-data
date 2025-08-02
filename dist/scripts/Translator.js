"use strict";
// このファイルはバッチ処理スクリプトからのみ利用されるため、
// servicesディレクトリの外に配置します。
Object.defineProperty(exports, "__esModule", { value: true });
exports.Translator = void 0;
const TranslationService_1 = require("./TranslationService"); // 名前を変更してインポート
class Translator {
    constructor() {
        this.translator = new TranslationService_1.TranslationService();
    }
    async translate(ingredients, productName) {
        return this.translator.translateIngredients(ingredients, productName);
    }
}
exports.Translator = Translator;
//# sourceMappingURL=Translator.js.map