import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Drum,
  Guitar,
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
  ChordBackingStyle,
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
import { playBackingChord } from '../audio/BandSynth';
import { scheduleDrumSixteenthStep } from '../audio/DrumSynth';
import { sharedPitchDetector } from '../audio/PitchDetector';
import type { ActiveFretHighlight } from './Bass3D';

interface ScalePreset {
  id: string;
  name: string;
  subtitle: string;
  rootPc: number;
  intervals: number[];
  recommendedGroove: DrumGroove;
  recommendedBpm: number;
  recommendedJamId: string;
}

const SCALE_PRESETS: ScalePreset[] = [
  {
    id: 'd-harmonic-minor',
    name: 'D ハーモニック・マイナー（Yngwie風）',
    subtitle: 'C#の導音がドラマチック！ネオクラシカルメタル最強音階',
    rootPc: 2,
    intervals: [0, 2, 3, 5, 7, 8, 11],
    recommendedGroove: 'neoclassical',
    recommendedBpm: 112,
    recommendedJamId: 'neoclassical-dm',
  },
  {
    id: 'c-minor-citypop',
    name: 'C マイナー（丸サ進行シティポップ）',
    subtitle: 'A♭M7→G7#5→Cm9！都会的でメロウな極上セッション',
    rootPc: 0,
    intervals: [0, 2, 3, 5, 7, 8, 10],
    recommendedGroove: 'citypop',
    recommendedBpm: 96,
    recommendedJamId: 'citypop-marusa',
  },
  {
    id: 'fs-minor-jpop',
    name: 'F# マイナー（王道J-POP / アニソン）',
    subtitle: 'DM7→E6→C#m7→F#m7！現代J-ROCKで激熱セッション',
    rootPc: 6,
    intervals: [0, 2, 3, 5, 7, 8, 10],
    recommendedGroove: 'jpop',
    recommendedBpm: 102,
    recommendedJamId: 'jpop-royal-fsm',
  },
  {
    id: 'd-dorian',
    name: 'D ドリアン（都会派フュージョン）',
    subtitle: '6度のB音がオシャレ！カシオペア＆スラップに最適',
    rootPc: 2,
    intervals: [0, 2, 3, 5, 7, 9, 10],
    recommendedGroove: 'citypop',
    recommendedBpm: 98,
    recommendedJamId: 'dorian-dm9-g13',
  },
  {
    id: 'e-harmonic-minor',
    name: 'E ハーモニック・マイナー（バロック）',
    subtitle: '開放4弦Eをフル活用！D#が燃える様式美メタル',
    rootPc: 4,
    intervals: [0, 2, 3, 5, 7, 8, 11],
    recommendedGroove: 'neoclassical',
    recommendedBpm: 114,
    recommendedJamId: 'baroque-em',
  },
  {
    id: 'e-minor-penta',
    name: 'E マイナー・ペンタ（スラップ＆ファンク）',
    subtitle: '開放弦バチバチ！どんなロック／ファンクにも即対応',
    rootPc: 4,
    intervals: [0, 3, 5, 7, 10],
    recommendedGroove: 'slap',
    recommendedBpm: 98,
    recommendedJamId: 'funk-em-a7',
  },
];

interface JamBackingPreset {
  id: string;
  label: string;
  style: ChordBackingStyle;
  bars: { symbol: string; notes: number[] }[];
}

const JAM_BACKING_PRESETS: JamBackingPreset[] = [
  {
    id: 'off',
    label: '伴奏OFF',
    style: 'pad',
    bars: [],
  },
  {
    id: 'neoclassical-dm',
    label: 'ネオクラ (Dm→B♭→Gm→A7♭9)',
    style: 'harpsichord',
    bars: [
      { symbol: 'Dm', notes: [57, 62, 65, 69] },
      { symbol: 'B♭', notes: [57, 58, 62, 65] },
      { symbol: 'Gm', notes: [55, 58, 62, 67] },
      { symbol: 'A7♭9', notes: [55, 58, 61, 64] },
    ],
  },
  {
    id: 'citypop-marusa',
    label: '丸サ進行 (A♭M7→G7#5→Cm9→E♭13)',
    style: 'rhodes',
    bars: [
      { symbol: 'A♭M7', notes: [55, 56, 60, 63] },
      { symbol: 'G7#5', notes: [59, 63, 65, 67] },
      { symbol: 'Cm9', notes: [58, 62, 63, 67] },
      { symbol: 'B♭m7/E♭', notes: [58, 60, 63, 67] },
    ],
  },
  {
    id: 'jpop-royal-fsm',
    label: '王道J-POP (DM7→E6→C#m7→F#m7)',
    style: 'synth-brass',
    bars: [
      { symbol: 'DM7', notes: [57, 61, 62, 66] },
      { symbol: 'E6', notes: [56, 59, 61, 64] },
      { symbol: 'C#m7', notes: [56, 59, 61, 64] },
      { symbol: 'F#m7', notes: [57, 61, 64, 66] },
    ],
  },
  {
    id: 'baroque-em',
    label: 'バロック (Em→D→CM7→B7)',
    style: 'harpsichord',
    bars: [
      { symbol: 'Em', notes: [55, 59, 64, 67] },
      { symbol: 'D', notes: [57, 62, 66, 69] },
      { symbol: 'CM7', notes: [59, 60, 64, 67] },
      { symbol: 'B7', notes: [57, 59, 63, 66] },
    ],
  },
  {
    id: 'dorian-dm9-g13',
    label: 'フュージョン (Dm9→G13)',
    style: 'rhodes',
    bars: [
      { symbol: 'Dm9', notes: [57, 60, 64, 65] },
      { symbol: 'Dm9', notes: [57, 60, 64, 65] },
      { symbol: 'G13', notes: [57, 59, 64, 65] },
      { symbol: 'G13', notes: [57, 59, 64, 65] },
    ],
  },
  {
    id: 'funk-em-a7',
    label: 'ファンク (Em9→A13)',
    style: 'funk-stab',
    bars: [
      { symbol: 'Em9', notes: [55, 59, 62, 66] },
      { symbol: 'Em9', notes: [55, 59, 62, 66] },
      { symbol: 'A13', notes: [55, 61, 64, 66] },
      { symbol: 'A13', notes: [55, 61, 64, 66] },
    ],
  },
];

