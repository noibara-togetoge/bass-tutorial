import type { BassStringNumber, FingerNumber, Lesson, NoteEvent, NoteTechnique, RightHandFinger, WorldDef } from '../types/bass';

export const WORLDS: WorldDef[] = [
  {
    id: 0,
    code: 'WORLD 0',
    title: 'はじめてのベース準備',
    subtitle: 'アンプ接続・パーツ・チューニング・構え方',
    description: '知識ゼロでOK！まずは3Dベースを触りながら各部の名前を覚え、Blackstarミニアンプを繋いで音を出す準備を整えましょう。',
    accentColor: '#38BDF8',
  },
  {
    id: 1,
    code: 'WORLD 1',
    title: '音を鳴らしてみよう（基礎のキソ）',
    subtitle: '開放弦・交互弾き・ミュート・初ロックビート',
    description: 'まずは左手を使わず右手だけでOK！太くて気持ちいい低音をリズムに合わせて鳴らし、ベース最重要テク「ミュート」を覚えます。',
    accentColor: '#FF5E5B',
  },
  {
    id: 2,
    code: 'WORLD 2',
    title: '左手デビュー＆フレット移動',
    subtitle: '1フレット1フィンガー・クロマチック・TAB譜・王道コード進行',
    description: 'いよいよ左手で音程をコントロール！指が痛くなりにくい押さえ方とTAB譜の見方を身につけ、最初のメロディベースラインを完走します。',
    accentColor: '#FFBE0B',
  },
  {
    id: 3,
    code: 'WORLD 3',
    title: 'グルーヴを作る（定番ベースライン）',
    subtitle: '8ビートルート弾き・休符のノリ・オクターブ奏法・実践ボス曲',
    description: 'ロックやJ-POPでそのまま使える定番パターンを習得！ドラムと一体化する「グルーヴの快感」を味わいましょう。',
    accentColor: '#38F29C',
  },
  {
    id: 4,
    code: 'WORLD 4',
    title: 'プロっぽく魅せる表現テクニック',
    subtitle: 'ハンマリング・スライド・ゴーストノート・フィルイン',
    description: '曲のつなぎ目を彩る「フィルイン（オカズ）」やゴーストノートで一気に上級者の響きへ。（Phase 2で追加予定）',
    accentColor: '#A855F7',
    locked: true,
    comingSoonLabel: 'Phase 2 拡張予定',
  },
  {
    id: 5,
    code: 'WORLD 5',
    title: '見せ場＆ソロ解禁（上級）',
    subtitle: 'スラップ入門・ペンタトニック・ミニベースソロ・フリージャム',
    description: '親指で叩くド派手なスラップ奏法と、ベースが主役になるミニ・ベースソロに挑戦！（Phase 2で追加予定）',
    accentColor: '#F43F5E',
    locked: true,
    comingSoonLabel: 'Phase 2 拡張予定',
  },
];

let noteSeq = 0;
function n(
  beat: number,
  string: BassStringNumber,
  fret: number,
  finger: FingerNumber,
  duration = 1,
  opts?: { rightHand?: RightHandFinger; technique?: NoteTechnique; label?: string }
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
    label: opts?.label,
  };
}

function buildWorld1OpenE(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // 4小節（16拍）ゆったり4分音符で4弦開放Eを鳴らす
  for (let beat = 0; beat < 16; beat += 1) {
    out.push(
      n(beat, 4, 0, 0, 0.9, {
        rightHand: beat % 2 === 0 ? 'I' : 'M',
        label: beat % 4 === 0 ? 'E' : undefined,
      })
    );
  }
  return out;
}

function buildWorld1FourStrings(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // 各弦を2拍ずつ（2分音符）で登って降りる
  const seq: BassStringNumber[] = [4, 4, 3, 3, 2, 2, 1, 1, 1, 2, 3, 4];
  seq.forEach((str, idx) => {
    out.push(
      n(idx * 2, str, 0, 0, 1.8, {
        rightHand: idx % 2 === 0 ? 'I' : 'M',
      })
    );
  });
  return out;
}

