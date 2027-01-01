import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  Drum,
  Eye,
  Guitar,
  Keyboard,
  Layers,
  Lightbulb,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Music,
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
  NoteEvent,
  PickguardStyle,
  PitchReading,
  PracticeMode,
  ScoreViewMode,
} from '../types/bass';
import { BASS_STRINGS, FINGER_META, matchesTargetBassNote } from '../utils/music';
import { ensureAudioReady, getAudioContext } from '../audio/AudioManager';
import { playBassNote, playSuccessChime } from '../audio/BassSynth';
import { playBackingChord, playLeadGuitarNote } from '../audio/BandSynth';
import { playClick, scheduleDrumSixteenthStep } from '../audio/DrumSynth';
import { sharedPitchDetector } from '../audio/PitchDetector';
import {
  BASS_PART_HOTSPOTS,
  Bass3D,
  type ActiveFretHighlight,
  type BassPartHotspot,
  type CameraFocusPoint,
} from './Bass3D';
import { RhythmHighway, type NoteHitState } from './RhythmHighway';
import { SheetMusicViewer } from './SheetMusicViewer';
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
  { id: 'player', label: 'プレイヤー', shortLabel: '手元' },
  { id: 'neck', label: 'ネック拡大', shortLabel: 'ネック' },
  { id: 'front', label: '正面', shortLabel: '正面' },
  { id: 'full', label: '全体', shortLabel: '全体' },
];

const SCORE_VIEW_OPTIONS: { id: ScoreViewMode; label: string; shortLabel: string }[] = [
  { id: 'highway', label: 'リズムレーン', shortLabel: 'レーン' },
  { id: 'tab', label: 'TAB譜', shortLabel: 'TAB' },
  { id: 'staff-tab', label: '五線譜+TAB', shortLabel: '2段譜' },
  { id: 'staff', label: '五線譜のみ', shortLabel: '五線譜' },
];

const MIN_CLEAR_ACCURACY = 50;

