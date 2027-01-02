import type { GeneratedSession, NoteEvent } from '../types/bass';
import { midiToBassPosition } from '../utils/music';

export interface ParsedMidiTrackSummary {
  index: number;
  name: string;
  program: number;
  noteCount: number;
  avgMidi: number;
  isBassLike: boolean;
}

interface RawMidiNote {
  tickStart: number;
  tickEnd: number;
  midi: number;
  velocity: number;
}

interface ParsedTrack {
  index: number;
  name: string;
  program: number;
  channel: number;
  notes: RawMidiNote[];
}

export interface ParsedMidiFile {
  fileName: string;
  ticksPerBeat: number;
  bpm: number;
  tracks: ParsedTrack[];
  summaries: ParsedMidiTrackSummary[];
  recommendedTrackIndex: number;
}

class ByteReader {
  private view: DataView;
  public pos = 0;

  constructor(buffer: ArrayBuffer) {
    this.view = new DataView(buffer);
  }

  public eof(): boolean {
    return this.pos >= this.view.byteLength;
  }

  public readU8(): number {
    return this.view.getUint8(this.pos++);
  }

  public readU16(): number {
    const v = this.view.getUint16(this.pos, false);
    this.pos += 2;
    return v;
  }

  public readU32(): number {
    const v = this.view.getUint32(this.pos, false);
    this.pos += 4;
    return v;
  }

  public readStr(len: number): string {
    let out = '';
    for (let i = 0; i < len && !this.eof(); i++) {
      out += String.fromCharCode(this.readU8());
    }
    return out;
  }

  public readVarLen(): number {
    let value = 0;
    for (let i = 0; i < 4 && !this.eof(); i++) {
      const b = this.readU8();
      value = (value << 7) | (b & 0x7f);
      if ((b & 0x80) === 0) break;
    }
    return value;
  }

  public skip(len: number): void {
    this.pos = Math.min(this.view.byteLength, this.pos + len);
  }
}

/**
 * 外部ライブラリ不要の標準MIDIファイル (SMF Format 0 / 1) パーサー
 * 本物の楽曲MIDIからベースパートを抽出し、そのままインタラクティブ譜面＋マイク判定練習へ変換する
 */
export function parseMidiArrayBuffer(buffer: ArrayBuffer, fileName: string): ParsedMidiFile {
  const reader = new ByteReader(buffer);
  const headerId = reader.readStr(4);
  if (headerId !== 'MThd') {
    throw new Error('有効なMIDIファイル（MThdヘッダ）ではありません。');
  }

  const headerLen = reader.readU32();
  const format = reader.readU16();
  const numTracks = reader.readU16();
  const division = reader.readU16();
  if (headerLen > 6) {
    reader.skip(headerLen - 6);
  }

  if (format > 2) {
    throw new Error(`未対応のMIDIフォーマットです (format=${format})`);
  }

  const ticksPerBeat = division & 0x8000 ? 480 : Math.max(1, division);
  let bpm = 110;
  const tracks: ParsedTrack[] = [];

  for (let t = 0; t < numTracks && !reader.eof(); t++) {
    const chunkId = reader.readStr(4);
    const chunkLen = reader.readU32();
    const chunkEnd = reader.pos + chunkLen;

    if (chunkId !== 'MTrk') {
      reader.pos = chunkEnd;
      continue;
    }

    let tick = 0;
    let runningStatus = 0;
    let trackName = `Track ${t + 1}`;
    let program = -1;
    let mainChannel = 0;

    const activeNotes = new Map<string, { tickStart: number; velocity: number }>();
    const rawNotes: RawMidiNote[] = [];

    while (reader.pos < chunkEnd && !reader.eof()) {
      const delta = reader.readVarLen();
      tick += delta;
      if (reader.pos >= chunkEnd) break;

      let status = reader.readU8();
      if (status < 0x80) {
        // ランニングステータス
        reader.pos--;
        status = runningStatus;
      } else if (status < 0xf0) {
        runningStatus = status;
      }

      if (status === 0xff) {
        // メタイベント
        const metaType = reader.readU8();
        const metaLen = reader.readVarLen();
        if (metaType === 0x03) {
          const name = reader.readStr(metaLen).trim();
          if (name) trackName = name;
        } else if (metaType === 0x51 && metaLen === 3) {
          const b0 = reader.readU8();
          const b1 = reader.readU8();
          const b2 = reader.readU8();
          const microsPerBeat = (b0 << 16) | (b1 << 8) | b2;
          if (microsPerBeat > 0) {
            bpm = Math.round(Math.max(45, Math.min(220, 60000000 / microsPerBeat)));
          }
        } else {
          reader.skip(metaLen);
        }
        continue;
      }

      if (status === 0xf0 || status === 0xf7) {
        const sysexLen = reader.readVarLen();
        reader.skip(sysexLen);
        continue;
      }

      const eventType = status & 0xf0;
      const channel = status & 0x0f;

      if (eventType === 0xc0) {
        const prog = reader.readU8();
        if (channel !== 9) {
          program = prog;
          mainChannel = channel;
        }
      } else if (eventType === 0xd0) {
        reader.readU8();
      } else if (eventType === 0x90) {
        const note = reader.readU8();
        const vel = reader.readU8();
        if (channel === 9) continue; // ドラムチャンネルは除外
        mainChannel = channel;
        const key = `${channel}-${note}`;
        if (vel > 0) {
          activeNotes.set(key, { tickStart: tick, velocity: vel });
        } else {
          const started = activeNotes.get(key);
          if (started) {
            rawNotes.push({
              tickStart: started.tickStart,
              tickEnd: Math.max(started.tickStart + 1, tick),
              midi: note,
              velocity: started.velocity,
            });
            activeNotes.delete(key);
          }
        }
      } else if (eventType === 0x80) {
        const note = reader.readU8();
        reader.readU8();
        const key = `${channel}-${note}`;
        const started = activeNotes.get(key);
        if (started) {
          rawNotes.push({
            tickStart: started.tickStart,
            tickEnd: Math.max(started.tickStart + 1, tick),
            midi: note,
            velocity: started.velocity,
          });
          activeNotes.delete(key);
        }
      } else {
        // 0xA0, 0xB0, 0xE0 は2データバイト
        reader.skip(2);
      }
    }

    reader.pos = chunkEnd;
    if (rawNotes.length > 0) {
      rawNotes.sort((a, b) => a.tickStart - b.tickStart);
      tracks.push({
        index: tracks.length,
        name: trackName,
        program,
        channel: mainChannel,
        notes: rawNotes,
      });
    }
  }

  if (tracks.length === 0) {
    throw new Error('音符データを含むトラックが見つかりませんでした。');
  }

  const summaries: ParsedMidiTrackSummary[] = tracks.map((tr) => {
    const avgMidi =
      tr.notes.reduce((acc, n) => acc + n.midi, 0) / Math.max(1, tr.notes.length);
    const nameMatch = /bass|ベース/i.test(tr.name);
    const gmBassProgram = tr.program >= 32 && tr.program <= 39;
    const isBassLike = nameMatch || gmBassProgram || (avgMidi >= 26 && avgMidi <= 52);
    return {
      index: tr.index,
      name: tr.name,
      program: tr.program,
      noteCount: tr.notes.length,
      avgMidi: Math.round(avgMidi),
      isBassLike,
    };
  });

  // 最もベースらしいトラックを自動選択
  let recommendedTrackIndex = 0;
  let bestScore = -Infinity;
  for (const s of summaries) {
    let score = 0;
    if (/bass|ベース/i.test(s.name)) score += 100;
    if (s.program >= 32 && s.program <= 39) score += 80;
    if (s.avgMidi >= 28 && s.avgMidi <= 50) score += 50 - Math.abs(s.avgMidi - 38);
    score += Math.min(20, s.noteCount / 10);
    if (score > bestScore) {
      bestScore = score;
      recommendedTrackIndex = s.index;
    }
  }

  return {
    fileName,
    ticksPerBeat,
    bpm,
    tracks,
    summaries,
    recommendedTrackIndex,
  };
}

