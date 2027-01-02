import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Gauge, Mic, MicOff, Pause, Play, Sparkles } from 'lucide-react';
import type {
  BassFinish,
  BassStringNumber,
  ChordBackingStyle,
  ChordQuality,
  DrumGroove,
  FretMarker,
  PickguardStyle,
  PitchReading,
  ScaleType,
} from '../types/bass';
import {
  buildChordVoicing,
  formatChordSymbol,
  getScalePitchClasses,
  KEY_OPTIONS,
  LOW_TO_HIGH_STRINGS,
  pitchClassToName,
  SCALE_LABELS,
  stringFretToMidi,
} from '../utils/music';
import { ensureAudioReady, getAudioContext } from '../audio/AudioManager';
import { playBassNote } from '../audio/BassSynth';
import { playChordBacking } from '../audio/ChordBackingSynth';
import { scheduleDrumSixteenthStep } from '../audio/DrumSynth';
import { sharedPitchDetector } from '../audio/PitchDetector';
import { Bass3D, type ActiveFretHighlight } from './Bass3D';
import { Fretboard } from './Fretboard';

interface JamPreset {
  id: string;
  name: string;
  description: string;
  defaultKeyPc: number;
  scaleType: ScaleType;
  groove: DrumGroove;
  backingStyle: ChordBackingStyle;
  defaultBpm: number;
  progression: { semitoneOffset: number; quality: ChordQuality; beats: number }[];
}

/**
 * すべてCスケールにしない！多様なキーとグルーヴの定番バッキング・プリセット
 */
const JAM_PRESETS: JamPreset[] = [
  {
    id: 'minor-rock',
    name: 'マイナーロック 4コード',
    description: 'i – bVI – bIII – bVII（ロック＆アニソンの鉄板）',
    defaultKeyPc: 4, // E minor
    scaleType: 'minor-pentatonic',
    groove: 'rock8',
    backingStyle: 'clean-chord',
    defaultBpm: 100,
    progression: [
      { semitoneOffset: 0, quality: 'min', beats: 4 },
      { semitoneOffset: 8, quality: 'maj', beats: 4 },
      { semitoneOffset: 3, quality: 'maj', beats: 4 },
      { semitoneOffset: 10, quality: 'maj', beats: 4 },
    ],
  },
  {
    id: 'funk-dorian',
    name: 'ドリアン・ファンク 2コード',
    description: 'im7 – IV7（光るフレットを適当に刻むだけでファンク！）',
    defaultKeyPc: 2, // D dorian
    scaleType: 'dorian',
    groove: 'funk',
    backingStyle: 'funk-stab',
    defaultBpm: 96,
    progression: [
      { semitoneOffset: 0, quality: 'min7', beats: 4 },
      { semitoneOffset: 5, quality: 'dom7', beats: 4 },
      { semitoneOffset: 0, quality: 'min7', beats: 4 },
      { semitoneOffset: 5, quality: 'dom7', beats: 4 },
    ],
  },
  {
    id: 'blues-12bar',
    name: '王道ブルース進行',
    description: 'I7 – IV7 – I7 – V7 – IV7 – I7',
    defaultKeyPc: 9, // A7 Blues
    scaleType: 'blues',
    groove: 'shuffle',
    backingStyle: 'organ-pad',
    defaultBpm: 92,
    progression: [
      { semitoneOffset: 0, quality: 'dom7', beats: 4 },
      { semitoneOffset: 5, quality: 'dom7', beats: 4 },
      { semitoneOffset: 0, quality: 'dom7', beats: 4 },
      { semitoneOffset: 0, quality: 'dom7', beats: 4 },
      { semitoneOffset: 5, quality: 'dom7', beats: 4 },
      { semitoneOffset: 5, quality: 'dom7', beats: 4 },
      { semitoneOffset: 7, quality: 'dom7', beats: 4 },
      { semitoneOffset: 5, quality: 'dom7', beats: 4 },
    ],
  },
  {
    id: 'city-ii-v-i',
    name: '都会的 ii–V–I–vi 循環',
    description: 'iim7 – V7 – Imaj7 – vim7（メロウ＆シティポップ定番）',
    defaultKeyPc: 10, // Bb major
    scaleType: 'major',
    groove: 'citypop',
    backingStyle: 'rhodes',
    defaultBpm: 102,
    progression: [
      { semitoneOffset: 2, quality: 'min7', beats: 4 },
      { semitoneOffset: 7, quality: 'dom7', beats: 4 },
      { semitoneOffset: 0, quality: 'maj7', beats: 4 },
      { semitoneOffset: 9, quality: 'min7', beats: 4 },
    ],
  },
  {
    id: 'disco-octave',
    name: 'ディスコ 4つ打ちグルーヴ',
    description: 'im7 – bVImaj7 – bVII – im7',
    defaultKeyPc: 6, // F# minor
    scaleType: 'minor-pentatonic',
    groove: 'disco',
    backingStyle: 'funk-stab',
    defaultBpm: 112,
    progression: [
      { semitoneOffset: 0, quality: 'min7', beats: 4 },
      { semitoneOffset: 8, quality: 'maj7', beats: 4 },
      { semitoneOffset: 10, quality: 'maj', beats: 4 },
      { semitoneOffset: 0, quality: 'min7', beats: 4 },
    ],
  },
  {
    id: 'pop-royal',
    name: '王道ポップス 4コード',
    description: 'I – V – vi – IV（明るい王道バンド進行）',
    defaultKeyPc: 7, // G major
    scaleType: 'major-pentatonic',
    groove: 'rock8',
    backingStyle: 'rhodes',
    defaultBpm: 104,
    progression: [
      { semitoneOffset: 0, quality: 'maj', beats: 4 },
      { semitoneOffset: 7, quality: 'maj', beats: 4 },
      { semitoneOffset: 9, quality: 'min', beats: 4 },
      { semitoneOffset: 5, quality: 'maj', beats: 4 },
    ],
  },
];

