import type {
  BassStringNumber,
  ChordBackingStyle,
  ChordEvent,
  FingerNumber,
  GuitarNoteEvent,
  Lesson,
  NoteEvent,
  NoteTechnique,
  RightHandFinger,
  WorldDef,
} from '../types/bass';

export const WORLDS: WorldDef[] = [
  {
    id: 0,
    code: 'WORLD 0',
    title: 'はじめてのベース準備',
    subtitle: 'パーツ・FLY 3 アンプ・チューニング・構え方',
    description:
      '知識ゼロでOK！3Dベースを触りながら各部を覚え、Blackstar FLY 3 アンプを繋いで音を出す準備を整えます。',
    accentColor: '#38BDF8',
  },
  {
    id: 1,
    code: 'WORLD 1',
    title: '音を鳴らしてみよう（開放弦セッション）',
    subtitle: 'ネオクラシカル序曲・アーバンバラード・バロック・ミュート',
    description:
      'まずは右手だけでOK！ネオクラシカルメタルやシティポップの本格バッキングに乗せて、開放弦だけでカッコよく鳴らす快感を味わいます。',
    accentColor: '#FF5E5B',
  },
  {
    id: 2,
    code: 'WORLD 2',
    title: '左手デビュー＆実践TAB譜（J-POP＆シティポップ）',
    subtitle: 'ダークリフ・アニソン進行・王道J-POP・丸サ進行シティポップ',
    description:
      '左手で多彩なキーを攻略！アニソン王道進行や丸の内サディスティック進行のシティポップを、実践TAB譜で弾き倒します。',
    accentColor: '#FFBE0B',
  },
  {
    id: 3,
    code: 'WORLD 3',
    title: 'グルーヴ＆五線譜デビュー（ネオクラ×アーバン）',
    subtitle: 'Yngwie風スピードメタル・渋谷ファンク・80sディスコ・ヘ音記号',
    description:
      'Dハーモニックマイナーの疾走メタル、80sシティポップのオクターブ、五線譜デビュー、そして壮大なバロック・ユニゾンボスへ！',
    accentColor: '#38F29C',
  },
  {
    id: 4,
    code: 'WORLD 4',
    title: '表現テクニック＆バンドスコア（J-ROCK×フュージョン）',
    subtitle: 'C#m現代J-ROCK・メロウシティポップ・東京事変風・2段スコア',
    description:
      'ハンマリング・スライド・ゴーストノートを駆使し、現代J-ROCKや都会派シティポップのバンドスコアをプロ仕様のフィルインで彩ります！',
    accentColor: '#A855F7',
  },
  {
    id: 5,
    code: 'WORLD 5',
    title: 'スラップ・フュージョンソロ＆グランドフィナーレ',
    subtitle: '東京スラップ・ZTMY系プル・Dドリアンソロ・ネオクラ×ファンクボス',
    description:
      'バチバチに跳ねる都会派スラップ、歌い上げるジャズフュージョン・ベースソロ、そしてネオクラシカル×ファンクの最終決戦へ！',
    accentColor: '#F43F5E',
  },
];

// ================= スタジオ品質コードボイシング（ベース帯域と分離したMIDI 52〜76域） =================
const CHORD_VOICINGS: Record<string, number[]> = {
  // Power & Metal
  E5: [52, 59, 64], // E3 B3 E4
  F5: [53, 60, 65], // F3 C4 F4
  Fs5: [54, 61, 66], // F#3 C#4 F#4
  G5: [55, 62, 67], // G3 D4 G4
  A5: [57, 64, 69], // A3 E4 A4
  Bb5: [58, 65, 70], // Bb3 F4 Bb4
  B5: [59, 66, 71], // B3 F#4 B4
  C5: [60, 67, 72], // C4 G4 C5
  Cs5: [61, 68, 73], // C#4 G#4 C#5
  D5: [57, 62, 69], // A3 D4 A4

  // Minor & Harmonic Minor / Baroque
  Em: [55, 59, 64, 67], // G3 B3 E4 G4
  Em9: [55, 59, 62, 66], // G3 B3 D4 F#4
  Am: [57, 60, 64, 69], // A3 C4 E4 A4
  Am7: [57, 60, 64, 67], // A3 C4 E4 G4
  Am9: [55, 59, 60, 64], // G3 B3 C4 E4
  Dm: [57, 62, 65, 69], // A3 D4 F4 A4
  Dm7: [57, 60, 62, 65], // A3 C4 D4 F4
  Dm9: [57, 60, 64, 65], // A3 C4 E4 F4
  Gm: [55, 58, 62, 67], // G3 Bb3 D4 G4
  Gm7: [55, 58, 62, 65], // G3 Bb3 D4 F4
  Gm9: [58, 62, 65, 69], // Bb3 D4 F4 A4
  Cm7: [58, 60, 63, 67], // Bb3 C4 Eb4 G4
  Cm9: [58, 62, 63, 67], // Bb3 D4 Eb4 G4
  Fm7: [56, 60, 63, 65], // Ab3 C4 Eb4 F4
  Fm9: [56, 60, 63, 67], // Ab3 C4 Eb4 G4
  Bbm7: [56, 58, 61, 65], // Ab3 Bb3 Db4 F4
  Ebm9: [58, 61, 65, 66], // Bb3 Db4 F4 Gb4
  Bm7: [57, 59, 62, 66], // A3 B3 D4 F#4
  Bm9: [57, 61, 62, 66], // A3 C#4 D4 F#4
  Fsm7: [57, 61, 64, 66], // A3 C#4 E4 F#4
  Fsm9: [57, 61, 64, 68], // A3 C#4 E4 G#4
  Csm7: [56, 59, 61, 64], // G#3 B3 C#4 E4
  Gsm7: [54, 56, 59, 63], // F#3 G#3 B3 D#4

  // Major 7th / 9th / 6th (City Pop & J-POP Magic)
  Gmaj9: [57, 59, 62, 66], // A3 B3 D4 F#4
  Gmaj7: [55, 59, 62, 66], // G3 B3 D4 F#4
  Cmaj7: [59, 60, 64, 67], // B3 C4 E4 G4
  Dmaj7: [57, 61, 62, 66], // A3 C#4 D4 F#4
  Fmaj7: [57, 60, 64, 65], // A3 C4 E4 F4
  Bbmaj7: [57, 58, 62, 65], // A3 Bb3 D4 F4
  Ebmaj7: [55, 58, 62, 63], // G3 Bb3 D4 Eb4
  Ebmaj9: [55, 58, 62, 65], // G3 Bb3 D4 F4
  Abmaj7: [55, 56, 60, 63], // G3 Ab3 C4 Eb4
  Dbmaj7: [56, 60, 61, 65], // Ab3 C4 Db4 F4
  Dbmaj9: [56, 60, 63, 65], // Ab3 C4 Eb4 F4
  A6: [57, 61, 64, 66], // A3 C#4 E4 F#4
  E6: [56, 59, 61, 64], // G#3 B3 C#4 E4
  F6: [57, 60, 62, 65], // A3 C4 D4 F4
  B: [59, 63, 66, 71], // B3 D#4 F#4 B4
  A: [57, 61, 64, 69], // A3 C#4 E4 A4
  D: [57, 62, 66, 69], // A3 D4 F#4 A4
  G: [55, 59, 62, 67], // G3 B3 D4 G4
  E: [56, 59, 64, 68], // G#3 B3 E4 G#4

  // Dominant 7th / 13th / Altered / Diminished (Neoclassical & City Pop Spice!)
  E7: [56, 59, 62, 64], // G#3 B3 D4 E4
  E7b9: [56, 59, 62, 65], // G#3 B3 D4 F4
  E13: [56, 61, 62, 64], // G#3 C#4 D4 E4
  A7: [55, 57, 61, 64], // G3 A3 C#4 E4
  A7b9: [55, 58, 61, 64], // G3 Bb3 C#4 E4
  A7s5: [55, 61, 65, 69], // G3 C#4 F4 A4
  A13: [55, 61, 64, 66], // G3 C#4 E4 F#4
  B7: [57, 59, 63, 66], // A3 B3 D#4 F#4
  B13: [57, 63, 66, 68], // A3 D#4 F#4 G#4
  D7: [57, 60, 62, 66], // A3 C4 D4 F#4
  D7s9: [57, 60, 66, 69], // A3 C4 F#4 A4 (with F5 top in melody)
  D13: [57, 60, 64, 66], // A3 C4 E4 F#4
  G7s5: [59, 63, 65, 67], // B3 D#4 F4 G4
  G13: [57, 59, 64, 65], // A3 B3 E4 F4
  C7: [58, 60, 64, 67], // Bb3 C4 E4 G4
  C7s9: [58, 63, 64, 67], // Bb3 Eb4 E4 G4
  C7s5: [58, 60, 64, 68], // Bb3 C4 E4 G#4
  C13: [58, 62, 64, 69], // Bb3 D4 E4 A4
  Cs7s9: [59, 64, 65, 68], // B3 E4 F4 G#4
  Eb13: [58, 60, 63, 67], // Bb3 C4 Eb4 G4
  F7: [57, 60, 63, 65], // A3 C4 Eb4 F4
  F13: [57, 62, 63, 65], // A3 D4 Eb4 F4
  Fs7s9: [58, 61, 64, 69], // A#3 C#4 E4 A4
  Gs7: [54, 56, 60, 63], // F#3 G#3 C4 D#4
  Ab13: [58, 60, 65, 66], // Bb3 C4 F4 Gb4
  Bb13: [58, 62, 67, 68], // Bb3 D4 G4 Ab4
  Fsm7b5: [57, 60, 64, 66], // A3 C4 E4 F#4
  Gsdim7: [56, 59, 62, 65], // G#3 B3 D4 F4
  Fsdim7: [54, 57, 60, 63], // F#3 A3 C4 Eb4
  Bdim7: [56, 59, 62, 65], // G#3 B3 D4 F4
};

let noteSeq = 0;
function n(
  beat: number,
  string: BassStringNumber,
  fret: number,
  finger: FingerNumber,
  duration = 1,
  opts?: {
    rightHand?: RightHandFinger;
    technique?: NoteTechnique;
    slideFromFret?: number;
    label?: string;
  }
): NoteEvent {
  noteSeq += 1;
  return {
    id: `n-${noteSeq}`,
    beat,
    duration,
    string,
    fret,
    finger,
    rightHand: opts?.rightHand,
    technique: opts?.technique ?? 'normal',
    slideFromFret: opts?.slideFromFret,
    label: opts?.label,
  };
}

let guitarSeq = 0;
function g(
  beat: number,
  midi: number,
  duration = 1,
  opts?: { velocity?: number; bend?: number; palmMute?: boolean }
): GuitarNoteEvent {
  guitarSeq += 1;
  return {
    id: `g-${guitarSeq}`,
    beat,
    duration,
    midi,
    velocity: opts?.velocity,
    bend: opts?.bend,
    palmMute: opts?.palmMute,
  };
}

/** 連続した16分・8分フレーズ（Yngwieの速弾きアルペジオ等）を正確に並べるヘルパー */
function run(
  startBeat: number,
  midis: (number | null)[],
  step = 0.25,
  velocity = 0.95
): GuitarNoteEvent[] {
  const out: GuitarNoteEvent[] = [];
  midis.forEach((midi, idx) => {
    if (midi !== null) {
      out.push(g(startBeat + idx * step, midi, step * 0.94, { velocity }));
    }
  });
  return out;
}

function ch(
  beat: number,
  duration: number,
  symbol: string,
  voicingKey: keyof typeof CHORD_VOICINGS,
  style: ChordBackingStyle = 'strum'
): ChordEvent {
  return {
    beat,
    duration,
    symbol,
    notes: CHORD_VOICINGS[voicingKey],
    style,
  };
}

// =========================================================================
// WORLD 1：開放弦だけでも鳥肌が立つ本格バンドセッション！
// =========================================================================

/** W1-1: ネオクラシカル序曲（E Phrygian Dominant — 開放4弦Eだけでメタルの重厚さを体感！） */
function buildWorld1OpenE(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  for (let beat = 0; beat < 16; beat += 1) {
    notes.push(
      n(beat, 4, 0, 0, 0.9, {
        rightHand: beat % 2 === 0 ? 'I' : 'M',
        technique: beat % 4 === 0 ? 'accent' : 'normal',
        label: beat === 0 ? 'E5' : beat === 4 ? 'F/E' : beat === 8 ? 'G#dim/E' : beat === 12 ? 'E5' : undefined,
      })
    );
  }
  const chords: ChordEvent[] = [
    ch(0, 1.8, 'E5', 'E5', 'metal-chug'),
    ch(2, 1.8, 'E5', 'E', 'harpsichord'),
    ch(4, 1.8, 'F/E', 'Fmaj7', 'harpsichord'),
    ch(6, 1.8, 'F/E', 'F5', 'metal-chug'),
    ch(8, 1.8, 'G#dim/E', 'Gsdim7', 'harpsichord'),
    ch(10, 1.8, 'E7♭9', 'E7b9', 'harpsichord'),
    ch(12, 1.8, 'E5', 'E5', 'metal-chug'),
    ch(14, 1.9, 'E', 'E', 'power'),
  ];
  // Yngwie風 Eフリジアン・ドミナント (E-F-G#-A-B-C-D-E) ドラマチック序曲！
  const leadGuitar: GuitarNoteEvent[] = [
    g(0, 76, 1.2), // E5
    ...run(1.25, [77, 76, 74, 72, 71, 68, 65], 0.25, 0.92), // F-E-D-C-B-G#-F
    g(3, 64, 0.95), // E4
    // Bar 2 (F/E)
    g(4, 77, 1.2), // F5
    ...run(5.25, [81, 77, 76, 72, 71, 69], 0.25, 0.92),
    g(6.75, 76, 1.1),
    // Bar 3 (G#dim7 ディミニッシュ・スウィープ！)
    ...run(8, [68, 71, 74, 77, 80, 77, 74, 71], 0.25, 0.96),
    ...run(10, [74, 77, 80, 83, 81, 80, 77, 76], 0.25, 1.0),
    // Bar 4 (E5 クライマックス・ロングトーン！)
    g(12, 83, 0.5), // B5
    g(12.5, 81, 0.5), // A5
    g(13, 80, 0.5), // G#5
    g(13.5, 77, 0.5), // F5
    g(14, 76, 2.0), // E5 ビブラート！
  ];
  return { notes, chords, leadGuitar };
}

/** W1-2: アーバン・シティポップ・バラード（4本の開放弦 E→A→D→G × Rhodes & コーラスストラト） */
function buildWorld1FourStrings(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const seq: BassStringNumber[] = [4, 4, 3, 3, 2, 2, 1, 1, 1, 2, 3, 4];
  const labels = ['Em9', '', 'Am9', '', 'D13', '', 'Gmaj9', '', 'Gmaj9', 'D13', 'Am9', 'Em9'];
  seq.forEach((str, idx) => {
    notes.push(
      n(idx * 2, str, 0, 0, 1.8, {
        rightHand: idx % 2 === 0 ? 'I' : 'M',
        label: labels[idx] || undefined,
      })
    );
  });
  const chords: ChordEvent[] = [
    ch(0, 3.8, 'Em9', 'Em9', 'rhodes'),
    ch(4, 3.8, 'Am9', 'Am9', 'rhodes'),
    ch(8, 3.8, 'D13', 'D13', 'rhodes'),
    ch(12, 3.8, 'Gmaj9', 'Gmaj9', 'rhodes'),
    ch(16, 1.9, 'Gmaj9', 'Gmaj9', 'rhodes'),
    ch(18, 1.9, 'D13', 'D13', 'rhodes'),
    ch(20, 1.9, 'Am9', 'Am9', 'rhodes'),
    ch(22, 1.9, 'Em9', 'Em9', 'rhodes'),
  ];
  // 9thとmaj7が甘く切なく響くシティポップ・ストラトリード
  const leadGuitar: GuitarNoteEvent[] = [
    // Em9
    g(0.5, 78, 0.7), // F#5 (9th!)
    g(1.25, 79, 0.25),
    g(1.5, 78, 0.5),
    g(2, 74, 1.0), // D5
    g(3, 71, 0.75), // B4
    // Am9
    g(4.5, 76, 0.75), // E5
    g(5.25, 74, 0.25),
    g(5.5, 72, 0.5), // C5
    g(6, 71, 1.5), // B4 (9th!)
    // D13
    g(8.5, 76, 0.5), // E5 (9th)
    g(9, 78, 0.5), // F#5
    g(9.5, 81, 1.0), // A5
    g(10.5, 79, 0.5),
    g(11, 78, 0.8),
    // Gmaj9
    g(12, 78, 1.25), // F#5 (maj7!)
    g(13.25, 74, 0.25),
    g(13.5, 76, 0.5),
    g(14, 79, 1.75), // G5
    // 戻りセクション（Gmaj9 -> D13 -> Am9 -> Em9）
    g(16, 83, 0.75), // B5
    g(16.75, 81, 0.5),
    g(17.25, 79, 0.65),
    g(18, 78, 1.0),
    g(19, 76, 0.9),
    g(20, 74, 0.75),
    g(20.75, 72, 0.5),
    g(21.25, 71, 0.65),
    g(22, 78, 1.9), // Em9 F#5 で美しく着地！
  ];
  return { notes, chords, leadGuitar };
}

/** W1-3: バロック・ペダル（A Harmonic Minor: E7♭9 ⇄ Am — 開放EとAでイングヴェイ風！） */
function buildWorld1Alternate(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const bars: BassStringNumber[] = [4, 3, 4, 3];
  const labels = ['E7♭9', 'Am', 'E7♭9', 'Am'];
  bars.forEach((str, barIdx) => {
    for (let b = 0; b < 4; b++) {
      notes.push(
        n(barIdx * 4 + b, str, 0, 0, 0.85, {
          rightHand: b % 2 === 0 ? 'I' : 'M',
          technique: b === 0 ? 'accent' : 'normal',
          label: b === 0 ? labels[barIdx] : undefined,
        })
      );
    }
  });
  const chords: ChordEvent[] = [
    ch(0, 1.8, 'E7♭9', 'E7b9', 'harpsichord'),
    ch(2, 1.8, 'E5', 'E5', 'metal-chug'),
    ch(4, 1.8, 'Am', 'Am', 'harpsichord'),
    ch(6, 1.8, 'A5', 'A5', 'metal-chug'),
    ch(8, 1.8, 'E7♭9', 'E7b9', 'harpsichord'),
    ch(10, 1.8, 'G#dim7', 'Gsdim7', 'harpsichord'),
    ch(12, 1.8, 'Am', 'Am', 'harpsichord'),
    ch(14, 1.9, 'A5', 'A5', 'power'),
  ];
  // Aハーモニックマイナー（G#の妖艶なバロックフレーズ！）
  const leadGuitar: GuitarNoteEvent[] = [
    // Bar 1: E7b9 (E-G#-B-D-C-B-G#)
    ...run(0, [76, 80, 83, 80, 76, 80, 83, 86], 0.25, 0.96),
    g(2, 83, 0.75),
    ...run(2.75, [81, 80, 77, 76, 74], 0.25, 0.92),
    // Bar 2: Am (A-C-E-A)
    g(4, 72, 0.5),
    g(4.5, 76, 0.5),
    g(5, 81, 1.0),
    ...run(6, [81, 80, 81, 84, 83, 81, 80, 76], 0.25, 0.95),
    // Bar 3: E7b9 -> G#dim7 上昇シーケンス
    ...run(8, [76, 77, 80, 81, 83, 81, 80, 77], 0.25, 0.96),
    ...run(10, [80, 83, 86, 89, 88, 86, 83, 80], 0.25, 1.0),
    // Bar 4: Am 荘厳な着地！
    g(12, 88, 0.5),
    g(12.5, 84, 0.5),
    g(13, 81, 0.5),
    g(13.5, 80, 0.5),
    g(14, 81, 1.9),
  ];
  return { notes, chords, leadGuitar };
}

