// ============================================================
// sprite.js
// ゲームオブジェクトの基底クラス
// プレイヤー・敵など全キャラクターの共通プロパティと描画処理を定義
// ============================================================

// 読み込んだ画像を保持し、同じ画像を使い回す
// 毎フレーム読み込み直すと、ロード中のフレームで描画されずちらつくため
const imageCache = new Map();

// @param {string} src - 画像ファイルのパス
// @returns {HTMLImageElement} 共有の画像オブジェクト（srcは書き換えないこと）
function getImage(src) {
    if (!imageCache.has(src)) {
        const image = new Image();
        image.src = src;
        imageCache.set(src, image);
    }
    return imageCache.get(src);
}

// 全画像の事前ロード
function preloadImages() {
    [CharacterImages, EnemyImages, GroundImages, CloudImages].forEach(images => {
        Object.values(images).forEach(getImage);
    });
}

// 描画できる状態か（読み込みに失敗した画像はcompleteでも描画できない）
function isImageReady(image) {
    return Boolean(image) && image.complete && image.naturalWidth > 0;
}


class Sprite {
    image        = null;  // 表示画像
    posx         = 0;     // X座標
    posy         = 0;     // Y座標
    hitBoxes     = [];    // 当たり判定の四角形（画像の中心が基準）
    speed        = 0;     // 速度
    acceleration = 0;     // 加速度
    speedRate    = 1;     // 移動速度の倍率（敵の種類ごとに変える）

    // 表示画像と、その画像に合った当たり判定をまとめて切り替える
    // @param {string} src - 画像ファイルのパス
    setImage(src) {
        this.image    = getImage(src);
        this.hitBoxes = HitBoxes[src]; // config.jsで定義
    }

    // キャラクターの描画処理
    // 画像の中心座標が posx, posy になるように描画する
    // @param {CanvasRenderingContext2D} g - 描画コンテキスト
    draw(g) {
        // 画像ロード未完了の場合は描画をスキップしてエラーを防ぐ
        if (!isImageReady(this.image)) return;

        g.drawImage(
        this.image,
        this.posx - this.image.width  / 2, // 中心X座標に補正
        this.posy - this.image.height / 2  // 中心Y座標に補正
        );
    }
}