/**
 * 選択したMIDIトラックを4弦ベースの練習セッション（TAB・指番号付き）に変換する
 */
export function midiTrackToSession(
  parsed: ParsedMidiFile,
  trackIndex: number,
  maxBars = 32
): GeneratedSession {
  const track = parsed.tracks[trackIndex] ?? parsed.tracks[0];
  const maxBeats = maxBars * 4;

  // 先頭の無音小節をトリムしてすぐ弾き始められるようにする
  const firstTick = track.notes[0]?.tickStart ?? 0;
  const firstBarTick = Math.floor(firstTick / (parsed.ticksPerBeat * 4)) * parsed.ticksPerBeat * 4;

  // 同時発音（和音）がある場合は最低音（ベースライン）を優先抽出
  const monoNotes: RawMidiNote[] = [];
  for (const n of track.notes) {
    const startBeat = (n.tickStart - firstBarTick) / parsed.ticksPerBeat;
    if (startBeat < 0 || startBeat >= maxBeats) continue;
    const prev = monoNotes[monoNotes.length - 1];
    if (prev && Math.abs(prev.tickStart - n.tickStart) < parsed.ticksPerBeat * 0.08) {
      if (n.midi < prev.midi) {
        monoNotes[monoNotes.length - 1] = n;
      }
      continue;
    }
    monoNotes.push(n);
  }

  // ベース音域（E1=28 〜 G3=55）に自然に収まるオクターブ調整
  const notes: NoteEvent[] = monoNotes.map((n, idx) => {
    let midi = n.midi;
    while (midi < 28) midi += 12;
    while (midi > 55) midi -= 12;

    const beat = Math.round(((n.tickStart - firstBarTick) / parsed.ticksPerBeat) * 16) / 16;
    const rawDur = (n.tickEnd - n.tickStart) / parsed.ticksPerBeat;
    const duration = Math.max(0.2, Math.min(4, Math.round(rawDur * 16) / 16));
    const pos = midiToBassPosition(midi, 0, true);

    return {
      id: `midi-${idx}`,
      beat,
      duration,
      string: pos.string,
      fret: pos.fret,
      finger: pos.finger,
      rightHand: idx % 2 === 0 ? 'I' : 'M',
      technique: 'normal',
    };
  });

  const lastBeat = notes.reduce((m, n) => Math.max(m, n.beat + n.duration), 16);
  const totalBeats = Math.max(16, Math.ceil(lastBeat / 4) * 4);

  return {
    id: `midi-import-${parsed.fileName}`,
    title: parsed.fileName.replace(/\.mid(i)?$/i, ''),
    subtitle: `MIDIトラック: ${track.name} (${notes.length}音)`,
    keyLabel: 'MIDI Import',
    preferFlats: false,
    bpm: parsed.bpm,
    totalBeats,
    groove: 'rock8',
    backingStyle: 'rhodes',
    quickHint: '読み込んだMIDIのベースラインを、BPM調整・ウェイトモード・マイク判定で練習できます。',
    defaultCamera: 'neck',
    xpReward: 90,
    notes,
    chords: [],
    isMidiImport: true,
  };
}
