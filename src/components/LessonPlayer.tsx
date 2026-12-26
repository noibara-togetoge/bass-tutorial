import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Camera,
  CheckCircle2,
  Drum,
  Eye,
  Keyboard,
  Lightbulb,
  Mic,
  MicOff,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  BassFinish,
  BassStringNumber,
  CameraPreset,
  JudgmentType,
  Lesson,
  PickguardStyle,
  PitchReading,
  PracticeMode,
} from '../types/bass';
import { BASS_STRINGS, FINGER_META, matchesTargetBassNote } from '../utils/music';
import { ensureAudioReady, getAudioContext } from '../audio/AudioManager';
import { playBassNote, playSuccessChime } from '../audio/BassSynth';
import { playClick, scheduleDrumEighthStep } from '../audio/DrumSynth';
import { sharedPitchDetector } from '../audio/PitchDetector';
import {
  BASS_PART_HOTSPOTS,
  Bass3D,
  type ActiveFretHighlight,
  type BassPartHotspot,
  type CameraFocusPoint,
} from './Bass3D';
import { RhythmHighway, type NoteHitState } from './RhythmHighway';
import { BlackstarAmpGuide } from './BlackstarAmpGuide';
import { PostureGuide } from './PostureGuide';
import { TunerPanel } from './TunerModal';
import { FreeJamStudio } from './FreeJamStudio';

interface LessonPlayerProps {
  lesson: Lesson;
  finish: BassFinish;
  pickguard: PickguardStyle;
  micSensitivity: number;
  onMicSensitivityChange: (v: number) => void;
  onBack: () => void;
  onLessonComplete: (
    lessonId: string,
    stars: 1 | 2 | 3,
    accuracy: number,
    score: number
  ) => { xpGained: number };
  onNextLesson?: () => void;
  hasNextLesson?: boolean;
}

