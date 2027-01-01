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
    title: '音を鳴らしてみよう（基礎のキソ）',
    subtitle: '開放弦・交互弾き・ミュート・初バンドセッション',
    description:
      'まずは右手だけでOK！ギター＆ドラムのバッキングに乗せて、太い低音とキレのある「ミュート」を体感します。',
    accentColor: '#FF5E5B',
  },
  {
    id: 2,
    code: 'WORLD 2',
    title: '左手デビュー＆実践TAB譜マスター',
    subtitle: '運指基礎・クロマチック・TAB譜読譜・王道コード進行',
    description:
      '左手で音程をコントロールし、実際のベース譜面「TAB譜」の読み方（弦・フレット・リズム・コード）を実践習得します。',
    accentColor: '#FFBE0B',
  },
  {
    id: 3,
    code: 'WORLD 3',
    title: 'グルーヴ＆五線譜（ヘ音記号）デビュー',
    subtitle: '8ビート・ファンク休符・オクターブ・ヘ音記号・J-ROCKボス',
    description:
      'ロックやファンクの定番グルーヴに加え、実戦で役立つ「五線譜（ヘ音記号）」デビュー！最後はリードギターと熱いセッションへ。',
    accentColor: '#38F29C',
  },
  {
    id: 4,
    code: 'WORLD 4',
    title: '表現テクニック＆バンドスコア読譜',
    subtitle: 'ハンマリング・スライド・ゴースト・2段スコア・フィルイン',
    description:
      'ハンマリングやスライドの滑らかな繋ぎ、ゴーストノートの跳ね感、五線譜＋TABのバンドスコア読譜で一気に上級者へ！',
    accentColor: '#A855F7',
  },
  {
    id: 5,
    code: 'WORLD 5',
    title: 'スラップ・ソロ＆フリージャム（上級）',
    subtitle: 'サム＆プル・ペンタトニックソロ・グランドボス・ジャム',
    description:
      '親指で叩くド派手なスラップ＆プル、歌うミニ・ベースソロ、そしてギター＆ドラムと自由に弾き倒すフリージャムを解禁！',
    accentColor: '#F43F5E',
  },
];

// ================= 共通ビルダー＆コードボイシング（ギター中音域：ベース帯域と分離） =================
const CHORD_VOICINGS: Record<string, number[]> = {
  Em: [55, 59, 64, 67], // G3 B3 E4 G4
  EmPower: [52, 59, 64], // E3 B3 E4
  Em7: [55, 59, 62, 67], // G3 B3 D4 G4
  C: [55, 60, 64, 67], // G3 C4 E4 G4
  CPower: [60, 67, 72], // C4 G4 C5
  Cmaj7: [60, 64, 67, 71], // C4 E4 G4 B4
  G: [55, 59, 62, 67], // G3 B3 D4 G4
  GPower: [55, 62, 67], // G3 D4 G4
  G7: [55, 59, 62, 65], // G3 B3 D4 F4
  D: [57, 62, 66, 69], // A3 D4 F#4 A4
  DPower: [57, 62, 69], // A3 D4 A4
  Dm7: [57, 60, 62, 65], // A3 C4 D4 F4
  A: [57, 61, 64, 69], // A3 C#4 E4 A4
  APower: [57, 64, 69], // A3 E4 A4
  Am: [57, 60, 64, 69], // A3 C4 E4 A4
  Am7: [57, 60, 64, 67], // A3 C4 E4 G4
  A7: [57, 61, 64, 67], // A3 C#4 E4 G4
  F: [57, 60, 65, 69], // A3 C4 F4 A4
  B7: [59, 63, 66, 69], // B3 D#4 F#4 A4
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

// ================= WORLD 1 ビルダー =================
function buildWorld1OpenE(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  for (let beat = 0; beat < 16; beat += 1) {
    notes.push(
      n(beat, 4, 0, 0, 0.9, {
        rightHand: beat % 2 === 0 ? 'I' : 'M',
        label: beat % 4 === 0 ? 'Em' : undefined,
      })
    );
  }
  const chords: ChordEvent[] = [
    ch(0, 3.8, 'Em', 'Em', 'pad'),
    ch(4, 3.8, 'Em', 'Em', 'pad'),
    ch(8, 3.8, 'Em', 'Em', 'pad'),
    ch(12, 3.8, 'Em', 'Em', 'pad'),
  ];
  const leadGuitar: GuitarNoteEvent[] = [
    g(0, 64, 1.8),
    g(2, 67, 1.8),
    g(4, 71, 2.8),
    g(7, 69, 0.9),
    g(8, 67, 1.8),
    g(10, 66, 1.8),
    g(12, 64, 3.6),
  ];
  return { notes, chords, leadGuitar };
}

function buildWorld1FourStrings(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const seq: BassStringNumber[] = [4, 4, 3, 3, 2, 2, 1, 1, 1, 2, 3, 4];
  seq.forEach((str, idx) => {
    notes.push(
      n(idx * 2, str, 0, 0, 1.8, {
        rightHand: idx % 2 === 0 ? 'I' : 'M',
      })
    );
  });
  const chords: ChordEvent[] = [
    ch(0, 3.8, 'Em', 'Em', 'arpeggio'),
    ch(4, 3.8, 'Am', 'Am', 'arpeggio'),
    ch(8, 3.8, 'D', 'D', 'arpeggio'),
    ch(12, 3.8, 'G', 'G', 'arpeggio'),
    ch(16, 1.9, 'G', 'G', 'strum'),
    ch(18, 1.9, 'D', 'D', 'strum'),
    ch(20, 1.9, 'Am', 'Am', 'strum'),
    ch(22, 1.9, 'Em', 'Em', 'strum'),
  ];
  const leadGuitar: GuitarNoteEvent[] = [
    g(0, 67, 1.8),
    g(2, 71, 1.8),
    g(4, 72, 1.8),
    g(6, 69, 1.8),
    g(8, 66, 1.8),
    g(10, 69, 1.8),
    g(12, 71, 1.8),
    g(14, 74, 1.8),
    g(16, 74, 1.8),
    g(18, 69, 1.8),
    g(20, 72, 1.8),
    g(22, 71, 1.9),
  ];
  return { notes, chords, leadGuitar };
}

function buildWorld1Alternate(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const bars: BassStringNumber[] = [4, 3, 4, 3];
  bars.forEach((str, barIdx) => {
    for (let b = 0; b < 4; b++) {
      notes.push(
        n(barIdx * 4 + b, str, 0, 0, 0.85, {
          rightHand: b % 2 === 0 ? 'I' : 'M',
        })
      );
    }
  });
  const chords: ChordEvent[] = [
    ch(0, 1.8, 'Em', 'EmPower', 'power'),
    ch(2, 1.8, 'Em', 'EmPower', 'power'),
    ch(4, 1.8, 'A', 'APower', 'power'),
    ch(6, 1.8, 'A', 'APower', 'power'),
    ch(8, 1.8, 'Em', 'EmPower', 'power'),
    ch(10, 1.8, 'Em', 'EmPower', 'power'),
    ch(12, 1.8, 'A', 'APower', 'power'),
    ch(14, 1.8, 'A', 'APower', 'power'),
  ];
  const leadGuitar: GuitarNoteEvent[] = [
    g(0, 64, 0.9),
    g(1, 67, 0.9),
    g(2, 71, 1.8),
    g(4, 69, 0.9),
    g(5, 73, 0.9),
    g(6, 76, 1.8),
    g(8, 71, 0.9),
    g(9, 67, 0.9),
    g(10, 64, 1.8),
    g(12, 69, 1.8),
    g(14, 73, 1.8),
  ];
  return { notes, chords, leadGuitar };
}

function buildWorld1Mute(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const bars: BassStringNumber[] = [4, 4, 3, 3];
  bars.forEach((str, barIdx) => {
    const base = barIdx * 4;
    notes.push(n(base + 0, str, 0, 0, 0.85, { rightHand: 'I', label: '鳴らす' }));
    notes.push(n(base + 1, str, 0, 0, 0.4, { rightHand: 'M', technique: 'mute', label: '止める!' }));
    notes.push(n(base + 2, str, 0, 0, 0.85, { rightHand: 'I', label: '鳴らす' }));
    notes.push(n(base + 3, str, 0, 0, 0.4, { rightHand: 'M', technique: 'mute', label: '止める!' }));
  });
  // ギターもベースと一緒に1・3拍目で鳴らし、2・4拍目でピタッと止める！
  const chords: ChordEvent[] = [];
  for (let bar = 0; bar < 4; bar++) {
    const sym = bar < 2 ? 'Em' : 'A';
    const key = bar < 2 ? 'EmPower' : 'APower';
    chords.push(ch(bar * 4 + 0, 0.75, sym, key, 'power'));
    chords.push(ch(bar * 4 + 2, 0.75, sym, key, 'power'));
  }
  const leadGuitar: GuitarNoteEvent[] = [
    g(0, 71, 0.7),
    g(2, 67, 0.7),
    g(4, 71, 0.7),
    g(6, 74, 0.7),
    g(8, 73, 0.7),
    g(10, 69, 0.7),
    g(12, 76, 0.7),
    g(14, 73, 0.7),
  ];
  return { notes, chords, leadGuitar };
}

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

    // Bar 2: A
    notes.push(n(o + 4, 3, 0, 0, 0.9, { rightHand: 'M', technique: 'accent', label: 'A' }));
    notes.push(n(o + 5, 3, 0, 0, 0.9, { rightHand: 'I' }));
    notes.push(n(o + 6, 3, 0, 0, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 7, 3, 0, 0, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 7.5, 3, 0, 0, 0.45, { rightHand: 'M' }));

    // Bar 3: D -> A
    notes.push(n(o + 8, 2, 0, 0, 0.9, { rightHand: 'I', technique: 'accent', label: 'D' }));
    notes.push(n(o + 9, 2, 0, 0, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 10, 3, 0, 0, 0.9, { rightHand: 'I', label: 'A' }));
    notes.push(n(o + 11, 3, 0, 0, 0.9, { rightHand: 'M' }));

    // Bar 4: Em キメ
    notes.push(n(o + 12, 4, 0, 0, 0.9, { rightHand: 'I', technique: 'accent', label: 'Em' }));
    notes.push(n(o + 13, 4, 0, 0, 0.4, { rightHand: 'M', technique: 'mute', label: '止める' }));
    notes.push(n(o + 14, 4, 0, 0, 0.9, { rightHand: 'I' }));
    notes.push(n(o + 15, 4, 0, 0, 0.9, { rightHand: 'M' }));

    // バッキングコード
    chords.push(ch(o + 0, 3.8, 'Em', 'EmPower', 'power'));
    chords.push(ch(o + 4, 3.8, 'A', 'APower', 'power'));
    chords.push(ch(o + 8, 1.9, 'D', 'DPower', 'power'));
    chords.push(ch(o + 10, 1.9, 'A', 'APower', 'power'));
    chords.push(ch(o + 12, 0.85, 'Em', 'EmPower', 'power'));
    chords.push(ch(o + 14, 1.9, 'Em', 'EmPower', 'power'));

    // キャッチーな王道ロック・ギターリフ！
    const lift = rep === 1 ? 0 : 0;
    leadGuitar.push(
      g(o + 0, 71 + lift, 1.4),
      g(o + 1.5, 67 + lift, 0.45),
      g(o + 2, 69 + lift, 0.9),
      g(o + 3, 71 + lift, 0.9),
      g(o + 4, 73 + lift, 1.4),
      g(o + 5.5, 69 + lift, 0.45),
      g(o + 6, 71 + lift, 0.9),
      g(o + 7, 73 + lift, 0.9),
      g(o + 8, 74 + lift, 0.9),
      g(o + 9, 76 + lift, 0.9),
      g(o + 10, 73 + lift, 0.9),
      g(o + 11, 71 + lift, 0.9),
      g(o + 12, 76, 0.8),
      g(o + 14, rep === 1 ? 76 : 71, 1.8)
    );
  }

  return { notes, chords, leadGuitar };
}

// ================= WORLD 2 ビルダー =================
function buildWorld2FirstFrets(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const slow: [number, FingerNumber][] = [
    [0, 0],
    [1, 1],
    [2, 2],
    [3, 3],
  ];
  slow.forEach(([fret, finger], i) => {
    notes.push(n(i * 2, 4, fret, finger, 1.7, { rightHand: i % 2 === 0 ? 'I' : 'M' }));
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
    ch(0, 3.8, 'Em', 'Em', 'pad'),
    ch(4, 3.8, 'G', 'G', 'pad'),
    ch(8, 3.8, 'Em', 'Em', 'pad'),
    ch(12, 3.8, 'G→Em', 'Em', 'pad'),
  ];
  const leadGuitar: GuitarNoteEvent[] = [
    g(0, 64, 1.8),
    g(6, 67, 1.8),
    g(8, 64, 1.8),
    g(11, 67, 1.8),
    g(15, 64, 1.0),
  ];
  return { notes, chords, leadGuitar };
}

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
  // クロマチック基礎トレは音程の聞き取りやすさ優先で軽快なミュートカッティングのみ
  const chords: ChordEvent[] = [];
  return { notes, chords, leadGuitar: [] };
}

