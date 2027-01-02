import type {
  BassStringNumber,
  ChordEvent,
  FingerNumber,
  GeneratedSession,
  MissionDef,
  NoteEvent,
  RightHandFinger,
} from '../types/bass';
import {
  buildChordVoicing,
  formatChordSymbol,
  KEY_OPTIONS,
  midiToBassPosition,
  pitchClassToBassRootMidi,
  pitchClassToName,
  SCALE_LABELS,
} from '../utils/music';

/**
 * ルール駆動の譜面＆伴奏生成エンジン（AIによる作曲・リードメロディ生成を一切行わない）
 * 指定されたミッション定義とキー（任意に移調可能）から、
 * 音楽理論的に100%整合するコード進行＋定番ベースパターンを生成する。
 */
export function generateMissionSession(
  mission: MissionDef,
  overrideKeyPc?: number
): GeneratedSession {
  const keyPc = ((overrideKeyPc ?? mission.keyPc) % 12 + 12) % 12;
  const keyOption = KEY_OPTIONS.find((k) => k.pc === keyPc);
  const preferFlats =
    overrideKeyPc !== undefined
      ? (keyOption?.preferFlats ?? false)
      : (mission.preferFlats ?? keyOption?.preferFlats ?? false);

  const keyName = pitchClassToName(keyPc, preferFlats);
  const keyLabel = `${keyName} ${SCALE_LABELS[mission.scaleType]}`;

  // 1. コードイベント配列を構築
  const chords: ChordEvent[] = [];
  let cursorBeat = 0;

  for (const step of mission.progression) {
    const chordRootPc = (keyPc + step.semitoneOffset + 120) % 12;
    const symbol = formatChordSymbol(chordRootPc, step.quality, preferFlats);
    chords.push({
      beat: cursorBeat,
      duration: step.beats,
      symbol,
      rootPc: chordRootPc,
      quality: step.quality,
      notes: buildChordVoicing(chordRootPc, step.quality),
      style: mission.backingStyle,
    });
    cursorBeat += step.beats;
  }

  const totalBeats = cursorBeat;
  const notes: NoteEvent[] = [];
  let noteCounter = 0;
  let rhIndex = 0;

  const nextRightHand = (): RightHandFinger => {
    const rh: RightHandFinger = rhIndex % 2 === 0 ? 'I' : 'M';
    rhIndex++;
    return rh;
  };

  const anchor = mission.anchorFret ?? 0;

  const pushMidiNote = (
    beat: number,
    duration: number,
    midi: number,
    opts?: {
      anchorFret?: number;
      allowOpen?: boolean;
      technique?: NoteEvent['technique'];
      label?: string;
      forceString?: BassStringNumber;
      forceFret?: number;
      forceFinger?: FingerNumber;
    }
  ) => {
    const pos =
      opts?.forceString !== undefined && opts?.forceFret !== undefined
        ? {
            string: opts.forceString,
            fret: opts.forceFret,
            finger: (opts.forceFinger ?? (opts.forceFret === 0 ? 0 : 1)) as FingerNumber,
          }
        : midiToBassPosition(midi, opts?.anchorFret ?? anchor, opts?.allowOpen ?? anchor <= 2);

    notes.push({
      id: `n-${noteCounter++}`,
      beat: Math.round(beat * 1000) / 1000,
      duration: Math.round(duration * 1000) / 1000,
      string: pos.string,
      fret: pos.fret,
      finger: pos.finger,
      rightHand: nextRightHand(),
      technique: opts?.technique ?? 'normal',
      label: opts?.label,
    });
  };

  // クロマチック・スパイダー（コード進行ではなく指定キーのポジション基準で4弦〜1弦を運指）
  if (mission.patternId === 'chromatic-spider') {
    const rootMidi = pitchClassToBassRootMidi(keyPc, 29); // F1(1F)以上になるよう調整
    const rootPos = midiToBassPosition(rootMidi, Math.max(1, anchor), false);
    const startFret = Math.max(1, Math.min(8, rootPos.fret));
    const stringsUp: BassStringNumber[] = [4, 3, 2, 1];
    const stringsDown: BassStringNumber[] = [1, 2, 3, 4];
    const seq: { s: BassStringNumber; f: number; finger: FingerNumber; label?: string }[] = [];

    for (const s of stringsUp) {
      for (let i = 0; i < 4; i++) {
        seq.push({
          s,
          f: startFret + i,
          finger: (i + 1) as FingerNumber,
          label: i === 0 ? `${s}弦 ${startFret}F〜` : undefined,
        });
      }
    }
    for (const s of stringsDown) {
      for (let i = 3; i >= 0; i--) {
        seq.push({
          s,
          f: startFret + i,
          finger: (i + 1) as FingerNumber,
          label: i === 3 ? `${s}弦 下降` : undefined,
        });
      }
    }

    let b = 0;
    for (let i = 0; i < seq.length && b < totalBeats; i++) {
      const item = seq[i];
      pushMidiNote(b, 0.9, 28, {
        forceString: item.s,
        forceFret: item.f,
        forceFinger: item.finger,
        label: item.label,
      });
      b += 1;
    }

    return {
      id: mission.id,
      title: mission.title,
      subtitle: mission.subtitle,
      keyLabel,
      preferFlats,
      bpm: mission.defaultBpm,
      totalBeats: Math.max(totalBeats, b),
      groove: mission.groove,
      backingStyle: mission.backingStyle,
      quickHint: mission.quickHint,
      defaultCamera: mission.defaultCamera ?? 'neck',
      xpReward: mission.xpReward,
      notes,
      chords,
    };
  }

  // 2. 各コード小節ごとに普遍的ベースパターンを生成
  chords.forEach((chord, chordIdx) => {
    const nextChord = chords[(chordIdx + 1) % chords.length];
    const rootMidi = pitchClassToBassRootMidi(chord.rootPc, 28);
    const nextRootMidi = pitchClassToBassRootMidi(nextChord.rootPc, 28);
    const fifthMidi = rootMidi + 7 <= 48 ? rootMidi + 7 : rootMidi - 5;
    const octaveMidi = rootMidi + 12 <= 55 ? rootMidi + 12 : rootMidi;
    const isMinor = chord.quality === 'min' || chord.quality === 'min7';
    const thirdMidi = rootMidi + (isMinor ? 3 : 4);
    const sixthMidi = rootMidi + 9;
    const flatSevenMidi = rootMidi + 10;
    const fourthMidi = rootMidi + 5;

    const barBeats = chord.duration;
    const barStart = chord.beat;

    switch (mission.patternId) {
      case 'open-rock-8th': {
        // 開放弦を活かした安定8ビート刻み（4拍目は少し抜いて呼吸を作る）
        const steps = Math.floor(barBeats * 2);
        for (let i = 0; i < steps; i++) {
          pushMidiNote(barStart + i * 0.5, 0.45, rootMidi, {
            allowOpen: true,
            anchorFret: 0,
            label: i === 0 ? chord.symbol : undefined,
          });
        }
        break;
      }

      case 'root-quarter': {
        const steps = Math.floor(barBeats);
        for (let i = 0; i < steps; i++) {
          pushMidiNote(barStart + i, 0.88, rootMidi, {
            label: i === 0 ? chord.symbol : undefined,
          });
        }
        break;
      }

      case 'root-8th': {
        const steps = Math.floor(barBeats * 2);
        for (let i = 0; i < steps; i++) {
          pushMidiNote(barStart + i * 0.5, 0.44, rootMidi, {
            label: i === 0 ? chord.symbol : undefined,
          });
        }
        break;
      }

      case 'root-fifth': {
        // 王道ルート＆5度：1拍目(R) - 2拍目(R) - 3拍目(5) - 4拍目(R)（4拍以上の時は繰り返し）
        for (let beatOffset = 0; beatOffset < barBeats; beatOffset += 4) {
          const base = barStart + beatOffset;
          const rem = barBeats - beatOffset;
          if (rem >= 1) pushMidiNote(base + 0, 0.9, rootMidi, { label: beatOffset === 0 ? chord.symbol : undefined });
          if (rem >= 2) pushMidiNote(base + 1, 0.44, rootMidi);
          if (rem >= 2) pushMidiNote(base + 1.5, 0.44, fifthMidi, { label: '5th' });
          if (rem >= 3) pushMidiNote(base + 2, 0.9, fifthMidi);
          if (rem >= 4) pushMidiNote(base + 3, 0.44, rootMidi);
          if (rem >= 4) pushMidiNote(base + 3.5, 0.44, fifthMidi);
        }
        break;
      }

      case 'octave-disco': {
        // ディスコ／ロック定番オクターブ：表拍=Root, 裏拍=Octave
        const steps = Math.floor(barBeats * 2);
        for (let i = 0; i < steps; i++) {
          const isOct = i % 2 === 1;
          pushMidiNote(barStart + i * 0.5, 0.42, isOct ? octaveMidi : rootMidi, {
            label: i === 0 ? chord.symbol : i === 1 ? 'Oct' : undefined,
            technique: isOct ? 'accent' : 'normal',
          });
        }
        break;
      }

      case 'staccato-funk': {
        // 休符とスタッカートが活きるファンク型（1拍目短く→2拍目裏→3拍目裏5th→4拍目Oct）
        for (let beatOffset = 0; beatOffset < barBeats; beatOffset += 4) {
          const base = barStart + beatOffset;
          pushMidiNote(base + 0, 0.35, rootMidi, {
            label: beatOffset === 0 ? chord.symbol : undefined,
            technique: 'accent',
          });
          pushMidiNote(base + 0.75, 0.25, rootMidi);
          // 2拍目は休符で音を止める（グルーヴ！）
          pushMidiNote(base + 1.5, 0.32, rootMidi);
          pushMidiNote(base + 2.0, 0.35, fifthMidi, { label: '5th' });
          pushMidiNote(base + 2.75, 0.25, flatSevenMidi);
          pushMidiNote(base + 3.5, 0.38, octaveMidi, { label: 'Oct' });
        }
        break;
      }

      case 'blues-shuffle': {
        // 12小節ブルース定番シャッフル型（1 - 3 - 5 - 6 - ♭7 - 6 - 5 - 3 の前半4拍版）
        const pattern = [rootMidi, thirdMidi, fifthMidi, sixthMidi];
        const steps = Math.min(4, Math.floor(barBeats));
        for (let i = 0; i < steps; i++) {
          const pitch = pattern[i % pattern.length];
          pushMidiNote(barStart + i, 0.58, pitch, {
            label: i === 0 ? chord.symbol : undefined,
          });
          pushMidiNote(barStart + i + 0.66, 0.3, pitch);
        }
        break;
      }

      case 'blues-walk': {
        // 王道4分ウォーキングブルース（1 - 3 - 5 - 次ルートへの半音アプローチ）
        const approachMidi =
          nextRootMidi > rootMidi ? nextRootMidi - 1 : nextRootMidi + 1;
        const clampedApproach = Math.max(28, approachMidi);
        const walkNotes = [rootMidi, thirdMidi, fifthMidi, clampedApproach];
        const steps = Math.floor(barBeats);
        for (let i = 0; i < steps; i++) {
          pushMidiNote(barStart + i, 0.88, walkNotes[i % 4], {
            label: i === 0 ? chord.symbol : i === 3 ? '→次' : undefined,
          });
        }
        break;
      }

      case 'mellow-2feel': {
        // 都会的コード循環（ii-V-I-vi）のメロウ2フィール＋シンコペーション
        const approach = nextRootMidi >= rootMidi ? nextRootMidi - 1 : nextRootMidi + 1;
        for (let beatOffset = 0; beatOffset < barBeats; beatOffset += 4) {
          const base = barStart + beatOffset;
          pushMidiNote(base + 0, 1.35, rootMidi, {
            label: beatOffset === 0 ? chord.symbol : undefined,
          });
          pushMidiNote(base + 1.5, 0.45, fifthMidi, { label: '5th' });
          pushMidiNote(base + 2.0, 0.9, octaveMidi);
          pushMidiNote(base + 3.0, 0.45, fifthMidi);
          pushMidiNote(base + 3.5, 0.45, Math.max(28, approach));
        }
        break;
      }

      case 'penta-groove': {
        // マイナーペンタトニック・ボックス型（Root - ♭3 - 4 - 5 - ♭7 - Root）
        const boxRoot = pitchClassToBassRootMidi(keyPc, 31); // 3F以上
        const boxPenta = [
          boxRoot,
          boxRoot + 3,
          boxRoot + 5,
          boxRoot + 7,
          boxRoot + 10,
          boxRoot + 12,
        ];
        const anchorBox = Math.max(3, midiToBassPosition(boxRoot, 3, false).fret);
        const isEvenBar = chordIdx % 2 === 0;
        const barPattern: [number, number, number][] = isEvenBar
          ? [
              [0, 0.45, boxPenta[0]],
              [0.5, 0.45, boxPenta[0]],
              [1.5, 0.45, boxPenta[1]],
              [2.0, 0.45, boxPenta[2]],
              [2.5, 0.45, boxPenta[3]],
              [3.5, 0.45, boxPenta[4]],
            ]
          : [
              [0, 0.45, boxPenta[5]],
              [0.5, 0.45, boxPenta[4]],
              [1.5, 0.45, boxPenta[3]],
              [2.0, 0.45, boxPenta[2]],
              [2.5, 0.45, boxPenta[1]],
              [3.0, 0.85, boxPenta[0]],
            ];

        for (let i = 0; i < barPattern.length; i++) {
          const [off, dur, midi] = barPattern[i];
          if (off >= barBeats) continue;
          pushMidiNote(barStart + off, dur, midi, {
            anchorFret: anchorBox,
            allowOpen: false,
            label: i === 0 ? chord.symbol : undefined,
          });
        }
        break;
      }
    }
  });

  return {
    id: mission.id,
    title: mission.title,
    subtitle: mission.subtitle,
    keyLabel,
    preferFlats,
    bpm: mission.defaultBpm,
    totalBeats,
    groove: mission.groove,
    backingStyle: mission.backingStyle,
    quickHint: mission.quickHint,
    defaultCamera: mission.defaultCamera ?? 'neck',
    xpReward: mission.xpReward,
    notes,
    chords,
  };
}
