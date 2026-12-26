import React from 'react';
import type { BassStringNumber, JudgmentType, NoteEvent } from '../types/bass';
import { BASS_STRINGS, FINGER_META, TAB_STRING_ORDER } from '../utils/music';

export interface NoteHitState {
  status: 'pending' | 'hit' | 'miss';
  judgment?: JudgmentType;
}

interface RhythmHighwayProps {
  notes: NoteEvent[];
  currentBeat: number;
  totalBeats: number;
  noteStates: Record<string, NoteHitState>;
  lastJudgment: { type: JudgmentType; id: number; detail?: string } | null;
  combo: number;
  onManualStringTrigger?: (stringNum: BassStringNumber) => void;
  showKeyboardHints?: boolean;
}

/** 画面に表示する拍ウィンドウ（ヒットライン左1.1拍〜右5.8拍） */
const BEATS_BEHIND = 1.1;
const BEATS_AHEAD = 5.8;
const TOTAL_WINDOW = BEATS_BEHIND + BEATS_AHEAD;
const HIT_LINE_PERCENT = (BEATS_BEHIND / TOTAL_WINDOW) * 100;

export const RhythmHighway: React.FC<RhythmHighwayProps> = ({
  notes,
  currentBeat,
  totalBeats,
  noteStates,
  lastJudgment,
  combo,
  onManualStringTrigger,
  showKeyboardHints = false,
}) => {
  // 表示範囲内の小節線・拍線を計算
  const startBeatFloor = Math.floor(currentBeat - BEATS_BEHIND);
  const endBeatCeil = Math.ceil(currentBeat + BEATS_AHEAD);
  const beatLines: number[] = [];
  for (let b = Math.max(0, startBeatFloor); b <= Math.min(totalBeats, endBeatCeil); b++) {
    beatLines.push(b);
  }

  // 表示範囲内のノーツだけをフィルタ
  const visibleNotes = notes.filter((note) => {
    const diff = note.beat - currentBeat;
    return diff >= -BEATS_BEHIND - 0.8 && diff <= BEATS_AHEAD + 0.5;
  });

  // 次に弾くべき最寄りのノーツ（ヒント表示用）
  const upcomingNote = notes.find((n) => n.beat >= currentBeat - 0.15);

  const beatToPercent = (beat: number) => ((beat - currentBeat + BEATS_BEHIND) / TOTAL_WINDOW) * 100;

  return (
    <div className="relative w-full rounded-2xl bg-[#0D111A]/95 border border-white/10 overflow-hidden shadow-2xl select-none">
      {/* 上部バー：TAB方向ガイド＆リアルタイムコンボ */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 px-3 sm:px-4 py-2 border-b border-white/10 bg-white/[0.02] text-xs">
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="font-mono font-bold text-cyan-400 tracking-wider">RHYTHM TAB</span>
          <span className="text-slate-400 hidden md:inline">
            上が細い1弦(G)・下が太い4弦(E) — 左のラインに重なったら弾く！
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
          {upcomingNote && (
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-800/90 border border-white/10 text-[11px]">
              <span className="text-slate-400">次:</span>
              <span
                className="font-bold"
                style={{ color: BASS_STRINGS[upcomingNote.string].color }}
              >
                {upcomingNote.string}弦({BASS_STRINGS[upcomingNote.string].name})
              </span>
              <span className="font-mono text-white font-bold">
                {upcomingNote.technique === 'mute'
                  ? '止める(×)'
                  : upcomingNote.technique === 'ghost'
                    ? 'ゴースト(×)'
                    : upcomingNote.fret === 0
                      ? '開放(0)'
                      : `${upcomingNote.fret}F`}
              </span>
              {upcomingNote.technique === 'hammer' && (
                <span className="px-1.5 rounded text-[10px] font-bold bg-purple-500 text-white">
                  H ハンマリング
                </span>
              )}
              {upcomingNote.technique === 'pull' && (
                <span className="px-1.5 rounded text-[10px] font-bold bg-violet-500 text-white">
                  P プリング
                </span>
              )}
              {upcomingNote.technique === 'slide' && (
                <span className="px-1.5 rounded text-[10px] font-bold bg-sky-400 text-slate-950">
                  ↗ スライド
                </span>
              )}
              {upcomingNote.technique === 'slap' && (
                <span className="px-1.5 rounded text-[10px] font-bold bg-rose-500 text-white">
                  親指スラップ
                </span>
              )}
              {upcomingNote.technique === 'pop' && (
                <span className="px-1.5 rounded text-[10px] font-bold bg-amber-400 text-slate-950">
                  プル(引)
                </span>
              )}
              {upcomingNote.finger > 0 && upcomingNote.technique !== 'ghost' && (
                <span
                  className="px-1.5 rounded text-[10px] font-bold text-slate-950"
                  style={{ backgroundColor: FINGER_META[upcomingNote.finger].color }}
                >
                  {FINGER_META[upcomingNote.finger].label}
                </span>
              )}
            </div>
          )}
          {combo >= 2 && (
            <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 font-mono font-bold">
              <span>🔥</span>
              <span>{combo} COMBO</span>
            </div>
          )}
        </div>
      </div>

      {/* カウントイン表示（曲開始前の負の拍） */}
      {currentBeat < 0 && (
        <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none bg-slate-950/35 backdrop-blur-[1px]">
          <div className="flex flex-col items-center">
            <span className="text-xs font-mono tracking-widest text-cyan-300 uppercase mb-1">
              GET READY
            </span>
            <span className="text-5xl font-black font-mono text-white drop-shadow-[0_0_24px_rgba(56,189,248,0.85)]">
              {Math.max(1, Math.ceil(-currentBeat))}
            </span>
          </div>
        </div>
      )}

      {/* 判定ポップアップ */}
      {lastJudgment && (
        <div
          key={lastJudgment.id}
          className="absolute z-30 top-12 pointer-events-none animate-bounce"
          style={{ left: `calc(${HIT_LINE_PERCENT}% + 12px)` }}
        >
          <span
            className={`px-2.5 py-0.5 rounded-md font-mono font-black text-sm tracking-wider shadow-lg ${
              lastJudgment.type === 'PERFECT'
                ? 'bg-emerald-400 text-slate-950 shadow-emerald-400/50'
                : lastJudgment.type === 'GOOD'
                  ? 'bg-cyan-400 text-slate-950 shadow-cyan-400/40'
                  : 'bg-rose-500/90 text-white'
            }`}
          >
            {lastJudgment.type}!
          </span>
        </div>
      )}

      {/* メイン4弦レーン領域 */}
      <div className="relative h-[180px] sm:h-[188px] w-full flex">
        {/* 左端の弦ラベル列（クリック／タップで手動試奏も可能） */}
        <div className="w-[58px] sm:w-[74px] shrink-0 border-r border-white/10 bg-[#0A0E17] z-20 flex flex-col">
          {TAB_STRING_ORDER.map((strNum) => {
            const meta = BASS_STRINGS[strNum];
            return (
              <button
                key={strNum}
                type="button"
                onClick={() => onManualStringTrigger?.(strNum)}
                className="flex-1 flex items-center justify-between px-1.5 sm:px-2.5 border-b border-white/5 last:border-b-0 hover:bg-white/5 active:bg-white/10 transition-colors cursor-pointer group"
                title={`${meta.fullName} を鳴らす`}
              >
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <span
                    className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: meta.color, boxShadow: `0 0 8px ${meta.color}` }}
                  />
                  <span className="font-mono font-bold text-[11px] sm:text-xs text-white">
                    {strNum}
                    <span className="text-slate-400 ml-0.5">{meta.name}</span>
                  </span>
                </div>
                {showKeyboardHints && (
                  <kbd className="hidden sm:inline-block px-1 py-0.2 rounded bg-slate-800 border border-white/15 text-[10px] font-mono text-slate-300 group-hover:text-white">
                    {meta.keyHint}
                  </kbd>
                )}
              </button>
            );
          })}
        </div>

        {/* スクロールするレーン本体 */}
        <div className="relative flex-1 overflow-hidden">
          {/* 拍・小節グリッド線 */}
          {beatLines.map((b) => {
            const leftPct = beatToPercent(b);
            const isBarStart = b % 4 === 0;
            return (
              <div
                key={b}
                className="absolute top-0 bottom-0 pointer-events-none"
                style={{
                  left: `${leftPct}%`,
                  width: isBarStart ? '2px' : '1px',
                  backgroundColor: isBarStart
                    ? 'rgba(148, 163, 184, 0.35)'
                    : 'rgba(148, 163, 184, 0.12)',
                }}
              >
                {isBarStart && (
                  <span className="absolute top-1 left-1.5 text-[10px] font-mono text-slate-500">
                    {Math.floor(b / 4) + 1}
                  </span>
                )}
              </div>
            );
          })}

          {/* 4本の横弦ライン */}
          {TAB_STRING_ORDER.map((strNum, rowIdx) => {
            const meta = BASS_STRINGS[strNum];
            const topPct = ((rowIdx + 0.5) / 4) * 100;
            const thickness = 1 + (strNum - 1) * 0.7;
            return (
              <div
                key={strNum}
                className="absolute left-0 right-0 pointer-events-none"
                style={{
                  top: `${topPct}%`,
                  height: `${thickness}px`,
                  transform: 'translateY(-50%)',
                  background: `linear-gradient(90deg, ${meta.color}55 0%, rgba(148,163,184,0.22) 100%)`,
                }}
              />
            );
          })}

          {/* ヒット判定ライン */}
          <div
            className="absolute top-0 bottom-0 z-10 pointer-events-none"
            style={{
              left: `${HIT_LINE_PERCENT}%`,
              width: '3px',
              background:
                'linear-gradient(180deg, rgba(56,189,248,0.2) 0%, rgba(56,189,248,0.95) 50%, rgba(56,189,248,0.2) 100%)',
              boxShadow: '0 0 18px rgba(56,189,248,0.85)',
            }}
          />

          {/* 流れてくるノーツ */}
          {visibleNotes.map((note) => {
            const rowIdx = TAB_STRING_ORDER.indexOf(note.string);
            const topPct = ((rowIdx + 0.5) / 4) * 100;
            const leftPct = beatToPercent(note.beat);
            const widthPct = Math.max(4.5, (note.duration / TOTAL_WINDOW) * 100);
            const strMeta = BASS_STRINGS[note.string];
            const state = noteStates[note.id];
            const isNearHit = Math.abs(note.beat - currentBeat) < 0.22;
            const isHit = state?.status === 'hit';
            const isMiss = state?.status === 'miss';
            const isMute = note.technique === 'mute';
            const isGhost = note.technique === 'ghost';
            const isPercussive = isMute || isGhost;
            const isHammer = note.technique === 'hammer';
            const isPull = note.technique === 'pull';
            const isSlide = note.technique === 'slide';
            const isSlap = note.technique === 'slap';
            const isPop = note.technique === 'pop';

            const techBadge = isHammer
              ? { text: 'H', bg: '#A855F7', color: '#FFFFFF' }
              : isPull
                ? { text: 'P', bg: '#8B5CF6', color: '#FFFFFF' }
                : isSlide
                  ? { text: '↗', bg: '#38BDF8', color: '#080A10' }
                  : isSlap
                    ? { text: 'S', bg: '#F43F5E', color: '#FFFFFF' }
                    : isPop
                      ? { text: 'POP', bg: '#FBBF24', color: '#080A10' }
                      : null;

            const rightHandLabel =
              note.rightHand === 'I'
                ? '人'
                : note.rightHand === 'M'
                  ? '中'
                  : note.rightHand === 'T'
                    ? '親'
                    : note.rightHand === 'P'
                      ? '引'
                      : null;

            return (
              <div
                key={note.id}
                className="absolute z-20 flex items-center pointer-events-none"
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  transform: 'translate(-12px, -50%)',
                }}
              >
                {/* サステイン（音の長さ）バー */}
                {!isPercussive && note.duration >= 0.7 && (
                  <div
                    className="absolute left-4 h-2 rounded-r-full"
                    style={{
                      width: `${Math.round(Math.min(72, Math.max(18, widthPct * 3.4)))}px`,
                      backgroundColor: isHit
                        ? '#34D399'
                        : isMiss
                          ? 'rgba(244,63,94,0.35)'
                          : `${strMeta.color}40`,
                    }}
                  />
                )}

                {/* コード・ポイントラベル */}
                {note.label && (
                  <span className="absolute -top-5 left-1 text-[10px] font-mono font-bold text-cyan-300 whitespace-nowrap bg-slate-900/80 px-1.5 rounded">
                    {note.label}
                  </span>
                )}

                {/* メインノーツチップ */}
                <div
                  className="relative flex items-center justify-center rounded-lg font-mono font-black transition-transform"
                  style={{
                    minWidth: '34px',
                    height: '28px',
                    padding: '0 7px',
                    backgroundColor: isHit
                      ? '#10B981'
                      : isMiss
                        ? '#475569'
                        : isPercussive
                          ? '#1E293B'
                          : isSlap
                            ? '#F43F5E'
                            : isPop
                              ? '#F59E0B'
                              : strMeta.color,
                    color: isPercussive || isMiss || isSlap ? '#F8FAFC' : '#080A10',
                    border: isPercussive
                      ? `2px dashed ${strMeta.color}`
                      : isNearHit
                        ? '2px solid #FFFFFF'
                        : isHammer || isPull
                          ? '2px solid #C084FC'
                          : isSlide
                            ? '2px solid #38BDF8'
                            : '1px solid rgba(255,255,255,0.25)',
                    boxShadow: isNearHit
                      ? `0 0 20px ${isSlap ? '#F43F5E' : isPop ? '#FBBF24' : strMeta.color}`
                      : isHit
                        ? '0 0 16px rgba(16,185,129,0.75)'
                        : '0 2px 8px rgba(0,0,0,0.45)',
                    transform: isNearHit ? 'scale(1.16)' : isHit ? 'scale(1.06)' : 'scale(1)',
                    opacity: isMiss ? 0.55 : 1,
                  }}
                >
                  {isSlide && <span className="text-xs mr-0.5 leading-none">/</span>}
                  <span className="text-sm leading-none">
                    {isGhost ? '(×)' : isMute ? '×' : note.fret}
                  </span>
                  {/* 奏法ミニバッジ（H / P / S / POP） */}
                  {techBadge && !isSlide && (
                    <span
                      className="ml-1 text-[9px] font-black px-1 rounded leading-tight"
                      style={{ backgroundColor: techBadge.bg, color: techBadge.color }}
                    >
                      {techBadge.text}
                    </span>
                  )}
                  {/* 左手指バッジ（フレット押さえ時） */}
                  {!isPercussive && note.finger > 0 && !isPop && (
                    <span
                      className="ml-1 text-[9px] font-bold px-1 rounded bg-slate-950/85"
                      style={{ color: FINGER_META[note.finger].color }}
                    >
                      指{note.finger}
                    </span>
                  )}
                  {/* 右手ヒント（人 / 中 / 親 / 引） */}
                  {rightHandLabel && (
                    <span
                      className={`absolute -bottom-3.5 text-[9px] font-sans font-bold ${
                        note.rightHand === 'T'
                          ? 'text-rose-300'
                          : note.rightHand === 'P'
                            ? 'text-amber-300'
                            : 'text-slate-400'
                      }`}
                    >
                      {rightHandLabel}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
