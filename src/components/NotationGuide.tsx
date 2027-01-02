import React, { useMemo, useRef, useState } from 'react';
import { Play, RefreshCw } from 'lucide-react';
import type { BassStringNumber, FretMarker } from '../types/bass';
import {
  BASS_STRINGS,
  midiToBassStaffPosition,
  midiToShortNoteName,
  midiToSolfege,
  stringFretToMidi,
} from '../utils/music';
import { getAudioContext } from '../audio/AudioManager';
import { playBassNote, playMetronomeClick } from '../audio/BassSynth';
import { Fretboard } from './Fretboard';
import { StaffNoteView, type ScoreDisplayNote } from './StaffNoteView';

type ReadingTopic = 'tab' | 'staff' | 'rhythm' | 'quiz';

const OPEN_STRING_EXAMPLES: {
  string: BassStringNumber;
  fret: number;
  where: string;
}[] = [
  { string: 4, fret: 0, where: '五線の下の加線（下第1加線）' },
  { string: 3, fret: 0, where: '下から1番目の間（第1間）' },
  { string: 2, fret: 0, where: 'ど真ん中の線（第3線）' },
  { string: 1, fret: 0, where: '一番上の間（第4間）' },
];

const TAB_EXAMPLES: ScoreDisplayNote[] = [
  { string: 4, fret: 0, label: '4弦 開放' },
  { string: 4, fret: 3, label: '4弦 3F' },
  { string: 3, fret: 2, label: '3弦 2F' },
  { string: 2, fret: 0, label: '2弦 開放' },
  { string: 1, fret: 5, label: '1弦 5F' },
];

const TAB_SYMBOLS = [
  { symbol: '0', name: '開放弦', desc: '左手で押さえずに弦を弾く' },
  { symbol: '×', name: 'ミュート / ゴースト', desc: '左手で弦に触れて音程のない「ツッ」という音を出す' },
  { symbol: 'H', name: 'ハンマリング', desc: '弾いた後に左指でフレットを叩いて高い音へ繋ぐ' },
  { symbol: 'P', name: 'プリング', desc: '押さえている指を引っ掛けて離し、低い音へ繋ぐ' },
  { symbol: '/', name: 'スライド', desc: '押さえたまま指を滑らせて別のフレットへ移動する' },
];

interface RhythmItem {
  id: string;
  name: string;
  beats: string;
  noteHits: number[];
  durationBeats: number;
  desc: string;
}

const RHYTHM_ITEMS: RhythmItem[] = [
  {
    id: 'whole',
    name: '全音符 / 全休符',
    beats: '4拍',
    noteHits: [0],
    durationBeats: 4,
    desc: '1小節まるごと伸ばす（4/4拍子）',
  },
  {
    id: 'half',
    name: '2分音符 / 2分休符',
    beats: '2拍',
    noteHits: [0, 2],
    durationBeats: 2,
    desc: '白玉に棒。2拍ずつ伸ばす',
  },
  {
    id: 'quarter',
    name: '4分音符 / 4分休符',
    beats: '1拍',
    noteHits: [0, 1, 2, 3],
    durationBeats: 1,
    desc: '黒玉に棒。メトロノーム1回分と同じ長さ',
  },
  {
    id: 'eighth',
    name: '8分音符 / 8分休符',
    beats: '0.5拍',
    noteHits: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5],
    durationBeats: 0.5,
    desc: '横線（連桁）で繋がれることが多い。1拍に2回弾く',
  },
];

// 読譜クイズ用プール（ナチュラル音のみ）
const QUIZ_POOL_OPEN: { string: BassStringNumber; fret: number; letter: string }[] = [
  { string: 4, fret: 0, letter: 'E' },
  { string: 3, fret: 0, letter: 'A' },
  { string: 2, fret: 0, letter: 'D' },
  { string: 1, fret: 0, letter: 'G' },
];

