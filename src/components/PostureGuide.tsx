import React, { useState } from 'react';
import { CheckCircle2, Hand, Sparkles, UserCheck } from 'lucide-react';
import type { BassStringNumber, CameraPreset, FingerNumber } from '../types/bass';
import type { ActiveFretHighlight } from './Bass3D';
import { playBassNote, playSuccessChime } from '../audio/BassSynth';

interface PostureGuideProps {
  onCameraChange: (preset: CameraPreset) => void;
  onHighlightChange: (highlights: ActiveFretHighlight[]) => void;
  onComplete: () => void;
}

const CARDS: {
  id: string;
  step: string;
  title: string;
  camera: CameraPreset;
  points: string[];
  proTip: string;
  demoHighlights: ActiveFretHighlight[];
  demoNote?: [BassStringNumber, number];
}[] = [
  {
    id: 'sitting',
    step: 'FORM 01',
    title: '座ったときの正しい構え方',
    camera: 'full',
    points: [
      'ベースのくびれ（下側のカーブ）を「右太もも」の上にしっかり乗せます。',
      'ヘッド（左側）は水平より少し斜め上（15〜20度くらい）に向けると左手がグッと楽になります！',
      '背筋を伸ばし、肩の力をストンと抜いてリラックスしましょう。',
    ],
    proTip: '立って弾くときは、ストラップを短めにして座ったときと同じ高さにすると弾きやすいです。',
    demoHighlights: [],
  },
  {
    id: 'right-hand',
    step: 'FORM 02',
    title: '右手の構え（指弾きの基本）',
    camera: 'player',
    points: [
      '右手の親指を「フロントピックアップ（ネック側の黒いパーツ）」の上に軽く乗せて土台を作ります。',
      '人差し指(I)と中指(M)の2本を交互に使って、弦を手前にすくい上げるように弾きます。',
      '弾いた指が「ひとつ太い隣の弦」に当たって止まる（アポヤンド）と、太くて安定した音になります！',
    ],
    proTip: '4弦（一番太い弦）を弾くときは、弾いた指が親指に当たって止まります。',
    demoHighlights: [
      { string: 4, fret: 0, finger: 0, isCurrent: true },
    ],
    demoNote: [4, 0],
  },
  {
    id: 'left-hand',
    step: 'FORM 03',
    title: '左手の構え＆「1フレット1フィンガー」',
    camera: 'neck',
    points: [
      '左手の親指はネック裏の真ん中あたりに軽く添え、手のひらとネックの間に「卵1個分」の隙間を作ります。',
      '押さえる場所は、各フレットの「金属棒のすぐ左側（ボディ寄り）」！ここが一番軽い力でビビらず鳴ります。',
      '本アプリでは指に番号を付けます：1=人差し指（青）、2=中指（緑）、3=薬指（黄）、4=小指（ピンク）！',
    ],
    proTip: '最初は握力がいりそうに見えますが、親指と人差し指で軽く挟むだけで綺麗に鳴ります！',
    demoHighlights: [
      { string: 4, fret: 1, finger: 1 as FingerNumber, isCurrent: true },
      { string: 4, fret: 2, finger: 2 as FingerNumber },
      { string: 4, fret: 3, finger: 3 as FingerNumber },
      { string: 4, fret: 4, finger: 4 as FingerNumber },
    ],
    demoNote: [4, 1],
  },
];

export const PostureGuide: React.FC<PostureGuideProps> = ({
  onCameraChange,
  onHighlightChange,
  onComplete,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [visited, setVisited] = useState<string[]>([CARDS[0].id]);

  const selectCard = (idx: number) => {
    setActiveIdx(idx);
    const card = CARDS[idx];
    if (!visited.includes(card.id)) {
      setVisited((prev) => [...prev, card.id]);
    }
    onCameraChange(card.camera);
    onHighlightChange(card.demoHighlights);
    if (card.demoNote) {
      playBassNote(card.demoNote[0], card.demoNote[1], { durationSec: 0.7 });
    }
  };

  const current = CARDS[activeIdx];
  const allVisited = visited.length === CARDS.length;

  return (
    <div className="rounded-2xl bg-[#101521] border border-white/10 p-5">
      {/* ステップ切替タブ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
        {CARDS.map((card, idx) => {
          const isActive = idx === activeIdx;
          const isDone = visited.includes(card.id);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => selectCard(idx)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                isActive
                  ? 'bg-cyan-500/15 border-cyan-400 shadow-lg shadow-cyan-500/10'
                  : isDone
                    ? 'bg-emerald-500/5 border-emerald-500/30 hover:border-emerald-400/60'
                    : 'bg-slate-900/60 border-white/10 hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-mono font-bold text-cyan-400">{card.step}</span>
                {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
              <div className="text-sm font-bold text-white">{card.title}</div>
            </button>
          );
        })}
      </div>

      {/* 詳細解説 */}
      <div className="rounded-xl bg-slate-900/70 border border-white/10 p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          {activeIdx === 0 ? (
            <UserCheck className="w-5 h-5 text-cyan-400" />
          ) : (
            <Hand className="w-5 h-5 text-cyan-400" />
          )}
          <h4 className="font-bold text-base text-white">{current.title}</h4>
        </div>
        <ul className="space-y-2 mb-4">
          {current.points.map((pt, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed">
              <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </span>
              <span>{pt}</span>
            </li>
          ))}
        </ul>
        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-400/25 text-xs text-amber-200">
          💡 <strong>プロのワンポイント：</strong> {current.proTip}
        </div>
      </div>

      {/* フッター操作 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-400">
          3つのフォームをすべて確認するとクリアできます（{visited.length}/{CARDS.length} 確認済み）
        </div>
        <div className="flex items-center gap-2">
          {activeIdx < CARDS.length - 1 && (
            <button
              type="button"
              onClick={() => selectCard(activeIdx + 1)}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-bold cursor-pointer"
            >
              次のフォームへ →
            </button>
          )}
          <button
            type="button"
            disabled={!allVisited}
            onClick={() => {
              playSuccessChime(true);
              onComplete();
            }}
            className={`flex items-center gap-2 px-5 py-2 rounded-xl font-bold text-sm transition-all ${
              allVisited
                ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 cursor-pointer shadow-lg shadow-emerald-400/25'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            構え方をマスターしてクリア！
          </button>
        </div>
      </div>
    </div>
  );
};
