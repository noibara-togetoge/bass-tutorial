import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Drum,
  Mic,
  MicOff,
  Music,
  Pause,
  Play,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type {
  BassStringNumber,
  DrumGroove,
  NoteTechnique,
  PitchReading,
} from '../types/bass';
import {
  BASS_STRINGS,
  LOW_TO_HIGH_STRINGS,
  TAB_STRING_ORDER,
  midiToNoteName,
  stringFretToMidi,
} from '../utils/music';
import { ensureAudioReady, getAudioContext } from '../audio/AudioManager';
import { playBassNote, playSuccessChime } from '../audio/BassSynth';
import { scheduleDrumEighthStep } from '../audio/DrumSynth';
import { sharedPitchDetector } from '../audio/PitchDetector';
import type { ActiveFretHighlight } from './Bass3D';

interface ScalePreset {
  id: string;
  name: string;
  subtitle: string;
  /** ルート音のピッチクラス (0=C, 2=D, 4=E, 7=G, 9=A) */
  rootPc: number;
  /** ルートからの半音インターバル配列 */
  intervals: number[];
  recommendedGroove: DrumGroove;
  recommendedBpm: number;
}

const SCALE_PRESETS: ScalePreset[] = [
  {
    id: 'e-minor-penta',
    name: 'E マイナー・ペンタトニック',
    subtitle: 'ロック・ファンク・スラップ最強の5音階（開放弦もフル活用！）',
    rootPc: 4,
    intervals: [0, 3, 5, 7, 10],
    recommendedGroove: 'funk',
    recommendedBpm: 96,
  },
  {
    id: 'e-blues',
    name: 'E ブルース・スケール',
    subtitle: 'ペンタに「ブルーノート(B♭)」を足した渋いグルーヴ',
    rootPc: 4,
    intervals: [0, 3, 5, 6, 7, 10],
    recommendedGroove: 'shuffle',
    recommendedBpm: 92,
  },
  {
    id: 'a-minor-penta',
    name: 'A マイナー・ペンタトニック',
    subtitle: 'J-POPやロックのソロ・リフで超定番',
    rootPc: 9,
    intervals: [0, 3, 5, 7, 10],
    recommendedGroove: 'rock8',
    recommendedBpm: 100,
  },
  {
    id: 'c-major',
    name: 'C メジャー・スケール',
    subtitle: '明るく爽やかなポップス＆歌モノ進行にぴったり',
    rootPc: 0,
    intervals: [0, 2, 4, 5, 7, 9, 11],
    recommendedGroove: 'disco',
    recommendedBpm: 108,
  },
  {
    id: 'g-major-penta',
    name: 'G メジャー・ペンタトニック',
    subtitle: 'カントリー・明るいロック・軽快な8ビートに',
    rootPc: 7,
    intervals: [0, 2, 4, 7, 9],
    recommendedGroove: 'rock8',
    recommendedBpm: 104,
  },
  {
    id: 'd-dorian',
    name: 'D ドリアン（シティポップ＆ファンク）',
    subtitle: 'おしゃれなスラップや大人っぽいセッションに最適',
    rootPc: 2,
    intervals: [0, 2, 3, 5, 7, 9, 10],
    recommendedGroove: 'slap',
    recommendedBpm: 98,
  },
];

const GROOVE_OPTIONS: { id: DrumGroove; label: string }[] = [
  { id: 'funk', label: 'ファンク' },
  { id: 'slap', label: 'スラップ' },
  { id: 'rock8', label: '8ビート' },
  { id: 'disco', label: '4つ打ち' },
  { id: 'shuffle', label: 'シャッフル' },
  { id: 'metronome', label: 'クリック' },
];

type JamToneStyle = 'finger' | 'slap' | 'pop' | 'pick';

const TONE_OPTIONS: { id: JamToneStyle; label: string; tech: NoteTechnique; brightness: number; drive: number }[] = [
  { id: 'finger', label: '指弾き', tech: 'normal', brightness: 0.55, drive: 0.15 },
  { id: 'slap', label: 'スラップ', tech: 'slap', brightness: 0.85, drive: 0.35 },
  { id: 'pop', label: 'プル', tech: 'pop', brightness: 0.95, drive: 0.32 },
  { id: 'pick', label: 'ブライト', tech: 'accent', brightness: 0.88, drive: 0.25 },
];