const CAMERA_OPTIONS: { id: CameraPreset; label: string; shortLabel: string }[] = [
  { id: 'player', label: 'プレイヤー視点', shortLabel: 'プレイヤー' },
  { id: 'neck', label: 'ネック拡大', shortLabel: 'ネック' },
  { id: 'front', label: '正面', shortLabel: '正面' },
  { id: 'full', label: '全体', shortLabel: '全体' },
];

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  finish,
  pickguard,
  micSensitivity,
  onMicSensitivityChange,
  onBack,
  onLessonComplete,
  onNextLesson,
  hasNextLesson,
}) => {
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>(
    lesson.defaultCamera ?? 'player'
  );
  const [cameraResetKey, setCameraResetKey] = useState(0);
  const [cameraFocus, setCameraFocus] = useState<CameraFocusPoint | null>(null);
  const focusSeqRef = useRef(0);

  // World 0-1 パーツ探索状態
  const [discoveredParts, setDiscoveredParts] = useState<string[]>([]);
  const [selectedPart, setSelectedPart] = useState<BassPartHotspot | null>(null);

  // World 0-4 構え方ガイド＆World 5-5 フリージャムからのハイライト
  const [postureHighlights, setPostureHighlights] = useState<ActiveFretHighlight[]>([]);
  const [jamHighlights, setJamHighlights] = useState<ActiveFretHighlight[]>([]);

  // 弦の物理振動強度
  const [vibratingStrings, setVibratingStrings] = useState<
    Partial<Record<BassStringNumber, number>>
  >({});
  const vibRef = useRef<Record<BassStringNumber, number>>({ 4: 0, 3: 0, 2: 0, 1: 0 });

  // リズムゲーム状態
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('demo');
  const [isPlaying, setIsPlaying] = useState(false);
  const [tempoPercent, setTempoPercent] = useState(100);
  const [loopEnabled, setLoopEnabled] = useState(false);
  const [drumsEnabled, setDrumsEnabled] = useState(true);
  const [guideBassEnabled, setGuideBassEnabled] = useState(true);

  const [currentBeat, setCurrentBeat] = useState(-4);
  const [noteStates, setNoteStates] = useState<Record<string, NoteHitState>>({});
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [lastJudgment, setLastJudgment] = useState<{
    type: JudgmentType;
    id: number;
  } | null>(null);

  // マイク状態
  const [micActive, setMicActive] = useState(false);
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

  // 結果モーダル
  const [resultModal, setResultModal] = useState<{
    stars: 1 | 2 | 3;
    accuracy: number;
    score: number;
    maxCombo: number;
    xpGained: number;
  } | null>(null);

  // 内部再生トラッキング用 Ref
  const rafRef = useRef<number | null>(null);
  const startAudioTimeRef = useRef<number>(0);
  const scheduledNotesRef = useRef<Set<string>>(new Set());
  const scheduledDrumsRef = useRef<Set<number>>(new Set());
  const noteStatesRef = useRef<Record<string, NoteHitState>>({});
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const scoreRef = useRef(0);
  const judgmentSeqRef = useRef(0);
  const currentBeatRef = useRef(-4);
  const prevMicRmsRef = useRef(0);

  const effectiveBpm = Math.max(40, Math.round((lesson.bpm * tempoPercent) / 100));
  const secPerBeat = 60 / effectiveBpm;

  // レッスン切り替え時にリセット
  useEffect(() => {
    setCameraPreset(lesson.defaultCamera ?? 'player');
    setCameraResetKey((k) => k + 1);
    setCameraFocus(null);
    setDiscoveredParts([]);
    setSelectedPart(null);
    setPostureHighlights([]);
    setJamHighlights([]);
    setIsPlaying(false);
    setCurrentBeat(-4);
    currentBeatRef.current = -4;
    setNoteStates({});
    noteStatesRef.current = {};
    setScore(0);
    scoreRef.current = 0;
    setCombo(0);
    comboRef.current = 0;
    setMaxCombo(0);
    maxComboRef.current = 0;
    setLastJudgment(null);
    setResultModal(null);
    setTempoPercent(100);
    scheduledNotesRef.current.clear();
    scheduledDrumsRef.current.clear();
  }, [lesson]);

  // アンマウント時にマイクとアニメーションを停止
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      sharedPitchDetector.stop();
    };
  }, []);

  // 弦の振動減衰アニメーション
  useEffect(() => {
    let frameId: number;
    const decay = () => {
      let changed = false;
      const next: Record<BassStringNumber, number> = { ...vibRef.current };
      ([4, 3, 2, 1] as BassStringNumber[]).forEach((s) => {
        if (next[s] > 0.01) {
          next[s] *= 0.91;
          if (next[s] < 0.015) next[s] = 0;
          changed = true;
        }
      });
      if (changed) {
        vibRef.current = next;
        setVibratingStrings({ ...next });
      }
      frameId = requestAnimationFrame(decay);
    };
    frameId = requestAnimationFrame(decay);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const triggerStringVibration = useCallback((stringNum: BassStringNumber, strength = 1) => {
    vibRef.current[stringNum] = strength;
    setVibratingStrings({ ...vibRef.current });
  }, []);

  // 判定登録ヘルパー
  const applyJudgment = useCallback((noteId: string, type: JudgmentType) => {
    if (noteStatesRef.current[noteId]?.status && noteStatesRef.current[noteId]?.status !== 'pending') {
      return;
    }
    noteStatesRef.current[noteId] = {
      status: type === 'MISS' ? 'miss' : 'hit',
      judgment: type,
    };
    setNoteStates({ ...noteStatesRef.current });

    if (type === 'MISS') {
      comboRef.current = 0;
    } else {
      comboRef.current += 1;
      maxComboRef.current = Math.max(maxComboRef.current, comboRef.current);
      scoreRef.current += (type === 'PERFECT' ? 100 : 70) + comboRef.current * 5;
    }
    setCombo(comboRef.current);
    setMaxCombo(maxComboRef.current);
    setScore(scoreRef.current);

    judgmentSeqRef.current += 1;
    setLastJudgment({ type, id: judgmentSeqRef.current });
  }, []);

  // リズムレッスン完了処理
  const finishRhythmRun = useCallback(() => {
    setIsPlaying(false);
    const total = Math.max(1, lesson.notes.length);
    const states = Object.values(noteStatesRef.current);
    const hits = states.filter((s) => s.status === 'hit').length;
    const accuracy =
      practiceMode === 'demo' ? 100 : Math.round((hits / total) * 100);
    const stars: 1 | 2 | 3 =
      practiceMode === 'demo'
        ? 2
        : accuracy >= 88
          ? 3
          : accuracy >= 65
            ? 2
            : 1;
    const finalScore = practiceMode === 'demo' ? total * 80 : scoreRef.current;

    playSuccessChime(true);
    const { xpGained } = onLessonComplete(lesson.id, stars, accuracy, finalScore);
    setResultModal({
      stars,
      accuracy,
      score: finalScore,
      maxCombo: practiceMode === 'demo' ? total : maxComboRef.current,
      xpGained,
    });
  }, [lesson.id, lesson.notes.length, onLessonComplete, practiceMode]);

  // モード切替時のマイク制御
  const handleSwitchMode = async (mode: PracticeMode) => {
    setMicError(null);
    setPracticeMode(mode);
    if (mode === 'mic') {
      try {
        await sharedPitchDetector.start();
        setMicActive(true);
        setGuideBassEnabled(false); // マイク判定時は自分の音を聴きやすくするためデフォルトOFF
      } catch {
        setMicActive(false);
        setMicError(
          'マイク許可が得られませんでした。ブラウザのマイク設定を確認するか、「ガイド＆キーボード」モードをお試しください。'
        );
      }
    } else {
      sharedPitchDetector.stop();
      setMicActive(false);
      if (mode === 'demo') setGuideBassEnabled(true);
    }
  };

  // 再生開始・一時停止・リスタート
  const resetRun = useCallback(() => {
    setIsPlaying(false);
    setCurrentBeat(-4);
    currentBeatRef.current = -4;
    noteStatesRef.current = {};
    setNoteStates({});
    scoreRef.current = 0;
    setScore(0);
    comboRef.current = 0;
    setCombo(0);
    maxComboRef.current = 0;
    setMaxCombo(0);
    setLastJudgment(null);
    setResultModal(null);
    scheduledNotesRef.current.clear();
    scheduledDrumsRef.current.clear();
  }, []);

  const handleTogglePlay = async () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    const ctx = await ensureAudioReady();
    if (resultModal || currentBeatRef.current >= lesson.totalBeats) {
      resetRun();
    }
    const resumeBeat = currentBeatRef.current >= lesson.totalBeats ? -4 : currentBeatRef.current;
    // resumeBeat が現在時刻になるように開始基準時刻を逆算
    startAudioTimeRef.current = ctx.currentTime - (resumeBeat + 4) * secPerBeat;
    setIsPlaying(true);
  };

  // メインゲームループ（オーディオ同期＋3D連動＋マイク判定）
  useEffect(() => {
    if (!isPlaying || lesson.kind !== 'rhythm-play') return;

    const ctx = getAudioContext();

    const tick = () => {
      const elapsedSec = ctx.currentTime - startAudioTimeRef.current;
      const beat = elapsedSec / secPerBeat - 4; // -4 〜 0 がカウントイン、0 〜 totalBeats が本編
      currentBeatRef.current = beat;
      setCurrentBeat(beat);

      // 1) カウントイン＆ドラムビートの先読みスケジューリング
      const lookaheadBeats = 0.28 / secPerBeat;
      const startEighth = Math.floor((beat - 0.1) * 2);
      const endEighth = Math.floor((beat + lookaheadBeats) * 2);

      for (let e = startEighth; e <= endEighth; e++) {
        if (scheduledDrumsRef.current.has(e)) continue;
        const stepBeat = e / 2;
        if (stepBeat < -4 || stepBeat >= lesson.totalBeats) continue;

        const when = startAudioTimeRef.current + (stepBeat + 4) * secPerBeat;
        if (when < ctx.currentTime - 0.05) {
          scheduledDrumsRef.current.add(e);
          continue;
        }

        scheduledDrumsRef.current.add(e);
        if (stepBeat < 0) {
          // カウントイン（4拍：1, 2, 3, 4）
          if (e % 2 === 0) {
            playClick(when, stepBeat === -4, 0.28);
          }
        } else if (drumsEnabled) {
          scheduleDrumEighthStep(lesson.groove, e, when, 0.9);
        }
      }

      // 2) ノーツ再生（お手本 / ガイドON時）＆ 3D弦振動
      for (const note of lesson.notes) {
        if (scheduledNotesRef.current.has(note.id)) continue;
        if (note.beat <= beat + lookaheadBeats) {
          const when = startAudioTimeRef.current + (note.beat + 4) * secPerBeat;
          scheduledNotesRef.current.add(note.id);

          if (practiceMode === 'demo' || guideBassEnabled) {
            playBassNote(note.string, note.fret, {
              when: Math.max(ctx.currentTime, when),
              durationSec: Math.max(0.18, note.duration * secPerBeat * 0.92),
              volume: practiceMode === 'demo' ? 0.68 : 0.34,
              technique: note.technique,
              slideFromFret: note.slideFromFret,
            });
          }

          if (practiceMode === 'demo') {
            const delayMs = Math.max(0, (when - ctx.currentTime) * 1000);
            window.setTimeout(() => {
              triggerStringVibration(
                note.string,
                note.technique === 'mute' || note.technique === 'ghost' ? 0.35 : 0.95
              );
              applyJudgment(note.id, 'PERFECT');
            }, delayMs);
          }
        }
      }

      // 3) マイク判定モード：リアルタイム音程チェック
      if (practiceMode === 'mic' && sharedPitchDetector.isActive()) {
        const reading = sharedPitchDetector.read(micSensitivity);
        setPitchReading(reading);

        const rmsDrop = prevMicRmsRef.current > micSensitivity * 1.4 && reading.rms < micSensitivity * 0.9;
        prevMicRmsRef.current = reading.rms;

        // 判定窓内（±0.38拍）の未判定ノーツをチェック
        for (const note of lesson.notes) {
          if (noteStatesRef.current[note.id]) continue;
          const diff = beat - note.beat;
          if (Math.abs(diff) <= 0.42) {
            let matched = false;
            if (note.technique === 'mute') {
              // ミュートノーツ：音が止まった（音量低下）または軽く止めた反応でOK
              matched = rmsDrop || reading.rms < micSensitivity * 1.1;
            } else if (note.technique === 'ghost') {
              // ゴーストノート：パーカッシブな打音（音量スパイクまたはミュートアタック）でOK
              matched = reading.rms >= micSensitivity * 0.85 || rmsDrop;
            } else {
              matched = matchesTargetBassNote(reading.frequency, note.string, note.fret, 70);
            }
            if (matched) {
              triggerStringVibration(note.string, 1.0);
              applyJudgment(note.id, Math.abs(diff) <= 0.2 ? 'PERFECT' : 'GOOD');
              break;
            }
          }
        }
      }

      // 4) 通り過ぎたノーツのMISS処理（demo以外）
      if (practiceMode !== 'demo') {
        for (const note of lesson.notes) {
          if (!noteStatesRef.current[note.id] && beat - note.beat > 0.48) {
            applyJudgment(note.id, 'MISS');
          }
        }
      }

      // 5) 曲の終端処理（ループ or クリア）
      if (beat >= lesson.totalBeats + 1.0) {
        if (loopEnabled) {
          startAudioTimeRef.current = ctx.currentTime - 2 * secPerBeat; // 2拍準備してループ
          scheduledNotesRef.current.clear();
          scheduledDrumsRef.current.clear();
          noteStatesRef.current = {};
          setNoteStates({});
        } else {
          finishRhythmRun();
          return;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [
    isPlaying,
    lesson,
    secPerBeat,
    drumsEnabled,
    guideBassEnabled,
    practiceMode,
    micSensitivity,
    loopEnabled,
    triggerStringVibration,
    applyJudgment,
    finishRhythmRun,
  ]);

  // マイクアイドル時（停止中）でも入力モニターを動かす
  useEffect(() => {
    if (isPlaying || practiceMode !== 'mic' || !micActive) return;
    let id: number;
    const poll = () => {
      setPitchReading(sharedPitchDetector.read(micSensitivity));
      id = requestAnimationFrame(poll);
    };
    id = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(id);
  }, [isPlaying, practiceMode, micActive, micSensitivity]);

  // キーボード／クリック手動演奏（ガイド＆キーボード試奏モード用）
  const handleManualPluck = useCallback(
    (stringNum: BassStringNumber | 'any') => {
      void ensureAudioReady();

      // 再生中かつガイドモードなら、最寄りの判定窓ノーツを判定
      if (isPlaying && practiceMode === 'keyboard') {
        const beat = currentBeatRef.current;
        const candidates = lesson.notes
          .filter((n) => !noteStatesRef.current[n.id])
          .map((n) => ({ n, diff: Math.abs(beat - n.beat) }))
          .filter((item) => item.diff <= 0.5)
          .sort((a, b) => a.diff - b.diff);

        const target =
          stringNum === 'any'
            ? candidates[0]
            : candidates.find((c) => c.n.string === stringNum);

        if (target) {
          playBassNote(target.n.string, target.n.fret, {
            durationSec: 0.45,
            technique: target.n.technique,
            slideFromFret: target.n.slideFromFret,
          });
          triggerStringVibration(target.n.string, 1.0);
          applyJudgment(target.n.id, target.diff <= 0.2 ? 'PERFECT' : 'GOOD');
          return;
        }
      }

      // 窓外または停止中は開放弦を普通に試奏
      const s: BassStringNumber = stringNum === 'any' ? 4 : stringNum;
      playBassNote(s, 0, { durationSec: 0.65 });
      triggerStringVibration(s, 0.9);
    },
    [isPlaying, practiceMode, lesson.notes, triggerStringVibration, applyJudgment]
  );

  // キーボードショートカット（A=4弦, S=3弦, D=2弦, F=1弦, Space=オート/再生）
  useEffect(() => {
    if (lesson.kind !== 'rhythm-play') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();
      if (key === 'a') handleManualPluck(4);
      else if (key === 's') handleManualPluck(3);
      else if (key === 'd') handleManualPluck(2);
      else if (key === 'f') handleManualPluck(1);
      else if (key === ' ' && practiceMode === 'keyboard' && isPlaying) {
        e.preventDefault();
        handleManualPluck('any');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lesson.kind, practiceMode, isPlaying, handleManualPluck]);

  // 3Dベース上の現在＆次ノーツのハイライトを計算
  const active3DHighlights: ActiveFretHighlight[] = useMemo(() => {
    if (lesson.kind === 'posture-guide') return postureHighlights;
    if (lesson.kind === 'free-jam') return jamHighlights;
    if (lesson.kind !== 'rhythm-play' || lesson.notes.length === 0) return [];

    const upcoming = lesson.notes.filter((n) => n.beat >= currentBeat - 0.18).slice(0, 2);
    if (upcoming.length === 0) {
      const first = lesson.notes[0];
      return [
        {
          string: first.string,
          fret: first.fret,
          finger: first.finger,
          isCurrent: true,
        },
      ];
    }

    return upcoming.map((note, idx) => ({
      string: note.string,
      fret: note.fret,
      finger: note.finger,
      isCurrent: idx === 0,
    }));
  }, [lesson.kind, lesson.notes, currentBeat, postureHighlights, jamHighlights]);

  // 3D指板クリック試奏
  const handleFretClick = useCallback(
    (stringNum: BassStringNumber, fret: number) => {
      void ensureAudioReady();
      playBassNote(stringNum, fret, { durationSec: 0.7 });
      triggerStringVibration(stringNum, 0.9);
    },
    [triggerStringVibration]
  );

  // World 0-1 パーツ探索ハンドラ
  const handleSelectPart = (part: BassPartHotspot, focusCamera = false) => {
    setSelectedPart(part);
    if (focusCamera) {
      focusSeqRef.current += 1;
      setCameraFocus({
        pos: part.focusCamera.pos,
        target: part.focusCamera.target,
        key: focusSeqRef.current,
      });
    }
    void ensureAudioReady();
    playBassNote(3, discoveredParts.length % 5, { durationSec: 0.45, volume: 0.45 });
    triggerStringVibration(3, 0.6);
    if (!discoveredParts.includes(part.id)) {
      const next = [...discoveredParts, part.id];
      setDiscoveredParts(next);
      if (next.length === BASS_PART_HOTSPOTS.length) {
        playSuccessChime(true);
      }
    }
  };

  // World 0 系（パーツ探索・アンプ・チューナー・構え方）の完了処理
  const completeNonRhythmLesson = () => {
    const { xpGained } = onLessonComplete(lesson.id, 3, 100, 1000);
    setResultModal({
      stars: 3,
      accuracy: 100,
      score: 1000,
      maxCombo: 0,
      xpGained,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 pb-10 pt-3 space-y-3 sm:space-y-4">
      {/* トップヘッダー：戻る＋レッスン名＋視点切替 */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              sharedPitchDetector.stop();
              onBack();
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs sm:text-sm font-bold text-slate-200 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">マップへ戻る</span>
            <span className="sm:hidden">戻る</span>
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-[10px] sm:text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                WORLD {lesson.worldId} - {lesson.order}
              </span>
              {lesson.isBoss && (
                <span className="text-[10px] sm:text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/40">
                  ★ BOSS
                </span>
              )}
              {lesson.kind === 'free-jam' && (
                <span className="text-[10px] sm:text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-400/40">
                  FREE JAM
                </span>
              )}
              {lesson.kind === 'rhythm-play' && (
                <span className="text-[11px] sm:text-xs font-mono text-slate-400">
                  BPM {effectiveBpm}
                </span>
              )}
            </div>
            <h2 className="text-base sm:text-xl font-black text-white mt-0.5 truncate">
              {lesson.title}
            </h2>
          </div>
        </div>

        {/* カメラ視点切替ピル */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0F1420] border border-white/10 overflow-x-auto max-w-full">
          <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 mx-1 shrink-0" />
          {CAMERA_OPTIONS.map((cam) => (
            <button
              key={cam.id}
              type="button"
              onClick={() => {
                setCameraPreset(cam.id);
                setCameraFocus(null);
                setCameraResetKey((k) => k + 1);
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                cameraPreset === cam.id
                  ? 'bg-cyan-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span className="hidden sm:inline">{cam.label}</span>
              <span className="sm:hidden">{cam.shortLabel}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setCameraFocus(null);
              setCameraResetKey((k) => k + 1);
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            title="カメラ位置をリセット"
            aria-label="カメラ位置をリセット"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ======== 3D Fender Jazz Bass ヒーロービューポート ======== */}
      <div
        className={`relative w-full rounded-2xl overflow-hidden border border-white/10 bg-[#090C14] shadow-2xl ${
          lesson.kind === 'explore-parts'
            ? 'h-[320px] sm:h-[440px]'
            : lesson.kind === 'rhythm-play'
              ? 'h-[225px] sm:h-[310px]'
              : 'h-[210px] sm:h-[270px]'
        }`}
      >
        <Bass3D
          finish={finish}
          pickguard={pickguard}
          cameraPreset={cameraPreset}
          cameraResetKey={cameraResetKey}
          focusPoint={cameraFocus}
          highlights={active3DHighlights}
          vibratingStrings={vibratingStrings}
          showPartHotspots={lesson.kind === 'explore-parts'}
          discoveredPartIds={discoveredParts}
          selectedPartId={selectedPart?.id ?? null}
          onSelectPart={(part) => handleSelectPart(part, false)}
          onFretClick={handleFretClick}
        />

        {/* 3Dオーバーレイ：操作ヒント＆左手指カラー凡例 */}
        <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 flex items-center gap-2 pointer-events-none max-w-[90%]">
          <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-slate-950/75 backdrop-blur border border-white/10 text-[10px] sm:text-[11px] font-mono text-slate-300 truncate">
            JAZZ BASS 3D • {finish.name}
          </span>
          <span className="hidden lg:inline px-2.5 py-1 rounded-lg bg-slate-950/65 backdrop-blur border border-white/10 text-[11px] text-slate-400 whitespace-nowrap">
            ドラッグで回転 / 右ドラッグで移動 / ホイールで拡大縮小
          </span>
        </div>

        {/* タッチ操作ヒント（スマホ・タブレット向け：指凡例がない画面に表示） */}
        {lesson.kind !== 'rhythm-play' && lesson.kind !== 'posture-guide' && (
          <div className="lg:hidden absolute bottom-2.5 left-2.5 sm:bottom-3 sm:left-3 pointer-events-none max-w-[calc(100%-20px)]">
            <span className="inline-block px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-slate-950/75 backdrop-blur border border-white/10 text-[10px] sm:text-[11px] text-slate-300">
              1本指: 回転 / 2本指: カメラ移動・拡大縮小
            </span>
          </div>
        )}

        {/* 左手指カラー凡例（リズム演奏時・構え方ガイド時） */}
        {(lesson.kind === 'rhythm-play' || lesson.kind === 'posture-guide') && (
          <div className="absolute bottom-2.5 left-2.5 sm:bottom-3 sm:left-3 flex flex-wrap items-center gap-x-2 gap-y-1 px-2 sm:px-2.5 py-1 rounded-xl bg-slate-950/80 backdrop-blur border border-white/10 text-[10px] sm:text-[11px] pointer-events-none max-w-[calc(100%-20px)]">
            <span className="text-slate-400">指:</span>
            {([1, 2, 3, 4] as const).map((f) => (
              <span key={f} className="flex items-center gap-1">
                <span
                  className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full"
                  style={{ backgroundColor: FINGER_META[f].color }}
                />
                <span className="text-slate-200 font-medium">
                  {f}:{FINGER_META[f].label.slice(0, 2)}
                </span>
              </span>
            ))}
          </div>
        )}

        {/* リアルタイムスコア表示（リズム演奏時） */}
        {lesson.kind === 'rhythm-play' && (
          <div className="absolute top-3 right-3 flex items-center gap-2 pointer-events-none">
            <div className="px-3 py-1.5 rounded-xl bg-slate-950/80 backdrop-blur border border-white/10 text-right">
              <div className="text-[10px] font-mono text-slate-400">SCORE</div>
              <div className="text-sm font-mono font-black text-white">
                {score.toLocaleString()}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ======== レッスン種別ごとのメインコンテンツ ======== */}

      {/* A. World 0-1: ベース各部探索 */}
      {lesson.kind === 'explore-parts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 rounded-2xl bg-[#101521] border border-white/10 p-5">
            {selectedPart ? (
              <div>
                <span className="text-xs font-mono font-bold text-cyan-400">
                  {selectedPart.english}
                </span>
                <h3 className="text-xl font-black text-white mt-1 mb-2">{selectedPart.name}</h3>
                <p className="text-sm text-slate-200 leading-relaxed mb-3">
                  {selectedPart.summary}
                </p>
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/25 text-xs text-amber-200">
                  💡 <strong>初心者メモ：</strong> {selectedPart.tip}
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-6">
                <Sparkles className="w-8 h-8 text-cyan-400 mb-2" />
                <h3 className="font-bold text-white">3Dベース上の光るピンをクリックしてみよう！</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-md">
                  全{BASS_PART_HOTSPOTS.length}か所のパーツを見つけるとクエストクリアになります。気になる場所から自由にタップしてみてください。
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#101521] border border-white/10 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-sm text-white">パーツ発見リスト</h4>
                <span className="font-mono text-xs font-bold text-cyan-300">
                  {discoveredParts.length} / {BASS_PART_HOTSPOTS.length}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 mb-4">
                {BASS_PART_HOTSPOTS.map((p) => {
                  const found = discoveredParts.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPart(p, true)}
                      className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-bold border text-left transition-all cursor-pointer ${
                        selectedPart?.id === p.id
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                          : found
                            ? 'bg-emerald-500/10 border-emerald-400/40 text-emerald-200'
                            : 'bg-slate-900/60 border-white/10 text-slate-400 hover:border-cyan-400/40'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          found ? 'text-emerald-400' : 'text-slate-600'
                        }`}
                      />
                      <span className="truncate">{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={discoveredParts.length < BASS_PART_HOTSPOTS.length}
              onClick={completeNonRhythmLesson}
              className={`w-full py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                discoveredParts.length >= BASS_PART_HOTSPOTS.length
                  ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 cursor-pointer shadow-lg shadow-emerald-400/25'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Award className="w-4 h-4" />
              全パーツ発見！クエストをクリアする
            </button>
          </div>
        </div>
      )}

      {/* B. World 0-2: Blackstar ミニアンプガイド */}
      {lesson.kind === 'amp-setup' && (
        <BlackstarAmpGuide onComplete={completeNonRhythmLesson} />
      )}

      {/* C. World 0-3: 内蔵チューナー実践 */}
      {lesson.kind === 'tuner-quest' && (
        <TunerPanel
          isQuestMode
          micSensitivity={micSensitivity}
          onQuestComplete={completeNonRhythmLesson}
        />
      )}

      {/* D. World 0-4: 構え方ガイド */}
      {lesson.kind === 'posture-guide' && (
        <PostureGuide
          onCameraChange={setCameraPreset}
          onHighlightChange={setPostureHighlights}
          onComplete={completeNonRhythmLesson}
        />
      )}

      {/* E. World 5-5: フリージャム・スタジオ */}
      {lesson.kind === 'free-jam' && (
        <FreeJamStudio
          micSensitivity={micSensitivity}
          onMicSensitivityChange={onMicSensitivityChange}
          onHighlightChange={setJamHighlights}
          onStringVibrate={triggerStringVibration}
          onComplete={completeNonRhythmLesson}
        />
      )}

      {/* F. World 1〜5: 音ゲー連動リズム練習エンジン */}
      {lesson.kind === 'rhythm-play' && (
        <>
          <RhythmHighway
            notes={lesson.notes}
            currentBeat={currentBeat}
            totalBeats={lesson.totalBeats}
            noteStates={noteStates}
            lastJudgment={lastJudgment}
            combo={combo}
            onManualStringTrigger={(s) => handleManualPluck(s)}
            showKeyboardHints={practiceMode === 'keyboard'}
          />

          {/* コントロール・ドック */}
          <div className="rounded-2xl bg-[#101521] border border-white/10 p-3 sm:p-4 space-y-3 sm:space-y-4">
            <div className="flex flex-col lg:flex-row lg:flex-wrap lg:items-center justify-between gap-3">
              {/* 再生・停止・リスタート */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm shadow-lg shadow-cyan-500/25 transition-all cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isPlaying ? '一時停止' : 'スタート'}
                </button>
                <button
                  type="button"
                  onClick={resetRun}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 cursor-pointer"
                  title="最初からやり直す"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLoopEnabled((v) => !v)}
                  className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    loopEnabled
                      ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" />
                  ループ
                </button>
              </div>

              {/* 練習モード切替（お手本 / マイク実機判定 / タッチ＆キーボード） */}
              <div className="grid grid-cols-3 sm:flex items-center gap-1 p-1 rounded-xl bg-[#080B12] border border-white/10">
                <button
                  type="button"
                  onClick={() => handleSwitchMode('demo')}
                  className={`flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    practiceMode === 'demo'
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                  お手本
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchMode('mic')}
                  className={`flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    practiceMode === 'mic'
                      ? 'bg-emerald-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {micActive ? (
                    <Mic className="w-3.5 h-3.5 shrink-0 animate-pulse" />
                  ) : (
                    <MicOff className="w-3.5 h-3.5 shrink-0" />
                  )}
                  マイク判定
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchMode('keyboard')}
                  className={`flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    practiceMode === 'keyboard'
                      ? 'bg-purple-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Keyboard className="w-3.5 h-3.5 shrink-0" />
                  タッチ試奏
                </button>
              </div>

              {/* テンポ＆音源スイッチ */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <div className="flex-1 sm:flex-initial flex items-center justify-between sm:justify-start gap-2 bg-slate-900/70 px-3 py-1.5 rounded-xl border border-white/10">
                  <span className="text-[11px] font-mono text-slate-400 shrink-0">速さ</span>
                  <input
                    type="range"
                    min={50}
                    max={100}
                    step={5}
                    value={tempoPercent}
                    onChange={(e) => setTempoPercent(Number(e.target.value))}
                    className="w-24 sm:w-20 accent-cyan-400 cursor-pointer"
                  />
                  <span className="text-xs font-mono font-bold text-cyan-300 w-9 text-right">
                    {tempoPercent}%
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setDrumsEnabled((v) => !v)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                    drumsEnabled
                      ? 'bg-white/10 border-white/20 text-white'
                      : 'bg-slate-900/40 border-white/5 text-slate-500'
                  }`}
                >
                  <Drum className="w-3.5 h-3.5" />
                  ドラム
                </button>

                <button
                  type="button"
                  onClick={() => setGuideBassEnabled((v) => !v)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                    guideBassEnabled
                      ? 'bg-white/10 border-white/20 text-white'
                      : 'bg-slate-900/40 border-white/5 text-slate-500'
                  }`}
                >
                  {guideBassEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  ガイド音
                </button>
              </div>
            </div>

            {/* マイク判定モード用ライブモニターバー */}
            {practiceMode === 'mic' && (
              <div className="flex flex-wrap items-center justify-between gap-2.5 px-3 sm:px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-xs">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="flex items-center gap-1.5 font-bold text-emerald-300">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    マイク監視中
                  </span>
                  <span className="font-mono text-slate-200">
                    検出音:{' '}
                    <strong className="text-white">
                      {pitchReading.noteName
                        ? `${pitchReading.noteName} (${pitchReading.frequency?.toFixed(1)}Hz)`
                        : '待機中...'}
                    </strong>
                  </span>
                  <div className="w-20 h-2 rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 transition-all duration-75"
                      style={{ width: `${Math.min(100, pitchReading.rms * 700)}%` }}
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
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
                  <span className="text-[11px] text-slate-400 hidden sm:inline">
                    Blackstarアンプに向けて弾くと反応◎
                  </span>
                </div>
              </div>
            )}

            {micError && (
              <div className="px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-400/30 text-xs text-rose-200">
                {micError}
              </div>
            )}

            {/* タッチ＆キーボード試奏モード：スマホでも親指で遊べる4弦パッド */}
            {practiceMode === 'keyboard' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-4 gap-2">
                  {([4, 3, 2, 1] as BassStringNumber[]).map((s) => {
                    const meta = BASS_STRINGS[s];
                    return (
                      <button
                        key={s}
                        type="button"
                        onPointerDown={() => handleManualPluck(s)}
                        className="py-3.5 sm:py-3 rounded-xl font-mono font-black text-xs sm:text-sm border active:scale-95 transition-transform cursor-pointer select-none touch-manipulation"
                        style={{
                          backgroundColor: `${meta.color}22`,
                          borderColor: `${meta.color}88`,
                          color: meta.color,
                        }}
                      >
                        <div>
                          {s}弦 {meta.name}
                        </div>
                        <div className="text-[10px] opacity-75 font-sans hidden sm:block">
                          キー: {meta.keyHint}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="px-3 py-2 rounded-xl bg-purple-500/10 border border-purple-400/25 text-[11px] sm:text-xs text-purple-200 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    タイミングに合わせて上の4弦パッドをタップ（PCは A / S / D / F / Space）で演奏できます！
                  </span>
                  <span className="text-slate-400 hidden sm:inline">深夜の練習やリズム確認にぴったり</span>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* コーチからの解説＆コツカード */}
      <div className="rounded-2xl bg-[#0F1420] border border-white/10 p-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
            <Lightbulb className="w-5 h-5 text-amber-400" />
          </div>
          <div className="space-y-2 flex-1">
            <p className="text-sm text-slate-200 leading-relaxed">{lesson.coachIntro}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
              {lesson.tips.map((tip, idx) => (
                <div
                  key={idx}
                  className="text-xs text-slate-400 bg-slate-900/60 border border-white/5 rounded-lg px-3 py-2 leading-relaxed"
                >
                  • {tip}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ======== クリア結果モーダル ======== */}
      {resultModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#101522] border border-cyan-400/35 p-6 text-center shadow-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-mono text-xs font-bold mb-3">
              STAGE CLEAR!
            </div>
            <h3 className="text-2xl font-black text-white mb-1">{lesson.title}</h3>
            <p className="text-xs text-slate-400 mb-5">
              ナイスグルーヴ！一歩ずつ確実にベーシストへ近づいています！
            </p>

            {/* ★評価 */}
            <div className="flex items-center justify-center gap-3 mb-5">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-11 h-11 transition-all ${
                    s <= resultModal.stars
                      ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_16px_rgba(251,191,36,0.75)] scale-110'
                      : 'text-slate-700'
                  }`}
                />
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 mb-5">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10">
                <div className="text-[10px] font-mono text-slate-400">ACCURACY</div>
                <div className="text-lg font-mono font-black text-white">
                  {resultModal.accuracy}%
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10">
                <div className="text-[10px] font-mono text-slate-400">SCORE</div>
                <div className="text-lg font-mono font-black text-cyan-300">
                  {resultModal.score}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30">
                <div className="text-[10px] font-mono text-emerald-300">XP GAINED</div>
                <div className="text-lg font-mono font-black text-emerald-300">
                  +{resultModal.xpGained}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={resetRun}
                className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm cursor-pointer"
              >
                もう一度練習
              </button>
              {hasNextLesson && onNextLesson ? (
                <button
                  type="button"
                  onClick={() => {
                    setResultModal(null);
                    onNextLesson();
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm shadow-lg shadow-cyan-500/25 cursor-pointer"
                >
                  次のレッスンへ →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onBack}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-sm cursor-pointer"
                >
                  マップへ戻る
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
