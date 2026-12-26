import React, { useState } from 'react';
import { CheckCircle2, Headphones, ShieldCheck, Sparkles, Volume2, Zap } from 'lucide-react';
import { playBassNote, playSuccessChime } from '../audio/BassSynth';
import { ensureAudioReady } from '../audio/AudioManager';

interface BlackstarAmpGuideProps {
  onComplete: () => void;
}

const CABLE_STEPS = [
  {
    id: 'power-off',
    title: '① 右端の POWER をOFF（赤ランプ消灯）＆ VOLUME を「0」にする',
    detail:
      'ケーブルを挿す前に電源OFF・音量0にしておくと「ボツッ！」というスピーカーを傷める衝撃音を防げます。',
  },
  {
    id: 'plug-bass',
    title: '② シールドケーブルをベース本体 → アンプ左端の「INPUT」へ挿す',
    detail:
      'ベースのジャック（右下）と、Blackstar FLY 3 左端の「INPUT」端子を1本のシールドで繋ぎます。',
  },
  {
    id: 'bass-knob',
    title: '③ ベース本体のボリューム＆トーンノブを右いっぱいに回す',
    detail:
      '「音が出ない！」の原因No.1はベース本体のボリュームが0になっていること。まずは全開でOK！',
  },
  {
    id: 'power-on',
    title: '④ 右端の POWER をON（赤ランプ点灯）にし、VOLUME を少しずつ上げる',
    detail:
      'これで音を出す準備は完了！右のパネル図を見ながら実機のツマミとボタンを合わせましょう。',
  },
];

/** 0〜10の値を実機ツマミの白線角度（-135°〜+135°）へ変換 */
function valueToAngle(value: number): number {
  return -135 + (value / 10) * 270;
}

/** 0〜10の値を時計の針の目安表記に変換 */
function valueToClock(value: number): string {
  const clocks = [
    '7時',
    '8時',
    '9時',
    '10時',
    '11時',
    '12時',
    '1時',
    '2時',
    '3時',
    '4時',
    '5時',
  ];
  return clocks[Math.max(0, Math.min(10, Math.round(value)))];
}

interface RotaryDialProps {
  topLabel: string;
  bottomLabel: string;
  value: number;
  isGood?: boolean;
  mini?: boolean;
  muted?: boolean;
}

const RotaryDial: React.FC<RotaryDialProps> = ({
  topLabel,
  bottomLabel,
  value,
  isGood = true,
  mini = false,
  muted = false,
}) => {
  const angle = valueToAngle(value);
  return (
    <div className="flex flex-col items-center gap-1 select-none">
      <span className="text-[9px] sm:text-[10px] font-mono font-bold tracking-wider text-slate-200 whitespace-nowrap">
        {topLabel}
      </span>
      <div
        className={`relative rounded-full flex items-center justify-center border-2 transition-colors ${
          mini ? 'w-7 h-7 sm:w-8 sm:h-8' : 'w-11 h-11 sm:w-12 sm:h-12'
        } ${
          muted
            ? 'bg-slate-900 border-slate-600'
            : isGood
              ? 'bg-slate-900 border-emerald-400/80 shadow-[0_0_12px_rgba(52,211,153,0.25)]'
              : 'bg-slate-900 border-rose-400/80 shadow-[0_0_12px_rgba(251,113,133,0.3)]'
        }`}
      >
        {/* 実機ツマミ内側のキャップ＋白インジケーター線 */}
        <div
          className="w-full h-full rounded-full flex justify-center transition-transform duration-150"
          style={{ transform: `rotate(${angle}deg)` }}
        >
          <div
            className={`rounded-full bg-white shadow ${
              mini ? 'w-0.5 h-2.5 mt-0.5' : 'w-1 h-4 mt-1'
            }`}
          />
        </div>
      </div>
      <div className="flex flex-col items-center leading-tight">
        <span className="text-[8px] sm:text-[9px] font-mono text-slate-400 whitespace-nowrap">
          {bottomLabel}
        </span>
        <span
          className={`text-[10px] font-mono font-bold ${
            muted ? 'text-slate-400' : isGood ? 'text-emerald-300' : 'text-rose-300'
          }`}
        >
          {value}
        </span>
      </div>
    </div>
  );
};