const GROOVE_OPTIONS: { id: DrumGroove; label: string }[] = [
  { id: 'neoclassical', label: 'ネオクラ' },
  { id: 'citypop', label: 'シティポップ' },
  { id: 'jpop', label: 'J-POP' },
  { id: 'slap', label: 'スラップ' },
  { id: 'funk', label: 'ファンク' },
  { id: 'disco', label: '4つ打ち' },
  { id: 'rock8', label: '8ビート' },
];

type JamToneStyle = 'finger' | 'slap' | 'pop' | 'pick';

const TONE_OPTIONS: {
  id: JamToneStyle;
  label: string;
  tech: NoteTechnique;
  brightness: number;
  drive: number;
}[] = [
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
  const [scaleId, setScaleId] = useState<string>('d-harmonic-minor');
  const [jamBackingId, setJamBackingId] = useState<string>('neoclassical-dm');
  const [groove, setGroove] = useState<DrumGroove>('neoclassical');
  const [bpm, setBpm] = useState<number>(112);
  const [toneStyle, setToneStyle] = useState<JamToneStyle>('finger');
  const [show3DScale, setShow3DScale] = useState<boolean>(true);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentBeatInBar, setCurrentBeatInBar] = useState<number>(0);
  const [currentBarIdx, setCurrentBarIdx] = useState<number>(0);
  const [jamBeatsCount, setJamBeatsCount] = useState<number>(0);
  const [notesPlayedCount, setNotesPlayedCount] = useState<number>(0);
  const [micNotesCount, setMicNotesCount] = useState<number>(0);
  const [lastPlayedNote, setLastPlayedNote] = useState<string | null>(null);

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

  const activeBacking = useMemo(
    () => JAM_BACKING_PRESETS.find((b) => b.id === jamBackingId) ?? JAM_BACKING_PRESETS[0],
    [jamBackingId]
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

  // 3D指板へスケールガイドを同期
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

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      sharedPitchDetector.stop();
    };
  }, []);

  // ドラム＆ギターコード進行の同期ループ
  useEffect(() => {
    if (!isPlaying) return;
    const ctx = getAudioContext();
    const secPerBeat = 60 / bpm;

    const tick = () => {
      const elapsed = ctx.currentTime - startTimeRef.current;
      const totalBeats = elapsed / secPerBeat;
      const beatFloor = Math.max(0, Math.floor(totalBeats));
      setCurrentBeatInBar(beatFloor % 4);
      setCurrentBarIdx(Math.floor(beatFloor / 4) % 4);
      setJamBeatsCount(beatFloor);

      const lookaheadStep = Math.floor((totalBeats + 0.25 / secPerBeat) * 4);
      for (let s = lastScheduledEighthRef.current + 1; s <= lookaheadStep; s++) {
        if (s < 0) continue;
        const when = startTimeRef.current + (s / 4) * secPerBeat;
        if (when >= ctx.currentTime - 0.04) {
          scheduleDrumSixteenthStep(groove, s, when, 0.85);

          // ギター＆キーボード・コード進行を同期再生
          if (activeBacking.bars.length > 0) {
            const barIdx = Math.floor(s / 16) % activeBacking.bars.length;
            const stepInBar = s % 16;
            const chord = activeBacking.bars[barIdx];
            if (activeBacking.style === 'funk-stab') {
              if (stepInBar === 2 || stepInBar === 8 || stepInBar === 14) {
                playBackingChord(chord.notes, {
                  when,
                  durationSec: 0.22,
                  volume: 0.14,
                  style: 'funk-stab',
                });
              }
            } else if (activeBacking.style === 'rhodes') {
              if (stepInBar === 0 || stepInBar === 10) {
                playBackingChord(chord.notes, {
                  when,
                  durationSec: stepInBar === 0 ? secPerBeat * 2.2 : secPerBeat * 1.4,
                  volume: 0.15,
                  style: 'rhodes',
                });
              }
            } else if (activeBacking.style === 'harpsichord') {
              if (stepInBar === 0 || stepInBar === 8) {
                playBackingChord(chord.notes, {
                  when,
                  durationSec: secPerBeat * 1.85,
                  volume: 0.14,
                  style: 'harpsichord',
                });
              }
            } else if (activeBacking.style === 'synth-brass') {
              if (stepInBar === 0 || stepInBar === 10) {
                playBackingChord(chord.notes, {
                  when,
                  durationSec: stepInBar === 0 ? secPerBeat * 1.9 : secPerBeat * 1.3,
                  volume: 0.13,
                  style: 'synth-brass',
                });
              }
            } else if (activeBacking.style === 'power') {
              if (stepInBar === 0 || stepInBar === 8) {
                playBackingChord(chord.notes, {
                  when,
                  durationSec: secPerBeat * 1.85,
                  volume: 0.13,
                  style: 'power',
                });
              }
            } else if (activeBacking.style === 'pad') {
              if (stepInBar === 0) {
                playBackingChord(chord.notes, {
                  when,
                  durationSec: secPerBeat * 3.8,
                  volume: 0.14,
                  style: 'pad',
                });
              }
            } else {
              if (stepInBar === 0 || stepInBar === 8) {
                playBackingChord(chord.notes, {
                  when,
                  durationSec: secPerBeat * 1.85,
                  volume: 0.14,
                  style: 'strum',
                });
              }
            }
          }
        }
        lastScheduledEighthRef.current = s;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, bpm, groove, activeBacking]);

  // マイク監視ループ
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
        'マイク許可が得られませんでした。セッションのクリアには実機マイク判定が必要です。'
      );
    }
  };

  const handleSelectScale = (preset: ScalePreset) => {
    setScaleId(preset.id);
    setGroove(preset.recommendedGroove);
    setBpm(preset.recommendedBpm);
    setJamBackingId(preset.recommendedJamId);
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
      {/* 1. バンドセッション・コントロールパネル */}
      <div className="rounded-2xl bg-[#101521] border border-white/10 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleDrums}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-black text-sm shadow-lg shadow-rose-500/25 transition-all cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? 'セッション停止' : 'バンド開始！'}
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

          {/* ドラムビート選択 */}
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

        {/* ギターバッキング・コード進行バー */}
        <div className="pt-3 border-t border-white/10 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-amber-300 flex items-center gap-1.5">
              <Guitar className="w-3.5 h-3.5" />
              ギター伴奏コード進行
            </span>
            {activeBacking.bars.length > 0 && (
              <div className="flex items-center gap-1.5">
                {activeBacking.bars.map((bar, idx) => (
                  <span
                    key={`${bar.symbol}-${idx}`}
                    className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-black border transition-all ${
                      isPlaying && currentBarIdx === idx
                        ? 'bg-amber-400 text-slate-950 border-amber-300 scale-105 shadow'
                        : 'bg-slate-900 text-slate-400 border-white/10'
                    }`}
                  >
                    {bar.symbol}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {JAM_BACKING_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setJamBackingId(preset.id)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  jamBackingId === preset.id
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-900/60 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* スケール選択＆サウンド切替 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-3 border-t border-white/10">
          <div className="lg:col-span-8 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-400 flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5 text-cyan-400" />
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
                      ? 'bg-cyan-500/15 border-cyan-400/60 text-white'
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
              {micActive ? (
                <Mic className="w-3.5 h-3.5 animate-pulse" />
              ) : (
                <MicOff className="w-3.5 h-3.5" />
              )}
              {micActive ? '実機マイク判定 ON' : '実機マイクでセッションする'}
            </button>
          </div>
        </div>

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
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${micScaleBadge.cls}`}
                >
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

      {/* 2. タッチ＆クリック演奏用インタラクティブ指板 */}
      <div className="rounded-2xl bg-[#0D111A] border border-white/10 p-3 sm:p-4 space-y-2.5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="font-bold text-white">タッチ指板パッド（0〜12F）</span>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="flex items-center gap-1 text-amber-300 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> ルート(R)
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
            <div
              className="grid gap-1 text-[10px] font-mono text-slate-500 text-center"
              style={{ gridTemplateColumns: '48px repeat(13, minmax(0, 1fr))' }}
            >
              <div className="text-left pl-1">弦</div>
              {Array.from({ length: 13 }, (_, f) => (
                <div
                  key={f}
                  className={[3, 5, 7, 9, 12].includes(f) ? 'text-amber-400/90 font-bold' : ''}
                >
                  {f === 0 ? 'OPEN' : `${f}F`}
                </div>
              ))}
            </div>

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
              {' / '}試奏タップ:{' '}
              <strong className="text-cyan-300 font-mono">{notesPlayedCount}</strong>
              {' / '}演奏拍数:{' '}
              <strong className="text-rose-300 font-mono">{jamBeatsCount}</strong>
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
