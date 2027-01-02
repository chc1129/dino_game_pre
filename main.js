// ============================================================
// main.js
// ゲームループ・初期化・入力処理・シーン管理
// ============================================================

let canvas, g;
let player;
let enemies = [];
let frameCnt, score;
let scene;
let jumpPressed = false;
let jumpBuffer = 0; // 先行入力の残りフレーム数（0なら入力なし）
let groundTiles = [];
let clouds = [];
let animationId = null;
let lastTime    = null; // 前回のloop()の時刻
let elapsed     = 0;    // まだ更新に使っていない経過時間(ms)

// ゲーム起動時の処理
window.onload = function () {
    applyThemeToPage(); // theme-loader.jsで定義

    canvas = document.getElementById("gamecanvas");
    g = canvas.getContext("2d");

    init();

    document.onkeydown = keydown;
    document.onkeyup   = keyup;

    loop();
};


// ゲームループ
// requestAnimationFrameの間隔は画面のリフレッシュレートで変わるため、
// 経過時間に応じた回数だけ更新し、どの画面でも毎秒60回の更新に揃える
function loop(now = performance.now()) {
    if (lastTime !== null) {
        elapsed += Math.min(Math.max(now - lastTime, 0), GameConfig.MAX_FRAME_DELTA);
    }
    lastTime = now;

    // 60Hz画面でのわずかな時刻のずれで更新が飛ばないよう、1msの余裕を持たせる
    while (elapsed >= GameConfig.FRAME_TIME - 1) {
        update();
        elapsed -= GameConfig.FRAME_TIME;
    }
    draw();

    // アニメーションIDを保持してキャンセルできるようにする
    animationId = requestAnimationFrame(loop);
}


// ゲーム全体の初期化
function init() {
    // リスタート時に既存のループをキャンセルしてから再開する
    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    lastTime = null;
    elapsed  = 0;

    preloadImages(); // sprite.jsで定義

    // 生成と初期化を createPlayer() に一本化
    player = createPlayer();

    // 敵を2体生成して配列に格納
    enemies = [];
    const startX = GameConfig.CANVAS_WIDTH + ENEMY_HALF_WIDTH; // 画面右端の外側
    [startX, startX + GameConfig.ENEMY_START_GAP].forEach(posx => {
        enemies.push(createEnemy(posx)); // enemy.jsで定義
    });

    initClouds();  // cloud.jsで定義
    initGround();  // ground.jsで定義

    scene       = Scenes.Title;
    score       = 0;
    frameCnt    = 0;
    jumpPressed = false;
    jumpBuffer  = 0;
}


// シーンごとの更新処理
function update() {
    if (scene === Scenes.GameMain) playGame();
    // Title・GameOverは更新処理なし
}

// シーンごとの描画処理
function draw() {
    if      (scene === Scenes.Title)    { drawTitle(g);                         }
    else if (scene === Scenes.GameMain) { drawGame(g, player, enemies, score);  }
    else if (scene === Scenes.GameOver) {
        // プレイヤーを一番手前に出すため、drawGame()ではなくdrawGameOver()で描画する
        drawGame(g, null, enemies, score);
        drawGameOver(g, player);
    }
    // GameOverはdrawGame()の上にdrawGameOver()をオーバーレイ
}


// キー押下処理
function keydown(e) {
    // スペースや矢印キーでページがスクロールするのを防ぐ
    if (JUMP_KEYS.includes(e.key)) e.preventDefault();

    // キー押しっぱなしの自動リピートでは画面を切り替えない
    // （ジャンプ中に衝突すると、ゲームオーバー画面が見えないまま再スタートするため）
    if (e.repeat && scene !== Scenes.GameMain) return;

    if (scene === Scenes.Title) {
        if (e.key === " " || e.key === "Enter") {
            scene = Scenes.GameMain;
        }
    } else if (scene === Scenes.GameMain) {
        if (!JUMP_KEYS.includes(e.key)) return;

        if (isInAir(player)) {
            // 空中では跳ばず、着地の直前なら着地と同時に跳べるよう覚えておく
            // （押しっぱなしの自動リピートは、新しい入力として扱わない）
            if (!e.repeat) jumpBuffer = GameConfig.JUMP_BUFFER_FRAMES;
        } else if (!jumpPressed) {
            startJump();
        }
    } else if (scene === Scenes.GameOver) {
        // GameOver時にスペース・エンターでリスタート
        if (e.key === " " || e.key === "Enter") {
            restart();
            return;
        }
    }
}


// ジャンプ開始
function startJump() {
    jumpPressed         = true;
    jumpBuffer          = 0;
    player.speed        = GameConfig.PLAYER_JUMP_SPEED;
    player.acceleration = GameConfig.PLAYER_JUMP_ACCEL;
}


// キー離上処理
function keyup(e) {
    if (JUMP_KEYS.includes(e.key)) {
        jumpPressed = false;
    }
}


// ゲームメインループ処理
function playGame() {
    // プレイヤー移動・着地判定
    const isLanded = updatePlayer(player); // player.jsで定義
    if (isLanded) {
        jumpPressed = false;
        if (jumpBuffer > 0) startJump(); // 先行入力があれば、着地と同時に跳ぶ
    }
    if (jumpBuffer > 0) jumpBuffer--;

    // 敵の移動・再配置・当たり判定
    const isHit = updateEnemies(enemies, player); // enemy.jsで定義
    if (isHit) {
        // ゲームオーバー処理
        scene = Scenes.GameOver;
        enemies.forEach(e => { e.speed = 0; e.acceleration = 0; });
        player.setImage(Theme.player.gameOver, Theme.player.size);
        player.speed        = 0;
        player.acceleration = 0;
        jumpPressed         = false;
        // ゲームオーバー確定後は以降の処理をスキップ
        return;
    }

    // playerのアニメーション処理をコール
    updatePlayerAnimation(player, frameCnt); // player.jsで定義
    // enemyのアニメーション処理をコール
    updateEnemyAnimation(enemies, frameCnt); // enemy.jsで定義
    // 雲のスクロール処理をコール
    updateClouds();                          // cloud.jsで定義
    // 地面のスクロール処理をコール
    const scrollSpeed = enemies[0].speed + enemies[0].acceleration;
    updateGround(scrollSpeed);               // ground.jsで定義

    // スコアカウンタ処理をコール
    scoreCount();
    // フレームカウンタ処理をコール
    frameCounter();
}


// ゲームリスタート処理
// GameOver時のキー入力から呼び出される
function restart() {
    // 既存のinit()を利用してゲーム状態を初期化
    // 動いているループのキャンセルもinit()の中で行われる
    // player・enemy・cloud・groundの初期化も内部で実施される
    init();

    // 既存のloop()を利用してゲームループを再起動
    loop();
}



// スコアカウント・敵速度更新
function scoreCount() {
    score++;
    // SCORE_UP_INTERVALの倍数スコアでサウンド再生
    if (score % SoundConfig.SCORE_UP_INTERVAL === 0) {
        playScoreUp(); // sound.jsで定義
    }
    updateEnemySpeed(enemies, score); // enemy.jsで定義
}

// フレームカウンタ（0〜FRAME_COUNTER_RESETでループ）
function frameCounter() {
    frameCnt++;
    if (frameCnt > GameConfig.FRAME_COUNTER_RESET) {
        frameCnt = 0;
    }
}


