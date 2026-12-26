import React, { useState } from 'react';
import { CheckCircle2, Volume2, Zap, ShieldCheck, Sparkles } from 'lucide-react';
import { playBassNote, playSuccessChime } from '../audio/BassSynth';
import { ensureAudioReady } from '../audio/AudioManager';

interface BlackstarAmpGuideProps {
  onComplete: () => void;
}

const CABLE_STEPS = [
  {
    id: 'power-off',
    title: '① アンプの電源OFF＆VOLUMEを「0」にする',
    detail: 'ケーブルを挿す前に音量を0にしておくと「ボツッ！」というスピーカーを傷める衝撃音を防げます。',
  },
  {
    id: 'plug-bass',
    title: '② シールドケーブルをベース本体 → アンプのINPUTへ挿す',
    detail: 'ベースのジャック（右下）と、Blackstarアンプの「INPUT」ジャックを1本のシールドで繋ぎます。',
  },
  {
    id: 'bass-knob',
    title: '③ ベース本体のボリューム＆トーンノブを右いっぱいに回す',
    detail: '「音が出ない！」の原因No.1はベース本体のボリュームが0になっていること。まずは全開でOK！',
  },
  {
    id: 'power-on',
    title: '④ アンプの電源をONにして、少しずつVOLUMEを上げる',
    detail: 'これで音を出す準備は完了！下のシミュレーターでおすすめのツマミ設定を試してみましょう。',
  },
];

export const BlackstarAmpGuide: React.FC<BlackstarAmpGuideProps> = ({ onComplete }) => {
  const [checkedSteps, setCheckedSteps] = useState<string[]>([]);
  const [gain, setGain] = useState(8); // 最初はわざと高すぎる設定にして調整させる
  const [volume, setVolume] = useState(5);
  const [eq, setEq] = useState(5);
  const [sub, setSub] = useState(4);
  const [hasPreviewed, setHasPreviewed] = useState(false);

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isGainGood = gain >= 2 && gain <= 5;
  const isVolumeGood = volume >= 3 && volume <= 7;
  const isEqGood = eq >= 4 && eq <= 7;
  const isToneSweetSpot = isGainGood && isVolumeGood && isEqGood;
  const allStepsDone = checkedSteps.length === CABLE_STEPS.length;
  const canClear = allStepsDone && isToneSweetSpot && hasPreviewed;

  const handleTestTone = async () => {
    await ensureAudioReady();
    setHasPreviewed(true);
    const brightness = eq / 10;
    const drive = gain / 10;
    const vol = Math.max(0.18, (volume / 10) * 0.85);
    // かっこいい4音フレーズを再生してツマミの音色差を体感させる
    const notes: [4 | 3, number, number][] = [
      [4, 0, 0],
      [4, 3, 0.35],
      [3, 0, 0.7],
      [3, 2, 1.05],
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
    });
  };

  const applyRecommendedPreset = () => {
    setGain(3);
    setVolume(5);
    setEq(5);
    setSub(5);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* 左：安全な接続チェックリスト */}
      <div className="lg:col-span-5 rounded-2xl bg-[#101521] border border-white/10 p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-white">STEP 1：安全な接続手順</h3>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            手元のBlackstarミニアンプを確認しながら、1つずつチェックを入れてみましょう。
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
                      <div className={`text-sm font-bold ${checked ? 'text-emerald-200' : 'text-slate-100'}`}>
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
      </div>

      {/* 右：Blackstarミニアンプ・インタラクティブツマミ体験 */}
      <div className="lg:col-span-7 rounded-2xl bg-[#101521] border border-white/10 p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold text-white">STEP 2：Blackstar ツマミ設定シミュレーター</h3>
            </div>
            <button
              type="button"
              onClick={applyRecommendedPreset}
              className="text-xs px-3 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-400/40 hover:bg-amber-500/25 cursor-pointer"
            >
              おすすめ設定にセット
            </button>
          </div>

          {/* Blackstar FLY 3 Bass 風フェイスプレート */}
          <div className="rounded-xl bg-gradient-to-b from-[#17191F] to-[#0B0C10] border-2 border-amber-500/30 p-5 shadow-inner mb-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <div>
                <div className="font-serif italic text-lg font-bold tracking-wide text-amber-100">
                  Blackstar
                </div>
                <div className="text-[10px] font-mono tracking-widest text-amber-400/80 uppercase">
                  MINI BASS AMP • PRACTICE SETUP GUIDE
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-[0_0_10px_#F43F5E]" />
                <span className="text-[11px] font-mono text-slate-400">POWER ON</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* GAIN */}
              <div className="p-3 rounded-lg bg-black/40 border border-white/10">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-mono font-bold text-amber-200">GAIN（歪み・入力）</span>
                  <span className={`font-mono font-bold ${isGainGood ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {gain} / 10 {isGainGood ? '✓ Good' : '（少し下げよう）'}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={gain}
                  onChange={(e) => setGain(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  おすすめ：<strong>2〜5</strong>（9〜11時方向）。上げすぎると音が割れて練習しにくくなります。
                </p>
              </div>

              {/* VOLUME */}
              <div className="p-3 rounded-lg bg-black/40 border border-white/10">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-mono font-bold text-amber-200">VOLUME（音量）</span>
                  <span className={`font-mono font-bold ${isVolumeGood ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {volume} / 10 {isVolumeGood ? '✓ Good' : ''}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  おすすめ：<strong>3〜7</strong>。お部屋で無理なく聞こえる大きさ（マイク判定時はやや大きめ）に。
                </p>
              </div>

              {/* EQ */}
              <div className="p-3 rounded-lg bg-black/40 border border-white/10">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-mono font-bold text-amber-200">EQ（音色の明るさ）</span>
                  <span className={`font-mono font-bold ${isEqGood ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {eq} / 10 {isEqGood ? '✓ Good' : ''}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={eq}
                  onChange={(e) => setEq(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  おすすめ：<strong>真ん中（5前後）</strong>。まずは素直で輪郭がわかりやすい音で練習しましょう。
                </p>
              </div>

              {/* SUB / COMP */}
              <div className="p-3 rounded-lg bg-black/40 border border-white/10">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-mono font-bold text-amber-200">SUB / COMP（低音の厚み）</span>
                  <span className="font-mono font-bold text-cyan-300">{sub} / 10</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={sub}
                  onChange={(e) => setSub(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  FLY 3 Bass搭載の秘密兵器！COMPを少し上げると音の粒が揃って聴きやすくなります。
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleTestTone}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition-all cursor-pointer shadow-lg shadow-cyan-500/25"
              >
                <Volume2 className="w-4 h-4" />
                このツマミ設定で音を聴き比べる
              </button>
              <div className="text-xs text-slate-400">
                {isToneSweetSpot
                  ? '✨ 初心者ベストセッティングになりました！'
                  : 'ヒント：GAINを2〜5、EQを4〜7に合わせて試奏しよう'}
              </div>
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