const NOTE_NAMES_SHORT = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

interface FreeJamStudioProps {
  micSensitivity: number;
  onMicSensitivityChange: (v: number) => void;
  onHighlightChange: (highlights: ActiveFretHighlight[]) => void;
  onStringVibrate: (stringNum: BassStringNumber, strength?: number) => void;
  onComplete?: () => void;
}

export const FreeJamStudio: React.FC<FreeJamStudioProps> = ({
  micSensitivity,
  onMicSensitivityChange,
  onHighlightChange,
  onStringVibrate,
  onComplete,
}) => {
  const [scaleId, setScaleId] = useState<string>('e-minor-penta');
  const [groove, setGroove] = useState<DrumGroove>('funk');
  const [bpm, setBpm] = useState<number>(96);
  const [toneStyle, setToneStyle] = useState<JamToneStyle>('finger');
  const [show3DScale, setShow3DScale] = useState<boolean>(true);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentBeatInBar, setCurrentBeatInBar] = useState<number>(0);
  const [jamBeatsCount, setJamBeatsCount] = useState<number>(0);
  const [notesPlayedCount, setNotesPlayedCount] = useState<number>(0);
  const [micNotesCount, setMicNotesCount] = useState<number>(0);
  const [lastPlayedNote, setLastPlayedNote] = useState<string | null>(null);

  // マイク判定
  const [micActive, setMicActive] = useState<boolean>(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [pitchReading, setPitchReading] = useState<PitchReading>({
    frequency: null,
    midi: null,
    noteName: null,
    cents: 0,
    rms: 0,
    clarity: 0,
    matchedString: null,
  });

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const lastScheduledEighthRef = useRef<number>(-1);
  const prevMicMidiRef = useRef<number | null>(null);
  const micWasSilentRef = useRef<boolean>(true);
  const lastMicCountMsRef = useRef<number>(0);

  const activeScale = useMemo(
    () => SCALE_PRESETS.find((s) => s.id === scaleId) ?? SCALE_PRESETS[0],
    [scaleId]
  );

  const activeTone = useMemo(
    () => TONE_OPTIONS.find((t) => t.id === toneStyle) ?? TONE_OPTIONS[0],
    [toneStyle]
  );

  const isInScale = useCallback(
    (midi: number): { inScale: boolean; isRoot: boolean } => {
      const pc = ((midi % 12) + 12) % 12;
      const diff = (pc - activeScale.rootPc + 12) % 12;
      return {
        inScale: activeScale.intervals.includes(diff),
        isRoot: diff === 0,
      };
    },
    [activeScale]
  );

  // 3D指板へスケールガイドを同期（見やすさ重視で0〜12フレット）
  useEffect(() => {
    if (!show3DScale) {
      onHighlightChange([]);
      return;
    }
    const list: ActiveFretHighlight[] = [];
    for (const s of LOW_TO_HIGH_STRINGS) {
      for (let f = 0; f <= 12; f++) {
        const midi = stringFretToMidi(s, f);
        const { inScale, isRoot } = isInScale(midi);
        if (inScale) {
          const noteLabel = NOTE_NAMES_SHORT[((midi % 12) + 12) % 12];
          list.push({
            string: s,
            fret: f,
            finger: 0,
            isCurrent: isRoot,
            label: isRoot ? `${noteLabel}★` : noteLabel,
            color: isRoot ? '#FBBF24' : '#38BDF8',
          });
        }
      }
    }
    onHighlightChange(list);
    return () => onHighlightChange([]);
  }, [show3DScale, isInScale, onHighlightChange]);

  // アンマウント時に停止
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      sharedPitchDetector.stop();
    };
  }, []);

  // ドラムバッキングループ
  useEffect(() => {
    if (!isPlaying) return;
    const ctx = getAudioContext();
    const secPerBeat = 60 / bpm;

    const tick = () => {
      const elapsed = ctx.currentTime - startTimeRef.current;
      const totalBeats = elapsed / secPerBeat;
      setCurrentBeatInBar(Math.floor(totalBeats) % 4);
      setJamBeatsCount(Math.floor(totalBeats));

      const lookaheadEighth = Math.floor((totalBeats + 0.25 / secPerBeat) * 2);
      for (let e = lastScheduledEighthRef.current + 1; e <= lookaheadEighth; e++) {
        if (e < 0) continue;
        const when = startTimeRef.current + (e / 2) * secPerBeat;
        if (when >= ctx.currentTime - 0.04) {
          scheduleDrumEighthStep(groove, e, when, 0.88);
        }
        lastScheduledEighthRef.current = e;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, bpm, groove]);

  // マイク監視ループ（実機演奏の検出音数をカウント）
  useEffect(() => {
    if (!micActive) return;
    let id: number;
    const poll = () => {
      const reading = sharedPitchDetector.read(micSensitivity);
      setPitchReading(reading);
      if (reading.midi === null) {
        micWasSilentRef.current = true;
      } else {
        const now = performance.now();
        const isNewOnset =
          micWasSilentRef.current || reading.midi !== prevMicMidiRef.current;
        if (isNewOnset && now - lastMicCountMsRef.current >= 220) {
          lastMicCountMsRef.current = now;
          prevMicMidiRef.current = reading.midi;
          micWasSilentRef.current = false;
          setMicNotesCount((c) => c + 1);
          if (reading.matchedString) {
            onStringVibrate(reading.matchedString, 0.85);
          }
        }
      }
      id = requestAnimationFrame(poll);
    };
    id = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(id);
  }, [micActive, micSensitivity, onStringVibrate]);

  const handleToggleDrums = async () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    const ctx = await ensureAudioReady();
    startTimeRef.current = ctx.currentTime + 0.05;
    lastScheduledEighthRef.current = -1;
    setIsPlaying(true);
  };

  const handleToggleMic = async () => {
    setMicError(null);
    if (micActive) {
      sharedPitchDetector.stop();
      setMicActive(false);
      return;
    }
    try {
      await sharedPitchDetector.start();
      setMicActive(true);
    } catch {
      setMicActive(false);
      setMicError(
        'マイク許可が得られませんでした。セッションのクリアには実機マイク判定が必要です（タッチ指板パッドでの試奏はそのまま楽しめます）。'
      );
    }
  };

  const handleSelectScale = (preset: ScalePreset) => {
    setScaleId(preset.id);
    setGroove(preset.recommendedGroove);
    setBpm(preset.recommendedBpm);
  };

  const handlePluckPad = useCallback(
    (s: BassStringNumber, fret: number) => {
      void ensureAudioReady();
      playBassNote(s, fret, {
        durationSec: toneStyle === 'slap' || toneStyle === 'pop' ? 0.55 : 0.78,
        volume: 0.72,
        technique: activeTone.tech,
        brightness: activeTone.brightness,
        drive: activeTone.drive,
      });
      onStringVibrate(s, toneStyle === 'slap' || toneStyle === 'pop' ? 1.0 : 0.85);
      const midi = stringFretToMidi(s, fret);
      setLastPlayedNote(`${s}弦 ${fret}F (${midiToNoteName(midi)})`);
      setNotesPlayedCount((c) => c + 1);
    },
    [toneStyle, activeTone, onStringVibrate]
  );

  // マイク検出音がスケール内か判定
  const micScaleBadge = useMemo(() => {
    if (!micActive || pitchReading.midi === null) return null;
    const { inScale, isRoot } = isInScale(pitchReading.midi);
    if (isRoot) return { text: 'ROOT ★ 完璧な着地！', cls: 'bg-amber-400 text-slate-950' };
    if (inScale) return { text: 'IN SCALE ◎ ナイス！', cls: 'bg-emerald-400 text-slate-950' };
    return { text: '経過音（次で解決！）', cls: 'bg-slate-700 text-slate-200' };
  }, [micActive, pitchReading.midi, isInScale]);

  const canCompleteSession = micNotesCount >= 4;

  return (
    <div className="space-y-4">
      {/* 1. バッキング＆スケール・コントロールパネル */}
      <div className="rounded-2xl bg-[#101521] border border-white/10 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* ドラム再生＆ビートLED */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleDrums}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-black text-sm shadow-lg shadow-rose-500/25 transition-all cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? 'ドラム停止' : 'ジャム開始！'}
            </button>

            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/80 border border-white/10">
              {[0, 1, 2, 3].map((b) => (
                <span
                  key={b}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    isPlaying && currentBeatInBar === b
                      ? b === 0
                        ? 'bg-amber-400 scale-125 shadow-[0_0_10px_#FBBF24]'
                        : 'bg-cyan-400 scale-110 shadow-[0_0_8px_#38BDF8]'
                      : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* グルーヴ選択 */}
          <div className="flex flex-wrap items-center gap-1 bg-[#080B12] p-1 rounded-xl border border-white/10">
            <Drum className="w-3.5 h-3.5 text-slate-400 mx-1.5" />
            {GROOVE_OPTIONS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGroove(g.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  groove === g.id
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          {/* BPM調整 */}
          <div className="flex items-center gap-2 bg-slate-900/70 px-3 py-1.5 rounded-xl border border-white/10">
            <span className="text-[11px] font-mono text-slate-400">BPM</span>
            <input
              type="range"
              min={60}
              max={140}
              step={2}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-24 accent-rose-400 cursor-pointer"
            />
            <span className="text-xs font-mono font-bold text-rose-300 w-8 text-right">
              {bpm}
            </span>
          </div>
        </div>

        {/* スケール選択＆サウンド切替 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-3 border-t border-white/10">
          <div className="lg:col-span-8 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-400 flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5 text-amber-400" />
                スケール・ガイド選択（3Dベースに連動！）
              </span>
              <button
                type="button"
                onClick={() => setShow3DScale((v) => !v)}
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border cursor-pointer ${
                  show3DScale
                    ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
                    : 'bg-slate-900 border-white/10 text-slate-500'
                }`}
              >
                3Dガイド: {show3DScale ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SCALE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectScale(preset)}
                  className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                    scaleId === preset.id
                      ? 'bg-amber-500/15 border-amber-400/60 text-white'
                      : 'bg-slate-900/60 border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <div className="text-xs font-bold truncate">{preset.name}</div>
                  <div className="text-[10px] text-slate-400 truncate mt-0.5">
                    {preset.subtitle}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 音色＆マイクモニター切替 */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-2.5 bg-slate-900/60 rounded-xl p-3 border border-white/10">
            <div>
              <div className="text-[11px] font-mono text-slate-400 mb-1.5 flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                タッチ指板サウンド
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {TONE_OPTIONS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setToneStyle(t.id)}
                    className={`py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      toneStyle === t.id
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                        : 'bg-slate-950/60 border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleMic}
              className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                micActive
                  ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                  : 'bg-white/5 hover:bg-white/10 border-white/15 text-slate-200'
              }`}
            >
              {micActive ? <Mic className="w-3.5 h-3.5 animate-pulse" /> : <MicOff className="w-3.5 h-3.5" />}
              {micActive ? '実機マイク判定 ON' : '実機マイクでセッションする'}
            </button>
          </div>
        </div>

        {/* マイクライブモニター */}
        {micActive && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-xs">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-slate-200">
                検出音:{' '}
                <strong className="text-white text-sm">
                  {pitchReading.noteName ?? '待機中...'}
                </strong>
              </span>
              {micScaleBadge && (
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${micScaleBadge.cls}`}>
                  {micScaleBadge.text}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">感度:</span>
              <input
                type="range"
                min={0.005}
                max={0.05}
                step={0.003}
                value={0.055 - micSensitivity}
                onChange={(e) => onMicSensitivityChange(0.055 - Number(e.target.value))}
                className="w-20 accent-emerald-400 cursor-pointer"
              />
            </div>
          </div>
        )}
        {micError && (
          <div className="px-3.5 py-2 rounded-xl bg-rose-500/10 border border-rose-400/30 text-xs text-rose-200">
            {micError}
          </div>
        )}
      </div>

      {/* 2. タッチ＆クリック演奏用インタラクティブ指板（0〜12フレット） */}
      <div className="rounded-2xl bg-[#0D111A] border border-white/10 p-3 sm:p-4 space-y-2.5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="font-bold text-white">タッチ指板パッド（0〜12F）</span>
            <span className="text-[11px] text-slate-400 hidden sm:inline">
              光っているフレットをタップして自由にフレーズを弾こう！
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="flex items-center gap-1 text-amber-300 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> ルート音(R)
            </span>
            <span className="flex items-center gap-1 text-cyan-300 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> スケール音
            </span>
            {lastPlayedNote && (
              <span className="font-mono px-2 py-0.5 rounded bg-white/10 text-white">
                ♪ {lastPlayedNote}
              </span>
            )}
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="min-w-[640px] space-y-1.5">
            {/* フレット番号ヘッダー */}
            <div
              className="grid gap-1 text-[10px] font-mono text-slate-500 text-center"
              style={{ gridTemplateColumns: '48px repeat(13, minmax(0, 1fr))' }}
            >
              <div className="text-left pl-1">弦</div>
              {Array.from({ length: 13 }, (_, f) => (
                <div
                  key={f}
                  className={
                    [3, 5, 7, 9, 12].includes(f) ? 'text-amber-400/90 font-bold' : ''
                  }
                >
                  {f === 0 ? 'OPEN' : `${f}F`}
                </div>
              ))}
            </div>

            {/* 4弦分のタッチボタン */}
            {TAB_STRING_ORDER.map((strNum) => {
              const meta = BASS_STRINGS[strNum];
              return (
                <div
                  key={strNum}
                  className="grid gap-1 items-center"
                  style={{ gridTemplateColumns: '48px repeat(13, minmax(0, 1fr))' }}
                >
                  <div className="flex items-center gap-1 pl-1">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: meta.color }}
                    />
                    <span className="font-mono font-bold text-xs text-white">
                      {strNum}
                      <span className="text-slate-400 text-[10px]">{meta.name}</span>
                    </span>
                  </div>
                  {Array.from({ length: 13 }, (_, fret) => {
                    const midi = stringFretToMidi(strNum, fret);
                    const { inScale, isRoot } = isInScale(midi);
                    const noteShort = NOTE_NAMES_SHORT[((midi % 12) + 12) % 12];
                    return (
                      <button
                        key={fret}
                        type="button"
                        onPointerDown={() => handlePluckPad(strNum, fret)}
                        className={`h-10 rounded-lg font-mono text-[11px] font-bold transition-all active:scale-90 cursor-pointer select-none touch-manipulation border ${
                          isRoot
                            ? 'bg-amber-400/25 border-amber-400 text-amber-200 hover:bg-amber-400 hover:text-slate-950 shadow-[0_0_10px_rgba(251,191,36,0.25)]'
                            : inScale
                              ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200 hover:bg-cyan-400 hover:text-slate-950'
                              : 'bg-slate-900/50 border-white/5 text-slate-600 hover:text-slate-300 hover:border-white/20'
                        }`}
                      >
                        {noteShort}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. セッション記録＆クエスト完了バー */}
      {onComplete && (
        <div className="rounded-2xl bg-gradient-to-r from-rose-500/15 via-[#101521] to-amber-500/15 border border-rose-400/30 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-300">
            <div className="font-bold text-white text-sm">フリージャム・セッション記録</div>
            <div className="text-slate-400 mt-0.5">
              マイク検出音数:{' '}
              <strong className="text-emerald-300 font-mono">{micNotesCount} / 4</strong>
              {' / '}試奏タップ: <strong className="text-cyan-300 font-mono">{notesPlayedCount}</strong>
              {' / '}ドラム拍数: <strong className="text-rose-300 font-mono">{jamBeatsCount}</strong>
              {!canCompleteSession &&
                '（クリアには「実機マイクでセッションする」をONにして4音以上演奏する必要があります）'}
            </div>
          </div>
          <button
            type="button"
            disabled={!canCompleteSession}
            onClick={() => {
              playSuccessChime(true);
              onComplete();
            }}
            className={`px-5 py-2.5 rounded-xl font-black text-sm flex items-center gap-2 transition-all ${
              canCompleteSession
                ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 shadow-lg shadow-emerald-400/25 cursor-pointer'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Award className="w-4 h-4" />
            セッション完了＆XP獲得！
          </button>
        </div>
      )}
    </div>
  );
};
