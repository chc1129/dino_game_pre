# dino_game_pre

Chrome Dinosaur Game をjavascriptの勉強とAIの利用法の勉強を兼ねて  
dino game preを作成

公開ページ（ダウンロードせずに遊べます。キーボードが必要です）  
https://chc1129.github.io/dino_game_pre/

遊び方  
公開ページを開く。または、ファイル一式をダウンロードし、index.htmlをブラウザで開く  
ゲーム開始はスペースボタン押下  
ゲーム再開始は、ゲームオーバー画面でスペースボタンを押下してタイトルに戻り、もう一度スペースボタン押下  

![playgame](img/play_game.gif)

## 絵を差し替えて別のゲームを作る

ゲームの見た目は `themes/` の中のフォルダ1つにまとまっています。  
今の恐竜ゲームは `themes/dino/` です。

1. `themes/dino/` をコピーして、新しい名前を付ける（例：`themes/cat/`）  
2. コピーしたフォルダの画像を、同じファイル名で上書きする（大きさは自由。背景は透明のPNG）  
3. 同じフォルダの `theme.js` で、タイトルや説明を書き換え、`hitBoxes: { … },` を丸ごと消す  
   （`hitBoxes` は恐竜の絵に合わせた当たり判定です。消すと、どの絵でも中央の四角形で判定します）  
4. `index.html` の `themes/dino/theme.js` を `themes/cat/theme.js` に変える  

| ファイル | 絵 |
|---|---|
| `player_run1.png` `player_run2.png` | 走る主人公（交互に表示） |
| `player_jump.png` | ジャンプ中の主人公 |
| `player_gameover.png` | ゲームオーバーの主人公 |
| `enemy1.png` `enemy2.png` `enemy3.png` | 地上の敵 |
| `enemy4_a.png` `enemy4_b.png` | 空を飛ぶ敵（交互に表示） |
| `ground1.png` `ground2.png` `ground3.png` | 地面（ランダムに並ぶ） |
| `cloud.png` | 背景を流れる雲 |
| `icon.png` | タブのアイコン |

表示する大きさ、色、文字、音、敵の種類や出やすさも `theme.js` で変えられます。  
`index.html?hitbox` を開くと、当たり判定が赤い枠で表示されます。  
ジャンプの高さや速さなど、ゲームの動きは `config.js` で変えられます。  
`npm test` で、画像の入れ忘れや、避けられない敵の配置がないかを確認できます。  
（`themes/dino/` はテストで使うため、残しておいてください）

## テスト

テスト（Node.js 22以上）  
`npm test`  
プルリクエストと、mainへの反映のたびにGitHubで自動実行されます  

参考：  
Fix the Bits  
https://you-key69.hatenadiary.jp/entry/20220211/javascript-game-development

ゆっくりコンピュータサイエンス  
https://www.youtube.com/watch?v=-y5OJA9z8bU

ドット絵は以下サイトを利用して作成  
https://neutralx0.net/tools/dot3/

スコアアップ音(決定ボタンを押す40)は  
以下サイトを利用  
https://soundeffect-lab.info/sound/button/ 