function buildWorld2StringCrossing(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const pattern: { s: BassStringNumber; f: number; finger: FingerNumber; label: string }[] = [
    { s: 4, f: 3, finger: 2, label: 'G' },
    { s: 4, f: 3, finger: 2, label: '' },
    { s: 3, f: 3, finger: 2, label: 'C' },
    { s: 3, f: 3, finger: 2, label: '' },
    { s: 3, f: 5, finger: 4, label: 'D' },
    { s: 3, f: 5, finger: 4, label: '' },
    { s: 3, f: 3, finger: 2, label: 'C' },
    { s: 4, f: 3, finger: 2, label: 'G' },
  ];
  for (let rep = 0; rep < 2; rep++) {
    pattern.forEach((p, idx) => {
      notes.push(
        n(rep * 8 + idx, p.s, p.f, p.finger, 0.85, {
          rightHand: idx % 2 === 0 ? 'I' : 'M',
          label: p.label || undefined,
        })
      );
    });
  }
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];
  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 8;
    chords.push(ch(o + 0, 1.9, 'G', 'G', 'strum'));
    chords.push(ch(o + 2, 1.9, 'C', 'C', 'strum'));
    chords.push(ch(o + 4, 1.9, 'D', 'D', 'strum'));
    chords.push(ch(o + 6, 0.9, 'C', 'C', 'strum'));
    chords.push(ch(o + 7, 0.9, 'G', 'G', 'strum'));

    leadGuitar.push(
      g(o + 0, 71, 0.9),
      g(o + 1, 74, 0.9),
      g(o + 2, 76, 0.9),
      g(o + 3, 72, 0.9),
      g(o + 4, 74, 0.9),
      g(o + 5, 78, 0.9),
      g(o + 6, 76, 0.9),
      g(o + 7, 74, 0.9)
    );
  }
  return { notes, chords, leadGuitar };
}

/** 【NEW】Stage 2-4: 実践TAB譜マスター（G → D → Em → C の王道ポップロック） */
function buildWorld2TabMaster(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];

  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 16;
    // Bar 1: G (4弦3F) - 4分×2 + 8分×2 + 4分
    notes.push(n(o + 0, 4, 3, 2, 0.9, { rightHand: 'I', technique: 'accent', label: 'G' }));
    notes.push(n(o + 1, 4, 3, 2, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 2, 4, 3, 2, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 2.5, 4, 3, 2, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 3, 3, 2, 1, 0.9, { rightHand: 'I' })); // B→Dへ滑らかに繋ぐ

    // Bar 2: D (3弦5F)
    notes.push(n(o + 4, 3, 5, 4, 0.9, { rightHand: 'M', technique: 'accent', label: 'D' }));
    notes.push(n(o + 5, 3, 5, 4, 0.9, { rightHand: 'I' }));
    notes.push(n(o + 6, 3, 5, 4, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 6.5, 3, 5, 4, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 7, 3, 2, 1, 0.9, { rightHand: 'M' }));

    // Bar 3: Em (4弦開放)
    notes.push(n(o + 8, 4, 0, 0, 0.9, { rightHand: 'I', technique: 'accent', label: 'Em' }));
    notes.push(n(o + 9, 4, 0, 0, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 10, 4, 0, 0, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 10.5, 4, 0, 0, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 11, 4, 3, 2, 0.9, { rightHand: 'I' }));

    // Bar 4: C (3弦3F) -> D経過音
    notes.push(n(o + 12, 3, 3, 2, 0.9, { rightHand: 'M', technique: 'accent', label: 'C' }));
    notes.push(n(o + 13, 3, 3, 2, 0.9, { rightHand: 'I' }));
    notes.push(n(o + 14, 3, 3, 2, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 15, 3, 5, 4, 0.9, { rightHand: 'I', label: 'D' }));

    // 爽やかギターコード
    chords.push(ch(o + 0, 1.9, 'G', 'G', 'strum'));
    chords.push(ch(o + 2, 1.9, 'G', 'G', 'strum'));
    chords.push(ch(o + 4, 1.9, 'D', 'D', 'strum'));
    chords.push(ch(o + 6, 1.9, 'D', 'D', 'strum'));
    chords.push(ch(o + 8, 1.9, 'Em', 'Em', 'strum'));
    chords.push(ch(o + 10, 1.9, 'Em', 'Em', 'strum'));
    chords.push(ch(o + 12, 2.9, 'C', 'C', 'strum'));
    chords.push(ch(o + 15, 0.9, 'D', 'D', 'strum'));

    // 歌うような爽快J-POPリードギター
    leadGuitar.push(
      g(o + 0, 74, 0.9),
      g(o + 1, 71, 0.9),
      g(o + 2, 74, 0.45),
      g(o + 2.5, 76, 0.45),
      g(o + 3, 74, 0.9),
      g(o + 4, 78, 1.4),
      g(o + 5.5, 76, 0.45),
      g(o + 6, 74, 1.8),
      g(o + 8, 71, 0.9),
      g(o + 9, 74, 0.9),
      g(o + 10, 76, 0.9),
      g(o + 11, 74, 0.9),
      g(o + 12, 72, 1.4),
      g(o + 13.5, 71, 0.45),
      g(o + 14, 72, 0.9),
      g(o + 15, 74, 0.9)
    );
  }
  return { notes, chords, leadGuitar };
}

function buildWorld2Boss(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];

  const bars: {
    chord: string;
    voicing: keyof typeof CHORD_VOICINGS;
    notes: [number, BassStringNumber, number, FingerNumber][];
  }[] = [
    {
      chord: 'C',
      voicing: 'C',
      notes: [
        [0, 3, 3, 2],
        [1, 3, 3, 2],
        [2, 3, 3, 2],
        [3, 3, 2, 1], // 経過音 B
      ],
    },
    {
      chord: 'G',
      voicing: 'G',
      notes: [
        [0, 4, 3, 2],
        [1, 4, 3, 2],
        [2, 4, 3, 2],
        [3, 4, 3, 2],
      ],
    },
    {
      chord: 'Am',
      voicing: 'Am',
      notes: [
        [0, 3, 0, 0],
        [1, 3, 0, 0],
        [2, 3, 0, 0],
        [3, 4, 3, 2], // 経過音 G
      ],
    },
    {
      chord: 'F',
      voicing: 'F',
      notes: [
        [0, 4, 1, 1],
        [1, 4, 1, 1],
        [2, 4, 1, 1],
        [3, 4, 3, 3], // 経過音 G→Cへ戻る
      ],
    },
  ];

  for (let rep = 0; rep < 2; rep++) {
    bars.forEach((bar, barIdx) => {
      const base = rep * 16 + barIdx * 4;
      chords.push(ch(base, 1.9, bar.chord, bar.voicing, 'strum'));
      chords.push(ch(base + 2, 1.9, bar.chord, bar.voicing, 'strum'));
      bar.notes.forEach(([offset, s, f, finger], idx) => {
        notes.push(
          n(base + offset, s, f, finger, 0.88, {
            rightHand: idx % 2 === 0 ? 'I' : 'M',
            label: idx === 0 ? bar.chord : undefined,
            technique: idx === 0 ? 'accent' : 'normal',
          })
        );
      });
    });

    // 王道J-POPサビ風のキャッチーなギターメロディ！
    const o = rep * 16;
    leadGuitar.push(
      // C
      g(o + 0, 76, 1.4),
      g(o + 1.5, 74, 0.45),
      g(o + 2, 72, 0.9),
      g(o + 3, 74, 0.9),
      // G
      g(o + 4, 74, 1.4),
      g(o + 5.5, 71, 0.45),
      g(o + 6, 67, 1.8),
      // Am
      g(o + 8, 72, 1.4),
      g(o + 9.5, 71, 0.45),
      g(o + 10, 69, 0.9),
      g(o + 11, 72, 0.9),
      // F
      g(o + 12, 74, 0.9),
      g(o + 13, 76, 0.9),
      g(o + 14, rep === 1 ? 79 : 74, 0.9),
      g(o + 15, rep === 1 ? 76 : 72, 0.9)
    );
  }
  return { notes, chords, leadGuitar };
}

// ================= WORLD 3 ビルダー =================
function buildWorld3EighthRock(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const chordDefs: {
    s: BassStringNumber;
    f: number;
    finger: FingerNumber;
    label: string;
    voicing: keyof typeof CHORD_VOICINGS;
  }[] = [
    { s: 4, f: 0, finger: 0, label: 'Em', voicing: 'EmPower' },
    { s: 3, f: 3, finger: 2, label: 'C', voicing: 'CPower' },
    { s: 4, f: 3, finger: 2, label: 'G', voicing: 'GPower' },
    { s: 3, f: 5, finger: 4, label: 'D', voicing: 'DPower' },
  ];

  chordDefs.forEach((c, barIdx) => {
    const base = barIdx * 4;
    chords.push(ch(base, 1.9, c.label, c.voicing, 'power'));
    chords.push(ch(base + 2, 1.9, c.label, c.voicing, 'power'));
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

  // 疾走ロック・リードギター（これがあると8分ルート弾きが一気にバンドになる！）
  const leadGuitar: GuitarNoteEvent[] = [
    // Em
    g(0, 71, 0.9),
    g(1, 74, 0.45),
    g(1.5, 76, 1.4),
    g(3, 74, 0.45),
    g(3.5, 71, 0.45),
    // C
    g(4, 72, 1.4),
    g(5.5, 71, 0.45),
    g(6, 72, 0.9),
    g(7, 74, 0.9),
    // G
    g(8, 74, 0.9),
    g(9, 76, 0.45),
    g(9.5, 79, 1.4),
    g(11, 76, 0.9),
    // D
    g(12, 74, 1.4),
    g(13.5, 76, 0.45),
    g(14, 78, 1.8),
  ];

  return { notes, chords, leadGuitar };
}

function buildWorld3FunkRests(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];

  for (let bar = 0; bar < 4; bar++) {
    const b = bar * 4;
    if (bar % 2 === 0) {
      notes.push(n(b + 0, 4, 0, 0, 0.55, { rightHand: 'I', technique: 'accent', label: 'Em7' }));
      notes.push(n(b + 1, 4, 0, 0, 0.55, { rightHand: 'M' }));
      notes.push(n(b + 2, 4, 0, 0, 0.55, { rightHand: 'I' }));
      notes.push(n(b + 3.0, 4, 0, 0, 0.4, { rightHand: 'M' }));
      notes.push(n(b + 3.5, 4, 3, 3, 0.4, { rightHand: 'I', label: 'G' }));

      // ベースの隙間（裏拍）にファンクギターの「チャッ！」カッティングが入る！
      chords.push(ch(b + 0.5, 0.25, 'Em7', 'Em7', 'funk-stab'));
      chords.push(ch(b + 1.5, 0.25, 'Em7', 'Em7', 'funk-stab'));
      chords.push(ch(b + 2.5, 0.25, 'Em7', 'Em7', 'funk-stab'));
      leadGuitar.push(g(b + 2.5, 74, 0.35), g(b + 3.5, 76, 0.4));
    } else {
      notes.push(n(b + 0, 4, 5, 4, 0.7, { rightHand: 'M', technique: 'accent', label: 'A7' }));
      notes.push(n(b + 1.5, 4, 3, 2, 0.45, { rightHand: 'I', label: 'G' }));
      notes.push(n(b + 2, 4, 0, 0, 0.8, { rightHand: 'M', label: 'E' }));
      notes.push(n(b + 3, 4, 0, 0, 0.35, { rightHand: 'I', technique: 'mute', label: 'ッ!' }));

      chords.push(ch(b + 0, 0.4, 'A7', 'A7', 'funk-stab'));
      chords.push(ch(b + 1, 0.25, 'A7', 'A7', 'funk-stab'));
      chords.push(ch(b + 2.5, 0.25, 'Em7', 'Em7', 'funk-stab'));
      leadGuitar.push(
        g(b + 0, 73, 0.5),
        g(b + 1.5, 71, 0.4),
        g(b + 2, 76, 0.65)
      );
    }
  }
  return { notes, chords, leadGuitar };
}

function buildWorld3Octave(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const roots: { fret: number; label: string; chord: string; voicing: keyof typeof CHORD_VOICINGS }[] = [
    { fret: 5, label: 'Am', chord: 'Am', voicing: 'Am7' },
    { fret: 3, label: 'G', chord: 'G', voicing: 'G' },
    { fret: 1, label: 'F', chord: 'F', voicing: 'F' },
    { fret: 3, label: 'G', chord: 'G', voicing: 'G' },
  ];

  roots.forEach((r, barIdx) => {
    const b = barIdx * 4;
    // ディスコ＆シティポップ風の裏拍カッティング
    chords.push(ch(b + 0.5, 0.3, r.chord, r.voicing, 'funk-stab'));
    chords.push(ch(b + 1.5, 0.3, r.chord, r.voicing, 'funk-stab'));
    chords.push(ch(b + 2.5, 0.3, r.chord, r.voicing, 'funk-stab'));
    chords.push(ch(b + 3.5, 0.3, r.chord, r.voicing, 'funk-stab'));
    for (let step = 0; step < 4; step++) {
      notes.push(
        n(b + step, 4, r.fret, 1, 0.42, {
          rightHand: 'I',
          technique: step === 0 ? 'accent' : 'normal',
          label: step === 0 ? `${r.label} Oct` : undefined,
        })
      );
      notes.push(
        n(b + step + 0.5, 2, r.fret + 2, 4, 0.42, {
          rightHand: 'M',
        })
      );
    }
  });

  // キラキラ踊れるディスコ・ギターメロディ
  const leadGuitar: GuitarNoteEvent[] = [
    g(0, 76, 0.45),
    g(0.5, 79, 0.45),
    g(1, 81, 0.9),
    g(2.5, 79, 0.45),
    g(3, 76, 0.9),
    g(4, 74, 0.9),
    g(5, 76, 0.45),
    g(5.5, 79, 0.9),
    g(7, 74, 0.9),
    g(8, 72, 0.9),
    g(9, 76, 0.9),
    g(10, 77, 0.9),
    g(11, 76, 0.9),
    g(12, 74, 0.9),
    g(13, 76, 0.9),
    g(14, 79, 1.8),
  ];

  return { notes, chords, leadGuitar };
}

/** 【NEW】Stage 3-4: 五線譜（ヘ音記号）デビュー — 視覚的に追いやすい音高の動き＆美しいメロディ */
function buildWorld3StaffDebut(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];

  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 16;
    // Bar 1: Em（下加線E → 第1線G → 第2線B → 第1線G）五線譜の階段を実感！
    notes.push(n(o + 0, 4, 0, 0, 0.9, { rightHand: 'I', technique: 'accent', label: 'Em' }));
    notes.push(n(o + 1, 4, 3, 2, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 2, 3, 2, 1, 0.9, { rightHand: 'I' }));
    notes.push(n(o + 3, 4, 3, 2, 0.9, { rightHand: 'M' }));

    // Bar 2: C（第2間C → 第3線D → 第2間C → 第2線B）
    notes.push(n(o + 4, 3, 3, 2, 0.9, { rightHand: 'I', technique: 'accent', label: 'C' }));
    notes.push(n(o + 5, 2, 0, 0, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 6, 3, 3, 2, 0.9, { rightHand: 'I' }));
    notes.push(n(o + 7, 3, 2, 1, 0.9, { rightHand: 'M' }));

    // Bar 3: G（第1線G → 第1間A → 第2線B → 第3線D）
    notes.push(n(o + 8, 4, 3, 2, 0.9, { rightHand: 'I', technique: 'accent', label: 'G' }));
    notes.push(n(o + 9, 3, 0, 0, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 10, 3, 2, 1, 0.9, { rightHand: 'I' }));
    notes.push(n(o + 11, 2, 0, 0, 0.9, { rightHand: 'M' }));

    // Bar 4: D（第3線D → 第3線D → 8分でA→B → 次のEmへ！）
    notes.push(n(o + 12, 2, 0, 0, 0.9, { rightHand: 'I', technique: 'accent', label: 'D' }));
    notes.push(n(o + 13, 2, 0, 0, 0.9, { rightHand: 'M' }));
    notes.push(n(o + 14, 3, 0, 0, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 14.5, 3, 2, 1, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 15, 2, 0, 0, 0.9, { rightHand: 'I' }));

    chords.push(ch(o + 0, 3.8, 'Em', 'Em', 'arpeggio'));
    chords.push(ch(o + 4, 3.8, 'C', 'C', 'arpeggio'));
    chords.push(ch(o + 8, 3.8, 'G', 'G', 'arpeggio'));
    chords.push(ch(o + 12, 3.8, 'D', 'D', 'arpeggio'));

    // ベースの上を歌う透き通ったクリーントーン・ギターメロディ
    leadGuitar.push(
      g(o + 0, 71, 1.8),
      g(o + 2, 74, 0.9),
      g(o + 3, 71, 0.9),
      g(o + 4, 72, 1.8),
      g(o + 6, 76, 0.9),
      g(o + 7, 74, 0.9),
      g(o + 8, 71, 1.8),
      g(o + 10, 74, 0.9),
      g(o + 11, 79, 0.9),
      g(o + 12, 78, 1.8),
      g(o + 14, 74, 1.8)
    );
  }
  return { notes, chords, leadGuitar };
}

