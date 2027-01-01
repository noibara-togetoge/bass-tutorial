import React, { useEffect, useMemo, useState } from 'react';
import { Download, FileJson, Flame, Music2, Palette, Radio } from 'lucide-react';
import type { Lesson, PickguardStyle, UserProgress } from './types/bass';
import { BASS_FINISHES } from './data/finishes';
import { LESSONS } from './data/lessons';
import {
  loadProgress,
  recordLessonResult,
  saveProgress,
  updateCosmetics,
  updateMicSensitivity,
} from './storage/progress';
import { getLevelInfo } from './utils/music';
import { WorldMap } from './components/WorldMap';
import { LessonPlayer } from './components/LessonPlayer';
import { TunerPanel } from './components/TunerModal';
import { CustomizerModal } from './components/CustomizerModal';
import { SaveDataModal } from './components/SaveDataModal';
import { InstallPwaModal } from './components/InstallPwaModal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function App() {
  const [progress, setProgress] = useState(() => loadProgress());
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [showTunerModal, setShowTunerModal] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);

  // Android / PWA インストール状態管理
  const [deferredInstallPrompt, setDeferredInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
    );
  });

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setDeferredInstallPrompt(null);
      setIsStandalone(true);
      setShowInstallModal(false);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleTriggerPwaInstall = async () => {
    if (!deferredInstallPrompt) {
      setShowInstallModal(true);
      return;
    }
    await deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setDeferredInstallPrompt(null);
      setShowInstallModal(false);
    }
  };

  const levelInfo = useMemo(() => getLevelInfo(progress.xp), [progress.xp]);

  const currentFinish = useMemo(
    () => BASS_FINISHES.find((f) => f.id === progress.selectedFinishId) ?? BASS_FINISHES[0],
    [progress.selectedFinishId]
  );

  const activeLesson: Lesson | null = useMemo(
    () => LESSONS.find((l) => l.id === activeLessonId) ?? null,
    [activeLessonId]
  );

  const nextLesson = useMemo(() => {
    if (!activeLesson) return null;
    const idx = LESSONS.findIndex((l) => l.id === activeLesson.id);
    if (idx === -1 || idx >= LESSONS.length - 1) return null;
    return LESSONS[idx + 1];
  }, [activeLesson]);

  const handleLessonComplete = (
    lessonId: string,
    stars: 1 | 2 | 3,
    accuracy: number,
    score: number
  ) => {
    const lesson = LESSONS.find((l) => l.id === lessonId);
    const baseXp = lesson?.xpReward ?? 100;
    const { next, xpGained } = recordLessonResult(
      progress,
      lessonId,
      stars,
      accuracy,
      score,
      baseXp
    );
    setProgress(next);
    return { xpGained };
  };

  const handleCosmeticsChange = (finishId: string, pickguard: PickguardStyle) => {
    setProgress((prev) => updateCosmetics(prev, finishId, pickguard));
  };

  const handleMicSensitivityChange = (val: number) => {
    setProgress((prev) => updateMicSensitivity(prev, val));
  };

  const handleRestoreProgress = (next: UserProgress) => {
    saveProgress(next);
    setProgress(next);
  };

  return (
    <div className="min-h-screen bg-[#080A10] text-slate-100 flex flex-col overflow-x-hidden">
      {/* ======== トップ・スタジオHUDバー ======== */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#080A10]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* ブランドロゴ */}
          <button
            type="button"
            onClick={() => setActiveLessonId(null)}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Music2 className="w-5 h-5 text-slate-950" />
            </div>
            <div className="text-left">
              <div className="font-mono font-black text-base tracking-tight text-white group-hover:text-cyan-300 transition-colors">
                bass-tutorial
              </div>
              <div className="text-[10px] font-mono text-slate-400 -mt-0.5 hidden sm:block">
                3D BASS &amp; BAND SESSION STUDIO
              </div>
            </div>
          </button>

          {/* 中央：レベル＆XPバー */}
          <div className="hidden md:flex items-center gap-3 flex-1 max-w-md mx-4">
            <div className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/30 font-mono font-black text-xs text-cyan-300 whitespace-nowrap">
              Lv.{levelInfo.level}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-bold text-slate-200">{levelInfo.title}</span>
                <span className="font-mono text-slate-400">
                  {progress.xp} XP ({Math.round(levelInfo.progress * 100)}%)
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500"
                  style={{ width: `${Math.round(levelInfo.progress * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* 右側ツール群 */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-500/10 border border-rose-400/25 text-xs font-mono font-bold text-rose-300">
              <Flame className="w-3.5 h-3.5" />
              {progress.streakDays}日
            </div>
            {!isStandalone && (
              <button
                type="button"
                onClick={handleTriggerPwaInstall}
                aria-label="ホーム画面に追加"
                title="Android / スマホのホーム画面にアプリ追加"
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  deferredInstallPrompt
                    ? 'bg-cyan-500/20 hover:bg-cyan-500/30 border-cyan-400/50 text-cyan-200'
                    : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                }`}
              >
                <Download className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-cyan-400" />
                <span className="hidden lg:inline">アプリ追加</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowTunerModal(true)}
              aria-label="チューナー"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 transition-colors cursor-pointer"
            >
              <Radio className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">チューナー</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSaveModal(true)}
              aria-label="セーブ・復元"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 transition-colors cursor-pointer"
              title="JSONバックアップ / 復元"
            >
              <FileJson className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">セーブ/復元</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCustomizer(true)}
              aria-label="3D着せ替え"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 transition-colors cursor-pointer"
            >
              <Palette className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-amber-400" />
              <span className="hidden sm:inline">3D着せ替え</span>
            </button>
          </div>
        </div>
      </header>

      {/* ======== メインビュー ======== */}
      <main className="flex-1">
        {activeLesson ? (
          <LessonPlayer
            lesson={activeLesson}
            finish={currentFinish}
            pickguard={progress.selectedPickguard}
            micSensitivity={progress.micSensitivity}
            onMicSensitivityChange={handleMicSensitivityChange}
            onBack={() => setActiveLessonId(null)}
            onLessonComplete={handleLessonComplete}
            hasNextLesson={Boolean(nextLesson)}
            onNextLesson={() => {
              if (nextLesson) setActiveLessonId(nextLesson.id);
            }}
          />
        ) : (
          <WorldMap
            progress={progress}
            finish={currentFinish}
            pickguard={progress.selectedPickguard}
            onStartLesson={(lesson) => setActiveLessonId(lesson.id)}
            onOpenTuner={() => setShowTunerModal(true)}
            onOpenCustomizer={() => setShowCustomizer(true)}
          />
        )}
      </main>

      {/* ======== チューナーモーダル ======== */}
      {showTunerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl">
            <TunerPanel
              micSensitivity={progress.micSensitivity}
              onClose={() => setShowTunerModal(false)}
            />
          </div>
        </div>
      )}

      {/* ======== 3Dベース・カスタムモーダル ======== */}
      {showCustomizer && (
        <CustomizerModal
          level={levelInfo.level}
          selectedFinishId={progress.selectedFinishId}
          selectedPickguard={progress.selectedPickguard}
          onSelect={handleCosmeticsChange}
          onClose={() => setShowCustomizer(false)}
        />
      )}

      {/* ======== セーブデータ（JSON）モーダル ======== */}
      {showSaveModal && (
        <SaveDataModal
          progress={progress}
          onRestoreProgress={handleRestoreProgress}
          onClose={() => setShowSaveModal(false)}
        />
      )}

      {/* ======== ホーム画面追加（PWAインストール）案内モーダル ======== */}
      {showInstallModal && (
        <InstallPwaModal
          canPromptInstall={Boolean(deferredInstallPrompt)}
          onTriggerInstall={handleTriggerPwaInstall}
          onClose={() => setShowInstallModal(false)}
        />
      )}
    </div>
  );
}

export default App;
