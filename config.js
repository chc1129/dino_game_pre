const GameConfig = {
  FRAME_TIME: 1000 / 60,    // 1回の更新にあたる時間(ms)。画面のリフレッシュレートに依存しない
  MAX_FRAME_DELTA: 100,     // タブ復帰時などに一気に進まないようにする上限(ms)
  CANVAS_WIDTH: 1024,
  CANVAS_HEIGHT: 480,
  GROUND_LEVEL: 400,
  PLAYER_START_X: 100,
  PLAYER_START_Y: 400,
  PLAYER_INITIAL_SPEED: 0,
  PLAYER_INITIAL_ACCEL: 0,
  PLAYER_JUMP_SPEED: -23,
  PLAYER_JUMP_ACCEL: 1.5,
  JUMP_BUFFER_FRAMES: 6,    // 着地の何フレーム前までのジャンプ入力を受け付けるか（約0.1秒）
  ENEMY_HALF_WIDTH: 50,  // 敵画像の幅の半分（最大幅99pxのサボテン3に合わせる）
  ENEMY_START_X: 1074,   // 画面右端の外側（CANVAS_WIDTH + ENEMY_HALF_WIDTH）
  ENEMY_INITIAL_SPEED: 10,
  ENEMY_MAX_SPEED: 30,  // 敵の最大速度
  ENEMY_ACCELERATION: 0,
  ENEMY_ACCEL_FACTOR: 100000,
  ENEMY_MIN_GAP_FRAMES: 36, // 敵同士の最低間隔(フレーム)。1回のジャンプ(30フレーム)で着地し、次を跳べる長さ
  ENEMY_EXTRA_GAPS: [0, 100, 300], // 最低間隔に足す距離の候補(px)
  FRAME_COUNTER_RESET:10,
  FRAME_ANIMATION_THRESHOLD:6,
};

// シーン定義
const Scenes = {
  Title: "Title",
  GameMain: "GameMain",
  GameOver: "GameOver",
};

// Enemy types
// speedRate: 地面のスクロール速度に対する倍率
const EnemyTypes = {
  // サボテン1
  cactus1: {
    imageKey: 'enemy01',
    posY:400,
    isAnimated: false,
    speedRate: 1,
  },
  // サボテン2
  cactus2: {
    imageKey: 'enemy02',
    posY:400,
    isAnimated: false,
    speedRate: 1,
  },
  // サボテン3
  cactus3: {
    imageKey: 'enemy03',
    posY:410,
    isAnimated: false,
    speedRate: 1,
  },
  // プテラノドン
  pteranodon: {
    imageKey: 'enemy04',
    animImageKey: 'enemy05', // 羽ばたきのもう1枚
    posYList: [300, 350, 400],
    isAnimated: true,
    speedRate: 1.2, // 地面の1.2倍の速さで飛んでくる
  }
};

// 敵スポーン確率テーブル（0-4の5段階、cactus1が2段階）
const ENEMY_SPAWN_TABLE = [
  'cactus1', 'cactus1',  // rand=0,1: サボテン1（確率40%）
  'cactus2',             // rand=2: サボテン2（確率20%）
  'cactus3',             // rand=3: サボテン3（確率20%）
  'pteranodon'           // rand=4: プテラ（確率20%）
];

// キャラクター画像を配列に格納
const CharacterImages = {
  chrRun1: "./img/dino01.png",
  chrRun2: "./img/dino02.png",
  chrJump: "./img/dino_jump.png",
  chrgameover: "./img/dino_gameover.png",
};

// 敵キャラクター画像を配列に格納
const EnemyImages = {
  enemy01: "./img/saboten01.png",
  enemy02: "./img/saboten02.png",
  enemy03: "./img/saboten03.png",
  enemy04: "./img/putera01.png",
  enemy05: "./img/putera02.png",
};

// 当たり判定の四角形を作る
// 座標は画像の左上を(0, 0)としたピクセル位置で書き、描画と同じ「画像の中心」基準に直して返す
// @param {number} width   - 画像の幅
// @param {number} height  - 画像の高さ
// @param {number[][]} rects - [左, 上, 右, 下] の配列
function createHitBoxes(width, height, rects) {
  return rects.map(([left, top, right, bottom]) => ({
    left:   left   - width  / 2,
    top:    top    - height / 2,
    right:  right  - width  / 2,
    bottom: bottom - height / 2,
  }));
}

// 絵の輪郭より少し内側にしてある（左右は約10px、恐竜の足元とサボテンの先端は約20px）。
// 輪郭ぴったりにすると、敵の間隔が今のままでは避けられない配置が大幅に増えるため
const PLAYER_HIT_BOXES = createHitBoxes(90, 90, [
  [40, 17, 60, 33], // 頭
  [38, 33, 52, 50], // 首
  [20, 50, 48, 66], // 胴
]);

// 画像ごとの当たり判定。画像を差し替えたら、ここも合わせて直す
const HitBoxes = {
  [CharacterImages.chrRun1]: PLAYER_HIT_BOXES,
  [CharacterImages.chrRun2]: PLAYER_HIT_BOXES,
  [CharacterImages.chrJump]: PLAYER_HIT_BOXES,
  // サボテン1
  [EnemyImages.enemy01]: createHitBoxes(90, 90, [
    [38, 27, 54, 86], // 幹
    [32, 31, 38, 58], // 左の枝
    [54, 27, 60, 56], // 右の枝
  ]),
  // サボテン2（枝は細いので幹だけで判定する）
  [EnemyImages.enemy02]: createHitBoxes(90, 90, [
    [38, 53, 50, 86], // 幹
  ]),
  // サボテン3（3本並び）
  [EnemyImages.enemy03]: createHitBoxes(99, 69, [
    [11, 24, 21, 65], // 左の幹
    [42, 24, 54, 65], // 中央の幹
    [78, 24, 87, 65], // 右の幹
    [11, 24, 87, 42], // 枝
  ]),
  // プテラ（翼が上）
  [EnemyImages.enemy04]: createHitBoxes(75, 75, [
    [14, 22, 20, 29], // 頭
    [18, 27, 56, 38], // 胴
    [33, 13, 45, 27], // 翼
  ]),
  // プテラ（翼が下）
  [EnemyImages.enemy05]: createHitBoxes(75, 75, [
    [14, 22, 20, 29], // 頭
    [18, 27, 56, 38], // 胴
    [33, 38, 45, 48], // 翼
  ]),
};

const JUMP_KEYS = [" ", "ArrowUp", "Enter"];

// 地面画像を配列に格納
const GroundImages = {
  ground1: "./img/ground01.png",
  ground2: "./img/ground02.png",
  ground3: "./img/ground03.png",
};

// 雲画像を配列に格納
const CloudImages = {
  cloud1: "./img/cloud01.png",
};

// 雲の設定
const CloudConfig = {
  MAX_CLOUDS: 4,     // 1画面に表示する最大雲数
  SPEED: 0.5,        // 雲のスクロール速度
  MIN_Y: 250,        // 雲の出現y座標の最小値
  MAX_Y: 300,        // 雲の出現y座標の最大値
  MIN_INTERVAL: 400, // 最小生成間隔
  MAX_INTERVAL: 800, // 最大生成間隔
};


// サウンド情報の設定
const SoundFiles = {
  scoreUp: "./sound/sound01.mp3", // スコアアップ時のサウンド
}

// サウンド関連の設定情報
const SoundConfig = {
  SCORE_UP_INTERVAL: 500, // スコアアップ音を鳴らす間隔
}

