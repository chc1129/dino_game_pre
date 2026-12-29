// ゲームのスクリプトをブラウザなしで読み込むための補助
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname, "..");

// 毎回同じ結果になる乱数（mulberry32）
function seededRandom(seed) {
    return () => {
        seed = (seed + 0x6D2B79F5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// index.htmlに書かれた順にスクリプトを読み込み、ゲームを起動した状態で返す
// run("式") で、ゲーム内の変数や関数を使った式を評価できる
function loadGame(seed = 1) {
    const g = new Proxy({}, {
        get: (_, name) => name === "measureText" ? () => ({ width: 0 }) : () => {},
        set: () => true,
    });
    const sandbox = {
        window: {},
        document: { getElementById: () => ({ getContext: () => g }) },
        Image: class { complete = true; naturalWidth = 90; width = 90; height = 90; },
        Audio: class { play() { return Promise.resolve(); } },
        performance: { now: () => 0 },
        requestAnimationFrame: () => 1,
        cancelAnimationFrame: () => {},
        console,
    };
    const context = vm.createContext(sandbox);
    const run = code => vm.runInContext(code, context);
    sandbox.seededRandom = seededRandom(seed);
    run("Math.random = seededRandom");

    const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
    for (const [, src] of html.matchAll(/<script src="([^"]+)"/g)) {
        vm.runInContext(fs.readFileSync(path.join(ROOT, src), "utf8"), context, { filename: src });
    }
    sandbox.window.onload();

    const press = (key, repeat = false) =>
        sandbox.document.onkeydown({ key, repeat, preventDefault() {} });
    const release = key => sandbox.document.onkeyup({ key });
    return { run, press, release };
}

module.exports = { ROOT, loadGame };
