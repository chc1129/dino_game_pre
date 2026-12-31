// ============================================================
// enemy.js
// 敵の初期化・更新・当たり判定処理
// ============================================================

// 敵の初期化
// @param {number} startX - 敵の初期X座標
// @returns {Sprite} 初期化済みの敵Spriteオブジェクト
function createEnemy(startX) {
    const enemy = new Sprite();

    enemy.setImage(EnemyImages.enemy01);
    enemy.posx         = startX;
    enemy.posy         = GameConfig.GROUND_LEVEL;
    enemy.speed        = GameConfig.ENEMY_INITIAL_SPEED;
    enemy.acceleration = GameConfig.ENEMY_ACCELERATION;
    enemy.type         = 'cactus1';
    enemy.speedRate    = EnemyTypes.cactus1.speedRate;

    return enemy;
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
    const enemyTypeKey = ENEMY_SPAWN_TABLE[Math.floor(Math.random() * ENEMY_SPAWN_TABLE.length)];
    const enemyType = EnemyTypes[enemyTypeKey];

    enemy.type = enemyTypeKey;
    enemy.setImage(EnemyImages[enemyType.imageKey]);
    enemy.posy = enemyType.posY;
    enemy.speedRate = enemyType.speedRate;

    // アニメーションありの敵(プテラ)はposYリストからランダムに高さを選択
    if (enemyType.isAnimated) {
        enemy.posy = enemyType.posYList[Math.floor(Math.random() * enemyType.posYList.length)];
    }
    
    // 画面右端の外側から出現し、他の敵とは最低でもinterval分の間隔をあける
    // 速さの違う敵は途中で間隔が変わるため、位置ではなく、恐竜に届くまでに
    // 地面が進む距離で比べる（速い敵ほど遠くから出し、追いついても間隔を保つ）
    const otherEnemy = enemies.find(e => e !== enemy);
    enemy.posx = GameConfig.CANVAS_WIDTH + GameConfig.ENEMY_HALF_WIDTH;
    if (otherEnemy) {
        const otherDistance = (otherEnemy.posx - GameConfig.PLAYER_START_X) / otherEnemy.speedRate;
        enemy.posx = Math.max(
            enemy.posx,
            GameConfig.PLAYER_START_X + (otherDistance + interval) * enemy.speedRate
        );
    }
}


// 敵のアニメーション更新（プテラのパタパタ）
// @param {Sprite[]} enemies - 全敵の配列
// @param {number} frameCnt  - フレームカウンタ
function updateEnemyAnimation(enemies, frameCnt) {
    enemies.forEach(enemy => {
        const enemyType = EnemyTypes[enemy.type];
        if (!enemyType.isAnimated) return;

        // フレームカウンタで画像を交互に切り替え
        const imageKey = frameCnt <= GameConfig.FRAME_ANIMATION_THRESHOLD
            ? enemyType.imageKey
            : enemyType.animImageKey;
        enemy.setImage(EnemyImages[imageKey]);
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
        if (enemy.posx + GameConfig.ENEMY_HALF_WIDTH < 0) {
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