export const BlackstarAmpGuide: React.FC<BlackstarAmpGuideProps> = ({ onComplete }) => {
  const [checkedSteps, setCheckedSteps] = useState<string[]>([]);
  // 最初はズレた設定にしておき、実機に合わせながら調整を体験させる
  const [gain, setGain] = useState(7);
  const [odOn, setOdOn] = useState(true);
  const [volume, setVolume] = useState(5);
  const [eqIsf, setEqIsf] = useState(5);
  const [delayLevel, setDelayLevel] = useState(4);
  const [delayTime, setDelayTime] = useState(4);
  const [hasPreviewed, setHasPreviewed] = useState(false);

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Blackstar FLY 3（3Wミニアンプ）でベースを綺麗かつ安全に鳴らすベスト設定範囲
  const isGainGood = gain >= 2 && gain <= 4;
  const isOdGood = !odOn;
  const isVolumeGood = volume >= 3 && volume <= 6;
  const isEqGood = eqIsf >= 4 && eqIsf <= 6;
  const isDelayLevelGood = delayLevel === 0;
  const isToneSweetSpot =
    isGainGood && isOdGood && isVolumeGood && isEqGood && isDelayLevelGood;
  const allStepsDone = checkedSteps.length === CABLE_STEPS.length;
  const canClear = allStepsDone && isToneSweetSpot && hasPreviewed;

  const handleTestTone = async () => {
    await ensureAudioReady();
    setHasPreviewed(true);
    // ISFは左(0)ほどタイト＆ブライト、右(10)ほどウォーム寄り
    const brightness = 0.72 - (eqIsf / 10) * 0.42;
    const drive = odOn ? Math.min(1, 0.75 + gain / 25) : Math.max(0.05, (gain / 10) * 0.55);
    const vol = Math.max(0.15, (volume / 10) * 0.85);
    const echoGain = (delayLevel / 10) * 0.48;
    const echoDelaySec = 0.16 + (delayTime / 10) * 0.32;

    const notes: [4 | 3, number, number][] = [
      [4, 0, 0],
      [4, 3, 0.36],
      [3, 0, 0.72],
      [3, 2, 1.08],
    ];
    notes.forEach(([s, f, delay]) => {
      window.setTimeout(() => {
        playBassNote(s, f, {
          durationSec: 0.42,
          volume: vol,
          brightness,
          drive,
        });
      }, delay * 1000);

      // DELAY LEVEL > 0 のときは実際のエコー（やまびこ）を再現
      if (echoGain > 0.02) {
        window.setTimeout(() => {
          playBassNote(s, f, {
            durationSec: 0.32,
            volume: vol * echoGain,
            brightness: brightness * 0.85,
            drive: drive * 0.7,
          });
        }, (delay + echoDelaySec) * 1000);
      }
    });
  };

  const applyRecommendedPreset = () => {
    setGain(3);
    setOdOn(false);
    setVolume(5);
    setEqIsf(5);
    setDelayLevel(0);
    setDelayTime(3);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* 左：安全な接続チェックリスト */}
      <div className="lg:col-span-5 rounded-2xl bg-[#101521] border border-white/10 p-5 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-white">STEP 1：安全な接続手順（FLY 3）</h3>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            手元の <strong className="text-slate-200">Blackstar FLY 3（3 WATT MINI AMP）</strong>{' '}
            のパネルを見ながら、1つずつチェックを入れてみましょう。
          </p>
          <div className="space-y-2.5">
            {CABLE_STEPS.map((step) => {
              const checked = checkedSteps.includes(step.id);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => toggleStep(step.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    checked
                      ? 'bg-emerald-500/10 border-emerald-400/40'
                      : 'bg-slate-900/60 border-white/10 hover:border-cyan-400/40'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        checked ? 'text-emerald-400' : 'text-slate-600'
                      }`}
                    />
                    <div>
                      <div
                        className={`text-sm font-bold ${checked ? 'text-emerald-200' : 'text-slate-100'}`}
                      >
                        {step.title}
                      </div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{step.detail}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 右下のミニジャック解説（夜間練習のヒント） */}
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/10 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
            <Headphones className="w-4 h-4 shrink-0" />
            右下の2つのミニ端子について
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            • <strong className="text-slate-200">EM. OUT &amp; PHONES</strong>
            ：有線イヤホン／ヘッドホンを繋ぐと本体スピーカーが消音され、夜間でも静かに練習できます。
          </p>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            • <strong className="text-slate-200">MP3 / LINE IN</strong>
            ：スマホやPCの伴奏音をアンプから一緒に鳴らしたいときに使う入力端子です。
          </p>
        </div>
      </div>

      {/* 右：Blackstar FLY 3 実機対応パネル＆ツマミ体験 */}
      <div className="lg:col-span-7 rounded-2xl bg-[#101521] border border-white/10 p-5 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold text-white">STEP 2：Blackstar FLY 3 実機ツマミ設定</h3>
            </div>
            <button
              type="button"
              onClick={applyRecommendedPreset}
              className="text-xs px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-400/40 hover:bg-amber-500/25 font-bold cursor-pointer"
            >
              おすすめ設定に一括セット
            </button>
          </div>

          {/* ======== Blackstar FLY 3 実機トップパネル再現図（左→右の並び完全一致） ======== */}
          <div className="rounded-xl bg-gradient-to-b from-[#171A21] to-[#0B0D12] border-2 border-amber-500/30 p-3.5 sm:p-4 shadow-inner mb-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5 mb-3">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-base sm:text-lg font-black tracking-widest text-white">
                  FLY
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-slate-300">
                  3 WATT MINI AMP
                </span>
              </div>
              <span className="text-[10px] font-mono text-amber-300/90">
                実機の上面パネル（左 → 右）と同じ並び
              </span>
            </div>

            {/* 実機パネル横並びビュー（横スクロール対応） */}
            <div className="overflow-x-auto pb-1">
              <div className="min-w-[500px] flex items-center justify-between gap-2 px-2 py-2.5 rounded-lg bg-black/55 border border-white/10">
                {/* INPUT ジャック */}
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <span className="text-[9px] font-mono text-slate-400">左端</span>
                  <div className="w-8 h-8 rounded-full bg-slate-800 border-2 border-slate-400 flex items-center justify-center shadow-inner">
                    <div className="w-3.5 h-3.5 rounded-full bg-black border border-slate-500" />
                  </div>
                  <span className="text-[9px] font-mono font-bold text-slate-200">INPUT</span>
                </div>

                {/* GAIN */}
                <RotaryDial
                  topLabel="GAIN"
                  bottomLabel="LEVEL"
                  value={gain}
                  isGood={isGainGood}
                />

                {/* OD ボタン */}
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <span className="text-[9px] font-mono font-bold text-slate-200">OD</span>
                  <button
                    type="button"
                    onClick={() => setOdOn((v) => !v)}
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-[9px] font-mono font-black transition-all cursor-pointer ${
                      odOn
                        ? 'bg-rose-500/30 border-rose-400 text-rose-200 scale-95 shadow-inner'
                        : 'bg-slate-800 border-emerald-400 text-emerald-300 shadow-md'
                    }`}
                    title="ODボタンを切り替え"
                  >
                    {odOn ? 'ON' : 'OFF'}
                  </button>
                  <span
                    className={`text-[9px] font-mono font-bold ${
                      isOdGood ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {odOn ? '押込中' : '浮かす'}
                  </span>
                </div>

                {/* VOLUME */}
                <RotaryDial
                  topLabel="VOLUME"
                  bottomLabel="LEVEL"
                  value={volume}
                  isGood={isVolumeGood}
                />

                {/* EQ (ISF) */}
                <RotaryDial topLabel="EQ" bottomLabel="ISF" value={eqIsf} isGood={isEqGood} />

                {/* DELAY LEVEL（小さいツマミ） */}
                <RotaryDial
                  topLabel="DELAY"
                  bottomLabel="LEVEL"
                  value={delayLevel}
                  isGood={isDelayLevelGood}
                  mini
                />

                {/* DELAY TIME */}
                <RotaryDial
                  topLabel="DELAY"
                  bottomLabel="TIME"
                  value={delayTime}
                  muted={delayLevel === 0}
                  isGood
                />

                {/* POWER & LED */}
                <div className="flex flex-col items-center gap-1 shrink-0 pl-1 border-l border-white/10">
                  <span className="text-[9px] font-mono font-bold text-slate-200">POWER</span>
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_10px_#F43F5E]" />
                  <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-500" />
                  <span className="text-[8px] font-mono text-slate-400">BLACK★</span>
                </div>
              </div>
            </div>

            {/* 初心者おすすめ目標まとめ */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px] sm:text-[11px] font-mono">
              <span className="text-slate-400 font-sans font-bold">目標：</span>
              <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-amber-200">
                GAIN 2〜4
              </span>
              <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-amber-200">
                OD OFF
              </span>
              <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-amber-200">
                VOLUME 3〜6
              </span>
              <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-amber-200">
                EQ(ISF) 4〜6
              </span>
              <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-amber-200">
                DELAY LEVEL 0
              </span>
            </div>
          </div>

          {/* ======== 各ツマミ＆ボタンの詳細コントロール ======== */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            {/* 1. GAIN */}
            <div className="p-3 rounded-lg bg-black/40 border border-white/10">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-mono font-bold text-amber-200">GAIN（LEVEL）</span>
                <span
                  className={`font-mono font-bold ${isGainGood ? 'text-emerald-400' : 'text-rose-400'}`}
                >
                  {gain} ({valueToClock(gain)}) {isGainGood ? '✓ OK' : '→ 2〜4へ'}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={gain}
                onChange={(e) => setGain(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                おすすめ：<strong>2〜4（9〜10時方向）</strong>。3Wミニアンプはベースの低音で割れやすいので控えめが綺麗です。
              </p>
            </div>

            {/* 2. OD ボタン */}
            <div className="p-3 rounded-lg bg-black/40 border border-white/10 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-mono font-bold text-amber-200">OD ボタン</span>
                <span
                  className={`font-mono font-bold ${isOdGood ? 'text-emerald-400' : 'text-rose-400'}`}
                >
                  {odOn ? 'ON（歪み）→ OFFに' : 'OFF（クリーン）✓ OK'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOdOn((v) => !v)}
                className={`w-full py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  odOn
                    ? 'bg-rose-500/20 border-rose-400/60 text-rose-200 hover:bg-rose-500/30'
                    : 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/25'
                }`}
              >
                {odOn ? '現在 ON（押し込み）→ タップして OFF にする' : '現在 OFF（浮いている状態・おすすめ）'}
              </button>
              <p className="text-[11px] text-slate-400 mt-1.5">
                GAINとVOLUMEの間の丸いボタン。<strong>押し込まれていない（OFF）状態</strong>にします。
              </p>
            </div>

            {/* 3. VOLUME */}
            <div className="p-3 rounded-lg bg-black/40 border border-white/10">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-mono font-bold text-amber-200">VOLUME（LEVEL）</span>
                <span
                  className={`font-mono font-bold ${isVolumeGood ? 'text-emerald-400' : 'text-rose-400'}`}
                >
                  {volume} ({valueToClock(volume)}) {isVolumeGood ? '✓ OK' : '→ 3〜6へ'}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                おすすめ：<strong>3〜6（10〜1時方向）</strong>。上げすぎると小型スピーカーがビビるので心地よい音量に。
              </p>
            </div>

            {/* 4. EQ (ISF) */}
            <div className="p-3 rounded-lg bg-black/40 border border-white/10">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-mono font-bold text-amber-200">EQ（ISF）</span>
                <span
                  className={`font-mono font-bold ${isEqGood ? 'text-emerald-400' : 'text-rose-400'}`}
                >
                  {eqIsf} ({valueToClock(eqIsf)}) {isEqGood ? '✓ OK' : '→ 4〜6へ'}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={eqIsf}
                onChange={(e) => setEqIsf(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                おすすめ：<strong>4〜6（真ん中・12時前後）</strong>。左(0)ほどくっきり、右(10)ほど丸く温かい音になります。
              </p>
            </div>

            {/* 5. DELAY LEVEL（小さいツマミ） */}
            <div className="p-3 rounded-lg bg-black/40 border border-white/10">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-mono font-bold text-amber-200">DELAY LEVEL（小ツマミ）</span>
                <span
                  className={`font-mono font-bold ${isDelayLevelGood ? 'text-emerald-400' : 'text-rose-400'}`}
                >
                  {delayLevel} {isDelayLevelGood ? '✓ OFF' : '→ 0（左いっぱい）へ'}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={delayLevel}
                onChange={(e) => setDelayLevel(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                おすすめ：<strong>0（左いっぱい / OFF）</strong>。上げると音がやまびこのように遅れてリズム練習の邪魔になります。
              </p>
            </div>

            {/* 6. DELAY TIME */}
            <div className="p-3 rounded-lg bg-black/40 border border-white/10">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-mono font-bold text-slate-300">DELAY（TIME）</span>
                <span className="font-mono font-bold text-slate-400">
                  {delayTime}（{delayLevel === 0 ? 'LEVEL=0のため任意' : '遅延時間'}）
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={delayTime}
                onChange={(e) => setDelayTime(Number(e.target.value))}
                className="w-full accent-slate-400 cursor-pointer"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                左隣の小さい <strong>DELAY LEVEL が 0</strong> なら効果は完全にOFFなので、どの位置のままでOKです！
              </p>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleTestTone}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition-all cursor-pointer shadow-lg shadow-cyan-500/25"
            >
              <Volume2 className="w-4 h-4" />
              この設定の音を聴き比べる
            </button>
            <div className="text-xs text-slate-400">
              {isToneSweetSpot
                ? '✨ Blackstar FLY 3 ベース練習ベストセッティングです！'
                : 'ヒント：赤表示のツマミ/ボタンを目標に合わせて聴き比べてみよう'}
            </div>
          </div>
        </div>

        {/* 完了バー */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div className="text-xs text-slate-400 space-x-3">
            <span className={allStepsDone ? 'text-emerald-400 font-bold' : ''}>
              接続確認 {checkedSteps.length}/{CABLE_STEPS.length}
            </span>
            <span className={isToneSweetSpot ? 'text-emerald-400 font-bold' : ''}>
              ツマミ調整 {isToneSweetSpot ? 'OK' : '未達成'}
            </span>
            <span className={hasPreviewed ? 'text-emerald-400 font-bold' : ''}>
              音色確認 {hasPreviewed ? 'OK' : '未達成'}
            </span>
          </div>
          <button
            type="button"
            disabled={!canClear}
            onClick={() => {
              playSuccessChime(true);
              onComplete();
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
              canClear
                ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 cursor-pointer shadow-lg shadow-emerald-400/30'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            セッティング完了してクリア！
          </button>
        </div>
      </div>
    </div>
  );
};
