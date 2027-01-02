// ============================================================
// draw.js
// 各シーンの描画処理
// ============================================================

// index.html?hitbox で開くと、当たり判定を赤い枠で表示する（画像を差し替えたときの確認用）
const SHOW_HIT_BOXES = new URLSearchParams(location.search).has("hitbox");

// 背景を塗りつぶす
function drawBackground(g) {
    g.fillStyle = Theme.colors.background;
    g.fillRect(0, 0, GameConfig.CANVAS_WIDTH, GameConfig.CANVAS_HEIGHT);
}

// 文字を左右中央に描画する
// @param {string} label - 表示する文字
// @param {number} size  - 文字の大きさ(pt)
// @param {number} y     - 文字の下端のy座標
function drawCenteredText(g, label, size, y) {
    g.fillStyle = Theme.colors.text;
    g.font = `${size}pt Arial Black`;
    g.fillText(label, (GameConfig.CANVAS_WIDTH - g.measureText(label).width) / 2, y);
}


// タイトル画面の描画
function drawTitle(g) {
    drawBackground(g);
    drawCenteredText(g, Theme.title, 24, GameConfig.CANVAS_HEIGHT / 2 - 20);
    drawCenteredText(g, Theme.text.start, 16, GameConfig.CANVAS_HEIGHT / 2 + 20);
}


// ゲームプレイ中の描画
// 背景→雲→地面→キャラ・敵→スコアの順に描画する（手前のものを後に描く）
// playerがnullの場合はプレイヤーを描画しない（ゲームオーバー時）
function drawGame(g, player, enemies, score) {
    drawBackground(g);

    // 雲（最背面）
    drawClouds(g);
    // 地面
    drawGround(g);

    // キャラクタ・敵描画
    const sprites = player ? [player, ...enemies] : enemies;
    sprites.forEach(sprite => sprite.draw(g));
    if (SHOW_HIT_BOXES) sprites.forEach(sprite => sprite.drawHitBoxes(g));

    // スコア（最前面）
    g.fillStyle = Theme.colors.text;
    g.font = "16pt Arial Black";
    const scoreLabel = Theme.text.score + score;
    g.fillText(scoreLabel, GameConfig.CANVAS_WIDTH - g.measureText(scoreLabel).width - 20, 40);
}


// ゲームオーバー画面の描画（ゲーム画面の上に重ねる）
function drawGameOver(g, player) {
    drawCenteredText(g, Theme.text.gameOver, 24, GameConfig.CANVAS_HEIGHT / 2);
    player.draw(g); // 画像はゲームオーバーになったときに切り替え済み
}