function buildWorld1Alternate(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // 4拍ずつ E -> A -> E -> A を交互指（人差し指・中指）で4分音符
  const bars: BassStringNumber[] = [4, 3, 4, 3];
  bars.forEach((str, barIdx) => {
    for (let b = 0; b < 4; b++) {
      out.push(
        n(barIdx * 4 + b, str, 0, 0, 0.85, {
          rightHand: b % 2 === 0 ? 'I' : 'M',
        })
      );
    }
  });
  return out;
}

function buildWorld1Mute(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // 1拍目鳴らす → 2拍目ミュート → 3拍目鳴らす → 4拍目ミュート
  const bars: BassStringNumber[] = [4, 4, 3, 3];
  bars.forEach((str, barIdx) => {
    const base = barIdx * 4;
    out.push(n(base + 0, str, 0, 0, 0.85, { rightHand: 'I', label: '鳴らす' }));
    out.push(n(base + 1, str, 0, 0, 0.4, { rightHand: 'M', technique: 'mute', label: '止める!' }));
    out.push(n(base + 2, str, 0, 0, 0.85, { rightHand: 'I', label: '鳴らす' }));
    out.push(n(base + 3, str, 0, 0, 0.4, { rightHand: 'M', technique: 'mute', label: '止める!' }));
  });
  return out;
}

function buildWorld1Boss(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // かっこいい開放弦ロックビート (E - E - A - D/A - E) 8小節 = 32拍
  // Bar 1-2: E (1, 2, 3, 4&)
  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 16;
    // Bar 1: E弦
    out.push(n(o + 0, 4, 0, 0, 0.9, { rightHand: 'I', technique: 'accent', label: 'E' }));
    out.push(n(o + 1, 4, 0, 0, 0.9, { rightHand: 'M' }));
    out.push(n(o + 2, 4, 0, 0, 0.9, { rightHand: 'I' }));
    out.push(n(o + 3, 4, 0, 0, 0.45, { rightHand: 'M' }));
    out.push(n(o + 3.5, 4, 0, 0, 0.45, { rightHand: 'I' }));
    // Bar 2: A弦
    out.push(n(o + 4, 3, 0, 0, 0.9, { rightHand: 'M', technique: 'accent', label: 'A' }));
    out.push(n(o + 5, 3, 0, 0, 0.9, { rightHand: 'I' }));
    out.push(n(o + 6, 3, 0, 0, 0.9, { rightHand: 'M' }));
    out.push(n(o + 7, 3, 0, 0, 0.45, { rightHand: 'I' }));
    out.push(n(o + 7.5, 3, 0, 0, 0.45, { rightHand: 'M' }));
    // Bar 3: D弦 -> A弦
    out.push(n(o + 8, 2, 0, 0, 0.9, { rightHand: 'I', technique: 'accent', label: 'D' }));
    out.push(n(o + 9, 2, 0, 0, 0.9, { rightHand: 'M' }));
    out.push(n(o + 10, 3, 0, 0, 0.9, { rightHand: 'I', label: 'A' }));
    out.push(n(o + 11, 3, 0, 0, 0.9, { rightHand: 'M' }));
    // Bar 4: E弦キメ！
    out.push(n(o + 12, 4, 0, 0, 0.9, { rightHand: 'I', technique: 'accent', label: 'E' }));
    out.push(n(o + 13, 4, 0, 0, 0.4, { rightHand: 'M', technique: 'mute', label: '止める' }));
    out.push(n(o + 14, 4, 0, 0, 0.9, { rightHand: 'I' }));
    out.push(n(o + 15, 4, 0, 0, 0.9, { rightHand: 'M' }));
  }
  return out;
}

function buildWorld2FirstFrets(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // E弦で 0 -> 1 -> 2 -> 3 を2拍ずつ、次に1拍ずつ往復
  const slow: [number, FingerNumber][] = [
    [0, 0],
    [1, 1],
    [2, 2],
    [3, 3],
  ];
  slow.forEach(([fret, finger], i) => {
    out.push(n(i * 2, 4, fret, finger, 1.7, { rightHand: i % 2 === 0 ? 'I' : 'M' }));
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
    out.push(n(8 + i, 4, fret, finger, 0.85, { rightHand: i % 2 === 0 ? 'I' : 'M' }));
  });
  return out;
}

