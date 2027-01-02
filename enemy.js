// ============================================================
// enemy.js
// 敵の初期化・更新・当たり判定処理
// ============================================================

// 敵の初期化
// @param {number} startX - 敵の初期X座標
// @returns {Sprite} 初期化済みの敵Spriteオブジェクト
function createEnemy(startX) {
    const enemy = new Sprite();

    setEnemyType(enemy, Object.keys(Theme.enemies)[0]); // 最初はテーマの一番上の敵
    enemy.posx  = startX;
    enemy.speed = GameConfig.ENEMY_INITIAL_SPEED;

    return enemy;
}


// 敵の種類を切り替える（画像・高さ・速さの倍率をまとめて変える）
// @param {Sprite} enemy
// @param {string} type - テーマのenemiesに書いた敵の名前
function setEnemyType(enemy, type) {
    const { images, size, altitudes, speedRate } = Theme.enemies[type];

    enemy.type      = type;
    enemy.speedRate = speedRate;
    enemy.setImage(images[0], size);
    enemy.posy      = enemy.groundPosY(altitudes[Math.floor(Math.random() * altitudes.length)]);
}


// 画面外に出た敵を再配置する
// 敵種類・出現位置をランダムに再設定する
// @param {Sprite} enemy    - 再配置する敵
// @param {Sprite[]} enemies - 全敵の配列（最右端座標の取得に使用）
function respawnEnemy(enemy, enemies) {
    // 速いほど1回のジャンプで進む距離が伸びるため、間隔も速さに応じて広げる
    // （距離が固定だと、速くなったときに着地も跳び越しもできない配置ができる）
    const extraGaps = GameConfig.ENEMY_EXTRA_GAPS;
    const interval = enemy.speed * GameConfig.ENEMY_MIN_GAP_FRAMES +
        extraGaps[Math.floor(Math.random() * extraGaps.length)];

    // 敵スポーン確率テーブルからランダムに敵種類を選択
    setEnemyType(enemy, ENEMY_SPAWN_TABLE[Math.floor(Math.random() * ENEMY_SPAWN_TABLE.length)]);

    // 画面右端の外側から出現し、他の敵とは最低でもinterval分の間隔をあける
    // 速さの違う敵は途中で間隔が変わるため、位置ではなく、プレイヤーに届くまでに
    // 地面が進む距離で比べる（速い敵ほど遠くから出し、追いついても間隔を保つ）
    const otherEnemy = enemies.find(e => e !== enemy);
    enemy.posx = GameConfig.CANVAS_WIDTH + ENEMY_HALF_WIDTH;
    if (otherEnemy) {
        const otherDistance = (otherEnemy.posx - GameConfig.PLAYER_START_X) / otherEnemy.speedRate;
        enemy.posx = Math.max(
            enemy.posx,
            GameConfig.PLAYER_START_X + (otherDistance + interval) * enemy.speedRate
        );
    }
}


// 敵のアニメーション更新（2枚の画像を交互に表示）
// @param {Sprite[]} enemies - 全敵の配列
// @param {number} frameCnt  - フレームカウンタ
function updateEnemyAnimation(enemies, frameCnt) {
    enemies.forEach(enemy => {
        const { images, size } = Theme.enemies[enemy.type];
        enemy.setImage(pickAnimationImage(images, frameCnt), size);
    });
}


// 敵の移動・再配置・当たり判定をまとめて更新
// @param {Sprite[]} enemies - 全敵の配列
// @param {Sprite}   player  - プレイヤーのSpriteオブジェクト
// @returns {boolean} プレイヤーと敵が衝突したかどうか
function updateEnemies(enemies, player) {
    let isHit = false;

    enemies.forEach((enemy) => {
        // 敵の位置更新
        enemy.posx = enemy.posx - (enemy.speed + enemy.acceleration) * enemy.speedRate;

        // 画面左端から完全に出たら再配置（posxは画像の中心座標）
        if (enemy.posx + ENEMY_HALF_WIDTH < 0) {
            respawnEnemy(enemy, enemies);
            return;
        }

        // 当たり判定処理
        if (isColliding(player, enemy)) { // collision.jsで定義
            isHit = true;
        }
    });

    return isHit;
}


// スコアに応じて敵の速度を更新する
// @param {Sprite[]} enemies - 全敵の配列
// @param {number}   score   - 現在のスコア
function updateEnemySpeed(enemies, score) {
    enemies.forEach(enemy => {
        // スコアに比例して加速度を増加
        enemy.acceleration = score / GameConfig.ENEMY_ACCEL_FACTOR;
        // accelerationをspeedに加算して実際の速度を更新
        enemy.speed += enemy.acceleration;

        // 最大速度を超えないように制限
        if (enemy.speed > GameConfig.ENEMY_MAX_SPEED) {
            enemy.speed = GameConfig.ENEMY_MAX_SPEED;
            enemy.acceleration = 0; // 最大速度到達時はaccelも0にリセット
        }
    });
}


