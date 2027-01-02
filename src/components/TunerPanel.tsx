import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Mic, MicOff, Volume2, X } from 'lucide-react';
import type { BassStringNumber, PitchReading } from '../types/bass';
import { BASS_STRINGS, LOW_TO_HIGH_STRINGS, findNearestOpenBassString } from '../utils/music';
import { sharedPitchDetector } from '../audio/PitchDetector';
import { playReferenceTone, playSuccessChime } from '../audio/BassSynth';

interface TunerPanelProps {
  onClose?: () => void;
  micSensitivity: number;
  onChangeSensitivity?: (val: number) => void;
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

export const TunerPanel: React.FC<TunerPanelProps> = ({
  onClose,
  micSensitivity,
  onChangeSensitivity,
}) => {
  const [micOn, setMicOn] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [reading, setReading] = useState<PitchReading>(EMPTY_READING);
  const [targetString, setTargetString] = useState<BassStringNumber | 'auto'>('auto');
  const [tunedStrings, setTunedStrings] = useState<BassStringNumber[]>([]);
  const holdFramesRef = useRef<Record<BassStringNumber, number>>({ 4: 0, 3: 0, 2: 0, 1: 0 });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      sharedPitchDetector.stop();
    };
  }, []);

  useEffect(() => {
    if (!micOn) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      setReading(EMPTY_READING);
      return;
    }

    const loop = () => {
      const r = sharedPitchDetector.read(micSensitivity);
      setReading(r);

      if (r.frequency && r.clarity >= 0.6) {
        const nearest = findNearestOpenBassString(r.frequency);
        const activeStr = targetString === 'auto' ? nearest.string : targetString;
        const meta = BASS_STRINGS[activeStr];

        // 基本波・2倍音の近い方でセント差を計算（スマホマイク低音対策）
        const c1 = Math.round(1200 * Math.log2(r.frequency / meta.openFreq));
        const c2 = Math.round(1200 * Math.log2(r.frequency / (meta.openFreq * 2)));
        const bestCents = Math.abs(c1) <= Math.abs(c2) ? c1 : c2;

        if (Math.abs(bestCents) <= 14) {
          holdFramesRef.current[activeStr] = (holdFramesRef.current[activeStr] ?? 0) + 1;
          if (holdFramesRef.current[activeStr] === 16) {
            setTunedStrings((prev) => {
              if (prev.includes(activeStr)) return prev;
              playSuccessChime(false);
              return [...prev, activeStr];
            });
          }
        } else {
          holdFramesRef.current[activeStr] = Math.max(
            0,
            (holdFramesRef.current[activeStr] ?? 0) - 1
          );
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [micOn, micSensitivity, targetString]);

  const toggleMic = async () => {
    setMicError(null);
    if (micOn) {
      sharedPitchDetector.stop();
      setMicOn(false);
      return;
    }
    try {
      await sharedPitchDetector.start();
      setMicOn(true);
    } catch {
      setMicError(
        'マイクへのアクセスが許可されませんでした。ブラウザのマイク権限を許可して再試行してください。'
      );
    }
  };

  const displayString: BassStringNumber =
    targetString !== 'auto' ? targetString : reading.matchedString ?? 4;
  const displayMeta = BASS_STRINGS[displayString];

  let displayCents = 0;
  if (reading.frequency) {
    const c1 = Math.round(1200 * Math.log2(reading.frequency / displayMeta.openFreq));
    const c2 = Math.round(1200 * Math.log2(reading.frequency / (displayMeta.openFreq * 2)));
    displayCents = Math.abs(c1) <= Math.abs(c2) ? c1 : c2;
  }

  const clampedCents = Math.max(-50, Math.min(50, displayCents));
  const needlePercent = ((clampedCents + 50) / 100) * 100;
  const isInTune = reading.frequency !== null && Math.abs(displayCents) <= 12;

  const statusText = !micOn
    ? 'マイクONを押して1本ずつ弦を鳴らしてください'
    : !reading.frequency
      ? '弦を「ボーン」と1音ずつ鳴らしてください...'
      : isInTune
        ? 'PERFECT! そのままキープ！'
        : displayCents < 0
          ? '低い (♭) — ペグを少しずつ締めて音を高く'
          : '高い (♯) — ペグを少し緩めて音を低く';

  return (
    <div className="w-full rounded-3xl bg-[#0F1420] border border-white/15 p-4 sm:p-6 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-white">
            4弦ベース・クロマチックチューナー
          </h2>
          <p className="text-xs text-slate-400">
            標準チューニング（4弦 E1 · 3弦 A1 · 2弦 D2 · 1弦 G2）— スマホ・PCマイクの倍音認識対応
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMic}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all cursor-pointer ${
              micOn
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/25'
                : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-lg shadow-cyan-400/25'
            }`}
          >
            {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            {micOn ? 'マイク稼働中' : 'マイクをON'}
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {micError && (
        <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200">
          {micError}
        </div>
      )}

      {/* 対象弦切替（自動 or 固定） */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <button
          type="button"
          onClick={() => setTargetString('auto')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
            targetString === 'auto'
              ? 'bg-cyan-400/20 border-cyan-400 text-cyan-200'
              : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
          }`}
        >
          自動判別
        </button>
        {LOW_TO_HIGH_STRINGS.map((s) => {
          const meta = BASS_STRINGS[s];
          const active = targetString === s;
          return (
            <button
              key={s}
              type="button"
              onClick={() => setTargetString(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                active
                  ? 'bg-white/15 border-white text-white'
                  : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
              }`}
              style={active ? { borderColor: meta.color, color: meta.color } : undefined}
            >
              {meta.fullName}
            </button>
          );
        })}

        {onChangeSensitivity && (
          <div className="ml-auto flex items-center gap-2 text-xs text-slate-400">
            <span>感度</span>
            <input
              type="range"
              min={0.004}
              max={0.04}
              step={0.002}
              value={0.044 - micSensitivity}
              onChange={(e) => onChangeSensitivity(Number((0.044 - Number(e.target.value)).toFixed(3)))}
              className="w-24 accent-cyan-400 cursor-pointer"
            />
          </div>
        )}
      </div>

      {/* メインメーター */}
      <div className="rounded-2xl bg-[#090D16] border border-white/10 p-4 sm:p-5 mb-4">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-3.5">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center font-mono text-3xl font-black border-2"
              style={{
                borderColor: isInTune ? '#34D399' : displayMeta.color,
                color: isInTune ? '#34D399' : displayMeta.color,
                backgroundColor: isInTune ? 'rgba(16,185,129,0.12)' : 'rgba(15,23,42,0.8)',
              }}
            >
              {displayMeta.name}
            </div>
            <div>
              <div
                className={`text-sm sm:text-base font-bold ${
                  isInTune ? 'text-emerald-400' : 'text-white'
                }`}
              >
                {statusText}
              </div>
              <div className="text-xs font-mono text-slate-400 mt-0.5">
                検出:{' '}
                {reading.frequency
                  ? `${reading.frequency.toFixed(1)} Hz (${reading.noteName})`
                  : '-- Hz'}{' '}
                / 目標: {displayMeta.openFreq.toFixed(1)} Hz
              </div>
            </div>
          </div>

          {/* 入力レベル */}
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-[10px] font-mono text-slate-400 mb-1">MIC LEVEL</span>
            <div className="w-28 h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-75"
                style={{ width: `${Math.min(100, reading.rms * 700)}%` }}
              />
            </div>
          </div>
        </div>

        {/* セントメーター */}
        <div className="relative h-10 flex items-center mt-2">
          <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden relative">
            <div className="absolute left-[38%] right-[38%] top-0 bottom-0 bg-emerald-500/35" />
            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-emerald-300 -translate-x-1/2" />
          </div>
          <div
            className="absolute top-1 bottom-1 w-3.5 rounded-full transition-all duration-75 -translate-x-1/2"
            style={{
              left: `${reading.frequency ? needlePercent : 50}%`,
              backgroundColor: !reading.frequency
                ? '#475569'
                : isInTune
                  ? '#34D399'
                  : '#F59E0B',
              boxShadow: reading.frequency
                ? isInTune
                  ? '0 0 18px #34D399'
                  : '0 0 14px #F59E0B'
                : 'none',
            }}
          />
        </div>
        <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
          <span>-50 低い (♭)</span>
          <span className="text-emerald-400 font-bold">0 PERFECT</span>
          <span>+50 高い (♯)</span>
        </div>
      </div>

      {/* 4本の弦カード（お手本音＋完了チェック） */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {LOW_TO_HIGH_STRINGS.map((strNum) => {
          const meta = BASS_STRINGS[strNum];
          const isTuned = tunedStrings.includes(strNum);
          const isSelected = targetString === strNum;
          return (
            <div
              key={strNum}
              className={`rounded-xl p-3 border transition-all ${
                isTuned
                  ? 'bg-emerald-500/10 border-emerald-400/50'
                  : isSelected
                    ? 'bg-slate-800/90 border-cyan-400/60'
                    : 'bg-slate-900/60 border-white/10'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono font-bold text-sm" style={{ color: meta.color }}>
                  {meta.fullName}
                </span>
                {isTuned && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
              <div className="text-[11px] font-mono text-slate-400 mb-2">
                {meta.openFreq.toFixed(1)} Hz
              </div>
              <button
                type="button"
                onClick={() => {
                  setTargetString(strNum);
                  playReferenceTone(meta.openFreq);
                }}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                お手本音
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
