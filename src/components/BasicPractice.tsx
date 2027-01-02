import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Minus, Play, Plus, Square, Volume2, VolumeX } from 'lucide-react';
import { BASIC_DRILLS } from '../data/drills';
import type { FretMarker } from '../types/bass';
import { BASS_STRINGS, LOW_TO_HIGH_STRINGS } from '../utils/music';
import { getAudioContext } from '../audio/AudioManager';
import { playBassNote, playMetronomeClick } from '../audio/BassSynth';
import { Fretboard } from './Fretboard';
import { StaffNoteView } from './StaffNoteView';

const FINGER_LABEL: Record<number, string> = {
  0: '開放',
  1: '人差し指 (1)',
  2: '中指 (2)',
  3: '薬指 (3)',
  4: '小指 (4)',
};

export const BasicPractice: React.FC = () => {
  const [drillId, setDrillId] = useState(BASIC_DRILLS[0].id);
  const drill = useMemo(
    () => BASIC_DRILLS.find((d) => d.id === drillId) ?? BASIC_DRILLS[0],
    [drillId]
  );

  const [bpm, setBpm] = useState(drill.defaultBpm);
  const [isPlaying, setIsPlaying] = useState(false);
  const [guideSound, setGuideSound] = useState(true);
  const [activeNoteIndex, setActiveNoteIndex] = useState<number>(-1);
  const [currentBeatInBar, setCurrentBeatInBar] = useState<number>(-1);

  const bpmRef = useRef(bpm);
  const guideSoundRef = useRef(guideSound);
  const drillRef = useRef(drill);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  useEffect(() => {
    guideSoundRef.current = guideSound;
  }, [guideSound]);

  useEffect(() => {
    drillRef.current = drill;
  }, [drill]);

  const stopPlayback = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
    setActiveNoteIndex(-1);
    setCurrentBeatInBar(-1);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  const selectDrill = (id: string) => {
    stopPlayback();
    const next = BASIC_DRILLS.find((d) => d.id === id);
    setDrillId(id);
    if (next) {
      setBpm(next.defaultBpm);
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    const ctx = getAudioContext();
    const stepUnit = 0.5; // 8分音符単位でスケジュール
    let nextStepTime = ctx.currentTime + 0.06;
    let stepIndex = 0;

    setIsPlaying(true);

    const scheduleAheadSec = 0.12;

    const tick = () => {
      const currentDrill = drillRef.current;
      const totalSteps = Math.round(currentDrill.totalBeats / stepUnit);
      const secPerBeat = 60 / bpmRef.current;
      const secPerStep = secPerBeat * stepUnit;

      while (nextStepTime < ctx.currentTime + scheduleAheadSec) {
        const wrappedStep = stepIndex % totalSteps;
        const beatPos = wrappedStep * stepUnit;
        const isQuarterBeat = Math.abs(beatPos - Math.round(beatPos)) < 0.01;
        const beatInBar = Math.floor(beatPos) % 4;
        const scheduledAt = nextStepTime;

        // メトロノームクリック（4分拍ごと）
        if (isQuarterBeat) {
          playMetronomeClick(beatInBar === 0, scheduledAt, 0.25);
        }

        // 対応するノーツがあればガイド音を鳴らす
        const noteIdx = currentDrill.notes.findIndex(
          (n) => Math.abs(n.beat - beatPos) < 0.01
        );
        if (noteIdx !== -1 && guideSoundRef.current) {
          const note = currentDrill.notes[noteIdx];
          playBassNote(note.string, note.fret, {
            when: scheduledAt,
            durationSec: Math.max(0.18, note.duration * secPerBeat * 0.9),
            volume: 0.45,
          });
        }

        // 視覚ハイライトを再生時刻に合わせて更新
        const delayMs = Math.max(0, (scheduledAt - ctx.currentTime) * 1000);
        window.setTimeout(() => {
          if (timerRef.current === null) return;
          if (isQuarterBeat) {
            setCurrentBeatInBar(beatInBar);
          }
          if (noteIdx !== -1) {
            setActiveNoteIndex(noteIdx);
          }
        }, delayMs);

        nextStepTime += secPerStep;
        stepIndex += 1;
      }
    };

    tick();
    timerRef.current = window.setInterval(tick, 30);
  };

  // 現在ハイライトするノーツ（停止時は最初のノーツを指板プレビュー表示）
  const activeNote =
    activeNoteIndex >= 0 ? drill.notes[activeNoteIndex] : drill.notes[0];

  const fretMarkers: FretMarker[] = useMemo(() => {
    if (!activeNote) return [];
    return [
      {
        string: activeNote.string,
        fret: activeNote.fret,
        label: activeNote.finger !== undefined ? String(activeNote.finger) : String(activeNote.fret),
        role: isPlaying ? 'active' : 'root',
      },
    ];
  }, [activeNote, isPlaying]);

  const tabNotes = useMemo(
    () =>
      drill.notes.map((n, idx) => ({
        string: n.string,
        fret: n.fret,
        active: idx === activeNoteIndex,
        label: n.finger !== undefined && n.finger > 0 ? `指${n.finger}` : '開放',
      })),
    [drill.notes, activeNoteIndex]
  );

  return (
    <div className="space-y-6">
      {/* 練習メニュー選択 */}
      <div className="flex flex-wrap gap-2">
        {BASIC_DRILLS.map((d) => {
          const selected = d.id === drill.id;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => selectDrill(d.id)}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                selected
                  ? 'bg-sky-500/15 text-sky-300 border border-sky-400/40'
                  : 'bg-[#171A21] text-slate-400 border border-[#262B36] hover:text-slate-200 hover:border-slate-600'
              }`}
            >
              {d.title}
            </button>
          );
        })}
      </div>

      {/* メインカード */}
      <section className="rounded-2xl bg-[#14171F] border border-[#232834] p-5 sm:p-6 space-y-6">
        {/* タイトル */}
        <div>
          <h2 className="text-lg font-semibold text-slate-100">{drill.title}</h2>
          <p className="text-sm text-slate-400 mt-1">{drill.subtitle}</p>
        </div>

        {/* メトロノーム＆再生コントロール */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#0F1117] border border-[#232834]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                isPlaying
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
                  : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
              }`}
            >
              {isPlaying ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              {isPlaying ? '停止' : 'メトロノーム再生'}
            </button>

            {/* 4拍インジケーター */}
            <div className="flex items-center gap-1.5 pl-1">
              {[0, 1, 2, 3].map((b) => {
                const lit = isPlaying && currentBeatInBar === b;
                return (
                  <span
                    key={b}
                    className={`w-2.5 h-2.5 rounded-full transition-colors ${
                      lit
                        ? b === 0
                          ? 'bg-amber-400'
                          : 'bg-sky-400'
                        : 'bg-slate-700'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* BPM 調整 */}
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-mono text-slate-500">BPM</span>
            <button
              type="button"
              onClick={() => setBpm((v) => Math.max(40, v - 5))}
              aria-label="BPMを下げる"
              className="p-1.5 rounded-md bg-[#1A1F2B] hover:bg-[#242B3B] text-slate-300 cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono font-bold text-base text-slate-100 w-9 text-center">
              {bpm}
            </span>
            <button
              type="button"
              onClick={() => setBpm((v) => Math.min(160, v + 5))}
              aria-label="BPMを上げる"
              className="p-1.5 rounded-md bg-[#1A1F2B] hover:bg-[#242B3B] text-slate-300 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <input
              type="range"
              min={40}
              max={160}
              step={2}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              aria-label="テンポ調整"
              className="w-24 sm:w-28 accent-sky-400 cursor-pointer"
            />
          </div>

          {/* ガイド音 ON/OFF */}
          <button
            type="button"
            onClick={() => setGuideSound((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              guideSound
                ? 'bg-[#1A1F2B] border-slate-600 text-slate-200'
                : 'bg-transparent border-[#262B36] text-slate-500'
            }`}
          >
            {guideSound ? <Volume2 className="w-3.5 h-3.5 text-sky-400" /> : <VolumeX className="w-3.5 h-3.5" />}
            ガイド音 {guideSound ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* TAB譜 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>TAB譜（数字をクリックで音を確認できます）</span>
            {activeNote && (
              <span className="font-mono text-slate-300">
                {activeNote.string}弦 {activeNote.fret}F ・ {FINGER_LABEL[activeNote.finger ?? 0]}
              </span>
            )}
          </div>
          <div className="rounded-xl bg-[#0F1117] border border-[#232834] p-3">
            <StaffNoteView
              notes={tabNotes}
              showStaff={false}
              showTab={true}
              showLabels={true}
            />
          </div>
        </div>

        {/* 指板ガイド */}
        <div className="space-y-2">
          <div className="text-xs text-slate-400">押弦ポジション（数字は左手の指番号）</div>
          <div className="rounded-xl bg-[#0F1117] border border-[#232834] p-3">
            <Fretboard
              maxFret={drill.fretRange[1]}
              markers={fretMarkers}
            />
          </div>
        </div>

        {/* 意識するポイント */}
        <div className="pt-2 border-t border-[#232834]">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
            ポイント
          </h3>
          <ul className="space-y-1.5 text-sm text-slate-300">
            {drill.tips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2 leading-relaxed">
                <span className="text-slate-500 mt-0.5">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 開放弦の基準音チェック（最小限） */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#14171F] border border-[#232834]">
        <span className="text-xs text-slate-400">開放弦の基準音（クリックで再生）</span>
        <div className="flex items-center gap-2">
          {LOW_TO_HIGH_STRINGS.map((s) => {
            const meta = BASS_STRINGS[s];
            return (
              <button
                key={s}
                type="button"
                onClick={() => playBassNote(s, 0, { durationSec: 1.4 })}
                className="px-3 py-1.5 rounded-lg bg-[#0F1117] hover:bg-[#1C212E] border border-[#262B36] text-xs font-mono text-slate-200 transition-colors cursor-pointer"
              >
                {s}弦 {meta.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