function buildWorld2Chromatic(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // ベース王道の基礎トレ「1-2-3-4」をE弦→A弦→D弦→G弦へ登る
  const strings: BassStringNumber[] = [4, 3, 2, 1];
  strings.forEach((str, sIdx) => {
    ([1, 2, 3, 4] as const).forEach((fret, fIdx) => {
      const beat = sIdx * 4 + fIdx;
      out.push(
        n(beat, str, fret, fret, 0.85, {
          rightHand: beat % 2 === 0 ? 'I' : 'M',
        })
      );
    });
  });
  return out;
}

function buildWorld2StringCrossing(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // 定番ロック進行の練習：E3(G) -> A3(C) -> A5(D) -> A3(C) を4分音符で移動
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
      out.push(
        n(rep * 8 + idx, p.s, p.f, p.finger, 0.85, {
          rightHand: idx % 2 === 0 ? 'I' : 'M',
          label: p.label || undefined,
        })
      );
    });
  }
  return out;
}

function buildWorld2Boss(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // 王道ポップコード進行：C (A3) -> G (E3) -> Am (A0) -> F (E1) を2周！
  // 最後に経過音を入れてメロディックなベースラインに！
  const bars: {
    chord: string;
    notes: [number, BassStringNumber, number, FingerNumber][];
  }[] = [
    {
      chord: 'C',
      notes: [
        [0, 3, 3, 2],
        [1, 3, 3, 2],
        [2, 3, 3, 2],
        [3, 3, 2, 1], // 経過音 B
      ],
    },
    {
      chord: 'G',
      notes: [
        [0, 4, 3, 2],
        [1, 4, 3, 2],
        [2, 4, 3, 2],
        [3, 4, 3, 2],
      ],
    },
    {
      chord: 'Am',
      notes: [
        [0, 3, 0, 0],
        [1, 3, 0, 0],
        [2, 3, 0, 0],
        [3, 4, 3, 2], // 経過音 G
      ],
    },
    {
      chord: 'F',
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
      bar.notes.forEach(([offset, s, f, finger], idx) => {
        out.push(
          n(base + offset, s, f, finger, 0.88, {
            rightHand: idx % 2 === 0 ? 'I' : 'M',
            label: idx === 0 ? bar.chord : undefined,
            technique: idx === 0 ? 'accent' : 'normal',
          })
        );
      });
    });
  }
  return out;
}

function buildWorld3EighthRock(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // 8ビート・ルート弾き：Em (E0) -> C (A3) -> G (E3) -> D (A5)
  const chords: { s: BassStringNumber; f: number; finger: FingerNumber; label: string }[] = [
    { s: 4, f: 0, finger: 0, label: 'Em' },
    { s: 3, f: 3, finger: 2, label: 'C' },
    { s: 4, f: 3, finger: 2, label: 'G' },
    { s: 3, f: 5, finger: 4, label: 'D' },
  ];

  chords.forEach((c, barIdx) => {
    for (let eighth = 0; eighth < 8; eighth++) {
      out.push(
        n(barIdx * 4 + eighth * 0.5, c.s, c.f, c.finger, 0.44, {
          rightHand: eighth % 2 === 0 ? 'I' : 'M',
          technique: eighth === 0 ? 'accent' : 'normal',
          label: eighth === 0 ? c.label : undefined,
        })
      );
    }
  });
  return out;
}

