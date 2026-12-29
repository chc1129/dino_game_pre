const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { ROOT, loadGame } = require("./helper.js");

// 恐竜と敵を指定の位置に置いて、当たるかを返す
function hits(run, imageKey, { dx = 0, playerY = 400, enemyY = 400 }) {
    return run(`(() => {
        const p = createPlayer();
        const e = createEnemy(p.posx + ${dx});
        e.setImage(EnemyImages.${imageKey});
        p.posy = ${playerY};
        e.posy = ${enemyY};
        return isColliding(p, e);
    })()`);
}

test("すべてのキャラクター画像に、画像からはみ出さない当たり判定がある", () => {
    const { run } = loadGame();
    const images = run("Object.values({ ...CharacterImages, ...EnemyImages })")
        .filter(src => !src.includes("gameover")); // ゲームオーバー画像は表示専用
    for (const src of images) {
        const png = fs.readFileSync(path.join(ROOT, src));
        const halfW = png.readUInt32BE(16) / 2;
        const halfH = png.readUInt32BE(20) / 2;
        const boxes = run(`HitBoxes[${JSON.stringify(src)}]`);
        assert.ok(boxes?.length > 0, src);
        for (const b of boxes) {
            assert.ok(b.left < b.right && b.top < b.bottom, src);
            assert.ok(b.left >= -halfW && b.right <= halfW, src);
            assert.ok(b.top >= -halfH && b.bottom <= halfH, src);
        }
    }
});

test("地上で重なった敵には当たる", () => {
    const { run } = loadGame();
    assert.equal(hits(run, "enemy01", {}), true);
    assert.equal(hits(run, "enemy02", {}), true);
    assert.equal(hits(run, "enemy03", { enemyY: 410 }), true);
    assert.equal(hits(run, "enemy04", {}), true);
    assert.equal(hits(run, "enemy05", {}), true);
});

test("離れた敵や、跳び越えた敵には当たらない", () => {
    const { run } = loadGame();
    for (const key of ["enemy01", "enemy02", "enemy03", "enemy04", "enemy05"]) {
        assert.equal(hits(run, key, { dx: 90 }), false, key);
        assert.equal(hits(run, key, { playerY: 235 }), false, key);
    }
});

test("横長のサボテン3は、端の幹でも当たる", () => {
    const { run } = loadGame();
    // 以前の円の判定（距離41px未満）では素通りしていた位置
    assert.equal(hits(run, "enemy03", { dx: 45, enemyY: 410 }), true);
    assert.equal(hits(run, "enemy03", { dx: -45, enemyY: 410 }), true);
});

test("高く飛ぶプテラは、走っていれば当たらず、跳ぶと当たる", () => {
    const { run } = loadGame();
    for (const key of ["enemy04", "enemy05"]) {
        assert.equal(hits(run, key, { enemyY: 300 }), false, key);
        assert.equal(hits(run, key, { enemyY: 300, playerY: 300 }), true, key);
    }
});
