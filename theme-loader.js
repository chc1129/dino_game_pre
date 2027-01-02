// ============================================================
// theme-loader.js
// テーマ（themes/〇〇/theme.js）の内容を、ゲームで使う形に整える
// ============================================================

// テーマのフォルダ。index.htmlで読み込んでいるtheme.jsの場所から決める
const THEME_DIR = document.querySelector('script[src$="/theme.js"]')
    .getAttribute("src").replace(/theme\.js$/, "");

// 敵スポーン確率テーブル。敵の名前をweightの数だけ並べ、ここから1つ選ぶ
const ENEMY_SPAWN_TABLE = Object.entries(Theme.enemies)
    .flatMap(([type, { weight }]) => Array(weight).fill(type));

// 一番幅の広い敵の、幅の半分。どの敵も画面の外で出入りさせるために使う
const ENEMY_HALF_WIDTH = Math.ceil(
    Math.max(...Object.values(Theme.enemies).map(({ size }) => size[0])) / 2
);

// ゲーム中に使う画像のファイル名の一覧
function getThemeImages() {
    const { player, enemies, ground, cloud } = Theme;
    return [
        ...player.run, player.jump, player.gameOver,
        ...Object.values(enemies).flatMap(({ images }) => images),
        ...ground.images,
        cloud.image,
    ];
}

// 画像の当たり判定を、描画と同じ「画像の中心」基準の四角形にして返す
// @param {string} file   - 画像のファイル名
// @param {number} width  - 表示する幅
// @param {number} height - 表示する高さ
function createHitBoxes(file, width, height) {
    const [left, top, right, bottom] = DEFAULT_HIT_BOX;
    const rects = Theme.hitBoxes?.[file] ??
        [[left * width, top * height, right * width, bottom * height]];

    return rects.map(([left, top, right, bottom]) => ({
        left:   left   - width  / 2,
        top:    top    - height / 2,
        right:  right  - width  / 2,
        bottom: bottom - height / 2,
    }));
}

// ページの名前・説明・アイコンをテーマに合わせる
function applyThemeToPage() {
    document.title = Theme.title;
    document.querySelector('meta[name="description"]').content = Theme.description;
    document.querySelectorAll('link[rel$="icon"]').forEach(link => {
        link.href = THEME_DIR + Theme.icon;
    });
}