function buildWorld3FunkRests(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // Queen "Another One Bites the Dust" 系のリズミカルな休符グルーヴ（オリジナル構成）
  // 4小節 (16拍)
  for (let bar = 0; bar < 4; bar++) {
    const b = bar * 4;
    if (bar % 2 === 0) {
      // ズン・ズン・ズン（休符）ダダッ
      out.push(n(b + 0, 4, 0, 0, 0.55, { rightHand: 'I', technique: 'accent', label: 'E' }));
      out.push(n(b + 1, 4, 0, 0, 0.55, { rightHand: 'M' }));
      out.push(n(b + 2, 4, 0, 0, 0.55, { rightHand: 'I' }));
      out.push(n(b + 3.0, 4, 0, 0, 0.4, { rightHand: 'M' }));
      out.push(n(b + 3.5, 4, 3, 3, 0.4, { rightHand: 'I', label: 'G' }));
    } else {
      // A(E5) -> G(E3) -> E(E0) のキメ！
      out.push(n(b + 0, 4, 5, 4, 0.7, { rightHand: 'M', technique: 'accent', label: 'A' }));
      out.push(n(b + 1.5, 4, 3, 2, 0.45, { rightHand: 'I', label: 'G' }));
      out.push(n(b + 2, 4, 0, 0, 0.8, { rightHand: 'M', label: 'E' }));
      out.push(n(b + 3, 4, 0, 0, 0.35, { rightHand: 'I', technique: 'mute', label: 'ッ!' }));
    }
  }
  return out;
}

function buildWorld3Octave(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // オクターブ奏法：人差し指(低い音) → 小指(2弦上・2フレット上の高い音)
  // A (E5 / D7) -> G (E3 / D5) -> F (E1 / D3) -> G (E3 / D5)
  const roots: { fret: number; label: string }[] = [
    { fret: 5, label: 'A Oct' },
    { fret: 3, label: 'G Oct' },
    { fret: 1, label: 'F Oct' },
    { fret: 3, label: 'G Oct' },
  ];

  roots.forEach((r, barIdx) => {
    const b = barIdx * 4;
    for (let step = 0; step < 4; step++) {
      // 表拍：低いルート（4弦・人差し指）
      out.push(
        n(b + step, 4, r.fret, 1, 0.42, {
          rightHand: 'I',
          technique: step === 0 ? 'accent' : 'normal',
          label: step === 0 ? r.label : undefined,
        })
      );
      // 裏拍：1オクターブ上（2弦 +2フレット・小指）
      out.push(
        n(b + step + 0.5, 2, r.fret + 2, 4, 0.42, {
          rightHand: 'M',
        })
      );
    }
  });
  return out;
}

