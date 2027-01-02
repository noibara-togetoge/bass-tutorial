import React from 'react';
import type { BassStringNumber, FretMarker } from '../types/bass';
import { BASS_STRINGS, TAB_STRING_ORDER } from '../utils/music';
import { playBassNote } from '../audio/BassSynth';

interface FretboardProps {
  /** 表示する最大フレット数（例: 5 または 12） */
  maxFret?: number;
  markers?: FretMarker[];
  onSelectFret?: (string: BassStringNumber, fret: number) => void;
  /** クリック時に自動でベース音を鳴らす（デフォルト true） */
  playOnClick?: boolean;
  /** 左端の弦ラベルを表示するか */
  showStringLabels?: boolean;
}

const INLAY_FRETS = new Set([3, 5, 7, 9, 12, 15]);

export const Fretboard: React.FC<FretboardProps> = ({
  maxFret = 12,
  markers = [],
  onSelectFret,
  playOnClick = true,
  showStringLabels = true,
}) => {
  const LEFT_PAD = showStringLabels ? 56 : 24;
  const OPEN_COL_W = 36;
  const NUT_X = LEFT_PAD + OPEN_COL_W;
  const RIGHT_PAD = 18;
  const FRET_W = maxFret <= 6 ? 86 : 56;
  const SVG_W = NUT_X + maxFret * FRET_W + RIGHT_PAD;

  const TOP_PAD = 28;
  const STRING_GAP = 30;
  const BOARD_H = STRING_GAP * 3;
  const SVG_H = TOP_PAD + BOARD_H + 30;

  const stringY = (s: BassStringNumber) => TOP_PAD + TAB_STRING_ORDER.indexOf(s) * STRING_GAP;

  const fretCenterX = (fret: number) =>
    fret === 0 ? LEFT_PAD + OPEN_COL_W / 2 : NUT_X + (fret - 0.5) * FRET_W;

  const markerMap = new Map<string, FretMarker>();
  for (const m of markers) {
    markerMap.set(`${m.string}-${m.fret}`, m);
  }

  const handleClick = (s: BassStringNumber, fret: number) => {
    if (playOnClick) {
      playBassNote(s, fret, { durationSec: 0.6 });
    }
    onSelectFret?.(s, fret);
  };

  return (
    <div className="w-full overflow-x-auto select-none">
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="w-full h-auto block"
        style={{ minWidth: maxFret <= 6 ? 420 : 640 }}
        role="img"
        aria-label="ベース指板図"
      >
        {/* 指板ベース */}
        <rect
          x={NUT_X}
          y={TOP_PAD - 12}
          width={maxFret * FRET_W}
          height={BOARD_H + 24}
          rx={6}
          fill="#171B24"
          stroke="#272D3B"
          strokeWidth={1}
        />

        {/* ナット（0Fと1Fの境目） */}
        <rect
          x={NUT_X - 3}
          y={TOP_PAD - 12}
          width={6}
          height={BOARD_H + 24}
          rx={2}
          fill="#CBD5E1"
        />

        {/* フレット線＆ポジションマーク＆フレット番号 */}
        {Array.from({ length: maxFret }, (_, i) => i + 1).map((fret) => {
          const lineX = NUT_X + fret * FRET_W;
          const cx = fretCenterX(fret);
          const hasInlay = INLAY_FRETS.has(fret);
          const isDouble = fret === 12;

          return (
            <g key={`fret-${fret}`}>
              <line
                x1={lineX}
                y1={TOP_PAD - 12}
                x2={lineX}
                y2={TOP_PAD + BOARD_H + 12}
                stroke="#333B4D"
                strokeWidth={1.5}
              />
              {hasInlay &&
                (isDouble ? (
                  <>
                    <circle cx={cx} cy={TOP_PAD + STRING_GAP * 0.5} r={4} fill="#2A3142" />
                    <circle cx={cx} cy={TOP_PAD + STRING_GAP * 2.5} r={4} fill="#2A3142" />
                  </>
                ) : (
                  <circle cx={cx} cy={TOP_PAD + BOARD_H / 2} r={4.5} fill="#2A3142" />
                ))}
              <text
                x={cx}
                y={SVG_H - 6}
                fill={hasInlay ? '#94A3B8' : '#525B70'}
                fontSize={11}
                fontFamily="JetBrains Mono, monospace"
                fontWeight={hasInlay ? 700 : 500}
                textAnchor="middle"
              >
                {fret}
              </text>
            </g>
          );
        })}

        {/* 開放弦「0」ラベル */}
        <text
          x={fretCenterX(0)}
          y={SVG_H - 6}
          fill="#64748B"
          fontSize={11}
          fontFamily="JetBrains Mono, monospace"
          textAnchor="middle"
        >
          0
        </text>

        {/* 4本の弦 */}
        {TAB_STRING_ORDER.map((s) => {
          const y = stringY(s);
          const meta = BASS_STRINGS[s];
          return (
            <g key={`str-${s}`}>
              {showStringLabels && (
                <text
                  x={LEFT_PAD - 10}
                  y={y + 4}
                  fill="#94A3B8"
                  fontSize={12}
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={600}
                  textAnchor="end"
                >
                  {s}弦 {meta.name}
                </text>
              )}
              <line
                x1={LEFT_PAD + 4}
                y1={y}
                x2={NUT_X + maxFret * FRET_W}
                y2={y}
                stroke="#64748B"
                strokeWidth={meta.gaugePx}
                opacity={0.75}
              />
            </g>
          );
        })}

        {/* クリック領域 & マーカー描画 */}
        {TAB_STRING_ORDER.map((s) =>
          Array.from({ length: maxFret + 1 }, (_, fret) => {
            const cx = fretCenterX(fret);
            const cy = stringY(s);
            const marker = markerMap.get(`${s}-${fret}`);
            const hitW = fret === 0 ? OPEN_COL_W : FRET_W;

            let fill = 'transparent';
            let stroke = 'none';
            let textFill = '#0F172A';
            let radius = 11;

            if (marker) {
              if (marker.role === 'root') {
                fill = '#F43F5E';
                textFill = '#FFFFFF';
                radius = 12.5;
              } else if (marker.role === 'active') {
                fill = '#F59E0B';
                textFill = '#0F172A';
                radius = 12;
              } else if (marker.role === 'tone') {
                fill = '#38BDF8';
                textFill = '#0F172A';
                radius = 11.5;
              } else {
                fill = '#10B981';
                stroke = '#34D399';
                textFill = '#052E16';
                radius = 10;
              }
            }

            return (
              <g
                key={`cell-${s}-${fret}`}
                onClick={() => handleClick(s, fret)}
                className="cursor-pointer group"
              >
                {/* 見えない大きめのヒットボックス */}
                <rect
                  x={cx - hitW / 2}
                  y={cy - STRING_GAP / 2}
                  width={hitW}
                  height={STRING_GAP}
                  fill="transparent"
                />
                {/* ホバー時の控えめなインジケーター */}
                {!marker && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={9}
                    fill="#38BDF8"
                    className="opacity-0 group-hover:opacity-25 transition-opacity"
                  />
                )}
                {marker && (
                  <>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={radius}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={stroke === 'none' ? 0 : 1.5}
                    />
                    {marker.label && (
                      <text
                        x={cx}
                        y={cy + 4}
                        fill={textFill}
                        fontSize={marker.label.length > 2 ? 9.5 : 11}
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight={700}
                        textAnchor="middle"
                      >
                        {marker.label}
                      </text>
                    )}
                  </>
                )}
              </g>
            );
          })
        )}
      </svg>
    </div>
  );
};
