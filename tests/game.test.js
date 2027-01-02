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

// 1回目のジャンプの着地よりframes前にもう一度押し、着地の次のフレームで跳んでいるかを返す
function jumpsAgain(frames, repeat = false) {
    const { run, press, release } = loadGame();
    press(" ");
    run("enemies.forEach(e => { e.posx = 5000; })");
    press(" ");
    if (!repeat) release(" ");
    for (let i = 0; i < 30 - frames; i++) run("update()"); // ジャンプは30フレームで着地する
    press(" ", repeat);
    if (!repeat) release(" ");
    for (let i = 0; i < frames; i++) run("update()");
    assert.equal(run("player.posy"), 400);
    run("update()");
    return run("player.posy") < 400;
}

test("着地の直前に押したジャンプは、着地と同時に跳ぶ", () => {
    for (let frames = 1; frames <= 6; frames++) {
        assert.equal(jumpsAgain(frames), true, `${frames}フレーム前`);
    }
});

test("早すぎるジャンプ入力や、押しっぱなしの自動リピートは先行入力にしない", () => {
    assert.equal(jumpsAgain(7), false);
    assert.equal(jumpsAgain(15), false);
    assert.equal(jumpsAgain(3, true), false);
});

test("先行入力は、ゲームオーバー後の次のゲームに残らない", () => {
    const { run, press } = loadGame();
    press(" ");
    press(" ");
    run("update()");
    press(" ");
    run("enemies[0].posx = player.posx; enemies[0].posy = player.posy; update()");
    assert.equal(run("scene"), "GameOver");
    press(" ");
    press(" ");
    run("update()");
    assert.equal(run("player.posy"), 400);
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

test("敵は画面の外に、速さに応じた間隔以上あけて再配置される", () => {
    const { run } = loadGame();
    for (const speed of [10, 20, 30]) {
        const minGap = speed * run("GameConfig.ENEMY_MIN_GAP_FRAMES");
        for (let i = 0; i < 200; i++) {
            run(`enemies[0].speed = ${speed}; enemies[0].posx = -51; enemies[1].posx = 900;
                 respawnEnemy(enemies[0], enemies)`);
            assert.ok(run("enemies[0].posx") >= run("GameConfig.ENEMY_START_X"));
            // 恐竜に届くまでに地面が進む距離で比べる（先の敵はサボテンで、900 - 100 = 800px）
            const distance = run("(enemies[0].posx - GameConfig.PLAYER_START_X) / enemies[0].speedRate");
            assert.ok(distance - 800 >= minGap - 0.001); // 小数の計算誤差を許す
            const type = run("enemies[0].type");
            const expected = run(`EnemyImages[EnemyTypes.${type}.imageKey]`);
            assert.ok(run("enemies[0].hitBoxes") === run(`HitBoxes[${JSON.stringify(expected)}]`));
        }
    }
});

test("プテラは地面の1.2倍、サボテンは地面と同じ速さで動く", () => {
    const { run } = loadGame();
    const moved = type => run(`(() => {
        const e = createEnemy(1000);
        e.type = "${type}";
        e.speedRate = EnemyTypes.${type}.speedRate;
        updateEnemies([e], player);
        return 1000 - e.posx;
    })()`);
    const ground = run("GameConfig.ENEMY_INITIAL_SPEED");
    assert.equal(moved("pteranodon"), ground * 1.2);
    for (const type of ["cactus1", "cactus2", "cactus3"]) assert.equal(moved(type), ground);
});

test("速いプテラが前の敵に追いついても、恐竜に届く間隔は保たれる", () => {
    const { run } = loadGame();
    // 敵が恐竜の位置に届いたフレームを記録し、間隔の最小値を調べる
    const minFrames = run(`(() => {
        const faraway = createPlayer();
        faraway.posx = -9999;
        let min = Infinity;
        for (let n = 0; n < 100; n++) {
            const foes = [0, 400].map(x => createEnemy(GameConfig.ENEMY_START_X + x));
            let last = -Infinity;
            for (let f = 0; f < 2600; f++) {
                const before = foes.map(e => e.posx);
                updateEnemies(foes, faraway);
                foes.forEach((e, i) => {
                    if (before[i] > GameConfig.PLAYER_START_X && e.posx <= GameConfig.PLAYER_START_X) {
                        min = Math.min(min, f - last);
                        last = f;
                    }
                });
                updateEnemySpeed(foes, f + 1);
            }
        }
        return min;
    })()`);
    assert.ok(minFrames > 30, `最小の間隔: ${minFrames}フレーム`); // ジャンプは30フレーム
});

// あらゆるタイミングのジャンプを試しても避けられない回がないことを確かめる。
// 操作が2フレーム早くても遅くても避けられることを条件にする。
// 当たり判定・速度・間隔を変えて、理不尽な配置ができたらここで気づける
test("避けられない配置が出ない", () => {
    const { run } = loadGame();
    const lost = run(`(() => {
        const GAMES = 300, FRAMES = 2600, MARGIN = 2; // 最高速に達するのは2000フレーム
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
                dino.posx = GameConfig.PLAYER_START_X;
                const near = foes.filter(e => Math.abs(e.posx - dino.posx) < 230);
                const safe = heights.map(y => {
                    dino.posy = y;
                    return !near.some(e => [-MARGIN, 0, MARGIN].some(shift => {
                        dino.posx = GameConfig.PLAYER_START_X + shift * e.speed * e.speedRate;
                        return isColliding(dino, e);
                    }));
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
        return lost;
    })()`);
    assert.equal(lost, 0, `300回中${lost}回で避けられない配置が出た`);
});
