const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { ROOT, THEMES, loadGame } = require("./helper.js");

// themesフォルダにあるすべてのテーマに共通のテスト。
// テーマを追加すると、自動でテストの対象になる

// あらゆるタイミングのジャンプを試しても避けられない回がないことを確かめる。
// 操作が2フレーム早くても遅くても避けられることを条件にする。
// 当たり判定・速度・間隔を変えて、理不尽な配置ができたらここで気づける
function countUnfairGames(options) {
    const { run } = loadGame(options);
    return run(`(() => {
        const GAMES = 300, FRAMES = 2600, MARGIN = 2; // 最高速に達するのは2000フレーム
        // ジャンプ開始から着地までの高さの一覧
        const heights = [createPlayer().posy];
        const jumper = createPlayer();
        jumper.speed = GameConfig.PLAYER_JUMP_SPEED;
        jumper.acceleration = GameConfig.PLAYER_JUMP_ACCEL;
        while (!updatePlayer(jumper)) heights.push(jumper.posy);

        const faraway = createPlayer();
        faraway.posx = -9999;
        const dino = createPlayer();
        let lost = 0;
        for (let n = 0; n < GAMES; n++) {
            const foes = [0, 400].map(x => createEnemy(GameConfig.CANVAS_WIDTH + ENEMY_HALF_WIDTH + x));
            let alive = new Set([0]); // まだ当たっていないジャンプの段階（0は地上）
            for (let f = 0; f < FRAMES && alive.size > 0; f++) {
                updateEnemies(foes, faraway);
                dino.posx = GameConfig.PLAYER_START_X;
                const near = foes.filter(e => Math.abs(e.posx - dino.posx) < 130 + e.width);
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
}

const isSize = size => size?.length === 2 && size.every(n => n > 0);

test("index.htmlは、themesフォルダにあるテーマを1つだけ読み込む", () => {
    const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
    const used = [...html.matchAll(/<script src="themes\/([^/"]+)\/theme\.js"/g)].map(m => m[1]);
    assert.equal(used.length, 1);
    assert.ok(THEMES.includes(used[0]), used[0]);
});

for (const theme of THEMES) {
    test(`${theme}: 設定に書かれた画像と音のファイルがある`, () => {
        const { run } = loadGame({ theme });
        const files = run("[...getThemeImages(), Theme.icon, ...Object.values(Theme.sounds ?? {})]");
        for (const file of files) {
            assert.ok(fs.existsSync(path.join(ROOT, "themes", theme, file)), `${file} がない`);
        }
    });

    test(`${theme}: 設定の値が正しい`, () => {
        const { run } = loadGame({ theme });
        const { player, enemies, ground, cloud } = run("Theme");
        for (const { size } of [player, ground, cloud]) assert.ok(isSize(size));
        assert.ok([1, 2].includes(player.run.length), "player.run は1枚か2枚");
        assert.ok(ground.step > 0, "ground.step は1以上");
        for (const [name, enemy] of Object.entries(enemies)) {
            assert.ok(isSize(enemy.size), `${name}: size は [幅, 高さ]`);
            assert.ok([1, 2].includes(enemy.images.length), `${name}: images は1枚か2枚`);
            assert.ok(enemy.altitudes.length > 0, `${name}: altitudes は1つ以上`);
            assert.ok(Number.isInteger(enemy.weight) && enemy.weight > 0, `${name}: weight は1以上の整数`);
            assert.ok(enemy.speedRate > 0, `${name}: speedRate は0より大きい数`);
        }
    });

    test(`${theme}: 当たり判定が、表示する大きさからはみ出さない`, () => {
        const { run } = loadGame({ theme });
        const { player, enemies, hitBoxes = {} } = run("Theme");
        const sizes = new Map([...player.run, player.jump].map(file => [file, player.size]));
        for (const { images, size } of Object.values(enemies)) {
            images.forEach(file => sizes.set(file, size));
        }
        for (const [file, rects] of Object.entries(hitBoxes)) {
            assert.ok(sizes.has(file), `${file} は主人公にも敵にも使われていない`);
            const [width, height] = sizes.get(file);
            assert.ok(rects.length > 0, file);
            for (const [left, top, right, bottom] of rects) {
                assert.ok(0 <= left && left < right && right <= width, file);
                assert.ok(0 <= top && top < bottom && bottom <= height, file);
            }
        }
    });

    test(`${theme}: 避けられない配置が出ない`, () => {
        const lost = countUnfairGames({ theme });
        assert.equal(lost, 0, `300回中${lost}回で避けられない配置が出た`);
    });
}

test("当たり判定を書かないテーマでも、避けられない配置が出ない", () => {
    assert.equal(countUnfairGames({ themeEdit: "delete Theme.hitBoxes" }), 0);
});

test("当たり判定を書かない画像は、表示する大きさに合わせた中央の四角形で判定する", () => {
    const { run } = loadGame({ themeEdit: "delete Theme.hitBoxes" });
    assert.deepEqual(
        { ...run('createHitBoxes("enemy1.png", 100, 200)[0]') },
        { left: -20, top: -50, right: 20, bottom: 50 },
    );
});

test("大きさの違うキャラクターも、足元が地面にそろう", () => {
    const { run } = loadGame({
        themeEdit: "Theme.player.size = [60, 120]; Theme.enemies.cactus1.size = [80, 40];",
    });
    const ground = run("GameConfig.GROUND_LEVEL");
    assert.equal(run("player.posy + player.height / 2"), ground);
    assert.equal(run("enemies[0].posy + enemies[0].height / 2"), ground);
});

test("画像は縦横比を保って枠に収まり、下端がそろう", () => {
    const { run } = loadGame();
    const args = run(`(() => {
        let args;
        const image = { complete: true, naturalWidth: 400, naturalHeight: 200 };
        drawImageInBox({ drawImage: (_, ...rest) => { args = rest; } }, image, 10, 20, [100, 100]);
        return args;
    })()`);
    assert.deepEqual([...args], [10, 70, 100, 50]);
});