/** 【全面刷新！】WORLD 3 ボス「ミッドナイト・ドライブ」— 王道J-ROCKセッション＆ユニゾンリフ！ */
function buildWorld3FinalBoss(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];

  // === Aメロ前半（Bar 1-4）: Em → C → G(Oct) → D ===
  // Bar 1: Em（タイトな8ビート＋2拍裏の休符でノリを作る！）
  notes.push(n(0, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em' }));
  notes.push(n(0.5, 4, 0, 0, 0.45, { rightHand: 'M' }));
  notes.push(n(1, 4, 0, 0, 0.55, { rightHand: 'I' }));
  // 1.5 は休符（呼吸＆グルーヴ）
  notes.push(n(2, 4, 0, 0, 0.45, { rightHand: 'M' }));
  notes.push(n(2.5, 4, 0, 0, 0.45, { rightHand: 'I' }));
  notes.push(n(3, 4, 3, 2, 0.45, { rightHand: 'M', label: 'G' }));
  notes.push(n(3.5, 4, 3, 2, 0.45, { rightHand: 'I' }));

  // Bar 2: C（Bar 1と全く同じリズムモチーフで覚えやすく超ノれる！）
  notes.push(n(4, 3, 3, 2, 0.45, { rightHand: 'I', technique: 'accent', label: 'C' }));
  notes.push(n(4.5, 3, 3, 2, 0.45, { rightHand: 'M' }));
  notes.push(n(5, 3, 3, 2, 0.55, { rightHand: 'I' }));
  // 5.5 は休符
  notes.push(n(6, 3, 3, 2, 0.45, { rightHand: 'M' }));
  notes.push(n(6.5, 3, 3, 2, 0.45, { rightHand: 'I' }));
  notes.push(n(7, 3, 5, 4, 0.45, { rightHand: 'M', label: 'D' }));
  notes.push(n(7.5, 3, 5, 4, 0.45, { rightHand: 'I' }));

  // Bar 3: G（W3-3で習った4弦→2弦オクターブ奏法で跳ねる！）
  notes.push(n(8, 4, 3, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'G Oct' }));
  notes.push(n(8.5, 2, 5, 4, 0.45, { rightHand: 'M' }));
  notes.push(n(9, 4, 3, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(9.5, 2, 5, 4, 0.45, { rightHand: 'M' }));
  notes.push(n(10, 4, 3, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(10.5, 2, 5, 4, 0.45, { rightHand: 'M' }));
  notes.push(n(11, 4, 3, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(11.5, 4, 5, 3, 0.45, { rightHand: 'M', label: 'A' }));

  // Bar 4: D（力強い8分プッシュ→サビへ向かうキメ！）
  notes.push(n(12, 3, 5, 4, 0.45, { rightHand: 'I', technique: 'accent', label: 'D' }));
  notes.push(n(12.5, 3, 5, 4, 0.45, { rightHand: 'M' }));
  notes.push(n(13, 3, 5, 4, 0.45, { rightHand: 'I' }));
  notes.push(n(13.5, 3, 5, 4, 0.45, { rightHand: 'M' }));
  notes.push(n(14, 3, 5, 4, 0.85, { rightHand: 'I' }));
  notes.push(n(15, 3, 2, 1, 0.45, { rightHand: 'M', label: 'B' }));
  notes.push(n(15.5, 3, 5, 4, 0.45, { rightHand: 'I', label: 'D' }));

  // === サビ後半（Bar 5-8）: オクターブ爆発 → ギターとユニゾン・リフ → 決め！ ===
  // Bar 5: Em オクターブ・ドライブ
  notes.push(n(16, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em' }));
  notes.push(n(16.5, 2, 2, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(17, 4, 0, 0, 0.45, { rightHand: 'I' }));
  notes.push(n(17.5, 2, 2, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(18, 4, 0, 0, 0.45, { rightHand: 'I' }));
  notes.push(n(18.5, 4, 0, 0, 0.45, { rightHand: 'M' }));
  notes.push(n(19, 4, 3, 2, 0.45, { rightHand: 'I', label: 'G' }));
  notes.push(n(19.5, 4, 5, 4, 0.45, { rightHand: 'M', label: 'A' }));

  // Bar 6: C ドライブ8ビート
  notes.push(n(20, 3, 3, 2, 0.45, { rightHand: 'I', technique: 'accent', label: 'C' }));
  notes.push(n(20.5, 3, 3, 2, 0.45, { rightHand: 'M' }));
  notes.push(n(21, 3, 3, 2, 0.45, { rightHand: 'I' }));
  notes.push(n(21.5, 3, 3, 2, 0.45, { rightHand: 'M' }));
  notes.push(n(22, 3, 3, 2, 0.45, { rightHand: 'I' }));
  notes.push(n(22.5, 3, 3, 2, 0.45, { rightHand: 'M' }));
  notes.push(n(23, 3, 5, 4, 0.45, { rightHand: 'I', label: 'D' }));
  notes.push(n(23.5, 3, 3, 2, 0.45, { rightHand: 'M', label: 'C' }));

  // Bar 7: ★ギターと完全ユニゾン・リフ！（G-G-A-B | D-D-E-D）
  notes.push(n(24, 4, 3, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'UNISON!' }));
  notes.push(n(24.5, 4, 3, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(25, 4, 5, 3, 0.45, { rightHand: 'I', label: 'A' }));
  notes.push(n(25.5, 3, 2, 1, 0.45, { rightHand: 'M', label: 'B' }));
  notes.push(n(26, 3, 5, 4, 0.45, { rightHand: 'I', technique: 'accent', label: 'D' }));
  notes.push(n(26.5, 3, 5, 4, 0.45, { rightHand: 'M' }));
  notes.push(n(27, 2, 2, 1, 0.45, { rightHand: 'I', label: 'E' }));
  notes.push(n(27.5, 3, 5, 4, 0.45, { rightHand: 'M', label: 'D' }));

  // Bar 8: バンド全員でバシッと決めるエンディング！
  notes.push(n(28, 4, 0, 0, 0.55, { rightHand: 'I', technique: 'accent', label: 'Em!' }));
  notes.push(n(29, 4, 0, 0, 0.35, { rightHand: 'M', technique: 'mute', label: 'ッ!' }));
  notes.push(n(30, 4, 0, 0, 1.8, { rightHand: 'I', technique: 'accent', label: 'FINISH!' }));

  const chords: ChordEvent[] = [
    // Aメロ
    ch(0, 1.5, 'Em', 'EmPower', 'power'),
    ch(2, 1.9, 'Em', 'EmPower', 'power'),
    ch(4, 1.5, 'C', 'CPower', 'power'),
    ch(6, 1.9, 'C', 'CPower', 'power'),
    ch(8, 1.9, 'G', 'GPower', 'power'),
    ch(10, 1.9, 'G', 'GPower', 'power'),
    ch(12, 1.9, 'D', 'DPower', 'power'),
    ch(14, 1.9, 'D', 'DPower', 'power'),
    // サビ
    ch(16, 1.9, 'Em', 'EmPower', 'power'),
    ch(18, 1.9, 'Em', 'EmPower', 'power'),
    ch(20, 1.9, 'C', 'CPower', 'power'),
    ch(22, 1.9, 'C', 'CPower', 'power'),
    ch(24, 1.9, 'G', 'GPower', 'power'),
    ch(26, 1.9, 'D', 'DPower', 'power'),
    ch(28, 0.6, 'Em', 'EmPower', 'power'),
    ch(30, 1.9, 'Em', 'EmPower', 'power'),
  ];

  // 疾走感抜群のJ-ROCKリードギター！7小節目はベースと完全ユニゾンで鳥肌モノ！
  const leadGuitar: GuitarNoteEvent[] = [
    // Bar 1 (Em)
    g(0, 71, 1.35),
    g(1.5, 67, 0.45),
    g(2, 69, 0.9),
    g(3, 71, 0.9),
    // Bar 2 (C)
    g(4, 72, 1.35),
    g(5.5, 71, 0.45),
    g(6, 69, 0.9),
    g(7, 67, 0.9),
    // Bar 3 (G)
    g(8, 74, 1.35),
    g(9.5, 71, 0.45),
    g(10, 67, 0.9),
    g(11, 69, 0.9),
    // Bar 4 (D)
    g(12, 69, 0.9),
    g(13, 71, 0.45),
    g(13.5, 69, 0.45),
    g(14, 66, 0.9),
    g(15, 74, 0.9),
    // Bar 5 (Em サビ!)
    g(16, 76, 1.35),
    g(17.5, 74, 0.45),
    g(18, 71, 0.9),
    g(19, 67, 0.45),
    g(19.5, 69, 0.45),
    // Bar 6 (C サビ高揚!)
    g(20, 72, 0.9),
    g(21, 74, 0.45),
    g(21.5, 76, 0.45),
    g(22, 74, 0.9),
    g(23, 72, 0.9),
    // Bar 7 (★ベースと完全ユニゾンリフ！ G-G-A-B | D-D-E-D)
    g(24, 67, 0.42),
    g(24.5, 67, 0.42),
    g(25, 69, 0.42),
    g(25.5, 71, 0.42),
    g(26, 74, 0.42),
    g(26.5, 74, 0.42),
    g(27, 76, 0.42),
    g(27.5, 74, 0.42),
    // Bar 8 (キメ!)
    g(28, 76, 0.55),
    g(30, 76, 1.9),
  ];

  return { notes, chords, leadGuitar };
}

// ================= WORLD 4 ビルダー =================
function buildWorld4HammerPull(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  // Bar 1: Em レガート
  notes.push(n(0, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em' }));
  notes.push(n(0.5, 4, 2, 1, 0.9, { technique: 'hammer', label: 'H' }));
  notes.push(n(1.5, 4, 0, 0, 0.45, { rightHand: 'M' }));
  notes.push(n(2, 4, 3, 2, 0.45, { rightHand: 'I', label: 'G' }));
  notes.push(n(2.5, 4, 2, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(3, 4, 0, 0, 0.9, { technique: 'pull', label: 'P' }));

  // Bar 2: Am レガート
  notes.push(n(4, 3, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Am' }));
  notes.push(n(4.5, 3, 2, 1, 0.9, { technique: 'hammer', label: 'H' }));
  notes.push(n(5.5, 3, 0, 0, 0.45, { rightHand: 'M' }));
  notes.push(n(6, 3, 3, 2, 0.45, { rightHand: 'I', label: 'C' }));
  notes.push(n(6.5, 3, 2, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(7, 3, 0, 0, 0.9, { technique: 'pull', label: 'P' }));

  // Bar 3: Em ロック上昇ハンマリングリフ
  notes.push(n(8, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em' }));
  notes.push(n(8.5, 4, 0, 0, 0.45, { rightHand: 'M' }));
  notes.push(n(9, 3, 0, 0, 0.45, { rightHand: 'I' }));
  notes.push(n(9.5, 3, 2, 1, 0.85, { technique: 'hammer', label: 'H' }));
  notes.push(n(10.5, 2, 0, 0, 0.45, { rightHand: 'M' }));
  notes.push(n(11, 2, 2, 1, 0.85, { technique: 'hammer', label: 'H' }));

  // Bar 4: プリング下降→着地
  notes.push(n(12, 2, 2, 1, 0.45, { rightHand: 'I', technique: 'accent' }));
  notes.push(n(12.5, 2, 0, 0, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(13, 3, 2, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(13.5, 3, 0, 0, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(14, 4, 3, 2, 0.45, { rightHand: 'I' }));
  notes.push(n(14.5, 4, 0, 0, 1.3, { technique: 'pull', label: 'E!' }));

  const chords: ChordEvent[] = [
    ch(0, 3.8, 'Em', 'EmPower', 'power'),
    ch(4, 3.8, 'Am', 'Am', 'power'),
    ch(8, 3.8, 'Em', 'EmPower', 'power'),
    ch(12, 1.9, 'D', 'DPower', 'power'),
    ch(14, 1.9, 'Em', 'EmPower', 'power'),
  ];
  const leadGuitar: GuitarNoteEvent[] = [
    g(0, 71, 1.8),
    g(2, 74, 0.9),
    g(3, 71, 0.9),
    g(4, 72, 1.8),
    g(6, 76, 0.9),
    g(7, 72, 0.9),
    g(8, 71, 1.4),
    g(9.5, 74, 0.9),
    g(11, 76, 0.9),
    g(12, 74, 0.9),
    g(13, 71, 0.9),
    g(14.5, 76, 1.4),
  ];
  return { notes, chords, leadGuitar };
}

function buildWorld4Slide(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  // Bar 1: G -> A -> B
  notes.push(n(0, 4, 3, 1, 0.9, { rightHand: 'I', technique: 'accent', label: 'G' }));
  notes.push(n(1, 4, 5, 1, 0.9, { technique: 'slide', slideFromFret: 3, label: '3→5' }));
  notes.push(n(2, 4, 5, 1, 0.9, { rightHand: 'M', label: 'A' }));
  notes.push(n(3, 4, 7, 3, 0.9, { technique: 'slide', slideFromFret: 5, label: '5→7' }));

  // Bar 2: C -> D -> E -> D
  notes.push(n(4, 3, 3, 1, 0.9, { rightHand: 'I', technique: 'accent', label: 'C' }));
  notes.push(n(5, 3, 5, 1, 0.9, { technique: 'slide', slideFromFret: 3, label: '3→5' }));
  notes.push(n(6, 3, 7, 3, 0.9, { technique: 'slide', slideFromFret: 5, label: '5→7' }));
  notes.push(n(7, 3, 5, 1, 0.9, { technique: 'slide', slideFromFret: 7, label: '7→5' }));

  // Bar 3: Em -> G/A -> D/E
  notes.push(n(8, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em' }));
  notes.push(n(8.5, 4, 0, 0, 0.45, { rightHand: 'M' }));
  notes.push(n(9, 4, 3, 1, 0.45, { rightHand: 'I', label: 'G' }));
  notes.push(n(9.5, 4, 5, 1, 0.85, { technique: 'slide', slideFromFret: 3, label: 'SLIDE' }));
  notes.push(n(10.5, 3, 5, 1, 0.45, { rightHand: 'M', label: 'D' }));
  notes.push(n(11, 3, 7, 3, 0.85, { technique: 'slide', slideFromFret: 5, label: '5→7' }));

  // Bar 4: 歌うハイポジション・スライド決め
  notes.push(n(12, 2, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'G' }));
  notes.push(n(12.5, 2, 7, 3, 0.9, { technique: 'slide', slideFromFret: 5, label: '5→7' }));
  notes.push(n(13.5, 2, 5, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(14, 3, 7, 3, 0.45, { rightHand: 'I' }));
  notes.push(n(14.5, 3, 5, 1, 0.45, { technique: 'slide', slideFromFret: 7 }));
  notes.push(n(15, 4, 0, 0, 0.9, { rightHand: 'M', technique: 'accent', label: 'Em' }));

  const chords: ChordEvent[] = [
    ch(0, 1.9, 'G', 'G', 'strum'),
    ch(2, 1.9, 'Am', 'Am', 'strum'),
    ch(4, 1.9, 'C', 'C', 'strum'),
    ch(6, 1.9, 'D', 'D', 'strum'),
    ch(8, 3.8, 'Em', 'Em', 'strum'),
    ch(12, 2.8, 'G→D', 'G', 'strum'),
    ch(15, 1.0, 'Em', 'Em', 'strum'),
  ];
  const leadGuitar: GuitarNoteEvent[] = [
    g(0, 74, 1.8),
    g(2, 76, 1.8, { bend: 1 }),
    g(4, 72, 1.8),
    g(6, 74, 1.8),
    g(8, 76, 1.4),
    g(9.5, 74, 0.9),
    g(11, 71, 0.9),
    g(12, 74, 1.3),
    g(13.5, 71, 0.9),
    g(15, 76, 1.0),
  ];
  return { notes, chords, leadGuitar };
}

function buildWorld4GhostFunk(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];

  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 8;
    // Bar 1 / 3: Em7
    notes.push(n(o + 0, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em7' }));
    notes.push(n(o + 0.5, 4, 0, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
    notes.push(n(o + 1, 4, 0, 0, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 1.5, 2, 2, 1, 0.45, { rightHand: 'M', label: 'Oct' }));
    notes.push(n(o + 2, 4, 0, 1, 0.35, { rightHand: 'I', technique: 'ghost' }));
    notes.push(n(o + 2.5, 4, 3, 2, 0.45, { rightHand: 'M', label: 'G' }));
    notes.push(n(o + 3, 3, 2, 1, 0.45, { rightHand: 'I', label: 'B' }));
    notes.push(n(o + 3.5, 3, 2, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));

    // Bar 2 / 4: A7 -> G -> E
    notes.push(n(o + 4, 4, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'A7' }));
    notes.push(n(o + 4.5, 4, 5, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
    notes.push(n(o + 5, 2, 7, 4, 0.45, { rightHand: 'I', label: 'Oct' }));
    notes.push(n(o + 5.5, 4, 5, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
    notes.push(n(o + 6, 4, 3, 1, 0.45, { rightHand: 'I', label: 'G' }));
    notes.push(n(o + 6.5, 4, 3, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
    notes.push(n(o + 7, 4, 2, 1, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 7.5, 4, 3, 2, 0.45, { rightHand: 'M' }));

    chords.push(ch(o + 0.5, 0.25, 'Em7', 'Em7', 'funk-stab'));
    chords.push(ch(o + 2, 0.25, 'Em7', 'Em7', 'funk-stab'));
    chords.push(ch(o + 3.5, 0.25, 'Em7', 'Em7', 'funk-stab'));
    chords.push(ch(o + 4.5, 0.25, 'A7', 'A7', 'funk-stab'));
    chords.push(ch(o + 6, 0.25, 'G', 'G', 'funk-stab'));
    chords.push(ch(o + 7.5, 0.25, 'G', 'G', 'funk-stab'));

    leadGuitar.push(
      g(o + 1.5, 76, 0.45),
      g(o + 2.5, 74, 0.45),
      g(o + 3, 71, 0.45),
      g(o + 5, 73, 0.5),
      g(o + 6, 74, 0.45),
      g(o + 7, 76, 0.65)
    );
  }
  return { notes, chords, leadGuitar };
}

/** 【NEW】Stage 4-4: バンドスコア実践読譜（シティポップ Am7 → Dm7 → G7 → Cmaj7） */
function buildWorld4BandScore(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];

  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 16;
    // Bar 1: Am7（A→C→E→G のおしゃれなアルペジオ＋ハンマリング）
    notes.push(n(o + 0, 3, 0, 0, 0.85, { rightHand: 'I', technique: 'accent', label: 'Am7' }));
    notes.push(n(o + 1, 3, 3, 2, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 1.5, 2, 2, 1, 0.85, { rightHand: 'I' }));
    notes.push(n(o + 2.5, 2, 0, 0, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 3, 2, 2, 1, 0.45, { technique: 'hammer', label: 'H' }));
    notes.push(n(o + 3.5, 1, 0, 0, 0.45, { rightHand: 'I' }));

    // Bar 2: Dm7（D→F→A の温かいベースライン）
    notes.push(n(o + 4, 2, 0, 0, 0.85, { rightHand: 'M', technique: 'accent', label: 'Dm7' }));
    notes.push(n(o + 5, 2, 3, 3, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 5.5, 1, 2, 1, 0.85, { rightHand: 'M' }));
    notes.push(n(o + 6.5, 2, 3, 3, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 7, 2, 0, 0, 0.85, { rightHand: 'M' }));

    // Bar 3: G7（G→B→D→F 都会的なウォーキング＆スライド）
    notes.push(n(o + 8, 4, 3, 1, 0.85, { rightHand: 'I', technique: 'accent', label: 'G7' }));
    notes.push(n(o + 9, 3, 2, 1, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 9.5, 3, 5, 4, 0.85, { technique: 'slide', slideFromFret: 2, label: '2→5' }));
    notes.push(n(o + 10.5, 2, 3, 2, 0.45, { rightHand: 'I' }));
    notes.push(n(o + 11, 2, 2, 1, 0.85, { rightHand: 'M' }));

    // Bar 4: Cmaj7（C→E→G→B→A へ滑らか解決！）
    notes.push(n(o + 12, 3, 3, 2, 0.85, { rightHand: 'I', technique: 'accent', label: 'Cmaj7' }));
    notes.push(n(o + 13, 2, 2, 1, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 13.5, 1, 0, 0, 0.85, { rightHand: 'I' }));
    notes.push(n(o + 14.5, 3, 3, 2, 0.45, { rightHand: 'M' }));
    notes.push(n(o + 15, 3, 2, 1, 0.85, { rightHand: 'I', label: 'B' }));

    // シティポップ風エレピ＆クリーンカッティング
    chords.push(ch(o + 0, 1.9, 'Am7', 'Am7', 'pad'));
    chords.push(ch(o + 2.5, 0.35, 'Am7', 'Am7', 'funk-stab'));
    chords.push(ch(o + 4, 1.9, 'Dm7', 'Dm7', 'pad'));
    chords.push(ch(o + 6.5, 0.35, 'Dm7', 'Dm7', 'funk-stab'));
    chords.push(ch(o + 8, 1.9, 'G7', 'G7', 'pad'));
    chords.push(ch(o + 10.5, 0.35, 'G7', 'G7', 'funk-stab'));
    chords.push(ch(o + 12, 2.8, 'Cmaj7', 'Cmaj7', 'pad'));
    chords.push(ch(o + 15, 0.8, 'G/B', 'G', 'strum'));

    // おしゃれなシティポップ・クリーンギター・リード
    leadGuitar.push(
      g(o + 0, 76, 1.3),
      g(o + 1.5, 79, 0.9),
      g(o + 2.5, 76, 0.45),
      g(o + 3, 72, 0.9),
      g(o + 4, 74, 1.3),
      g(o + 5.5, 77, 0.9),
      g(o + 6.5, 76, 0.45),
      g(o + 7, 74, 0.9),
      g(o + 8, 71, 0.9),
      g(o + 9, 74, 0.9),
      g(o + 10, 77, 0.9),
      g(o + 11, 76, 0.9),
      g(o + 12, 76, 1.8),
      g(o + 14, rep === 1 ? 72 : 74, 1.6)
    );
  }
  return { notes, chords, leadGuitar };
}

function buildWorld4BossFillIn(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  // Bar 1: Em ファンキーグルーヴ
  notes.push(n(0, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em7' }));
  notes.push(n(0.5, 4, 0, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  notes.push(n(1, 4, 0, 0, 0.45, { rightHand: 'I' }));
  notes.push(n(1.5, 4, 2, 1, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(2, 3, 2, 1, 0.85, { rightHand: 'M', label: 'B' }));
  notes.push(n(3, 4, 3, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(3.5, 4, 5, 1, 0.45, { technique: 'slide', slideFromFret: 3, label: '3→5' }));

  // Bar 2: C -> D スライド推進
  notes.push(n(4, 3, 3, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'C' }));
  notes.push(n(4.5, 3, 3, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  notes.push(n(5, 1, 5, 4, 0.45, { rightHand: 'I', label: 'Oct' }));
  notes.push(n(5.5, 3, 3, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(6, 3, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'D' }));
  notes.push(n(6.5, 3, 7, 3, 0.45, { technique: 'slide', slideFromFret: 5, label: '5→7' }));
  notes.push(n(7, 2, 5, 1, 0.85, { rightHand: 'M' }));

  // Bar 3: Em オクターブ＆ゴースト
  notes.push(n(8, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em7' }));
  notes.push(n(8.5, 4, 0, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  notes.push(n(9, 2, 2, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(9.5, 4, 0, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  notes.push(n(10, 4, 3, 2, 0.45, { rightHand: 'I', label: 'G' }));
  notes.push(n(10.5, 4, 5, 4, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(11, 3, 5, 1, 0.85, { rightHand: 'M' }));

  // Bar 4: ★ベース主役フィルイン①（ここでギターがスッと引いてベースが映える！）
  notes.push(n(12, 3, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'FILL!' }));
  notes.push(n(12.5, 3, 7, 3, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(13, 2, 5, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(13.5, 2, 7, 3, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(14, 1, 7, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(14.5, 1, 9, 3, 0.45, { technique: 'slide', slideFromFret: 7, label: '7→9' }));
  notes.push(n(15, 1, 7, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(15.5, 2, 7, 3, 0.45, { rightHand: 'M' }));

  // Bar 5: G -> A グルーヴ
  notes.push(n(16, 4, 3, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'G' }));
  notes.push(n(16.5, 4, 3, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  notes.push(n(17, 2, 5, 4, 0.45, { rightHand: 'I' }));
  notes.push(n(17.5, 4, 3, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  notes.push(n(18, 4, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'A7' }));
  notes.push(n(18.5, 4, 7, 3, 0.45, { technique: 'slide', slideFromFret: 5, label: '5→7' }));
  notes.push(n(19, 3, 5, 1, 0.85, { rightHand: 'M' }));

  // Bar 6: C -> B7 緊張感
  notes.push(n(20, 3, 3, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'C' }));
  notes.push(n(20.5, 3, 3, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  notes.push(n(21, 3, 3, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(21.5, 3, 5, 3, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(22, 3, 2, 1, 0.45, { rightHand: 'M', technique: 'accent', label: 'B7' }));
  notes.push(n(22.5, 3, 2, 1, 0.35, { rightHand: 'I', technique: 'ghost' }));
  notes.push(n(23, 2, 4, 4, 0.85, { rightHand: 'M' }));

  // Bar 7: ★プロ仕様 フィルイン②（1弦9Fからの華麗な下降）
  notes.push(n(24, 1, 9, 3, 0.45, { rightHand: 'I', technique: 'accent', label: 'FILL 2!' }));
  notes.push(n(24.5, 1, 7, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(25, 2, 9, 3, 0.45, { rightHand: 'M' }));
  notes.push(n(25.5, 2, 7, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(26, 2, 5, 1, 0.45, { technique: 'slide', slideFromFret: 7, label: '7→5' }));
  notes.push(n(26.5, 3, 7, 3, 0.45, { rightHand: 'I' }));
  notes.push(n(27, 3, 5, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(27.5, 4, 7, 3, 0.45, { rightHand: 'M' }));

  // Bar 8: 決めエンディング！
  notes.push(n(28, 4, 5, 1, 0.45, { rightHand: 'I', label: 'A' }));
  notes.push(n(28.5, 4, 3, 1, 0.45, { technique: 'slide', slideFromFret: 5 }));
  notes.push(n(29, 4, 0, 0, 0.45, { rightHand: 'M', technique: 'accent', label: 'E!' }));
  notes.push(n(29.5, 4, 0, 1, 0.35, { rightHand: 'I', technique: 'mute', label: 'ッ!' }));
  notes.push(n(30, 4, 0, 0, 1.8, { rightHand: 'M', technique: 'accent', label: 'PRO!' }));

  const chords: ChordEvent[] = [
    ch(0, 0.4, 'Em7', 'Em7', 'funk-stab'),
    ch(2, 0.4, 'Em7', 'Em7', 'funk-stab'),
    ch(4, 1.5, 'C', 'C', 'strum'),
    ch(6, 1.5, 'D', 'D', 'strum'),
    ch(8, 0.4, 'Em7', 'Em7', 'funk-stab'),
    ch(10, 0.4, 'Em7', 'Em7', 'funk-stab'),
    ch(12, 0.5, 'D (BREAK)', 'D', 'funk-stab'), // ベースフィルのためブレイク！
    ch(16, 0.4, 'G', 'G', 'funk-stab'),
    ch(18, 0.4, 'A7', 'A7', 'funk-stab'),
    ch(20, 1.5, 'C', 'C', 'strum'),
    ch(22, 1.5, 'B7', 'B7', 'strum'),
    ch(24, 0.5, 'Em (BREAK)', 'Em7', 'funk-stab'), // ベースフィル②のためブレイク！
    ch(28, 0.45, 'A7', 'A7', 'funk-stab'),
    ch(29, 0.45, 'Em', 'EmPower', 'power'),
    ch(30, 1.9, 'Em', 'EmPower', 'power'),
  ];

  // グルーヴ小節ではギターがリードを弾き、フィル小節(Bar 4 & 7)ではスッと主役をベースに譲る掛け合い！
  const leadGuitar: GuitarNoteEvent[] = [
    g(0, 76, 0.9),
    g(1.5, 74, 0.45),
    g(2, 71, 1.4),
    g(4, 72, 0.9),
    g(5, 76, 0.9),
    g(6, 74, 1.6),
    g(8, 79, 0.9),
    g(9.5, 76, 0.45),
    g(10, 74, 0.9),
    g(11, 71, 0.8),
    // Bar 4: ベースに主役を譲る！
    g(16, 74, 0.9),
    g(17.5, 76, 0.45),
    g(18, 73, 1.4),
    g(20, 72, 0.9),
    g(21, 76, 0.9),
    g(22, 75, 1.5, { bend: 1 }),
    // Bar 7: ベースに主役を譲る！
    g(28, 76, 0.45),
    g(28.5, 74, 0.45),
    g(29, 71, 0.45),
    g(30, 76, 1.9),
  ];

  return { notes, chords, leadGuitar };
}

// ================= WORLD 5 ビルダー =================
function buildWorld5SlapThumb(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  const chords: ChordEvent[] = [];
  const leadGuitar: GuitarNoteEvent[] = [];

  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 8;
    notes.push(n(o + 0, 4, 0, 0, 0.7, { rightHand: 'T', technique: 'slap', label: 'SLAP E' }));
    notes.push(n(o + 1, 4, 0, 0, 0.7, { rightHand: 'T', technique: 'slap' }));
    notes.push(n(o + 2, 4, 0, 1, 0.35, { rightHand: 'T', technique: 'ghost', label: '×' }));
    notes.push(n(o + 2.5, 4, 0, 0, 0.45, { rightHand: 'T', technique: 'slap' }));
    notes.push(n(o + 3, 4, 3, 2, 0.8, { rightHand: 'T', technique: 'slap', label: 'G' }));

    notes.push(n(o + 4, 3, 0, 0, 0.7, { rightHand: 'T', technique: 'slap', label: 'SLAP A' }));
    notes.push(n(o + 5, 3, 0, 0, 0.7, { rightHand: 'T', technique: 'slap' }));
    notes.push(n(o + 6, 3, 3, 2, 0.45, { rightHand: 'T', technique: 'slap', label: 'C' }));
    notes.push(n(o + 6.5, 3, 5, 4, 0.45, { rightHand: 'T', technique: 'slap', label: 'D' }));
    notes.push(n(o + 7, 4, 0, 0, 0.85, { rightHand: 'T', technique: 'slap', label: 'E' }));

    chords.push(ch(o + 0.5, 0.25, 'Em7', 'Em7', 'funk-stab'));
    chords.push(ch(o + 2, 0.25, 'Em7', 'Em7', 'funk-stab'));
    chords.push(ch(o + 4.5, 0.25, 'A7', 'A7', 'funk-stab'));
    chords.push(ch(o + 6, 0.25, 'C→D', 'D', 'funk-stab'));
    leadGuitar.push(
      g(o + 1.5, 76, 0.45),
      g(o + 3, 74, 0.6),
      g(o + 5.5, 73, 0.45),
      g(o + 7, 76, 0.6)
    );
  }
  return { notes, chords, leadGuitar };
}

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
    leadMidi: number;
  }[] = [
    { lowStr: 4, lowFret: 0, highStr: 2, highFret: 2, label: 'Em7', chord: 'Em7', voicing: 'Em7', leadMidi: 76 },
    { lowStr: 4, lowFret: 3, highStr: 2, highFret: 5, label: 'G', chord: 'G', voicing: 'G', leadMidi: 74 },
    { lowStr: 4, lowFret: 5, highStr: 2, highFret: 7, label: 'A7', chord: 'A7', voicing: 'A7', leadMidi: 73 },
    { lowStr: 3, lowFret: 5, highStr: 1, highFret: 7, label: 'D', chord: 'D', voicing: 'D', leadMidi: 74 },
  ];

  chordList.forEach((c, barIdx) => {
    const b = barIdx * 4;
    const lowFinger: FingerNumber = c.lowFret === 0 ? 0 : 1;
    const highFinger: FingerNumber = c.lowFret === 0 ? 1 : 4;
    notes.push(n(b + 0, c.lowStr, c.lowFret, lowFinger, 0.42, { rightHand: 'T', technique: 'slap', label: c.label }));
    notes.push(n(b + 0.5, c.highStr, c.highFret, highFinger, 0.42, { rightHand: 'P', technique: 'pop', label: 'POP' }));
    notes.push(n(b + 1, c.lowStr, c.lowFret, 1, 0.35, { rightHand: 'T', technique: 'ghost' }));
    notes.push(n(b + 1.5, c.lowStr, c.lowFret, lowFinger, 0.42, { rightHand: 'T', technique: 'slap' }));
    notes.push(n(b + 2, c.highStr, c.highFret, highFinger, 0.42, { rightHand: 'P', technique: 'pop', label: 'POP' }));
    notes.push(n(b + 2.5, c.lowStr, c.lowFret, lowFinger, 0.42, { rightHand: 'T', technique: 'slap' }));
    notes.push(n(b + 3, c.lowStr, c.lowFret, lowFinger, 0.42, { rightHand: 'T', technique: 'slap' }));
    notes.push(n(b + 3.5, c.highStr, c.highFret, highFinger, 0.42, { rightHand: 'P', technique: 'pop', label: 'POP!' }));

    chords.push(ch(b + 1, 0.25, c.chord, c.voicing, 'funk-stab'));
    chords.push(ch(b + 2.5, 0.25, c.chord, c.voicing, 'funk-stab'));
    leadGuitar.push(g(b + 0, c.leadMidi, 0.45), g(b + 2, c.leadMidi + 3, 0.6));
  });

  return { notes, chords, leadGuitar };
}

function buildWorld5PentatonicSolo(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  // Bar 1: Eマイナーペンタトニック上昇
  notes.push(n(0, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'E Penta' }));
  notes.push(n(0.5, 4, 3, 2, 0.45, { rightHand: 'M', label: 'G' }));
  notes.push(n(1, 3, 0, 0, 0.45, { rightHand: 'I', label: 'A' }));
  notes.push(n(1.5, 3, 2, 1, 0.45, { technique: 'hammer', label: 'B' }));
  notes.push(n(2, 2, 0, 0, 0.45, { rightHand: 'M', label: 'D' }));
  notes.push(n(2.5, 2, 2, 1, 0.45, { technique: 'hammer', label: 'E' }));
  notes.push(n(3, 1, 0, 0, 0.45, { rightHand: 'I', label: 'G' }));
  notes.push(n(3.5, 1, 2, 1, 0.45, { rightHand: 'M', label: 'A' }));

  // Bar 2: ハイポジションへ
  notes.push(n(4, 1, 4, 3, 0.45, { technique: 'slide', slideFromFret: 2, label: '2→4' }));
  notes.push(n(4.5, 1, 7, 1, 0.45, { rightHand: 'I', label: 'D' }));
  notes.push(n(5, 1, 9, 3, 0.9, { technique: 'hammer', label: 'E' }));
  notes.push(n(6, 1, 7, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(6.5, 2, 9, 3, 0.45, { rightHand: 'M' }));
  notes.push(n(7, 2, 7, 1, 0.85, { rightHand: 'I' }));

  // Bar 3: ★ミニソロ前半
  notes.push(n(8, 1, 9, 3, 0.85, { rightHand: 'I', technique: 'accent', label: 'SOLO!' }));
  notes.push(n(9, 1, 7, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(9.5, 1, 9, 3, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(10, 1, 12, 4, 0.9, { technique: 'slide', slideFromFret: 9, label: '9→12!' }));
  notes.push(n(11, 1, 9, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(11.5, 1, 7, 1, 0.45, { technique: 'slide', slideFromFret: 9 }));

  // Bar 4: ★ミニソロ中盤
  notes.push(n(12, 2, 9, 3, 0.45, { rightHand: 'M', technique: 'accent' }));
  notes.push(n(12.5, 2, 7, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(13, 2, 5, 1, 0.85, { technique: 'slide', slideFromFret: 7, label: '7→5' }));
  notes.push(n(14, 2, 7, 3, 0.45, { rightHand: 'I' }));
  notes.push(n(14.5, 1, 7, 3, 0.45, { rightHand: 'M' }));
  notes.push(n(15, 1, 9, 4, 0.9, { technique: 'slide', slideFromFret: 7, label: '7→9' }));

  // Bar 5: クライマックス下降ラン
  notes.push(n(16, 1, 12, 4, 0.45, { rightHand: 'I', technique: 'accent', label: 'CLIMAX' }));
  notes.push(n(16.5, 1, 9, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(17, 1, 7, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(17.5, 2, 9, 3, 0.45, { rightHand: 'I' }));
  notes.push(n(18, 2, 7, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(18.5, 3, 7, 3, 0.45, { rightHand: 'M' }));
  notes.push(n(19, 3, 5, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(19.5, 4, 7, 3, 0.45, { rightHand: 'I' }));

  // Bar 6: 着地キメ！
  notes.push(n(20, 4, 5, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(20.5, 4, 3, 1, 0.45, { technique: 'slide', slideFromFret: 5 }));
  notes.push(n(21, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'E!' }));
  notes.push(n(22, 2, 2, 1, 1.8, { rightHand: 'M', technique: 'accent', label: 'BRAVO!' }));

  // ベースソロを渋く支えるブルース・コード伴奏（ギターは控えめなバッキングに徹する！）
  const chords: ChordEvent[] = [
    ch(0, 3.8, 'Em7', 'Em7', 'pad'),
    ch(4, 3.8, 'Em7', 'Em7', 'pad'),
    ch(8, 3.8, 'Am7', 'Am7', 'pad'),
    ch(12, 3.8, 'Em7', 'Em7', 'pad'),
    ch(16, 1.9, 'C', 'C', 'strum'),
    ch(18, 1.9, 'D', 'D', 'strum'),
    ch(20, 1.8, 'Em7', 'Em7', 'strum'),
    ch(22, 1.9, 'Em7', 'Em7', 'power'),
  ];
  const leadGuitar: GuitarNoteEvent[] = [
    g(22, 76, 1.8), // フィニッシュだけギターも一緒に着地！
  ];
  return { notes, chords, leadGuitar };
}

function buildWorld5GrandBoss(): { notes: NoteEvent[]; chords: ChordEvent[]; leadGuitar: GuitarNoteEvent[] } {
  const notes: NoteEvent[] = [];
  // Bar 1: スラップ開幕
  notes.push(n(0, 4, 0, 0, 0.42, { rightHand: 'T', technique: 'slap', label: 'SLAP!' }));
  notes.push(n(0.5, 2, 2, 1, 0.42, { rightHand: 'P', technique: 'pop', label: 'POP' }));
  notes.push(n(1, 4, 0, 1, 0.35, { rightHand: 'T', technique: 'ghost' }));
  notes.push(n(1.5, 4, 0, 0, 0.42, { rightHand: 'T', technique: 'slap' }));
  notes.push(n(2, 2, 2, 1, 0.42, { rightHand: 'P', technique: 'pop' }));
  notes.push(n(2.5, 4, 3, 1, 0.42, { rightHand: 'T', technique: 'slap', label: 'G' }));
  notes.push(n(3, 4, 5, 3, 0.42, { technique: 'hammer', label: 'H' }));
  notes.push(n(3.5, 2, 7, 4, 0.42, { rightHand: 'P', technique: 'pop', label: 'POP!' }));

  // Bar 2: A -> C -> D スラップ＆プル
  notes.push(n(4, 3, 0, 0, 0.42, { rightHand: 'T', technique: 'slap', label: 'A7' }));
  notes.push(n(4.5, 1, 2, 1, 0.42, { rightHand: 'P', technique: 'pop' }));
  notes.push(n(5, 3, 0, 1, 0.35, { rightHand: 'T', technique: 'ghost' }));
  notes.push(n(5.5, 3, 3, 1, 0.42, { rightHand: 'T', technique: 'slap', label: 'C' }));
  notes.push(n(6, 1, 5, 4, 0.42, { rightHand: 'P', technique: 'pop' }));
  notes.push(n(6.5, 3, 5, 1, 0.42, { rightHand: 'T', technique: 'slap', label: 'D' }));
  notes.push(n(7, 1, 7, 4, 0.8, { rightHand: 'P', technique: 'pop', label: 'POP!' }));

  // Bar 3: スラップ・ドライブ後半
  notes.push(n(8, 4, 0, 0, 0.42, { rightHand: 'T', technique: 'slap', label: 'Em7' }));
  notes.push(n(8.5, 4, 0, 0, 0.42, { rightHand: 'T', technique: 'slap' }));
  notes.push(n(9, 2, 2, 1, 0.42, { rightHand: 'P', technique: 'pop' }));
  notes.push(n(9.5, 4, 0, 1, 0.35, { rightHand: 'T', technique: 'ghost' }));
  notes.push(n(10, 4, 3, 1, 0.42, { rightHand: 'T', technique: 'slap' }));
  notes.push(n(10.5, 2, 5, 4, 0.42, { rightHand: 'P', technique: 'pop' }));
  notes.push(n(11, 4, 5, 1, 0.42, { rightHand: 'T', technique: 'slap' }));
  notes.push(n(11.5, 2, 7, 4, 0.42, { rightHand: 'P', technique: 'pop' }));

  // Bar 4: ソロ突入スライドフィル！
  notes.push(n(12, 3, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'TO SOLO!' }));
  notes.push(n(12.5, 3, 7, 3, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(13, 2, 5, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(13.5, 2, 7, 3, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(14, 1, 7, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(14.5, 1, 9, 3, 0.9, { technique: 'slide', slideFromFret: 7, label: '7→9' }));
  notes.push(n(15.5, 1, 7, 1, 0.45, { rightHand: 'M' }));

  // Bar 5: ★ベースソロ前半
  notes.push(n(16, 1, 9, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'SOLO!' }));
  notes.push(n(16.5, 1, 12, 4, 0.85, { technique: 'hammer', label: 'H 12F' }));
  notes.push(n(17.5, 1, 9, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(18, 1, 7, 1, 0.45, { rightHand: 'M' }));
  notes.push(n(18.5, 1, 9, 3, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(19, 2, 9, 3, 0.85, { rightHand: 'I' }));

  // Bar 6: ★ベースソロ後半
  notes.push(n(20, 2, 7, 1, 0.45, { rightHand: 'M', technique: 'accent' }));
  notes.push(n(20.5, 2, 9, 3, 0.45, { technique: 'hammer', label: 'H' }));
  notes.push(n(21, 1, 7, 1, 0.45, { rightHand: 'I' }));
  notes.push(n(21.5, 1, 9, 3, 0.45, { rightHand: 'M' }));
  notes.push(n(22, 1, 12, 4, 0.85, { technique: 'slide', slideFromFret: 9, label: '9→12!' }));
  notes.push(n(23, 1, 9, 1, 0.45, { technique: 'pull', label: 'P' }));
  notes.push(n(23.5, 1, 7, 1, 0.45, { rightHand: 'I' }));

  // Bar 7: 怒涛のスラップ再突入！
  notes.push(n(24, 4, 0, 0, 0.42, { rightHand: 'T', technique: 'slap', label: 'FINALE!' }));
  notes.push(n(24.5, 2, 2, 1, 0.42, { rightHand: 'P', technique: 'pop' }));
  notes.push(n(25, 4, 3, 1, 0.42, { rightHand: 'T', technique: 'slap' }));
  notes.push(n(25.5, 2, 5, 4, 0.42, { rightHand: 'P', technique: 'pop' }));
  notes.push(n(26, 4, 5, 1, 0.42, { rightHand: 'T', technique: 'slap' }));
  notes.push(n(26.5, 2, 7, 4, 0.42, { rightHand: 'P', technique: 'pop' }));
  notes.push(n(27, 4, 7, 1, 0.42, { rightHand: 'T', technique: 'slap' }));
  notes.push(n(27.5, 2, 9, 4, 0.42, { rightHand: 'P', technique: 'pop' }));

  // Bar 8: 伝説のフィニッシュ！
  notes.push(n(28, 4, 0, 0, 0.45, { rightHand: 'T', technique: 'slap', label: 'E!' }));
  notes.push(n(28.5, 4, 0, 1, 0.35, { rightHand: 'T', technique: 'ghost' }));
  notes.push(n(29, 2, 2, 1, 0.45, { rightHand: 'P', technique: 'pop', label: 'POP!' }));
  notes.push(n(30, 4, 0, 0, 1.8, { rightHand: 'T', technique: 'slap', label: 'LEGEND!' }));

  const chords: ChordEvent[] = [
    ch(0, 0.35, 'Em7', 'Em7', 'funk-stab'),
    ch(2, 0.35, 'Em7', 'Em7', 'funk-stab'),
    ch(4, 0.35, 'A7', 'A7', 'funk-stab'),
    ch(5.5, 0.35, 'C', 'C', 'funk-stab'),
    ch(6.5, 0.35, 'D', 'D', 'funk-stab'),
    ch(8, 0.35, 'Em7', 'Em7', 'funk-stab'),
    ch(10, 0.35, 'G', 'G', 'funk-stab'),
    ch(11, 0.35, 'A7', 'A7', 'funk-stab'),
    ch(12, 1.8, 'D', 'D', 'pad'),
    ch(16, 3.8, 'Em7', 'Em7', 'pad'),
    ch(20, 3.8, 'Am7', 'Am7', 'pad'),
    ch(24, 0.35, 'Em7', 'Em7', 'funk-stab'),
    ch(25, 0.35, 'G', 'G', 'funk-stab'),
    ch(26, 0.35, 'A7', 'A7', 'funk-stab'),
    ch(27, 0.35, 'B7', 'B7', 'funk-stab'),
    ch(28, 0.45, 'Em', 'EmPower', 'power'),
    ch(30, 1.9, 'Em', 'EmPower', 'power'),
  ];

  const leadGuitar: GuitarNoteEvent[] = [
    // スラップパートではファンキーな掛け合いリフ
    g(0, 76, 0.4),
    g(1.5, 74, 0.4),
    g(2, 76, 0.4),
    g(4, 73, 0.4),
    g(6.5, 74, 0.8),
    g(8, 76, 0.4),
    g(10, 74, 0.4),
    g(11, 76, 0.4),
    // ソロパート(Bar 5-6)はベースが主役！
    // フィナーレ(Bar 7-8)でギターも合流して大爆発！
    g(24, 76, 0.45),
    g(25, 79, 0.45),
    g(26, 81, 0.45),
    g(27, 83, 0.45),
    g(28, 76, 0.45),
    g(30, 76, 1.9),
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
    title: 'はじめての開放弦（4弦 E）',
    subtitle: '左手なし！一番太い弦でバンドの土台を支えよう',
    kind: 'rhythm-play',
    xpReward: 90,
    bpm: 74,
    totalBeats: 16,
    groove: 'steady4',
    genre: 'ROCK BALLAD',
    keyLabel: 'Key: Em',
    songConcept:
      'ギターが奏でるEmのメロディを、一番太い4弦(E)の4分音符だけでドッシリ支える初セッション！',
    recommendedViewMode: 'highway',
    guitarTone: 'clean-pop',
    chords: w1_1.chords,
    leadGuitar: w1_1.leadGuitar,
    coachIntro:
      'いよいよ演奏デビュー！左手は使わず、右手だけで一番太い「4弦（赤いレーン）」を4分音符に合わせてポン、ポンと鳴らしましょう。',
    tips: [
      '右手の親指をピックアップの上に乗せて固定すると弾きやすいです',
      '弦を上に引っ張り上げるのではなく、ボディ側に押し抜くように弾くと太い音が出ます',
      '上の「TAB譜」「五線譜+TAB」タブもいつでも覗けるので、見比べてみるのもおすすめ！',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'player',
    notes: w1_1.notes,
  },
  {
    id: 'w1-2',
    worldId: 1,
    order: 2,
    title: '4本の弦を渡り歩こう',
    subtitle: 'Em → Am → D → G 弦ごとの太さと響きを体感',
    kind: 'rhythm-play',
    xpReward: 100,
    bpm: 76,
    totalBeats: 24,
    groove: 'steady4',
    genre: 'ACOUSTIC POP',
    keyLabel: 'Key: Em',
    songConcept:
      'ギターのアルペジオ（Em → Am → D → G）に合わせて4本の開放弦を順番に鳴らし、コードのルート音を体感！',
    recommendedViewMode: 'highway',
    guitarTone: 'clean-pop',
    chords: w1_2.chords,
    leadGuitar: w1_2.leadGuitar,
    coachIntro:
      '4本の弦を1本ずつ順番に鳴らして、弦の間隔と音の高さに慣れましょう。4弦(E)→3弦(A)→2弦(D)→1弦(G)とコードが変わる心地よさを味わってください！',
    tips: [
      '3弦・2弦・1弦を弾いたあと、指がひとつ太い隣の弦に「カツッ」と止まる（アポヤンド）と安定します',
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
    title: '交互弾き（オルタネイト）',
    subtitle: '人差し指(I)と中指(M)を歩くように交互に弾く',
    kind: 'rhythm-play',
    xpReward: 110,
    bpm: 82,
    totalBeats: 16,
    groove: 'steady4',
    genre: 'CLASSIC ROCK',
    keyLabel: 'Key: Em',
    songConcept:
      'ロックの定番 Em ⇄ A のコード進行を、人差し指と中指の均等な交互弾きでグイグイ前に押し出します！',
    recommendedViewMode: 'highway',
    guitarTone: 'rock-lead',
    chords: w1_3.chords,
    leadGuitar: w1_3.leadGuitar,
    coachIntro:
      'ベース指弾きの基本「オルタネイトピッキング」！人差し指(I)と中指(M)を交互に動かして、4弦と3弦を均等な音量で鳴らしましょう。',
    tips: [
      '2本の指が「トコトコ歩く」ようなイメージで交互に動かします',
      '人差し指と中指で音の大きさが変わらないように意識するとグッとプロっぽくなります',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'player',
    notes: w1_3.notes,
  },
  {
    id: 'w1-4',
    worldId: 1,
    order: 4,
    title: '超重要！音の止め方（ミュート）',
    subtitle: 'ギターと一緒にピタッと止めるキメの快感！',
    kind: 'rhythm-play',
    xpReward: 120,
    bpm: 78,
    totalBeats: 16,
    groove: 'steady4',
    genre: 'GARAGE ROCK',
    keyLabel: 'Key: Em',
    songConcept:
      'ギターもドラムも1・3拍目で鳴らし、2・4拍目で全員ピタッと音を止める！ミュートが生む迫力の「キメ」を体感！',
    recommendedViewMode: 'highway',
    guitarTone: 'rock-lead',
    chords: w1_4.chords,
    leadGuitar: w1_4.leadGuitar,
    coachIntro:
      'ベースがカッコよく聞こえる秘密は「音をピタッと止めること（ミュート）」にあります！1拍鳴らして、2拍目でギターと一緒に音を止めてみましょう。',
    tips: [
      '「×（止める）」では右手の指（または左手全体）を弦にそっと触れるだけで音がピタッと止まります',
      '強く叩く必要はありません。優しく触れて振動を止めるのがコツ！',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'player',
    notes: w1_4.notes,
  },
  {
    id: 'w1-5',
    worldId: 1,
    order: 5,
    title: '【WORLD 1 ボス】開放弦ロック・セッション',
    subtitle: '開放弦だけでギター＆ドラムと合わせる初バンド完走！',
    kind: 'rhythm-play',
    isBoss: true,
    xpReward: 180,
    bpm: 88,
    totalBeats: 32,
    groove: 'rock8',
    genre: 'ARENA ROCK',
    keyLabel: 'Key: Em',
    songConcept:
      'Em → A → D/A → Em の熱い王道ロック進行！開放弦とミュートだけでリードギターを支え切る初ライブ体験！',
    recommendedViewMode: 'highway',
    guitarTone: 'rock-lead',
    chords: w1_5.chords,
    leadGuitar: w1_5.leadGuitar,
    coachIntro:
      'WORLD 1 の総仕上げ！開放弦とミュートだけで、リードギター＆ドラムと一体化する迫力のロックセッションを完走しましょう！',
    tips: [
      '4拍目の裏（タタッ）が少し速くなるので、最初はテンポ80%でお手本を聴くのもおすすめ',
      'ドラムの「ドン（キック）」と自分のベースがピッタリ重なると最高に気持ちいい！',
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
    title: '左手で押さえてみよう（0-1-2-3）',
    subtitle: 'フレットを押さえて音程を変える初体験',
    kind: 'rhythm-play',
    xpReward: 110,
    bpm: 74,
    totalBeats: 16,
    groove: 'steady4',
    genre: 'STUDY GROOVE',
    keyLabel: 'Key: Em',
    songConcept:
      '4弦の開放(0)から1・2・3フレットへ半音ずつ昇降し、左手でしっかり音程を作る基礎を固めます。',
    recommendedViewMode: 'highway',
    guitarTone: 'clean-pop',
    chords: w2_1.chords,
    leadGuitar: w2_1.leadGuitar,
    coachIntro:
      'ついに左手デビュー！4弦で「開放(0) → 1フレット(人差指) → 2フレット(中指) → 3フレット(薬指)」を順番に押さえてみましょう。',
    tips: [
      '各フレットの「金属棒の少し左側（ヘッド寄り）」を押さえると少ない力でビビらず綺麗に鳴ります',
      '3Dベース上で光る指カラー（青=人差指、緑=中指、黄=薬指）を参考に押さえてみよう！',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'neck',
    notes: w2_1.notes,
  },
  {
    id: 'w2-2',
    worldId: 2,
    order: 2,
    title: 'クロマチック・ウォームアップ',
    subtitle: 'プロも毎日やる基礎トレ「1-2-3-4」をゲーム化',
    kind: 'rhythm-play',
    xpReward: 130,
    bpm: 76,
    totalBeats: 16,
    groove: 'metronome',
    genre: 'TRAINING',
    keyLabel: 'Chromatic',
    songConcept:
      '4弦から1弦まで全指（1-2-3-4）を独立して動かす王道ストレッチ。純粋に左手のフォームを整える練習曲です。',
    recommendedViewMode: 'highway',
    coachIntro:
      '世界中のベーシストが準備運動に使う王道トレーニング「1-2-3-4」！4本の指を順番に動かして、左手の独立性を育てます。',
    tips: [
      '小指(4)は手首を少し前に出し、親指をネック裏の真ん中に置くと届きやすくなります',
      '速さより「一音ずつキレイに鳴ること」が最優先！テンポを落として練習してもOK',
    ],
    focusFrets: [1, 5],
    defaultCamera: 'neck',
    notes: w2_2.notes,
  },
  {
    id: 'w2-3',
    worldId: 2,
    order: 3,
    title: '弦をまたぐフレット移動',
    subtitle: 'G → C → D → C！隣り合う弦を行き来する定番ムーブ',
    kind: 'rhythm-play',
    xpReward: 140,
    bpm: 84,
    totalBeats: 16,
    groove: 'steady4',
    genre: 'POP ROCK',
    keyLabel: 'Key: G',
    songConcept:
      '明るい G → C → D → C のギターストロークに合わせ、4弦3F(G)と3弦3F(C)・5F(D)の黄金ポジション移動を習得！',
    recommendedViewMode: 'highway',
    guitarTone: 'clean-pop',
    chords: w2_3.chords,
    leadGuitar: w2_3.leadGuitar,
    coachIntro:
      '実際の曲では隣の弦へどんどん移動します！4弦3フレット(G) → 3弦3フレット(C) → 3弦5フレット(D) の超定番ルート移動をマスターしましょう。',
    tips: [
      '3フレットから5フレットへは小指(4)を使うと手を大きく動かさずに届きます',
      '次のレッスンからいよいよ「本物のTAB譜」デビューです！今のうちにTAB表示も試してみよう',
    ],
    focusFrets: [1, 7],
    defaultCamera: 'player',
    notes: w2_3.notes,
  },
  {
    id: 'w2-tab',
    worldId: 2,
    order: 4,
    title: '実践TAB譜マスター：コードとリズムの読み方',
    subtitle: '本物の4線TAB譜を見ながら爽やかポップロックを演奏！',
    kind: 'rhythm-play',
    xpReward: 160,
    bpm: 86,
    totalBeats: 32,
    groove: 'rock8',
    genre: 'J-POP ROCK',
    keyLabel: 'Key: G',
    songConcept:
      '爽やかな G → D → Em → C の王道進行！実際のバンドスコアと同じ「4線TAB譜」とコードネームを読みながら演奏する実践ステージ！',
    recommendedViewMode: 'tab',
    readingGuide: {
      title: 'TAB譜（タブ譜）の読み方 3つのルール',
      points: [
        '4本の横線はベースの弦（上から1弦G・2弦D・3弦A・一番下が太い4弦E）',
        '線上の数字が「押さえるフレット番号」（0は開放弦）',
        '数字の下の縦棒がリズム！1本棒＝4分音符、横線で繋がった2本＝8分音符（タタッ）',
      ],
    },
    guitarTone: 'clean-pop',
    chords: w2_tab.chords,
    leadGuitar: w2_tab.leadGuitar,
    coachIntro:
      'ここからいよいよ実践的な「TAB譜」デビュー！リズムレーンではなく、市販のバンドスコアと同じ4線TAB譜を見ながら、G → D → Em → C の爽やかロックを弾き切りましょう！',
    tips: [
      '各小節の上にある「G / D / Em / C」がコードネーム。ギターが今どの和音を弾いているかが一目でわかります',
      '3拍目の「繋がった棒（連桁）」が8分音符の「タタッ」！青いプレイヘッドに合わせて読み進めよう',
    ],
    focusFrets: [0, 7],
    defaultCamera: 'player',
    notes: w2_tab.notes,
  },
  {
    id: 'w2-4',
    worldId: 2,
    order: 5,
    title: '【WORLD 2 ボス】王道コード進行セッション',
    subtitle: 'C → G → Am → F！TAB譜で歌モノサビを支えよう',
    kind: 'rhythm-play',
    isBoss: true,
    xpReward: 210,
    bpm: 90,
    totalBeats: 32,
    groove: 'rock8',
    genre: 'J-POP ANTHEM',
    keyLabel: 'Key: C',
    songConcept:
      '名曲量産コード進行「C → G → Am → F」！リードギターのサビメロの下を、4拍目の経過音（パッシングトーン）で滑らかに繋ぎます！',
    recommendedViewMode: 'tab',
    guitarTone: 'clean-pop',
    chords: w2_4.chords,
    leadGuitar: w2_4.leadGuitar,
    coachIntro:
      'J-POPや洋楽で何百曲にも使われている「王道コード進行（C → G → Am → F）」！TAB譜を読みながら、ギターのサビメロを温かく支えましょう！',
    tips: [
      '各小節の4拍目に「次のコードへ橋渡しする音」が入っています。ギターメロディと絡み合う瞬間を感じて！',
      '難しければ「リズムレーン」へ切替えて確認してから、またTAB譜にチャレンジするのも効果的',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'player',
    notes: w2_4.notes,
  },

  // ================= WORLD 3 =================
  {
    id: 'w3-1',
    worldId: 3,
    order: 1,
    title: '王道ロックの8分音符（ルート弾き）',
    subtitle: 'ギターリフを押し上げるバンドのエンジン「8ビート」！',
    kind: 'rhythm-play',
    xpReward: 150,
    bpm: 94,
    totalBeats: 16,
    groove: 'rock8',
    genre: 'J-ROCK',
    keyLabel: 'Key: Em',
    songConcept:
      '疾走するリードギター＆パワーコード（Em → C → G → D）を、途切れない8分ルート弾きで力強くドライブさせる王道ロック！',
    recommendedViewMode: 'tab',
    guitarTone: 'rock-lead',
    chords: w3_1.chords,
    leadGuitar: w3_1.leadGuitar,
    coachIntro:
      'ロックベースの代名詞「8分音符のルート弾き」！リードギターの疾走リフを聴きながら、1小節に8回、右手を交互に動かしてバンドを加速させましょう！',
    tips: [
      'TAB譜で4つずつ横線（連桁）で繋がった音符が「ダダダダ」の8分音符のかたまりです',
      '各小節の1拍目だけ気持ち強めに弾くと、ドラム＆ギターとバチッと噛み合います！',
    ],
    focusFrets: [0, 7],
    defaultCamera: 'player',
    notes: w3_1.notes,
  },
  {
    id: 'w3-2',
    worldId: 3,
    order: 2,
    title: '休符でノリを生むファンク・リズム',
    subtitle: 'ベースの隙間にギターが刺さる！コール＆レスポンス',
    kind: 'rhythm-play',
    xpReward: 160,
    bpm: 94,
    totalBeats: 16,
    groove: 'funk',
    genre: 'FUNK ROCK',
    keyLabel: 'Key: Em',
    songConcept:
      'ベースが休む裏拍の隙間に、ファンクギターの「チャッ！」カッティングが絡み合う！隙間があるから踊れるグルーヴを体感！',
    recommendedViewMode: 'tab',
    guitarTone: 'funk-clean',
    chords: w3_2.chords,
    leadGuitar: w3_2.leadGuitar,
    coachIntro:
      '有名なファンク＆ロックの名リフに共通する秘密は「休符」！ベースが音を抜いた隙間にギターのカッティングが入り、最高に踊れる会話が生まれます。',
    tips: [
      '弾いたあとに少し早めに音を止めると、キレのあるファンキーな響きになります',
      '偶数小節の「A(5F) → G(3F) → E(0) → 止める(×)」のキメをカッコよく決めよう！',
    ],
    focusFrets: [0, 7],
    defaultCamera: 'player',
    notes: w3_2.notes,
  },
  {
    id: 'w3-3',
    worldId: 3,
    order: 3,
    title: 'オクターブ奏法（ディスコ＆シティポップ）',
    subtitle: '人差し指と小指で「低→高」を跳ねる鉄板グルーヴ！',
    kind: 'rhythm-play',
    xpReward: 170,
    bpm: 98,
    totalBeats: 16,
    groove: 'disco',
    genre: 'DISCO / CITY POP',
    keyLabel: 'Key: Am',
    songConcept:
      '4つ打ちドラム＆キラキラしたディスコギターの裏拍に、1オクターブ高い音を弾き上げてフロアを揺らす定番奏法！',
    recommendedViewMode: 'tab',
    guitarTone: 'funk-clean',
    chords: w3_3.chords,
    leadGuitar: w3_3.leadGuitar,
    coachIntro:
      'ディスコ・アニソン・J-POPで大人気の「オクターブ奏法」！4弦を人差し指、2弦の2フレット先を小指で押さえる黄金L字フォームを覚えましょう。',
    tips: [
      '「人差し指と小指のL字型の形」は、指板のどこへ動かしても必ず1オクターブ上になります！',
      '表拍（低音）でキックに合わせ、裏拍（高音）でギターのカッティングと重なると最高に気持ちいい！',
    ],
    focusFrets: [1, 9],
    defaultCamera: 'neck',
    notes: w3_3.notes,
  },
  {
    id: 'w3-staff',
    worldId: 3,
    order: 4,
    title: '五線譜（ヘ音記号）デビュー：音の高さとリズムを読む',
    subtitle: 'バンドスコアの五線譜＋TABを連動して読めるようになろう！',
    kind: 'rhythm-play',
    xpReward: 190,
    bpm: 84,
    totalBeats: 32,
    groove: 'steady4',
    genre: 'MELODIC ROCK',
    keyLabel: 'Key: Em',
    songConcept:
      'Em → C → G → D の美しいクリーンギターの下で、五線譜の「音の高さの階段（E-G-A-B-C-D）」を目と耳で一致させる読譜入門曲！',
    recommendedViewMode: 'staff-tab',
    readingGuide: {
      title: 'ヘ音記号（ベース五線譜）カンタン暗記法',
      points: [
        'ヘ音記号の「2つの点」に挟まれた上から2番目の線が「F（ファ）」！',
        '開放弦の定位置：4弦E＝下にはみ出た加線 / 3弦A＝下から1番目の間 / 2弦D＝ど真ん中の線 / 1弦G＝一番上の間',
        '最初は「音名ヒント ON」＋下のTAB譜とセットで見比べながら、徐々に上の五線譜だけで音の上下を追ってみよう！',
      ],
    },
    guitarTone: 'clean-pop',
    chords: w3_staff.chords,
    leadGuitar: w3_staff.leadGuitar,
    coachIntro:
      'いよいよ本物の楽譜「五線譜（ヘ音記号）」デビュー！五線譜は「音が上がっているのか下がっているのか」が直感的にわかる最強の地図です。まずはTAB譜と2段表示で読み進めましょう！',
    tips: [
      '上の五線譜で音符が階段のように上がると音も高くなります（E→G→B→C→D）',
      '慣れてきたら譜面ヘッダーの「音名ヒント」をOFFにしたり、「五線譜のみ」モードにも挑戦してみよう！',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'player',
    notes: w3_staff.notes,
  },
  {
    id: 'w3-4',
    worldId: 3,
    order: 5,
    title: '【WORLD 3 ボス】ミッドナイト・ドライブ',
    subtitle: '8ビート×オクターブ×ギターユニゾン！王道J-ROCKセッション',
    kind: 'rhythm-play',
    isBoss: true,
    xpReward: 280,
    bpm: 94,
    totalBeats: 32,
    groove: 'rock8',
    genre: 'J-ROCK SESSION',
    keyLabel: 'Key: Em',
    songConcept:
      '疾走感あふれる王道進行 Em → C → G → D！Aメロはタイトな8ビート＆休符、サビはオクターブ跳ね、そして7小節目はリードギターとの完全ユニゾン・リフで盛り上がる！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'rock-lead',
    chords: w3_4.chords,
    leadGuitar: w3_4.leadGuitar,
    coachIntro:
      'WORLD 3 の集大成ボスセッション！Aメロは同じリズムの繰り返しでノリやすく、サビの7小節目ではリードギターと全く同じキメフレーズ（G-G-A-B | D-D-E-D）をユニゾンで決めます！バンドの一体感を味わおう！',
    tips: [
      '1〜2小節目の「タタタ(休)タタ タタ」の休符がロックのキレを生むキモ！',
      '7小節目（UNISON!）はギターと同じフレーズを一緒に駆け上がる最高の見せ場です',
      '五線譜+TABでもTAB譜だけでもOK。難しければテンポ80%から体に馴染ませよう！',
    ],
    focusFrets: [0, 7],
    defaultCamera: 'player',
    notes: w3_4.notes,
  },

  // ================= WORLD 4 =================
  {
    id: 'w4-1',
    worldId: 4,
    order: 1,
    title: 'ハンマリング＆プリング（レガート）',
    subtitle: '右手で弾かず左手で叩く・引っ掛ける滑らか奏法！',
    kind: 'rhythm-play',
    xpReward: 180,
    bpm: 84,
    totalBeats: 16,
    groove: 'rock8',
    genre: 'BLUES ROCK',
    keyLabel: 'Key: Em',
    songConcept:
      'ブルースロックの渋いリードギターに寄り添い、左手のハンマリング(H)・プリング(P)で滑らかな歌心を出す！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'blues-overdrive',
    chords: w4_1.chords,
    leadGuitar: w4_1.leadGuitar,
    coachIntro:
      'プロっぽい滑らかなフレーズの秘密「ハンマリング(H)」と「プリング(P)」に挑戦！楽譜上の「H / P」マークを読みながらレガートを決めましょう。',
    tips: [
      '「H（ハンマリング）」は左手の指先をハンマーのように素早くフレットに叩きつけます',
      '「P（プリング）」は指を少し下方向に引っ掛けるように離すとクッキリ鳴ります',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'neck',
    notes: w4_1.notes,
  },
  {
    id: 'w4-2',
    worldId: 4,
    order: 2,
    title: 'スライドで繋ぐメロディライン',
    subtitle: '指を滑らせてウネリと色気を生み出す！',
    kind: 'rhythm-play',
    xpReward: 190,
    bpm: 86,
    totalBeats: 16,
    groove: 'rock8',
    genre: 'EMOTIONAL ROCK',
    keyLabel: 'Key: Em',
    songConcept:
      'エモーショナルなロックバラード（G → Am → C → D → Em）を、ベースならではのウネるスライドでドラマチックに繋ぎます！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'blues-overdrive',
    chords: w4_2.chords,
    leadGuitar: w4_2.leadGuitar,
    coachIntro:
      '音と音を滑らかに繋ぐ「スライド(/)」をマスターしましょう！フレットを押さえた力を抜かずにスッと移動すると、歌うようなベースラインになります。',
    tips: [
      'スライド中は親指に力を入れすぎず、手首ごと横にスッと滑らせるのがポイント',
      '到着先のフレット（例: 3→5なら5F）を目で先に見ながら動かすとピッタリ止まれます！',
    ],
    focusFrets: [0, 9],
    defaultCamera: 'neck',
    notes: w4_2.notes,
  },
  {
    id: 'w4-3',
    worldId: 4,
    order: 3,
    title: 'ゴーストノート＆ファンク・グルーヴ',
    subtitle: '音程のない打音「×」が極上の跳ね感を生む！',
    kind: 'rhythm-play',
    xpReward: 200,
    bpm: 92,
    totalBeats: 16,
    groove: 'funk',
    genre: 'GROOVE FUNK',
    keyLabel: 'Key: Em',
    songConcept:
      'Em7 ⇄ A7 のファンキーなカッティングギターに、左手でミュートした打音「×（ゴーストノート）」を混ぜてプロ級の跳ね感を演出！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'funk-clean',
    chords: w4_3.chords,
    leadGuitar: w4_3.leadGuitar,
    coachIntro:
      '上級者のベースが「なぜか踊れる！」と感じる最大の理由は「ゴーストノート（×）」！パーカッションのような疾走感をギターと一緒に作りましょう。',
    tips: [
      '左手をフレットに押し込まず、弦の上にそっと乗せた状態で弾くと「ツッ」「ドゥッ」と鳴ります',
      '実音とゴーストノートの音量差（メリハリ）をつけると一気にプロのグルーヴに！',
    ],
    focusFrets: [0, 7],
    defaultCamera: 'player',
    notes: w4_3.notes,
  },
  {
    id: 'w4-score',
    worldId: 4,
    order: 4,
    title: 'バンドスコア実践読譜：シティポップ・グルーヴ',
    subtitle: '五線譜＋TABの2段楽譜で都会的なコード進行を歌う！',
    kind: 'rhythm-play',
    xpReward: 230,
    bpm: 90,
    totalBeats: 32,
    groove: 'funk',
    genre: 'CITY POP',
    keyLabel: 'Key: Am',
    songConcept:
      'おしゃれな循環コード（Am7 → Dm7 → G7 → Cmaj7）！コード構成音（ルート・3度・5度・7度）を五線譜とTABで読み解きながら、クリーンギターと大人なセッション！',
    recommendedViewMode: 'staff-tab',
    readingGuide: {
      title: 'バンドスコア（2段譜）をプロのように読むコツ',
      points: [
        '上の五線譜で「リズムのまとまり」と「メロディの上下」をパッと掴む',
        '下のTAB譜で「何弦の何フレットを押さえるか」を瞬時に確認する',
        '慣れてきたら「五線譜のみ」モードに切替えて初見読譜にもチャレンジ！',
      ],
    },
    guitarTone: 'clean-pop',
    chords: w4_score.chords,
    leadGuitar: w4_score.leadGuitar,
    coachIntro:
      'プロの現場や市販のバンドスコアと同じ「五線譜＋TAB譜」を実践的に読みこなすシティポップ・セッション！Am7→Dm7→G7→Cmaj7のおしゃれな響きを楽しもう！',
    tips: [
      '2拍裏や3拍裏のシンコペーション（食い込みリズム）がシティポップらしい心地よさの秘訣',
      '五線譜の「音名ヒント」をOFFにして弾けたら、もう立派な譜面リーダーです！',
    ],
    focusFrets: [0, 7],
    defaultCamera: 'player',
    notes: w4_score.notes,
  },
  {
    id: 'w4-4',
    worldId: 4,
    order: 5,
    title: '【WORLD 4 ボス】プロ仕様フィルイン・セッション',
    subtitle: 'ギターと掛け合う！ベースが主役になる華麗なオカズ',
    kind: 'rhythm-play',
    isBoss: true,
    xpReward: 300,
    bpm: 92,
    totalBeats: 32,
    groove: 'funk',
    genre: 'FUNK FUSION',
    keyLabel: 'Key: Em',
    songConcept:
      'グルーヴ小節ではギターと噛み合い、4小節目＆7小節目のブレイクではギターがスッと引いてベース・フィルインが主役に躍り出るプロ仕様アレンジ！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'blues-overdrive',
    chords: w4_4.chords,
    leadGuitar: w4_4.leadGuitar,
    coachIntro:
      'WORLD 4 のボス曲！4小節目と7小節目のブレイクで、ギターがあなたにスポットライトを譲ってくれます。H・P・スライド・ゴーストを総動員して最高のフィルを決めよう！',
    tips: [
      '4小節目の駆け上がりフィル（5→7H→5→7H→7→9スライド）はギターが静かになるので最高に映えます！',
      '最初はテンポ75%＋ループONでフィルの指使いを固めてから本番へ！',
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
    title: 'スラップ入門①：親指サムピング',
    subtitle: '親指で弦をバチンと叩く！ファンクギターと弾むスラップ',
    kind: 'rhythm-play',
    xpReward: 210,
    bpm: 88,
    totalBeats: 16,
    groove: 'slap',
    genre: 'SLAP FUNK',
    keyLabel: 'Key: Em',
    songConcept:
      'タイトなスラップ用ファンクビート＆カッティングギターに乗せて、親指のサムピング(S)で重低音をバチンと炸裂させる！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'slap-funk',
    chords: w5_1.chords,
    leadGuitar: w5_1.leadGuitar,
    coachIntro:
      'ついに憧れの「スラップ奏法」解禁！まずは親指の側面で4弦や3弦をネックの端めがけて叩く「サムピング(S)」を体感しましょう！',
    tips: [
      '腕全体ではなく、ドアノブを回すように「手首の回転」で親指を振り抜くのがプロのコツ！',
      '叩いた瞬間にすぐ親指を跳ね返らせると、金属的で気持ちいいスラップ音が鳴ります',
    ],
    focusFrets: [0, 7],
    defaultCamera: 'player',
    notes: w5_1.notes,
  },
  {
    id: 'w5-2',
    worldId: 5,
    order: 2,
    title: 'スラップ入門②：プル＆オクターブ',
    subtitle: '親指で叩いて人差し指で引っ張る！王道ファンク・スラップ',
    kind: 'rhythm-play',
    xpReward: 230,
    bpm: 92,
    totalBeats: 16,
    groove: 'slap',
    genre: 'DISCO FUNK',
    keyLabel: 'Key: Em',
    songConcept:
      'Em7 → G → A7 → D のファンキー進行！親指サム(S)と人差し指プル(POP)のオクターブ交互連打でバンドの主役に！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'slap-funk',
    chords: w5_2.chords,
    leadGuitar: w5_2.leadGuitar,
    coachIntro:
      '親指のサムピング(S)に、人差し指で細い弦を引っ張って離す「プル(POP)」を組み合わせます！オクターブで「ドン・パチン！」と鳴らせばもうファンクスター！',
    tips: [
      'プルは弦の下に人差し指を少し潜り込ませ、軽く手首を返して「パチン！」と鳴らします',
      '引っ張りすぎなくてOK！軽い力でも十分派手なアタック音が出ます',
    ],
    focusFrets: [0, 9],
    defaultCamera: 'player',
    notes: w5_2.notes,
  },
  {
    id: 'w5-3',
    worldId: 5,
    order: 3,
    title: 'ペンタトニック＆ミニ・ベースソロ',
    subtitle: 'ベースが主役になる！12フレットまで歌い上げるソロ体験',
    kind: 'rhythm-play',
    xpReward: 250,
    bpm: 92,
    totalBeats: 24,
    groove: 'shuffle',
    genre: 'BLUES SOLO',
    keyLabel: 'Key: Em',
    songConcept:
      'ギター＆ドラムが温かいコード伴奏に徹し、あなたのベースが12フレットまで縦横無尽に歌い上げるEマイナー・ペンタトニックソロ！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'blues-overdrive',
    chords: w5_3.chords,
    leadGuitar: w5_3.leadGuitar,
    coachIntro:
      '即興ソロで一番使える魔法の5音階「Eマイナー・ペンタトニック」を覚え、そのまま12フレットまで駆け上がるミニベースソロを弾き切りましょう！',
    tips: [
      '1小節目の上昇パターンがそのまま「どこを弾いてもカッコよくなる音の地図（スケール）」です',
      'ハイポジション（7F〜12F）はフレット幅が狭いので、指をコンパクトに構えると弾きやすい！',
    ],
    focusFrets: [0, 12],
    defaultCamera: 'neck',
    notes: w5_3.notes,
  },
  {
    id: 'w5-4',
    worldId: 5,
    order: 4,
    title: '【GRAND BOSS】スラップ＆ソロ・フィナーレ',
    subtitle: '全ワールド集大成！スラップ×ソロ×バンド爆発の頂点へ',
    kind: 'rhythm-play',
    isBoss: true,
    xpReward: 400,
    bpm: 96,
    totalBeats: 32,
    groove: 'slap',
    genre: 'FUSION FINALE',
    keyLabel: 'Key: Em',
    songConcept:
      '全カリキュラムの集大成！前半はギターと弾けるスラップ＆プル、中盤はベース単独の12Fペンタトニックソロ、最後は全員合流の伝説フィナーレ！',
    recommendedViewMode: 'staff-tab',
    guitarTone: 'slap-funk',
    chords: w5_4.chords,
    leadGuitar: w5_4.leadGuitar,
    coachIntro:
      '全カリキュラムの頂点に君臨するグランドボス！前半のスラップ＆プルから中盤の12Fソロへ突入し、最後はバンド全員で伝説のフィニッシュを決めよう！',
    tips: [
      '4小節目の終わりでスラップから指弾きソロへサッと切り替えるのが最高にカッコいい瞬間！',
      'ここまで来たあなたなら必ず弾き切れます。テンポ80%から仕上げて★3を勝ち取ろう！',
    ],
    focusFrets: [0, 12],
    defaultCamera: 'player',
    notes: w5_4.notes,
  },
  {
    id: 'w5-5',
    worldId: 5,
    order: 5,
    title: 'フリージャム・スタジオ（バンドセッション）',
    subtitle: 'ドラム＆ギターコード進行に合わせて自由にベースを弾き倒そう！',
    kind: 'free-jam',
    xpReward: 200,
    bpm: 96,
    totalBeats: 0,
    groove: 'funk',
    genre: 'FREE JAM',
    keyLabel: 'Any Key',
    songConcept:
      '好きなドラムビート・ギターコード進行・スケールを選んで、3D指板のスケールガイドを見ながら自由自在にセッション！',
    coachIntro:
      'ここはルールなしの自由なバンド・ジャムスタジオ！ドラムとギターのコード進行を流しながら、3Dベース上に光るスケール音を見て自由にアドリブやリフ作りを楽しみましょう！',
    tips: [
      '金色の「R（ルート音）」から始めて、水色のスケール音を行き来するだけでプロっぽいラインになります',
      'ギターコード進行をONにすれば、今流れているコード名もリアルタイム表示されます！',
    ],
    defaultCamera: 'player',
    notes: [],
  },
];

export function getLessonsByWorld(worldId: number): Lesson[] {
  return LESSONS.filter((l) => l.worldId === worldId).sort((a, b) => a.order - b.order);
}

export function getLessonById(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}
