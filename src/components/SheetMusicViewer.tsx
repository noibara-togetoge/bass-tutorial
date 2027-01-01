import React, { useMemo, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ChordEvent, JudgmentType, NoteEvent, ScoreViewMode } from '../types/bass';
import {
  BASS_STRINGS,
  FINGER_META,
  TAB_STRING_ORDER,
  midiToBassStaffPosition,
  stringFretToMidi,
} from '../utils/music';
import type { NoteHitState } from './RhythmHighway';

interface SheetMusicViewerProps {
  mode: Exclude<ScoreViewMode, 'highway'>;
  notes: NoteEvent[];
  chords?: ChordEvent[];
  preferFlats?: boolean;
  currentBeat: number;
  totalBeats: number;
  isPlaying: boolean;
  noteStates: Record<string, NoteHitState>;
  lastJudgment: { type: JudgmentType; id: number } | null;
  combo: number;
  showNoteNames: boolean;
  showFingers: boolean;
  onPreviewNote?: (note: NoteEvent) => void;
}

const SVG_WIDTH = 960;
const LEFT_MARGIN = 84;
const RIGHT_MARGIN = 18;
const BARS_PER_PAGE = 4;
const BEATS_PER_BAR = 4;
const BEATS_PER_PAGE = BARS_PER_PAGE * BEATS_PER_BAR;

/** 8分音符かどうか判定 */
function isEighthNote(note: NoteEvent): boolean {
  return note.duration < 0.65;
}

/** 2分音符以上（白玉）かどうか判定 */
function isHalfOrLonger(note: NoteEvent): boolean {
  return note.duration >= 1.45;
}

/**
 * 1小節内の8分音符の連桁（ビーム）グループを計算
 * 同じ半小節（0〜1.5拍 / 2〜3.5拍）内で連続する0.5拍間隔の8分音符を束ねる
 */
function buildBeamGroups(barNotes: NoteEvent[], barStartBeat: number): NoteEvent[][] {
  const groups: NoteEvent[][] = [];
  let current: NoteEvent[] = [];

  const flush = () => {
    if (current.length >= 2) {
      groups.push(current);
    }
    current = [];
  };

  for (const note of barNotes) {
    if (!isEighthNote(note)) {
      flush();
      continue;
    }
    const localBeat = note.beat - barStartBeat;
    const halfBar = localBeat < 2 ? 0 : 1;

    if (current.length === 0) {
      current.push(note);
    } else {
      const prev = current[current.length - 1];
      const prevLocal = prev.beat - barStartBeat;
      const prevHalfBar = prevLocal < 2 ? 0 : 1;
      const delta = Math.abs(note.beat - prev.beat - 0.5);

      if (halfBar === prevHalfBar && delta < 0.06 && current.length < 4) {
        current.push(note);
      } else {
        flush();
        current.push(note);
      }
    }
  }
  flush();
  return groups;
}

interface RestMarker {
  beat: number;
  kind: 'quarter' | 'eighth';
}

/** 1小節内の休符位置を検出 */
function computeBarRests(barNotes: NoteEvent[], barStartBeat: number): RestMarker[] {
  const rests: RestMarker[] = [];
  for (let b = 0; b < 4; b++) {
    const absBeat = barStartBeat + b;
    const onBeat = barNotes.find((n) => Math.abs(n.beat - absBeat) < 0.08);
    const offBeat = barNotes.find((n) => Math.abs(n.beat - (absBeat + 0.5)) < 0.08);
    const coveredByEarlier = barNotes.some(
      (n) => n.beat < absBeat - 0.05 && n.beat + n.duration > absBeat + 0.12
    );

    if (!onBeat && !offBeat && !coveredByEarlier) {
      rests.push({ beat: absBeat, kind: 'quarter' });
    } else if (!onBeat && offBeat && !coveredByEarlier) {
      rests.push({ beat: absBeat, kind: 'eighth' });
    } else if (onBeat && !offBeat && onBeat.duration <= 0.58 && onBeat.technique !== 'mute') {
      // 8分音符の直後に裏拍が空いている場合、8分休符を描画（ファンクリズム等が超見やすい）
      rests.push({ beat: absBeat + 0.5, kind: 'eighth' });
    }
  }
  return rests;
}

