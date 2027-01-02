// ============================================================
// config.js
// ゲームのルールと動きの設定（速さ・ジャンプ・敵の間隔など）
// 画像・文字・色・敵の種類は themes/〇〇/theme.js で設定する
// ============================================================

const GameConfig = {
  FRAME_TIME: 1000 / 60,    // 1回の更新にあたる時間(ms)。画面のリフレッシュレートに依存しない
  MAX_FRAME_DELTA: 100,     // タブ復帰時などに一気に進まないようにする上限(ms)
  CANVAS_WIDTH: 1024,
  CANVAS_HEIGHT: 480,
  GROUND_LEVEL: 445,        // キャラクターの画像の下端が乗る高さ(y座標)
  PLAYER_START_X: 100,
  PLAYER_JUMP_SPEED: -23,
  PLAYER_JUMP_ACCEL: 1.5,
  JUMP_BUFFER_FRAMES: 6,    // 着地の何フレーム前までのジャンプ入力を受け付けるか（約0.1秒）
  ENEMY_START_GAP: 400,     // ゲーム開始時の、敵同士の距離(px)
  ENEMY_INITIAL_SPEED: 10,
  ENEMY_MAX_SPEED: 30,  // 敵の最大速度
  ENEMY_ACCEL_FACTOR: 100000,
  ENEMY_MIN_GAP_FRAMES: 36, // 敵同士の最低間隔(フレーム)。1回のジャンプ(30フレーム)で着地し、次を跳べる長さ
  ENEMY_EXTRA_GAPS: [0, 100, 300], // 最低間隔に足す距離の候補(px)
  FRAME_COUNTER_RESET:10,
  FRAME_ANIMATION_THRESHOLD:6,
};

// テーマに当たり判定が書かれていない画像で使う四角形
// 画像の左上を(0, 0)、右下を(1, 1)とした [左, 上, 右, 下]
const DEFAULT_HIT_BOX = [0.3, 0.25, 0.7, 0.75];

// シーン定義
const Scenes = {
  Title: "Title",
  GameMain: "GameMain",
  GameOver: "GameOver",
};

const JUMP_KEYS = [" ", "ArrowUp", "Enter"];

// 雲の設定
const CloudConfig = {
  MAX_CLOUDS: 4,     // 1画面に表示する最大雲数
  SPEED: 0.5,        // 雲のスクロール速度
  MIN_INTERVAL: 400, // 最小生成間隔
  MAX_INTERVAL: 800, // 最大生成間隔
};

// サウンド関連の設定情報
const SoundConfig = {
  SCORE_UP_INTERVAL: 500, // スコアアップ音を鳴らす間隔
}