function buildWorld3FinalBoss(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // WORLD 3 最終ボス「グルーヴ・マスター・セッション」(8小節 = 32拍)
  // Part A (Bar 1-4): ファンキー＆ロックな8ビート進行 Em -> G -> A -> C-D
  // Bar 1: Em (E0 + E3 + A2)
  out.push(n(0, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em' }));
  out.push(n(0.5, 4, 0, 0, 0.45, { rightHand: 'M' }));
  out.push(n(1, 4, 0, 0, 0.45, { rightHand: 'I' }));
  out.push(n(1.5, 4, 3, 2, 0.45, { rightHand: 'M' }));
  out.push(n(2, 3, 2, 1, 0.85, { rightHand: 'I' }));
  out.push(n(3, 4, 0, 0, 0.45, { rightHand: 'M' }));
  out.push(n(3.5, 4, 2, 1, 0.45, { rightHand: 'I' }));

  // Bar 2: G オクターブ混じり
  out.push(n(4, 4, 3, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'G' }));
  out.push(n(4.5, 2, 5, 4, 0.45, { rightHand: 'M' }));
  out.push(n(5, 4, 3, 1, 0.45, { rightHand: 'I' }));
  out.push(n(5.5, 2, 5, 4, 0.45, { rightHand: 'M' }));
  out.push(n(6, 4, 3, 1, 0.85, { rightHand: 'I' }));
  out.push(n(7, 4, 3, 1, 0.45, { rightHand: 'M' }));
  out.push(n(7.5, 4, 4, 2, 0.45, { rightHand: 'I' }));

  // Bar 3: A ルート＆オクターブ
  out.push(n(8, 4, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'A' }));
  out.push(n(8.5, 4, 5, 1, 0.45, { rightHand: 'M' }));
  out.push(n(9, 2, 7, 4, 0.45, { rightHand: 'I' }));
  out.push(n(9.5, 4, 5, 1, 0.45, { rightHand: 'M' }));
  out.push(n(10, 4, 5, 1, 0.45, { rightHand: 'I' }));
  out.push(n(10.5, 2, 7, 4, 0.45, { rightHand: 'M' }));
  out.push(n(11, 3, 5, 1, 0.85, { rightHand: 'I' }));

  // Bar 4: C -> D 駆け上がりフィル
  out.push(n(12, 3, 3, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'C' }));
  out.push(n(12.5, 3, 3, 1, 0.45, { rightHand: 'M' }));
  out.push(n(13, 3, 3, 1, 0.45, { rightHand: 'I' }));
  out.push(n(13.5, 3, 3, 1, 0.45, { rightHand: 'M' }));
  out.push(n(14, 3, 5, 3, 0.45, { rightHand: 'I', technique: 'accent', label: 'D' }));
  out.push(n(14.5, 3, 5, 3, 0.45, { rightHand: 'M' }));
  out.push(n(15, 2, 2, 1, 0.45, { rightHand: 'I' }));
  out.push(n(15.5, 2, 4, 3, 0.45, { rightHand: 'M' }));

  // Bar 5-8: 盛り上がりの2周目＋決めエンディング
  out.push(n(16, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em' }));
  out.push(n(16.5, 2, 2, 1, 0.45, { rightHand: 'M' }));
  out.push(n(17, 4, 0, 0, 0.45, { rightHand: 'I' }));
  out.push(n(17.5, 2, 2, 1, 0.45, { rightHand: 'M' }));
  out.push(n(18, 4, 0, 0, 0.45, { rightHand: 'I' }));
  out.push(n(18.5, 4, 3, 2, 0.45, { rightHand: 'M' }));
  out.push(n(19, 3, 2, 1, 0.85, { rightHand: 'I' }));

  out.push(n(20, 4, 3, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'G' }));
  out.push(n(20.5, 4, 3, 1, 0.45, { rightHand: 'M' }));
  out.push(n(21, 2, 5, 4, 0.45, { rightHand: 'I' }));
  out.push(n(21.5, 4, 3, 1, 0.45, { rightHand: 'M' }));
  out.push(n(22, 3, 2, 1, 0.45, { rightHand: 'I' }));
  out.push(n(22.5, 3, 3, 2, 0.45, { rightHand: 'M' }));
  out.push(n(23, 3, 5, 4, 0.85, { rightHand: 'I', label: 'D' }));

  out.push(n(24, 3, 3, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'C' }));
  out.push(n(24.5, 1, 5, 4, 0.45, { rightHand: 'M' }));
  out.push(n(25, 3, 3, 1, 0.45, { rightHand: 'I' }));
  out.push(n(25.5, 1, 5, 4, 0.45, { rightHand: 'M' }));
  out.push(n(26, 3, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'D' }));
  out.push(n(26.5, 1, 7, 4, 0.45, { rightHand: 'M' }));
  out.push(n(27, 3, 5, 1, 0.85, { rightHand: 'I' }));

  // Bar 8: 決め！ Em
  out.push(n(28, 4, 0, 0, 0.5, { rightHand: 'I', technique: 'accent', label: 'E!' }));
  out.push(n(29, 4, 0, 0, 0.35, { rightHand: 'M', technique: 'mute', label: 'ッ!' }));
  out.push(n(30, 4, 0, 0, 1.8, { rightHand: 'I', technique: 'accent', label: 'FINISH!' }));

  return out;
}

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
      'ドラッグで3Dベースを360度ぐるぐる回して見てみましょう！',
    ],
    defaultCamera: 'full',
    notes: [],
  },
  {
    id: 'w0-2',
    worldId: 0,
    order: 2,
    title: 'Blackstarミニアンプを繋ごう',
    subtitle: '接続手順＆初心者おすすめツマミ設定ガイド',
    kind: 'amp-setup',
    xpReward: 70,
    bpm: 80,
    totalBeats: 0,
    groove: 'metronome',
    coachIntro:
      'お手元のBlackstarミニアンプから気持ちいい低音を出すための接続手順と、最初に迷わないツマミ設定をシミュレーションしながら覚えましょう！',
    tips: [
      'シールド（ケーブル）を挿す・抜くときは、必ずアンプの電源をOFFか音量を0にしてから！（ボツッという大音量を防げます）',
      '最初は歪ませすぎず、GAINは控えめ（9〜11時方向）、VOLUMEで聞きやすい大きさに調整するのがおすすめ',
      '本体側のボリュームノブが「0」になっていると音が出ないので、全開にしておきましょう！',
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
      '練習前の大事な儀式が「チューニング（音合わせ）」。PCマイクで音を拾うか、お手本音を聴きながら4弦(E)・3弦(A)・2弦(D)・1弦(G)を合わせましょう！',
    tips: [
      '弦を巻く（高くする）方向に回しながらピッタリに合わせると、音が狂いにくくなります',
      '高すぎたら一度少し緩めてから、もう一度巻き上げて合わせるのがプロのコツ',
      'ベースをアンプに繋いで鳴らすとPCマイクが低音を拾いやすくなります',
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
      '座って弾くときは、ボディのくびれを右太ももの上に乗せてネックを少し斜め上に向けます',
      '右手の親指はピックアップの上（または4弦の上）に軽く置くと安定します',
      '左手はネックの裏側に親指を軽く添え、指先を少し立ててフレットの「すぐ手前」を押さえます',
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
    subtitle: '左手なし！一番太い弦をリズムよく鳴らそう',
    kind: 'rhythm-play',
    xpReward: 90,
    bpm: 72,
    totalBeats: 16,
    groove: 'steady4',
    coachIntro:
      'いよいよ演奏デビュー！左手は使わず、右手だけで一番太い「4弦（赤いレーン）」を4分音符に合わせてポン、ポンと鳴らしましょう。',
    tips: [
      '右手の親指をピックアップの上に乗せて固定すると弾きやすいです',
      '弦を上に引っ張り上げるのではなく、ボディ側（自分側）に押し抜くように弾くと太い音が出ます',
      'まずは「お手本」で聴いてから、マイク判定かガイドに合わせて弾いてみよう！',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'player',
    notes: buildWorld1OpenE(),
  },
  {
    id: 'w1-2',
    worldId: 1,
    order: 2,
    title: '4本の弦を渡り歩こう',
    subtitle: 'E → A → D → G 弦ごとの太さと響きを体感',
    kind: 'rhythm-play',
    xpReward: 100,
    bpm: 74,
    totalBeats: 24,
    groove: 'steady4',
    coachIntro:
      '4本の弦を1本ずつ順番に鳴らして、弦の間隔と音の高さに慣れましょう。4弦（赤）→3弦（黄）→2弦（青）→1弦（緑）と進みます！',
    tips: [
      '3弦・2弦・1弦を弾いたあと、指がひとつ太い隣の弦に「カツッ」と止まる（アポヤンド奏法）と安定します',
      '画面下のレーンは、一番下が一番太い「4弦(E)」です（実際のTAB譜と同じ並び！）',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'player',
    notes: buildWorld1FourStrings(),
  },
  {
    id: 'w1-3',
    worldId: 1,
    order: 3,
    title: '交互弾き（オルタネイト）',
    subtitle: '人差し指(I)と中指(M)を歩くように交互に弾く',
    kind: 'rhythm-play',
    xpReward: 110,
    bpm: 80,
    totalBeats: 16,
    groove: 'steady4',
    coachIntro:
      'ベース指弾きの基本「オルタネイトピッキング」！人差し指(I)と中指(M)を交互に動かして、4弦と3弦を均等な音量で鳴らしましょう。',
    tips: [
      '2本の指が「トコトコ歩く」ようなイメージで交互に動かします',
      '人差し指と中指で音の大きさが変わらないように意識するとグッとプロっぽくなります',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'player',
    notes: buildWorld1Alternate(),
  },
  {
    id: 'w1-4',
    worldId: 1,
    order: 4,
    title: '超重要！音の止め方（ミュート）',
    subtitle: '「鳴らす」と同じくらい大事な「止める」技術',
    kind: 'rhythm-play',
    xpReward: 120,
    bpm: 76,
    totalBeats: 16,
    groove: 'steady4',
    coachIntro:
      'ベースがカッコよく聞こえる秘密は「音をピタッと止めること（ミュート）」にあります！1拍鳴らして、2拍目で弦に指を軽く触れて音を止めてみましょう。',
    tips: [
      '「×（止める）」のマークでは、右手の指（または左手全体）を弦にそっと触れるだけで音がピタッと止まります',
      '強く叩く必要はありません。優しく触れて振動を止めるのがコツ！',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'player',
    notes: buildWorld1Mute(),
  },
  {
    id: 'w1-5',
    worldId: 1,
    order: 5,
    title: '【WORLD 1 ボス】開放弦ロック・ビート',
    subtitle: '開放弦だけでドラムと合わせる初セッション！',
    kind: 'rhythm-play',
    isBoss: true,
    xpReward: 180,
    bpm: 86,
    totalBeats: 32,
    groove: 'rock8',
    coachIntro:
      'WORLD 1 の総仕上げ！開放弦とミュートだけで、バンド演奏さながらの迫力あるロック・ベースラインをドラムに合わせて完走しましょう！',
    tips: [
      '4拍目の裏（タタッ）が少し速くなるので、まずはテンポ80%でお手本を聴くのもおすすめです',
      'ドラムの「ドン（キック）」と自分のベースがピッタリ重なると最高に気持ちいい！',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'player',
    notes: buildWorld1Boss(),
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
    bpm: 72,
    totalBeats: 16,
    groove: 'steady4',
    coachIntro:
      'ついに左手デビュー！4弦で「開放(0) → 1フレット(人差指) → 2フレット(中指) → 3フレット(薬指)」を順番に押さえてみましょう。',
    tips: [
      '各フレットの「金属棒の少し左側（ボディ寄り）」を押さえると、少ない力でビビらず綺麗に鳴ります',
      '3Dベース上で光る色（青=人差指、緑=中指、黄=薬指）に合わせて押さえてみよう！',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'neck',
    notes: buildWorld2FirstFrets(),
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
    coachIntro:
      '世界中のベーシストが準備運動に使う王道トレーニング「1-2-3-4」！4弦から1弦まで4本の指を順番に動かして、左手の独立性を育てます。',
    tips: [
      '小指(4)は最初届きにくいですが、手首を少し前に出して親指をネック裏の真ん中に置くと届きやすくなります',
      '速さより「一音ずつキレイに鳴ること」が最優先！テンポを落として練習してもOK',
    ],
    focusFrets: [1, 5],
    defaultCamera: 'neck',
    notes: buildWorld2Chromatic(),
  },
  {
    id: 'w2-3',
    worldId: 2,
    order: 3,
    title: '弦をまたぐフレット移動＆TAB譜',
    subtitle: '4弦と3弦を行き来して曲らしい動きを習得',
    kind: 'rhythm-play',
    xpReward: 140,
    bpm: 82,
    totalBeats: 16,
    groove: 'steady4',
    coachIntro:
      '実際の曲では隣の弦へどんどん移動します！4弦3フレット(G) → 3弦3フレット(C) → 3弦5フレット(D) の超定番ルート移動をマスターしましょう。',
    tips: [
      'レーンに流れる「数字」が押さえるフレット番号。これがそのままベース楽譜「TAB譜」の読み方です！',
      '3フレットから5フレットへは、小指(4)を使うと手を大きく動かさずに届きます',
    ],
    focusFrets: [1, 7],
    defaultCamera: 'player',
    notes: buildWorld2StringCrossing(),
  },
  {
    id: 'w2-4',
    worldId: 2,
    order: 4,
    title: '【WORLD 2 ボス】王道コード進行ライン',
    subtitle: 'C → G → Am → F！曲を支える感動を味わおう',
    kind: 'rhythm-play',
    isBoss: true,
    xpReward: 210,
    bpm: 88,
    totalBeats: 32,
    groove: 'rock8',
    coachIntro:
      'J-POPや洋楽で何百曲にも使われている「王道コード進行（C → G → Am → F）」に、次のコードへ滑らかにつなぐ経過音を混ぜた本格ベースラインです！',
    tips: [
      '各小節の4拍目に「次の音へ橋渡しする音」が入っています。ここが決まると一気に曲っぽくなります！',
      '迷ったらまずは「お手本」を1回聴いて、メロディの流れを耳に入れてから挑戦しよう',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'player',
    notes: buildWorld2Boss(),
  },

  // ================= WORLD 3 =================
  {
    id: 'w3-1',
    worldId: 3,
    order: 1,
    title: '王道ロックの8分音符（ルート弾き）',
    subtitle: 'バンドのエンジン「ダダダダ…」8ビートを刻め！',
    kind: 'rhythm-play',
    xpReward: 150,
    bpm: 92,
    totalBeats: 16,
    groove: 'rock8',
    coachIntro:
      'ロックベースの代名詞「8分音符のルート弾き」！1小節に8回、右手を交互に動かして疾走感のあるドライブを生み出しましょう。',
    tips: [
      '最初はテンポ75%くらいで右手の交互弾きを安定させてから、100%へ上げるとスムーズです',
      '各小節の1拍目だけ気持ち強めに弾くと、バンド全体がグッと前に進みます！',
    ],
    focusFrets: [0, 7],
    defaultCamera: 'player',
    notes: buildWorld3EighthRock(),
  },
  {
    id: 'w3-2',
    worldId: 3,
    order: 2,
    title: '休符でノリを生むファンク・リズム',
    subtitle: '音を「抜く」からこそ生まれる踊れるグルーヴ',
    kind: 'rhythm-play',
    xpReward: 160,
    bpm: 94,
    totalBeats: 16,
    groove: 'funk',
    coachIntro:
      '有名なロック＆ファンクの名リフに共通する秘密は「休符の使い方」！音を短めに切って隙間を作ることで、思わず体が揺れるグルーヴが生まれます。',
    tips: [
      '弾いたあとに少し早めに音を止めると、キレのあるファンキーな響きになります',
      '4弦5フレット(A)→3フレット(G)→開放(E)の下りフレーズをカッコよく決めよう！',
    ],
    focusFrets: [0, 7],
    defaultCamera: 'player',
    notes: buildWorld3FunkRests(),
  },
  {
    id: 'w3-3',
    worldId: 3,
    order: 3,
    title: 'オクターブ奏法（ディスコ＆J-POP定番）',
    subtitle: '人差し指と小指で「低→高」を跳ねるように弾く！',
    kind: 'rhythm-play',
    xpReward: 170,
    bpm: 96,
    totalBeats: 16,
    groove: 'disco',
    coachIntro:
      'ディスコ・ファンク・現代J-POPで大人気の「オクターブ奏法」！4弦を人差し指で押さえたら、2本向こうの2弦・2フレット先を小指で押さえる黄金フォームを覚えましょう。',
    tips: [
      'この「人差し指と小指のL字型の形」は、指板のどこへ動かしても必ず1オクターブ上になります！',
      '4つ打ちドラムの表拍（低音）と裏拍（高音）に交互に乗ると最高にノれます',
    ],
    focusFrets: [1, 9],
    defaultCamera: 'neck',
    notes: buildWorld3Octave(),
  },
  {
    id: 'w3-4',
    worldId: 3,
    order: 4,
    title: '【WORLD 3 最終ボス】グルーヴ・マスター',
    subtitle: '8ビート×オクターブ×駆け上がりフィルの集大成！',
    kind: 'rhythm-play',
    isBoss: true,
    xpReward: 280,
    bpm: 96,
    totalBeats: 32,
    groove: 'rock8',
    coachIntro:
      'Phase 1 の最終ボスステージ！これまで学んだ開放弦・ミュート・フレット移動・8ビート・オクターブ奏法をすべて詰め込んだオリジナルセッション曲です。バンドの主役になりきって弾き切ろう！',
    tips: [
      '4小節目の終わりにある「Dからの駆け上がりフレーズ」が最高の見せ場（フィルイン）です！',
      '難しければテンポ70%から練習して、徐々にスピードを上げて★3を狙おう',
    ],
    focusFrets: [0, 9],
    defaultCamera: 'player',
    notes: buildWorld3FinalBoss(),
  },
];

export function getLessonsByWorld(worldId: number): Lesson[] {
  return LESSONS.filter((l) => l.worldId === worldId).sort((a, b) => a.order - b.order);
}

export function getLessonById(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}
