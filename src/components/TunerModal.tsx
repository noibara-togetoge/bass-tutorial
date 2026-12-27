import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Mic, MicOff, Sparkles, Volume2, X } from 'lucide-react';
import type { BassStringNumber, PitchReading } from '../types/bass';
import { BASS_STRINGS, LOW_TO_HIGH_STRINGS, findNearestOpenBassString } from '../utils/music';
import { sharedPitchDetector } from '../audio/PitchDetector';
import { playReferenceTone, playSuccessChime } from '../audio/BassSynth';

interface TunerPanelProps {
  /** モーダル表示時に閉じるボタンを出す */
  onClose?: () => void;
  /** World 0-3 クエストとして完了したときに呼ばれる */
  onQuestComplete?: () => void;
  isQuestMode?: boolean;
  micSensitivity?: number;
}

export const TunerPanel: React.FC<TunerPanelProps> = ({
  onClose,
  onQuestComplete,
  isQuestMode = false,
  micSensitivity = 0.015,
}) => {
  const [micOn, setMicOn] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [reading, setReading] = useState<PitchReading>({
    frequency: null,
    midi: null,
    noteName: null,
    cents: 0,
    rms: 0,
    clarity: 0,
    matchedString: null,
  });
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
      return;
    }

    const loop = () => {
      const r = sharedPitchDetector.read(micSensitivity);
      setReading(r);

      if (r.frequency) {
        const nearest = findNearestOpenBassString(r.frequency);
        const activeStr = targetString === 'auto' ? nearest.string : targetString;
        const meta = BASS_STRINGS[activeStr];

        // 基音・2倍音の近い方でセント差を計算
        const c1 = Math.round(1200 * Math.log2(r.frequency / meta.openFreq));
        const c2 = Math.round(1200 * Math.log2(r.frequency / (meta.openFreq * 2)));
        const bestCents = Math.abs(c1) <= Math.abs(c2) ? c1 : c2;

        if (Math.abs(bestCents) <= 16) {
          holdFramesRef.current[activeStr] = (holdFramesRef.current[activeStr] ?? 0) + 1;
          if (holdFramesRef.current[activeStr] === 18) {
            setTunedStrings((prev) => {
              if (prev.includes(activeStr)) return prev;
              playSuccessChime(false);
              return [...prev, activeStr];
            });
          }
        } else {
          holdFramesRef.current[activeStr] = Math.max(0, (holdFramesRef.current[activeStr] ?? 0) - 1);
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
        'マイクへのアクセスが許可されませんでした。クエストのクリアにはマイク判定が必要なため、ブラウザの権限を確認してください（下の「お手本を聴く」で基準音の確認はできます）。'
      );
    }
  };

  // 表示するアクティブ弦とセント差
  const displayString: BassStringNumber =
    targetString !== 'auto'
      ? targetString
      : reading.matchedString ?? 4;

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

  // お手本音は確認再生のみ（マイクで合わせた弦だけがクリア対象になる）
  const playStringReference = (strNum: BassStringNumber) => {
    playReferenceTone(strNum);
    setTargetString(strNum);
  };

  const allTuned = tunedStrings.length === 4;

  return (
    <div className="rounded-2xl bg-[#0F1420] border border-white/15 p-4 sm:p-5 shadow-2xl max-h-[90dvh] overflow-y-auto">
      {/* ヘッダー */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 font-mono text-[10px] sm:text-[11px] font-bold">
              4-STRING BASS TUNER
            </span>
            <span className="text-[11px] sm:text-xs text-slate-400">標準 (E-A-D-G)</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white mt-1">内蔵ベースチューナー</h3>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={() => {
              sharedPitchDetector.stop();
              onClose();
            }}
            aria-label="閉じる"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="mb-4">
        <button
          type="button"
          onClick={toggleMic}
          className={`w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer ${
            micOn
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50'
              : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/25'
          }`}
        >
          {micOn ? <Mic className="w-4 h-4 animate-pulse" /> : <MicOff className="w-4 h-4" />}
          {micOn ? 'マイク検出中...（タップで停止）' : 'マイクをONにして合わせる'}
        </button>
      </div>

      {micError && (
        <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-400/30 text-xs text-rose-200">
          {micError}
        </div>
      )}

      {/* メーターディスプレイ */}
      <div className="rounded-xl bg-[#080B12] border border-white/10 p-5 mb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div
              className="w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-mono font-black border-2 transition-all"
              style={{
                borderColor: isInTune ? '#34D399' : displayMeta.color,
                backgroundColor: isInTune ? 'rgba(16,185,129,0.2)' : 'rgba(15,23,42,0.8)',
                color: isInTune ? '#34D399' : displayMeta.color,
                boxShadow: isInTune ? '0 0 24px rgba(52,211,153,0.45)' : 'none',
              }}
            >
              <span className="text-2xl leading-none">{displayMeta.name}</span>
              <span className="text-[10px] opacity-80">{displayString}弦</span>
            </div>
            <div>
              <div className="text-sm font-bold text-white">
                {reading.frequency
                  ? isInTune
                    ? '✨ ピッタリ合っています！'
                    : displayCents < 0
                      ? 'ペグを少し巻いて音を上げよう (LOW ↓)'
                      : 'ペグを少し緩めて音を下げよう (HIGH ↑)'
                  : micOn
                    ? '弦を1本ずつ「ポーン」と弾いてください'
                    : 'マイクONにするか、下の弦ボタンでお手本音を聴けます'}
              </div>
              <div className="text-xs font-mono text-slate-400 mt-0.5">
                検出: {reading.frequency ? `${reading.frequency.toFixed(1)} Hz (${reading.noteName})` : '-- Hz'}
                {' / '}目標: {displayMeta.openFreq.toFixed(1)} Hz
              </div>
            </div>
          </div>

          {/* 入力レベルメーター */}
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-[10px] font-mono text-slate-400 mb-1">MIC INPUT</span>
            <div className="w-24 h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-75"
                style={{ width: `${Math.min(100, reading.rms * 700)}%` }}
              />
            </div>
          </div>
        </div>

        {/* セントメーター（-50 〜 0 〜 +50） */}
        <div className="relative h-10 flex items-center mt-2">
          <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden relative">
            {/* 中央のグリーン合格ゾーン */}
            <div className="absolute left-[40%] right-[40%] top-0 bottom-0 bg-emerald-500/35" />
            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-emerald-300 -translate-x-1/2" />
          </div>
          {/* 針インジケーター */}
          <div
            className="absolute top-1 bottom-1 w-3 rounded-full transition-all duration-75 -translate-x-1/2"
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

      {/* 4本の弦カード（お手本音再生＆進捗チェック） */}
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
              <div className="flex items-center justify-between mb-1.5">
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
                onClick={() => playStringReference(strNum)}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                お手本を聴く
              </button>
            </div>
          );
        })}
      </div>

      {/* World 0-3 クエストモード時のクリアバー */}
      {isQuestMode && (
        <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            マイクをONにして4本の弦をすべて合わせるとクリア！（{tunedStrings.length}/4 完了・お手本再生のみではクリアになりません）
          </div>
          <button
            type="button"
            disabled={!allTuned}
            onClick={() => {
              playSuccessChime(true);
              onQuestComplete?.();
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
              allTuned
                ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 cursor-pointer shadow-lg shadow-emerald-400/25'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            チューニング完了してクリア！
          </button>
        </div>
      )}
    </div>
  );
};
