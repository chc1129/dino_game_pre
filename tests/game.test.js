const test = require("node:test");
const assert = require("node:assert/strict");
const { loadGame } = require("./helper.js");

test("スペースで開始し、ジャンプして着地する", () => {
    const { run, press } = loadGame();
    assert.equal(run("scene"), "Title");
    press(" ");
    assert.equal(run("scene"), "GameMain");

    run("enemies.forEach(e => { e.posx = 5000; })");
    press(" ");
    let frames = 0;
    let top = 400;
    do {
        run("update()");
        top = Math.min(top, run("player.posy"));
        frames++;
    } while (run("player.posy") < 400 && frames < 100);
    assert.equal(frames, 30);
    assert.ok(top < 250);
});

test("空中ではもう一度ジャンプできない", () => {
    const { run, press, release } = loadGame();
    press(" ");
    press(" ");
    for (let i = 0; i < 5; i++) run("update()");
    release(" ");
    const speed = run("player.speed");
    press(" ");
    assert.equal(run("player.speed"), speed);
});

test("敵に当たるとゲームオーバーになり、押しっぱなしでは再開しない", () => {
    const { run, press } = loadGame();
    press(" ");
    run("enemies[0].posx = player.posx; update()");
    assert.equal(run("scene"), "GameOver");

    press(" ", true);
    assert.equal(run("scene"), "GameOver");
    press(" ");
    assert.equal(run("scene"), "Title");
    assert.equal(run("score"), 0);
});

test("敵の速度は最大値を超えない", () => {
    const { run } = loadGame();
    run("for (let s = 1; s <= 5000; s++) updateEnemySpeed(enemies, s)");
    assert.equal(run("enemies[0].speed"), run("GameConfig.ENEMY_MAX_SPEED"));
});

test("敵は画面の外に、決めた間隔以上あけて再配置される", () => {
    const { run } = loadGame();
    const minInterval = run("Math.min(...GameConfig.ENEMY_INTERVALS)");
    for (let i = 0; i < 500; i++) {
        run("enemies[0].posx = -51; enemies[1].posx = 900; respawnEnemy(enemies[0], enemies)");
        assert.ok(run("enemies[0].posx") >= run("GameConfig.ENEMY_START_X"));
        assert.ok(run("enemies[0].posx") - 900 >= minInterval);
        const type = run("enemies[0].type");
        const expected = run(`EnemyImages[EnemyTypes.${type}.imageKey]`);
        assert.equal(run("enemies[0].hitBoxes") === run(`HitBoxes[${JSON.stringify(expected)}]`), true);
    }
});

// 理想的な操作（あらゆるタイミングのジャンプを試す）でも避けられない回の割合を調べる。
// 当たり判定・速度・間隔を変えて、理不尽な配置が急に増えたらここで気づける
test("避けられない配置は1割以下におさまる", () => {
    const { run } = loadGame();
    const rate = run(`(() => {
        const GAMES = 300, FRAMES = 2600; // 最高速に達するのは2000フレーム
        // ジャンプ開始から着地までの高さの一覧
        const heights = [GameConfig.GROUND_LEVEL];
        const jumper = createPlayer();
        jumper.speed = GameConfig.PLAYER_JUMP_SPEED;
        jumper.acceleration = GameConfig.PLAYER_JUMP_ACCEL;
        while (!updatePlayer(jumper)) heights.push(jumper.posy);

        const faraway = createPlayer();
        faraway.posx = -9999;
        const dino = createPlayer();
        let lost = 0;
        for (let n = 0; n < GAMES; n++) {
            const foes = [0, 400].map(x => createEnemy(GameConfig.ENEMY_START_X + x));
            let alive = new Set([0]); // まだ当たっていないジャンプの段階（0は地上）
            for (let f = 0; f < FRAMES && alive.size > 0; f++) {
                updateEnemies(foes, faraway);
                const near = foes.filter(e => Math.abs(e.posx - dino.posx) < 130);
                const safe = heights.map(y => {
                    dino.posy = y;
                    return !near.some(e => isColliding(dino, e));
                });
                const next = new Set();
                for (const a of alive) {
                    for (const b of a === 0 ? [0, 1] : [(a + 1) % heights.length]) {
                        if (safe[b]) next.add(b);
                    }
                }
                alive = next;
                updateEnemyAnimation(foes, f % (GameConfig.FRAME_COUNTER_RESET + 1));
                updateEnemySpeed(foes, f + 1);
            }
            if (alive.size === 0) lost++;
        }
        return lost / GAMES;
    })()`);
    assert.ok(rate <= 0.1, `避けられない回の割合: ${(rate * 100).toFixed(1)}%`);
});
