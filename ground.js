// ============================================================
// ground.js
// 地面タイルの初期化・更新・描画処理
// ============================================================

// 地面の画像をテーマからランダムに1枚選ぶ
function randomGroundImage() {
    const { images } = Theme.ground;
    return getImage(images[Math.floor(Math.random() * images.length)]);
}


// 地面タイルの初期化
// CANVAS_WIDTHを埋めるタイル数を計算し、ランダムな地面画像を配置する
function initGround() {
    const { step, surface } = Theme.ground;

    // 1画面分(CANVAS_WIDTH)を埋めるタイル数を計算
    // 画面幅をタイルの間隔で割って切り上げ、画面外に出る分として1枚足す
    const tileCount = Math.ceil(GameConfig.CANVAS_WIDTH / step) + 1;

    groundTiles = [];
    for (let i = 0; i < tileCount; i++) {
        groundTiles.push({
            image: randomGroundImage(),
            posx: i * step,                            // タイルを横に並べる
            posy: GameConfig.GROUND_LEVEL - surface,   // キャラクターの足元に合わせる
        });
    }
}


// 地面タイルのスクロール更新
// 敵と同じ速度でスクロールし、画面外に出たタイルを右端に再配置する
// @param {number} scrollSpeed - 地面のスクロール速度（呼び出し元から渡す）
function updateGround(scrollSpeed) {
    const { step } = Theme.ground;

    // 先に全タイルを動かす（移動と再配置を同時に行うと、
    // 移動前のタイルを基準に再配置してしまい地面に隙間ができる）
    groundTiles.forEach(tile => {
        tile.posx -= scrollSpeed;
    });

    groundTiles.forEach(tile => {
        // タイルが画面左端から完全に出たら、右端に新しいタイルを追加
        if (tile.posx + step < 0) {
        // 現在のタイルの中で最も右にあるタイルを見つける
        const maxPosX = Math.max(...groundTiles.map(t => t.posx));

        // 最右端のタイルの右隣りに新しいタイルを配置
        tile.posx = maxPosX + step;

        // 新しいタイルをランダムで選択
        tile.image = randomGroundImage();
        }
    });
}



function drawGround(g) {
    groundTiles.forEach(tile => {
        drawImageInBox(g, tile.image, tile.posx, tile.posy, Theme.ground.size);
    });
}
