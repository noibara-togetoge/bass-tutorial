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
    description: 'ハンマリングやスライドの滑らかな繋ぎ、ゴーストノートの跳ね感、曲のつなぎ目を彩るフィルインで一気に上級者の響きへ！',
    accentColor: '#A855F7',
  },
  {
    id: 5,
    code: 'WORLD 5',
    title: '見せ場＆ソロ解禁（上級）',
    subtitle: 'スラップ入門・ペンタトニック・ミニベースソロ・フリージャム',
    description: '親指で叩くド派手なスラップ＆プル、心が震えるミニ・ベースソロ、そして自由自在に弾き倒すフリージャム・スタジオを解禁！',
    accentColor: '#F43F5E',
  },
];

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

// ================= WORLD 4 ビルダー =================
function buildWorld4HammerPull(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // Bar 1: 4弦で開放→2Fハンマリング、3F→2Fプリングの基礎
  out.push(n(0, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'E' }));
  out.push(n(0.5, 4, 2, 1, 0.9, { technique: 'hammer', label: 'H' }));
  out.push(n(1.5, 4, 0, 0, 0.45, { rightHand: 'M' }));
  out.push(n(2, 4, 3, 2, 0.45, { rightHand: 'I', label: 'G' }));
  out.push(n(2.5, 4, 2, 1, 0.45, { technique: 'pull', label: 'P' }));
  out.push(n(3, 4, 0, 0, 0.9, { technique: 'pull', label: 'P' }));

  // Bar 2: 3弦で同じレガートを実践
  out.push(n(4, 3, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'A' }));
  out.push(n(4.5, 3, 2, 1, 0.9, { technique: 'hammer', label: 'H' }));
  out.push(n(5.5, 3, 0, 0, 0.45, { rightHand: 'M' }));
  out.push(n(6, 3, 3, 2, 0.45, { rightHand: 'I', label: 'C' }));
  out.push(n(6.5, 3, 2, 1, 0.45, { technique: 'pull', label: 'P' }));
  out.push(n(7, 3, 0, 0, 0.9, { technique: 'pull', label: 'P' }));

  // Bar 3: 定番ロック・ハンマリングリフ（Em）
  out.push(n(8, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em' }));
  out.push(n(8.5, 4, 0, 0, 0.45, { rightHand: 'M' }));
  out.push(n(9, 3, 0, 0, 0.45, { rightHand: 'I' }));
  out.push(n(9.5, 3, 2, 1, 0.85, { technique: 'hammer', label: 'H' }));
  out.push(n(10.5, 2, 0, 0, 0.45, { rightHand: 'M' }));
  out.push(n(11, 2, 2, 1, 0.85, { technique: 'hammer', label: 'H' }));

  // Bar 4: 高音からの気持ちいいプリング下降→着地
  out.push(n(12, 2, 2, 1, 0.45, { rightHand: 'I', technique: 'accent' }));
  out.push(n(12.5, 2, 0, 0, 0.45, { technique: 'pull', label: 'P' }));
  out.push(n(13, 3, 2, 1, 0.45, { rightHand: 'M' }));
  out.push(n(13.5, 3, 0, 0, 0.45, { technique: 'pull', label: 'P' }));
  out.push(n(14, 4, 3, 2, 0.45, { rightHand: 'I' }));
  out.push(n(14.5, 4, 0, 0, 1.3, { technique: 'pull', label: 'E!' }));

  return out;
}

function buildWorld4Slide(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // Bar 1: G(3F) -> A(5F) -> B(7F) 上昇スライド
  out.push(n(0, 4, 3, 1, 0.9, { rightHand: 'I', technique: 'accent', label: 'G' }));
  out.push(n(1, 4, 5, 1, 0.9, { technique: 'slide', slideFromFret: 3, label: '3→5' }));
  out.push(n(2, 4, 5, 1, 0.9, { rightHand: 'M', label: 'A' }));
  out.push(n(3, 4, 7, 3, 0.9, { technique: 'slide', slideFromFret: 5, label: '5→7' }));

  // Bar 2: 3弦スライド（C→D→E）＆戻りスライド
  out.push(n(4, 3, 3, 1, 0.9, { rightHand: 'I', technique: 'accent', label: 'C' }));
  out.push(n(5, 3, 5, 1, 0.9, { technique: 'slide', slideFromFret: 3, label: '3→5' }));
  out.push(n(6, 3, 7, 3, 0.9, { technique: 'slide', slideFromFret: 5, label: '5→7' }));
  out.push(n(7, 3, 5, 1, 0.9, { technique: 'slide', slideFromFret: 7, label: '7→5' }));

  // Bar 3: J-POP定番 8分スライド・ベースライン
  out.push(n(8, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em' }));
  out.push(n(8.5, 4, 0, 0, 0.45, { rightHand: 'M' }));
  out.push(n(9, 4, 3, 1, 0.45, { rightHand: 'I', label: 'G' }));
  out.push(n(9.5, 4, 5, 1, 0.85, { technique: 'slide', slideFromFret: 3, label: 'SLIDE' }));
  out.push(n(10.5, 3, 5, 1, 0.45, { rightHand: 'M', label: 'D' }));
  out.push(n(11, 3, 7, 3, 0.85, { technique: 'slide', slideFromFret: 5, label: '5→7' }));

  // Bar 4: 2弦からの華麗なハイポジション・スライド決め
  out.push(n(12, 2, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'G' }));
  out.push(n(12.5, 2, 7, 3, 0.9, { technique: 'slide', slideFromFret: 5, label: '5→7' }));
  out.push(n(13.5, 2, 5, 1, 0.45, { rightHand: 'M' }));
  out.push(n(14, 3, 7, 3, 0.45, { rightHand: 'I' }));
  out.push(n(14.5, 3, 5, 1, 0.45, { technique: 'slide', slideFromFret: 7 }));
  out.push(n(15, 4, 0, 0, 0.9, { rightHand: 'M', technique: 'accent', label: 'E' }));

  return out;
}

function buildWorld4GhostFunk(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // ゴーストノート（×）で裏拍にバウンスを作るファンキーな4小節
  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 8;
    // Bar 1 / 3: Em ゴースト・グルーヴ
    out.push(n(o + 0, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em' }));
    out.push(n(o + 0.5, 4, 0, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
    out.push(n(o + 1, 4, 0, 0, 0.45, { rightHand: 'I' }));
    out.push(n(o + 1.5, 2, 2, 1, 0.45, { rightHand: 'M', label: 'E Oct' }));
    out.push(n(o + 2, 4, 0, 1, 0.35, { rightHand: 'I', technique: 'ghost' }));
    out.push(n(o + 2.5, 4, 3, 2, 0.45, { rightHand: 'M', label: 'G' }));
    out.push(n(o + 3, 3, 2, 1, 0.45, { rightHand: 'I', label: 'B' }));
    out.push(n(o + 3.5, 3, 2, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));

    // Bar 2 / 4: A7 -> G -> E 跳ねパターン
    out.push(n(o + 4, 4, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'A7' }));
    out.push(n(o + 4.5, 4, 5, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
    out.push(n(o + 5, 2, 7, 4, 0.45, { rightHand: 'I', label: 'A Oct' }));
    out.push(n(o + 5.5, 4, 5, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
    out.push(n(o + 6, 4, 3, 1, 0.45, { rightHand: 'I', label: 'G' }));
    out.push(n(o + 6.5, 4, 3, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
    out.push(n(o + 7, 4, 2, 1, 0.45, { rightHand: 'I' }));
    out.push(n(o + 7.5, 4, 3, 2, 0.45, { rightHand: 'M' }));
  }
  return out;
}

function buildWorld4BossFillIn(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // WORLD 4 ボス：ハンマリング・スライド・ゴーストノート・華麗なフィルイン総動員（8小節 = 32拍）
  // Bar 1: Em ファンキーグルーヴ
  out.push(n(0, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em' }));
  out.push(n(0.5, 4, 0, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  out.push(n(1, 4, 0, 0, 0.45, { rightHand: 'I' }));
  out.push(n(1.5, 4, 2, 1, 0.45, { technique: 'hammer', label: 'H' }));
  out.push(n(2, 3, 2, 1, 0.85, { rightHand: 'M', label: 'B' }));
  out.push(n(3, 4, 3, 1, 0.45, { rightHand: 'I' }));
  out.push(n(3.5, 4, 5, 1, 0.45, { technique: 'slide', slideFromFret: 3, label: '3→5' }));

  // Bar 2: C -> D スライド推進
  out.push(n(4, 3, 3, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'C' }));
  out.push(n(4.5, 3, 3, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  out.push(n(5, 1, 5, 4, 0.45, { rightHand: 'I', label: 'Oct' }));
  out.push(n(5.5, 3, 3, 1, 0.45, { rightHand: 'M' }));
  out.push(n(6, 3, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'D' }));
  out.push(n(6.5, 3, 7, 3, 0.45, { technique: 'slide', slideFromFret: 5, label: '5→7' }));
  out.push(n(7, 2, 5, 1, 0.85, { rightHand: 'M' }));

  // Bar 3: Em オクターブ＆ゴースト
  out.push(n(8, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'Em' }));
  out.push(n(8.5, 4, 0, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  out.push(n(9, 2, 2, 1, 0.45, { rightHand: 'I' }));
  out.push(n(9.5, 4, 0, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  out.push(n(10, 4, 3, 2, 0.45, { rightHand: 'I', label: 'G' }));
  out.push(n(10.5, 4, 5, 4, 0.45, { technique: 'hammer', label: 'H' }));
  out.push(n(11, 3, 5, 1, 0.85, { rightHand: 'M' }));

  // Bar 4: ★プロ仕様 フィルイン①（高音駆け上がり＆スライド）
  out.push(n(12, 3, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'FILL!' }));
  out.push(n(12.5, 3, 7, 3, 0.45, { technique: 'hammer', label: 'H' }));
  out.push(n(13, 2, 5, 1, 0.45, { rightHand: 'M' }));
  out.push(n(13.5, 2, 7, 3, 0.45, { technique: 'hammer', label: 'H' }));
  out.push(n(14, 1, 7, 1, 0.45, { rightHand: 'I' }));
  out.push(n(14.5, 1, 9, 3, 0.45, { technique: 'slide', slideFromFret: 7, label: '7→9' }));
  out.push(n(15, 1, 7, 1, 0.45, { technique: 'pull', label: 'P' }));
  out.push(n(15.5, 2, 7, 3, 0.45, { rightHand: 'M' }));

  // Bar 5: 2周目 G -> A グルーヴ
  out.push(n(16, 4, 3, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'G' }));
  out.push(n(16.5, 4, 3, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  out.push(n(17, 2, 5, 4, 0.45, { rightHand: 'I' }));
  out.push(n(17.5, 4, 3, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  out.push(n(18, 4, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'A' }));
  out.push(n(18.5, 4, 7, 3, 0.45, { technique: 'slide', slideFromFret: 5, label: '5→7' }));
  out.push(n(19, 3, 5, 1, 0.85, { rightHand: 'M' }));

  // Bar 6: C -> B7 緊張感
  out.push(n(20, 3, 3, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'C' }));
  out.push(n(20.5, 3, 3, 1, 0.35, { rightHand: 'M', technique: 'ghost' }));
  out.push(n(21, 3, 3, 1, 0.45, { rightHand: 'I' }));
  out.push(n(21.5, 3, 5, 3, 0.45, { technique: 'hammer', label: 'H' }));
  out.push(n(22, 3, 2, 1, 0.45, { rightHand: 'M', technique: 'accent', label: 'B7' }));
  out.push(n(22.5, 3, 2, 1, 0.35, { rightHand: 'I', technique: 'ghost' }));
  out.push(n(23, 2, 4, 4, 0.85, { rightHand: 'M' }));

  // Bar 7: ★プロ仕様 フィルイン②（1弦9Fからの華麗な下降）
  out.push(n(24, 1, 9, 3, 0.45, { rightHand: 'I', technique: 'accent', label: 'FILL 2!' }));
  out.push(n(24.5, 1, 7, 1, 0.45, { technique: 'pull', label: 'P' }));
  out.push(n(25, 2, 9, 3, 0.45, { rightHand: 'M' }));
  out.push(n(25.5, 2, 7, 1, 0.45, { technique: 'pull', label: 'P' }));
  out.push(n(26, 2, 5, 1, 0.45, { technique: 'slide', slideFromFret: 7, label: '7→5' }));
  out.push(n(26.5, 3, 7, 3, 0.45, { rightHand: 'I' }));
  out.push(n(27, 3, 5, 1, 0.45, { technique: 'pull', label: 'P' }));
  out.push(n(27.5, 4, 7, 3, 0.45, { rightHand: 'M' }));

  // Bar 8: 決めエンディング！
  out.push(n(28, 4, 5, 1, 0.45, { rightHand: 'I', label: 'A' }));
  out.push(n(28.5, 4, 3, 1, 0.45, { technique: 'slide', slideFromFret: 5 }));
  out.push(n(29, 4, 0, 0, 0.45, { rightHand: 'M', technique: 'accent', label: 'E!' }));
  out.push(n(29.5, 4, 0, 1, 0.35, { rightHand: 'I', technique: 'mute', label: 'ッ!' }));
  out.push(n(30, 4, 0, 0, 1.8, { rightHand: 'M', technique: 'accent', label: 'PRO!' }));

  return out;
}

// ================= WORLD 5 ビルダー =================
function buildWorld5SlapThumb(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // 親指サムピング基礎：4弦(E)と3弦(A)をバチンと叩く！
  for (let rep = 0; rep < 2; rep++) {
    const o = rep * 8;
    // Bar 1: 4弦Eサムピング＋ゴースト
    out.push(n(o + 0, 4, 0, 0, 0.7, { rightHand: 'T', technique: 'slap', label: 'SLAP E' }));
    out.push(n(o + 1, 4, 0, 0, 0.7, { rightHand: 'T', technique: 'slap' }));
    out.push(n(o + 2, 4, 0, 1, 0.35, { rightHand: 'T', technique: 'ghost', label: '×' }));
    out.push(n(o + 2.5, 4, 0, 0, 0.45, { rightHand: 'T', technique: 'slap' }));
    out.push(n(o + 3, 4, 3, 2, 0.8, { rightHand: 'T', technique: 'slap', label: 'G' }));

    // Bar 2: 3弦Aサムピング＋4弦へ戻るキメ
    out.push(n(o + 4, 3, 0, 0, 0.7, { rightHand: 'T', technique: 'slap', label: 'SLAP A' }));
    out.push(n(o + 5, 3, 0, 0, 0.7, { rightHand: 'T', technique: 'slap' }));
    out.push(n(o + 6, 3, 3, 2, 0.45, { rightHand: 'T', technique: 'slap', label: 'C' }));
    out.push(n(o + 6.5, 3, 5, 4, 0.45, { rightHand: 'T', technique: 'slap', label: 'D' }));
    out.push(n(o + 7, 4, 0, 0, 0.85, { rightHand: 'T', technique: 'slap', label: 'E' }));
  }
  return out;
}

function buildWorld5SlapPopOctave(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // 王道スラップ＆プル（親指で低音サム → 人差し指で1オクターブ上をバチンとプル！）
  const chords: { lowStr: BassStringNumber; lowFret: number; highStr: BassStringNumber; highFret: number; label: string }[] = [
    { lowStr: 4, lowFret: 0, highStr: 2, highFret: 2, label: 'E Slap/Pop' },
    { lowStr: 4, lowFret: 3, highStr: 2, highFret: 5, label: 'G Slap/Pop' },
    { lowStr: 4, lowFret: 5, highStr: 2, highFret: 7, label: 'A Slap/Pop' },
    { lowStr: 3, lowFret: 5, highStr: 1, highFret: 7, label: 'D Slap/Pop' },
  ];

  chords.forEach((c, barIdx) => {
    const b = barIdx * 4;
    const lowFinger: FingerNumber = c.lowFret === 0 ? 0 : 1;
    const highFinger: FingerNumber = c.lowFret === 0 ? 1 : 4;
    out.push(n(b + 0, c.lowStr, c.lowFret, lowFinger, 0.42, { rightHand: 'T', technique: 'slap', label: c.label }));
    out.push(n(b + 0.5, c.highStr, c.highFret, highFinger, 0.42, { rightHand: 'P', technique: 'pop', label: 'POP' }));
    out.push(n(b + 1, c.lowStr, c.lowFret, 1, 0.35, { rightHand: 'T', technique: 'ghost' }));
    out.push(n(b + 1.5, c.lowStr, c.lowFret, lowFinger, 0.42, { rightHand: 'T', technique: 'slap' }));
    out.push(n(b + 2, c.highStr, c.highFret, highFinger, 0.42, { rightHand: 'P', technique: 'pop', label: 'POP' }));
    out.push(n(b + 2.5, c.lowStr, c.lowFret, lowFinger, 0.42, { rightHand: 'T', technique: 'slap' }));
    out.push(n(b + 3, c.lowStr, c.lowFret, lowFinger, 0.42, { rightHand: 'T', technique: 'slap' }));
    out.push(n(b + 3.5, c.highStr, c.highFret, highFinger, 0.42, { rightHand: 'P', technique: 'pop', label: 'POP!' }));
  });

  return out;
}

function buildWorld5PentatonicSolo(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // Eマイナー・ペンタトニック習得 → ミニ・ベースソロ（6小節 = 24拍）
  // Bar 1: Eマイナーペンタトニック上昇（E-G-A-B-D-E-G-A）
  out.push(n(0, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'E Penta' }));
  out.push(n(0.5, 4, 3, 2, 0.45, { rightHand: 'M', label: 'G' }));
  out.push(n(1, 3, 0, 0, 0.45, { rightHand: 'I', label: 'A' }));
  out.push(n(1.5, 3, 2, 1, 0.45, { technique: 'hammer', label: 'B' }));
  out.push(n(2, 2, 0, 0, 0.45, { rightHand: 'M', label: 'D' }));
  out.push(n(2.5, 2, 2, 1, 0.45, { technique: 'hammer', label: 'E' }));
  out.push(n(3, 1, 0, 0, 0.45, { rightHand: 'I', label: 'G' }));
  out.push(n(3.5, 1, 2, 1, 0.45, { rightHand: 'M', label: 'A' }));

  // Bar 2: ハイポジションへ駆け上がる！
  out.push(n(4, 1, 4, 3, 0.45, { technique: 'slide', slideFromFret: 2, label: '2→4' }));
  out.push(n(4.5, 1, 7, 1, 0.45, { rightHand: 'I', label: 'D' }));
  out.push(n(5, 1, 9, 3, 0.9, { technique: 'hammer', label: 'E (高音!)' }));
  out.push(n(6, 1, 7, 1, 0.45, { technique: 'pull', label: 'P' }));
  out.push(n(6.5, 2, 9, 3, 0.45, { rightHand: 'M' }));
  out.push(n(7, 2, 7, 1, 0.85, { rightHand: 'I' }));

  // Bar 3: ★ミニソロ前半（歌うベースメロディ！）
  out.push(n(8, 1, 9, 3, 0.85, { rightHand: 'I', technique: 'accent', label: 'SOLO!' }));
  out.push(n(9, 1, 7, 1, 0.45, { rightHand: 'M' }));
  out.push(n(9.5, 1, 9, 3, 0.45, { technique: 'hammer', label: 'H' }));
  out.push(n(10, 1, 12, 4, 0.9, { technique: 'slide', slideFromFret: 9, label: '9→12!' }));
  out.push(n(11, 1, 9, 1, 0.45, { rightHand: 'I' }));
  out.push(n(11.5, 1, 7, 1, 0.45, { technique: 'slide', slideFromFret: 9 }));

  // Bar 4: ★ミニソロ中盤（2弦・1弦のコール＆レスポンス）
  out.push(n(12, 2, 9, 3, 0.45, { rightHand: 'M', technique: 'accent' }));
  out.push(n(12.5, 2, 7, 1, 0.45, { technique: 'pull', label: 'P' }));
  out.push(n(13, 2, 5, 1, 0.85, { technique: 'slide', slideFromFret: 7, label: '7→5' }));
  out.push(n(14, 2, 7, 3, 0.45, { rightHand: 'I' }));
  out.push(n(14.5, 1, 7, 3, 0.45, { rightHand: 'M' }));
  out.push(n(15, 1, 9, 4, 0.9, { technique: 'slide', slideFromFret: 7, label: '7→9' }));

  // Bar 5: ★クライマックス下降ラン
  out.push(n(16, 1, 12, 4, 0.45, { rightHand: 'I', technique: 'accent', label: 'CLIMAX' }));
  out.push(n(16.5, 1, 9, 1, 0.45, { technique: 'pull', label: 'P' }));
  out.push(n(17, 1, 7, 1, 0.45, { rightHand: 'M' }));
  out.push(n(17.5, 2, 9, 3, 0.45, { rightHand: 'I' }));
  out.push(n(18, 2, 7, 1, 0.45, { technique: 'pull', label: 'P' }));
  out.push(n(18.5, 3, 7, 3, 0.45, { rightHand: 'M' }));
  out.push(n(19, 3, 5, 1, 0.45, { technique: 'pull', label: 'P' }));
  out.push(n(19.5, 4, 7, 3, 0.45, { rightHand: 'I' }));

  // Bar 6: 着地キメ！
  out.push(n(20, 4, 5, 1, 0.45, { rightHand: 'M' }));
  out.push(n(20.5, 4, 3, 1, 0.45, { technique: 'slide', slideFromFret: 5 }));
  out.push(n(21, 4, 0, 0, 0.45, { rightHand: 'I', technique: 'accent', label: 'E!' }));
  out.push(n(22, 2, 2, 1, 1.8, { rightHand: 'M', technique: 'accent', label: 'BRAVO!' }));

  return out;
}

function buildWorld5GrandBoss(): NoteEvent[] {
  const out: NoteEvent[] = [];
  // 【GRAND BOSS】スラップ＆ソロ・グランドフィナーレ（8小節 = 32拍）
  // Bar 1: ド派手なスラップ開幕！
  out.push(n(0, 4, 0, 0, 0.42, { rightHand: 'T', technique: 'slap', label: 'SLAP!' }));
  out.push(n(0.5, 2, 2, 1, 0.42, { rightHand: 'P', technique: 'pop', label: 'POP' }));
  out.push(n(1, 4, 0, 1, 0.35, { rightHand: 'T', technique: 'ghost' }));
  out.push(n(1.5, 4, 0, 0, 0.42, { rightHand: 'T', technique: 'slap' }));
  out.push(n(2, 2, 2, 1, 0.42, { rightHand: 'P', technique: 'pop' }));
  out.push(n(2.5, 4, 3, 1, 0.42, { rightHand: 'T', technique: 'slap', label: 'G' }));
  out.push(n(3, 4, 5, 3, 0.42, { technique: 'hammer', label: 'H' }));
  out.push(n(3.5, 2, 7, 4, 0.42, { rightHand: 'P', technique: 'pop', label: 'POP!' }));

  // Bar 2: A → G スラップ＆プル
  out.push(n(4, 3, 0, 0, 0.42, { rightHand: 'T', technique: 'slap', label: 'A' }));
  out.push(n(4.5, 1, 2, 1, 0.42, { rightHand: 'P', technique: 'pop' }));
  out.push(n(5, 3, 0, 1, 0.35, { rightHand: 'T', technique: 'ghost' }));
  out.push(n(5.5, 3, 3, 1, 0.42, { rightHand: 'T', technique: 'slap', label: 'C' }));
  out.push(n(6, 1, 5, 4, 0.42, { rightHand: 'P', technique: 'pop' }));
  out.push(n(6.5, 3, 5, 1, 0.42, { rightHand: 'T', technique: 'slap', label: 'D' }));
  out.push(n(7, 1, 7, 4, 0.8, { rightHand: 'P', technique: 'pop', label: 'POP!' }));

  // Bar 3: スラップ・ドライブ後半
  out.push(n(8, 4, 0, 0, 0.42, { rightHand: 'T', technique: 'slap', label: 'Em' }));
  out.push(n(8.5, 4, 0, 0, 0.42, { rightHand: 'T', technique: 'slap' }));
  out.push(n(9, 2, 2, 1, 0.42, { rightHand: 'P', technique: 'pop' }));
  out.push(n(9.5, 4, 0, 1, 0.35, { rightHand: 'T', technique: 'ghost' }));
  out.push(n(10, 4, 3, 1, 0.42, { rightHand: 'T', technique: 'slap' }));
  out.push(n(10.5, 2, 5, 4, 0.42, { rightHand: 'P', technique: 'pop' }));
  out.push(n(11, 4, 5, 1, 0.42, { rightHand: 'T', technique: 'slap' }));
  out.push(n(11.5, 2, 7, 4, 0.42, { rightHand: 'P', technique: 'pop' }));

  // Bar 4: ソロ突入スライドフィル！
  out.push(n(12, 3, 5, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'TO SOLO!' }));
  out.push(n(12.5, 3, 7, 3, 0.45, { technique: 'hammer', label: 'H' }));
  out.push(n(13, 2, 5, 1, 0.45, { rightHand: 'M' }));
  out.push(n(13.5, 2, 7, 3, 0.45, { technique: 'hammer', label: 'H' }));
  out.push(n(14, 1, 7, 1, 0.45, { rightHand: 'I' }));
  out.push(n(14.5, 1, 9, 3, 0.9, { technique: 'slide', slideFromFret: 7, label: '7→9' }));
  out.push(n(15.5, 1, 7, 1, 0.45, { rightHand: 'M' }));

  // Bar 5: ★ベースソロ・クライマックス前半
  out.push(n(16, 1, 9, 1, 0.45, { rightHand: 'I', technique: 'accent', label: 'SOLO!' }));
  out.push(n(16.5, 1, 12, 4, 0.85, { technique: 'hammer', label: 'H 12F' }));
  out.push(n(17.5, 1, 9, 1, 0.45, { technique: 'pull', label: 'P' }));
  out.push(n(18, 1, 7, 1, 0.45, { rightHand: 'M' }));
  out.push(n(18.5, 1, 9, 3, 0.45, { technique: 'hammer', label: 'H' }));
  out.push(n(19, 2, 9, 3, 0.85, { rightHand: 'I' }));

  // Bar 6: ★ベースソロ・クライマックス後半
  out.push(n(20, 2, 7, 1, 0.45, { rightHand: 'M', technique: 'accent' }));
  out.push(n(20.5, 2, 9, 3, 0.45, { technique: 'hammer', label: 'H' }));
  out.push(n(21, 1, 7, 1, 0.45, { rightHand: 'I' }));
  out.push(n(21.5, 1, 9, 3, 0.45, { rightHand: 'M' }));
  out.push(n(22, 1, 12, 4, 0.85, { technique: 'slide', slideFromFret: 9, label: '9→12!' }));
  out.push(n(23, 1, 9, 1, 0.45, { technique: 'pull', label: 'P' }));
  out.push(n(23.5, 1, 7, 1, 0.45, { rightHand: 'I' }));

  // Bar 7: 怒涛のスラップ再突入！
  out.push(n(24, 4, 0, 0, 0.42, { rightHand: 'T', technique: 'slap', label: 'FINALE!' }));
  out.push(n(24.5, 2, 2, 1, 0.42, { rightHand: 'P', technique: 'pop' }));
  out.push(n(25, 4, 3, 1, 0.42, { rightHand: 'T', technique: 'slap' }));
  out.push(n(25.5, 2, 5, 4, 0.42, { rightHand: 'P', technique: 'pop' }));
  out.push(n(26, 4, 5, 1, 0.42, { rightHand: 'T', technique: 'slap' }));
  out.push(n(26.5, 2, 7, 4, 0.42, { rightHand: 'P', technique: 'pop' }));
  out.push(n(27, 4, 7, 1, 0.42, { rightHand: 'T', technique: 'slap' }));
  out.push(n(27.5, 2, 9, 4, 0.42, { rightHand: 'P', technique: 'pop' }));

  // Bar 8: 伝説のフィニッシュ！
  out.push(n(28, 4, 0, 0, 0.45, { rightHand: 'T', technique: 'slap', label: 'E!' }));
  out.push(n(28.5, 4, 0, 1, 0.35, { rightHand: 'T', technique: 'ghost' }));
  out.push(n(29, 2, 2, 1, 0.45, { rightHand: 'P', technique: 'pop', label: 'POP!' }));
  out.push(n(30, 4, 0, 0, 1.8, { rightHand: 'T', technique: 'slap', label: 'LEGEND!' }));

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
      '1本指ドラッグで回転、2本指ドラッグでカメラ移動・ピンチで拡大縮小できます（PCは右ドラッグで移動・ホイールで拡大縮小）',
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
      'シールド（ケーブル）を挿す・抜くときは、必ず右端のPOWERをOFF＆VOLUMEを0にしてから！（ボツッという衝撃音を防げます）',
      'ベース練習では ODボタンはOFF（浮いた状態）、小さい DELAY LEVEL ツマミは0（左いっぱい）にしておくのがポイント',
      'GAINは控えめ（2〜4）、EQ(ISF)は真ん中（5前後）、VOLUMEは無理のない大きさ（3〜6）にすると小型スピーカーでも綺麗に鳴ります',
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
      '練習前の大事な儀式が「チューニング（音合わせ）」。マイクをONにして、4弦(E)・3弦(A)・2弦(D)・1弦(G)を1本ずつピッタリ合わせましょう！（お手本音は耳での確認に使えます）',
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
      'まずは「お手本」でリズムを確認してから、「マイク判定」モードで弾いてクリアを目指そう！',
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

  // ================= WORLD 4 =================
  {
    id: 'w4-1',
    worldId: 4,
    order: 1,
    title: 'ハンマリング＆プリング（レガート）',
    subtitle: '右手で弾かず左手で叩く・引っ掛ける滑らか奏法！',
    kind: 'rhythm-play',
    xpReward: 180,
    bpm: 82,
    totalBeats: 16,
    groove: 'rock8',
    coachIntro:
      'プロっぽい滑らかなフレーズの秘密「ハンマリング(H)」と「プリング(P)」に挑戦！右手で弾いた直後に、左手の指でフレットを力強く叩いて音を出したり、指を引っ掛けて音を繋ぎます。',
    tips: [
      '「H（ハンマリング）」は、左手の指先をハンマーのように素早くフレットに叩きつけるのがコツ！',
      '「P（プリング）」は、ただ指を離すのではなく、少し下方向に弦を引っ掛けるように離すとクッキリ鳴ります',
    ],
    focusFrets: [0, 5],
    defaultCamera: 'neck',
    notes: buildWorld4HammerPull(),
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
    coachIntro:
      '音と音を滑らかに繋ぐ「スライド(↗/↘)」をマスターしましょう！フレットを押さえた力を抜かずにスッと移動することで、ベースならではの歌うようなウネリが出ます。',
    tips: [
      'スライド中は親指に力を入れすぎず、手首ごと横にスッと滑らせるのがポイント',
      '到着先のフレット（例: 3→5なら5フレット）を目で先に見ながら動かすとピッタリ止まれます！',
    ],
    focusFrets: [0, 9],
    defaultCamera: 'neck',
    notes: buildWorld4Slide(),
  },
  {
    id: 'w4-3',
    worldId: 4,
    order: 3,
    title: 'ゴーストノート＆ファンク・グルーヴ',
    subtitle: '音程のない打音「×」が極上の跳ね感を生む！',
    kind: 'rhythm-play',
    xpReward: 200,
    bpm: 90,
    totalBeats: 16,
    groove: 'funk',
    coachIntro:
      '上級者のベースが「なぜか踊れる！」と感じる最大の理由は「ゴーストノート（×）」！左手で弦に軽く触れて音程を消したまま右手で弾くことで、パーカッションのような疾走感が生まれます。',
    tips: [
      '左手をフレットに押し込まず、弦の上にそっと乗せた状態で弾くと「ツッ」「ドゥッ」とカッコいい打音が出ます',
      '実音とゴーストノートの音量差（メリハリ）をつけると一気にファンクのグルーヴに！',
    ],
    focusFrets: [0, 7],
    defaultCamera: 'player',
    notes: buildWorld4GhostFunk(),
  },
  {
    id: 'w4-4',
    worldId: 4,
    order: 4,
    title: '【WORLD 4 ボス】プロ仕様フィルイン',
    subtitle: 'H・P・スライド・ゴースト全部乗せの華麗なオカズ！',
    kind: 'rhythm-play',
    isBoss: true,
    xpReward: 300,
    bpm: 92,
    totalBeats: 32,
    groove: 'funk',
    coachIntro:
      'WORLD 4 のボス曲！4小節目と7小節目に、曲の展開を一気に盛り上げる本格的な「ベース・フィルイン（オカズ）」が待ち受けています。表現テクニックを総動員して弾き切ろう！',
    tips: [
      '4小節目の駆け上がりフィル（5→7H→5→7H→7→9スライド）が決まると鳥肌モノです！',
      '最初はテンポ75%＋ループONで指の動きを馴染ませてから本番に挑戦するのがおすすめ',
    ],
    focusFrets: [0, 10],
    defaultCamera: 'player',
    notes: buildWorld4BossFillIn(),
  },

  // ================= WORLD 5 =================
  {
    id: 'w5-1',
    worldId: 5,
    order: 1,
    title: 'スラップ入門①：親指サムピング',
    subtitle: '親指で弦をバチンと叩く！憧れのスラップ第一歩',
    kind: 'rhythm-play',
    xpReward: 210,
    bpm: 86,
    totalBeats: 16,
    groove: 'slap',
    coachIntro:
      'ついに憧れの「スラップ奏法」解禁！まずは親指の側面（第一関節あたり）で4弦や3弦をネックの端めがけて叩く「サムピング（S）」を体感しましょう！',
    tips: [
      '腕全体で叩くのではなく、ドアノブを回すように「手首の回転」で親指を振り抜くのがプロのコツ！',
      '叩いた瞬間にすぐ親指を跳ね返らせる（バウンスさせる）と、金属的で気持ちいいスラップ音が鳴ります',
    ],
    focusFrets: [0, 7],
    defaultCamera: 'player',
    notes: buildWorld5SlapThumb(),
  },
  {
    id: 'w5-2',
    worldId: 5,
    order: 2,
    title: 'スラップ入門②：プル＆オクターブ',
    subtitle: '親指で叩いて人差し指で引っ張る！王道ファンク・スラップ',
    kind: 'rhythm-play',
    xpReward: 230,
    bpm: 90,
    totalBeats: 16,
    groove: 'slap',
    coachIntro:
      '親指のサムピング（S）に、人差し指で細い弦を引っ張って離す「プル（POP）」を組み合わせます！オクターブの形で「ドン・パチン！」と鳴らせば、もう気分はファンクスター！',
    tips: [
      'プルは弦の下に人差し指を少し潜り込ませ、軽く手首を返して「パチン！」とフレットに当てて鳴らします',
      '引っ張りすぎなくてOK！軽い力でも十分すぎるほど派手なアタック音が出ます',
    ],
    focusFrets: [0, 9],
    defaultCamera: 'player',
    notes: buildWorld5SlapPopOctave(),
  },
  {
    id: 'w5-3',
    worldId: 5,
    order: 3,
    title: 'ペンタトニック＆ミニ・ベースソロ',
    subtitle: 'ベースが主役になる！12フレットまで駆け上がるソロ体験',
    kind: 'rhythm-play',
    xpReward: 250,
    bpm: 92,
    totalBeats: 24,
    groove: 'shuffle',
    coachIntro:
      'ロックやファンクの即興ソロで一番使える魔法の5音階「Eマイナー・ペンタトニック」を覚え、そのまま12フレットまで駆け上がるオリジナル・ミニベースソロを弾き切りましょう！',
    tips: [
      '1小節目の上昇パターンがそのまま「どこを弾いてもカッコよくなる音の地図（スケール）」です',
      'ハイポジション（7F〜12F）はフレット幅が狭くなるので、指をコンパクトに構えると弾きやすい！',
    ],
    focusFrets: [0, 12],
    defaultCamera: 'neck',
    notes: buildWorld5PentatonicSolo(),
  },
  {
    id: 'w5-4',
    worldId: 5,
    order: 4,
    title: '【GRAND BOSS】スラップ＆ソロ・フィナーレ',
    subtitle: '全ワールド集大成！スラップからハイフレットソロへ！',
    kind: 'rhythm-play',
    isBoss: true,
    xpReward: 400,
    bpm: 96,
    totalBeats: 32,
    groove: 'slap',
    coachIntro:
      '全カリキュラムの頂点に君臨するグランドボス！前半のド派手なスラップ＆プルから、中盤の12フレット・ペンタトニックソロへ突入し、最後は伝説のフィニッシュへ！最高のステージを楽しもう！',
    tips: [
      '4小節目の終わりでスラップの手から指弾き（ソロ）へサッと切り替えるのが最大のカッコいいポイント！',
      'ここまで来たあなたなら必ず弾き切れます。テンポ80%から少しずつ仕上げて★3を勝ち取ろう！',
    ],
    focusFrets: [0, 12],
    defaultCamera: 'player',
    notes: buildWorld5GrandBoss(),
  },
  {
    id: 'w5-5',
    worldId: 5,
    order: 5,
    title: 'フリージャム・スタジオ（自由演奏）',
    subtitle: 'ドラム＆スケールガイドに合わせて自由にベースを弾き倒そう！',
    kind: 'free-jam',
    xpReward: 200,
    bpm: 96,
    totalBeats: 0,
    groove: 'funk',
    coachIntro:
      'ここはルールなしの自由なジャムスタジオ！好きなドラムビート・テンポ・スケールを選んで、3Dベース上に光るスケール音を見ながら自由にアドリブやリフ作りを楽しみましょう！',
    tips: [
      '金色の「R（ルート音）」から始めて、水色のスケール音を自由に行き来するだけでプロっぽいソロになります！',
      '実機のベース＋BlackstarアンプでマイクONにすれば、今弾いた音がスケール内かどうかリアルタイムで判定してくれます',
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