/** W1-4: 東京アーバン・ミュート（Em9 → A13 切れ味抜群の都会派カッティング！） */
function buildWorld1Mute(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const bars: BassStringNumber[] = [4, 4, 3, 3];
  bars.forEach((str, barIdx) => {
    const base = barIdx * 4;
    notes.push(n(base + 0, str, 0, 0, 0.8, { rightHand: 'I', technique: 'accent', label: barIdx < 2 ? 'Em9' : 'A13' }));
    notes.push(n(base + 1, str, 0, 0, 0.35, { rightHand: 'M', technique: 'mute', label: '止!' }));
    notes.push(n(base + 2, str, 0, 0, 0.8, { rightHand: 'I', label: '鳴らす' }));
    notes.push(n(base + 3, str, 0, 0, 0.35, { rightHand: 'M', technique: 'mute', label: '止!' }));
  });
  const chords: ChordEvent[] = [];
  for (let bar = 0; bar < 4; bar++) {
    const sym = bar < 2 ? 'Em9' : 'A13';
    const key = bar < 2 ? 'Em9' : 'A13';
    chords.push(ch(bar * 4 + 0, 0.55, sym, key, 'synth-brass'));
    chords.push(ch(bar * 4 + 0.5, 0.25, sym, key, 'funk-stab'));
    chords.push(ch(bar * 4 + 2, 0.55, sym, key, 'synth-brass'));
    chords.push(ch(bar * 4 + 2.5, 0.25, sym, key, 'funk-stab'));
  }
  const leadGuitar: GuitarNoteEvent[] = [
    g(0, 78, 0.45),
    g(0.5, 79, 0.35),
    g(2, 74, 0.45),
    g(2.5, 76, 0.35),
    g(4, 78, 0.45),
    g(4.5, 81, 0.35),
    g(6, 79, 0.45),
    g(6.5, 78, 0.35),
    g(8, 76, 0.45),
    g(8.5, 78, 0.35),
    g(10, 73, 0.45),
    g(10.5, 76, 0.35),
    g(12, 81, 0.45),
    g(12.5, 79, 0.35),
    g(14, 78, 0.45),
    g(14.5, 76, 0.35),
  ];
  return { notes, chords, leadGuitar };
}

/** W1-5【WORLD 1 ボス】: Rising Storm — ネオクラシカル・アリーナロック（E Harmonic Minor） */
function buildWorld1Boss(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];

  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 16;
    // Bar 1: Em
    notes.push(n(o + 0, 4, 0, 0, 0.9, { rightHand: 'I', technique: 'accent', label: 'Em' }));
    notes.push(n(o + 1, 4, 0, 0, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 2, 4, 0, 0, 0.9, { rightHand: 'I' }));
    notes.push(n(o + 3, 4, 0, 0, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 3.5, 4, 0, 0, 0.45, { rightHand: 'I' }));

    // Bar 2: Am
    notes.push(n(o + 4, 3, 0, 0, 0.9, { rightHand: 'M', technique: 'accent', label: 'Am' }));
    notes.push(n(o + 5, 3, 0, 0, 0.9, { rightHand: 'I' }));
    notes.push(n(o + 6, 3, 0, 0, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 7, 3, 0, 0, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 7.5, 3, 0, 0, 0.45, { rightHand: 'M' }));

    // Bar 3: D -> B7/A (A開放の上でB7が妖しく響く！)
    notes.push(n(o + 8, 2, 0, 0, 0.9, { rightHand: 'I', technique: 'accent', label: 'D' }));
    notes.push(n(o + 9, 2, 0, 0, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 10, 3, 0, 0, 0.9, { rightHand: 'I', label: 'B7/A' }));
    notes.push(n(o + 11, 3, 0, 0, 0.9, { rightHand: 'M' }));

    // Bar 4: Em キメ！
    notes.push(n(o + 12, 4, 0, 0, 0.85, { rightHand: 'I', technique: 'accent', label: 'Em!' }));
    notes.push(n(o + 13, 4, 0, 0, 0.35, { rightHand: 'M', technique: 'mute', label: '止!' }));
    notes.push(n(o + 14, 4, 0, 0, 0.9, { rightHand: 'I' }));
    notes.push(n(o + 15, 4, 0, 0, 0.9, { rightHand: 'M' }));

    chords.push(ch(o + 0, 1.8, 'Em', 'E5', 'metal-chug'));
    chords.push(ch(o + 2, 1.8, 'Em', 'Em', 'harpsichord'));
    chords.push(ch(o + 4, 1.8, 'Am', 'A5', 'metal-chug'));
    chords.push(ch(o + 6, 1.8, 'Am', 'Am', 'harpsichord'));
    chords.push(ch(o + 8, 1.9, 'D', 'D', 'harpsichord'));
    chords.push(ch(o + 10, 1.9, 'B7/A', 'B7', 'harpsichord'));
    chords.push(ch(o + 12, 0.75, 'Em', 'E5', 'power'));
    chords.push(ch(o + 14, 1.9, 'Em', 'E5', 'power'));

    if (rep === 0) {
      // 前半テーマ：叙情的なバロック・マイナーメロディ
      leadGuitar.push(
        g(o + 0, 76, 0.75), // E5
        g(o + 0.75, 79, 0.25), // G5
        g(o + 1, 78, 0.5), // F#5
        g(o + 1.5, 76, 0.5), // E5
        g(o + 2, 75, 0.75), // D#5 (ハーモニックマイナーの美学！)
        g(o + 2.75, 76, 0.25),
        g(o + 3, 78, 0.5),
        g(o + 3.5, 79, 0.5),
        // Am
        g(o + 4, 81, 1.0), // A5
        ...run(o + 5, [84, 83, 81, 79], 0.25, 0.96),
        g(o + 6, 76, 1.0),
        ...run(o + 7, [76, 78, 79, 81], 0.25, 0.95),
        // D -> B7/A
        g(o + 8, 78, 0.75),
        g(o + 8.75, 81, 0.25),
        g(o + 9, 86, 0.95),
        ...run(o + 10, [83, 81, 79, 78, 75, 78, 81, 83], 0.25, 0.98), // B7 バロック装飾！
        // Em キメ
        g(o + 12, 88, 0.75), // High E6!
        g(o + 14, 79, 0.75),
        g(o + 14.75, 78, 0.25),
        g(o + 15, 76, 0.95)
      );
    } else {
      // 後半クライマックス：高速アルペジオで駆け上がる！
      leadGuitar.push(
        ...run(o + 0, [76, 79, 83, 79, 76, 79, 83, 88], 0.25, 0.98),
        g(o + 2, 86, 0.5),
        g(o + 2.5, 84, 0.5),
        g(o + 3, 83, 1.0),
        // Am
        ...run(o + 4, [81, 84, 88, 84, 81, 84, 88, 86], 0.25, 0.98),
        g(o + 6, 84, 0.5),
        g(o + 6.5, 83, 0.5),
        g(o + 7, 81, 1.0),
        // D -> B7/A ハーモニックマイナー駆け上がり
        ...run(o + 8, [78, 81, 86, 81, 78, 81, 86, 84], 0.25, 0.98),
        ...run(o + 10, [83, 81, 79, 78, 75, 78, 83, 87], 0.25, 1.0), // D#6まで！
        // Em フィニッシュ！
        g(o + 12, 88, 0.8),
        g(o + 14, 88, 1.9)
      );
    }
  }
  return { notes, chords, leadGuitar };
}

// =========================================================================
// WORLD 2：左手デビュー＆実践TAB譜（ダークメタル・アニソン王道・丸サシティポップ！）
// =========================================================================

/** W2-1: ダーク・フリジアン・リフ（0-1-2-3 がそのままヘヴィなロックになる！） */
function buildWorld2FirstFrets(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const slow: [number, FingerNumber, string][] = [
    [0, 0, 'E5'],
    [1, 1, 'F5'],
    [2, 2, 'F#dim'],
    [3, 3, 'G5'],
  ];
  slow.forEach(([fret, finger, label], i) => {
    notes.push(n(i * 2, 4, fret, finger, 1.7, { rightHand: i % 2 === 0 ? 'I' : 'M', label }));
  });
  const walk: [number, FingerNumber][] = [
    [0, 0],
    [1, 1],
    [2, 2],
    [3, 3],
    [3, 3],
    [2, 2],
    [1, 1],
    [0, 0],
  ];
  walk.forEach(([fret, finger], i) => {
    notes.push(n(8 + i, 4, fret, finger, 0.85, { rightHand: i % 2 === 0 ? 'I' : 'M' }));
  });
  const chords: ChordEvent[] = [
    ch(0, 1.8, 'E5', 'E5', 'metal-chug'),
    ch(2, 1.8, 'F5', 'F5', 'metal-chug'),
    ch(4, 1.8, 'F#dim', 'Fsdim7', 'harpsichord'),
    ch(6, 1.8, 'G5', 'G5', 'metal-chug'),
    ch(8, 1.8, 'E5→F', 'E5', 'metal-chug'),
    ch(10, 1.8, 'F#→G', 'G5', 'metal-chug'),
    ch(12, 1.8, 'G→F#', 'Fsdim7', 'harpsichord'),
    ch(14, 1.9, 'F→E5', 'E5', 'power'),
  ];
  const leadGuitar: GuitarNoteEvent[] = [
    g(0, 76, 1.5),
    g(2, 77, 1.5),
    g(4, 78, 0.75),
    g(4.75, 81, 0.75),
    g(6, 79, 1.6),
    ...run(8, [76, 79, 77, 81, 78, 81, 79, 83], 0.5, 0.94),
    ...run(12, [83, 79, 81, 78, 77, 76, 75, 76], 0.5, 0.96),
  ];
  return { notes, chords, leadGuitar };
}

/** W2-2: クロマチック・ウォームアップ（心地よいグルーヴに乗せて1-2-3-4） */
function buildWorld2Chromatic(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const strings: BassStringNumber[] = [4, 3, 2, 1];
  strings.forEach((str, sIdx) => {
    ([1, 2, 3, 4] as const).forEach((fret, fIdx) => {
      const beat = sIdx * 4 + fIdx;
      notes.push(
        n(beat, str, fret, fret, 0.85, {
          rightHand: beat % 2 === 0 ? 'I' : 'M',
        })
      );
    });
  });
  return { notes, chords: [], leadGuitar: [] };
}

/** W2-3: アニソン王道ムーブ（Key: B Minor — Gmaj7 → A6 → Bm7 → F#m7！） */
function buildWorld2StringCrossing(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];

  // 4弦3F(G) → 4弦5F(A) → 3弦2F(B) → 4弦2F(F#) の超定番J-ROCKムーブ！
  const pattern: { s: BassStringNumber; f: number; finger: FingerNumber; label: string }[] = [
    { s: 4, f: 3, finger: 2, label: 'Gmaj7' },
    { s: 4, f: 3, finger: 2, label: '' },
    { s: 4, f: 5, finger: 4, label: 'A6' },
    { s: 4, f: 5, finger: 4, label: '' },
    { s: 3, f: 2, finger: 1, label: 'Bm7' },
    { s: 3, f: 2, finger: 1, label: '' },
    { s: 4, f: 2, finger: 1, label: 'F#m7' },
    { s: 4, f: 2, finger: 1, label: '' },
  ];

  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 8;
    pattern.forEach((p, idx) => {
      notes.push(
        n(o + idx, p.s, p.f, p.finger, 0.85, {
          rightHand: idx % 2 === 0 ? 'I' : 'M',
          technique: idx % 2 === 0 ? 'accent' : 'normal',
          label: p.label || undefined,
        })
      );
    });

    chords.push(ch(o + 0, 1.9, 'Gmaj7', 'Gmaj7', 'power'));
    chords.push(ch(o + 2, 1.9, 'A6', 'A6', 'power'));
    chords.push(ch(o + 4, 1.9, 'Bm7', 'Bm7', 'power'));
    chords.push(ch(o + 6, 1.9, 'F#m7', 'Fsm7', 'power'));

    // 胸アツなアニソンOP風ギターリード！
    leadGuitar.push(
      g(o + 0, 78, 0.75), // F#5
      g(o + 0.75, 76, 0.25), // E5
      g(o + 1, 74, 0.5), // D5
      g(o + 1.5, 76, 0.5), // E5
      g(o + 2, 76, 0.75), // E5
      g(o + 2.75, 78, 0.25), // F#5
      g(o + 3, 81, 0.95), // A5!
      g(o + 4, 83, 0.75), // B5!
      g(o + 4.75, 81, 0.25),
      g(o + 5, 78, 0.5),
      g(o + 5.5, 74, 0.5),
      g(o + 6, rep === 1 ? 85 : 76, 0.75), // C#6 / E5
      g(o + 6.75, rep === 1 ? 83 : 78, 0.25),
      g(o + 7, rep === 1 ? 81 : 73, 0.95)
    );
  }
  return { notes, chords, leadGuitar };
}

/** W2-tab: 実践TAB譜マスター「蒼天のディストーション」（Key: F#m / A Major — 王道J-POP進行！） */
function buildWorld2TabMaster(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];

  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 16;
    // Bar 1: Dmaj7 (3弦5F)
    notes.push(n(o + 0, 3, 5, 3, 0.9, { rightHand: 'I', technique: 'accent', label: 'Dmaj7' }));
    notes.push(n(o + 1, 3, 5, 3, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 2, 3, 5, 3, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 2.5, 3, 5, 3, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 3, 3, 5, 3, 0.9, { rightHand: 'I' }));

    // Bar 2: E6 (3弦7F → 4Fへ降りる準備)
    notes.push(n(o + 4, 3, 7, 4, 0.9, { rightHand: 'M', technique: 'accent', label: 'E6' }));
    notes.push(n(o + 5, 3, 7, 4, 0.9, { rightHand: 'I' }));
    notes.push(n(o + 6, 3, 7, 4, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 6.5, 3, 7, 4, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 7, 3, 5, 2, 0.9, { rightHand: 'M' }));

    // Bar 3: C#m7 (3弦4F)
    notes.push(n(o + 8, 3, 4, 2, 0.9, { rightHand: 'I', technique: 'accent', label: 'C#m7' }));
    notes.push(n(o + 9, 3, 4, 2, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 10, 3, 4, 2, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 10.5, 3, 4, 2, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 11, 4, 4, 3, 0.9, { rightHand: 'I', label: 'G#' }));

    // Bar 4: F#m7 (4弦2F → E経過でDへ！)
    notes.push(n(o + 12, 4, 2, 1, 0.9, { rightHand: 'M', technique: 'accent', label: 'F#m7' }));
    notes.push(n(o + 13, 4, 2, 1, 0.9, { rightHand: 'I' }));
    notes.push(n(o + 14, 4, 2, 1, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 15, 4, 5, 4, 0.9, { rightHand: 'I', label: 'A' }));

    chords.push(ch(o + 0, 1.9, 'Dmaj7', 'Dmaj7', 'strum'));
    chords.push(ch(o + 2, 1.9, 'Dmaj7', 'Dmaj7', 'synth-brass'));
    chords.push(ch(o + 4, 1.9, 'E6', 'E6', 'strum'));
    chords.push(ch(o + 6, 1.9, 'E6', 'E6', 'synth-brass'));
    chords.push(ch(o + 8, 1.9, 'C#m7', 'Csm7', 'strum'));
    chords.push(ch(o + 10, 1.9, 'C#m7', 'Csm7', 'synth-brass'));
    chords.push(ch(o + 12, 2.9, 'F#m7', 'Fsm7', 'strum'));
    chords.push(ch(o + 15, 0.9, 'A', 'A', 'power'));

    // YOASOBI / 結束バンド級のキラキラ疾走サビメロ！
    leadGuitar.push(
      // Dmaj7
      g(o + 0, 73, 0.5), // C#5
      g(o + 0.5, 76, 0.5), // E5
      g(o + 1, 81, 0.75), // A5
      g(o + 1.75, 80, 0.25), // G#5
      g(o + 2, 78, 0.5), // F#5
      g(o + 2.5, 76, 0.5), // E5
      g(o + 3, 73, 0.95), // C#5
      // E6
      g(o + 4, 71, 0.5), // B4
      g(o + 4.5, 76, 0.5), // E5
      g(o + 5, 80, 0.75), // G#5
      g(o + 5.75, 78, 0.25), // F#5
      g(o + 6, 76, 0.5),
      g(o + 6.5, 73, 0.5),
      g(o + 7, 71, 0.95),
      // C#m7
      g(o + 8, 76, 0.75), // E5
      g(o + 8.75, 78, 0.25), // F#5
      g(o + 9, 80, 0.5), // G#5
      g(o + 9.5, 83, 0.5), // B5
      g(o + 10, 81, 0.75), // A5
      g(o + 10.75, 80, 0.25),
      g(o + 11, 78, 0.95),
      // F#m7
      g(o + 12, 78, 0.75), // F#5
      g(o + 12.75, 81, 0.25), // A5
      g(o + 13, 85, 0.75), // C#6!
      g(o + 13.75, 83, 0.25), // B5
      g(o + 14, rep === 1 ? 85 : 81, 1.8)
    );
  }
  return { notes, chords, leadGuitar };
}

