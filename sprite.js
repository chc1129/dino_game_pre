// ============================================================
// sprite.js
// 画像の読み込みと、ゲームオブジェクトの基底クラス
// プレイヤー・敵など全キャラクターの共通プロパティと描画処理を定義
// ============================================================

// 読み込んだ画像を保持し、同じ画像を使い回す
// 毎フレーム読み込み直すと、ロード中のフレームで描画されずちらつくため
const imageCache = new Map();

// @param {string} file - テーマのフォルダにある画像のファイル名
// @returns {HTMLImageElement} 共有の画像オブジェクト（srcは書き換えないこと）
function getImage(file) {
    if (!imageCache.has(file)) {
        const image = new Image();
        image.onerror = () => console.error(`画像を読み込めません: ${THEME_DIR}${file}`);
        image.src = THEME_DIR + file;
        imageCache.set(file, image);
    }
    return imageCache.get(file);
}

// 全画像の事前ロード
function preloadImages() {
    getThemeImages().forEach(getImage); // theme-loader.jsで定義
}

// 描画できる状態か（読み込みに失敗した画像はcompleteでも描画できない）
function isImageReady(image) {
    return Boolean(image) && image.complete && image.naturalWidth > 0;
}

// 画像を、縦横比を保ったまま枠に収まる大きさで描画する
// 枠より小さくなる場合は、左右は中央、上下は下端（足元）に合わせる
// @param {CanvasRenderingContext2D} g - 描画コンテキスト
// @param {HTMLImageElement} image
// @param {number} left - 枠の左端
// @param {number} top  - 枠の上端
// @param {number[]} size - 枠の [幅, 高さ]
function drawImageInBox(g, image, left, top, [boxWidth, boxHeight]) {
    // 画像ロード未完了の場合は描画をスキップしてエラーを防ぐ
    if (!isImageReady(image)) return;

    const scale  = Math.min(boxWidth / image.naturalWidth, boxHeight / image.naturalHeight);
    const width  = image.naturalWidth  * scale;
    const height = image.naturalHeight * scale;
    g.drawImage(image, left + (boxWidth - width) / 2, top + boxHeight - height, width, height);
}


class Sprite {
    image        = null;  // 表示画像
    width        = 0;     // 表示する幅
    height       = 0;     // 表示する高さ
    posx         = 0;     // X座標（画像の中心）
    posy         = 0;     // Y座標（画像の中心）
    hitBoxes     = [];    // 当たり判定の四角形（画像の中心が基準）
    speed        = 0;     // 速度
    acceleration = 0;     // 加速度
    speedRate    = 1;     // 移動速度の倍率（敵の種類ごとに変える）

    // 表示画像と、その画像に合った当たり判定をまとめて切り替える
    // @param {string} file   - 画像のファイル名
    // @param {number[]} size - 表示する [幅, 高さ]
    setImage(file, [width, height]) {
        this.image    = getImage(file);
        this.width    = width;
        this.height   = height;
        this.hitBoxes = createHitBoxes(file, width, height); // theme-loader.jsで定義
    }

    // 画像の下端が、地面からaltitudeの高さになるY座標
    groundPosY(altitude = 0) {
        return GameConfig.GROUND_LEVEL - altitude - this.height / 2;
    }

    // キャラクターの描画処理
    // 画像の中心座標が posx, posy になるように描画する
    // @param {CanvasRenderingContext2D} g - 描画コンテキスト
    draw(g) {
        drawImageInBox(g, this.image,
            this.posx - this.width / 2, this.posy - this.height / 2, [this.width, this.height]);
    }

    // 当たり判定を赤い枠で描画する（index.html?hitbox で開いたときの確認用）
    drawHitBoxes(g) {
        g.strokeStyle = "red";
        this.hitBoxes.forEach(({ left, top, right, bottom }) => {
            g.strokeRect(this.posx + left, this.posy + top, right - left, bottom - top);
        });
    }
}

// 交互に表示する画像から、今のフレームのものを選ぶ（1枚だけなら常に同じ画像）
// @param {string[]} files  - 画像のファイル名（1枚か2枚）
// @param {number} frameCnt - フレームカウンタ
function pickAnimationImage(files, frameCnt) {
    const index = frameCnt <= GameConfig.FRAME_ANIMATION_THRESHOLD ? 0 : 1;
    return files[index % files.length];
}
