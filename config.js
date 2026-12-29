const GameConfig = {
  FRAME_TIME: 1000 / 60,    // 1回の更新にあたる時間(ms)。画面のリフレッシュレートに依存しない
  MAX_FRAME_DELTA: 100,     // タブ復帰時などに一気に進まないようにする上限(ms)
  CANVAS_WIDTH: 1024,
  CANVAS_HEIGHT: 480,
  GROUND_LEVEL: 400,
  PLAYER_START_X: 100,
  PLAYER_START_Y: 400,
  PLAYER_RADIUS: 16,
  PLAYER_INITIAL_SPEED: 0,
  PLAYER_INITIAL_ACCEL: 0,
  PLAYER_JUMP_SPEED: -23,
  PLAYER_JUMP_ACCEL: 1.5,
  ENEMY_HALF_WIDTH: 50,  // 敵画像の幅の半分（最大幅99pxのサボテン3に合わせる）
  ENEMY_START_X: 1074,   // 画面右端の外側（CANVAS_WIDTH + ENEMY_HALF_WIDTH）
  ENEMY_RADIUS: 25,
  ENEMY_INITIAL_SPEED: 10,
  ENEMY_MAX_SPEED: 30,  // 敵の最大速度
  ENEMY_ACCELERATION: 0,
  ENEMY_ACCEL_FACTOR: 100000,
  FRAME_COUNTER_RESET:10,
  FRAME_ANIMATION_THRESHOLD:6,
  GAME_OVER_POS:250,
};

// シーン定義
const Scenes = {
  Title: "Title",
  GameMain: "GameMain",
  GameOver: "GameOver",
};

// Enemy types
const EnemyTypes = {
  cactus1: {
    name: 'サボテン1',
    imageKey: 'enemy01',
    posY:400,
    isAnimated: false,
  },
  cactus2: {
    name: 'サボテン2',
    imageKey: 'enemy02',
    posY:400,
    isAnimated: false,
  },
  cactus3: {
    name: 'サボテン3',
    imageKey: 'enemy03',
    posY:410,
    isAnimated: false,
  },
  pteranodon: {
    name: 'プテラノドン',
    imageKey: 'enemy04',
    animImageKeys: 'enemy05',
    posYList: [300, 350, 400],
    isAnimated: true,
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