/** W2-4【WORLD 2 ボス】: Midnight Expressway '84（丸サ進行シティポップ！ Key: Cm / Eb） */
function buildWorld2Boss(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];

  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 16;
    // Bar 1: Abmaj7 (4弦4F)
    notes.push(n(o + 0, 4, 4, 2, 0.9, { rightHand: 'I', technique: 'accent', label: 'A♭M7' }));
    notes.push(n(o + 1, 4, 4, 2, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 2, 4, 4, 2, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 2.5, 4, 4, 2, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 3, 4, 4, 2, 0.9, { rightHand: 'I' }));

    // Bar 2: G7#5 (4弦3F → B経過音へ)
    notes.push(n(o + 4, 4, 3, 1, 0.9, { rightHand: 'M', technique: 'accent', label: 'G7#5' }));
    notes.push(n(o + 5, 4, 3, 1, 0.9, { rightHand: 'I' }));
    notes.push(n(o + 6, 4, 3, 1, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 7, 3, 2, 1, 0.9, { rightHand: 'I', label: 'B' }));

    // Bar 3: Cm9 (3弦3F → G経過)
    notes.push(n(o + 8, 3, 3, 2, 0.9, { rightHand: 'I', technique: 'accent', label: 'Cm9' }));
    notes.push(n(o + 9, 3, 3, 2, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 10, 3, 3, 2, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 10.5, 3, 3, 2, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 11, 4, 3, 1, 0.9, { rightHand: 'I', label: 'G' }));

    // Bar 4: Bbm7 → Eb13 (3弦1F → 3弦6F！王道丸サ・ターンアラウンド！)
    notes.push(n(o + 12, 3, 1, 1, 0.9, { rightHand: 'M', technique: 'accent', label: 'B♭m7' }));
    notes.push(n(o + 13, 3, 1, 1, 0.9, { rightHand: 'I' }));
    notes.push(n(o + 14, 3, 6, 4, 0.9, { rightHand: 'M', technique: 'accent', label: 'E♭13' }));
    notes.push(n(o + 15, 3, 6, 4, 0.9, { rightHand: 'I' }));

    chords.push(ch(o + 0, 1.9, 'A♭M7', 'Abmaj7', 'rhodes'));
    chords.push(ch(o + 2.5, 0.35, 'A♭M7', 'Abmaj7', 'funk-stab'));
    chords.push(ch(o + 4, 1.9, 'G7#5', 'G7s5', 'rhodes'));
    chords.push(ch(o + 6.5, 0.35, 'G7#5', 'G7s5', 'funk-stab'));
    chords.push(ch(o + 8, 1.9, 'Cm9', 'Cm9', 'rhodes'));
    chords.push(ch(o + 10.5, 0.35, 'Cm9', 'Cm9', 'funk-stab'));
    chords.push(ch(o + 12, 1.85, 'B♭m7', 'Bbm7', 'rhodes'));
    chords.push(ch(o + 14, 1.85, 'E♭13', 'Eb13', 'synth-brass'));

    // 艶やかで中毒性MAXの東京シティポップ・メロディ！
    leadGuitar.push(
      // Abmaj7
      g(o + 0.5, 79, 0.75), // G5 (maj7!)
      g(o + 1.25, 77, 0.25), // F5
      g(o + 1.5, 75, 0.5), // Eb5
      g(o + 2, 74, 0.5), // D5
      g(o + 2.5, 75, 0.5), // Eb5
      g(o + 3, 79, 0.9), // G5
      // G7#5 (オルタードの色気！)
      g(o + 4, 75, 0.5), // D#5 (#5!)
      g(o + 4.5, 74, 0.5), // D5
      g(o + 5, 71, 0.75), // B4
      g(o + 5.75, 74, 0.25),
      g(o + 6, 77, 0.75), // F5
      g(o + 6.75, 75, 0.25),
      g(o + 7, 74, 0.9),
      // Cm9
      g(o + 8, 74, 0.75), // D5 (9th!)
      g(o + 8.75, 75, 0.25), // Eb5
      g(o + 9, 79, 0.75), // G5
      g(o + 9.75, 82, 0.25), // Bb5
      g(o + 10, 79, 0.5),
      g(o + 10.5, 75, 0.5),
      g(o + 11, 74, 0.8),
      // Bbm7 -> Eb13
      g(o + 12, 77, 0.75), // F5
      g(o + 12.75, 75, 0.25),
      g(o + 13, 73, 0.75), // Db5
      g(o + 14, rep === 1 ? 82 : 79, 0.75), // Bb5 / G5
      g(o + 14.75, rep === 1 ? 79 : 77, 0.25),
      g(o + 15, rep === 1 ? 75 : 74, 0.95)
    );
  }
  return { notes, chords, leadGuitar };
}

// =========================================================================
// WORLD 3：ネオクラシカル速弾き・渋谷ファンク・80sディスコ・五線譜・Yngwieボス！
// =========================================================================

/** W3-1: Fury of the Paganini（Yngwie Malmsteen風 Dハーモニックマイナー疾走8ビート！） */
function buildWorld3EighthRock(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const chordDefs: {
    s: BassStringNumber;
    f: number;
    finger: FingerNumber;
    label: string;
    powerKey: keyof typeof CHORD_VOICINGS;
    harpKey: keyof typeof CHORD_VOICINGS;
  }[] = [
    { s: 3, f: 5, finger: 3, label: 'Dm', powerKey: 'D5', harpKey: 'Dm' },
    { s: 3, f: 1, finger: 1, label: 'B♭', powerKey: 'Bb5', harpKey: 'Bbmaj7' },
    { s: 4, f: 3, finger: 2, label: 'Gm', powerKey: 'G5', harpKey: 'Gm' },
    { s: 3, f: 0, finger: 0, label: 'A7♭9', powerKey: 'A5', harpKey: 'A7b9' },
  ];

  chordDefs.forEach((c, barIdx) => {
    const base = barIdx * 4;
    chords.push(ch(base, 0.9, c.label, c.powerKey, 'metal-chug'));
    chords.push(ch(base + 1, 0.9, c.label, c.powerKey, 'metal-chug'));
    chords.push(ch(base + 2, 1.9, c.label, c.harpKey, 'harpsichord'));
    for (let eighth = 0; eighth < 8; eighth++) {
      notes.push(
        n(base + eighth * 0.5, c.s, c.f, c.finger, 0.44, {
          rightHand: eighth % 2 === 0 ? 'I' : 'M',
          technique: eighth === 0 ? 'accent' : 'normal',
          label: eighth === 0 ? c.label : undefined,
        })
      );
    }
  });

  // パガニーニ × イングヴェイ！Dハーモニックマイナー16分シュレッド＆ディミニッシュ・スウィープ！
  const leadGuitar: GuitarNoteEvent[] = [
    // Bar 1 (Dm): バロック・ペダルポイント・アルペジオ！
    ...run(0, [74, 77, 81, 86, 85, 81, 77, 76, 74, 76, 77, 81, 86, 84, 82, 81], 0.25, 0.98),
    // Bar 2 (Bb): 壮大な下降シーケンス
    g(4, 82, 0.5), // Bb5
    g(4.5, 81, 0.5), // A5
    ...run(5, [79, 77, 76, 74, 77, 81, 82, 81, 79, 77, 76, 74], 0.25, 0.96),
    // Bar 3 (Gm): 情熱のバロック・ターン
    ...run(8, [79, 82, 86, 82, 79, 77, 76, 74, 79, 81, 82, 86, 84, 82, 81, 79], 0.25, 0.96),
    // Bar 4 (A7b9): 伝家の宝刀ディミニッシュ・スウィープ (C#-E-G-Bb-C#-E-D)！
    ...run(12, [73, 76, 79, 82, 85, 82, 79, 76, 73, 76, 79, 82, 85, 88], 0.25, 1.0),
    g(15.5, 86, 0.5), // High D6!
  ];

  return { notes, chords, leadGuitar };
}

/** W3-2: Neon Shibuya Groove（Key: F#m — 休符にカッティングが刺さる東京ファンク！） */
function buildWorld3FunkRests(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];

  for (let bar = 0; bar < 4; bar++) {
    const b = bar * 4;
    if (bar % 2 === 0) {
      // Bar 1 & 3: F#m9 (4弦2F → 4弦5F Aへ跳ねる)
      notes.push(n(b + 0, 4, 2, 1, 0.55, { rightHand: 'I', technique: 'accent', label: 'F#m9' }));
      notes.push(n(b + 1, 4, 2, 1, 0.55, { rightHand: 'M' }));
      notes.push(n(b + 2, 4, 2, 1, 0.55, { rightHand: 'I' }));
      notes.push(n(b + 3.0, 4, 2, 1, 0.4, { rightHand: 'M' }));
      notes.push(n(b + 3.5, 4, 5, 4, 0.4, { rightHand: 'I', label: 'A' }));

      chords.push(ch(b + 0.5, 0.25, 'F#m9', 'Fsm9', 'funk-stab'));
      chords.push(ch(b + 1.5, 0.25, 'F#m9', 'Fsm9', 'funk-stab'));
      chords.push(ch(b + 2.5, 0.25, 'F#m9', 'Fsm9', 'funk-stab'));
      leadGuitar.push(
        g(b + 0.5, 76, 0.3),
        g(b + 1.5, 78, 0.3),
        g(b + 2.5, 80, 0.3), // G#5 (9th!)
        g(b + 2.75, 78, 0.25),
        g(b + 3.5, 81, 0.4)
      );
    } else {
      // Bar 2 & 4: B13 -> Dmaj7 -> C#7#9 キメ！
      notes.push(n(b + 0, 3, 2, 1, 0.65, { rightHand: 'M', technique: 'accent', label: 'B13' }));
      notes.push(n(b + 1.5, 3, 5, 4, 0.45, { rightHand: 'I', label: 'D' }));
      notes.push(n(b + 2, 3, 4, 3, 0.75, { rightHand: 'M', label: 'C#7' }));
      notes.push(n(b + 3, 4, 2, 1, 0.35, { rightHand: 'I', technique: 'mute', label: 'ッ!' }));

      chords.push(ch(b + 0, 0.4, 'B13', 'B13', 'rhodes'));
      chords.push(ch(b + 1, 0.25, 'B13', 'B13', 'funk-stab'));
      chords.push(ch(b + 2, 0.5, 'C#7#9', 'Cs7s9', 'synth-brass'));
      leadGuitar.push(
        g(b + 0, 80, 0.45),
        g(b + 1.5, 81, 0.4),
        g(b + 2, 83, 0.3), // B5
        g(b + 2.5, 80, 0.35)
      );
    }
  }
  return { notes, chords, leadGuitar };
}

/** W3-3: Plastic Starlight（80s シティポップ・オクターブディスコ — Key: Cm / Eb！） */
function buildWorld3Octave(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const bars: {
    lowStr: BassStringNumber;
    lowFret: number;
    highStr: BassStringNumber;
    highFret: number;
    label: string;
    chord: string;
    voicing: keyof typeof CHORD_VOICINGS;
  }[] = [
    { lowStr: 4, lowFret: 1, highStr: 2, highFret: 3, label: 'Fm9', chord: 'Fm9', voicing: 'Fm9' },
    { lowStr: 3, lowFret: 1, highStr: 1, highFret: 3, label: 'B♭13', chord: 'B♭13', voicing: 'Bb13' },
    { lowStr: 4, lowFret: 4, highStr: 2, highFret: 6, label: 'A♭M7', chord: 'A♭M7', voicing: 'Abmaj7' },
    { lowStr: 4, lowFret: 3, highStr: 2, highFret: 5, label: 'G7#5', chord: 'G7#5', voicing: 'G7s5' },
  ];

  bars.forEach((r, barIdx) => {
    const b = barIdx * 4;
    chords.push(ch(b + 0, 1.8, r.chord, r.voicing, 'rhodes'));
    chords.push(ch(b + 0.5, 0.28, r.chord, r.voicing, 'funk-stab'));
    chords.push(ch(b + 2.5, 0.28, r.chord, r.voicing, 'funk-stab'));
    chords.push(ch(b + 3.5, 0.28, r.chord, r.voicing, 'funk-stab'));
    for (let step = 0; step < 4; step++) {
      notes.push(
        n(b + step, r.lowStr, r.lowFret, 1, 0.42, {
          rightHand: 'I',
          technique: step === 0 ? 'accent' : 'normal',
          label: step === 0 ? `${r.label} Oct` : undefined,
        })
      );
      notes.push(
        n(b + step + 0.5, r.highStr, r.highFret, 4, 0.42, {
          rightHand: 'M',
        })
      );
    }
  });

  // キラキラ踊れる80s竹内まりや・山下達郎系ディスコ・リード！
  const leadGuitar: GuitarNoteEvent[] = [
    // Fm9
    g(0, 79, 0.45), // G5 (9th!)
    g(0.5, 80, 0.45), // Ab5
    g(1, 84, 0.75), // C6
    g(1.75, 82, 0.25), // Bb5
    g(2, 80, 0.5),
    g(2.5, 79, 0.5),
    g(3, 77, 0.9),
    // Bb13
    g(4, 79, 0.5), // G5 (13th!)
    g(4.5, 77, 0.5),
    g(5, 74, 0.75), // D5
    g(5.75, 75, 0.25), // Eb5
    g(6, 77, 0.5),
    g(6.5, 79, 0.5),
    g(7, 82, 0.9),
    // Abmaj7
    g(8, 79, 0.75), // G5 (maj7!)
    g(8.75, 80, 0.25),
    g(9, 84, 0.5),
    g(9.5, 82, 0.5),
    g(10, 79, 0.75),
    g(10.75, 77, 0.25),
    g(11, 75, 0.9),
    // G7#5 クライマックス上昇！
    g(12, 74, 0.5),
    g(12.5, 75, 0.5), // #5!
    g(13, 77, 0.5),
    g(13.5, 79, 0.5),
    g(14, 83, 0.75), // B5
    g(14.75, 84, 1.15), // C6!
  ];

  return { notes, chords, leadGuitar };
}

/** W3-staff: 五線譜デビュー「星屑のメロディ」（Key: B♭ Major / G Minor — 感動系J-POP！） */
function buildWorld3StaffDebut(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];

  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 16;
    // Bar 1: Ebmaj7（Eb→G→Bb→G 五線譜の綺麗な階段！）
    notes.push(n(o + 0, 3, 6, 4, 0.9, { rightHand: 'I', technique: 'accent', label: 'E♭M7' }));
    notes.push(n(o + 1, 2, 5, 2, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 2, 1, 3, 1, 0.9, { rightHand: 'I' }));
    notes.push(n(o + 3, 2, 5, 2, 0.9, { rightHand: 'M' }));

    // Bar 2: F6（F→A→C→A）
    notes.push(n(o + 4, 2, 3, 1, 0.9, { rightHand: 'I', technique: 'accent', label: 'F6' }));
    notes.push(n(o + 5, 1, 2, 1, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 6, 1, 5, 4, 0.9, { rightHand: 'I' }));
    notes.push(n(o + 7, 1, 2, 1, 0.9, { rightHand: 'M' }));

    // Bar 3: Dm7 → Gm7（D→F→G→Bb）
    notes.push(n(o + 8, 2, 0, 0, 0.9, { rightHand: 'I', technique: 'accent', label: 'Dm7' }));
    notes.push(n(o + 9, 2, 3, 3, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 10, 4, 3, 2, 0.9, { rightHand: 'I', label: 'Gm7' }));
    notes.push(n(o + 11, 3, 1, 1, 0.9, { rightHand: 'M' }));

    // Bar 4: Cm7 → F7（C→G→F→F→Bbへ帰還）
    notes.push(n(o + 12, 3, 3, 3, 0.9, { rightHand: 'I', technique: 'accent', label: 'Cm7' }));
    notes.push(n(o + 13, 2, 5, 4, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 14, 2, 3, 2, 0.45, { rightHand: 'I', label: 'F7' }));
    notes.push(n(o + 14.5, 2, 3, 2, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 15, 3, 1, 1, 0.9, { rightHand: 'I', label: 'B♭' }));

    chords.push(ch(o + 0, 3.8, 'E♭M7', 'Ebmaj7', 'rhodes'));
    chords.push(ch(o + 4, 3.8, 'F6', 'F6', 'rhodes'));
    chords.push(ch(o + 8, 1.9, 'Dm7', 'Dm7', 'rhodes'));
    chords.push(ch(o + 10, 1.9, 'Gm7', 'Gm7', 'rhodes'));
    chords.push(ch(o + 12, 1.9, 'Cm7', 'Cm7', 'rhodes'));
    chords.push(ch(o + 14, 1.9, 'F7', 'F7', 'synth-brass'));

    // 胸に刺さるJ-POPバラード〜ポップス名曲風メロディ！
    leadGuitar.push(
      // Ebmaj7
      g(o + 0, 77, 0.75), // F5
      g(o + 0.75, 79, 0.25), // G5
      g(o + 1, 82, 1.0), // Bb5
      g(o + 2, 81, 0.5), // A5
      g(o + 2.5, 79, 0.5), // G5
      g(o + 3, 74, 0.95), // D5 (maj7!)
      // F6
      g(o + 4, 77, 0.75), // F5
      g(o + 4.75, 79, 0.25),
      g(o + 5, 81, 1.0), // A5
      g(o + 6, 84, 0.75), // C6
      g(o + 6.75, 82, 0.25),
      g(o + 7, 81, 0.95),
      // Dm7 -> Gm7
      g(o + 8, 81, 0.5),
      g(o + 8.5, 79, 0.5),
      g(o + 9, 77, 0.95),
      g(o + 10, 79, 0.75),
      g(o + 10.75, 82, 0.25),
      g(o + 11, 86, 0.95), // D6!
      // Cm7 -> F7
      g(o + 12, 84, 0.75), // C6
      g(o + 12.75, 82, 0.25),
      g(o + 13, 79, 0.9),
      g(o + 14, rep === 1 ? 81 : 77, 0.9),
      g(o + 15, rep === 1 ? 82 : 79, 0.95)
    );
  }
  return { notes, chords, leadGuitar };
}

