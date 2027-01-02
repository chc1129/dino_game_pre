const test = require("node:test");
const assert = require("node:assert/strict");
const { loadGame } = require("./helper.js");

// 恐竜ゲーム(themes/dino)の当たり判定のテスト

// 恐竜と敵を指定の位置に置いて、当たるかを返す
// @param {string} image - 敵の画像のファイル名（拡張子なし）
function hits(run, image, { dx = 0, playerY = 400, enemyY = 400 }) {
    return run(`(() => {
        const p = createPlayer();
        const e = createEnemy(p.posx + ${dx});
        const { size } = Object.values(Theme.enemies).find(t => t.images.includes("${image}.png"));
        e.setImage("${image}.png", size);
        p.posy = ${playerY};
        e.posy = ${enemyY};
        return isColliding(p, e);
    })()`);
}

test("地上で重なった敵には当たる", () => {
    const { run } = loadGame();
    assert.equal(hits(run, "enemy1", {}), true);
    assert.equal(hits(run, "enemy2", {}), true);
    assert.equal(hits(run, "enemy3", { enemyY: 410 }), true);
    assert.equal(hits(run, "enemy4_a", {}), true);
    assert.equal(hits(run, "enemy4_b", {}), true);
});

test("離れた敵や、跳び越えた敵には当たらない", () => {
    const { run } = loadGame();
    for (const key of ["enemy1", "enemy2", "enemy3", "enemy4_a", "enemy4_b"]) {
        assert.equal(hits(run, key, { dx: 90 }), false, key);
        assert.equal(hits(run, key, { playerY: 235 }), false, key);
    }
});

test("横長のサボテン3は、端の幹でも当たる", () => {
    const { run } = loadGame();
    // 以前の円の判定（距離41px未満）では素通りしていた位置
    assert.equal(hits(run, "enemy3", { dx: 45, enemyY: 410 }), true);
    assert.equal(hits(run, "enemy3", { dx: -45, enemyY: 410 }), true);
});

test("高く飛ぶプテラは、走っていれば当たらず、跳ぶと当たる", () => {
    const { run } = loadGame();
    for (const key of ["enemy4_a", "enemy4_b"]) {
        assert.equal(hits(run, key, { enemyY: 300 }), false, key);
        assert.equal(hits(run, key, { enemyY: 300, playerY: 300 }), true, key);
    }
});
