// ============================================================
// collision.js
// 当たり判定処理
// 絵の形に合わせた複数の四角形（config.jsのHitBoxes）同士の重なりで判定する
// ============================================================

// 2つのスプライトが衝突しているか
// @param {Sprite} a
// @param {Sprite} b
// @returns {boolean} どれか1組でも四角形が重なっていればtrue
function isColliding(a, b) {
    return a.hitBoxes.some(boxA => b.hitBoxes.some(boxB =>
        a.posx + boxA.left < b.posx + boxB.right  &&
        b.posx + boxB.left < a.posx + boxA.right  &&
        a.posy + boxA.top  < b.posy + boxB.bottom &&
        b.posy + boxB.top  < a.posy + boxA.bottom
    ));
}