interface ResultModalState {
  status: 'cleared' | 'failed' | 'demo-finished' | 'keyboard-finished';
  stars: 0 | 1 | 2 | 3;
  accuracy: number;
  score: number;
  maxCombo: number;
  xpGained: number;
}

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

  // 3D表示サイズ（譜面集中時にコンパクト／非表示へ即切替可能）
  const [bassViewSize, setBassViewSize] = useState<'normal' | 'compact' | 'hidden'>('normal');

  // 譜面表示モード＆読譜サポート設定
  const [scoreViewMode, setScoreViewMode] = useState<ScoreViewMode>(
    lesson.recommendedViewMode ?? 'highway'
  );
  const [showNoteNames, setShowNoteNames] = useState(true);
  const [showFingers, setShowFingers] = useState(true);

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

  // リズム＆バンドセッション状態
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('demo');
  const [isPlaying, setIsPlaying] = useState(false);
  const [tempoPercent, setTempoPercent] = useState(100);
  const [loopEnabled, setLoopEnabled] = useState(false);
  const [drumsEnabled, setDrumsEnabled] = useState(true);
  const [guitarEnabled, setGuitarEnabled] = useState(true);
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
  const [resultModal, setResultModal] = useState<ResultModalState | null>(null);

  // 内部再生トラッキング用 Ref
  const rafRef = useRef<number | null>(null);
  const startAudioTimeRef = useRef<number>(0);
  const scheduledNotesRef = useRef<Set<string>>(new Set());
  const scheduledDrumsRef = useRef<Set<number>>(new Set());
  const scheduledChordsRef = useRef<Set<number>>(new Set());
  const scheduledGuitarRef = useRef<Set<string>>(new Set());
  const demoTimeoutsRef = useRef<number[]>([]);
  const noteStatesRef = useRef<Record<string, NoteHitState>>({});
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const scoreRef = useRef(0);
  const judgmentSeqRef = useRef(0);
  const currentBeatRef = useRef(-4);
  const prevMicRmsRef = useRef(0);
  const lastSoundBeatRef = useRef(-Infinity);
  const micRunValidRef = useRef(false);

  const hasBandGuitar = Boolean(
    (lesson.leadGuitar && lesson.leadGuitar.length > 0) ||
      (lesson.chords && lesson.chords.length > 0)
  );

  const clearDemoTimeouts = useCallback(() => {
    demoTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    demoTimeoutsRef.current = [];
  }, []);

  const effectiveBpm = Math.max(40, Math.round((lesson.bpm * tempoPercent) / 100));
  const secPerBeat = 60 / effectiveBpm;

  // レッスン切り替え時にリセット＆推奨譜面モードを自動適用
  useEffect(() => {
    clearDemoTimeouts();
    setCameraPreset(lesson.defaultCamera ?? 'player');
    setCameraResetKey((k) => k + 1);
    setCameraFocus(null);
    setBassViewSize('normal');
    setScoreViewMode(lesson.recommendedViewMode ?? 'highway');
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
    setGuitarEnabled(true);
    scheduledNotesRef.current.clear();
    scheduledDrumsRef.current.clear();
    scheduledChordsRef.current.clear();
    scheduledGuitarRef.current.clear();
    lastSoundBeatRef.current = -Infinity;
    micRunValidRef.current = false;
  }, [lesson, clearDemoTimeouts]);

  // アンマウント時にマイクとアニメーションを停止
  useEffect(() => {
    return () => {
      clearDemoTimeouts();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      sharedPitchDetector.stop();
    };
  }, [clearDemoTimeouts]);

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
    if (
      noteStatesRef.current[noteId]?.status &&
      noteStatesRef.current[noteId]?.status !== 'pending'
    ) {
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

  // リズムレッスン完了処理（クリアには必ずマイク判定が必要）
  const finishRhythmRun = useCallback(() => {
    clearDemoTimeouts();
    setIsPlaying(false);
    const total = Math.max(1, lesson.notes.length);
    const states = Object.values(noteStatesRef.current);
    const hits = states.filter((s) => s.status === 'hit').length;
    const accuracy = Math.round((hits / total) * 100);

    if (practiceMode === 'demo') {
      setResultModal({
        status: 'demo-finished',
        stars: 0,
        accuracy: 0,
        score: 0,
        maxCombo: 0,
        xpGained: 0,
      });
      return;
    }

    if (practiceMode === 'keyboard') {
      setResultModal({
        status: 'keyboard-finished',
        stars: 0,
        accuracy,
        score: scoreRef.current,
        maxCombo: maxComboRef.current,
        xpGained: 0,
      });
      return;
    }

    const passed =
      micRunValidRef.current &&
      sharedPitchDetector.isActive() &&
      hits > 0 &&
      accuracy >= MIN_CLEAR_ACCURACY;

    if (!passed) {
      setResultModal({
        status: 'failed',
        stars: 0,
        accuracy,
        score: scoreRef.current,
        maxCombo: maxComboRef.current,
        xpGained: 0,
      });
      return;
    }

    const stars: 1 | 2 | 3 = accuracy >= 88 ? 3 : accuracy >= 65 ? 2 : 1;
    const finalScore = scoreRef.current;

    playSuccessChime(true);
    const { xpGained } = onLessonComplete(lesson.id, stars, accuracy, finalScore);
    setResultModal({
      status: 'cleared',
      stars,
      accuracy,
      score: finalScore,
      maxCombo: maxComboRef.current,
      xpGained,
    });
  }, [clearDemoTimeouts, lesson.id, lesson.notes.length, onLessonComplete, practiceMode]);

  // 再生リセット
  const resetRun = useCallback(() => {
    clearDemoTimeouts();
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
    scheduledChordsRef.current.clear();
    scheduledGuitarRef.current.clear();
    lastSoundBeatRef.current = -Infinity;
    micRunValidRef.current = false;
  }, [clearDemoTimeouts]);

  // モード切替時のマイク制御
  const handleSwitchMode = async (mode: PracticeMode) => {
    setMicError(null);
    resetRun();
    setPracticeMode(mode);
    if (mode === 'mic') {
      try {
        await sharedPitchDetector.start();
        setMicActive(true);
        setGuideBassEnabled(false);
      } catch {
        setMicActive(false);
        setMicError(
          'マイク許可が得られませんでした。クリアにはマイク判定が必要なため、ブラウザのマイク権限を確認してください。'
        );
      }
    } else {
      sharedPitchDetector.stop();
      setMicActive(false);
      if (mode === 'demo') setGuideBassEnabled(true);
    }
  };

  const handleTogglePlay = async () => {
    if (isPlaying) {
      clearDemoTimeouts();
      setIsPlaying(false);
      return;
    }
    const ctx = await ensureAudioReady();

    if (practiceMode === 'mic' && !sharedPitchDetector.isActive()) {
      try {
        setMicError(null);
        await sharedPitchDetector.start();
        setMicActive(true);
      } catch {
        setMicActive(false);
        setMicError(
          'マイクが有効になっていません。マイク判定を開始するにはブラウザのマイク許可をONにしてください。'
        );
        return;
      }
    }

    const startingFresh =
      Boolean(resultModal) ||
      currentBeatRef.current >= lesson.totalBeats ||
      currentBeatRef.current <= -4;
    if (resultModal || currentBeatRef.current >= lesson.totalBeats) {
      resetRun();
    }

    if (practiceMode === 'mic') {
      if (startingFresh) {
        micRunValidRef.current = sharedPitchDetector.isActive();
      }
    } else {
      micRunValidRef.current = false;
    }

    const resumeBeat = currentBeatRef.current >= lesson.totalBeats ? -4 : currentBeatRef.current;
    startAudioTimeRef.current = ctx.currentTime - (resumeBeat + 4) * secPerBeat;
    setIsPlaying(true);
  };

  // メインゲーム＆バンドセッション同期ループ
  useEffect(() => {
    if (!isPlaying || lesson.kind !== 'rhythm-play') return;

    const ctx = getAudioContext();

    const tick = () => {
      const elapsedSec = ctx.currentTime - startAudioTimeRef.current;
      const beat = elapsedSec / secPerBeat - 4;
      currentBeatRef.current = beat;
      setCurrentBeat(beat);

      const lookaheadBeats = 0.28 / secPerBeat;

      // 1) カウントイン＆16ビート・スタジオドラムの先読みスケジューリング
      const startStep = Math.floor((beat - 0.1) * 4);
      const endStep = Math.floor((beat + lookaheadBeats) * 4);

      for (let s = startStep; s <= endStep; s++) {
        if (scheduledDrumsRef.current.has(s)) continue;
        const stepBeat = s / 4;
        if (stepBeat < -4 || stepBeat >= lesson.totalBeats) continue;

        const when = startAudioTimeRef.current + (stepBeat + 4) * secPerBeat;
        if (when < ctx.currentTime - 0.05) {
          scheduledDrumsRef.current.add(s);
          continue;
        }

        scheduledDrumsRef.current.add(s);
        if (stepBeat < 0) {
          if (s % 4 === 0) {
            playClick(when, stepBeat === -4, 0.26);
          }
        } else if (drumsEnabled) {
          scheduleDrumSixteenthStep(lesson.groove, s, when, 0.85);
        }
      }

      // 2) ギターバッキング（コード＆リードギター）の先読みスケジューリング
      if (guitarEnabled) {
        const chordList = lesson.chords ?? [];
        for (let idx = 0; idx < chordList.length; idx++) {
          if (scheduledChordsRef.current.has(idx)) continue;
          const chord = chordList[idx];
          if (chord.beat <= beat + lookaheadBeats) {
            scheduledChordsRef.current.add(idx);
            const when = startAudioTimeRef.current + (chord.beat + 4) * secPerBeat;
            if (when >= ctx.currentTime - 0.05) {
              playBackingChord(chord.notes, {
                when: Math.max(ctx.currentTime, when),
                durationSec: Math.max(0.14, chord.duration * secPerBeat * 0.96),
                volume: practiceMode === 'mic' ? 0.11 : 0.14,
                style: chord.style ?? 'strum',
              });
            }
          }
        }

        const leadList = lesson.leadGuitar ?? [];
        for (const gNote of leadList) {
          if (scheduledGuitarRef.current.has(gNote.id)) continue;
          if (gNote.beat <= beat + lookaheadBeats) {
            scheduledGuitarRef.current.add(gNote.id);
            const when = startAudioTimeRef.current + (gNote.beat + 4) * secPerBeat;
            if (when >= ctx.currentTime - 0.05) {
              playLeadGuitarNote(gNote.midi, {
                when: Math.max(ctx.currentTime, when),
                durationSec: Math.max(0.14, gNote.duration * secPerBeat * 0.95),
                volume: (gNote.velocity ?? 1.0) * (practiceMode === 'mic' ? 0.16 : 0.21),
                tone: lesson.guitarTone ?? 'rock-lead',
                bend: gNote.bend,
                palmMute: gNote.palmMute,
              });
            }
          }
        }
      }

      // 3) ベースノーツ再生（お手本 / ガイドON時）＆ 3D弦振動
      for (const note of lesson.notes) {
        if (scheduledNotesRef.current.has(note.id)) continue;
        if (note.beat <= beat + lookaheadBeats) {
          const when = startAudioTimeRef.current + (note.beat + 4) * secPerBeat;
          scheduledNotesRef.current.add(note.id);

          if (practiceMode === 'demo' || guideBassEnabled) {
            playBassNote(note.string, note.fret, {
              when: Math.max(ctx.currentTime, when),
              durationSec: Math.max(0.18, note.duration * secPerBeat * 0.92),
              volume: practiceMode === 'demo' ? 0.72 : 0.34,
              technique: note.technique,
              slideFromFret: note.slideFromFret,
            });
          }

          if (practiceMode === 'demo') {
            const delayMs = Math.max(0, (when - ctx.currentTime) * 1000);
            const timeoutId = window.setTimeout(() => {
              triggerStringVibration(
                note.string,
                note.technique === 'mute' || note.technique === 'ghost' ? 0.35 : 0.95
              );
              noteStatesRef.current[note.id] = { status: 'hit' };
              setNoteStates({ ...noteStatesRef.current });
            }, delayMs);
            demoTimeoutsRef.current.push(timeoutId);
          }
        }
      }

      // 4) マイク判定モード：リアルタイム音程チェック
      if (practiceMode === 'mic' && sharedPitchDetector.isActive()) {
        const reading = sharedPitchDetector.read(micSensitivity);
        setPitchReading(reading);

        if (reading.rms >= micSensitivity) {
          lastSoundBeatRef.current = beat;
        }
        const rmsDrop =
          prevMicRmsRef.current > micSensitivity * 1.4 && reading.rms < micSensitivity * 0.9;
        prevMicRmsRef.current = reading.rms;

        for (const note of lesson.notes) {
          if (noteStatesRef.current[note.id]) continue;
          const diff = beat - note.beat;
          if (Math.abs(diff) <= 0.42) {
            let matched = false;
            if (note.technique === 'mute') {
              const hadRecentSound = beat - lastSoundBeatRef.current <= 2.5;
              matched = rmsDrop || (hadRecentSound && reading.rms < micSensitivity * 1.1);
            } else if (note.technique === 'ghost') {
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

      // 5) 通り過ぎたノーツのMISS処理
      if (practiceMode !== 'demo') {
        for (const note of lesson.notes) {
          if (!noteStatesRef.current[note.id] && beat - note.beat > 0.48) {
            applyJudgment(note.id, 'MISS');
          }
        }
      }

      // 6) 曲の終端処理
      if (beat >= lesson.totalBeats + 1.0) {
        if (loopEnabled) {
          clearDemoTimeouts();
          startAudioTimeRef.current = ctx.currentTime - 2 * secPerBeat;
          scheduledNotesRef.current.clear();
          scheduledDrumsRef.current.clear();
          scheduledChordsRef.current.clear();
          scheduledGuitarRef.current.clear();
          noteStatesRef.current = {};
          setNoteStates({});
          lastSoundBeatRef.current = -Infinity;
        } else {
          finishRhythmRun();
          return;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      clearDemoTimeouts();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [
    isPlaying,
    lesson,
    secPerBeat,
    drumsEnabled,
    guitarEnabled,
    guideBassEnabled,
    practiceMode,
    micSensitivity,
    loopEnabled,
    clearDemoTimeouts,
    triggerStringVibration,
    applyJudgment,
    finishRhythmRun,
  ]);

  // マイク停止中アイドルモニター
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

  // キーボード／タッチ試奏ハンドラ
  const handleManualPluck = useCallback(
    (stringNum: BassStringNumber | 'any') => {
      void ensureAudioReady();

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

      const s: BassStringNumber = stringNum === 'any' ? 4 : stringNum;
      playBassNote(s, 0, { durationSec: 0.65 });
      triggerStringVibration(s, 0.9);
    },
    [isPlaying, practiceMode, lesson.notes, triggerStringVibration, applyJudgment]
  );

  // 楽譜上の音符クリックで音確認プレビュー
  const handlePreviewNote = useCallback(
    (note: NoteEvent) => {
      void ensureAudioReady();
      playBassNote(note.string, note.fret, {
        durationSec: Math.max(0.35, note.duration * 0.55),
        technique: note.technique,
        slideFromFret: note.slideFromFret,
      });
      triggerStringVibration(note.string, 0.85);
    },
    [triggerStringVibration]
  );

  // キーボードショートカット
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

  // 現在のリアルタイムコード名
  const currentChordSymbol = useMemo(() => {
    if (!lesson.chords || lesson.chords.length === 0) return null;
    const active = [...lesson.chords]
      .reverse()
      .find((c) => currentBeat >= c.beat - 0.05 && currentBeat <= c.beat + c.duration + 0.5);
    return active?.symbol ?? lesson.chords[0].symbol;
  }, [lesson.chords, currentBeat]);

  // 曲全体のコード進行サマリー（連続重複を除いた並び）
  const chordProgressionSummary = useMemo(() => {
    if (!lesson.chords || lesson.chords.length === 0) return [];
    const seen: string[] = [];
    for (const c of lesson.chords) {
      if (seen[seen.length - 1] !== c.symbol) {
        seen.push(c.symbol);
      }
      if (seen.length >= 8) break;
    }
    return seen;
  }, [lesson.chords]);

  // 3Dベース上の現在＆次ノーツのハイライト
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

  const completeNonRhythmLesson = () => {
    const { xpGained } = onLessonComplete(lesson.id, 3, 100, 1000);
    setResultModal({
      status: 'cleared',
      stars: 3,
      accuracy: 100,
      score: 1000,
      maxCombo: 0,
      xpGained,
    });
  };

  const cycleBassViewSize = () => {
    setBassViewSize((prev) =>
      prev === 'normal' ? 'compact' : prev === 'compact' ? 'hidden' : 'normal'
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 pb-10 pt-3 space-y-3">
      {/* ======== 1. コンパクト・レッスンヘッダー ======== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              sharedPitchDetector.stop();
              onBack();
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs sm:text-sm font-bold text-slate-200 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">マップ</span>
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                W{lesson.worldId}-{lesson.order}
              </span>
              {lesson.isBoss && (
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/40">
                  ★ BOSS
                </span>
              )}
              {lesson.genre && (
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white/5 text-slate-300 border border-white/10">
                  {lesson.genre}
                </span>
              )}
              {lesson.keyLabel && (
                <span className="text-[10px] font-mono text-emerald-300">
                  {lesson.keyLabel}
                </span>
              )}
              {lesson.kind === 'rhythm-play' && (
                <span className="text-[11px] font-mono text-slate-400">
                  BPM {effectiveBpm}
                </span>
              )}
            </div>
            <h2 className="text-base sm:text-lg font-black text-white mt-0.5 truncate">
              {lesson.title}
            </h2>
          </div>
        </div>

        {/* 右側：3Dカメラ＆表示密度コントロール */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full">
          {bassViewSize !== 'hidden' && (
            <div className="flex items-center gap-0.5 p-1 rounded-xl bg-[#0F1420] border border-white/10">
              <Camera className="w-3.5 h-3.5 text-slate-400 mx-1 shrink-0" />
              {CAMERA_OPTIONS.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => {
                    setCameraPreset(cam.id);
                    setCameraFocus(null);
                    setCameraResetKey((k) => k + 1);
                  }}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                    cameraPreset === cam.id
                      ? 'bg-cyan-500 text-slate-950'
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
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                title="カメラリセット"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {lesson.kind === 'rhythm-play' && (
            <button
              type="button"
              onClick={cycleBassViewSize}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#0F1420] hover:bg-white/10 border border-white/10 text-[11px] font-bold text-slate-300 whitespace-nowrap cursor-pointer shrink-0"
              title="3Dベース表示サイズ切替（標準 → コンパクト → 譜面集中）"
            >
              {bassViewSize === 'hidden' ? (
                <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
              ) : (
                <Minimize2 className="w-3.5 h-3.5 text-cyan-400" />
              )}
              <span>
                {bassViewSize === 'normal'
                  ? '3D: 標準'
                  : bassViewSize === 'compact'
                    ? '3D: 小'
                    : '3D: OFF (譜面集中)'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* ======== 2. 3D Fender Jazz Bass ビューポート ======== */}
      {bassViewSize !== 'hidden' && (
        <div
          className={`relative w-full rounded-2xl overflow-hidden border border-white/10 bg-[#090C14] shadow-2xl transition-all ${
            lesson.kind === 'explore-parts'
              ? 'h-[320px] sm:h-[420px]'
              : bassViewSize === 'compact'
                ? 'h-[145px] sm:h-[175px]'
                : lesson.kind === 'rhythm-play'
                  ? 'h-[200px] sm:h-[260px]'
                  : 'h-[200px] sm:h-[250px]'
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

          {/* 左上：モデル名＆リアルタイムコード表示 */}
          <div className="absolute top-2.5 left-2.5 flex items-center gap-2 pointer-events-none">
            <span className="px-2 py-0.5 rounded-lg bg-slate-950/75 backdrop-blur border border-white/10 text-[10px] font-mono text-slate-300">
              {finish.name}
            </span>
            {lesson.kind === 'rhythm-play' && currentChordSymbol && (
              <span className="px-2.5 py-0.5 rounded-lg bg-cyan-500/20 backdrop-blur border border-cyan-400/40 text-xs font-mono font-black text-cyan-200">
                CHORD: {currentChordSymbol}
              </span>
            )}
          </div>

          {/* 左下：左手指カラー凡例 */}
          {(lesson.kind === 'rhythm-play' || lesson.kind === 'posture-guide') && (
            <div className="absolute bottom-2.5 left-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 px-2 py-1 rounded-xl bg-slate-950/80 backdrop-blur border border-white/10 text-[10px] pointer-events-none">
              <span className="text-slate-400">左手指:</span>
              {([1, 2, 3, 4] as const).map((f) => (
                <span key={f} className="flex items-center gap-1">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: FINGER_META[f].color }}
                  />
                  <span className="text-slate-200 font-medium">
                    {f}:{FINGER_META[f].label.slice(0, 2)}
                  </span>
                </span>
              ))}
            </div>
          )}

          {/* 右上：スコアHUD */}
          {lesson.kind === 'rhythm-play' && (
            <div className="absolute top-2.5 right-2.5 flex items-center gap-2 pointer-events-none">
              {practiceMode === 'demo' ? (
                <div className="px-2.5 py-1 rounded-xl bg-slate-950/85 backdrop-blur border border-cyan-400/30 text-right">
                  <div className="text-[10px] font-mono text-cyan-300 font-bold">DEMO</div>
                  <div className="text-[10px] text-slate-300">お手本再生</div>
                </div>
              ) : (
                <div className="px-2.5 py-1 rounded-xl bg-slate-950/85 backdrop-blur border border-white/10 text-right">
                  <div className="text-[9px] font-mono text-slate-400">
                    {practiceMode === 'mic' ? 'MIC SCORE' : 'PRACTICE'}
                  </div>
                  <div className="text-sm font-mono font-black text-white">
                    {score.toLocaleString()}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ======== 3. レッスン種別ごとのメインコンテンツ ======== */}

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
                  全{BASS_PART_HOTSPOTS.length}か所のパーツを見つけるとクエストクリアになります。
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

      {/* F. World 1〜5: 統合譜面デッキ（リズムレーン / TAB譜 / 五線譜+TAB / 五線譜）＆バンドセッション */}
      {lesson.kind === 'rhythm-play' && (
        <>
          {/* 譜面表示モード切替バー */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0F1420] border border-white/10">
              <Layers className="w-3.5 h-3.5 text-cyan-400 mx-1.5 shrink-0" />
              {SCORE_VIEW_OPTIONS.map((opt) => {
                const isRecommended = lesson.recommendedViewMode === opt.id;
                const isActive = scoreViewMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setScoreViewMode(opt.id)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-cyan-500 text-slate-950 shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="hidden sm:inline">{opt.label}</span>
                    <span className="sm:hidden">{opt.shortLabel}</span>
                    {isRecommended && (
                      <span
                        className={`text-[9px] px-1 rounded font-mono font-black ${
                          isActive
                            ? 'bg-slate-950/20 text-slate-950'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        推奨
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* 譜面補助トグル（五線譜／TAB表示時のみ表示） */}
            {scoreViewMode !== 'highway' && (
              <div className="flex items-center gap-1.5 text-[11px]">
                {(scoreViewMode === 'staff-tab' || scoreViewMode === 'staff') && (
                  <button
                    type="button"
                    onClick={() => setShowNoteNames((v) => !v)}
                    className={`px-2.5 py-1 rounded-lg border font-bold transition-colors cursor-pointer ${
                      showNoteNames
                        ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
                        : 'bg-[#0F1420] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    音名(E/G/A): {showNoteNames ? 'ON' : 'OFF'}
                  </button>
                )}
                {(scoreViewMode === 'staff-tab' || scoreViewMode === 'tab') && (
                  <button
                    type="button"
                    onClick={() => setShowFingers((v) => !v)}
                    className={`px-2.5 py-1 rounded-lg border font-bold transition-colors cursor-pointer ${
                      showFingers
                        ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                        : 'bg-[#0F1420] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    左手指番号: {showFingers ? 'ON' : 'OFF'}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* 譜面本体 */}
          {scoreViewMode === 'highway' ? (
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
          ) : (
            <SheetMusicViewer
              mode={scoreViewMode}
              notes={lesson.notes}
              chords={lesson.chords}
              preferFlats={lesson.preferFlats}
              currentBeat={currentBeat}
              totalBeats={lesson.totalBeats}
              isPlaying={isPlaying}
              noteStates={noteStates}
              lastJudgment={lastJudgment}
              combo={combo}
              showNoteNames={showNoteNames}
              showFingers={showFingers}
              onPreviewNote={handlePreviewNote}
            />
          )}

          {/* ======== 4. DAWスタイル・トランスポート＆バンドミキサー ======== */}
          <div className="rounded-2xl bg-[#101521] border border-white/10 p-3 sm:p-3.5 space-y-2.5">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
              {/* 左：再生・リセット・ループ・速さ */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm shadow-lg shadow-cyan-500/25 transition-all cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isPlaying ? '停止' : 'スタート'}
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
                  className={`flex items-center gap-1 px-3 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    loopEnabled
                      ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" />
                  ループ
                </button>

                <div className="flex items-center gap-2 bg-slate-900/70 px-3 py-2 rounded-xl border border-white/10">
                  <span className="text-[11px] font-mono text-slate-400">速さ</span>
                  <input
                    type="range"
                    min={50}
                    max={100}
                    step={5}
                    value={tempoPercent}
                    onChange={(e) => setTempoPercent(Number(e.target.value))}
                    className="w-20 accent-cyan-400 cursor-pointer"
                  />
                  <span className="text-xs font-mono font-bold text-cyan-300 w-9 text-right">
                    {tempoPercent}%
                  </span>
                </div>
              </div>

              {/* 中央：モード切替 */}
              <div className="grid grid-cols-3 sm:flex items-center gap-1 p-1 rounded-xl bg-[#080B12] border border-white/10">
                <button
                  type="button"
                  onClick={() => handleSwitchMode('demo')}
                  className={`flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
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
                  className={`flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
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
                  className={`flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    practiceMode === 'keyboard'
                      ? 'bg-purple-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Keyboard className="w-3.5 h-3.5 shrink-0" />
                  タッチ試奏
                </button>
              </div>

              {/* 右：バンド・ミキサー（リードギター＆コード / ドラム / ガイドベース） */}
              <div className="flex flex-wrap items-center gap-1.5">
                {hasBandGuitar && (
                  <button
                    type="button"
                    onClick={() => setGuitarEnabled((v) => !v)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                      guitarEnabled
                        ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                        : 'bg-slate-900/40 border-white/5 text-slate-500'
                    }`}
                    title="リードギター＆コードバッキングのON/OFF"
                  >
                    <Guitar className="w-3.5 h-3.5" />
                    ギター
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setDrumsEnabled((v) => !v)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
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
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                    guideBassEnabled
                      ? 'bg-white/10 border-white/20 text-white'
                      : 'bg-slate-900/40 border-white/5 text-slate-500'
                  }`}
                >
                  {guideBassEnabled ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                  ガイド音
                </button>
              </div>
            </div>

            {/* モード別 1行ステータスバー */}
            {practiceMode === 'demo' && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-400/20 text-xs">
                <span className="text-cyan-100">
                  <strong className="text-cyan-300">お手本モード</strong>：まずはギター＆ドラムとのバンドサウンドを聴いて曲を掴みましょう（クリアには「マイク判定」が必要）。
                </span>
                <button
                  type="button"
                  onClick={() => handleSwitchMode('mic')}
                  className="px-3 py-1 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs cursor-pointer shrink-0 flex items-center gap-1"
                >
                  <Mic className="w-3.5 h-3.5" />
                  マイク判定へ
                </button>
              </div>
            )}

            {practiceMode === 'mic' && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-xs">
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
                  <span className="text-[11px] text-slate-400 hidden md:inline">
                    イヤホン併用でギター伴奏と干渉せず判定精度◎
                  </span>
                </div>
              </div>
            )}

            {micError && (
              <div className="px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-400/30 text-xs text-rose-200">
                {micError}
              </div>
            )}

            {practiceMode === 'keyboard' && (
              <div className="space-y-2">
                <div className="grid grid-cols-4 gap-2">
                  {([4, 3, 2, 1] as BassStringNumber[]).map((s) => {
                    const meta = BASS_STRINGS[s];
                    return (
                      <button
                        key={s}
                        type="button"
                        onPointerDown={() => handleManualPluck(s)}
                        className="py-2.5 rounded-xl font-mono font-black text-xs sm:text-sm border active:scale-95 transition-transform cursor-pointer select-none touch-manipulation"
                        style={{
                          backgroundColor: `${meta.color}22`,
                          borderColor: `${meta.color}88`,
                          color: meta.color,
                        }}
                      >
                        {s}弦 {meta.name}
                        <span className="hidden sm:inline text-[10px] opacity-75 ml-1.5 font-sans">
                          [{meta.keyHint}]
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-400/20 text-[11px] text-purple-200">
                  <span>練習専用（PCキー A/S/D/F/Space 対応・クリアにはマイク判定が必要）</span>
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('mic')}
                    className="px-2.5 py-0.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black cursor-pointer"
                  >
                    マイク判定へ
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ======== 5. 整理されたセッション解説＆読譜・演奏ガイド ======== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* 左：曲の意図＆コード進行＆コーチ導入 */}
        <div className="lg:col-span-7 rounded-2xl bg-[#0F1420] border border-white/10 p-4 space-y-3">
          {lesson.songConcept && (
            <div className="p-3 rounded-xl bg-gradient-to-r from-cyan-500/10 via-slate-900/80 to-amber-500/10 border border-cyan-400/25">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span className="text-[11px] font-mono font-bold text-cyan-300 flex items-center gap-1.5">
                  <Music className="w-3.5 h-3.5" />
                  セッションの意図＆バンド構成
                </span>
                {chordProgressionSummary.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    {chordProgressionSummary.map((sym, idx) => (
                      <React.Fragment key={`${sym}-${idx}`}>
                        <span className="px-1.5 py-0.5 rounded bg-slate-950/90 border border-cyan-400/30 font-mono text-[10px] font-bold text-cyan-200">
                          {sym}
                        </span>
                        {idx < chordProgressionSummary.length - 1 && (
                          <span className="text-slate-600 text-[10px]">→</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">
                {lesson.songConcept}
              </p>
            </div>
          )}

          {lesson.readingGuide && (
            <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-400/25 space-y-1.5">
              <div className="text-xs font-bold text-purple-200 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-purple-300" />
                {lesson.readingGuide.title}
              </div>
              <ul className="space-y-1 text-xs text-slate-200">
                {lesson.readingGuide.points.map((pt, idx) => (
                  <li key={idx} className="leading-relaxed">
                    • {pt}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{lesson.coachIntro}</p>
        </div>

        {/* 右：演奏のコツ */}
        <div className="lg:col-span-5 rounded-2xl bg-[#0F1420] border border-white/10 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <Lightbulb className="w-4 h-4" />
            演奏＆上達のポイント
          </div>
          <div className="space-y-2">
            {lesson.tips.map((tip, idx) => (
              <div
                key={idx}
                className="text-xs text-slate-300 bg-slate-900/70 border border-white/5 rounded-xl px-3 py-2 leading-relaxed"
              >
                • {tip}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ======== 結果モーダル ======== */}
      {resultModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div
            className={`w-full max-w-md rounded-3xl bg-[#101522] border p-6 text-center shadow-2xl ${
              resultModal.status === 'cleared'
                ? 'border-cyan-400/35'
                : resultModal.status === 'failed'
                  ? 'border-amber-400/35'
                  : 'border-white/15'
            }`}
          >
            {resultModal.status === 'cleared' && (
              <>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-mono text-xs font-bold mb-3">
                  STAGE CLEAR!
                </div>
                <h3 className="text-2xl font-black text-white mb-1">{lesson.title}</h3>
                <p className="text-xs text-slate-400 mb-5">
                  ナイスセッション！ギター＆ドラムと最高のグルーヴでした！
                </p>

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
                    もう一度弾く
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
              </>
            )}

            {resultModal.status === 'demo-finished' && (
              <>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-mono text-xs font-bold mb-3">
                  DEMO FINISHED
                </div>
                <h3 className="text-xl font-black text-white mb-2">お手本の再生が完了しました</h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  ギターとドラムの雰囲気は掴めましたか？
                  <br />
                  クリアするには<strong className="text-emerald-300">「マイク判定」モード</strong>
                  に切り替えて実機で演奏してください！
                </p>
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-xs text-emerald-200 mb-5">
                  クリア条件：マイク判定で正答率 <strong>{MIN_CLEAR_ACCURACY}%</strong> 以上
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={resetRun}
                    className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm cursor-pointer"
                  >
                    もう一度聴く
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('mic')}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-sm shadow-lg shadow-emerald-400/25 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Mic className="w-4 h-4" />
                    マイク判定で挑戦
                  </button>
                </div>
              </>
            )}

            {resultModal.status === 'keyboard-finished' && (
              <>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-purple-300 font-mono text-xs font-bold mb-3">
                  PRACTICE COMPLETE
                </div>
                <h3 className="text-xl font-black text-white mb-1">タッチ試奏完了（クリア対象外）</h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  リズムの確認お疲れさまです！ステージクリアとXP獲得には
                  <strong className="text-emerald-300">「マイク判定」</strong>での実機演奏が必要です。
                </p>
                <div className="grid grid-cols-2 gap-2 mb-5">
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10">
                    <div className="text-[10px] font-mono text-slate-400">ACCURACY</div>
                    <div className="text-lg font-mono font-black text-white">
                      {resultModal.accuracy}%
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10">
                    <div className="text-[10px] font-mono text-slate-400">SCORE</div>
                    <div className="text-lg font-mono font-black text-purple-300">
                      {resultModal.score}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={resetRun}
                    className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm cursor-pointer"
                  >
                    もう一度試奏
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('mic')}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-sm shadow-lg shadow-emerald-400/25 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Mic className="w-4 h-4" />
                    マイク判定で挑戦
                  </button>
                </div>
              </>
            )}

            {resultModal.status === 'failed' && (
              <>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 font-mono text-xs font-bold mb-3">
                  TRY AGAIN
                </div>
                <h3 className="text-xl font-black text-white mb-1">あと少し！クリア未達成</h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  クリアにはマイク判定で正答率 <strong>{MIN_CLEAR_ACCURACY}%以上</strong> が必要です。
                  速さを75〜80%に落としたり、感度を調整して再挑戦しよう！
                </p>
                <div className="grid grid-cols-3 gap-2 mb-5">
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10">
                    <div className="text-[10px] font-mono text-slate-400">ACCURACY</div>
                    <div className="text-lg font-mono font-black text-amber-300">
                      {resultModal.accuracy}%
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10">
                    <div className="text-[10px] font-mono text-slate-400">TARGET</div>
                    <div className="text-lg font-mono font-black text-emerald-300">
                      {MIN_CLEAR_ACCURACY}%
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-white/10">
                    <div className="text-[10px] font-mono text-slate-400">SCORE</div>
                    <div className="text-lg font-mono font-black text-white">
                      {resultModal.score}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSwitchMode('demo')}
                    className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm cursor-pointer"
                  >
                    お手本を確認
                  </button>
                  <button
                    type="button"
                    onClick={resetRun}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-sm shadow-lg shadow-emerald-400/25 cursor-pointer"
                  >
                    もう一度挑戦
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