interface JamStudioProps {
  finish: BassFinish;
  pickguard: PickguardStyle;
  micSensitivity: number;
}

const EMPTY_READING: PitchReading = {
  frequency: null,
  midi: null,
  noteName: null,
  cents: 0,
  rms: 0,
  clarity: 0,
  attack: 0,
  matchedString: null,
};

export const JamStudio: React.FC<JamStudioProps> = ({ finish, pickguard, micSensitivity }) => {
  const [presetId, setPresetId] = useState<string>(JAM_PRESETS[0].id);
  const preset = useMemo(
    () => JAM_PRESETS.find((p) => p.id === presetId) ?? JAM_PRESETS[0],
    [presetId]
  );

  const [keyPc, setKeyPc] = useState<number>(preset.defaultKeyPc);
  const [bpm, setBpm] = useState<number>(preset.defaultBpm);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBarIdx, setActiveBarIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('2d');
  const [micOn, setMicOn] = useState(false);
  const [reading, setReading] = useState<PitchReading>(EMPTY_READING);
  const [vibratingStrings, setVibratingStrings] = useState<Partial<Record<BassStringNumber, number>>>(
    {}
  );

  const rafRef = useRef<number | null>(null);
  const isPlayingRef = useRef(false);
  const bpmRef = useRef(bpm);
  bpmRef.current = bpm;
  const startTimeRef = useRef(0);
  const lastStepRef = useRef(-1);
  const lastChordBarRef = useRef(-1);

  const keyOpt = KEY_OPTIONS.find((k) => k.pc === keyPc);
  const preferFlats = keyOpt?.preferFlats ?? false;

  const chords = useMemo(() => {
    let beat = 0;
    return preset.progression.map((step) => {
      const rootPc = (keyPc + step.semitoneOffset + 120) % 12;
      const item = {
        beat,
        duration: step.beats,
        rootPc,
        quality: step.quality,
        symbol: formatChordSymbol(rootPc, step.quality, preferFlats),
        notes: buildChordVoicing(rootPc, step.quality),
      };
      beat += step.beats;
      return item;
    });
  }, [preset, keyPc, preferFlats]);

  const totalBeats = useMemo(
    () => chords.reduce((acc, c) => acc + c.duration, 0),
    [chords]
  );

  const currentChord = chords[activeBarIdx % chords.length] ?? chords[0];
  const scalePcs = useMemo(
    () => new Set(getScalePitchClasses(keyPc, preset.scaleType)),
    [keyPc, preset.scaleType]
  );

  // プリセット変更時はそのプリセットのおすすめキー・BPMへ切り替え
  const selectPreset = (id: string) => {
    stopJam();
    const next = JAM_PRESETS.find((p) => p.id === id) ?? JAM_PRESETS[0];
    setPresetId(next.id);
    setKeyPc(next.defaultKeyPc);
    setBpm(next.defaultBpm);
    setActiveBarIdx(0);
  };

  const stopJam = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      sharedPitchDetector.stop();
    };
  }, []);

  // マイク監視（再生中でも停止中でも動作）
  useEffect(() => {
    if (!micOn) {
      setReading(EMPTY_READING);
      return;
    }
    let id = 0;
    const poll = () => {
      setReading(sharedPitchDetector.read(micSensitivity));
      id = requestAnimationFrame(poll);
    };
    id = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(id);
  }, [micOn, micSensitivity]);

  const toggleMic = async () => {
    if (micOn) {
      sharedPitchDetector.stop();
      setMicOn(false);
    } else {
      try {
        await sharedPitchDetector.start();
        setMicOn(true);
      } catch {
        setMicOn(false);
      }
    }
  };

  const startJam = useCallback(async () => {
    const ctx = await ensureAudioReady();
    isPlayingRef.current = true;
    setIsPlaying(true);
    startTimeRef.current = ctx.currentTime + 0.05;
    lastStepRef.current = -1;
    lastChordBarRef.current = -1;

    const loop = () => {
      if (!isPlayingRef.current) return;
      const now = getAudioContext().currentTime;
      const spb = 60 / bpmRef.current;
      const elapsedBeats = Math.max(0, (now - startTimeRef.current) / spb);
      const loopBeat = elapsedBeats % totalBeats;

      // 現在のコードインデックス
      let barIdx = 0;
      for (let i = 0; i < chords.length; i++) {
        if (loopBeat >= chords[i].beat && loopBeat < chords[i].beat + chords[i].duration) {
          barIdx = i;
          break;
        }
      }
      setActiveBarIdx(barIdx);

      // 16分ステップ先読み
      const lookahead = elapsedBeats + 0.14 / spb;
      const maxStep = Math.floor(lookahead * 4);
      for (let step = lastStepRef.current + 1; step <= maxStep; step++) {
        const when = startTimeRef.current + (step / 4) * spb;
        if (when >= now - 0.05) {
          scheduleDrumSixteenthStep(preset.groove, step, when, 0.78);
        }

        // 4拍(=16ステップ)ごとにコードを鳴らす
        const totalBarsElapsed = Math.floor(step / 16);
        if (step % 16 === 0 && totalBarsElapsed > lastChordBarRef.current) {
          lastChordBarRef.current = totalBarsElapsed;
          const chord = chords[totalBarsElapsed % chords.length];
          if (chord && when >= now - 0.05) {
            playChordBacking(chord.notes, {
              when,
              durationSec: chord.duration * spb * 0.92,
              volume: 0.24,
              style: preset.backingStyle,
            });
          }
        }
      }
      if (maxStep > lastStepRef.current) lastStepRef.current = maxStep;

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
  }, [chords, preset.backingStyle, preset.groove, totalBeats]);

  // 今のコードに対して押さえてOKなフレットを算出（0〜12F）
  const { markers2D, highlights3D } = useMemo(() => {
    const m2d: FretMarker[] = [];
    const h3d: ActiveFretHighlight[] = [];
    const rootPc = currentChord.rootPc;
    const fifthPc = (rootPc + 7) % 12;

    for (const s of LOW_TO_HIGH_STRINGS) {
      for (let f = 0; f <= 12; f++) {
        const pc = stringFretToMidi(s, f) % 12;
        if (pc === rootPc) {
          m2d.push({ string: s, fret: f, label: 'R', role: 'root' });
          if (f <= 9) {
            h3d.push({ string: s, fret: f, finger: 0, isCurrent: true, label: 'R', color: '#F43F5E' });
          }
        } else if (pc === fifthPc) {
          m2d.push({ string: s, fret: f, label: '5', role: 'tone' });
          if (f <= 9) {
            h3d.push({ string: s, fret: f, finger: 0, isCurrent: false, label: '5', color: '#38BDF8' });
          }
        } else if (scalePcs.has(pc)) {
          m2d.push({
            string: s,
            fret: f,
            label: pitchClassToName(pc, preferFlats),
            role: 'scale',
          });
        }
      }
    }
    return { markers2D: m2d, highlights3D: h3d };
  }, [currentChord.rootPc, preferFlats, scalePcs]);

  // マイクで弾いた音が今のコードにどれだけ合っているかリアルタイム評価
  const liveFeedback = useMemo(() => {
    if (!micOn || reading.midi === null || reading.clarity < 0.6) return null;
    const playedPc = ((reading.midi % 12) + 12) % 12;
    const rootPc = currentChord.rootPc;
    const interval = (playedPc - rootPc + 12) % 12;

    if (interval === 0) {
      return {
        badge: 'ROOT! 完璧な土台',
        color: 'text-rose-300 bg-rose-500/20 border-rose-400/50',
        note: reading.noteName,
      };
    }
    if (interval === 7) {
      return {
        badge: '5th! バンドが締まる音',
        color: 'text-cyan-300 bg-cyan-500/20 border-cyan-400/50',
        note: reading.noteName,
      };
    }
    if (interval === 3 || interval === 4 || interval === 10 || interval === 11) {
      return {
        badge: 'CHORD TONE! おしゃれな響き',
        color: 'text-amber-300 bg-amber-500/20 border-amber-400/50',
        note: reading.noteName,
      };
    }
    if (scalePcs.has(playedPc)) {
      return {
        badge: 'SCALE OK!',
        color: 'text-emerald-300 bg-emerald-500/20 border-emerald-400/50',
        note: reading.noteName,
      };
    }
    return {
      badge: 'アプローチ音（次は光るフレットへ）',
      color: 'text-slate-300 bg-slate-800 border-white/15',
      note: reading.noteName,
    };
  }, [micOn, reading.clarity, reading.midi, reading.noteName, currentChord.rootPc, scalePcs]);

  const handleFretTap = (s: BassStringNumber, f: number) => {
    void ensureAudioReady().then(() => {
      playBassNote(s, f, { durationSec: 0.6 });
      setVibratingStrings((prev) => ({ ...prev, [s]: 0.9 }));
      window.setTimeout(() => setVibratingStrings((prev) => ({ ...prev, [s]: 0 })), 250);
    });
  };

  return (
    <div className="space-y-4">
      {/* ヘッダー＆プリセット選択 */}
      <div className="rounded-2xl bg-[#111623] border border-white/10 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg sm:text-xl font-black text-white">
                光る指板ジャム・スタジオ
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              光るフレット（赤＝ルート / 青＝5度 / 緑＝スケール）を自由に鳴らすだけで即興セッションが成立します！
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void toggleMic()}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                micOn
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-slate-900 border-white/10 text-slate-300 hover:border-white/25'
              }`}
            >
              {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              {micOn ? 'マイク評価 ON' : 'マイクで即興評価'}
            </button>

            <button
              type="button"
              onClick={() => (isPlaying ? stopJam() : void startJam())}
              className={`flex items-center gap-2 px-5 py-2 rounded-xl font-black text-sm cursor-pointer shadow-lg ${
                isPlaying
                  ? 'bg-rose-500 hover:bg-rose-400 text-white'
                  : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950'
              }`}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? 'ストップ' : 'ジャム開始'}
            </button>
          </div>
        </div>

        {/* プリセットカード */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {JAM_PRESETS.map((p) => {
            const active = p.id === presetId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPreset(p.id)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-cyan-400/15 border-cyan-400 text-white'
                    : 'bg-slate-950/60 border-white/10 text-slate-300 hover:border-white/25'
                }`}
              >
                <div className="font-bold text-xs sm:text-sm">{p.name}</div>
                <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{p.description}</div>
              </button>
            );
          })}
        </div>

        {/* キー12種・BPM・2D/3D切替 */}
        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-white/10 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-bold text-slate-400 mr-1">KEY:</span>
            {KEY_OPTIONS.map((k) => (
              <button
                key={k.pc}
                type="button"
                onClick={() => setKeyPc(k.pc)}
                className={`px-2 py-1 rounded-lg font-mono font-bold cursor-pointer ${
                  keyPc === k.pc
                    ? 'bg-cyan-400 text-slate-950'
                    : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 min-w-[180px] ml-auto">
            <Gauge className="w-4 h-4 text-cyan-400" />
            <span className="font-mono font-bold text-white w-16">BPM {bpm}</span>
            <input
              type="range"
              min={60}
              max={150}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-28 accent-cyan-400 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 現在のコード進行ストリップ ＆ リアルタイムマイク評価 */}
      <div className="rounded-2xl bg-[#0D121E] border border-white/10 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono font-bold text-cyan-300">
              {pitchClassToName(keyPc, preferFlats)} {SCALE_LABELS[preset.scaleType]}
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-rose-300 font-bold">● R = ルート音</span>
            <span className="text-sky-300 font-bold">● 5 = 5度</span>
            <span className="text-emerald-300 font-bold">● スケール音</span>
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-slate-950 p-1 border border-white/10 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                viewMode === '2d' ? 'bg-cyan-400 text-slate-950' : 'text-slate-400'
              }`}
            >
              2D指板 (全体)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                viewMode === '3d' ? 'bg-cyan-400 text-slate-950' : 'text-slate-400'
              }`}
            >
              3Dベース
            </button>
          </div>
        </div>

        {/* コード進行カード群 */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {chords.map((c, idx) => {
            const active = idx === activeBarIdx % chords.length;
            return (
              <div
                key={`${c.beat}-${idx}`}
                className={`rounded-xl py-2.5 px-2 text-center font-mono font-black border transition-all ${
                  active
                    ? 'bg-cyan-400/20 border-cyan-400 text-white scale-105 shadow-lg shadow-cyan-400/20'
                    : 'bg-slate-950/70 border-white/10 text-slate-400'
                }`}
              >
                <div className="text-sm sm:text-base">{c.symbol}</div>
                <div className="text-[10px] font-normal text-slate-400 mt-0.5">
                  {idx + 1}小節
                </div>
              </div>
            );
          })}
        </div>

        {/* マイクリアルタイム評価バッジ */}
        {micOn && (
          <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-950/80 border border-white/10 px-4 py-2.5">
            <div className="text-xs text-slate-400">
              マイク検出音:{' '}
              <span className="font-mono font-bold text-white">
                {reading.noteName
                  ? `${reading.noteName} (${Math.round(reading.frequency ?? 0)}Hz)`
                  : '弾いてみてください...'}
              </span>
            </div>
            {liveFeedback && (
              <span
                className={`px-3 py-1 rounded-full text-xs font-black border ${liveFeedback.color}`}
              >
                {liveFeedback.badge}
              </span>
            )}
          </div>
        )}

        {/* 光る指板（2D or 3D） */}
        {viewMode === '2d' ? (
          <div className="rounded-xl bg-[#090D16] border border-white/10 p-2 sm:p-3">
            <Fretboard
              maxFret={12}
              markers={markers2D}
              onSelectFret={(s, f) => handleFretTap(s, f)}
              playOnClick={false}
            />
          </div>
        ) : (
          <div className="h-64 sm:h-80 rounded-xl overflow-hidden border border-white/10 bg-[#090C14]">
            <Bass3D
              finish={finish}
              pickguard={pickguard}
              cameraPreset="neck"
              highlights={highlights3D}
              vibratingStrings={vibratingStrings}
              onFretClick={handleFretTap}
            />
          </div>
        )}
      </div>
    </div>
  );
};