export const SheetMusicViewer: React.FC<SheetMusicViewerProps> = ({
  mode,
  notes,
  chords = [],
  preferFlats = false,
  currentBeat,
  totalBeats,
  isPlaying,
  noteStates,
  lastJudgment,
  combo,
  showNoteNames,
  showFingers,
  onPreviewNote,
}) => {
  const [manualPage, setManualPage] = useState(0);
  const [showCheatSheet, setShowCheatSheet] = useState(false);

  const totalBars = Math.max(1, Math.ceil(totalBeats / BEATS_PER_BAR));
  const totalPages = Math.max(1, Math.ceil(totalBars / BARS_PER_PAGE));

  // 再生中は現在の拍に合わせて自動ページめくり、停止中は手動ページ切り替え可
  const activePage = isPlaying
    ? Math.min(totalPages - 1, Math.max(0, Math.floor(Math.max(0, currentBeat) / BEATS_PER_PAGE)))
    : Math.min(totalPages - 1, Math.max(0, manualPage));

  const pageStartBar = activePage * BARS_PER_PAGE;
  const barsInThisPage = Math.min(BARS_PER_PAGE, totalBars - pageStartBar);
  const displaySlotBars = Math.min(BARS_PER_PAGE, totalBars);
  const pageStartBeat = pageStartBar * BEATS_PER_BAR;
  const pageEndBeat = pageStartBeat + barsInThisPage * BEATS_PER_BAR;

  const showStaff = mode === 'staff-tab' || mode === 'staff';
  const showTab = mode === 'staff-tab' || mode === 'tab';

  // SVG縦座標設計
  const STAFF_TOP_Y = 58;
  const STAFF_LINE_GAP = 9;
  const STEP_Y = STAFF_LINE_GAP / 2; // 4.5px per diatonic step
  const STAFF_BOTTOM_Y = STAFF_TOP_Y + STAFF_LINE_GAP * 4; // 94 (step 0 = G1)

  const TAB_TOP_Y = showStaff ? 148 : 46;
  const TAB_LINE_GAP = showStaff ? 17 : 20;
  const TAB_BOTTOM_Y = TAB_TOP_Y + TAB_LINE_GAP * 3;
  const TAB_RHYTHM_Y = TAB_BOTTOM_Y + 26;

  const SVG_HEIGHT = showTab
    ? TAB_RHYTHM_Y + (showFingers ? 22 : 16)
    : STAFF_BOTTOM_Y + 52;

  const barWidth = (SVG_WIDTH - LEFT_MARGIN - RIGHT_MARGIN) / displaySlotBars;
  const barPadLeft = 18;
  const barPadRight = 14;
  const usableBarWidth = barWidth - barPadLeft - barPadRight;

  const beatToX = (beat: number): number => {
    const localBar = Math.floor((beat - pageStartBeat) / BEATS_PER_BAR);
    const beatInBar = beat - pageStartBeat - localBar * BEATS_PER_BAR;
    return LEFT_MARGIN + localBar * barWidth + barPadLeft + (beatInBar / BEATS_PER_BAR) * usableBarWidth;
  };

  const stepToStaffY = (diatonicStep: number): number =>
    STAFF_BOTTOM_Y - diatonicStep * STEP_Y;

  const stringToTabY = (stringNum: 1 | 2 | 3 | 4): number => {
    const idx = TAB_STRING_ORDER.indexOf(stringNum);
    return TAB_TOP_Y + idx * TAB_LINE_GAP;
  };

  // 現在ページのノーツ・小節別データ
  const pageData = useMemo(() => {
    const bars: {
      barIndex: number;
      startBeat: number;
      barNotes: NoteEvent[];
      beamGroups: NoteEvent[][];
      beamedIds: Set<string>;
      rests: RestMarker[];
      barChords: ChordEvent[];
    }[] = [];

    for (let i = 0; i < barsInThisPage; i++) {
      const barIndex = pageStartBar + i;
      const startBeat = barIndex * BEATS_PER_BAR;
      const endBeat = startBeat + BEATS_PER_BAR;
      const barNotes = notes
        .filter((n) => n.beat >= startBeat - 0.01 && n.beat < endBeat - 0.01)
        .sort((a, b) => a.beat - b.beat);
      const beamGroups = buildBeamGroups(barNotes, startBeat);
      const beamedIds = new Set<string>();
      beamGroups.forEach((grp) => grp.forEach((nt) => beamedIds.add(nt.id)));
      const rests = computeBarRests(barNotes, startBeat);

      // 重複する同一コード連続を間引いて小節内コード表示を見やすく整理
      const rawChords = chords.filter(
        (c) => c.beat >= startBeat - 0.01 && c.beat < endBeat - 0.01
      );
      const barChords: ChordEvent[] = [];
      for (const c of rawChords) {
        const last = barChords[barChords.length - 1];
        if (!last || last.symbol !== c.symbol) {
          barChords.push(c);
        }
      }

      bars.push({
        barIndex,
        startBeat,
        barNotes,
        beamGroups,
        beamedIds,
        rests,
        barChords,
      });
    }
    return bars;
  }, [barsInThisPage, pageStartBar, notes, chords]);

  // 再生カーソルX座標
  const showPlayhead = currentBeat >= pageStartBeat - 0.05 && currentBeat <= pageEndBeat + 0.05;
  const clampedBeat = Math.max(pageStartBeat, Math.min(pageEndBeat - 0.01, currentBeat));
  const playheadX = beatToX(clampedBeat);

  // 次のノーツ情報（リアルタイムヒント）
  const upcomingNote = notes.find((n) => n.beat >= currentBeat - 0.15);

  return (
    <div className="relative w-full rounded-2xl bg-[#0C1019] border border-white/10 overflow-hidden shadow-2xl select-none">
      {/* 上部スコア・ステータスバー */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 border-b border-white/10 bg-white/[0.02] text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-cyan-400 tracking-wider">
            {mode === 'staff-tab'
              ? 'BAND SCORE (五線譜 + TAB)'
              : mode === 'staff'
                ? 'BASS CLEF (五線譜)'
                : 'BASS TAB (4弦タブ譜)'}
          </span>
          {totalPages > 1 && (
            <div className="flex items-center gap-1 bg-slate-900/90 border border-white/10 rounded-lg px-1.5 py-0.5">
              <button
                type="button"
                disabled={isPlaying || activePage === 0}
                onClick={() => setManualPage((p) => Math.max(0, p - 1))}
                className="p-0.5 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                aria-label="前のページ"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-[11px] text-slate-300 px-1">
                {pageStartBar + 1}〜{pageStartBar + barsInThisPage}小節
                <span className="text-slate-500 ml-1">
                  ({activePage + 1}/{totalPages})
                </span>
              </span>
              <button
                type="button"
                disabled={isPlaying || activePage >= totalPages - 1}
                onClick={() => setManualPage((p) => Math.min(totalPages - 1, p + 1))}
                className="p-0.5 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                aria-label="次のページ"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {upcomingNote && (
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-900/90 border border-white/10 text-[11px]">
              <span className="text-slate-400">次:</span>
              <span
                className="font-bold"
                style={{ color: BASS_STRINGS[upcomingNote.string].color }}
              >
                {upcomingNote.string}弦
              </span>
              <span className="font-mono text-white font-bold">
                {upcomingNote.technique === 'mute'
                  ? '×(止)'
                  : upcomingNote.technique === 'ghost'
                    ? '(×)'
                    : upcomingNote.fret === 0
                      ? '開放0'
                      : `${upcomingNote.fret}F`}
              </span>
              <span className="font-mono text-cyan-300">
                (
                {
                  midiToBassStaffPosition(
                    stringFretToMidi(upcomingNote.string, upcomingNote.fret),
                    preferFlats
                  ).displayName
                }
                )
              </span>
            </div>
          )}

          {combo >= 2 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 font-mono font-bold text-[11px]">
              🔥 {combo}
            </span>
          )}

          <button
            type="button"
            onClick={() => setShowCheatSheet((v) => !v)}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${
              showCheatSheet
                ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            <BookOpen className="w-3 h-3" />
            読み方ガイド
          </button>
        </div>
      </div>

      {/* 折りたたみ式：五線譜＆TAB譜カンタン読み方チートシート */}
      {showCheatSheet && (
        <div className="px-4 py-3 bg-[#111827]/95 border-b border-cyan-400/20 text-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1">
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10">
                <div className="font-bold text-cyan-300 mb-1">🎼 ヘ音記号の開放弦位置</div>
                <div className="space-y-0.5 text-[11px] text-slate-300">
                  <div>• <span className="text-rose-400 font-bold">4弦 E</span>：五線の下の加線（一番低い）</div>
                  <div>• <span className="text-amber-300 font-bold">3弦 A</span>：下から1番目の「間」</div>
                  <div>• <span className="text-sky-300 font-bold">2弦 D</span>：ど真ん中（第3線）</div>
                  <div>• <span className="text-emerald-300 font-bold">1弦 G</span>：一番上の「間」</div>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10">
                <div className="font-bold text-amber-300 mb-1">📑 TAB譜＆リズム記号</div>
                <div className="space-y-0.5 text-[11px] text-slate-300">
                  <div>• 上から <strong>1弦(G)→2弦(D)→3弦(A)→4弦(E)</strong></div>
                  <div>• 白玉(○)＝2分音符 / 黒玉(●)＝4分音符</div>
                  <div>• 横線で繋がった音符＝8分音符（タタッ）</div>
                  <div>• 音符をクリックすると音を確認できます！</div>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10">
                <div className="font-bold text-purple-300 mb-1">⚡ 奏法マーク</div>
                <div className="space-y-0.5 text-[11px] text-slate-300">
                  <div>• <strong>H / P</strong>：ハンマリング / プリング</div>
                  <div>• <strong>/</strong>：スライド（指を滑らせる）</div>
                  <div>• <strong>× / (×)</strong>：ミュート / ゴーストノート</div>
                  <div>• <strong>S / POP</strong>：親指スラップ / プル</div>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowCheatSheet(false)}
              className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
              aria-label="閉じる"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* カウントイン表示 */}
      {currentBeat < 0 && isPlaying && (
        <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none bg-slate-950/40 backdrop-blur-[1px]">
          <div className="flex flex-col items-center">
            <span className="text-xs font-mono tracking-widest text-cyan-300 uppercase mb-1">
              COUNT IN
            </span>
            <span className="text-5xl font-black font-mono text-white drop-shadow-[0_0_24px_rgba(56,189,248,0.85)]">
              {Math.max(1, Math.ceil(-currentBeat))}
            </span>
          </div>
        </div>
      )}

      {/* リアルタイム判定バッジ */}
      {lastJudgment && isPlaying && (
        <div
          key={lastJudgment.id}
          className="absolute z-30 top-11 right-4 pointer-events-none animate-bounce"
        >
          <span
            className={`px-2.5 py-0.5 rounded-md font-mono font-black text-xs tracking-wider shadow-lg ${
              lastJudgment.type === 'PERFECT'
                ? 'bg-emerald-400 text-slate-950'
                : lastJudgment.type === 'GOOD'
                  ? 'bg-cyan-400 text-slate-950'
                  : 'bg-rose-500 text-white'
            }`}
          >
            {lastJudgment.type}!
          </span>
        </div>
      )}

      {/* メインSVG楽譜（モバイルでも崩れず横スクロール可能） */}
      <div className="w-full overflow-x-auto px-1 sm:px-2 py-2">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="w-full min-w-[680px] h-auto block"
          role="img"
          aria-label="ベース楽譜・TAB譜"
        >
          {/* ======== 1. 五線譜ライン＆ヘ音記号 ======== */}
          {showStaff && (
            <g>
              {[0, 1, 2, 3, 4].map((lineIdx) => {
                const y = STAFF_TOP_Y + lineIdx * STAFF_LINE_GAP;
                const isFLine = lineIdx === 1; // 第4線(F)
                return (
                  <line
                    key={`staff-line-${lineIdx}`}
                    x1={16}
                    y1={y}
                    x2={SVG_WIDTH - RIGHT_MARGIN}
                    y2={y}
                    stroke={isFLine ? 'rgba(148,163,184,0.45)' : 'rgba(148,163,184,0.3)'}
                    strokeWidth={1}
                  />
                );
              })}

              {/* 精密なヘ音記号 (Bass Clef) ベクター描画 */}
              <g transform={`translate(22, ${STAFF_TOP_Y})`}>
                {/* 起点の丸（第4線 F） */}
                <circle cx={6} cy={STAFF_LINE_GAP} r={3.6} fill="#E2E8F0" />
                {/* 優雅なカール曲線 */}
                <path
                  d={`M 6 ${STAFF_LINE_GAP} C 3 0, 22 -3, 22 ${STAFF_LINE_GAP * 1.15} C 22 ${STAFF_LINE_GAP * 2.4}, 12 ${STAFF_LINE_GAP * 3.3}, 2 ${STAFF_LINE_GAP * 3.85}`}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth={2.7}
                  strokeLinecap="round"
                />
                {/* Fの線を挟む2つの点 */}
                <circle cx={27.5} cy={STAFF_LINE_GAP * 0.52} r={2.1} fill="#38BDF8" />
                <circle cx={27.5} cy={STAFF_LINE_GAP * 1.52} r={2.1} fill="#38BDF8" />
              </g>

              {/* 4/4 拍子記号 */}
              <text
                x={63}
                y={STAFF_TOP_Y + STAFF_LINE_GAP * 1.75}
                fill="#94A3B8"
                fontSize={14}
                fontWeight={800}
                fontFamily="JetBrains Mono, monospace"
                textAnchor="middle"
              >
                4
              </text>
              <text
                x={63}
                y={STAFF_TOP_Y + STAFF_LINE_GAP * 3.75}
                fill="#94A3B8"
                fontSize={14}
                fontWeight={800}
                fontFamily="JetBrains Mono, monospace"
                textAnchor="middle"
              >
                4
              </text>
            </g>
          )}

          {/* ======== 2. 4線TAB譜ライン＆TABクレフ ======== */}
          {showTab && (
            <g>
              {TAB_STRING_ORDER.map((strNum, idx) => {
                const y = TAB_TOP_Y + idx * TAB_LINE_GAP;
                const meta = BASS_STRINGS[strNum];
                return (
                  <g key={`tab-line-${strNum}`}>
                    <line
                      x1={16}
                      y1={y}
                      x2={SVG_WIDTH - RIGHT_MARGIN}
                      y2={y}
                      stroke="rgba(148,163,184,0.34)"
                      strokeWidth={1 + (strNum - 1) * 0.22}
                    />
                    {/* 左端の弦カラー＆音名マーカー (G / D / A / E) */}
                    <circle cx={22} cy={y} r={2.5} fill={meta.color} />
                    <text
                      x={32}
                      y={y + 3.5}
                      fill={meta.color}
                      fontSize={10}
                      fontWeight={800}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {meta.name}
                    </text>
                  </g>
                );
              })}

              {/* 縦書き TAB マーク */}
              {['T', 'A', 'B'].map((ch, i) => (
                <text
                  key={ch}
                  x={60}
                  y={TAB_TOP_Y + 7 + i * (TAB_LINE_GAP * 1.35)}
                  fill="#94A3B8"
                  fontSize={12}
                  fontWeight={900}
                  fontFamily="JetBrains Mono, monospace"
                  textAnchor="middle"
                >
                  {ch}
                </text>
              ))}
            </g>
          )}

          {/* 2段譜の左端連結ブラケット */}
          {showStaff && showTab && (
            <line
              x1={16}
              y1={STAFF_TOP_Y}
              x2={16}
              y2={TAB_BOTTOM_Y}
              stroke="#64748B"
              strokeWidth={2.2}
            />
          )}

          {/* ======== 3. 小節線・拍ガイド・コードネーム ======== */}
          {pageData.map((bar, idx) => {
            const xStart = LEFT_MARGIN + idx * barWidth;
            const xEnd = xStart + barWidth;
            const isFinalBar = bar.barIndex === totalBars - 1;
            const isCurrentBar =
              currentBeat >= bar.startBeat && currentBeat < bar.startBeat + BEATS_PER_BAR;

            return (
              <g key={`bar-${bar.barIndex}`}>
                {/* 現在演奏中の小節をほのかにハイライト */}
                {isPlaying && isCurrentBar && (
                  <rect
                    x={xStart}
                    y={showStaff ? STAFF_TOP_Y - 12 : TAB_TOP_Y - 12}
                    width={barWidth}
                    height={
                      (showTab ? TAB_BOTTOM_Y + 12 : STAFF_BOTTOM_Y + 12) -
                      (showStaff ? STAFF_TOP_Y - 12 : TAB_TOP_Y - 12)
                    }
                    fill="rgba(56,189,248,0.045)"
                  />
                )}

                {/* 小節番号 */}
                <text
                  x={xStart + 4}
                  y={showStaff ? STAFF_TOP_Y - 22 : TAB_TOP_Y - 18}
                  fill="#64748B"
                  fontSize={10}
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={700}
                >
                  {bar.barIndex + 1}
                </text>

                {/* コードネーム表示 */}
                {bar.barChords.map((chord, cIdx) => {
                  const cx = beatToX(chord.beat);
                  return (
                    <g key={`chord-${bar.barIndex}-${cIdx}`}>
                      <rect
                        x={cx - 10}
                        y={showStaff ? 8 : 6}
                        width={Math.max(28, chord.symbol.length * 8.2 + 12)}
                        height={18}
                        rx={5}
                        fill="rgba(14,165,233,0.16)"
                        stroke="rgba(56,189,248,0.4)"
                        strokeWidth={0.8}
                      />
                      <text
                        x={cx - 10 + Math.max(28, chord.symbol.length * 8.2 + 12) / 2}
                        y={showStaff ? 20 : 18}
                        fill="#7DD3FC"
                        fontSize={11}
                        fontWeight={800}
                        fontFamily="JetBrains Mono, monospace"
                        textAnchor="middle"
                      >
                        {chord.symbol}
                      </text>
                    </g>
                  );
                })}

                {/* 小節内のうっすら4拍ガイドドット */}
                {[1, 2, 3].map((b) => {
                  const bx = beatToX(bar.startBeat + b);
                  return (
                    <line
                      key={`beat-${bar.barIndex}-${b}`}
                      x1={bx}
                      y1={showStaff ? STAFF_TOP_Y : TAB_TOP_Y}
                      x2={bx}
                      y2={showTab ? TAB_BOTTOM_Y : STAFF_BOTTOM_Y}
                      stroke="rgba(148,163,184,0.07)"
                      strokeDasharray="2 4"
                    />
                  );
                })}

                {/* 小節の区切り線（終止線は二重線） */}
                <line
                  x1={xEnd}
                  y1={showStaff ? STAFF_TOP_Y : TAB_TOP_Y}
                  x2={xEnd}
                  y2={showTab ? TAB_BOTTOM_Y : STAFF_BOTTOM_Y}
                  stroke={isFinalBar ? '#E2E8F0' : 'rgba(148,163,184,0.48)'}
                  strokeWidth={isFinalBar ? 3 : 1.2}
                />
                {isFinalBar && (
                  <line
                    x1={xEnd - 5}
                    y1={showStaff ? STAFF_TOP_Y : TAB_TOP_Y}
                    x2={xEnd - 5}
                    y2={showTab ? TAB_BOTTOM_Y : STAFF_BOTTOM_Y}
                    stroke="#94A3B8"
                    strokeWidth={1.1}
                  />
                )}

                {/* ======== 4. 休符描画 ======== */}
                {bar.rests.map((rest, rIdx) => {
                  const rx = beatToX(rest.beat);
                  return (
                    <g key={`rest-${bar.barIndex}-${rIdx}`} opacity={0.72}>
                      {showStaff &&
                        (rest.kind === 'quarter' ? (
                          <path
                            d={`M ${rx - 2} ${STAFF_TOP_Y + 9} L ${rx + 3} ${STAFF_TOP_Y + 15} L ${rx - 2} ${STAFF_TOP_Y + 21} C ${rx + 2} ${STAFF_TOP_Y + 24}, ${rx + 2} ${STAFF_TOP_Y + 28}, ${rx - 2} ${STAFF_TOP_Y + 30}`}
                            fill="none"
                            stroke="#94A3B8"
                            strokeWidth={1.8}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        ) : (
                          <g>
                            <circle cx={rx - 1.5} cy={STAFF_TOP_Y + 14} r={2} fill="#94A3B8" />
                            <path
                              d={`M ${rx - 1} ${STAFF_TOP_Y + 15} Q ${rx + 4} ${STAFF_TOP_Y + 16} ${rx + 2} ${STAFF_TOP_Y + 26}`}
                              fill="none"
                              stroke="#94A3B8"
                              strokeWidth={1.5}
                            />
                          </g>
                        ))}
                      {showTab && (
                        <text
                          x={rx}
                          y={TAB_RHYTHM_Y - 6}
                          fill="#64748B"
                          fontSize={11}
                          fontFamily="JetBrains Mono, monospace"
                          textAnchor="middle"
                        >
                          {rest.kind === 'quarter' ? '𝄽' : '𝄾'}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* ======== 5. 8分音符連桁（ビーム）描画 ======== */}
                {bar.beamGroups.map((group, gIdx) => {
                  const first = group[0];
                  const last = group[group.length - 1];
                  const x1 = beatToX(first.beat);
                  const x2 = beatToX(last.beat);

                  // 五線譜ビームの向き（グループの平均音高で決定）
                  const avgStep =
                    group.reduce(
                      (acc, nt) =>
                        acc +
                        midiToBassStaffPosition(
                          stringFretToMidi(nt.string, nt.fret),
                          preferFlats
                        ).diatonicStep,
                      0
                    ) / group.length;
                  const stemUp = avgStep < 4;
                  const staffBeamY = stemUp
                    ? Math.min(
                        ...group.map((nt) =>
                          stepToStaffY(
                            midiToBassStaffPosition(
                              stringFretToMidi(nt.string, nt.fret),
                              preferFlats
                            ).diatonicStep
                          )
                        )
                      ) - 24
                    : Math.max(
                        ...group.map((nt) =>
                          stepToStaffY(
                            midiToBassStaffPosition(
                              stringFretToMidi(nt.string, nt.fret),
                              preferFlats
                            ).diatonicStep
                          )
                        )
                      ) + 24;
                  const clampedStaffBeamY = Math.max(30, Math.min(STAFF_BOTTOM_Y + 32, staffBeamY));

                  return (
                    <g key={`beam-${bar.barIndex}-${gIdx}`}>
                      {showStaff && (
                        <>
                          {group.map((nt) => {
                            const nx = beatToX(nt.beat);
                            const pos = midiToBassStaffPosition(
                              stringFretToMidi(nt.string, nt.fret),
                              preferFlats
                            );
                            const ny = stepToStaffY(pos.diatonicStep);
                            const sx = stemUp ? nx + 5 : nx - 5;
                            return (
                              <line
                                key={`s-stem-${nt.id}`}
                                x1={sx}
                                y1={ny}
                                x2={sx}
                                y2={clampedStaffBeamY}
                                stroke="#94A3B8"
                                strokeWidth={1.3}
                              />
                            );
                          })}
                          <line
                            x1={stemUp ? x1 + 5 : x1 - 5}
                            y1={clampedStaffBeamY}
                            x2={stemUp ? x2 + 5 : x2 - 5}
                            y2={clampedStaffBeamY}
                            stroke="#CBD5E1"
                            strokeWidth={3.2}
                            strokeLinecap="butt"
                          />
                        </>
                      )}

                      {showTab && (
                        <>
                          {group.map((nt) => {
                            const nx = beatToX(nt.beat);
                            return (
                              <line
                                key={`t-stem-${nt.id}`}
                                x1={nx}
                                y1={TAB_BOTTOM_Y + 9}
                                x2={nx}
                                y2={TAB_RHYTHM_Y}
                                stroke="#94A3B8"
                                strokeWidth={1.3}
                              />
                            );
                          })}
                          <line
                            x1={x1}
                            y1={TAB_RHYTHM_Y}
                            x2={x2}
                            y2={TAB_RHYTHM_Y}
                            stroke="#CBD5E1"
                            strokeWidth={3}
                          />
                        </>
                      )}
                    </g>
                  );
                })}

                {/* ======== 6. 各音符（五線譜音符＋TAB数字＋奏法記号） ======== */}
                {bar.barNotes.map((note, nIdx) => {
                  const nx = beatToX(note.beat);
                  const midi = stringFretToMidi(note.string, note.fret);
                  const staffPos = midiToBassStaffPosition(midi, preferFlats);
                  const staffY = stepToStaffY(staffPos.diatonicStep);
                  const tabY = stringToTabY(note.string);
                  const strMeta = BASS_STRINGS[note.string];

                  const state = noteStates[note.id];
                  const isHit = state?.status === 'hit';
                  const isMiss = state?.status === 'miss';
                  const isNear = Math.abs(note.beat - currentBeat) <= 0.22 && isPlaying;
                  const isMute = note.technique === 'mute';
                  const isGhost = note.technique === 'ghost';
                  const isPerc = isMute || isGhost;
                  const isHammer = note.technique === 'hammer';
                  const isPull = note.technique === 'pull';
                  const isSlide = note.technique === 'slide';
                  const isSlap = note.technique === 'slap';
                  const isPop = note.technique === 'pop';
                  const isHalf = isHalfOrLonger(note);
                  const isEighth = isEighthNote(note);
                  const isBeamed = bar.beamedIds.has(note.id);

                  const noteColor = isHit
                    ? '#34D399'
                    : isMiss
                      ? '#F43F5E'
                      : isNear
                        ? '#FFFFFF'
                        : isSlap
                          ? '#FB7185'
                          : isPop
                            ? '#FBBF24'
                            : '#F1F5F9';

                  const tabBgColor = isHit
                    ? '#059669'
                    : isMiss
                      ? '#475569'
                      : isNear
                        ? '#38BDF8'
                        : '#0C1019';

                  const tabTextColor = isNear ? '#080A10' : isHit ? '#ECFDF5' : strMeta.color;
                  const stemUp = staffPos.diatonicStep < 4;

                  // H / P / Slide のスラー（前の音と繋ぐ）
                  const prevNote = nIdx > 0 ? bar.barNotes[nIdx - 1] : null;
                  const prevX = prevNote ? beatToX(prevNote.beat) : null;

                  return (
                    <g
                      key={note.id}
                      className={onPreviewNote ? 'cursor-pointer' : undefined}
                      onClick={() => onPreviewNote?.(note)}
                    >
                      {/* アクティブノーツ縦のほのかな発光 */}
                      {isNear && (
                        <circle
                          cx={nx}
                          cy={showStaff ? staffY : tabY}
                          r={14}
                          fill="rgba(56,189,248,0.22)"
                        />
                      )}

                      {/* ---- A. 五線譜音符 ---- */}
                      {showStaff && (
                        <g>
                          {/* 加線 (Ledger Lines) */}
                          {staffPos.ledgerLines.map((ls) => {
                            const ly = stepToStaffY(ls);
                            return (
                              <line
                                key={`ledger-${note.id}-${ls}`}
                                x1={nx - 10}
                                y1={ly}
                                x2={nx + 10}
                                y2={ly}
                                stroke="#94A3B8"
                                strokeWidth={1.2}
                              />
                            );
                          })}

                          {/* 臨時記号 (♯ / ♭) */}
                          {!isPerc && staffPos.accidental && (
                            <text
                              x={nx - 12}
                              y={staffY + 4}
                              fill={noteColor}
                              fontSize={12}
                              fontWeight={800}
                              textAnchor="middle"
                            >
                              {staffPos.accidental === '#' ? '♯' : '♭'}
                            </text>
                          )}

                          {/* 音符ヘッド（× / 白玉 / 黒玉） */}
                          {isPerc ? (
                            <g stroke={noteColor} strokeWidth={1.8}>
                              <line x1={nx - 4} y1={staffY - 4} x2={nx + 4} y2={staffY + 4} />
                              <line x1={nx + 4} y1={staffY - 4} x2={nx - 4} y2={staffY + 4} />
                            </g>
                          ) : (
                            <ellipse
                              cx={nx}
                              cy={staffY}
                              rx={5.6}
                              ry={4.1}
                              transform={`rotate(-18 ${nx} ${staffY})`}
                              fill={isHalf ? '#0C1019' : noteColor}
                              stroke={noteColor}
                              strokeWidth={isHalf ? 2 : 1}
                            />
                          )}

                          {/* 単独音符の符尾（ビームに属さない4分・2分・単独8分） */}
                          {!isBeamed && (
                            <g>
                              <line
                                x1={stemUp ? nx + 5 : nx - 5}
                                y1={staffY}
                                x2={stemUp ? nx + 5 : nx - 5}
                                y2={stemUp ? staffY - 25 : staffY + 25}
                                stroke={noteColor}
                                strokeWidth={1.35}
                              />
                              {isEighth && (
                                <path
                                  d={
                                    stemUp
                                      ? `M ${nx + 5} ${staffY - 25} Q ${nx + 13} ${staffY - 19} ${nx + 10} ${staffY - 11}`
                                      : `M ${nx - 5} ${staffY + 25} Q ${nx + 3} ${staffY + 19} ${nx} ${staffY + 11}`
                                  }
                                  fill="none"
                                  stroke={noteColor}
                                  strokeWidth={1.8}
                                  strokeLinecap="round"
                                />
                              )}
                            </g>
                          )}

                          {/* 音名補助ラベル (E, G, A...) */}
                          {showNoteNames && !isPerc && (
                            <text
                              x={nx}
                              y={STAFF_BOTTOM_Y + 25}
                              fill={isNear ? '#38BDF8' : '#94A3B8'}
                              fontSize={9.5}
                              fontWeight={700}
                              fontFamily="JetBrains Mono, monospace"
                              textAnchor="middle"
                            >
                              {staffPos.displayName}
                            </text>
                          )}

                          {/* 奏法タグ（五線譜単独モード時） */}
                          {!showTab && (isHammer || isPull || isSlide || isSlap || isPop) && (
                            <text
                              x={nx}
                              y={STAFF_TOP_Y - 8}
                              fill={
                                isSlap
                                  ? '#FB7185'
                                  : isPop
                                    ? '#FBBF24'
                                    : isSlide
                                      ? '#38BDF8'
                                      : '#C084FC'
                              }
                              fontSize={9}
                              fontWeight={900}
                              fontFamily="JetBrains Mono, monospace"
                              textAnchor="middle"
                            >
                              {isHammer
                                ? 'H'
                                : isPull
                                  ? 'P'
                                  : isSlide
                                    ? '/'
                                    : isSlap
                                      ? 'S'
                                      : 'POP'}
                            </text>
                          )}
                        </g>
                      )}

                      {/* ---- B. TAB譜フレット番号＆リズム棒 ---- */}
                      {showTab && (
                        <g>
                          {/* H / P スラー曲線 or スライド斜線 */}
                          {prevX !== null && (isHammer || isPull) && (
                            <g>
                              <path
                                d={`M ${prevX + 6} ${tabY - 8} Q ${(prevX + nx) / 2} ${tabY - 19} ${nx - 6} ${tabY - 8}`}
                                fill="none"
                                stroke="#C084FC"
                                strokeWidth={1.3}
                              />
                              <text
                                x={(prevX + nx) / 2}
                                y={tabY - 16}
                                fill="#D8B4FE"
                                fontSize={8.5}
                                fontWeight={900}
                                fontFamily="JetBrains Mono, monospace"
                                textAnchor="middle"
                              >
                                {isHammer ? 'H' : 'P'}
                              </text>
                            </g>
                          )}
                          {prevX !== null && isSlide && (
                            <line
                              x1={prevX + 8}
                              y1={tabY + 4}
                              x2={nx - 8}
                              y2={tabY - 4}
                              stroke="#38BDF8"
                              strokeWidth={1.8}
                            />
                          )}

                          {/* 弦の線を数字の裏で消すための背景ピル */}
                          <rect
                            x={nx - 10}
                            y={tabY - 8.5}
                            width={20}
                            height={17}
                            rx={4.5}
                            fill={tabBgColor}
                            stroke={
                              isNear
                                ? '#FFFFFF'
                                : isHit
                                  ? '#34D399'
                                  : isPerc
                                    ? '#64748B'
                                    : 'transparent'
                            }
                            strokeWidth={isNear || isHit ? 1.4 : 0.8}
                          />

                          {/* フレット番号（0〜12, ×） */}
                          <text
                            x={nx}
                            y={tabY + 4.5}
                            fill={tabTextColor}
                            fontSize={12.5}
                            fontWeight={900}
                            fontFamily="JetBrains Mono, monospace"
                            textAnchor="middle"
                          >
                            {isGhost ? '(×)' : isMute ? '×' : note.fret}
                          </text>

                          {/* スラップ / プル / スライド先頭バッジ */}
                          {(isSlap || isPop) && (
                            <text
                              x={nx}
                              y={TAB_TOP_Y - 8}
                              fill={isSlap ? '#FB7185' : '#FBBF24'}
                              fontSize={9}
                              fontWeight={900}
                              fontFamily="JetBrains Mono, monospace"
                              textAnchor="middle"
                            >
                              {isSlap ? 'S' : 'P'}
                            </text>
                          )}

                          {/* TAB下の単独リズム棒（ビーム対象外） */}
                          {!isBeamed && (
                            <g>
                              <line
                                x1={nx}
                                y1={TAB_BOTTOM_Y + (isHalf ? 15 : 9)}
                                x2={nx}
                                y2={TAB_RHYTHM_Y}
                                stroke={isHit ? '#34D399' : '#94A3B8'}
                                strokeWidth={1.3}
                              />
                              {isEighth && (
                                <path
                                  d={`M ${nx} ${TAB_RHYTHM_Y} Q ${nx + 8} ${TAB_RHYTHM_Y - 3} ${nx + 7} ${TAB_RHYTHM_Y - 10}`}
                                  fill="none"
                                  stroke="#CBD5E1"
                                  strokeWidth={1.6}
                                  strokeLinecap="round"
                                />
                              )}
                            </g>
                          )}

                          {/* 左手指番号ヒント（オプション） */}
                          {showFingers && !isPerc && note.finger > 0 && (
                            <text
                              x={nx}
                              y={TAB_RHYTHM_Y + 13}
                              fill={FINGER_META[note.finger].color}
                              fontSize={9}
                              fontWeight={800}
                              fontFamily="JetBrains Mono, monospace"
                              textAnchor="middle"
                            >
                              {note.finger}
                            </text>
                          )}
                        </g>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* ======== 7. リアルタイム再生プレイヘッド ======== */}
          {showPlayhead && (
            <g className="pointer-events-none">
              <line
                x1={playheadX}
                y1={showStaff ? STAFF_TOP_Y - 14 : TAB_TOP_Y - 14}
                x2={playheadX}
                y2={showTab ? TAB_RHYTHM_Y + 4 : STAFF_BOTTOM_Y + 16}
                stroke="#38BDF8"
                strokeWidth={2.5}
                opacity={0.92}
              />
              <polygon
                points={`${playheadX - 5},${(showStaff ? STAFF_TOP_Y : TAB_TOP_Y) - 18} ${playheadX + 5},${(showStaff ? STAFF_TOP_Y : TAB_TOP_Y) - 18} ${playheadX},${(showStaff ? STAFF_TOP_Y : TAB_TOP_Y) - 11}`}
                fill="#38BDF8"
              />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
