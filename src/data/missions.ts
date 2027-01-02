import type { MissionDef, MissionStage } from '../types/bass';

export const MISSION_STAGES: MissionStage[] = [
  {
    id: 1,
    title: 'Stage 1 · 最初のグルーヴ',
    subtitle: '開放弦と基本ルートで「バンドで鳴らす快感」を体験',
    accentColor: '#38BDF8',
  },
  {
    id: 2,
    title: 'Stage 2 · 定番コード進行',
    subtitle: 'カノン・王道・マイナーロックを多彩なキーで弾き切る',
    accentColor: '#34D399',
  },
  {
    id: 3,
    title: 'Stage 3 · ベース定番奏法',
    subtitle: '5度・オクターブ・休符ミュートで一気にプロっぽい音に',
    accentColor: '#F59E0B',
  },
  {
    id: 4,
    title: 'Stage 4 · ブルース＆都会的循環',
    subtitle: 'シャッフル・ウォーキング・ii-V-Iで広がる表現力',
    accentColor: '#A78BFA',
  },
  {
    id: 5,
    title: 'Stage 5 · 運指＆ペンタトニック',
    subtitle: 'クロマチックとボックス運指をゲーム感覚で高速化',
    accentColor: '#F43F5E',
  },
];

/**
 * 14の厳選ミッション（Cスケール固定を徹底排除！）
 * E minor / A minor / G major / D major / F major / B minor / E major /
 * F# minor / D minor / A7 Blues / E7 Blues / Bb major / G minor の多彩なキー構成。
 * さらにプレイ画面で全12キーへ自在に移調可能。
 */