const QUIZ_POOL_LOW: { string: BassStringNumber; fret: number; letter: string }[] = [
  { string: 4, fret: 0, letter: 'E' },
  { string: 4, fret: 1, letter: 'F' },
  { string: 4, fret: 3, letter: 'G' },
  { string: 3, fret: 0, letter: 'A' },
  { string: 3, fret: 2, letter: 'B' },
  { string: 3, fret: 3, letter: 'C' },
  { string: 2, fret: 0, letter: 'D' },
  { string: 2, fret: 2, letter: 'E' },
  { string: 2, fret: 3, letter: 'F' },
  { string: 1, fret: 0, letter: 'G' },
  { string: 1, fret: 2, letter: 'A' },
];

const QUIZ_LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

export const NotationGuide: React.FC = () => {
  const [topic, setTopic] = useState<ReadingTopic>('tab');

  // TAB基本: 選択中のサンプル
  const [selectedTabIdx, setSelectedTabIdx] = useState(0);

  // 五線譜: 探索中の弦とフレット
  const [exploredNote, setExploredNote] = useState<{ string: BassStringNumber; fret: number }>({
    string: 2,
    fret: 0,
  });

  // リズム試聴中ID
  const [playingRhythmId, setPlayingRhythmId] = useState<string | null>(null);
  const rhythmTimeoutRef = useRef<number | null>(null);

  // ミニ読譜クイズ
  const [quizScope, setQuizScope] = useState<'open' | 'low'>('open');
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);

  const quizPool = quizScope === 'open' ? QUIZ_POOL_OPEN : QUIZ_POOL_LOW;
  const currentQuiz = quizPool[quizIndex % quizPool.length];

  const nextQuiz = (scope: 'open' | 'low' = quizScope) => {
    const pool = scope === 'open' ? QUIZ_POOL_OPEN : QUIZ_POOL_LOW;
    let nextIdx = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && nextIdx === quizIndex % pool.length) {
      nextIdx = (nextIdx + 1) % pool.length;
    }
    setQuizIndex(nextIdx);
    setQuizAnswer(null);
  };

  const playRhythmDemo = (item: RhythmItem) => {
    if (rhythmTimeoutRef.current !== null) {
      window.clearTimeout(rhythmTimeoutRef.current);
    }
    const ctx = getAudioContext();
    const start = ctx.currentTime + 0.05;
    const bpm = 80;
    const secPerBeat = 60 / bpm;

    setPlayingRhythmId(item.id);

    // 4拍メトロノーム
    for (let b = 0; b < 4; b++) {
      playMetronomeClick(b === 0, start + b * secPerBeat, 0.22);
    }
    // 音符の長さどおりに3弦開放Aを再生
    for (const hit of item.noteHits) {
      playBassNote(3, 0, {
        when: start + hit * secPerBeat,
        durationSec: item.durationBeats * secPerBeat * 0.9,
        volume: 0.48,
      });
    }

    rhythmTimeoutRef.current = window.setTimeout(() => {
      setPlayingRhythmId(null);
    }, secPerBeat * 4 * 1000 + 150);
  };

  const selectedTabExample = TAB_EXAMPLES[selectedTabIdx];
  const tabFretMarkers: FretMarker[] = useMemo(
    () => [
      {
        string: selectedTabExample.string,
        fret: selectedTabExample.fret,
        label: String(selectedTabExample.fret),
        role: 'active',
      },
    ],
    [selectedTabExample]
  );

  const exploredMidi = stringFretToMidi(exploredNote.string, exploredNote.fret);
  const exploredStaffPos = midiToBassStaffPosition(exploredMidi);
  const exploredMarkers: FretMarker[] = useMemo(
    () => [
      {
        string: exploredNote.string,
        fret: exploredNote.fret,
        label: midiToShortNoteName(exploredMidi),
        role: 'active',
      },
    ],
    [exploredNote, exploredMidi]
  );

  return (
    <div className="space-y-6">
      {/* トピック選択 */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'tab', label: 'タブ譜の基本' },
            { id: 'staff', label: '五線譜（ヘ音記号）' },
            { id: 'rhythm', label: '音符と休符' },
            { id: 'quiz', label: '読譜クイズ' },
          ] as { id: ReadingTopic; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTopic(t.id)}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              topic === t.id
                ? 'bg-sky-500/15 text-sky-300 border border-sky-400/40'
                : 'bg-[#171A21] text-slate-400 border border-[#262B36] hover:text-slate-200 hover:border-slate-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ======== 1. タブ譜の基本 ======== */}
      {topic === 'tab' && (
        <section className="rounded-2xl bg-[#14171F] border border-[#232834] p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">タブ譜（TAB）の見方</h2>
            <p className="text-sm text-slate-400 mt-1 leading-relaxed">
              4本の線がそのままベースの4本の弦を表します。
              <strong className="text-slate-200">一番上の線が1弦（細いG弦）</strong>、
              <strong className="text-slate-200">一番下の線が4弦（太いE弦）</strong>
              です。ベースを構えて上から覗き込んだ向きとは上下が逆なので、ここだけ最初に押さえましょう。
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>数字をクリックすると、下の指板と音で確認できます</span>
              <span className="font-mono text-sky-300">
                選択中: {selectedTabExample.string}弦 {selectedTabExample.fret}フレット
              </span>
            </div>
            <div className="rounded-xl bg-[#0F1117] border border-[#232834] p-3">
              <StaffNoteView
                notes={TAB_EXAMPLES.map((n, idx) => ({
                  ...n,
                  active: idx === selectedTabIdx,
                }))}
                showStaff={false}
                showTab={true}
                onNoteClick={(_, idx) => setSelectedTabIdx(idx)}
              />
            </div>
            <div className="rounded-xl bg-[#0F1117] border border-[#232834] p-3">
              <Fretboard
                maxFret={6}
                markers={tabFretMarkers}
                playOnClick={true}
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[#232834]">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              よく出てくる記号
            </h3>
            <div className="divide-y divide-[#232834] rounded-xl bg-[#0F1117] border border-[#232834]">
              {TAB_SYMBOLS.map((item) => (
                <div key={item.symbol} className="flex items-baseline gap-4 px-4 py-2.5 text-sm">
                  <span className="font-mono font-bold text-sky-300 w-6 text-center shrink-0">
                    {item.symbol}
                  </span>
                  <span className="font-medium text-slate-200 w-36 shrink-0">{item.name}</span>
                  <span className="text-slate-400 text-xs sm:text-sm">{item.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ======== 2. 五線譜（ヘ音記号） ======== */}
      {topic === 'staff' && (
        <section className="rounded-2xl bg-[#14171F] border border-[#232834] p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">五線譜（ヘ音記号）の読み方</h2>
            <p className="text-sm text-slate-400 mt-1 leading-relaxed">
              ベースは低音楽器のため<strong className="text-slate-200">ヘ音記号</strong>を使います。
              記号の2つの点に挟まれた上から2番目の線（第4線）が
              <strong className="text-sky-300">「F（ファ）」</strong>
              の目印です。まずは4つの開放弦の位置を基準点として覚えると一気に読みやすくなります。
            </p>
          </div>

          {/* 4つの開放弦アンカー */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {OPEN_STRING_EXAMPLES.map((ex) => {
              const meta = BASS_STRINGS[ex.string];
              const isSelected = exploredNote.string === ex.string && exploredNote.fret === ex.fret;
              return (
                <button
                  key={ex.string}
                  type="button"
                  onClick={() => {
                    setExploredNote({ string: ex.string, fret: ex.fret });
                    playBassNote(ex.string, ex.fret, { durationSec: 0.7 });
                  }}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-sky-500/15 border-sky-400/50'
                      : 'bg-[#0F1117] border-[#232834] hover:border-slate-600'
                  }`}
                >
                  <div className="font-mono font-bold text-sm text-slate-100">
                    {ex.string}弦開放 ({meta.name})
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{ex.where}</div>
                </button>
              );
            })}
          </div>

          {/* 連動ビュー（五線譜＋TAB＋指板） */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>指板の好きな場所をクリックすると、五線譜とTABの位置が連動します</span>
              <span className="font-mono text-slate-200">
                {exploredNote.string}弦 {exploredNote.fret}F ＝{' '}
                <strong className="text-sky-300">{exploredStaffPos.displayName}</strong>（
                {midiToSolfege(exploredMidi)}）
              </span>
            </div>

            <div className="rounded-xl bg-[#0F1117] border border-[#232834] p-3">
              <StaffNoteView
                notes={[
                  {
                    string: exploredNote.string,
                    fret: exploredNote.fret,
                    active: true,
                    label: `${exploredStaffPos.displayName} (${midiToSolfege(exploredMidi)})`,
                  },
                ]}
                showStaff={true}
                showTab={true}
              />
            </div>

            <div className="rounded-xl bg-[#0F1117] border border-[#232834] p-3">
              <Fretboard
                maxFret={7}
                markers={exploredMarkers}
                onSelectFret={(s, f) => setExploredNote({ string: s, fret: f })}
              />
            </div>
          </div>
        </section>
      )}

      {/* ======== 3. 音符と休符 ======== */}
      {topic === 'rhythm' && (
        <section className="rounded-2xl bg-[#14171F] border border-[#232834] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">音符と休符の長さ</h2>
            <p className="text-sm text-slate-400 mt-1">
              まずは4/4拍子でよく使う4種類の長さを耳と目で一致させましょう。
            </p>
          </div>

          <div className="divide-y divide-[#232834] rounded-xl bg-[#0F1117] border border-[#232834]">
            {RHYTHM_ITEMS.map((item) => {
              const isPlayingThis = playingRhythmId === item.id;
              return (
                <div
                  key={item.id}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 p-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {/* ミニSVG音符アイコン */}
                    <svg width="44" height="44" viewBox="0 0 44 44" className="shrink-0">
                      {item.id === 'whole' && (
                        <ellipse
                          cx="22"
                          cy="24"
                          rx="8"
                          ry="5.5"
                          fill="none"
                          stroke="#E2E8F0"
                          strokeWidth="2.2"
                        />
                      )}
                      {item.id === 'half' && (
                        <g>
                          <ellipse
                            cx="18"
                            cy="30"
                            rx="7"
                            ry="5"
                            transform="rotate(-18 18 30)"
                            fill="none"
                            stroke="#E2E8F0"
                            strokeWidth="2.2"
                          />
                          <line x1="24" y1="29" x2="24" y2="8" stroke="#E2E8F0" strokeWidth="2" />
                        </g>
                      )}
                      {item.id === 'quarter' && (
                        <g>
                          <ellipse
                            cx="18"
                            cy="30"
                            rx="7"
                            ry="5"
                            transform="rotate(-18 18 30)"
                            fill="#E2E8F0"
                          />
                          <line x1="24" y1="29" x2="24" y2="8" stroke="#E2E8F0" strokeWidth="2" />
                        </g>
                      )}
                      {item.id === 'eighth' && (
                        <g>
                          <ellipse cx="12" cy="31" rx="5.5" ry="4" transform="rotate(-18 12 31)" fill="#E2E8F0" />
                          <ellipse cx="28" cy="31" rx="5.5" ry="4" transform="rotate(-18 28 31)" fill="#E2E8F0" />
                          <line x1="17" y1="30" x2="17" y2="10" stroke="#E2E8F0" strokeWidth="1.8" />
                          <line x1="33" y1="30" x2="33" y2="10" stroke="#E2E8F0" strokeWidth="1.8" />
                          <line x1="16.5" y1="10" x2="33.5" y2="10" stroke="#E2E8F0" strokeWidth="3.5" />
                        </g>
                      )}
                    </svg>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-slate-100">{item.name}</span>
                        <span className="px-2 py-0.5 rounded bg-[#1B202C] font-mono text-xs text-sky-300">
                          {item.beats}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{item.desc}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => playRhythmDemo(item)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
                      isPlayingThis
                        ? 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                        : 'bg-[#171A21] border-[#2B3140] text-slate-300 hover:text-white'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    1小節聴く
                  </button>
                </div>
              );
            })}
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            補足：音符の右に小さな点が付く「付点音符」は元の長さの1.5倍（例：付点4分音符＝1.5拍）。
            同じ高さの音を弧線で結ぶ「タイ」は、2つの音符を足した長さだけ音を伸ばします。
          </p>
        </section>
      )}

      {/* ======== 4. 読譜クイズ ======== */}
      {topic === 'quiz' && (
        <section className="rounded-2xl bg-[#14171F] border border-[#232834] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-100">五線譜ミニ確認</h2>
              <p className="text-sm text-slate-400 mt-0.5">
                表示された音符の音名を選んでみましょう。
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-[#0F1117] p-1 rounded-lg border border-[#232834]">
              <button
                type="button"
                onClick={() => {
                  setQuizScope('open');
                  nextQuiz('open');
                }}
                className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                  quizScope === 'open' ? 'bg-slate-700 text-white' : 'text-slate-400'
                }`}
              >
                開放弦のみ
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuizScope('low');
                  nextQuiz('low');
                }}
                className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                  quizScope === 'low' ? 'bg-slate-700 text-white' : 'text-slate-400'
                }`}
              >
                0〜3フレット
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-[#0F1117] border border-[#232834] p-3">
            <StaffNoteView
              notes={[
                {
                  string: currentQuiz.string,
                  fret: currentQuiz.fret,
                  active: quizAnswer !== null,
                  label: quizAnswer !== null ? currentQuiz.letter : '?',
                },
              ]}
              showStaff={true}
              showTab={quizAnswer !== null}
              showLabels={true}
            />
          </div>

          {/* 回答ボタン */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {QUIZ_LETTERS.map((letter) => {
              const isPicked = quizAnswer === letter;
              const isCorrect = letter === currentQuiz.letter;
              let btnStyle =
                'bg-[#171A21] border-[#262B36] text-slate-200 hover:border-slate-500';
              if (quizAnswer !== null) {
                if (isCorrect) {
                  btnStyle = 'bg-emerald-500/20 border-emerald-400 text-emerald-300';
                } else if (isPicked) {
                  btnStyle = 'bg-rose-500/20 border-rose-400 text-rose-300';
                } else {
                  btnStyle = 'bg-[#12151C] border-[#1F2430] text-slate-600';
                }
              }

              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => {
                    setQuizAnswer(letter);
                    playBassNote(currentQuiz.string, currentQuiz.fret, { durationSec: 0.7 });
                  }}
                  className={`w-12 h-11 rounded-lg border font-mono font-bold text-base transition-colors cursor-pointer ${btnStyle}`}
                >
                  {letter}
                </button>
              );
            })}
          </div>

          {/* フィードバック & 次へ */}
          {quizAnswer !== null && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#232834]">
              <div className="text-sm">
                {quizAnswer === currentQuiz.letter ? (
                  <span className="text-emerald-400 font-medium">
                    正解：<strong>{currentQuiz.letter}</strong>（{currentQuiz.string}弦{' '}
                    {currentQuiz.fret}F）
                  </span>
                ) : (
                  <span className="text-slate-300">
                    正解は <strong className="text-emerald-400">{currentQuiz.letter}</strong>（
                    {currentQuiz.string}弦 {currentQuiz.fret}F）です
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => nextQuiz()}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                次の問題
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
