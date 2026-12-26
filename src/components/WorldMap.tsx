import React from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Crown,
  Flame,
  Lock,
  Palette,
  Play,
  Radio,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import type { BassFinish, Lesson, PickguardStyle, UserProgress } from '../types/bass';
import { LESSONS, WORLDS, getLessonsByWorld } from '../data/lessons';
import { getLevelInfo } from '../utils/music';
import { Bass3D } from './Bass3D';

interface WorldMapProps {
  progress: UserProgress;
  finish: BassFinish;
  pickguard: PickguardStyle;
  onStartLesson: (lesson: Lesson) => void;
  onOpenTuner: () => void;
  onOpenCustomizer: () => void;
}

export const WorldMap: React.FC<WorldMapProps> = ({
  progress,
  finish,
  pickguard,
  onStartLesson,
  onOpenTuner,
  onOpenCustomizer,
}) => {
  const levelInfo = getLevelInfo(progress.xp);

  // 次にプレイすべきおすすめレッスン（最初の未クリアレッスン）
  const nextRecommended =
    LESSONS.find((l) => !progress.lessons[l.id]?.completed) ?? LESSONS[LESSONS.length - 1];

  const completedCount = LESSONS.filter((l) => progress.lessons[l.id]?.completed).length;
  const totalStars = LESSONS.reduce(
    (acc, l) => acc + (progress.lessons[l.id]?.stars ?? 0),
    0
  );
  const maxStars = LESSONS.length * 3;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-6 sm:space-y-7">
      {/* モバイル用レベル＆XPバー */}
      <div className="md:hidden rounded-2xl bg-[#0F1420] border border-white/10 px-3.5 py-2.5 flex items-center gap-3">
        <span className="px-2 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-400/30 font-mono font-black text-xs text-cyan-300 shrink-0">
          Lv.{levelInfo.level}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="font-bold text-slate-200 truncate">{levelInfo.title}</span>
            <span className="font-mono text-slate-400 shrink-0 ml-2">{progress.xp} XP</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400"
              style={{ width: `${Math.round(levelInfo.progress * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* ======== ヒーローセクション：3Dベースプレビュー＆次のおすすめクエスト ======== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* 左：おすすめクエスト＆ステータス */}
        <div className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-[#111827] via-[#0E1420] to-[#0B0F18] border border-white/10 p-5 sm:p-6 flex flex-col justify-between shadow-2xl">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-bold mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              ゼロから始める 3Dベース習得RPG
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
              手元のベースで、今日から
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
                グルーヴ
              </span>
              を鳴らそう。
            </h1>
            <p className="text-sm text-slate-400 mt-2.5 leading-relaxed">
              Blackstarミニアンプの繋ぎ方・チューニングから、定番8ビート・オクターブ・ハンマリング・スラップ＆ソロ、さらに自由演奏できるフリージャムまで。3Dモデルを見ながら1日5分からゲーム感覚でステップアップできます。
            </p>

            {/* クイック統計 */}
            <div className="grid grid-cols-3 gap-2.5 mt-5">
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Trophy className="w-3.5 h-3.5 text-cyan-400" />
                  クリア数
                </div>
                <div className="text-lg font-mono font-black text-white mt-0.5">
                  {completedCount}
                  <span className="text-xs text-slate-500">/{LESSONS.length}</span>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Star className="w-3.5 h-3.5 text-amber-400" />
                  獲得スター
                </div>
                <div className="text-lg font-mono font-black text-amber-300 mt-0.5">
                  {totalStars}
                  <span className="text-xs text-slate-500">/{maxStars}</span>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Flame className="w-3.5 h-3.5 text-rose-400" />
                  継続日数
                </div>
                <div className="text-lg font-mono font-black text-rose-300 mt-0.5">
                  {progress.streakDays}
                  <span className="text-xs text-slate-500">日</span>
                </div>
              </div>
            </div>
          </div>

          {/* 次のおすすめレッスンCTA */}
          <div className="mt-6 pt-5 border-t border-white/10">
            <div className="text-[11px] font-mono font-bold text-cyan-400 uppercase tracking-wider mb-1.5">
              NEXT RECOMMENDED QUEST
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-base font-black text-white">
                  WORLD {nextRecommended.worldId}-{nextRecommended.order}：{nextRecommended.title}
                </div>
                <div className="text-xs text-slate-400">{nextRecommended.subtitle}</div>
              </div>
              <button
                type="button"
                onClick={() => onStartLesson(nextRecommended)}
                className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm shadow-xl shadow-cyan-500/25 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                プレイする
              </button>
            </div>
          </div>
        </div>

        {/* 右：インタラクティブ3D Fender Jazz Bass ショーケース */}
        <div className="lg:col-span-6 relative rounded-3xl overflow-hidden border border-white/10 bg-[#090C14] min-h-[240px] sm:min-h-[300px] shadow-2xl">
          <Bass3D
            finish={finish}
            pickguard={pickguard}
            cameraPreset="full"
            className="h-full min-h-[240px] sm:min-h-[300px]"
          />
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex items-center gap-2 pointer-events-none">
            <span className="px-2.5 py-1 rounded-lg bg-slate-950/75 backdrop-blur border border-white/10 text-[10px] sm:text-[11px] font-mono text-slate-200">
              MY BASS • {finish.name}
            </span>
          </div>
          <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 flex items-center justify-end sm:justify-between gap-2">
            <span className="hidden sm:inline text-[11px] text-slate-400 bg-slate-950/70 backdrop-blur px-2.5 py-1 rounded-lg border border-white/10">
              ドラッグで回転・2本指/右ドラッグで移動できます
            </span>
            <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => {
                  const jamLesson = LESSONS.find((l) => l.kind === 'free-jam');
                  if (jamLesson) onStartLesson(jamLesson);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/90 hover:bg-rose-400 border border-rose-300/40 text-xs font-bold text-white cursor-pointer backdrop-blur shadow-lg shadow-rose-500/20"
              >
                <Sparkles className="w-3.5 h-3.5" />
                フリージャム
              </button>
              <button
                type="button"
                onClick={onOpenTuner}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/15 text-xs font-bold text-cyan-300 cursor-pointer backdrop-blur"
              >
                <Radio className="w-3.5 h-3.5" />
                チューナー
              </button>
              <button
                type="button"
                onClick={onOpenCustomizer}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/15 text-xs font-bold text-amber-300 cursor-pointer backdrop-blur"
              >
                <Palette className="w-3.5 h-3.5" />
                着せ替え (Lv.{levelInfo.level})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ======== ワールド別カリキュラムロードマップ ======== */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-white">クエスト・ロードマップ</h2>
          <span className="text-xs text-slate-400">
            どのステージからでも自由に練習＆復習できます
          </span>
        </div>

        <div className="space-y-5">
          {WORLDS.map((world) => {
            const worldLessons = getLessonsByWorld(world.id);
            const worldCleared = worldLessons.filter(
              (l) => progress.lessons[l.id]?.completed
            ).length;

            if (world.locked) {
              return (
                <div
                  key={world.id}
                  className="rounded-3xl bg-[#0C1018]/80 border border-white/5 p-5 opacity-75"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center">
                        <Lock className="w-5 h-5 text-slate-500" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-white/5"
                            style={{ color: world.accentColor }}
                          >
                            {world.code}
                          </span>
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-400/25">
                            {world.comingSoonLabel}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-200 mt-0.5">{world.title}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">{world.description}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={world.id}
                className="rounded-3xl bg-[#0F1420] border border-white/10 p-5 shadow-xl"
              >
                {/* ワールドヘッダー */}
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4 pb-3 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="text-[11px] font-mono font-black px-2.5 py-0.5 rounded-md"
                        style={{
                          backgroundColor: `${world.accentColor}22`,
                          color: world.accentColor,
                          border: `1px solid ${world.accentColor}44`,
                        }}
                      >
                        {world.code}
                      </span>
                      <span className="text-xs text-slate-400">{world.subtitle}</span>
                    </div>
                    <h3 className="text-lg font-black text-white mt-1">{world.title}</h3>
                    <p className="text-xs text-slate-400 mt-1">{world.description}</p>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-mono font-bold text-slate-300">
                      {worldCleared} / {worldLessons.length} CLEAR
                    </div>
                    <div className="w-28 h-2 rounded-full bg-slate-800 overflow-hidden mt-1.5">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${(worldCleared / Math.max(1, worldLessons.length)) * 100}%`,
                          backgroundColor: world.accentColor,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* レッスンカード一覧 */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {worldLessons.map((lesson) => {
                    const rec = progress.lessons[lesson.id];
                    const isNext = nextRecommended.id === lesson.id;

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => onStartLesson(lesson)}
                        className={`group relative rounded-2xl p-4 border text-left transition-all flex flex-col justify-between cursor-pointer ${
                          lesson.isBoss
                            ? 'bg-gradient-to-br from-amber-500/12 via-slate-900/90 to-slate-900/90 border-amber-400/35 hover:border-amber-300'
                            : lesson.kind === 'free-jam'
                              ? 'bg-gradient-to-br from-rose-500/12 via-purple-950/40 to-slate-900/90 border-rose-400/40 hover:border-rose-300'
                              : isNext
                                ? 'bg-cyan-500/10 border-cyan-400/60 hover:border-cyan-300 shadow-lg shadow-cyan-500/10'
                                : rec?.completed
                                  ? 'bg-slate-900/75 border-emerald-500/25 hover:border-emerald-400/60'
                                  : 'bg-slate-900/60 border-white/10 hover:border-white/30'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[10px] font-mono font-bold text-slate-400 flex items-center gap-1">
                              {lesson.isBoss && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                              STAGE {lesson.worldId}-{lesson.order}
                            </span>
                            {rec?.completed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            ) : isNext ? (
                              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-cyan-500 text-slate-950">
                                NEXT
                              </span>
                            ) : null}
                          </div>

                          <div className="font-bold text-sm text-white group-hover:text-cyan-200 transition-colors leading-snug">
                            {lesson.title}
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                            {lesson.subtitle}
                          </p>
                        </div>

                        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-white/5">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`w-3.5 h-3.5 ${
                                  (rec?.stars ?? 0) >= s
                                    ? 'text-amber-400 fill-amber-400'
                                    : 'text-slate-700'
                                }`}
                              />
                            ))}
                          </div>
                          <div className="flex items-center gap-1 text-[11px] font-mono text-slate-400 group-hover:text-cyan-300">
                            <span>+{lesson.xpReward}XP</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