export const MISSIONS: MissionDef[] = [
  // ======== Stage 1: 最初のグルーヴ ========
  {
    id: 'em-open-rock',
    stageId: 1,
    order: 1,
    title: '開放弦 E–A ロック刻み',
    subtitle: '押さえずに4弦・3弦の開放だけで8ビートを鳴らす',
    keyPc: 4, // E minor
    scaleType: 'minor',
    defaultBpm: 88,
    groove: 'rock8',
    backingStyle: 'clean-chord',
    patternId: 'open-rock-8th',
    progression: [
      { semitoneOffset: 0, quality: 'min', beats: 4 }, // Em
      { semitoneOffset: 0, quality: 'min', beats: 4 }, // Em
      { semitoneOffset: 5, quality: '5', beats: 4 }, // A5
      { semitoneOffset: 0, quality: 'min', beats: 4 }, // Em
    ],
    anchorFret: 0,
    quickHint: '右手の人差し指・中指を交互に動かして、ドラムのバスドラと息を合わせよう！',
    defaultCamera: 'player',
    xpReward: 60,
  },
  {
    id: 'am-open-roots',
    stageId: 1,
    order: 2,
    title: 'Aマイナー 3本開放弦ルート',
    subtitle: 'Am → Dm → Em → Am を開放弦メインで巡る',
    keyPc: 9, // A minor
    scaleType: 'minor',
    defaultBpm: 92,
    groove: 'steady4',
    backingStyle: 'rhodes',
    patternId: 'root-quarter',
    progression: [
      { semitoneOffset: 0, quality: 'min', beats: 4 }, // Am
      { semitoneOffset: 5, quality: 'min', beats: 4 }, // Dm
      { semitoneOffset: 7, quality: 'min', beats: 4 }, // Em
      { semitoneOffset: 0, quality: 'min', beats: 4 }, // Am
    ],
    anchorFret: 0,
    quickHint: '弦を移動したとき、前に弾いていた弦の余韻を軽く触れて止めるとプロの音になります。',
    defaultCamera: 'player',
    xpReward: 65,
  },
  {
    id: 'g-major-pop',
    stageId: 1,
    order: 3,
    title: 'Gメジャー 王道4コード',
    subtitle: 'G → D → Em → C（洋楽・邦楽で最も使われる進行）',
    keyPc: 7, // G major
    scaleType: 'major',
    defaultBpm: 96,
    groove: 'rock8',
    backingStyle: 'clean-chord',
    patternId: 'root-8th',
    progression: [
      { semitoneOffset: 0, quality: 'maj', beats: 4 }, // G
      { semitoneOffset: 7, quality: 'maj', beats: 4 }, // D
      { semitoneOffset: 9, quality: 'min', beats: 4 }, // Em
      { semitoneOffset: 5, quality: 'maj', beats: 4 }, // C
    ],
    anchorFret: 2,
    quickHint: '4弦3F(G)と3弦3F(C)は薬指や中指でフレットの少し左側を押さえると綺麗に鳴ります。',
    defaultCamera: 'neck',
    xpReward: 70,
  },

  // ======== Stage 2: 定番コード進行 ========
  {
    id: 'd-major-canon',
    stageId: 2,
    order: 1,
    title: 'Dメジャー カノン進行',
    subtitle: 'D → A → Bm → F#m → G → D → G → A',
    keyPc: 2, // D major
    scaleType: 'major',
    defaultBpm: 92,
    groove: 'steady4',
    backingStyle: 'rhodes',
    patternId: 'root-quarter',
    progression: [
      { semitoneOffset: 0, quality: 'maj', beats: 4 }, // D
      { semitoneOffset: 7, quality: 'maj', beats: 4 }, // A
      { semitoneOffset: 9, quality: 'min', beats: 4 }, // Bm
      { semitoneOffset: 4, quality: 'min', beats: 4 }, // F#m
      { semitoneOffset: 5, quality: 'maj', beats: 4 }, // G
      { semitoneOffset: 0, quality: 'maj', beats: 4 }, // D
      { semitoneOffset: 5, quality: 'maj', beats: 4 }, // G
      { semitoneOffset: 7, quality: 'maj', beats: 4 }, // A
    ],
    anchorFret: 2,
    quickHint: 'F#(4弦2F) や B(3弦2F) をスムーズに繋ぐ定番の下降ベースラインを体感！',
    defaultCamera: 'neck',
    xpReward: 85,
  },
  {
    id: 'f-major-royal',
    stageId: 2,
    order: 2,
    title: 'Fメジャー J-POP王道進行',
    subtitle: 'Bb → C → Am → Dm（切なく疾走するIV–V–iii–vi）',
    keyPc: 5, // F major
    scaleType: 'major',
    preferFlats: true,
    defaultBpm: 102,
    groove: 'jpop',
    backingStyle: 'clean-chord',
    patternId: 'root-8th',
    progression: [
      { semitoneOffset: 5, quality: 'maj7', beats: 4 }, // Bbmaj7
      { semitoneOffset: 7, quality: 'dom7', beats: 4 }, // C7
      { semitoneOffset: 4, quality: 'min7', beats: 4 }, // Am7
      { semitoneOffset: 9, quality: 'min7', beats: 4 }, // Dm7
    ],
    anchorFret: 1,
    quickHint: 'Bb(3弦1F) → C(3弦3F) → A(3弦開放) → D(2弦開放) の最小移動でタイトに刻もう！',
    defaultCamera: 'neck',
    xpReward: 90,
  },
  {
    id: 'bm-rock-drive',
    stageId: 2,
    order: 3,
    title: 'Bマイナー 疾走ロック',
    subtitle: 'Bm → G → D → A（バンドサウンドの鉄板マイナー進行）',
    keyPc: 11, // B minor
    scaleType: 'minor',
    defaultBpm: 108,
    groove: 'rock8',
    backingStyle: 'clean-chord',
    patternId: 'root-8th',
    progression: [
      { semitoneOffset: 0, quality: 'min', beats: 4 }, // Bm
      { semitoneOffset: 8, quality: 'maj', beats: 4 }, // G
      { semitoneOffset: 3, quality: 'maj', beats: 4 }, // D
      { semitoneOffset: 10, quality: 'maj', beats: 4 }, // A
    ],
    anchorFret: 2,
    quickHint: 'まずはBPMを80%に落として確実に当ててから、オートテンポアップで原曲速へ！',
    defaultCamera: 'neck',
    xpReward: 95,
  },

  // ======== Stage 3: ベース定番奏法 ========
  {
    id: 'e-root-fifth',
    stageId: 3,
    order: 1,
    title: 'Eメジャー ルート＆5度パターン',
    subtitle: 'Rと5度（1本細弦＋2F）を交互に弾く王道ベース型',
    keyPc: 4, // E major
    scaleType: 'major',
    defaultBpm: 98,
    groove: 'rock8',
    backingStyle: 'clean-chord',
    patternId: 'root-fifth',
    progression: [
      { semitoneOffset: 0, quality: 'maj', beats: 4 }, // E
      { semitoneOffset: 7, quality: 'maj', beats: 4 }, // B
      { semitoneOffset: 9, quality: 'min', beats: 4 }, // C#m
      { semitoneOffset: 5, quality: 'maj', beats: 4 }, // A
    ],
    anchorFret: 2,
    quickHint: '「人差し指でルート、薬指または小指で1本細い弦の+2フレット＝5度」の形を指に覚えさせよう！',
    defaultCamera: 'neck',
    xpReward: 100,
  },
  {
    id: 'fsharp-disco-octave',
    stageId: 3,
    order: 2,
    title: 'F#マイナー オクターブ・ディスコ',
    subtitle: '4つ打ちビートに乗る定番オクターブ跳躍（2本細弦＋2F）',
    keyPc: 6, // F# minor
    scaleType: 'minor',
    defaultBpm: 112,
    groove: 'disco',
    backingStyle: 'funk-stab',
    patternId: 'octave-disco',
    progression: [
      { semitoneOffset: 0, quality: 'min7', beats: 4 }, // F#m7
      { semitoneOffset: 8, quality: 'maj7', beats: 4 }, // Dmaj7
      { semitoneOffset: 10, quality: 'maj', beats: 4 }, // E
      { semitoneOffset: 0, quality: 'min7', beats: 4 }, // F#m7
    ],
    anchorFret: 2,
    quickHint: '人差し指(ルート)と小指(2本細い弦の+2F)の形を保ったまま横にスライド移動するのがコツ！',
    defaultCamera: 'neck',
    xpReward: 110,
  },
  {
    id: 'dm-mute-groove',
    stageId: 3,
    order: 3,
    title: 'Dマイナー 休符＆ファンク・グルーヴ',
    subtitle: 'Dm7 – G7 のドリアン2コードで「音を止める快感」を習得',
    keyPc: 2, // D dorian / minor
    scaleType: 'dorian',
    preferFlats: true,
    defaultBpm: 94,
    groove: 'funk',
    backingStyle: 'funk-stab',
    patternId: 'staccato-funk',
    progression: [
      { semitoneOffset: 0, quality: 'min7', beats: 4 }, // Dm7
      { semitoneOffset: 5, quality: 'dom7', beats: 4 }, // G7
      { semitoneOffset: 0, quality: 'min7', beats: 4 }, // Dm7
      { semitoneOffset: 5, quality: 'dom7', beats: 4 }, // G7
    ],
    anchorFret: 3,
    quickHint: '2拍目の休符でしっかり左手の力を抜いてミュートすると、一気にファンクらしく跳ねます！',
    defaultCamera: 'neck',
    xpReward: 115,
  },

  // ======== Stage 4: ブルース＆都会的循環 ========
  {
    id: 'a-blues-shuffle',
    stageId: 4,
    order: 1,
    title: 'A7 ブルース・シャッフル定番型',
    subtitle: '1–3–5–6 の鉄板ブルースラインをA7–D7–E7で完走',
    keyPc: 9, // A mixolydian / blues
    scaleType: 'blues',
    defaultBpm: 94,
    groove: 'shuffle',
    backingStyle: 'organ-pad',
    patternId: 'blues-shuffle',
    progression: [
      { semitoneOffset: 0, quality: 'dom7', beats: 4 }, // A7
      { semitoneOffset: 0, quality: 'dom7', beats: 4 }, // A7
      { semitoneOffset: 5, quality: 'dom7', beats: 4 }, // D7
      { semitoneOffset: 0, quality: 'dom7', beats: 4 }, // A7
      { semitoneOffset: 7, quality: 'dom7', beats: 4 }, // E7
      { semitoneOffset: 5, quality: 'dom7', beats: 4 }, // D7
      { semitoneOffset: 0, quality: 'dom7', beats: 4 }, // A7
      { semitoneOffset: 7, quality: 'dom7', beats: 4 }, // E7
    ],
    anchorFret: 4,
    quickHint: '跳ねるリズム（タッカ・タッカ）を感じながら、中指始まりの定番ブルースフォームを定着させよう。',
    defaultCamera: 'neck',
    xpReward: 120,
  },
  {
    id: 'e-blues-walk',
    stageId: 4,
    order: 2,
    title: 'E7 ウォーキング・ブルース',
    subtitle: '4分音符でコード間を半音アプローチで滑らかに繋ぐ',
    keyPc: 4, // E blues
    scaleType: 'blues',
    defaultBpm: 92,
    groove: 'shuffle',
    backingStyle: 'organ-pad',
    patternId: 'blues-walk',
    progression: [
      { semitoneOffset: 0, quality: 'dom7', beats: 4 }, // E7
      { semitoneOffset: 5, quality: 'dom7', beats: 4 }, // A7
      { semitoneOffset: 0, quality: 'dom7', beats: 4 }, // E7
      { semitoneOffset: 0, quality: 'dom7', beats: 4 }, // E7
      { semitoneOffset: 5, quality: 'dom7', beats: 4 }, // A7
      { semitoneOffset: 5, quality: 'dom7', beats: 4 }, // A7
      { semitoneOffset: 7, quality: 'dom7', beats: 4 }, // B7
      { semitoneOffset: 5, quality: 'dom7', beats: 4 }, // A7
    ],
    anchorFret: 1,
    quickHint: '各小節4拍目の「半音アプローチ」が次のコードへ吸い込まれる心地よさを味わおう！',
    defaultCamera: 'neck',
    xpReward: 125,
  },
  {
    id: 'bb-city-groove',
    stageId: 4,
    order: 3,
    title: 'Bbメジャー 都会的 ii–V–I–vi 循環',
    subtitle: 'Cm7 → F7 → Bbmaj7 → Gm7 のメロウ・グルーヴ',
    keyPc: 10, // Bb major
    scaleType: 'major',
    preferFlats: true,
    defaultBpm: 100,
    groove: 'citypop',
    backingStyle: 'rhodes',
    patternId: 'mellow-2feel',
    progression: [
      { semitoneOffset: 2, quality: 'min7', beats: 4 }, // Cm7
      { semitoneOffset: 7, quality: 'dom7', beats: 4 }, // F7
      { semitoneOffset: 0, quality: 'maj7', beats: 4 }, // Bbmaj7
      { semitoneOffset: 9, quality: 'min7', beats: 4 }, // Gm7
    ],
    anchorFret: 3,
    quickHint: 'フラット系キー(Bb)に慣れる絶好の練習！エレピの響きに寄り添うように滑らかに繋ごう。',
    defaultCamera: 'neck',
    xpReward: 130,
  },

  // ======== Stage 5: 運指＆ペンタトニック ========
  {
    id: 'gm-chromatic-run',
    stageId: 5,
    order: 1,
    title: 'Gポジション 1フレット1指クロマチック',
    subtitle: '3F〜6Fの4本指独立トレーニング（ゲーム感覚でBPM更新）',
    keyPc: 7, // G minor
    scaleType: 'minor',
    preferFlats: true,
    defaultBpm: 86,
    groove: 'steady4',
    backingStyle: 'rhodes',
    patternId: 'chromatic-spider',
    progression: [
      { semitoneOffset: 0, quality: 'min7', beats: 8 },
      { semitoneOffset: 5, quality: 'min7', beats: 8 },
      { semitoneOffset: 7, quality: 'dom7', beats: 8 },
      { semitoneOffset: 0, quality: 'min7', beats: 8 },
    ],
    anchorFret: 3,
    quickHint: '小指が浮きすぎないよう指板の近くに構え、オートテンポアップで限界BPMに挑戦しよう！',
    defaultCamera: 'neck',
    xpReward: 120,
  },
  {
    id: 'am-pentatonic-funk',
    stageId: 5,
    order: 2,
    title: 'Aマイナー・ペンタトニック・ファンク',
    subtitle: '5Fボックスの定番5音だけで弾く即戦力グルーヴ',
    keyPc: 9, // A minor pentatonic
    scaleType: 'minor-pentatonic',
    defaultBpm: 102,
    groove: 'funk',
    backingStyle: 'funk-stab',
    patternId: 'penta-groove',
    progression: [
      { semitoneOffset: 0, quality: 'min7', beats: 4 }, // Am7
      { semitoneOffset: 5, quality: 'dom7', beats: 4 }, // D7
      { semitoneOffset: 0, quality: 'min7', beats: 4 }, // Am7
      { semitoneOffset: 5, quality: 'dom7', beats: 4 }, // D7
    ],
    anchorFret: 5,
    quickHint: 'この5Fボックスの形を覚えたら、そのまま横へずらすだけで全12キーの即興演奏ができます！',
    defaultCamera: 'neck',
    xpReward: 140,
  },
];