/** W3-4【WORLD 3 ボス】: Trilogy of Fire — Yngwie風ネオクラシカル・メタル＆バロック・ユニゾン！ */
function buildWorld3FinalBoss(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];

  // === Aセクション（Bar 1-4）: Em → D → Cmaj7 → B7（王道バロック下降クリシェ！） ===
  // Bar 1: Em（キレのあるメタル8ビート＋呼吸休符）
  notes.push(n(0, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em' }));
  notes.push(n(0.5, 4, 0, 0, 0.45, { rightHand: 'M' }));
  notes.push(n(1, 4, 0, 0, 0.55, { rightHand: 'I' }));
  notes.push(n(2, 4, 0, 0, 0.45, { rightHand: 'M' }));
  notes.push(n(2.5, 4, 0, 0, 0.45, { rightHand: 'I' }));
  notes.push(n(3, 4, 2, 1, 0.45, { rightHand: 'M', label: 'F#' }));
  notes.push(n(3.5, 4, 3, 2, 0.45, { rightHand: 'I', label: 'G' }));

  // Bar 2: D (3弦5F)
  notes.push(n(4, 3, 5, 4, 0.45, { rightHand: 'I', technique: 'accent', label: 'D' }));
  notes.push(n(4.5, 3, 5, 4, 0.45, { rightHand: 'M' }));
  notes.push(n(5, 3, 5, 4, 0.55, { rightHand: 'I' }));
  notes.push(n(6, 3, 5, 4, 0.45, { rightHand: 'M' }));
  notes.push(n(6.5, 3, 5, 4, 0.45, { rightHand: 'I' }));
  notes.push(n(7, 3, 5, 4, 0.45, { rightHand: 'M' }));
  notes.push(n(7.5, 3, 5, 4, 0.45, { rightHand: 'I' }));

  // Bar 3: Cmaj7（オクターブで疾走！）
  notes.push(n(8, 3, 3, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'C Oct' }));
  notes.push(n(8.5, 1, 5, 4, 0.45, { rightHand: 'M' }));
  notes.push(n(9, 3, 3, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(9.5, 1, 5, 4, 0.45, { rightHand: 'M' }));
  notes.push(n(10, 3, 3, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(10.5, 1, 5, 4, 0.45, { rightHand: 'M' }));
  notes.push(n(11, 3, 3, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(11.5, 3, 3, 1, 0.45, { rightHand: 'M' }));

  // Bar 4: B7（ハーモニックマイナーの緊張感爆発！）
  notes.push(n(12, 3, 2, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'B7' }));
  notes.push(n(12.5, 3, 2, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(13, 3, 2, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(13.5, 3, 2, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(14, 3, 2, 1, 0.85, { rightHand: 'I' }));
  notes.push(n(15, 3, 6, 4, 0.45, { rightHand: 'M', label: 'D#' }));
  notes.push(n(15.5, 3, 2, 1, 0.45, { rightHand: 'I', label: 'B' }));

  // === Bセクション（Bar 5-8）: Am → Em/G → F#m7b5 → B7 → ★バロック・ユニゾンリフ！ ===
  // Bar 5: Am オクターブ疾走
  notes.push(n(16, 3, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Am' }));
  notes.push(n(16.5, 1, 2, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(17, 3, 0, 0, 0.45, { rightHand: 'I' }));
  notes.push(n(17.5, 1, 2, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(18, 4, 3, 2, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em/G' }));
  notes.push(n(18.5, 4, 3, 2, 0.45, { rightHand: 'M' }));
  notes.push(n(19, 4, 3, 2, 0.45, { rightHand: 'I' }));
  notes.push(n(19.5, 4, 3, 2, 0.45, { rightHand: 'M' }));

  // Bar 6: F#m7b5 -> B7
  notes.push(n(20, 4, 2, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'F#m7♭5' }));
  notes.push(n(20.5, 4, 2, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(21, 4, 2, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(21.5, 4, 2, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(22, 3, 2, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'B7' }));
  notes.push(n(22.5, 3, 2, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(23, 3, 2, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(23.5, 3, 2, 1, 0.45, { rightHand: 'M' }));

  // Bar 7: ★Yngwie風 Eハーモニックマイナー完全ユニゾンリフ！（E-F#-G-A | B-C-D#-E）
  notes.push(n(24, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'UNISON!' }));
  notes.push(n(24.5, 4, 2, 1, 0.45, { rightHand: 'M', label: 'F#' }));
  notes.push(n(25, 4, 3, 2, 0.45, { rightHand: 'I', label: 'G' }));
  notes.push(n(25.5, 4, 5, 4, 0.45, { rightHand: 'M', label: 'A' }));
  notes.push(n(26, 3, 2, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'B' }));
  notes.push(n(26.5, 3, 3, 2, 0.45, { rightHand: 'M', label: 'C' }));
  notes.push(n(27, 3, 6, 4, 0.45, { rightHand: 'I', label: 'D#!' }));
  notes.push(n(27.5, 3, 7, 4, 0.45, { rightHand: 'M', label: 'E!' }));

  // Bar 8: バンド全員で決めるネオクラシカル・フィニッシュ！
  notes.push(n(28, 4, 0, 0, 0.55, { rightHand: 'I', technique: 'accent', label: 'Em!' }));
  notes.push(n(29, 4, 0, 0, 0.35, { rightHand: 'M', technique: 'mute', label: 'ッ!' }));
  notes.push(n(30, 4, 0, 0, 1.8, { rightHand: 'I', technique: 'accent', label: 'FINISH!' }));

  const chords: ChordEvent[] = [
    ch(0, 1.8, 'Em', 'E5', 'metal-chug'),
    ch(2, 1.8, 'Em', 'Em', 'harpsichord'),
    ch(4, 1.8, 'D', 'D5', 'metal-chug'),
    ch(6, 1.8, 'D', 'D', 'harpsichord'),
    ch(8, 1.8, 'C', 'C5', 'metal-chug'),
    ch(10, 1.8, 'Cmaj7', 'Cmaj7', 'harpsichord'),
    ch(12, 1.8, 'B7', 'B5', 'metal-chug'),
    ch(14, 1.8, 'B7', 'B7', 'harpsichord'),
    ch(16, 1.8, 'Am', 'Am', 'harpsichord'),
    ch(18, 1.8, 'Em/G', 'Em', 'harpsichord'),
    ch(20, 1.8, 'F#m7♭5', 'Fsm7b5', 'harpsichord'),
    ch(22, 1.8, 'B7', 'B7', 'harpsichord'),
    ch(24, 1.9, 'Em', 'E5', 'power'),
    ch(26, 1.9, 'B7', 'B7', 'harpsichord'),
    ch(28, 0.6, 'Em', 'E5', 'power'),
    ch(30, 1.9, 'Em', 'E5', 'power'),
  ];

  // 圧巻のイングヴェイ風バロック・リードギター＆7小節目完全ユニゾン！
  const leadGuitar: GuitarNoteEvent[] = [
    // Bar 1 (Em): 勇壮なバロック主題
    g(0, 76, 0.75), // E5
    g(0.75, 79, 0.25),
    g(1, 83, 0.75), // B5
    g(1.75, 81, 0.25),
    ...run(2, [79, 78, 76, 78, 79, 81, 83, 79], 0.25, 0.96),
    // Bar 2 (D): クラシック対位法下降
    g(4, 78, 0.75), // F#5
    g(4.75, 81, 0.25),
    g(5, 86, 0.75), // D6
    g(5.75, 83, 0.25),
    ...run(6, [81, 79, 78, 76, 78, 79, 81, 78], 0.25, 0.96),
    // Bar 3 (Cmaj7): 華麗なアルペジオ上昇
    ...run(8, [72, 76, 79, 83, 84, 83, 79, 76], 0.25, 0.98),
    g(10, 79, 0.5),
    g(10.5, 83, 0.5),
    g(11, 84, 0.95),
    // Bar 4 (B7): D#ディミニッシュ・スウィープ爆発！
    ...run(12, [75, 78, 81, 84, 87, 84, 81, 78, 75, 78, 81, 83, 87, 84, 83, 81], 0.25, 1.0),
    // Bar 5 (Am -> Em/G): 泣きのサビ高音シーケンス！
    g(16, 84, 0.75), // C6
    g(16.75, 83, 0.25),
    g(17, 81, 0.5),
    g(17.5, 84, 0.5),
    g(18, 83, 0.75), // B5
    g(18.75, 81, 0.25),
    g(19, 79, 0.5),
    g(19.5, 83, 0.5),
    // Bar 6 (F#m7b5 -> B7): クライマックスの溜め！
    ...run(20, [81, 79, 78, 76, 78, 81, 84, 81], 0.25, 0.98),
    ...run(22, [83, 81, 79, 78, 75, 78, 83, 87], 0.25, 1.0),
    // Bar 7 (★ベースと完全ユニゾンリフ！ E-F#-G-A | B-C-D#-E)
    g(24, 76, 0.44),
    g(24.5, 78, 0.44),
    g(25, 79, 0.44),
    g(25.5, 81, 0.44),
    g(26, 83, 0.44),
    g(26.5, 84, 0.44),
    g(27, 87, 0.44),
    g(27.5, 88, 0.44),
    // Bar 8 (キメ！)
    g(28, 88, 0.55),
    g(30, 88, 1.9),
  ];

  return { notes, chords, leadGuitar };
}

// =========================================================================
// WORLD 4：現代J-ROCK・メロウシティポップ・東京事変風・2段スコア・シンフォニックボス！
// =========================================================================

/** W4-1: 疾風クロニクル（Key: C# Minor — 結束バンド/LiSA系 現代J-ROCK ハンマリング＆プリング！） */
function buildWorld4HammerPull(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  // Bar 1: A -> B (4弦5F→7F H/P リフ)
  notes.push(n(0, 4, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'A' }));
  notes.push(n(0.5, 4, 7, 3, 0.9, { technique: 'hammer', label: 'H' }));
  notes.push(n(1.5, 4, 5, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(2, 4, 7, 1, 0.45, { rightHand: 'I', label: 'B' }));
  notes.push(n(2.5, 4, 9, 3, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(3, 4, 7, 1, 0.9, { technique: 'pull', label: 'P' }));

  // Bar 2: C#m7 -> G#m7 (3弦4F→6F H/P)
  notes.push(n(4, 3, 4, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'C#m7' }));
  notes.push(n(4.5, 3, 6, 3, 0.9, { technique: 'hammer', label: 'H' }));
  notes.push(n(5.5, 3, 4, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(6, 4, 4, 1, 0.45, { rightHand: 'I', label: 'G#m7' }));
  notes.push(n(6.5, 4, 7, 4, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(7, 4, 4, 1, 0.9, { technique: 'pull', label: 'P' }));

  // Bar 3: A -> B 駆け上がりハンマリング
  notes.push(n(8, 4, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'A' }));
  notes.push(n(8.5, 4, 5, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(9, 3, 4, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(9.5, 3, 6, 3, 0.85, { technique: 'hammer', label: 'H' }));
  notes.push(n(10.5, 2, 4, 1, 0.45, { rightHand: 'M', label: 'B' }));
  notes.push(n(11, 2, 6, 3, 0.85, { technique: 'hammer', label: 'H' }));

  // Bar 4: G#7 -> C#m プリング下降着地！
  notes.push(n(12, 2, 6, 3, 0.45, { rightHand: 'I', technique: 'accent', label: 'G#7' }));
  notes.push(n(12.5, 2, 4, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(13, 3, 6, 3, 0.45, { rightHand: 'M' }));
  notes.push(n(13.5, 3, 4, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(14, 4, 4, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(14.5, 3, 4, 1, 1.35, { rightHand: 'M', technique: 'accent', label: 'C#m!' }));

  const chords: ChordEvent[] = [
    ch(0, 1.9, 'A', 'A5', 'power'),
    ch(2, 1.9, 'B', 'B5', 'power'),
    ch(4, 1.9, 'C#m7', 'Cs5', 'power'),
    ch(6, 1.9, 'G#m7', 'Gsm7', 'strum'),
    ch(8, 1.9, 'A', 'A5', 'power'),
    ch(10, 1.9, 'B', 'B5', 'power'),
    ch(12, 1.9, 'G#7', 'Gs7', 'power'),
    ch(14.5, 1.5, 'C#m', 'Cs5', 'power'),
  ];
  const leadGuitar: GuitarNoteEvent[] = [
    // 疾走アニメロック・サビ風リード！
    g(0, 76, 0.5), // E5
    g(0.5, 80, 0.5), // G#5
    g(1, 81, 0.75), // A5
    g(1.75, 80, 0.25),
    g(2, 78, 0.5), // F#5
    g(2.5, 76, 0.5),
    g(3, 75, 0.9), // D#5
    // C#m7 -> G#m7
    g(4, 73, 0.5), // C#5
    g(4.5, 76, 0.5),
    g(5, 80, 0.75),
    g(5.75, 83, 0.25), // B5
    g(6, 80, 0.5),
    g(6.5, 78, 0.5),
    g(7, 75, 0.9),
    // Bar 3-4 クライマックス上昇！
    g(8, 81, 0.75),
    g(8.75, 80, 0.25),
    g(9, 76, 0.5),
    g(9.5, 80, 0.5),
    g(10, 83, 0.75), // B5
    g(10.75, 81, 0.25),
    g(11, 78, 0.9),
    g(12, 80, 0.5),
    g(12.5, 84, 0.5), // C6 (G#7の導音！)
    g(13, 83, 0.5),
    g(13.5, 80, 0.5),
    g(14.5, 85, 1.4), // High C#6!
  ];
  return { notes, chords, leadGuitar };
}

/** W4-2: Bayshore Twilight（Key: Fm / A♭ — メロウ・シティポップ・スライド！） */
function buildWorld4Slide(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  // Bar 1: Dbmaj9 (3弦4F → 6F → 8F スライド)
  notes.push(n(0, 3, 4, 1, 0.9, { rightHand: 'I', technique: 'accent', label: 'D♭M9' }));
  notes.push(n(1, 3, 6, 1, 0.9, { technique: 'slide', slideFromFret: 4, label: '4→6' }));
  notes.push(n(2, 3, 8, 3, 0.9, { technique: 'slide', slideFromFret: 6, label: '6→8' }));
  notes.push(n(3, 3, 6, 1, 0.9, { rightHand: 'M' }));

  // Bar 2: C7#5 (3弦3F → 6F → 3F)
  notes.push(n(4, 3, 3, 1, 0.9, { rightHand: 'I', technique: 'accent', label: 'C7#5' }));
  notes.push(n(5, 2, 5, 3, 0.9, { rightHand: 'M' }));
  notes.push(n(6, 2, 6, 3, 0.9, { technique: 'slide', slideFromFret: 5, label: '5→6' }));
  notes.push(n(7, 2, 5, 1, 0.9, { technique: 'slide', slideFromFret: 6, label: '6→5' }));

  // Bar 3: Fm9 (4弦1F → 4F → 6F スライド)
  notes.push(n(8, 4, 1, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'Fm9' }));
  notes.push(n(8.5, 4, 1, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(9, 4, 4, 1, 0.45, { rightHand: 'I', label: 'A♭' }));
  notes.push(n(9.5, 4, 6, 1, 0.85, { technique: 'slide', slideFromFret: 4, label: '4→6' }));
  notes.push(n(10.5, 2, 6, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(11, 2, 8, 3, 0.85, { technique: 'slide', slideFromFret: 6, label: '6→8' }));

  // Bar 4: Ebm9 -> Ab13 艶やかハイポジション・スライド解決！
  notes.push(n(12, 3, 6, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'E♭m9' }));
  notes.push(n(12.5, 3, 8, 3, 0.9, { technique: 'slide', slideFromFret: 6, label: '6→8' }));
  notes.push(n(13.5, 3, 6, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(14, 4, 6, 3, 0.45, { rightHand: 'I', label: 'A♭13' }));
  notes.push(n(14.5, 4, 4, 1, 0.45, { technique: 'slide', slideFromFret: 6, label: '6→4' }));
  notes.push(n(15, 4, 4, 1, 0.9, { rightHand: 'M', technique: 'accent' }));

  const chords: ChordEvent[] = [
    ch(0, 3.8, 'D♭M9', 'Dbmaj9', 'rhodes'),
    ch(4, 3.8, 'C7#5', 'C7s5', 'rhodes'),
    ch(8, 3.8, 'Fm9', 'Fm9', 'rhodes'),
    ch(12, 1.9, 'E♭m9', 'Ebm9', 'rhodes'),
    ch(14, 1.9, 'A♭13', 'Ab13', 'synth-brass'),
  ];
  const leadGuitar: GuitarNoteEvent[] = [
    // 夕暮れの首都高を走るような極上メロウ・ストラト
    g(0.5, 77, 1.0), // F5
    g(1.5, 79, 0.5), // G5
    g(2, 80, 0.75, { bend: 1 }), // Ab5 -> Bb5
    g(3, 77, 0.9),
    // C7#5
    g(4, 76, 0.75), // E5
    g(4.75, 77, 0.25),
    g(5, 80, 1.0), // G#5 (#5!)
    g(6, 79, 0.75),
    g(6.75, 77, 0.25),
    g(7, 76, 0.9),
    // Fm9
    g(8, 79, 1.0), // G5 (9th!)
    g(9, 80, 0.5),
    g(9.5, 84, 1.0), // C6
    g(10.5, 82, 0.5),
    g(11, 79, 0.9),
    // Ebm9 -> Ab13
    g(12, 77, 0.75),
    g(12.75, 78, 0.25), // Gb5
    g(13, 82, 0.9),
    g(14, 80, 0.75),
    g(14.75, 77, 1.15),
  ];
  return { notes, chords, leadGuitar };
}

/** W4-3: Velvet Cabaret（Key: Bm — 東京事変 / アシッドジャズ風ゴーストノート！） */
function buildWorld4GhostFunk(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];

  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 8;
    // Bar 1 / 3: Bm9
    notes.push(n(o + 0, 3, 2, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'Bm9' }));
    notes.push(n(o + 0.5, 3, 2, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
    notes.push(n(o + 1, 3, 2, 1, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 1.5, 1, 4, 4, 0.45, { rightHand: 'M', label: 'Oct' }));
    notes.push(n(o + 2, 3, 2, 1, 0.35, { rightHand: 'I', technique: 'ghost' }));
    notes.push(n(o + 2.5, 3, 5, 4, 0.45, { rightHand: 'M', label: 'D' }));
    notes.push(n(o + 3, 2, 4, 3, 0.45, { rightHand: 'I', label: 'F#' }));
    notes.push(n(o + 3.5, 2, 4, 3, 0.35, { rightHand: 'M', technique: 'ghost' }));

    // Bar 2 / 4: E13 -> Gmaj7 -> F#7#9
    notes.push(n(o + 4, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'E13' }));
    notes.push(n(o + 4.5, 4, 0, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
    notes.push(n(o + 5, 2, 2, 1, 0.45, { rightHand: 'I', label: 'Oct' }));
    notes.push(n(o + 5.5, 4, 0, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
    notes.push(n(o + 6, 4, 3, 2, 0.45, { rightHand: 'I', label: 'G' }));
    notes.push(n(o + 6.5, 4, 3, 2, 0.35, { rightHand: 'M', technique: 'ghost' }));
    notes.push(n(o + 7, 4, 2, 1, 0.45, { rightHand: 'I', label: 'F#7' }));
    notes.push(n(o + 7.5, 4, 2, 1, 0.45, { rightHand: 'M' }));

    chords.push(ch(o + 0.5, 0.25, 'Bm9', 'Bm9', 'funk-stab'));
    chords.push(ch(o + 2, 0.3, 'Bm9', 'Bm9', 'rhodes'));
    chords.push(ch(o + 3.5, 0.25, 'Bm9', 'Bm9', 'funk-stab'));
    chords.push(ch(o + 4.5, 0.25, 'E13', 'E13', 'funk-stab'));
    chords.push(ch(o + 6, 0.3, 'Gmaj7', 'Gmaj7', 'rhodes'));
    chords.push(ch(o + 7, 0.4, 'F#7#9', 'Fs7s9', 'synth-brass'));

    leadGuitar.push(
      g(o + 0.5, 73, 0.35), // C#5 (9th!)
      g(o + 1.5, 74, 0.4), // D5
      g(o + 2.5, 78, 0.35), // F#5
      g(o + 3, 76, 0.4),
      g(o + 4.5, 73, 0.35), // C#5 (13th!)
      g(o + 5, 71, 0.4),
      g(o + 6, 78, 0.4),
      g(o + 7, 81, 0.45), // A5 (#9!)
      g(o + 7.5, 78, 0.4)
    );
  }
  return { notes, chords, leadGuitar };
}

/** W4-score: バンドスコア実践読譜「Night Flight 246」（都会派シティポップ＆フュージョン — Key: Dm / F！） */
function buildWorld4BandScore(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];

  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 16;
    // Bar 1: Bbmaj7 → A7#5（丸サのDマイナー版・都会の夜景感！）
    notes.push(n(o + 0, 3, 1, 1, 0.85, { rightHand: 'I', technique: 'accent', label: 'B♭M7' }));
    notes.push(n(o + 1, 2, 3, 3, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 1.5, 1, 2, 1, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 2, 3, 0, 0, 0.85, { rightHand: 'M', technique: 'accent', label: 'A7#5' }));
    notes.push(n(o + 3, 3, 4, 3, 0.45, { rightHand: 'I', label: 'C#' }));
    notes.push(n(o + 3.5, 2, 2, 1, 0.45, { rightHand: 'M' }));

    // Bar 2: Dm9 → Cm9 → F13（おしゃれなセカンダリーII-V！）
    notes.push(n(o + 4, 2, 0, 0, 0.85, { rightHand: 'I', technique: 'accent', label: 'Dm9' }));
    notes.push(n(o + 5, 2, 3, 3, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 5.5, 1, 2, 1, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 6, 3, 3, 2, 0.85, { rightHand: 'M', technique: 'accent', label: 'Cm9' }));
    notes.push(n(o + 7, 4, 1, 1, 0.85, { rightHand: 'I', label: 'F13' }));

    // Bar 3: Bbmaj7 → Am7（洗練されたアルペジオ＋スライド）
    notes.push(n(o + 8, 3, 1, 1, 0.85, { rightHand: 'I', technique: 'accent', label: 'B♭M7' }));
    notes.push(n(o + 9, 3, 5, 4, 0.45, { technique: 'slide', slideFromFret: 1, label: '1→5' }));
    notes.push(n(o + 9.5, 2, 3, 2, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 10, 3, 0, 0, 0.85, { rightHand: 'I', technique: 'accent', label: 'Am7' }));
    notes.push(n(o + 11, 2, 2, 1, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 11.5, 1, 0, 0, 0.45, { rightHand: 'I' }));

    // Bar 4: Gm7 → C13（角松敏生・カシオペア級の華麗なターンアラウンド！）
    notes.push(n(o + 12, 4, 3, 1, 0.85, { rightHand: 'I', technique: 'accent', label: 'Gm7' }));
    notes.push(n(o + 13, 3, 1, 1, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 13.5, 2, 0, 0, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 14, 3, 3, 2, 0.85, { rightHand: 'M', technique: 'accent', label: 'C13' }));
    notes.push(n(o + 15, 2, 2, 1, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 15.5, 2, 3, 2, 0.45, { technique: 'hammer', label: 'H' }));

    chords.push(ch(o + 0, 1.85, 'B♭M7', 'Bbmaj7', 'rhodes'));
    chords.push(ch(o + 2, 1.85, 'A7#5', 'A7s5', 'rhodes'));
    chords.push(ch(o + 4, 1.85, 'Dm9', 'Dm9', 'rhodes'));
    chords.push(ch(o + 6, 0.9, 'Cm9', 'Cm9', 'rhodes'));
    chords.push(ch(o + 7, 0.9, 'F13', 'F13', 'synth-brass'));
    chords.push(ch(o + 8, 1.85, 'B♭M7', 'Bbmaj7', 'rhodes'));
    chords.push(ch(o + 10, 1.85, 'Am7', 'Am7', 'rhodes'));
    chords.push(ch(o + 12, 1.85, 'Gm7', 'Gm7', 'rhodes'));
    chords.push(ch(o + 14, 1.85, 'C13', 'C13', 'synth-brass'));

    // 夜景が浮かぶ極上フュージョン・シティポップ・メロディ！
    leadGuitar.push(
      // Bbmaj7 -> A7#5
      g(o + 0, 81, 0.75), // A5 (maj7!)
      g(o + 0.75, 79, 0.25),
      g(o + 1, 77, 0.5),
      g(o + 1.5, 74, 0.5),
      g(o + 2, 77, 0.75), // F5 (#5!)
      g(o + 2.75, 76, 0.25),
      g(o + 3, 73, 0.95), // C#5!
      // Dm9 -> Cm9 -> F13
      g(o + 4, 76, 0.75), // E5 (9th!)
      g(o + 4.75, 77, 0.25),
      g(o + 5, 81, 0.9),
      g(o + 6, 79, 0.5),
      g(o + 6.5, 75, 0.5), // Eb5
      g(o + 7, 74, 0.9), // D5 (F13!)
      // Bbmaj7 -> Am7
      g(o + 8, 77, 0.5),
      g(o + 8.5, 81, 0.5),
      g(o + 9, 86, 0.75), // D6
      g(o + 9.75, 84, 0.25),
      g(o + 10, 81, 0.5),
      g(o + 10.5, 79, 0.5),
      g(o + 11, 76, 0.9),
      // Gm7 -> C13
      g(o + 12, 77, 0.75),
      g(o + 12.75, 79, 0.25),
      g(o + 13, 82, 0.9),
      g(o + 14, rep === 1 ? 81 : 79, 0.75), // A5 (13th!)
      g(o + 14.75, rep === 1 ? 77 : 76, 1.15)
    );
  }
  return { notes, chords, leadGuitar };
}

/** W4-4【WORLD 4 ボス】: Eclipse Concerto（Key: A Harmonic Minor — ネオクラ×J-ROCK ベースフィルイン！） */
function buildWorld4BossFillIn(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  // Bar 1: Am ゴースト＆ハンマリング疾走
  notes.push(n(0, 3, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Am' }));
  notes.push(n(0.5, 3, 0, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  notes.push(n(1, 3, 0, 0, 0.45, { rightHand: 'I' }));
  notes.push(n(1.5, 3, 2, 1, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(2, 3, 3, 2, 0.85, { rightHand: 'M', label: 'C' }));
  notes.push(n(3, 2, 0, 0, 0.45, { rightHand: 'I' }));
  notes.push(n(3.5, 2, 2, 1, 0.45, { technique: 'hammer', label: 'H' }));

  // Bar 2: Fmaj7 -> Dm7 スライド推進
  notes.push(n(4, 4, 1, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'FM7' }));
  notes.push(n(4.5, 4, 1, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  notes.push(n(5, 2, 3, 4, 0.45, { rightHand: 'I', label: 'Oct' }));
  notes.push(n(5.5, 4, 1, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(6, 3, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'Dm7' }));
  notes.push(n(6.5, 3, 7, 3, 0.45, { technique: 'slide', slideFromFret: 5, label: '5→7' }));
  notes.push(n(7, 2, 7, 3, 0.85, { rightHand: 'M' }));

  // Bar 3: E7♭9 (ハーモニックマイナーの緊張感！)
  notes.push(n(8, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'E7♭9' }));
  notes.push(n(8.5, 4, 0, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  notes.push(n(9, 4, 4, 3, 0.45, { rightHand: 'I', label: 'G#!' }));
  notes.push(n(9.5, 4, 4, 3, 0.35, { rightHand: 'M', technique: 'ghost' }));
  notes.push(n(10, 3, 2, 1, 0.45, { rightHand: 'I', label: 'B' }));
  notes.push(n(10.5, 3, 5, 4, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(11, 2, 2, 1, 0.85, { rightHand: 'M' }));

  // Bar 4: ★ベース主役バロック・フィルイン①（Aハーモニックマイナー駆け上がり！）
  notes.push(n(12, 3, 7, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'FILL!' }));
  notes.push(n(12.5, 3, 8, 2, 0.45, { technique: 'hammer', label: 'F' }));
  notes.push(n(13, 2, 6, 1, 0.45, { rightHand: 'M', label: 'G#!' }));
  notes.push(n(13.5, 2, 7, 2, 0.45, { technique: 'hammer', label: 'A' }));
  notes.push(n(14, 1, 4, 1, 0.45, { rightHand: 'I', label: 'B' }));
  notes.push(n(14.5, 1, 5, 2, 0.45, { technique: 'hammer', label: 'C' }));
  notes.push(n(15, 1, 9, 4, 0.45, { technique: 'slide', slideFromFret: 5, label: '5→9' }));
  notes.push(n(15.5, 1, 5, 1, 0.45, { rightHand: 'M' }));

  // Bar 5: Am -> G グルーヴ
  notes.push(n(16, 3, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Am' }));
  notes.push(n(16.5, 3, 0, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  notes.push(n(17, 1, 2, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(17.5, 3, 0, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  notes.push(n(18, 4, 3, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'G' }));
  notes.push(n(18.5, 4, 5, 3, 0.45, { technique: 'slide', slideFromFret: 3, label: '3→5' }));
  notes.push(n(19, 3, 5, 3, 0.85, { rightHand: 'M' }));

  // Bar 6: Fmaj7 -> Bdim7 劇的クリシェ
  notes.push(n(20, 4, 1, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'FM7' }));
  notes.push(n(20.5, 4, 1, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  notes.push(n(21, 4, 1, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(21.5, 4, 3, 3, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(22, 3, 2, 1, 0.45, { rightHand: 'M', technique: 'accent', label: 'Bdim7' }));
  notes.push(n(22.5, 3, 2, 1, 0.35, { rightHand: 'I', technique: 'ghost' }));
  notes.push(n(23, 2, 3, 2, 0.85, { rightHand: 'M', label: 'F' }));

  // Bar 7: ★プロ仕様 フィルイン②（1弦9F(E)からの劇的バロック下降！）
  notes.push(n(24, 1, 9, 4, 0.45, { rightHand: 'I', technique: 'accent', label: 'FILL 2!' }));
  notes.push(n(24.5, 1, 5, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(25, 1, 4, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(25.5, 2, 7, 4, 0.45, { rightHand: 'I' }));
  notes.push(n(26, 2, 6, 3, 0.45, { technique: 'pull', label: 'G#!' }));
  notes.push(n(26.5, 2, 3, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(27, 2, 2, 1, 0.45, { technique: 'slide', slideFromFret: 3 }));
  notes.push(n(27.5, 3, 3, 2, 0.45, { rightHand: 'I' }));

  // Bar 8: 決めエンディング！
  notes.push(n(28, 3, 2, 1, 0.45, { rightHand: 'M', label: 'B' }));
  notes.push(n(28.5, 4, 4, 3, 0.45, { rightHand: 'I', label: 'G#' }));
  notes.push(n(29, 3, 0, 0, 0.45, { rightHand: 'M', technique: 'accent', label: 'Am!' }));
  notes.push(n(29.5, 3, 0, 1, 0.35, { rightHand: 'I', technique: 'mute', label: 'ッ!' }));
  notes.push(n(30, 3, 0, 0, 1.8, { rightHand: 'M', technique: 'accent', label: 'PRO!' }));

  const chords: ChordEvent[] = [
    ch(0, 1.8, 'Am', 'A5', 'metal-chug'),
    ch(2, 1.8, 'Am', 'Am', 'harpsichord'),
    ch(4, 1.8, 'FM7', 'Fmaj7', 'harpsichord'),
    ch(6, 1.8, 'Dm7', 'Dm7', 'harpsichord'),
    ch(8, 1.8, 'E7♭9', 'E7b9', 'harpsichord'),
    ch(10, 1.8, 'E7♭9', 'E5', 'metal-chug'),
    ch(12, 0.5, 'E7 (BREAK)', 'E7b9', 'harpsichord'), // ベースフィル①！
    ch(16, 1.8, 'Am', 'A5', 'metal-chug'),
    ch(18, 1.8, 'G', 'G5', 'metal-chug'),
    ch(20, 1.8, 'FM7', 'Fmaj7', 'harpsichord'),
    ch(22, 1.8, 'Bdim7', 'Bdim7', 'harpsichord'),
    ch(24, 0.5, 'E7 (BREAK)', 'E7b9', 'harpsichord'), // ベースフィル②！
    ch(28, 0.85, 'E7', 'E7b9', 'power'),
    ch(29, 0.45, 'Am', 'A5', 'power'),
    ch(30, 1.9, 'Am', 'A5', 'power'),
  ];

  const leadGuitar: GuitarNoteEvent[] = [
    // Versailles / X Japan / Yngwie 風スリリングな掛け合い！
    ...run(0, [81, 84, 88, 84, 81, 79, 81, 83], 0.25, 0.96),
    g(2, 84, 0.75),
    g(2.75, 83, 0.25),
    g(3, 81, 0.9),
    // FM7 -> Dm7
    g(4, 81, 0.5),
    g(4.5, 84, 0.5),
    g(5, 88, 0.9),
    ...run(6, [86, 84, 81, 77, 74, 77, 81, 86], 0.25, 0.96),
    // E7b9
    ...run(8, [83, 80, 76, 80, 83, 86, 83, 80], 0.25, 0.98),
    g(10, 80, 0.5),
    g(10.5, 83, 0.5),
    g(11, 88, 0.85),
    // Bar 4: ベースフィル主役のためギターはブレイク！
    // Bar 5-6: サビ高揚！
    g(16, 88, 0.75),
    g(16.75, 84, 0.25),
    g(17, 81, 0.9),
    g(18, 86, 0.75),
    g(18.75, 83, 0.25),
    g(19, 79, 0.9),
    g(20, 84, 0.75),
    g(20.75, 81, 0.25),
    g(21, 77, 0.9),
    ...run(22, [74, 77, 80, 83, 86, 83, 80, 77], 0.25, 1.0), // Bdim7スウィープ！
    // Bar 7: ベースフィル②主役のためブレイク！
    // Bar 8: 全員合流フィニッシュ！
    g(28, 83, 0.45),
    g(28.5, 80, 0.45),
    g(29, 81, 0.45),
    g(30, 81, 1.9),
  ];

  return { notes, chords, leadGuitar };
}

// =========================================================================
// WORLD 5：東京スラップ・ZTMY系プル・Dドリアンソロ・ネオクラ×ファンク最終決戦！
// =========================================================================

/** W5-1: Slap the Tokyo Night（Key: F Minor — マーカス・ミラー × シティポップ・サムピング！） */
function buildWorld5SlapThumb(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];

  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 8;
    // Bar 1: Fm9 (4弦1F → 4弦4F Ab)
    notes.push(n(o + 0, 4, 1, 1, 0.7, { rightHand: 'T', technique: 'slap', label: 'SLAP F' }));
    notes.push(n(o + 1, 4, 1, 1, 0.7, { rightHand: 'T', technique: 'slap' }));
    notes.push(n(o + 2, 4, 1, 1, 0.35, { rightHand: 'T', technique: 'ghost', label: '×' }));
    notes.push(n(o + 2.5, 4, 1, 1, 0.45, { rightHand: 'T', technique: 'slap' }));
    notes.push(n(o + 3, 4, 4, 4, 0.8, { rightHand: 'T', technique: 'slap', label: 'A♭' }));

    // Bar 2: Bb13 -> Db -> C7#9
    notes.push(n(o + 4, 3, 1, 1, 0.7, { rightHand: 'T', technique: 'slap', label: 'SLAP B♭' }));
    notes.push(n(o + 5, 3, 1, 1, 0.7, { rightHand: 'T', technique: 'slap' }));
    notes.push(n(o + 6, 3, 4, 4, 0.45, { rightHand: 'T', technique: 'slap', label: 'D♭' }));
    notes.push(n(o + 6.5, 3, 3, 3, 0.45, { rightHand: 'T', technique: 'slap', label: 'C7' }));
    notes.push(n(o + 7, 4, 1, 1, 0.85, { rightHand: 'T', technique: 'slap', label: 'F!' }));

    chords.push(ch(o + 0, 1.5, 'Fm9', 'Fm9', 'rhodes'));
    chords.push(ch(o + 2, 0.25, 'Fm9', 'Fm9', 'funk-stab'));
    chords.push(ch(o + 4, 1.5, 'B♭13', 'Bb13', 'rhodes'));
    chords.push(ch(o + 6, 0.4, 'D♭M7', 'Dbmaj7', 'synth-brass'));
    chords.push(ch(o + 6.5, 0.4, 'C7#9', 'C7s9', 'synth-brass'));
    leadGuitar.push(
      g(o + 1.5, 79, 0.4), // G5
      g(o + 2.5, 80, 0.35), // Ab5
      g(o + 3, 84, 0.55), // C6
      g(o + 5.5, 82, 0.4),
      g(o + 6.5, 79, 0.35),
      g(o + 7, 77, 0.6)
    );
  }
  return { notes, chords, leadGuitar };
}

/** W5-2: Neon Slap Drive（Key: G Minor — ZTMY × カシオペア風 爆裂サム＆プル！） */
function buildWorld5SlapPopOctave(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];
  const chordList: {
    lowStr: BassStringNumber;
    lowFret: number;
    highStr: BassStringNumber;
    highFret: number;
    label: string;
    chord: string;
    voicing: keyof typeof CHORD_VOICINGS;
    leadNotes: [number, number][];
  }[] = [
    {
      lowStr: 4,
      lowFret: 3,
      highStr: 2,
      highFret: 5,
      label: 'Gm9',
      chord: 'Gm9',
      voicing: 'Gm9',
      leadNotes: [
        [0, 81],
        [1.5, 82],
        [2.5, 86],
      ],
    },
    {
      lowStr: 3,
      lowFret: 3,
      highStr: 1,
      highFret: 5,
      label: 'Cm9',
      chord: 'Cm9',
      voicing: 'Cm9',
      leadNotes: [
        [0, 79],
        [1.5, 82],
        [2.5, 84],
      ],
    },
    {
      lowStr: 3,
      lowFret: 6,
      highStr: 1,
      highFret: 8,
      label: 'E♭M7',
      chord: 'E♭M7',
      voicing: 'Ebmaj7',
      leadNotes: [
        [0, 82],
        [1.5, 81],
        [2.5, 79],
      ],
    },
    {
      lowStr: 3,
      lowFret: 5,
      highStr: 1,
      highFret: 7,
      label: 'D7#9',
      chord: 'D7#9',
      voicing: 'D7s9',
      leadNotes: [
        [0, 78],
        [1.5, 81],
        [2.5, 84],
      ],
    },
  ];

  chordList.forEach((c, barIdx) => {
    const b = barIdx * 4;
    notes.push(n(b + 0, c.lowStr, c.lowFret, 1, 0.42, { rightHand: 'T', technique: 'slap', label: c.label }));
    notes.push(n(b + 0.5, c.highStr, c.highFret, 4, 0.42, { rightHand: 'P', technique: 'pop', label: 'POP' }));
    notes.push(n(b + 1, c.lowStr, c.lowFret, 1, 0.35, { rightHand: 'T', technique: 'ghost' }));
    notes.push(n(b + 1.5, c.lowStr, c.lowFret, 1, 0.42, { rightHand: 'T', technique: 'slap' }));
    notes.push(n(b + 2, c.highStr, c.highFret, 4, 0.42, { rightHand: 'P', technique: 'pop', label: 'POP' }));
    notes.push(n(b + 2.5, c.lowStr, c.lowFret, 1, 0.42, { rightHand: 'T', technique: 'slap' }));
    notes.push(n(b + 3, c.lowStr, c.lowFret, 1, 0.42, { rightHand: 'T', technique: 'slap' }));
    notes.push(n(b + 3.5, c.highStr, c.highFret, 4, 0.42, { rightHand: 'P', technique: 'pop', label: 'POP!' }));

    chords.push(ch(b + 0, 1.3, c.chord, c.voicing, 'rhodes'));
    chords.push(ch(b + 1.5, 0.25, c.chord, c.voicing, 'funk-stab'));
    chords.push(ch(b + 2.5, 0.35, c.chord, c.voicing, 'synth-brass'));
    c.leadNotes.forEach(([off, midi]) => {
      leadGuitar.push(g(b + off, midi, 0.42));
    });
  });

  return { notes, chords, leadGuitar };
}

/** W5-3: Midnight Fusion Solo（Key: D Dorian — カシオペア / ジャコ風 都会派ベースソロ！） */
function buildWorld5PentatonicSolo(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  // Bar 1: Dドリアン上昇 (D-E-F-G-A-B-C-D — 6度のBナチュラルが超オシャレ！)
  notes.push(n(0, 3, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'D Dorian' }));
  notes.push(n(0.5, 3, 7, 3, 0.45, { rightHand: 'M', label: 'E' }));
  notes.push(n(1, 3, 8, 4, 0.45, { rightHand: 'I', label: 'F' }));
  notes.push(n(1.5, 2, 5, 1, 0.45, { rightHand: 'M', label: 'G' }));
  notes.push(n(2, 2, 7, 3, 0.45, { technique: 'hammer', label: 'A' }));
  notes.push(n(2.5, 2, 9, 4, 0.45, { technique: 'slide', slideFromFret: 7, label: 'B(6th!)' }));
  notes.push(n(3, 1, 5, 1, 0.45, { rightHand: 'I', label: 'C' }));
  notes.push(n(3.5, 1, 7, 3, 0.45, { technique: 'hammer', label: 'D' }));

  // Bar 2: G13 上を舞うフュージョン・フレージング
  notes.push(n(4, 1, 9, 1, 0.45, { technique: 'slide', slideFromFret: 7, label: '7→9(E)' }));
  notes.push(n(4.5, 1, 10, 2, 0.45, { rightHand: 'I', label: 'F' }));
  notes.push(n(5, 1, 12, 4, 0.9, { technique: 'hammer', label: 'G' }));
  notes.push(n(6, 1, 10, 2, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(6.5, 1, 9, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(7, 1, 7, 1, 0.85, { rightHand: 'I', label: 'D' }));

  // Bar 3: ★ハイポジション・フュージョンソロ前半（14F Aまで歌う！）
  notes.push(n(8, 1, 10, 1, 0.85, { rightHand: 'I', technique: 'accent', label: 'SOLO!' }));
  notes.push(n(9, 1, 12, 3, 0.45, { rightHand: 'M' }));
  notes.push(n(9.5, 1, 14, 4, 0.9, { technique: 'slide', slideFromFret: 12, label: '12→14!' }));
  notes.push(n(10.5, 1, 12, 3, 0.45, { rightHand: 'I' }));
  notes.push(n(11, 1, 10, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(11.5, 1, 9, 1, 0.45, { technique: 'slide', slideFromFret: 10 }));

  // Bar 4: ★歌うドリアン中盤 (G13の色気)
  notes.push(n(12, 1, 7, 1, 0.45, { rightHand: 'M', technique: 'accent' }));
  notes.push(n(12.5, 2, 9, 3, 0.45, { rightHand: 'I', label: 'B' }));
  notes.push(n(13, 2, 7, 1, 0.85, { technique: 'pull', label: 'A' }));
  notes.push(n(14, 2, 9, 3, 0.45, { rightHand: 'I' }));
  notes.push(n(14.5, 1, 7, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(15, 1, 10, 4, 0.9, { technique: 'slide', slideFromFret: 7, label: '7→10' }));

  // Bar 5: Bbmaj7 → A7#5 クライマックス下降ラン！
  notes.push(n(16, 1, 12, 4, 0.45, { rightHand: 'I', technique: 'accent', label: 'CLIMAX' }));
  notes.push(n(16.5, 1, 10, 2, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(17, 1, 7, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(17.5, 2, 8, 2, 0.45, { rightHand: 'I', label: 'B♭' }));
  notes.push(n(18, 2, 7, 1, 0.45, { technique: 'pull', label: 'A' }));
  notes.push(n(18.5, 2, 5, 1, 0.45, { technique: 'slide', slideFromFret: 7 }));
  notes.push(n(19, 3, 7, 3, 0.45, { rightHand: 'M' }));
  notes.push(n(19.5, 3, 4, 1, 0.45, { rightHand: 'I', label: 'C#!' }));

  // Bar 6: Dm9 極上の着地キメ！
  notes.push(n(20, 3, 5, 1, 0.45, { rightHand: 'M', technique: 'accent', label: 'Dm9!' }));
  notes.push(n(20.5, 2, 7, 3, 0.45, { rightHand: 'I' }));
  notes.push(n(21, 1, 7, 3, 0.45, { rightHand: 'M' }));
  notes.push(n(22, 1, 9, 4, 1.8, { technique: 'slide', slideFromFret: 7, label: 'BRAVO!' }));

  const chords: ChordEvent[] = [
    ch(0, 3.8, 'Dm9', 'Dm9', 'rhodes'),
    ch(4, 3.8, 'G13', 'G13', 'rhodes'),
    ch(8, 3.8, 'Dm9', 'Dm9', 'rhodes'),
    ch(12, 3.8, 'G13', 'G13', 'rhodes'),
    ch(16, 1.9, 'B♭M7', 'Bbmaj7', 'rhodes'),
    ch(18, 1.9, 'A7#5', 'A7s5', 'synth-brass'),
    ch(20, 1.8, 'Dm9', 'Dm9', 'rhodes'),
    ch(22, 1.9, 'Dm9', 'Dm9', 'synth-brass'),
  ];
  const leadGuitar: GuitarNoteEvent[] = [
    // ソロ中はベースが主役！最後のキメだけエレガントにユニゾン＆ハモリ！
    g(20, 74, 0.45),
    g(20.5, 77, 0.45),
    g(21, 81, 0.45),
    g(22, 88, 1.85), // E6 (Dm9の美しい9th!)
  ];
  return { notes, chords, leadGuitar };
}

/** W5-4【WORLD 5 グランドボス】: Imperial Neoclassical Funk（Yngwie × スラップファンク最終決戦！） */
function buildWorld5GrandBoss(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  // Bar 1: Dm スラップ＆プル開幕！
  notes.push(n(0, 3, 5, 1, 0.42, { rightHand: 'T', technique: 'slap', label: 'SLAP Dm' }));
  notes.push(n(0.5, 1, 7, 4, 0.42, { rightHand: 'P', technique: 'pop', label: 'POP' }));
  notes.push(n(1, 3, 5, 1, 0.35, { rightHand: 'T', technique: 'ghost' }));
  notes.push(n(1.5, 3, 5, 1, 0.42, { rightHand: 'T', technique: 'slap' }));
  notes.push(n(2, 1, 7, 4, 0.42, { rightHand: 'P', technique: 'pop' }));
  notes.push(n(2.5, 4, 3, 1, 0.42, { rightHand: 'T', technique: 'slap', label: 'Gm' }));
  notes.push(n(3, 4, 5, 3, 0.42, { technique: 'hammer', label: 'H' }));
  notes.push(n(3.5, 2, 7, 4, 0.42, { rightHand: 'P', technique: 'pop', label: 'POP!' }));

  // Bar 2: C7 -> Fmaj7 -> A7 スラップ疾走
  notes.push(n(4, 3, 3, 1, 0.42, { rightHand: 'T', technique: 'slap', label: 'C7' }));
  notes.push(n(4.5, 1, 5, 4, 0.42, { rightHand: 'P', technique: 'pop' }));
  notes.push(n(5, 3, 3, 1, 0.35, { rightHand: 'T', technique: 'ghost' }));
  notes.push(n(5.5, 4, 1, 1, 0.42, { rightHand: 'T', technique: 'slap', label: 'FM7' }));
  notes.push(n(6, 2, 3, 4, 0.42, { rightHand: 'P', technique: 'pop' }));
  notes.push(n(6.5, 3, 0, 0, 0.42, { rightHand: 'T', technique: 'slap', label: 'A7' }));
  notes.push(n(7, 1, 2, 1, 0.8, { rightHand: 'P', technique: 'pop', label: 'POP!' }));

  // Bar 3: Bbmaj7 -> Gm7 -> A7♭9
  notes.push(n(8, 3, 1, 1, 0.42, { rightHand: 'T', technique: 'slap', label: 'B♭M7' }));
  notes.push(n(8.5, 1, 3, 4, 0.42, { rightHand: 'P', technique: 'pop' }));
  notes.push(n(9, 3, 1, 1, 0.35, { rightHand: 'T', technique: 'ghost' }));
  notes.push(n(9.5, 4, 3, 1, 0.42, { rightHand: 'T', technique: 'slap', label: 'Gm7' }));
  notes.push(n(10, 2, 5, 4, 0.42, { rightHand: 'P', technique: 'pop' }));
  notes.push(n(10.5, 4, 5, 1, 0.42, { rightHand: 'T', technique: 'slap', label: 'A7♭9' }));
  notes.push(n(11, 2, 7, 4, 0.42, { rightHand: 'P', technique: 'pop' }));
  notes.push(n(11.5, 2, 7, 4, 0.42, { rightHand: 'P', technique: 'pop' }));

  // Bar 4: ネオクラシカル・ソロ突入駆け上がり！
  notes.push(n(12, 3, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'TO SOLO!' }));
  notes.push(n(12.5, 3, 7, 3, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(13, 3, 8, 4, 0.45, { rightHand: 'M' }));
  notes.push(n(13.5, 2, 5, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(14, 2, 7, 3, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(14.5, 1, 7, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(15, 1, 10, 4, 0.9, { technique: 'slide', slideFromFret: 7, label: '7→10' }));

  // Bar 5: ★Dハーモニックマイナー・ベースソロ前半（14F Aまで激走！）
  notes.push(n(16, 1, 10, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'SOLO!' }));
  notes.push(n(16.5, 1, 14, 4, 0.85, { technique: 'hammer', label: 'H 14F' }));
  notes.push(n(17.5, 1, 12, 2, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(18, 1, 10, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(18.5, 1, 12, 3, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(19, 1, 7, 1, 0.85, { rightHand: 'I' }));

  // Bar 6: ★ベースソロ後半（劇的なC#→D解決！）
  notes.push(n(20, 1, 10, 3, 0.45, { rightHand: 'M', technique: 'accent' }));
  notes.push(n(20.5, 1, 7, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(21, 1, 6, 1, 0.45, { technique: 'slide', slideFromFret: 7, label: 'C#!' }));
  notes.push(n(21.5, 1, 7, 2, 0.45, { technique: 'hammer', label: 'D' }));
  notes.push(n(22, 1, 10, 4, 0.85, { technique: 'slide', slideFromFret: 7, label: '7→10!' }));
  notes.push(n(23, 1, 9, 3, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(23.5, 1, 6, 1, 0.45, { rightHand: 'I', label: 'C#!' }));

  // Bar 7: ★グランドフィナーレ！Yngwie流 Dハーモニックマイナー完全ユニゾン！！
  // D(3弦5) - E(3弦7) - F(3弦8) - G(2弦5) | A(2弦7) - Bb(2弦8) - C#(1弦6) - D(1弦7)
  notes.push(n(24, 3, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'UNISON!' }));
  notes.push(n(24.5, 3, 7, 3, 0.45, { rightHand: 'M', label: 'E' }));
  notes.push(n(25, 3, 8, 4, 0.45, { rightHand: 'I', label: 'F' }));
  notes.push(n(25.5, 2, 5, 1, 0.45, { rightHand: 'M', label: 'G' }));
  notes.push(n(26, 2, 7, 3, 0.45, { rightHand: 'I', technique: 'accent', label: 'A' }));
  notes.push(n(26.5, 2, 8, 4, 0.45, { rightHand: 'M', label: 'B♭' }));
  notes.push(n(27, 1, 6, 2, 0.45, { rightHand: 'I', label: 'C#!' }));
  notes.push(n(27.5, 1, 7, 3, 0.45, { rightHand: 'M', label: 'D!' }));

  // Bar 8: 伝説のスラップ＆プル・グランドフィニッシュ！
  notes.push(n(28, 3, 5, 1, 0.45, { rightHand: 'T', technique: 'slap', label: 'D!' }));
  notes.push(n(28.5, 3, 5, 1, 0.35, { rightHand: 'T', technique: 'ghost' }));
  notes.push(n(29, 1, 7, 4, 0.45, { rightHand: 'P', technique: 'pop', label: 'POP!' }));
  notes.push(n(30, 3, 5, 1, 1.8, { rightHand: 'T', technique: 'slap', label: 'LEGEND!' }));

  const chords: ChordEvent[] = [
    ch(0, 1.8, 'Dm', 'D5', 'metal-chug'),
    ch(2.5, 1.3, 'Gm7', 'Gm7', 'funk-stab'),
    ch(4, 1.3, 'C7', 'C7', 'funk-stab'),
    ch(5.5, 0.9, 'FM7', 'Fmaj7', 'harpsichord'),
    ch(6.5, 1.4, 'A7♭9', 'A7b9', 'harpsichord'),
    ch(8, 1.3, 'B♭M7', 'Bbmaj7', 'rhodes'),
    ch(9.5, 0.9, 'Gm7', 'Gm7', 'funk-stab'),
    ch(10.5, 1.4, 'A7♭9', 'A7b9', 'harpsichord'),
    ch(12, 3.8, 'Dm', 'Dm', 'harpsichord'),
    ch(16, 3.8, 'Dm9', 'Dm9', 'rhodes'),
    ch(20, 1.8, 'Gm7', 'Gm7', 'rhodes'),
    ch(22, 1.8, 'A7♭9', 'A7b9', 'harpsichord'),
    ch(24, 1.9, 'Dm', 'D5', 'power'),
    ch(26, 1.9, 'A7♭9', 'A7b9', 'harpsichord'),
    ch(28, 0.45, 'Dm', 'D5', 'power'),
    ch(30, 1.9, 'Dm', 'D5', 'power'),
  ];

  const leadGuitar: GuitarNoteEvent[] = [
    // スラップAメロの上を舞うYngwieシュレッド掛け合い！
    ...run(0, [74, 77, 81, 86, 84, 81, 77, 74], 0.25, 0.94),
    g(2.5, 79, 0.45),
    g(3, 82, 0.45),
    g(3.5, 81, 0.45),
    g(4, 79, 0.5),
    g(4.5, 76, 0.5),
    g(5.5, 77, 0.5),
    ...run(6.5, [73, 76, 79, 82, 85, 82], 0.25, 0.98),
    g(8, 86, 0.5),
    g(8.5, 82, 0.5),
    g(9.5, 79, 0.5),
    ...run(10.5, [76, 79, 82, 85, 88, 85], 0.25, 1.0),
    // Bar 5-6: ベースソロが主役！
    // Bar 7: ★グランド・バロック・ユニゾン (D-E-F-G | A-Bb-C#-D)!!
    g(24, 74, 0.44),
    g(24.5, 76, 0.44),
    g(25, 77, 0.44),
    g(25.5, 79, 0.44),
    g(26, 81, 0.44),
    g(26.5, 82, 0.44),
    g(27, 85, 0.44),
    g(27.5, 86, 0.44),
    // Bar 8: 伝説フィニッシュ！
    g(28, 86, 0.45),
    g(29, 81, 0.45),
    g(30, 86, 1.9),
  ];

  return { notes, chords, leadGuitar };
}

// ビルド結果生成
const w1_1 = buildWorld1OpenE();
const w1_2 = buildWorld1FourStrings();
const w1_3 = buildWorld1Alternate();
const w1_4 = buildWorld1Mute();
const w1_5 = buildWorld1Boss();

const w2_1 = buildWorld2FirstFrets();
const w2_2 = buildWorld2Chromatic();
const w2_3 = buildWorld2StringCrossing();
const w2_tab = buildWorld2TabMaster();
const w2_4 = buildWorld2Boss();

const w3_1 = buildWorld3EighthRock();
const w3_2 = buildWorld3FunkRests();
const w3_3 = buildWorld3Octave();
const w3_staff = buildWorld3StaffDebut();
const w3_4 = buildWorld3FinalBoss();

const w4_1 = buildWorld4HammerPull();
const w4_2 = buildWorld4Slide();
const w4_3 = buildWorld4GhostFunk();
const w4_score = buildWorld4BandScore();
const w4_4 = buildWorld4BossFillIn();

const w5_1 = buildWorld5SlapThumb();
const w5_2 = buildWorld5SlapPopOctave();
const w5_3 = buildWorld5PentatonicSolo();
const w5_4 = buildWorld5GrandBoss();

export const LESSONS: Lesson[] = [
  // ================= WORLD 0 =================
  {
    id: 'w0-1',
    worldId: 0,
    order: 1,
    title: 'ベースの各部を知ろう',
    subtitle: '3Dモデルをタップして7つのパーツを発見！',
    kind: 'explore-parts',
    xpReward: 60,
    bpm: 80,
    totalBeats: 0,
    groove: 'metronome',
    coachIntro:
      'まずは相棒となるベース（Fender Jazz Bass風モデル）の各部の名前と役割を覚えましょう！3Dベース上の光るピンをクリックすると解説が見られます。',
    tips: [
      'ベースの弦は一番太い方から「4弦(E) → 3弦(A) → 2弦(D) → 1弦(G)」と呼びます',
      'ギターよりネックが長く、弦も太いので「低く迫力のある音」が出ます',
      '1本指ドラッグで回転、2本指ドラッグで移動・ピンチで拡大縮小できます',
    ],
    defaultCamera: 'full',
    notes: [],
  },
  {
    id: 'w0-2',
    worldId: 0,
    order: 2,
    title: 'Blackstar FLY 3 ミニアンプを繋ごう',
    subtitle: 'FLY 3 実機対応の接続手順＆ベース練習おすすめ設定',
    kind: 'amp-setup',
    xpReward: 70,
    bpm: 80,
    totalBeats: 0,
    groove: 'metronome',
    coachIntro:
      'お手元の Blackstar FLY 3（3Wミニアンプ）でベースを気持ちよく鳴らすための接続手順と、実機の全ツマミ・ボタンに対応したおすすめ設定を覚えましょう！',
    tips: [
      'ケーブルを挿す・抜くときは必ず右端のPOWERをOFF＆VOLUMEを0にしてから！',
      'ベース練習では ODボタンはOFF、DELAY LEVEL は0にしておくのがポイント',
      'GAIN 2〜4、EQ(ISF) 5前後、VOLUME 3〜6 にすると小型スピーカーでも綺麗に鳴ります',
    ],
    defaultCamera: 'full',
    notes: [],
  },
  {
    id: 'w0-3',
    worldId: 0,
    order: 3,
    title: '4本の弦をチューニングしよう',
    subtitle: '内蔵チューナーで E・A・D・G を合わせる',
    kind: 'tuner-quest',
    xpReward: 80,
    bpm: 80,
    totalBeats: 0,
    groove: 'metronome',
    coachIntro:
      '練習前の大事な儀式が「チューニング」。マイクをONにして、4弦(E)・3弦(A)・2弦(D)・1弦(G)を1本ずつピッタリ合わせましょう！',
    tips: [
      '弦を巻く（高くする）方向に回しながらピッタリに合わせると、音が狂いにくくなります',
      '高すぎたら一度少し緩めてから、もう一度巻き上げて合わせるのがプロのコツ',
      'ベースをアンプに繋いで鳴らすとPC/スマホマイクが低音を拾いやすくなります',
    ],
    defaultCamera: 'front',
    notes: [],
  },
  {
    id: 'w0-4',
    worldId: 0,
    order: 4,
    title: '正しい構え方＆指のルール',
    subtitle: '疲れにくく音がきれいに出るフォームを習得',
    kind: 'posture-guide',
    xpReward: 70,
    bpm: 80,
    totalBeats: 0,
    groove: 'metronome',
    coachIntro:
      '最初に「力まない構え方」を知っておくだけで上達スピードが何倍も変わります！3Dモデルで視点を確認しながら、左手・右手の基本フォームを覚えましょう。',
    tips: [
      '座って弾くときはボディのくびれを右太ももの上に乗せ、ネックを少し斜め上に向けます',
      '右手の親指はピックアップの上（または4弦の上）に軽く置くと安定します',
      '左手はネックの裏側に親指を軽く添え、フレットの「すぐ手前」を押さえます',
    ],
    defaultCamera: 'player',
    notes: [],
  },

  // ================= WORLD 1 =================
  {
    id: 'w1-1',
    worldId: 1,
    order: 1,
    title: 'ネオクラシカル序曲：開放4弦(E)',
    subtitle: '左手なし！イングヴェイ風メタル序曲の重低音を支えよう',
    kind: 'rhythm-play',
    xpReward: 90,
    bpm: 82,
    totalBeats: 16,
    groove: 'neoclassical',
    genre: 'NEOCLASSICAL',
    keyLabel: 'E Phrygian Dom',
    songConcept:
      'ハープシコード＆ハイゲイン・リードが奏でるEフリジアン・ドミナントのドラマチックな序曲！4弦開放Eの4分音符だけで重厚なメタルの土台を支えます！',
    recommendedViewMode: 'highway',
    guitarTone: 'neoclassical-shred',
    chords: w1_1.chords,
    leadGuitar: w1_1.leadGuitar,
    coachIntro:
      'いきなりネオクラシカル・メタルの壮大な序曲で演奏デビュー！左手は不要、右手だけで一番太い4弦(E)を堂々と鳴らしましょう！',
    tips: [
      '右手の親指をピックアップの上に乗せて固定すると、力強い重低音が安定します',
      '弦を上に引っ張らず、ボディ側へ押し抜くように弾くとメタルに負けない太い音が出ます',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'player',
    notes: w1_1.notes,
  },
  {
    id: 'w1-2',
    worldId: 1,
    order: 2,
    title: 'アーバン・バラード：4本の開放弦',
    subtitle: 'Em9 → Am9 → D13 → Gmaj9！エレピと奏でる都会派セッション',
    kind: 'rhythm-play',
    xpReward: 100,
    bpm: 80,
    totalBeats: 24,
    groove: 'citypop',
    genre: 'CITY POP',
    keyLabel: 'Key: G / Em9',
    songConcept:
      '温かなFender Rhodesエレピとコーラス・ストラトが織りなす9th/13thコード進行！4本の開放弦を順番に鳴らすだけで極上のシティポップに！',
    recommendedViewMode: 'highway',
    guitarTone: 'citypop-strat',
    chords: w1_2.chords,
    leadGuitar: w1_2.leadGuitar,
    coachIntro:
      'おしゃれな9th・13thコードの響きに合わせて、4本の開放弦（E→A→D→G）を渡り歩きましょう！開放弦だけで一気にシティポップの空気感が生まれます。',
    tips: [
      '3弦・2弦・1弦を弾いたあと、指がひとつ太い隣の弦にスッと止まる（アポヤンド）と音が綺麗！',
      '画面のTABは上が一番細い1弦(G)・下が一番太い4弦(E)です',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'player',
    notes: w1_2.notes,
  },
  {
    id: 'w1-3',
    worldId: 1,
    order: 3,
    title: 'バロック・ペダル：交互弾き（E & A）',
    subtitle: 'Aハーモニックマイナーの高速バロック旋律を交互弾きで支える！',
    kind: 'rhythm-play',
    xpReward: 110,
    bpm: 88,
    totalBeats: 16,
    groove: 'neoclassical',
    genre: 'BAROQUE METAL',
    keyLabel: 'A Harm. Minor',
    songConcept:
      'E7♭9 ⇄ Am の妖艶なAハーモニックマイナー進行！ハープシコードと高速リードの下を、人差し指(I)と中指(M)の均等な交互弾きで貫きます！',
    recommendedViewMode: 'highway',
    guitarTone: 'neoclassical-shred',
    chords: w1_3.chords,
    leadGuitar: w1_3.leadGuitar,
    coachIntro:
      '指弾きの要「オルタネイト（交互弾き）」を、イングヴェイ風バロックメタルで習得！4弦(E)と3弦(A)を人差し指・中指で均等に鳴らしましょう。',
    tips: [
      '2本の指がトコトコ歩くように交互に動かすと、速い曲でも疲れません',
      '人差し指と中指で音量を揃えると、ツーバスドラムとバチッと噛み合います',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'player',
    notes: w1_3.notes,
  },
  {
    id: 'w1-4',
    worldId: 1,
    order: 4,
    title: '都会派カッティング：キレるミュート',
    subtitle: 'シンセブラス＆ギターと一緒にピタッと止める極上キメ！',
    kind: 'rhythm-play',
    xpReward: 120,
    bpm: 84,
    totalBeats: 16,
    groove: 'citypop',
    genre: 'TOKYO FUNK',
    keyLabel: 'Key: E Dorian',
    songConcept:
      'Em9 → A13 の都会派ファンク！1・3拍目でシンセブラスと鳴らし、2・4拍目でピタッとミュートする爽快なキレ味を体感します！',
    recommendedViewMode: 'highway',
    guitarTone: 'citypop-strat',
    chords: w1_4.chords,
    leadGuitar: w1_4.leadGuitar,
    coachIntro:
      'ベースがプロっぽく聞こえる最大の秘密は「音の止め方（ミュート）」！16ビートの東京ファンクに合わせて、2・4拍目で弦の振動をピタッと止めましょう。',
    tips: [
      '「×（止!）」は指を弦にそっと触れるだけでOK！強く叩く必要はありません',
      '音の長さと無音のメリハリがつくと、一気にダンサブルになります！',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'player',
    notes: w1_4.notes,
  },
  {
    id: 'w1-5',
    worldId: 1,
    order: 5,
    title: '【WORLD 1 ボス】Rising Storm（ネオクラシカル初陣）',
    subtitle: '開放弦とミュートだけで激熱ネオクラシカル・メタル完走！',
    kind: 'rhythm-play',
    isBoss: true,
    xpReward: 180,
    bpm: 96,
    totalBeats: 32,
    groove: 'neoclassical',
    genre: 'NEOCLASSICAL METAL',
    keyLabel: 'E Harm. Minor',
    songConcept:
      'Em → Am → D → B7/A → Em の劇的なEハーモニックマイナー進行！後半は高速アルペジオが炸裂する中、開放弦の重低音でバンドを牽引します！',
    recommendedViewMode: 'highway',
    guitarTone: 'neoclassical-shred',
    chords: w1_5.chords,
    leadGuitar: w1_5.leadGuitar,
    coachIntro:
      'WORLD 1 のボス戦は壮大なネオクラシカル・メタル「Rising Storm」！開放弦とミュートだけで、ツーバスと速弾きギターを従える快感を味わってください！',
    tips: [
      '4拍目の裏（タタッ）の推進力がメタルの迫力を生み出します',
      '後半はギターが一段上のオクターブへ駆け上がるので、リズムを崩さず堂々と支えよう！',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'player',
    notes: w1_5.notes,
  },

  // ================= WORLD 2 =================
  {
    id: 'w2-1',
    worldId: 2,
    order: 1,
    title: 'ダーク・フリジアン：左手で押さえてみよう（0-1-2-3）',
    subtitle: '半音上昇リフがそのままヘヴィなゴシック・メタルに！',
    kind: 'rhythm-play',
    xpReward: 110,
    bpm: 80,
    totalBeats: 16,
    groove: 'rock8',
    genre: 'DARK METAL',
    keyLabel: 'E Phrygian',
    songConcept:
      'E5 → F5 → F#dim → G5 の不穏でカッコいい半音リフ！退屈な基礎練ではなく、ダークメタルのリフとして0-1-2-3フレット押弦を習得します！',
    recommendedViewMode: 'highway',
    guitarTone: 'neoclassical-shred',
    chords: w2_1.chords,
    leadGuitar: w2_1.leadGuitar,
    coachIntro:
      'ついに左手デビュー！4弦の0→1→2→3フレットを押さえるだけで、重厚なゴシック・メタルのリフが完成します。フレットの金属棒の少し左側を押さえましょう！',
    tips: [
      'フレットのすぐ手前（ヘッド寄り）を押さえると少ない力でビビらず鳴ります',
      '3Dベースの指カラー（青=人差指、緑=中指、黄=薬指）を真似して押さえてみよう！',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'neck',
    notes: w2_1.notes,
  },
  {
    id: 'w2-2',
    worldId: 2,
    order: 2,
    title: 'クロマチック・ウォームアップ（1-2-3-4）',
    subtitle: 'プロも毎日弾く左手指の独立トレーニングを16ビートで！',
    kind: 'rhythm-play',
    xpReward: 130,
    bpm: 80,
    totalBeats: 16,
    groove: 'citypop',
    genre: 'TRAINING GROOVE',
    keyLabel: 'Chromatic',
    songConcept:
      '4弦から1弦まで全指（1-2-3-4）を順番に動かす王道ストレッチ。軽快な16ビートに乗せて左手のフォームを固めます。',
    recommendedViewMode: 'highway',
    coachIntro:
      '指を自由に動かすための定番トレーニング「1-2-3-4」！リズムに乗りながら、小指まで一音ずつくっきり鳴らす感覚を掴みましょう。',
    tips: [
      '小指(4)は親指をネック裏の真ん中に置くと無理なく届きます',
      '速さより「音の粒立ち」が最優先！テンポ80%からでもOK',
    ],
    focusFrets: [1, 5],
    defaultCamera: 'neck',
    notes: w2_2.notes,
  },
  {
    id: 'w2-3',
    worldId: 2,
    order: 3,
    title: 'アニソン王道ムーブ：弦をまたぐフレット移動',
    subtitle: 'Key: Bm（Gmaj7 → A6 → Bm7 → F#m7）胸アツJ-ROCK進行！',
    kind: 'rhythm-play',
    xpReward: 140,
    bpm: 92,
    totalBeats: 16,
    groove: 'jpop',
    genre: 'ANIME ROCK',
    keyLabel: 'Key: Bm',
    songConcept:
      'アニメOPやJ-ROCKで大定番の「Gmaj7 → A6 → Bm7 → F#m7」！低音ポジションの4弦3F→5F→3弦2F→4弦2F移動だけで最高に熱いロックが完成します！',
    recommendedViewMode: 'highway',
    guitarTone: 'jrock-lead',
    chords: w2_3.chords,
    leadGuitar: w2_3.leadGuitar,
    coachIntro:
      'Cスケール卒業！アニメOPで定番のBマイナー進行（G→A→Bm→F#m）で、弦とフレットをまたぐ実践ポジション移動をマスターしましょう！',
    tips: [
      '4弦3F(中指) → 4弦5F(小指) → 3弦2F(人差指) → 4弦2F(人差指) とコンパクトに動けます',
      '次のレッスンからはいよいよ本物の4線TAB譜にチャレンジします！',
    ],
    focusFrets: [1, 7],
    defaultCamera: 'player',
    notes: w2_3.notes,
  },
  {
    id: 'w2-tab',
    worldId: 2,
    order: 4,
    title: '実践TAB譜マスター：蒼天のディストーション',
    subtitle: '王道J-POP進行（Dmaj7→E6→C#m7→F#m7）を本物のTAB譜で！',
    kind: 'rhythm-play',
    xpReward: 160,
    bpm: 96,
    totalBeats: 32,
    groove: 'jpop',
    genre: 'J-POP / ANIME ROCK',
    keyLabel: 'Key: F#m / A',
    songConcept:
      'YOASOBIや結束バンド等の現代J-POP/アニソンで愛される王道進行（IVM7→V6→IIIm7→VIm7）をKey: F#mで！疾走サビメロを4線TAB譜で読み切ろう！',
    recommendedViewMode: 'tab',
    readingGuide: {
      title: 'TAB譜（タブ譜）の読み方 3つのルール',
      points: [
        '4本の横線はベースの弦（上から1弦G・2弦D・3弦A・一番下が太い4弦E）',
        '線上の数字が「押さえるフレット番号」（例：3弦5F＝D、3弦7F＝E、3弦4F＝C#、4弦2F＝F#）',
        '数字の下の横線で繋がった2本が「8分音符（タタッ）」のドライブ感！',
      ],
    },
    guitarTone: 'jrock-lead',
    chords: w2_tab.chords,
    leadGuitar: w2_tab.leadGuitar,
    coachIntro:
      'いよいよ実践TAB譜デビュー！現代J-POP屈指の名進行「Dmaj7 → E6 → C#m7 → F#m7」の疾走ロックを、本物の4線TAB譜を読みながら弾き切りましょう！',
    tips: [
      '3弦の5F→7F→4Fと移動してから、4弦2F(F#)へ降りる流れを指で覚えよう',
      '3拍目の8分音符（連桁）がドラムのキックと重なると一気にアニソン感が出ます！',
    ],
    focusFrets: [1, 8],
    defaultCamera: 'player',
    notes: w2_tab.notes,
  },
  {
    id: 'w2-4',
    worldId: 2,
    order: 5,
    title: '【WORLD 2 ボス】Midnight Expressway ’84（丸サ進行）',
    subtitle: 'A♭M7→G7#5→Cm9→B♭m7-E♭13！極上シティポップをTAB譜で完走',
    kind: 'rhythm-play',
    isBoss: true,
    xpReward: 210,
    bpm: 96,
    totalBeats: 32,
    groove: 'citypop',
    genre: 'CITY POP',
    keyLabel: 'Key: Cm / E♭',
    preferFlats: true,
    songConcept:
      '日本の音楽シーン最強の中毒進行「丸サ進行（A♭M7 → G7#5 → Cm9 → B♭m7 → E♭13）」！Rhodesエレピ＆コーラスストラトと夜の首都高を駆け抜ける極上シティポップ！',
    recommendedViewMode: 'tab',
    guitarTone: 'citypop-strat',
    chords: w2_4.chords,
    leadGuitar: w2_4.leadGuitar,
    coachIntro:
      'WORLD 2 のボス曲はみんな大好き「丸サ進行」の80sシティポップ！フラット系キー（Cm）の艶やかなコード進行を、TAB譜を見ながらクールにキメましょう！',
    tips: [
      '4弦4F(A♭) → 4弦3F(G) → 3弦3F(C) → 3弦1F(B♭) → 3弦6F(E♭) と驚くほど弾きやすい配置！',
      '2小節目4拍目の「B（3弦2F）」が次のCm9へ滑らかに吸い込まれるオシャレポイントです！',
    ],
    focusFrets: [1, 7],
    defaultCamera: 'player',
    notes: w2_4.notes,
  },

  // ================= WORLD 3 =================
  {
    id: 'w3-1',
    worldId: 3,
    order: 1,
    title: 'Fury of the Paganini（ネオクラシカル8分疾走）',
    subtitle: 'Yngwie風 Dハーモニックマイナー＆ディミニッシュ速弾きを支えろ！',
    kind: 'rhythm-play',
    xpReward: 160,
    bpm: 118,
    totalBeats: 16,
    groove: 'neoclassical',
    genre: 'NEOCLASSICAL METAL',
    keyLabel: 'D Harm. Minor',
    preferFlats: true,
    songConcept:
      'Dm → B♭ → Gm → A7♭9！パガニーニ＆イングヴェイ直系の16分速弾きとディミニッシュ・スウィープが炸裂する中、ブレない8分ルート弾きで疾走するスピードメタル！',
    recommendedViewMode: 'tab',
    guitarTone: 'neoclassical-shred',
    chords: w3_1.chords,
    leadGuitar: w3_1.leadGuitar,
    coachIntro:
      '8分音符ルート弾きを本気のネオクラシカル・スピードメタルで体感！頭上で炸裂するDハーモニックマイナー速弾きを、鋼鉄の8ビートで突き上げましょう！',
    tips: [
      '最初はテンポ80〜85%で右手の交互弾きを均等に揃えてから、100%の疾走感に挑もう！',
      '各小節の1拍目（Dm→B♭→Gm→A7♭9）にアクセントを置くと圧倒的なドライブ感が出ます！',
    ],
    focusFrets: [0, 6],
    defaultCamera: 'player',
    notes: w3_1.notes,
  },
  {
    id: 'w3-2',
    worldId: 3,
    order: 2,
    title: 'Neon Shibuya Groove（アーバン・ファンク休符）',
    subtitle: 'Key: F#m9！ベースの隙間にカッティングが刺さる東京ファンク',
    kind: 'rhythm-play',
    xpReward: 170,
    bpm: 96,
    totalBeats: 16,
    groove: 'funk',
    genre: 'URBAN FUNK',
    keyLabel: 'Key: F#m',
    songConcept:
      'F#m9 → B13 → D → C#7#9 の都会派ファンク！ベースが休符で音を抜いた裏拍に、キレのあるストラト・カッティングが会話のように絡み合います！',
    recommendedViewMode: 'tab',
    guitarTone: 'citypop-strat',
    chords: w3_2.chords,
    leadGuitar: w3_2.leadGuitar,
    coachIntro:
      'ファンキーなベースラインの秘密は「休符のカッコよさ」！F#マイナーのクールな響きの中で、ギターとコール＆レスポンスを決めましょう。',
    tips: [
      '1音ずつ少し短めに音を切ると、裏拍のギターカッティングがくっきり浮かび上がります',
      '偶数小節の B(3弦2F) → D(5F) → C#(4F) → 止める(×) のキメが最高にシビれます！',
    ],
    focusFrets: [1, 7],
    defaultCamera: 'player',
    notes: w3_2.notes,
  },
  {
    id: 'w3-3',
    worldId: 3,
    order: 3,
    title: 'Plastic Starlight（80s シティポップ・オクターブ）',
    subtitle: 'Fm9 → B♭13 → A♭M7 → G7#5！4つ打ちで跳ねる極上ディスコ',
    kind: 'rhythm-play',
    xpReward: 180,
    bpm: 104,
    totalBeats: 16,
    groove: 'disco',
    genre: '80s CITY POP',
    keyLabel: 'Key: Cm / E♭',
    preferFlats: true,
    songConcept:
      '80年代の東京ディスコ＆シティポップ王道！4つ打ちキックとRhodes＆カッティングに乗せて、低音→1オクターブ高音を交互に跳ね上げる鉄板オクターブ奏法！',
    recommendedViewMode: 'tab',
    guitarTone: 'citypop-strat',
    chords: w3_3.chords,
    leadGuitar: w3_3.leadGuitar,
    coachIntro:
      'シティポップ＆ディスコの華「オクターブ奏法」！人差し指と小指のL字フォームをそのままスライドさせるだけで、Fm9→B♭13→A♭M7→G7#5を華麗に踊らせられます！',
    tips: [
      '「人差し指と小指のL字型（2本先の弦＋2フレット先）」は指板のどこでも必ず1オクターブ！',
      '表拍（低音）を太く、裏拍（高音）を少し軽やかに弾くと80sディスコの極上ノリになります！',
    ],
    focusFrets: [1, 7],
    defaultCamera: 'neck',
    notes: w3_3.notes,
  },
  {
    id: 'w3-staff',
    worldId: 3,
    order: 4,
    title: '五線譜デビュー：星屑のメロディ（王道J-POP）',
    subtitle: 'Key: B♭（E♭M7→F6→Dm7→Gm7）美しい旋律でヘ音記号をマスター！',
    kind: 'rhythm-play',
    xpReward: 190,
    bpm: 92,
    totalBeats: 32,
    groove: 'jpop',
    genre: 'MELODIC J-POP',
    keyLabel: 'Key: B♭ / Gm',
    preferFlats: true,
    songConcept:
      '胸を打つJ-POP王道進行（E♭M7 → F6 → Dm7 → Gm7 → Cm7 → F7）！美しいメロディの下をコードトーンで階段のように上下しながら、ヘ音記号の読譜力を一気に育てます！',
    recommendedViewMode: 'staff-tab',
    readingGuide: {
      title: 'ヘ音記号（ベース五線譜）カンタン暗記法',
      points: [
        'ヘ音記号の「2つの点」に挟まれた上から2番目の線が「F（ファ）」！',
        'フラット系キーでは「♭」がついた音（B♭・E♭）が登場！五線譜の上下と音の高さが直感的に一致します',
        '最初は「音名ヒント ON」＋下のTAB譜と2段で見比べながら、徐々に五線譜だけで追ってみよう！',
      ],
    },
    guitarTone: 'clean-pop',
    chords: w3_staff.chords,
    leadGuitar: w3_staff.leadGuitar,
    coachIntro:
      'いよいよ本物の楽譜「五線譜（ヘ音記号）」デビュー！感動系J-POPの美しい響きを味わいながら、五線譜の音の上下と指板を頭の中でリンクさせましょう！',
    tips: [
      '各小節でコードのルート→3度→5度へと階段状に登るため、五線譜の動きがとても追いやすい設計です',
      '慣れてきたら「音名ヒント OFF」や「五線譜のみ」モードにも挑戦してみよう！',
    ],
    focusFrets: [0, 7],
    defaultCamera: 'player',
    notes: w3_staff.notes,
  },
  {
    id: 'w3-4',
    worldId: 3,
    order: 5,
    title: '【WORLD 3 ボス】Trilogy of Fire（Yngwie風ネオクラシカル）',
    subtitle: 'バロック下降進行×高速アルペジオ×7小節目完全ユニゾンリフ！',
    kind: 'rhythm-play',
    isBoss: true,
    xpReward: 280,
    bpm: 116,
    totalBeats: 32,
    groove: 'neoclassical',
    genre: 'NEOCLASSICAL METAL',
    keyLabel: 'E Harm. Minor',
    songConcept:
      'Em → D → Cmaj7 → B7 | Am → Em/G → F#m7♭5 → B7 の壮大なバロック下降進行！7小節目ではEハーモニックマイナー（E-F#-G-A-B-C-D#-E）をリードギターと完全ユニゾンで駆け上がる鳥肌セッション！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'neoclassical-shred',
    chords: w3_4.chords,
    leadGuitar: w3_4.leadGuitar,
    coachIntro:
      'WORLD 3 の総力戦は、イングヴェイ直系のネオクラシカル・メタル「Trilogy of Fire」！7小節目の劇的なバロック・ユニゾンリフ（D#入り！）をギターと完璧に揃えて鳥肌を味わおう！',
    tips: [
      '4小節目の3弦6F（D#）と7小節目の駆け上がり（0-2-3-5 | 2-3-6-7）がハーモニックマイナーの美学！',
      '最初はテンポ80%でお手本を聴きながら7小節目のユニゾンを体に叩き込むのが最強の近道！',
    ],
    focusFrets: [0, 8],
    defaultCamera: 'player',
    notes: w3_4.notes,
  },

  // ================= WORLD 4 =================
  {
    id: 'w4-1',
    worldId: 4,
    order: 1,
    title: '疾風クロニクル（現代J-ROCK ハンマリング＆プリング）',
    subtitle: 'Key: C#m！結束バンド/LiSA系の疾走アニソンをレガートで刻め！',
    kind: 'rhythm-play',
    xpReward: 180,
    bpm: 106,
    totalBeats: 16,
    groove: 'jpop',
    genre: 'MODERN J-ROCK',
    keyLabel: 'Key: C#m',
    songConcept:
      'A → B → C#m7 → G#m7 → G#7 → C#m の超王道・現代J-ROCK！シャープ4つのクールなC#マイナーで、H（ハンマリング）とP（プリング）のキレあるうねりを習得！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'jrock-lead',
    chords: w4_1.chords,
    leadGuitar: w4_1.leadGuitar,
    coachIntro:
      'アニメロック＆現代J-ROCKの疾走感を支えるレガート奏法（H・P）！C#マイナーの熱いサビリードと一緒に、滑らかで攻撃的なベースラインを駆け抜けましょう！',
    tips: [
      'H（ハンマリング）は左手の指先を勢いよくフレットに叩きつけて発音します',
      'P（プリング）は指を少し下に引っ掻くように離すと、クランチギターに負けない輪郭が出ます',
    ],
    focusFrets: [3, 9],
    defaultCamera: 'neck',
    notes: w4_1.notes,
  },
  {
    id: 'w4-2',
    worldId: 4,
    order: 2,
    title: 'Bayshore Twilight（メロウ・シティポップ・スライド）',
    subtitle: 'Key: Fm（D♭M9→C7#5→Fm9→E♭m9-A♭13）艶やかなスライド奏法！',
    kind: 'rhythm-play',
    xpReward: 190,
    bpm: 90,
    totalBeats: 16,
    groove: 'citypop',
    genre: 'MELLOW CITY POP',
    keyLabel: 'Key: Fm / A♭',
    preferFlats: true,
    songConcept:
      '夕暮れの湾岸線をドライブするようなメロウ・シティポップ！D♭M9→C7#5→Fm9の極上Rhodesの上を、色気たっぷりのスライド（/）で滑らかに歌い上げます！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'citypop-strat',
    chords: w4_2.chords,
    leadGuitar: w4_2.leadGuitar,
    coachIntro:
      '都会派ベースの色気を生む「スライド奏法」！フラット4つの芳醇なFマイナー進行の上で、指板を滑るウネリと艶を味わいましょう。',
    tips: [
      'スライド中は親指に力を入れすぎず、着地先のフレットを目で先に見るとピタッと止まります',
      'Rhodesとコーラスストラトの余韻に溶け込むように、音を途切れさせず滑らかに繋ごう！',
    ],
    focusFrets: [1, 9],
    defaultCamera: 'neck',
    notes: w4_2.notes,
  },
  {
    id: 'w4-3',
    worldId: 4,
    order: 3,
    title: 'Velvet Cabaret（東京事変風ゴーストノート）',
    subtitle: 'Key: Bm9 → E13 → Gmaj7 → F#7#9！妖艶アシッドジャズ・ファンク',
    kind: 'rhythm-play',
    xpReward: 200,
    bpm: 98,
    totalBeats: 16,
    groove: 'funk',
    genre: 'ACID JAZZ FUNK',
    keyLabel: 'Key: Bm',
    songConcept:
      '東京事変・椎名林檎系の艶やかでキレのあるアシッドジャズ・ファンク！左手でミュートした打音「×（ゴーストノート）」を混ぜることで、一気にプロ級の跳ねるポケットへ！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'citypop-strat',
    chords: w4_3.chords,
    leadGuitar: w4_3.leadGuitar,
    coachIntro:
      'オシャレで踊れるプロのベースに欠かせない「ゴーストノート（×）」！Bm9→E13→Gmaj7→F#7#9の都会派コードに乗せて、小粋な跳ね感を生み出しましょう！',
    tips: [
      '左手を押さえ込まず弦にそっと触れたまま弾くと、パーカッションのような「ツッ」が鳴ります',
      '実音とゴーストノートの音量差をはっきりつけると最高にクールです！',
    ],
    focusFrets: [0, 7],
    defaultCamera: 'player',
    notes: w4_3.notes,
  },
  {
    id: 'w4-score',
    worldId: 4,
    order: 4,
    title: 'バンドスコア実践読譜：Night Flight 246（シティポップ）',
    subtitle: 'B♭M7→A7#5→Dm9→Cm9-F13！都会派フュージョンを2段楽譜で読む',
    kind: 'rhythm-play',
    xpReward: 230,
    bpm: 98,
    totalBeats: 32,
    groove: 'citypop',
    genre: 'CITY POP FUSION',
    keyLabel: 'Key: Dm / F',
    preferFlats: true,
    songConcept:
      '角松敏生・カシオペア・夜の246を想起させる洗練されたシティポップ＆フュージョン！セカンダリーII-Vやシンコペーションを、市販スコアと同じ五線譜＋TABの2段譜で弾きこなします！',
    recommendedViewMode: 'staff-tab',
    readingGuide: {
      title: 'バンドスコア（2段譜）をプロのように読むコツ',
      points: [
        '上の五線譜で「メロディの上下」と「シンコペーションのまとまり」を瞬時に掴む',
        '下のTAB譜で「何弦の何フレット＋スライド／ハンマリング」を確認する',
        '慣れてきたら「音名ヒント OFF」や「五線譜のみ」で初見セッションに挑戦！',
      ],
    },
    guitarTone: 'citypop-strat',
    chords: w4_score.chords,
    leadGuitar: w4_score.leadGuitar,
    coachIntro:
      'プロの現場と同じ「五線譜＋TAB譜」で挑む、極上の都会派シティポップ＆フュージョン！B♭M7→A7#5→Dm9→Cm9→F13の洗練されたコード進行を歌い上げよう！',
    tips: [
      'A7#5上のC#（3弦4F）や3小節目の1F→5Fスライドが、都会的な色気を演出します',
      '2拍裏・3拍裏のシンコペーションをRhodesと合わせると最高に気持ちいい！',
    ],
    focusFrets: [0, 7],
    defaultCamera: 'player',
    notes: w4_score.notes,
  },
  {
    id: 'w4-4',
    worldId: 4,
    order: 5,
    title: '【WORLD 4 ボス】Eclipse Concerto（シンフォニック・フィルイン）',
    subtitle: 'Aハーモニックマイナーの劇的ブレイク！ベース主役のバロック・オカズ',
    kind: 'rhythm-play',
    isBoss: true,
    xpReward: 300,
    bpm: 110,
    totalBeats: 32,
    groove: 'neoclassical',
    genre: 'SYMPHONIC J-ROCK',
    keyLabel: 'A Harm. Minor',
    songConcept:
      'X JAPAN / Versailles / Yngwieの美学が融合するAハーモニックマイナー大曲！4小節目と7小節目のブレイクでギターが引き、あなたのベースがG#入りの華麗なバロック・フィルインを叩き込みます！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'neoclassical-shred',
    chords: w4_4.chords,
    leadGuitar: w4_4.leadGuitar,
    coachIntro:
      'WORLD 4 のボス曲「Eclipse Concerto」！4小節目と7小節目でギターがスッと引いてスポットライトを譲ってくれます。H・P・スライド・ゴースト全開でバロック・フィルを決めよう！',
    tips: [
      '4小節目（3弦7→8H→2弦6(G#)→7H→1弦4→5H→9スライド）はハーモニックマイナーの決め技！',
      'テンポ80%＋ループONで2つのフィルを体に染み込ませてから100%へ挑もう！',
    ],
    focusFrets: [0, 10],
    defaultCamera: 'player',
    notes: w4_4.notes,
  },

  // ================= WORLD 5 =================
  {
    id: 'w5-1',
    worldId: 5,
    order: 1,
    title: 'Slap the Tokyo Night（スラップ入門① サムピング）',
    subtitle: 'Key: Fm9 → B♭13 → D♭M7 → C7#9！都会派ファンクで親指スラップ',
    kind: 'rhythm-play',
    xpReward: 210,
    bpm: 94,
    totalBeats: 16,
    groove: 'slap',
    genre: 'SLAP CITY POP',
    keyLabel: 'Key: Fm',
    preferFlats: true,
    songConcept:
      'マーカス・ミラー×東京シティポップの芳醇なFm9→B♭13→D♭M7→C7#9進行！Rhodesとブラスの上を、親指のサムピング(S)で重低音をバチンと炸裂させます！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'citypop-strat',
    chords: w5_1.chords,
    leadGuitar: w5_1.leadGuitar,
    coachIntro:
      'ついに憧れのスラップ奏法解禁！定番の開放Eだけではなく、都会的でクールなFマイナーのグルーヴに乗せて親指サムピング(S)を鳴らしましょう！',
    tips: [
      'ドアノブを回すような「手首の回転」で親指を弾き返すと、金属的で太いスラップ音が鳴ります',
      '2小節目の D♭(3弦4F) → C(3弦3F) → F(4弦1F) のスラップ着地が激シブ！',
    ],
    focusFrets: [1, 6],
    defaultCamera: 'player',
    notes: w5_1.notes,
  },
  {
    id: 'w5-2',
    worldId: 5,
    order: 2,
    title: 'Neon Slap Drive（スラップ入門② プル＆オクターブ）',
    subtitle: 'Key: Gm9 → Cm9 → E♭M7 → D7#9！ずとまよ系爆裂サム＆プル',
    kind: 'rhythm-play',
    xpReward: 230,
    bpm: 100,
    totalBeats: 16,
    groove: 'slap',
    genre: 'J-POP SLAP',
    keyLabel: 'Key: Gm',
    preferFlats: true,
    songConcept:
      'ずとまよ×レッチリ×カシオペア系のハイテンション・スラップ進行！親指サム(S)と人差し指プル(POP)のオクターブ連打でバンドの主役を奪い取れ！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'slap-funk',
    chords: w5_2.chords,
    leadGuitar: w5_2.leadGuitar,
    coachIntro:
      'サム(S)とプル(POP)を組み合わせた王道オクターブ・スラップ！Gマイナーの疾走シンセブラス＆カッティングと一緒に「ドン・パチン！」を連発しましょう！',
    tips: [
      'プルは弦の下に人差し指を少し潜らせ、軽く手首を返して「パチン！」と弾きます',
      'Gm(3F)→Cm(3F)→E♭(6F)→D(5F)と同じL字型を移動するだけなので超気持ちよく決まります！',
    ],
    focusFrets: [2, 9],
    defaultCamera: 'player',
    notes: w5_2.notes,
  },
  {
    id: 'w5-3',
    worldId: 5,
    order: 3,
    title: 'Midnight Fusion Solo（Dドリアン・ベースソロ）',
    subtitle: 'Dm9 → G13 → B♭M7 → A7#5！14フレットまで歌い上げるフュージョン',
    kind: 'rhythm-play',
    xpReward: 250,
    bpm: 98,
    totalBeats: 24,
    groove: 'citypop',
    genre: 'JAZZ FUSION SOLO',
    keyLabel: 'D Dorian',
    preferFlats: true,
    songConcept:
      'カシオペアやジャコ・パストリアスのような都会派フュージョン（Dm9→G13）！温かなRhodes伴奏を背に、6度のB音が輝くDドリアンで14フレットまで自在に歌い上げます！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'citypop-strat',
    chords: w5_3.chords,
    leadGuitar: w5_3.leadGuitar,
    coachIntro:
      'あなたのベースが完全な主役になるジャズフュージョン・ソロ！6度の音（Bナチュラル）が効いた洗練されたDドリアン・スケールで14フレットまで歌い上げましょう！',
    tips: [
      '1弦7F→9F→10F→12F→14Fと伸びやかに駆け上がるスライドがフュージョンならではの快感！',
      '5小節目最後の3弦4F（C#）からDm9へ解決する瞬間が最高にプロっぽいです！',
    ],
    focusFrets: [4, 14],
    defaultCamera: 'neck',
    notes: w5_3.notes,
  },
  {
    id: 'w5-4',
    worldId: 5,
    order: 4,
    title: '【GRAND BOSS】Imperial Neoclassical Funk',
    subtitle: 'スラップ×Yngwieシュレッド×14Fソロ×Dハーモニックマイナー・ユニゾン！',
    kind: 'rhythm-play',
    isBoss: true,
    xpReward: 400,
    bpm: 112,
    totalBeats: 32,
    groove: 'neoclassical',
    genre: 'NEOCLASSICAL FUSION',
    keyLabel: 'D Harm. Minor',
    preferFlats: true,
    songConcept:
      'スラップ＆プルの攻撃的ファンク・ヴァースから、14Fまで歌うDハーモニックマイナー・ベースソロへ突入し、7小節目はリードギターとの超絶バロック・ユニゾン（D-E-F-G-A-B♭-C#-D）で大団円を迎える究極のグランドフィナーレ！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'neoclassical-shred',
    chords: w5_4.chords,
    leadGuitar: w5_4.leadGuitar,
    coachIntro:
      '全カリキュラムの集大成「Imperial Neoclassical Funk」！スラップ、プル、高速ソロ、そしてネオクラシカル・ユニゾンまで全てを詰め込んだ究極のライブを制覇しよう！',
    tips: [
      '前半3小節はバチバチのスラップ＆プル、5〜6小節は1弦14Fまで駆け上がるベースソロ！',
      '7小節目（UNISON!）はDハーモニックマイナー全音階をギターと完全同時演奏！テンポ80%から攻略しよう！',
    ],
    focusFrets: [0, 14],
    defaultCamera: 'player',
    notes: w5_4.notes,
  },
  {
    id: 'w5-5',
    worldId: 5,
    order: 5,
    title: 'フリージャム・スタジオ（即興セッション）',
    subtitle: 'ネオクラシカル・丸サ・J-POP・フュージョン伴奏で自由に弾き倒せ！',
    kind: 'free-jam',
    xpReward: 250,
    bpm: 100,
    totalBeats: 0,
    groove: 'citypop',
    genre: 'FREE JAM',
    coachIntro:
      'ようこそ「フリージャム・スタジオ」へ！Yngwie風Dハーモニックマイナー、丸サ進行シティポップ、王道J-POP、Dドリアンなど多彩な伴奏とスケールガイドで思いのままセッションしよう！',
    tips: [
      'スケールを選ぶと自動で最適なドラム＆コード伴奏（Rhodes／ハープシコード／メタル等）に切り替わります',
      '3Dベースの黄色（ルート★）へ着地するだけで即興フレーズが一気にプロっぽくなります！',
    ],
    defaultCamera: 'player',
    notes: [],
  },
];

export function getLessonById(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}

export function getLessonsByWorld(worldId: number): Lesson[] {
  return LESSONS.filter((l) => l.worldId === worldId).sort((a, b) => a.order - b.order);
}
