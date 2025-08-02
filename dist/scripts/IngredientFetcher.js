"use strict";
// このファイルはバッチ処理スクリプトからのみ利用されるため、
// servicesディレクトリの外に配置します。
Object.defineProperty(exports, "__esModule", { value: true });
exports.IngredientFetcher = void 0;
class IngredientFetcher {
    async fetchIngredients(productName, brand) {
        // 実際のDB連携はここに実装
        // 今回はモックデータを返します
        return this.getMockIngredients(productName);
    }
    getMockIngredients(productName) {
        if (productName.toLowerCase().includes('sk-ii')) {
            return [
                { name: 'ピテラ™', inci: 'Galactomyces Ferment Filtrate', function: '整肌保湿成分' },
                { name: 'ナイアシンアミド', inci: 'Niacinamide', function: '美白有効成分' },
            ];
        }
        return [
            { name: '水', inci: 'Aqua', function: '基剤' },
            { name: 'グリセリン', inci: 'Glycerin', function: '保湿剤' },
            { name: 'ヒアルロン酸Na', inci: 'Sodium Hyaluronate', function: '保湿剤' },
        ];
    }
}
exports.IngredientFetcher = IngredientFetcher;
//# sourceMappingURL=IngredientFetcher.js.map