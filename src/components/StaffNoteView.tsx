import React from 'react';
import type { BassStringNumber } from '../types/bass';
import {
  BASS_STRINGS,
  TAB_STRING_ORDER,
  midiToBassStaffPosition,
  stringFretToMidi,
} from '../utils/music';
import { playBassNote } from '../audio/BassSynth';

export interface ScoreDisplayNote {
  string: BassStringNumber;
  fret: number;
  label?: string;
  active?: boolean;
  highlight?: boolean;
}

interface StaffNoteViewProps {
  notes: ScoreDisplayNote[];
  showStaff?: boolean;
  showTab?: boolean;
  preferFlats?: boolean;
  showLabels?: boolean;
  onNoteClick?: (note: ScoreDisplayNote, index: number) => void;
}

/**
 * シンプルで見やすいSVG 五線譜（ヘ音記号）＆ TAB譜 コンポーネント
 */
export const StaffNoteView: React.FC<StaffNoteViewProps> = ({
  notes,
  showStaff = true,
  showTab = true,
  preferFlats = false,
  showLabels = true,
  onNoteClick,
}) => {
  const LEFT_CLEF_W = 86;
  const RIGHT_PAD = 28;
  const count = Math.max(1, notes.length);
  const NOTE_SPACING = count <= 4 ? 110 : count <= 8 ? 78 : 56;
  const SVG_W = Math.max(420, LEFT_CLEF_W + count * NOTE_SPACING + RIGHT_PAD);

  const STAFF_TOP = 38;
  const STAFF_GAP = 10;
  const STEP_Y = STAFF_GAP / 2;
  const STAFF_BOTTOM = STAFF_TOP + STAFF_GAP * 4; // 78 (step 0 = G1)

  const TAB_TOP = showStaff ? 128 : 34;
  const TAB_GAP = 18;
  const TAB_BOTTOM = TAB_TOP + TAB_GAP * 3;

  const SVG_H = showTab ? TAB_BOTTOM + (showLabels ? 34 : 20) : STAFF_BOTTOM + (showLabels ? 44 : 28);

  const stepToY = (step: number) => STAFF_BOTTOM - step * STEP_Y;
  const stringToTabY = (s: BassStringNumber) => TAB_TOP + TAB_STRING_ORDER.indexOf(s) * TAB_GAP;

  const noteX = (idx: number) => {
    const usable = SVG_W - LEFT_CLEF_W - RIGHT_PAD;
    if (count === 1) return LEFT_CLEF_W + usable / 2;
    return LEFT_CLEF_W + ((idx + 0.5) / count) * usable;
  };

  return (
    <div className="w-full overflow-x-auto select-none">
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="w-full h-auto block"
        style={{ minWidth: Math.min(SVG_W, 560) }}
        role="img"
        aria-label="五線譜とタブ譜"
      >
        {/* 五線譜 */}
        {showStaff && (
          <g>
            {[0, 1, 2, 3, 4].map((i) => {
              const y = STAFF_TOP + i * STAFF_GAP;
              return (
                <line
                  key={`sl-${i}`}
                  x1={18}
                  y1={y}
                  x2={SVG_W - 14}
                  y2={y}
                  stroke={i === 1 ? '#475569' : '#334155'}
                  strokeWidth={1.1}
                />
              );
            })}

            {/* ヘ音記号（Bass Clef） */}
            <g transform={`translate(24, ${STAFF_TOP})`}>
              <circle cx={6} cy={STAFF_GAP} r={3.8} fill="#E2E8F0" />
              <path
                d={`M 6 ${STAFF_GAP} C 3 0, 24 -3, 24 ${STAFF_GAP * 1.15} C 24 ${STAFF_GAP * 2.5}, 13 ${STAFF_GAP * 3.4}, 2 ${STAFF_GAP * 3.9}`}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth={2.6}
                strokeLinecap="round"
              />
              <circle cx={30} cy={STAFF_GAP * 0.52} r={2.2} fill="#38BDF8" />
              <circle cx={30} cy={STAFF_GAP * 1.52} r={2.2} fill="#38BDF8" />
            </g>
          </g>
        )}

        {/* 4線TAB譜 */}
        {showTab && (
          <g>
            {TAB_STRING_ORDER.map((s, i) => {
              const y = TAB_TOP + i * TAB_GAP;
              const meta = BASS_STRINGS[s];
              return (
                <g key={`tl-${s}`}>
                  <line
                    x1={18}
                    y1={y}
                    x2={SVG_W - 14}
                    y2={y}
                    stroke="#334155"
                    strokeWidth={1.1}
                  />
                  <text
                    x={26}
                    y={y + 3.5}
                    fill="#64748B"
                    fontSize={10}
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight={700}
                  >
                    {meta.name}
                  </text>
                </g>
              );
            })}
            {['T', 'A', 'B'].map((ch, i) => (
              <text
                key={ch}
                x={52}
                y={TAB_TOP + 8 + i * (TAB_GAP * 1.32)}
                fill="#64748B"
                fontSize={11}
                fontFamily="JetBrains Mono, monospace"
                fontWeight={700}
                textAnchor="middle"
              >
                {ch}
              </text>
            ))}
          </g>
        )}

        {/* 左端縦線 */}
        <line
          x1={18}
          y1={showStaff ? STAFF_TOP : TAB_TOP}
          x2={18}
          y2={showTab ? TAB_BOTTOM : STAFF_BOTTOM}
          stroke="#475569"
          strokeWidth={1.8}
        />

        {/* 右端縦線 */}
        <line
          x1={SVG_W - 14}
          y1={showStaff ? STAFF_TOP : TAB_TOP}
          x2={SVG_W - 14}
          y2={showTab ? TAB_BOTTOM : STAFF_BOTTOM}
          stroke="#475569"
          strokeWidth={1.8}
        />

        {/* 音符とTAB数字 */}
        {notes.map((note, idx) => {
          const x = noteX(idx);
          const midi = stringFretToMidi(note.string, note.fret);
          const staffPos = midiToBassStaffPosition(midi, preferFlats);
          const yStaff = stepToY(staffPos.diatonicStep);
          const yTab = stringToTabY(note.string);

          const isAccent = note.active || note.highlight;
          const color = note.active ? '#38BDF8' : note.highlight ? '#F59E0B' : '#E2E8F0';
          const stemUp = staffPos.diatonicStep < 4;

          return (
            <g
              key={`sn-${idx}-${note.string}-${note.fret}`}
              onClick={() => {
                playBassNote(note.string, note.fret, { durationSec: 0.6 });
                onNoteClick?.(note, idx);
              }}
              className="cursor-pointer group"
            >
              {/* クリック補助 */}
              <rect
                x={x - 22}
                y={10}
                width={44}
                height={SVG_H - 20}
                fill="transparent"
              />

              {/* 五線譜の音符 */}
              {showStaff && (
                <g>
                  {/* 加線 */}
                  {staffPos.ledgerLines.map((step) => {
                    const ly = stepToY(step);
                    return (
                      <line
                        key={`ledger-${step}`}
                        x1={x - 13}
                        y1={ly}
                        x2={x + 13}
                        y2={ly}
                        stroke="#64748B"
                        strokeWidth={1.3}
                      />
                    );
                  })}

                  {/* 臨時記号 */}
                  {staffPos.accidental && (
                    <text
                      x={x - 13}
                      y={yStaff + 4}
                      fill={color}
                      fontSize={13}
                      fontWeight={700}
                      textAnchor="middle"
                    >
                      {staffPos.accidental === '#' ? '♯' : '♭'}
                    </text>
                  )}

                  {/* 符尾（ぼう） */}
                  <line
                    x1={stemUp ? x + 5.5 : x - 5.5}
                    y1={yStaff}
                    x2={stemUp ? x + 5.5 : x - 5.5}
                    y2={stemUp ? yStaff - 28 : yStaff + 28}
                    stroke={color}
                    strokeWidth={1.5}
                  />

                  {/* 符頭（たま） */}
                  <ellipse
                    cx={x}
                    cy={yStaff}
                    rx={6.5}
                    ry={4.8}
                    transform={`rotate(-18 ${x} ${yStaff})`}
                    fill={color}
                  />
                </g>
              )}

              {/* TABの数字 */}
              {showTab && (
                <g>
                  <rect
                    x={x - 11}
                    y={yTab - 9}
                    width={22}
                    height={18}
                    rx={5}
                    fill={isAccent ? color : '#14171F'}
                    stroke={isAccent ? 'none' : '#334155'}
                    strokeWidth={1}
                  />
                  <text
                    x={x}
                    y={yTab + 4.5}
                    fill={isAccent ? '#0F172A' : '#F1F5F9'}
                    fontSize={12}
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight={700}
                    textAnchor="middle"
                  >
                    {note.fret}
                  </text>
                </g>
              )}

              {/* 下部ラベル（音名など） */}
              {showLabels && (
                <text
                  x={x}
                  y={SVG_H - 8}
                  fill={isAccent ? color : '#94A3B8'}
                  fontSize={11}
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={isAccent ? 700 : 500}
                  textAnchor="middle"
                >
                  {note.label ?? staffPos.displayName}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
