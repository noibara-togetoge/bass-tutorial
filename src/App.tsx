import React, { useMemo, useState } from 'react';
import { Flame, Music2, Palette, Radio, SlidersHorizontal, Trophy } from 'lucide-react';
import type { GeneratedSession, MissionDef, UserProgress } from './types/bass';
import { BASS_FINISHES } from './data/finishes';
import { generateMissionSession } from './engine/patternEngine';
import { getLevelInfo } from './utils/music';
import {
  loadProgress,
  recordMissionResult,
  updateAudioSettings,
  updateCosmetics,
} from './storage/progress';
import { MissionHub } from './components/MissionHub';
import { PracticeStudio } from './components/PracticeStudio';
import { JamStudio } from './components/JamStudio';
import { TunerPanel } from './components/TunerPanel';
import { CustomizerModal } from './components/CustomizerModal';

type AppTab = 'missions' | 'jam' | 'tuner';

export function App() {
  const [tab, setTab] = useState<AppTab>('missions');
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [showCustomizer, setShowCustomizer] = useState(false);

  // アクティブな練習セッション（ミッション or 外部MIDI）
  const [activeMission, setActiveMission] = useState<MissionDef | null>(null);
  const [overrideKeyPc, setOverrideKeyPc] = useState<number | undefined>(undefined);
  const [midiSession, setMidiSession] = useState<GeneratedSession | null>(null);

  const levelInfo = useMemo(() => getLevelInfo(progress.xp), [progress.xp]);

  const currentFinish = useMemo(
    () =>
      BASS_FINISHES.find((f) => f.id === progress.selectedFinishId) ?? BASS_FINISHES[0],
    [progress.selectedFinishId]
  );

  const activeSession: GeneratedSession | null = useMemo(() => {
    if (midiSession) return midiSession;
    if (activeMission) return generateMissionSession(activeMission, overrideKeyPc);
    return null;
  }, [activeMission, midiSession, overrideKeyPc]);

  const openMission = (mission: MissionDef) => {
    setMidiSession(null);
    setActiveMission(mission);
    setOverrideKeyPc(mission.keyPc);
    setTab('missions');
  };

  const openMidiSession = (session: GeneratedSession) => {
    setActiveMission(null);
    setOverrideKeyPc(undefined);
    setMidiSession(session);
    setTab('missions');
  };

  const closeStudio = () => {
    setActiveMission(null);
    setMidiSession(null);
    setOverrideKeyPc(undefined);
  };

  return (
    <div className="min-h-dvh bg-[#0A0D14] text-slate-100 flex flex-col">
      {/* ヘッダー */}
      <header className="sticky top-0 z-40 bg-[#0A0D14]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* ブランド */}
          <button
            type="button"
            onClick={() => {
              closeStudio();
              setTab('missions');
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer shrink-0"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-cyan-400/20">
              <Music2 className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <div className="font-black text-sm sm:text-base tracking-tight text-white">
                Bass Studio
              </div>
              <div className="text-[10px] text-slate-400 hidden sm:block">
                3D指板 × マイク判定 × バンド伴奏
              </div>
            </div>
          </button>

          {/* メインタブ */}
          <nav className="flex items-center gap-1 rounded-xl bg-slate-950/90 p-1 border border-white/10">
            {(
              [
                ['missions', '練習スタジオ', PlayIcon],
                ['jam', 'ジャム', Radio],
                ['tuner', 'チューナー', SlidersHorizontal],
              ] as const
            ).map(([id, label, Icon]) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    if (id !== 'missions') closeStudio();
                    setTab(id);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-cyan-400 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* レベル・連続日数・ベースカスタム */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-900 border border-white/10 text-xs font-mono">
              <span className="flex items-center gap-1 text-amber-400 font-bold">
                <Flame className="w-3.5 h-3.5" />
                {progress.streakDays}日
              </span>
              <span className="text-slate-600">|</span>
              <span className="flex items-center gap-1 text-cyan-300 font-bold">
                <Trophy className="w-3.5 h-3.5" />
                Lv.{levelInfo.level}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowCustomizer(true)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 cursor-pointer"
              title="3Dベースのカラーをカスタマイズ"
            >
              <Palette className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">カスタム</span>
            </button>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
        {tab === 'missions' &&
          (activeSession ? (
            <PracticeStudio
              session={activeSession}
              currentKeyPc={overrideKeyPc}
              onChangeKeyPc={activeMission ? (pc) => setOverrideKeyPc(pc) : undefined}
              finish={currentFinish}
              pickguard={progress.selectedPickguard}
              micSensitivity={progress.micSensitivity}
              latencyOffsetMs={progress.latencyOffsetMs}
              onUpdateAudioSettings={(patch) =>
                setProgress((prev) => updateAudioSettings(prev, patch))
              }
              onCompleteSession={({ accuracy, bpm, score }) => {
                const res = recordMissionResult(
                  progress,
                  activeSession.id,
                  accuracy,
                  bpm,
                  score,
                  activeSession.xpReward
                );
                setProgress(res.next);
                return { xpGained: res.xpGained, stars: res.stars };
              }}
              onBack={closeStudio}
            />
          ) : (
            <MissionHub
              records={progress.missions}
              onSelectMission={openMission}
              onStartMidiSession={openMidiSession}
            />
          ))}

        {tab === 'jam' && (
          <JamStudio
            finish={currentFinish}
            pickguard={progress.selectedPickguard}
            micSensitivity={progress.micSensitivity}
          />
        )}

        {tab === 'tuner' && (
          <div className="max-w-3xl mx-auto">
            <TunerPanel
              micSensitivity={progress.micSensitivity}
              onChangeSensitivity={(val) =>
                setProgress((prev) => updateAudioSettings(prev, { micSensitivity: val }))
              }
            />
          </div>
        )}
      </main>

      {/* 3Dベース・カスタムショップモーダル */}
      {showCustomizer && (
        <CustomizerModal
          level={levelInfo.level}
          selectedFinishId={progress.selectedFinishId}
          selectedPickguard={progress.selectedPickguard}
          onSelect={(finishId, pickguard) =>
            setProgress((prev) => updateCosmetics(prev, finishId, pickguard))
          }
          onClose={() => setShowCustomizer(false)}
        />
      )}
    </div>
  );
}

const PlayIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <polygon points="6 4 20 12 6 20 6 4" />
  </svg>
);

export default App;
