import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Eye,
  EyeOff,
  Gauge,
  Mic,
  MicOff,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Sliders,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  BassFinish,
  BassStringNumber,
  CameraPreset,
  GeneratedSession,
  JudgmentType,
  PickguardStyle,
  PitchReading,
  PracticePlayMode,
} from '../types/bass';
import {
  KEY_OPTIONS,
  matchBassPitch,
  stringFretToMidi,
} from '../utils/music';
import { ensureAudioReady, getAudioContext } from '../audio/AudioManager';
import { playBassNote, playMetronomeClick, playSuccessChime } from '../audio/BassSynth';
import { playChordBacking } from '../audio/ChordBackingSynth';
import { scheduleDrumSixteenthStep } from '../audio/DrumSynth';
import { sharedPitchDetector } from '../audio/PitchDetector';
import { Bass3D, type ActiveFretHighlight } from './Bass3D';
import { RhythmHighway, type NoteHitState } from './RhythmHighway';

interface PracticeStudioProps {
  session: GeneratedSession;
  currentKeyPc?: number;
  onChangeKeyPc?: (pc: number) => void;
  finish: BassFinish;
  pickguard: PickguardStyle;
  micSensitivity: number;
  latencyOffsetMs: number;
  onUpdateAudioSettings: (patch: { micSensitivity?: number; latencyOffsetMs?: number }) => void;
  onCompleteSession: (result: {
    accuracy: number;
    bpm: number;
    score: number;
    perfectCount: number;
    goodCount: number;
    missCount: number;
    maxCombo: number;
  }) => { xpGained: number; stars: 1 | 2 | 3 };
  onBack: () => void;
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

interface RunSummary {
  accuracy: number;
  bpm: number;
  score: number;
  perfectCount: number;
  goodCount: number;
  missCount: number;
  maxCombo: number;
  xpGained: number;
  stars: 1 | 2 | 3;
}

export const PracticeStudio: React.FC<PracticeStudioProps> = ({
  session,
  currentKeyPc,
  onChangeKeyPc,
  finish,
  pickguard,
  micSensitivity,
  latencyOffsetMs,
  onUpdateAudioSettings,
  onCompleteSession,
  onBack,
}) => {
  const [playMode, setPlayMode] = useState<PracticePlayMode>('session');
  const [isPlaying, setIsPlaying] = useState(false);
  const [countInBeat, setCountInBeat] = useState<number | null>(null);
  const [currentBeat, setCurrentBeat] = useState(0);
  const [bpm, setBpm] = useState(session.bpm);
  const [autoTempoUp, setAutoTempoUp] = useState(false);

  // パート別ミキサー
  const [drumVol, setDrumVol] = useState(0.85);
  const [chordVol, setChordVol] = useState(0.7);
  const [guideVol, setGuideVol] = useState(0.65);

  // A-B ループ（小節単位・0始まり）
  const totalBars = Math.max(1, Math.ceil(session.totalBeats / 4));
  const [loopEnabled, setLoopEnabled] = useState(false);
  const [loopStartBar, setLoopStartBar] = useState(0);
  const [loopEndBar, setLoopEndBar] = useState(totalBars);

  // 3D表示・カメラ
  const [show3D, setShow3D] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>(session.defaultCamera);
  const [showMixer, setShowMixer] = useState(false);

  // マイク状態
  const [micOn, setMicOn] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [pitchReading, setPitchReading] = useState<PitchReading>(EMPTY_READING);

  // 判定状態
  const [noteStates, setNoteStates] = useState<Record<string, NoteHitState>>({});
  const [combo, setCombo] = useState(0);
  const [lastJudgment, setLastJudgment] = useState<{
    type: JudgmentType;
    id: number;
    detail?: string;
  } | null>(null);
  const [isWaitingForNote, setIsWaitingForNote] = useState(false);
  const [vibratingStrings, setVibratingStrings] = useState<Partial<Record<BassStringNumber, number>>>(
    {}
  );
  const [runSummary, setRunSummary] = useState<RunSummary | null>(null);

  // 内部再生Ref群
  const rafRef = useRef<number | null>(null);
  const isPlayingRef = useRef(false);
  const startAudioTimeRef = useRef(0);
  const currentBeatRef = useRef(0);
  const lastScheduledStepRef = useRef(-1);
  const scheduledNoteIdsRef = useRef<Set<string>>(new Set());
  const scheduledChordBeatsRef = useRef<Set<number>>(new Set());
  const noteStatesRef = useRef<Record<string, NoteHitState>>({});
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const scoreRef = useRef(0);
  const judgeIdRef = useRef(0);
  const lastHitTimeRef = useRef(0);
  const lastMatchedNoteIdRef = useRef<string | null>(null);
  const waitHoldFramesRef = useRef(0);
  const waitCooldownUntilRef = useRef(0);

  // 最新設定をRef同期
  const bpmRef = useRef(bpm);
  bpmRef.current = bpm;
  const playModeRef = useRef(playMode);
  playModeRef.current = playMode;
  const micOnRef = useRef(micOn);
  micOnRef.current = micOn;
  const micSensRef = useRef(micSensitivity);
  micSensRef.current = micSensitivity;
  const latencyRef = useRef(latencyOffsetMs);
  latencyRef.current = latencyOffsetMs;
  const drumVolRef = useRef(drumVol);
  drumVolRef.current = drumVol;
  const chordVolRef = useRef(chordVol);
  chordVolRef.current = chordVol;
  const guideVolRef = useRef(guideVol);
  guideVolRef.current = guideVol;
  const loopEnabledRef = useRef(loopEnabled);
  loopEnabledRef.current = loopEnabled;
  const loopStartBarRef = useRef(loopStartBar);
  loopStartBarRef.current = loopStartBar;
  const loopEndBarRef = useRef(loopEndBar);
  loopEndBarRef.current = loopEndBar;
  const autoTempoUpRef = useRef(autoTempoUp);
  autoTempoUpRef.current = autoTempoUp;

  // セッション変更・移調時のリセット
  useEffect(() => {
    stopPlayback();
    setBpm(session.bpm);
    setLoopStartBar(0);
    setLoopEndBar(Math.max(1, Math.ceil(session.totalBeats / 4)));
    setCameraPreset(session.defaultCamera);
    setRunSummary(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.id, session.keyLabel]);

  // アンマウント時の後始末
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      sharedPitchDetector.stop();
    };
  }, []);

  // アイドル時でもマイクがONならレベルと音名を表示
  useEffect(() => {
    if (!micOn || isPlaying) return;
    let id = 0;
    const poll = () => {
      setPitchReading(sharedPitchDetector.read(micSensRef.current));
      id = requestAnimationFrame(poll);
    };
    id = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(id);
  }, [micOn, isPlaying]);

  const pulseString = useCallback((s: BassStringNumber, strength = 1.0) => {
    setVibratingStrings((prev) => ({ ...prev, [s]: strength }));
    window.setTimeout(() => {
      setVibratingStrings((prev) => ({ ...prev, [s]: 0 }));
    }, 260);
  }, []);

  const ensureMicStarted = useCallback(async (): Promise<boolean> => {
    setMicError(null);
    if (sharedPitchDetector.isActive()) {
      setMicOn(true);
      return true;
    }
    try {
      await sharedPitchDetector.start();
      setMicOn(true);
      return true;
    } catch {
      setMicError(
        'マイクが許可されませんでした。ブラウザのマイク権限を許可するか、「ガイド練習」モードでご利用ください。'
      );
      setMicOn(false);
      return false;
    }
  }, []);

  const toggleMic = useCallback(async () => {
    if (micOn) {
      sharedPitchDetector.stop();
      setMicOn(false);
      setPitchReading(EMPTY_READING);
    } else {
      await ensureMicStarted();
    }
  }, [micOn, ensureMicStarted]);

  const resetProgressState = useCallback((startBeat = 0) => {
    currentBeatRef.current = startBeat;
    setCurrentBeat(startBeat);
    noteStatesRef.current = {};
    setNoteStates({});
    scheduledNoteIdsRef.current.clear();
    scheduledChordBeatsRef.current.clear();
    lastScheduledStepRef.current = Math.floor(startBeat * 4) - 1;
    comboRef.current = 0;
    maxComboRef.current = 0;
    scoreRef.current = 0;
    setCombo(0);
    setLastJudgment(null);
    setIsWaitingForNote(false);
    waitHoldFramesRef.current = 0;
    lastMatchedNoteIdRef.current = null;
  }, []);

  const stopPlayback = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    setCountInBeat(null);
    setIsWaitingForNote(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const recordJudgment = useCallback(
    (noteId: string, type: JudgmentType, detail?: string, stringNum?: BassStringNumber) => {
      noteStatesRef.current = {
        ...noteStatesRef.current,
        [noteId]: { status: type === 'MISS' ? 'miss' : 'hit', judgment: type },
      };
      setNoteStates(noteStatesRef.current);

      if (type === 'MISS') {
        comboRef.current = 0;
      } else {
        comboRef.current += 1;
        if (comboRef.current > maxComboRef.current) maxComboRef.current = comboRef.current;
        scoreRef.current += type === 'PERFECT' ? 100 : 70;
        if (stringNum) pulseString(stringNum, 1.0);
      }

      setCombo(comboRef.current);
      judgeIdRef.current += 1;
      setLastJudgment({ type, id: judgeIdRef.current, detail });
    },
    [pulseString]
  );

  const finishRun = useCallback(() => {
    stopPlayback();

    const startBeat = loopEnabledRef.current ? loopStartBarRef.current * 4 : 0;
    const endBeat = loopEnabledRef.current ? loopEndBarRef.current * 4 : session.totalBeats;
    const targetNotes = session.notes.filter((n) => n.beat >= startBeat && n.beat < endBeat);

    if (playModeRef.current === 'guide' || targetNotes.length === 0) {
      return;
    }

    let perfectCount = 0;
    let goodCount = 0;
    let missCount = 0;

    for (const n of targetNotes) {
      const st = noteStatesRef.current[n.id];
      if (st?.judgment === 'PERFECT') perfectCount++;
      else if (st?.judgment === 'GOOD') goodCount++;
      else missCount++;
    }

    const accuracy = Math.round(((perfectCount + goodCount * 0.75) / targetNotes.length) * 100);
    const { xpGained, stars } = onCompleteSession({
      accuracy,
      bpm: bpmRef.current,
      score: scoreRef.current,
      perfectCount,
      goodCount,
      missCount,
      maxCombo: maxComboRef.current,
    });

    playSuccessChime(accuracy >= 75);
    setRunSummary({
      accuracy,
      bpm: bpmRef.current,
      score: scoreRef.current,
      perfectCount,
      goodCount,
      missCount,
      maxCombo: maxComboRef.current,
      xpGained,
      stars,
    });
  }, [onCompleteSession, session.notes, session.totalBeats, stopPlayback]);

  const startPlayback = useCallback(
    async (customBpm?: number) => {
      const ctx = await ensureAudioReady();
      setRunSummary(null);

      // セッション／ウェイトモードはマイクを自動起動
      if (playModeRef.current !== 'guide') {
        const ok = await ensureMicStarted();
        if (!ok) return;
      }

      const activeBpm = customBpm ?? bpmRef.current;
      if (customBpm !== undefined) {
        setBpm(customBpm);
        bpmRef.current = customBpm;
      }

      const startBeat = loopEnabledRef.current ? loopStartBarRef.current * 4 : 0;
      resetProgressState(startBeat);
      isPlayingRef.current = true;
      setIsPlaying(true);

      // ウェイトモードはカウントインなしで即待機開始
      if (playModeRef.current === 'wait') {
        const firstNote = session.notes.find((n) => n.beat >= startBeat);
        const initialBeat = firstNote ? firstNote.beat : startBeat;
        currentBeatRef.current = initialBeat;
        setCurrentBeat(initialBeat);
        setIsWaitingForNote(true);
        startAudioTimeRef.current = ctx.currentTime;

        const waitLoop = () => {
          if (!isPlayingRef.current) return;
          const nowMs = performance.now();
          const reading = sharedPitchDetector.read(micSensRef.current);
          setPitchReading(reading);

          const endBeat = loopEnabledRef.current ? loopEndBarRef.current * 4 : session.totalBeats;
          const pendingNotes = session.notes.filter(
            (n) => n.beat >= startBeat && n.beat < endBeat && !noteStatesRef.current[n.id]
          );

          if (pendingNotes.length === 0) {
            if (loopEnabledRef.current) {
              resetProgressState(startBeat);
              const first = session.notes.find((n) => n.beat >= startBeat);
              currentBeatRef.current = first ? first.beat : startBeat;
              setCurrentBeat(currentBeatRef.current);
              setIsWaitingForNote(true);
            } else {
              finishRun();
              return;
            }
          } else {
            const target = pendingNotes[0];
            currentBeatRef.current = target.beat;
            setCurrentBeat(target.beat);
            setIsWaitingForNote(true);

            const targetMidi = stringFretToMidi(target.string, target.fret);
            const isPerc = target.technique === 'mute' || target.technique === 'ghost';

            if (nowMs >= waitCooldownUntilRef.current) {
              const matched = isPerc
                ? reading.rms > micSensRef.current * 1.4
                : matchBassPitch(reading, targetMidi, 55).matched;

              if (matched) {
                waitHoldFramesRef.current += 1;
                if (waitHoldFramesRef.current >= 2) {
                  waitHoldFramesRef.current = 0;
                  waitCooldownUntilRef.current = nowMs + 220;
                  recordJudgment(
                    target.id,
                    'PERFECT',
                    `${target.string}弦${target.fret}F`,
                    target.string
                  );
                  if (guideVolRef.current > 0.05) {
                    playBassNote(target.string, target.fret, {
                      volume: guideVolRef.current * 0.45,
                      durationSec: 0.35,
                    });
                  }
                  const nextTarget = pendingNotes[1];
                  if (nextTarget) {
                    currentBeatRef.current = nextTarget.beat;
                    setCurrentBeat(nextTarget.beat);
                  }
                }
              } else {
                waitHoldFramesRef.current = 0;
              }
            }
          }

          rafRef.current = requestAnimationFrame(waitLoop);
        };

        rafRef.current = requestAnimationFrame(waitLoop);
        return;
      }

      // セッション＆ガイドモード：4拍カウントイン
      const secPerBeat = 60 / activeBpm;
      const countInStart = ctx.currentTime + 0.08;
      for (let i = 0; i < 4; i++) {
        playMetronomeClick(i === 0, countInStart + i * secPerBeat, 0.32);
      }

      const musicStartTime = countInStart + 4 * secPerBeat;
      startAudioTimeRef.current = musicStartTime - startBeat * secPerBeat;

      const tick = () => {
        if (!isPlayingRef.current) return;
        const audioCtx = getAudioContext();
        const now = audioCtx.currentTime;
        const spb = 60 / bpmRef.current;

        const loopStart = loopEnabledRef.current ? loopStartBarRef.current * 4 : 0;
        const loopEnd = loopEnabledRef.current ? loopEndBarRef.current * 4 : session.totalBeats;

        // カウントイン表示
        if (now < musicStartTime) {
          const ci = Math.min(4, Math.max(1, Math.floor((now - countInStart) / spb) + 1));
          setCountInBeat(ci);
          const preBeat = loopStart - (musicStartTime - now) / spb;
          currentBeatRef.current = preBeat;
          setCurrentBeat(preBeat);
          rafRef.current = requestAnimationFrame(tick);
          return;
        }
        setCountInBeat(null);

        let beat = (now - startAudioTimeRef.current) / spb;

        // ループ終端 or 曲終了チェック
        if (beat >= loopEnd) {
          if (loopEnabledRef.current) {
            // オートテンポアップ判定（マイク判定ONかつ精度90%以上）
            if (autoTempoUpRef.current && playModeRef.current === 'session') {
              const rangeNotes = session.notes.filter(
                (n) => n.beat >= loopStart && n.beat < loopEnd
              );
              const hits = rangeNotes.filter(
                (n) => noteStatesRef.current[n.id]?.status === 'hit'
              ).length;
              if (rangeNotes.length > 0 && hits / rangeNotes.length >= 0.9) {
                const nextBpm = Math.min(180, bpmRef.current + 5);
                bpmRef.current = nextBpm;
                setBpm(nextBpm);
                playSuccessChime(false);
              }
            }
            const nextSpb = 60 / bpmRef.current;
            startAudioTimeRef.current = now - loopStart * nextSpb;
            resetProgressState(loopStart);
            beat = loopStart;
          } else {
            finishRun();
            return;
          }
        }

        currentBeatRef.current = beat;
        setCurrentBeat(beat);

        // 先読みスケジューリング（120ms先まで音飛びゼロでスケジュール）
        const lookaheadBeats = 0.14 / spb;
        const scheduleUntilBeat = Math.min(loopEnd, beat + lookaheadBeats);

        // 1. ドラム（16分ステップ）
        if (drumVolRef.current > 0.02) {
          const maxStep = Math.floor(scheduleUntilBeat * 4);
          for (let step = lastScheduledStepRef.current + 1; step <= maxStep; step++) {
            const stepBeat = step / 4;
            if (stepBeat < loopStart || stepBeat >= loopEnd) continue;
            const when = startAudioTimeRef.current + stepBeat * spb;
            if (when >= now - 0.05) {
              scheduleDrumSixteenthStep(session.groove, step, when, drumVolRef.current * 0.85);
            }
          }
          if (maxStep > lastScheduledStepRef.current) {
            lastScheduledStepRef.current = maxStep;
          }
        }

        // 2. クリーン・コード伴奏
        if (chordVolRef.current > 0.02) {
          for (const chord of session.chords) {
            if (chord.beat < loopStart || chord.beat >= loopEnd) continue;
            if (
              chord.beat <= scheduleUntilBeat &&
              !scheduledChordBeatsRef.current.has(chord.beat)
            ) {
              scheduledChordBeatsRef.current.add(chord.beat);
              const when = startAudioTimeRef.current + chord.beat * spb;
              if (when >= now - 0.05) {
                playChordBacking(chord.notes, {
                  when,
                  durationSec: chord.duration * spb * 0.92,
                  volume: chordVolRef.current * 0.28,
                  style: chord.style,
                });
              }
            }
          }
        }

        // 3. ガイドベース（お手本音）
        for (const note of session.notes) {
          if (note.beat < loopStart || note.beat >= loopEnd) continue;
          if (note.beat <= scheduleUntilBeat && !scheduledNoteIdsRef.current.has(note.id)) {
            scheduledNoteIdsRef.current.add(note.id);
            const when = startAudioTimeRef.current + note.beat * spb;
            if (when >= now - 0.05) {
              if (guideVolRef.current > 0.02) {
                playBassNote(note.string, note.fret, {
                  when,
                  durationSec: Math.max(0.14, note.duration * spb * 0.88),
                  volume: guideVolRef.current * 0.56,
                  technique: note.technique,
                });
              }
              if (playModeRef.current === 'guide') {
                const delayMs = Math.max(0, (when - now) * 1000);
                window.setTimeout(() => pulseString(note.string, 0.8), delayMs);
              }
            }
          }
        }

        // 4. リアルタイム・マイク演奏判定（セッションモード）
        if (playModeRef.current === 'session' && micOnRef.current) {
          const reading = sharedPitchDetector.read(micSensRef.current);
          setPitchReading(reading);

          // レイテンシ補正後の現在拍
          const judgedBeat = beat - latencyRef.current / 1000 / spb;
          const perfectWindowBeats = 0.13 / spb;
          const goodWindowBeats = 0.24 / spb;

          // 未判定ノーツのMISS処理（判定ウィンドウを過ぎたもの）
          for (const note of session.notes) {
            if (note.beat < loopStart || note.beat >= loopEnd) continue;
            if (noteStatesRef.current[note.id]) continue;
            if (judgedBeat - note.beat > goodWindowBeats) {
              recordJudgment(note.id, 'MISS');
            }
          }

          // 判定ウィンドウ内の最寄り未判定ノーツを照合
          const candidate = session.notes.find(
            (n) =>
              n.beat >= loopStart &&
              n.beat < loopEnd &&
              !noteStatesRef.current[n.id] &&
              Math.abs(n.beat - judgedBeat) <= goodWindowBeats
          );

          if (candidate) {
            const targetMidi = stringFretToMidi(candidate.string, candidate.fret);
            const isPerc = candidate.technique === 'mute' || candidate.technique === 'ghost';
            const nowMs = performance.now();
            const isSameNoteAsLast = lastMatchedNoteIdRef.current === candidate.id;

            // 同音連続弾きでも誤爆しない最小クールダウン
            const canTrigger =
              !isSameNoteAsLast &&
              (nowMs - lastHitTimeRef.current > 110 || reading.attack > micSensRef.current * 0.4);

            if (canTrigger) {
              const matched = isPerc
                ? reading.rms > micSensRef.current * 1.4
                : matchBassPitch(reading, targetMidi, 55).matched;

              if (matched) {
                const diffBeats = Math.abs(candidate.beat - judgedBeat);
                const type: JudgmentType =
                  diffBeats <= perfectWindowBeats ? 'PERFECT' : 'GOOD';
                lastHitTimeRef.current = nowMs;
                lastMatchedNoteIdRef.current = candidate.id;
                recordJudgment(
                  candidate.id,
                  type,
                  `${candidate.string}弦${candidate.fret}F`,
                  candidate.string
                );
              }
            }
          }
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [
      ensureMicStarted,
      finishRun,
      pulseString,
      recordJudgment,
      resetProgressState,
      session.chords,
      session.groove,
      session.notes,
      session.totalBeats,
    ]
  );

  // スペースキーで再生/停止（ベースを抱えたまま操作しやすい）
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        if (isPlayingRef.current) stopPlayback();
        else void startPlayback();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [startPlayback, stopPlayback]);

  // 3Dベース上のリアルタイムハイライト計算
  const highlights: ActiveFretHighlight[] = useMemo(() => {
    const upcoming = session.notes.filter((n) => {
      const st = noteStates[n.id];
      if (st?.status === 'hit' || st?.status === 'miss') return false;
      return n.beat >= currentBeat - 0.3;
    });

    const list: ActiveFretHighlight[] = [];
    const cur = upcoming[0];
    const next = upcoming[1];
    if (cur) {
      list.push({
        string: cur.string,
        fret: cur.fret,
        finger: cur.finger,
        isCurrent: true,
      });
    }
    if (next && (next.string !== cur?.string || next.fret !== cur?.fret)) {
      list.push({
        string: next.string,
        fret: next.fret,
        finger: next.finger,
        isCurrent: false,
      });
    }
    return list;
  }, [session.notes, noteStates, currentBeat]);

  const activeChord = useMemo(() => {
    return (
      session.chords.find(
        (c) => currentBeat >= c.beat && currentBeat < c.beat + c.duration
      ) ?? session.chords[0]
    );
  }, [session.chords, currentBeat]);

  const handle3DFretClick = useCallback(
    (s: BassStringNumber, f: number) => {
      void ensureAudioReady().then(() => {
        playBassNote(s, f, { durationSec: 0.65, volume: 0.6 });
        pulseString(s, 0.9);
      });
    },
    [pulseString]
  );

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* トップバー：戻る・タイトル・移調キー・マイクモニター */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#111623] border border-white/10 p-3 sm:p-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              stopPlayback();
              onBack();
            }}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer shrink-0"
            title="一覧へ戻る"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-black text-white truncate">
                {session.title}
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-cyan-400/15 border border-cyan-400/35 text-cyan-300 font-mono text-xs font-bold">
                {session.keyLabel}
              </span>
              {activeChord && (
                <span className="px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/35 text-amber-300 font-mono text-xs font-bold">
                  Chord: {activeChord.symbol}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5 truncate">{session.quickHint}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 12キー移調セレクター */}
          {!session.isMidiImport && onChangeKeyPc && currentKeyPc !== undefined && (
            <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-300">
              <span className="text-slate-400 font-bold">Key</span>
              <select
                value={currentKeyPc}
                onChange={(e) => onChangeKeyPc(Number(e.target.value))}
                className="bg-transparent font-mono font-bold text-cyan-300 focus:outline-none cursor-pointer"
              >
                {KEY_OPTIONS.map((k) => (
                  <option key={k.pc} value={k.pc} className="bg-slate-900 text-white">
                    {k.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          {/* リアルタイムマイク入力モニター */}
          <button
            type="button"
            onClick={() => void toggleMic()}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              micOn
                ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                : 'bg-slate-900 border-white/10 text-slate-300 hover:border-white/25'
            }`}
          >
            {micOn ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
            <span>
              {micOn
                ? pitchReading.noteName
                  ? `${pitchReading.noteName} (${Math.round(pitchReading.frequency ?? 0)}Hz)`
                  : 'マイク監視中'
                : 'マイクOFF'}
            </span>
            {micOn && (
              <span className="w-10 h-1.5 rounded-full bg-slate-800 overflow-hidden inline-block">
                <span
                  className="block h-full bg-emerald-400 transition-all duration-75"
                  style={{ width: `${Math.min(100, pitchReading.rms * 700)}%` }}
                />
              </span>
            )}
          </button>
        </div>
      </div>

      {micError && (
        <div className="px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200">
          {micError}
        </div>
      )}

      {/* 3D Fender Jazz Bass ビュー */}
      {show3D && (
        <div className="relative h-56 sm:h-72 rounded-2xl overflow-hidden border border-white/10 bg-[#090C14]">
          <Bass3D
            finish={finish}
            pickguard={pickguard}
            cameraPreset={cameraPreset}
            highlights={highlights}
            vibratingStrings={vibratingStrings}
            onFretClick={handle3DFretClick}
          />

          {/* カウントイン大型オーバーレイ */}
          {countInBeat !== null && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30">
              <div className="text-7xl sm:text-8xl font-mono font-black text-cyan-300 drop-shadow-[0_0_24px_rgba(56,189,248,0.8)] animate-pulse">
                {countInBeat}
              </div>
            </div>
          )}

          {/* 3Dカメラ切替ミニバー */}
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1 bg-slate-950/80 backdrop-blur rounded-xl p-1 border border-white/10">
            {(
              [
                ['neck', 'ネック拡大'],
                ['player', 'プレイヤー視点'],
                ['full', '全体'],
              ] as [CameraPreset, string][]
            ).map(([preset, label]) => (
              <button
                key={preset}
                type="button"
                onClick={() => setCameraPreset(preset)}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                  cameraPreset === preset
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShow3D(false)}
            className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-white/10 text-[11px] text-slate-300 hover:text-white cursor-pointer"
          >
            <EyeOff className="w-3.5 h-3.5" />
            3Dを隠す
          </button>
        </div>
      )}

      {/* リズムハイウェイ（インタラクティブTAB） */}
      <RhythmHighway
        notes={session.notes}
        chords={session.chords}
        currentBeat={currentBeat}
        totalBeats={session.totalBeats}
        noteStates={noteStates}
        lastJudgment={lastJudgment}
        combo={combo}
        isWaitingForNote={isWaitingForNote}
        loopRange={loopEnabled ? [loopStartBar * 4, loopEndBar * 4] : null}
        onStringTap={(s) => handle3DFretClick(s, 0)}
      />

      {/* メイン操作＆練習アシストバー */}
      <div className="rounded-2xl bg-[#111623] border border-white/10 p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* 再生・停止・リスタート */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (isPlaying) stopPlayback();
                else void startPlayback();
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-sm transition-all cursor-pointer shadow-lg ${
                isPlaying
                  ? 'bg-rose-500 hover:bg-rose-400 text-white shadow-rose-500/25'
                  : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-cyan-400/25'
              }`}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? '停止 (Space)' : 'スタート (Space)'}
            </button>

            <button
              type="button"
              onClick={() => {
                stopPlayback();
                resetProgressState(loopEnabled ? loopStartBar * 4 : 0);
                setRunSummary(null);
              }}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              title="最初に戻す"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {!show3D && (
              <button
                type="button"
                onClick={() => setShow3D(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                3D表示
              </button>
            )}
          </div>

          {/* 練習モード切替（セッション / ウェイト / ガイド） */}
          <div className="flex items-center rounded-xl bg-slate-950 p-1 border border-white/10">
            {(
              [
                ['session', 'セッション判定'],
                ['wait', 'ウェイト(待機)'],
                ['guide', 'ガイド再生'],
              ] as [PracticePlayMode, string][]
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  stopPlayback();
                  setPlayMode(m);
                  if (m === 'session' && guideVol > 0.5) setGuideVol(0.35);
                  if (m === 'guide' && guideVol < 0.4) setGuideVol(0.7);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  playMode === m
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* ミキサー・詳細設定トグル */}
          <button
            type="button"
            onClick={() => setShowMixer((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              showMixer
                ? 'bg-cyan-400/15 border-cyan-400/50 text-cyan-300'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Sliders className="w-4 h-4" />
            ミキサー / ループ / マイク調整
          </button>
        </div>

        {/* テンポ＆クイック・ガイドミュート行 */}
        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-white/10 text-xs">
          <div className="flex items-center gap-2.5 flex-1 min-w-[210px]">
            <Gauge className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="font-mono font-bold text-white w-20">BPM {bpm}</span>
            <input
              type="range"
              min={Math.max(45, Math.round(session.bpm * 0.5))}
              max={Math.min(180, Math.round(session.bpm * 1.35))}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="flex-1 accent-cyan-400 cursor-pointer"
            />
            <button
              type="button"
              onClick={() => setBpm(session.bpm)}
              className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-[11px] text-slate-300 cursor-pointer"
            >
              原速
            </button>
          </div>

          {/* ガイドベースワンタップミュート */}
          <button
            type="button"
            onClick={() => setGuideVol((v) => (v > 0 ? 0 : 0.65))}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${
              guideVol === 0
                ? 'bg-amber-400/15 border-amber-400/50 text-amber-300'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            {guideVol === 0 ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            {guideVol === 0 ? 'お手本ベース OFF (本番)' : 'お手本ベース ON'}
          </button>

          {/* A-B ループトグル */}
          <button
            type="button"
            onClick={() => setLoopEnabled((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${
              loopEnabled
                ? 'bg-cyan-400/20 border-cyan-400 text-cyan-200'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            {loopEnabled ? `ループ中 (${loopStartBar + 1}〜${loopEndBar}小節)` : 'ループ OFF'}
          </button>

          {/* オートテンポアップ */}
          {loopEnabled && playMode === 'session' && (
            <button
              type="button"
              onClick={() => setAutoTempoUp((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${
                autoTempoUp
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-white/5 border-white/10 text-slate-400'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              自動 +5 BPM
            </button>
          )}
        </div>

        {/* 展開パネル：パート別ミキサー・A-B小節設定・マイクキャリブレーション */}
        {showMixer && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-white/10 text-xs">
            {/* パート別ミキサー */}
            <div className="rounded-xl bg-slate-950/70 p-3 border border-white/5 space-y-2">
              <div className="font-bold text-slate-300 mb-1">パート別ミキサー</div>
              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-400 w-20">ドラム</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={drumVol}
                  onChange={(e) => setDrumVol(Number(e.target.value))}
                  className="flex-1 accent-cyan-400"
                />
                <span className="font-mono w-9 text-right">{Math.round(drumVol * 100)}%</span>
              </label>
              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-400 w-20">コード伴奏</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={chordVol}
                  onChange={(e) => setChordVol(Number(e.target.value))}
                  className="flex-1 accent-cyan-400"
                />
                <span className="font-mono w-9 text-right">{Math.round(chordVol * 100)}%</span>
              </label>
              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-400 w-20">お手本ベース</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={guideVol}
                  onChange={(e) => setGuideVol(Number(e.target.value))}
                  className="flex-1 accent-amber-400"
                />
                <span className="font-mono w-9 text-right">{Math.round(guideVol * 100)}%</span>
              </label>
            </div>

            {/* A-B 区間ループ */}
            <div className="rounded-xl bg-slate-950/70 p-3 border border-white/5 space-y-2">
              <div className="font-bold text-slate-300 mb-1">
                A–B 小節ループ（全 {totalBars} 小節）
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">開始</span>
                <select
                  value={loopStartBar}
                  onChange={(e) => {
                    const s = Number(e.target.value);
                    setLoopStartBar(s);
                    if (loopEndBar <= s) setLoopEndBar(Math.min(totalBars, s + 1));
                    setLoopEnabled(true);
                  }}
                  className="bg-slate-900 border border-white/10 rounded-lg px-2 py-1 text-white font-mono"
                >
                  {Array.from({ length: totalBars }, (_, i) => (
                    <option key={i} value={i}>
                      {i + 1}小節目
                    </option>
                  ))}
                </select>
                <span className="text-slate-400">〜 終了</span>
                <select
                  value={loopEndBar}
                  onChange={(e) => {
                    const end = Number(e.target.value);
                    setLoopEndBar(end);
                    if (loopStartBar >= end) setLoopStartBar(Math.max(0, end - 1));
                    setLoopEnabled(true);
                  }}
                  className="bg-slate-900 border border-white/10 rounded-lg px-2 py-1 text-white font-mono"
                >
                  {Array.from({ length: totalBars }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1}小節末
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-[11px] text-slate-500">
                苦手な2小節だけ反復し、「自動 +5 BPM」をONにすると90%以上で自動加速します。
              </p>
            </div>

            {/* マイク感度・レイテンシ補正 */}
            <div className="rounded-xl bg-slate-950/70 p-3 border border-white/5 space-y-2">
              <div className="font-bold text-slate-300 mb-1">マイク認識キャリブレーション</div>
              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-400 w-20">マイク感度</span>
                <input
                  type="range"
                  min={0.004}
                  max={0.04}
                  step={0.002}
                  value={0.044 - micSensitivity}
                  onChange={(e) =>
                    onUpdateAudioSettings({
                      micSensitivity: Number((0.044 - Number(e.target.value)).toFixed(3)),
                    })
                  }
                  className="flex-1 accent-emerald-400"
                />
                <span className="font-mono w-10 text-right">
                  {Math.round(((0.044 - micSensitivity) / 0.04) * 100)}%
                </span>
              </label>
              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-400 w-20">遅延補正</span>
                <input
                  type="range"
                  min={0}
                  max={180}
                  step={5}
                  value={latencyOffsetMs}
                  onChange={(e) =>
                    onUpdateAudioSettings({ latencyOffsetMs: Number(e.target.value) })
                  }
                  className="flex-1 accent-cyan-400"
                />
                <span className="font-mono w-12 text-right">{latencyOffsetMs}ms</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* 完走リザルトカード */}
      {runSummary && (
        <div className="rounded-2xl bg-gradient-to-br from-emerald-500/15 via-slate-900 to-cyan-500/10 border border-emerald-400/40 p-4 sm:p-5 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-400/20 border border-emerald-400/50 flex items-center justify-center">
                <Award className="w-7 h-7 text-emerald-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-black text-white">
                    セッション完了！ 精度 {runSummary.accuracy}%
                  </span>
                  <span className="font-mono text-amber-300 text-sm">
                    {'★'.repeat(runSummary.stars)}
                    {'☆'.repeat(3 - runSummary.stars)}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 font-mono text-xs font-bold">
                    +{runSummary.xpGained} XP
                  </span>
                </div>
                <div className="text-xs font-mono text-slate-300 mt-1 flex flex-wrap gap-3">
                  <span className="text-emerald-300">PERFECT: {runSummary.perfectCount}</span>
                  <span className="text-sky-300">GOOD: {runSummary.goodCount}</span>
                  <span className="text-rose-300">MISS: {runSummary.missCount}</span>
                  <span>MAX COMBO: {runSummary.maxCombo}</span>
                  <span>BPM: {runSummary.bpm}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void startPlayback(bpm)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
              >
                もう1回弾く
              </button>
              <button
                type="button"
                onClick={() => void startPlayback(Math.min(180, bpm + 5))}
                className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-xs font-black text-slate-950 cursor-pointer"
              >
                BPM +5 で挑戦 ({Math.min(180, bpm + 5)})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
