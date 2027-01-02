import React from 'react';
import type { BassStringNumber, ChordEvent, JudgmentType, NoteEvent } from '../types/bass';
import { BASS_STRINGS, FINGER_META, TAB_STRING_ORDER } from '../utils/music';

export interface NoteHitState {
  status: 'pending' | 'hit' | 'miss';
  judgment?: JudgmentType;
}

interface RhythmHighwayProps {
  notes: NoteEvent[];
  chords?: ChordEvent[];
  currentBeat: number;
  totalBeats: number;
  noteStates: Record<string, NoteHitState>;
  lastJudgment: { type: JudgmentType; id: number; detail?: string } | null;
  combo: number;
  isWaitingForNote?: boolean;
  loopRange?: [number, number] | null;
  onStringTap?: (stringNum: BassStringNumber) => void;
}

const BEATS_BEHIND = 1.05;
const BEATS_AHEAD = 5.45;
const TOTAL_WINDOW = BEATS_BEHIND + BEATS_AHEAD;
const HIT_LINE_PERCENT = (BEATS_BEHIND / TOTAL_WINDOW) * 100;

export const RhythmHighway: React.FC<RhythmHighwayProps> = ({
  notes,
  chords = [],
  currentBeat,
  totalBeats,
  noteStates,
  lastJudgment,
  combo,
  isWaitingForNote = false,
  loopRange = null,
  onStringTap,
}) => {
  const startBeatFloor = Math.floor(currentBeat - BEATS_BEHIND);
  const endBeatCeil = Math.ceil(currentBeat + BEATS_AHEAD);
  const beatLines: number[] = [];
  for (let b = Math.max(0, startBeatFloor); b <= Math.min(totalBeats, endBeatCeil); b++) {
    beatLines.push(b);
  }

  const visibleNotes = notes.filter((note) => {
    const diff = note.beat - currentBeat;
    return diff >= -BEATS_BEHIND - 0.8 && diff <= BEATS_AHEAD + 0.5;
  });

  const visibleChords = chords.filter(
    (c) => c.beat + c.duration >= currentBeat - BEATS_BEHIND && c.beat <= currentBeat + BEATS_AHEAD
  );

  const upcomingNote = notes.find((n) => {
    const st = noteStates[n.id];
    if (st?.status === 'hit' || st?.status === 'miss') return false;
    return n.beat >= currentBeat - 0.35;
  });

  const beatToPercent = (beat: number) =>
    ((beat - currentBeat + BEATS_BEHIND) / TOTAL_WINDOW) * 100;

  return (
    <div className="relative w-full rounded-2xl bg-[#0B0F18]/95 border border-white/10 overflow-hidden shadow-2xl select-none">
      {/* 上部バー：次のノーツ・コンボ・待機バッジ */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 border-b border-white/10 bg-white/[0.02] text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-cyan-400 tracking-wider">RHYTHM TAB</span>
          {isWaitingForNote && (
            <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-300 font-bold text-[11px] animate-pulse">
              待機中：下の音を鳴らすと進みます
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
                {upcomingNote.fret === 0 ? '開放(0)' : `${upcomingNote.fret}F`}
              </span>
              {upcomingNote.finger > 0 && (
                <span
                  className="px-1.5 rounded text-[10px] font-bold bg-slate-950"
                  style={{ color: FINGER_META[upcomingNote.finger].color }}
                >
                  {FINGER_META[upcomingNote.finger].short}
                </span>
              )}
            </div>
          )}

          {combo > 1 && (
            <div className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 font-mono font-black text-emerald-300">
              {combo} COMBO
            </div>
          )}
        </div>
      </div>

      {/* コード進行ストリップ */}
      {visibleChords.length > 0 && (
        <div className="relative h-6 border-b border-white/5 bg-slate-950/60 overflow-hidden">
          {visibleChords.map((c, idx) => {
            const left = beatToPercent(c.beat);
            const isActive = currentBeat >= c.beat && currentBeat < c.beat + c.duration;
            return (
              <div
                key={`${c.beat}-${idx}`}
                className="absolute top-0 bottom-0 flex items-center pl-1.5 border-l border-white/10 pointer-events-none"
                style={{ left: `${left}%` }}
              >
                <span
                  className={`font-mono text-[11px] font-bold px-1.5 rounded ${
                    isActive ? 'bg-cyan-400/20 text-cyan-300' : 'text-slate-400'
                  }`}
                >
                  {c.symbol}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* メインレーン */}
      <div className="relative h-44 sm:h-48 w-full overflow-hidden">
        {/* A-Bループ範囲オーバーレイ */}
        {loopRange && (
          <div
            className="absolute top-0 bottom-0 bg-cyan-400/[0.06] border-x border-cyan-400/40 pointer-events-none z-0"
            style={{
              left: `${Math.max(0, beatToPercent(loopRange[0]))}%`,
              width: `${Math.max(
                0,
                beatToPercent(loopRange[1]) - Math.max(0, beatToPercent(loopRange[0]))
              )}%`,
            }}
          />
        )}

        {/* 左端：弦ラベル（タップで試聴可能） */}
        <div className="absolute left-0 top-0 bottom-0 w-12 sm:w-14 z-30 bg-gradient-to-r from-[#0B0F18] via-[#0B0F18]/95 to-transparent flex flex-col justify-around py-3 pl-1.5">
          {TAB_STRING_ORDER.map((strNum) => {
            const meta = BASS_STRINGS[strNum];
            return (
              <button
                key={strNum}
                type="button"
                onClick={() => onStringTap?.(strNum)}
                className="flex items-center gap-1 text-left cursor-pointer hover:opacity-80"
                title={`${meta.fullName} を試聴`}
              >
                <span
                  className="w-5 h-5 rounded-md flex items-center justify-center font-mono text-[11px] font-black text-slate-950"
                  style={{ backgroundColor: meta.color }}
                >
                  {meta.name}
                </span>
                <span className="text-[10px] font-mono text-slate-500 hidden sm:inline">
                  {strNum}
                </span>
              </button>
            );
          })}
        </div>

        {/* 4本の弦ライン */}
        {TAB_STRING_ORDER.map((strNum, idx) => {
          const meta = BASS_STRINGS[strNum];
          const topPct = ((idx + 0.5) / 4) * 100;
          return (
            <div
              key={strNum}
              className="absolute left-0 right-0 pointer-events-none"
              style={{
                top: `${topPct}%`,
                height: `${Math.max(1.2, meta.gaugePx * 0.75)}px`,
                backgroundColor: `${meta.color}38`,
                transform: 'translateY(-50%)',
              }}
            />
          );
        })}

        {/* 小節線・拍線 */}
        {beatLines.map((b) => {
          const pct = beatToPercent(b);
          const isBar = b % 4 === 0;
          return (
            <div
              key={b}
              className="absolute top-0 bottom-0 pointer-events-none"
              style={{
                left: `${pct}%`,
                width: isBar ? '1.5px' : '1px',
                backgroundColor: isBar ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.07)',
              }}
            >
              {isBar && (
                <span className="absolute top-1 left-1 text-[9px] font-mono text-slate-500">
                  {Math.floor(b / 4) + 1}
                </span>
              )}
            </div>
          );
        })}

        {/* ヒットライン（演奏タイミング基準線） */}
        <div
          className="absolute top-0 bottom-0 z-10 pointer-events-none"
          style={{ left: `${HIT_LINE_PERCENT}%` }}
        >
          <div
            className={`w-1 h-full -translate-x-1/2 ${
              isWaitingForNote
                ? 'bg-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.9)]'
                : 'bg-cyan-400/90 shadow-[0_0_16px_rgba(56,189,248,0.75)]'
            }`}
          />
        </div>

        {/* 判定ポップアップ */}
        {lastJudgment && (
          <div
            key={lastJudgment.id}
            className="absolute z-40 top-2 pointer-events-none -translate-x-1/2"
            style={{ left: `${HIT_LINE_PERCENT}%` }}
          >
            <div
              className={`px-2.5 py-0.5 rounded-full font-mono font-black text-xs shadow-lg border ${
                lastJudgment.type === 'PERFECT'
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300'
                  : lastJudgment.type === 'GOOD'
                    ? 'bg-sky-500/25 border-sky-400 text-sky-300'
                    : 'bg-rose-500/25 border-rose-400 text-rose-300'
              }`}
            >
              {lastJudgment.type}
              {lastJudgment.detail ? ` · ${lastJudgment.detail}` : ''}
            </div>
          </div>
        )}

        {/* ノーツ群 */}
        {visibleNotes.map((note) => {
          const strMeta = BASS_STRINGS[note.string];
          const rowIdx = TAB_STRING_ORDER.indexOf(note.string);
          const topPct = ((rowIdx + 0.5) / 4) * 100;
          const leftPct = beatToPercent(note.beat);
          const widthPct = (note.duration / TOTAL_WINDOW) * 100;

          const state = noteStates[note.id];
          const isHit = state?.status === 'hit';
          const isMiss = state?.status === 'miss';
          const distFromHit = Math.abs(note.beat - currentBeat);
          const isNearHit = !isHit && !isMiss && distFromHit <= 0.25;
          const isPercussive = note.technique === 'mute' || note.technique === 'ghost';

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
                transform: 'translate(-14px, -50%)',
              }}
            >
              {/* サステインバー */}
              {!isPercussive && note.duration >= 0.65 && (
                <div
                  className="absolute left-5 h-2 rounded-r-full"
                  style={{
                    width: `${Math.round(Math.min(90, Math.max(18, widthPct * 3.2)))}px`,
                    backgroundColor: isHit
                      ? '#34D399'
                      : isMiss
                        ? 'rgba(244,63,94,0.3)'
                        : `${strMeta.color}42`,
                  }}
                />
              )}

              {/* ポイントラベル */}
              {note.label && (
                <span className="absolute -top-5 left-0 text-[10px] font-mono font-bold text-cyan-300 whitespace-nowrap bg-slate-900/90 px-1.5 rounded">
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
                        : strMeta.color,
                  color: isPercussive || isMiss ? '#F8FAFC' : '#080A10',
                  border: isNearHit
                    ? '2px solid #FFFFFF'
                    : isPercussive
                      ? `2px dashed ${strMeta.color}`
                      : '1px solid rgba(255,255,255,0.28)',
                  boxShadow: isNearHit
                    ? `0 0 20px ${strMeta.color}`
                    : isHit
                      ? '0 0 14px rgba(16,185,129,0.75)'
                      : '0 2px 8px rgba(0,0,0,0.45)',
                  transform: isNearHit ? 'scale(1.16)' : isHit ? 'scale(1.04)' : 'scale(1)',
                  opacity: isMiss ? 0.5 : 1,
                }}
              >
                <span className="text-sm leading-none">
                  {isPercussive ? '×' : note.fret}
                </span>

                {!isPercussive && note.finger > 0 && (
                  <span
                    className="ml-1 text-[9px] font-bold px-1 rounded bg-slate-950/85"
                    style={{ color: FINGER_META[note.finger].color }}
                  >
                    指{note.finger}
                  </span>
                )}

                {rightHandLabel && (
                  <span className="absolute -bottom-3.5 text-[9px] font-sans font-bold text-slate-400">
                    {rightHandLabel}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
