// ============================================================
// player.js
// プレイヤーの初期化・更新・アニメーション処理
// ============================================================

// プレイヤーが空中にいるか
function isInAir(player) {
    return player.posy < player.groundPosY();
}

// プレイヤーの移動・着地処理
// @param {Sprite} player - プレイヤーのSpriteオブジェクト
// @returns {boolean} 着地したかどうか
function updatePlayer(player) {
    // 速度に加速度を加算（重力による落下）
    player.speed += player.acceleration;
    player.posy  += player.speed;

    // 地面より下がったら着地処理
    if (player.posy > player.groundPosY()) {
        player.posy = player.groundPosY();
        player.speed = 0;
        player.acceleration = 0;
        return true; // 着地した
    }
    return false; // 空中にいる
}

// プレイヤーのアニメーション更新(トコトコ)
// ジャンプ中・走り中でそれぞれ画像を切り替える
// @param {Sprite} player  - プレイヤーのSpriteオブジェクト
// @param {number} frameCnt - フレームカウンタ
function updatePlayerAnimation(player, frameCnt) {
    const { run, jump, size } = Theme.player;
    player.setImage(isInAir(player) ? jump : pickAnimationImage(run, frameCnt), size);
}


// プレイヤーのSpriteインスタンス生成と初期化を一本化
// @returns {Sprite} 初期化済みのプレイヤーSpriteオブジェクト
function createPlayer() {
    // Spriteインスタンスの生成もplayer.js内で完結させる
    const player = new Sprite();

    player.setImage(Theme.player.run[0], Theme.player.size);
    player.posx = GameConfig.PLAYER_START_X;
    player.posy = player.groundPosY();

    return player; // 生成したインスタンスを返す
}
