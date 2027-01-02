import React, { useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import type { BassStringNumber, FretMarker } from '../types/bass';
import {
  BASS_STRINGS,
  LOW_TO_HIGH_STRINGS,
  NOTE_NAMES_SHARP,
  midiToPreferredPosition,
  pitchClassToName,
  stringFretToMidi,
} from '../utils/music';
import { getAudioContext } from '../audio/AudioManager';
import { playBassMidi, playBassNote } from '../audio/BassSynth';
import { Fretboard } from './Fretboard';
import { StaffNoteView } from './StaffNoteView';

type TheoryTopic = 'fretboard' | 'intervals' | 'scales' | 'chords' | 'diatonic';

const NATURAL_PCS = [
  { pc: 0, label: 'C' },
  { pc: 2, label: 'D' },
  { pc: 4, label: 'E' },
  { pc: 5, label: 'F' },
  { pc: 7, label: 'G' },
  { pc: 9, label: 'A' },
  { pc: 11, label: 'B' },
];

const INTERVAL_DEFS = [
  { id: 'm3', name: '短3度 (m3)', semitones: 3, desc: 'マイナーコードの暗い響きを決める音' },
  { id: 'M3', name: '長3度 (M3)', semitones: 4, desc: 'メジャーコードの明るい響きを決める音' },
  { id: 'P4', name: '完全4度 (P4)', semitones: 5, desc: 'すぐ下の細い弦の同じフレット（ベースの弦間隔）' },
  { id: 'P5', name: '完全5度 (P5)', semitones: 7, desc: 'ベースの定番。1本細い弦の2フレット先（または1本太い弦の同じフレット）' },
  { id: 'm7', name: '短7度 (m7)', semitones: 10, desc: 'ファンクやロックでよく使うセブンスの響き' },
  { id: 'M7', name: '長7度 (M7)', semitones: 11, desc: 'おしゃれなメジャーセブンスの響き' },
  { id: '8va', name: 'オクターブ (8va)', semitones: 12, desc: '2本細い弦の2フレット先。同じ音名の高い音' },
];

const SCALE_DEFS = [
  {
    id: 'major',
    name: 'メジャースケール',
    formula: '全 - 全 - 半 - 全 - 全 - 全 - 半',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    desc: 'ドレミファソラシ。すべての理論の基準になる最も重要なスケールです。',
  },
  {
    id: 'minor',
    name: 'ナチュラルマイナー',
    formula: '全 - 半 - 全 - 全 - 半 - 全 - 全',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    desc: '哀愁のあるマイナーキーの基本スケール。メジャーの3・6・7番目を半音下げた形です。',
  },
  {
    id: 'minor-penta',
    name: 'マイナーペンタトニック',
    formula: 'R - m3 - P4 - P5 - m7',
    intervals: [0, 3, 5, 7, 10],
    desc: '音を外しにくく、ロックやポップスのベースフレーズ・フィルインで最もよく使われる5音です。',
  },
];

const CHORD_DEFS = [
  { id: 'maj', suffix: '', name: 'メジャー', intervals: [0, 4, 7], degrees: ['R', '3', '5'] },
  { id: 'min', suffix: 'm', name: 'マイナー', intervals: [0, 3, 7], degrees: ['R', '♭3', '5'] },
  { id: 'maj7', suffix: 'M7', name: 'メジャー7th', intervals: [0, 4, 7, 11], degrees: ['R', '3', '5', '7'] },
  { id: 'min7', suffix: 'm7', name: 'マイナー7th', intervals: [0, 3, 7, 10], degrees: ['R', '♭3', '5', '♭7'] },
  { id: 'dom7', suffix: '7', name: 'ドミナント7th', intervals: [0, 4, 7, 10], degrees: ['R', '3', '5', '♭7'] },
];

const DIATONIC_META = [
  { roman: 'I', suffix: '', offset: 0, role: 'トニック（安定）' },
  { roman: 'ii', suffix: 'm', offset: 2, role: 'サブドミナント（展開）' },
  { roman: 'iii', suffix: 'm', offset: 4, role: 'トニック代理' },
  { roman: 'IV', suffix: '', offset: 5, role: 'サブドミナント（展開）' },
  { roman: 'V', suffix: '', offset: 7, role: 'ドミナント（緊張→解決）' },
  { roman: 'vi', suffix: 'm', offset: 9, role: 'トニック代理' },
  { roman: 'vii°', suffix: 'm7(♭5)', offset: 11, role: 'ドミナント代理' },
];

const CLASSIC_PROGRESSIONS = [
  { id: 'canon', name: 'I - V - vi - IV（定番ポップス）', degrees: [0, 4, 5, 3] },
  { id: 'oudou', name: 'IV - V - iii - vi（王道進行）', degrees: [3, 4, 2, 5] },
  { id: 'twofive', name: 'ii - V - I（ツーファイブワン）', degrees: [1, 4, 0, 0] },
];

const KEY_CHOICES = [
  { pc: 0, label: 'C' },
  { pc: 7, label: 'G' },
  { pc: 2, label: 'D' },
  { pc: 9, label: 'A' },
  { pc: 4, label: 'E' },
  { pc: 5, label: 'F' },
];

export const TheoryGuide: React.FC = () => {
  const [topic, setTopic] = useState<TheoryTopic>('fretboard');

  // 1. 指板の音名
  const [selectedPc, setSelectedPc] = useState<number>(0); // C

  // 2. 度数
  const [selectedIntervalId, setSelectedIntervalId] = useState<string>('P5');

  // 3. スケール
  const [scaleKeyPc, setScaleKeyPc] = useState<number>(0); // C
  const [scaleId, setScaleId] = useState<string>('major');

  // 4. コード構成音
  const [chordRootPc, setChordRootPc] = useState<number>(0); // C
  const [chordTypeId, setChordTypeId] = useState<string>('maj');

  // 5. ダイアトニック
  const [diatonicKeyPc, setDiatonicKeyPc] = useState<number>(0); // C
  const [activeProgStep, setActiveProgStep] = useState<number | null>(null);

  // ---- 1. 指板上の該当音名マーカー ----
  const noteNameMarkers: FretMarker[] = useMemo(() => {
    const out: FretMarker[] = [];
    for (const s of LOW_TO_HIGH_STRINGS) {
      for (let f = 0; f <= 12; f++) {
        const midi = stringFretToMidi(s, f);
        if (midi % 12 === selectedPc) {
          out.push({
            string: s,
            fret: f,
            label: pitchClassToName(selectedPc),
            role: 'root',
          });
        }
      }
    }
    return out;
  }, [selectedPc]);

  // ---- 2. 度数マーカー（基準ルート = 4弦5F A または 3弦3F C → 3弦3F Cが見やすい） ----
  const intervalRoot: { string: BassStringNumber; fret: number } = { string: 3, fret: 3 }; // C (MIDI 36)
  const currentInterval =
    INTERVAL_DEFS.find((i) => i.id === selectedIntervalId) ?? INTERVAL_DEFS[3];

  const intervalTarget = useMemo(() => {
    const rootMidi = stringFretToMidi(intervalRoot.string, intervalRoot.fret);
    const targetMidi = rootMidi + currentInterval.semitones;
    // 3弦3Fを基準に最も近い自然な形（1弦・2弦・3弦の1〜7F）を選ぶ
    const candidates: { string: BassStringNumber; fret: number }[] = [];
    for (const s of [3, 2, 1] as BassStringNumber[]) {
      const f = targetMidi - BASS_STRINGS[s].openMidi;
      if (f >= 1 && f <= 7) {
        candidates.push({ string: s, fret: f });
      }
    }
    // 3F近辺に近いものを優先
    candidates.sort((a, b) => Math.abs(a.fret - 3.5) - Math.abs(b.fret - 3.5));
    return candidates[0] ?? midiToPreferredPosition(targetMidi);
  }, [currentInterval]);

  const intervalMarkers: FretMarker[] = useMemo(
    () => [
      { string: intervalRoot.string, fret: intervalRoot.fret, label: 'R', role: 'root' },
      {
        string: intervalTarget.string,
        fret: intervalTarget.fret,
        label: currentInterval.id,
        role: 'active',
      },
    ],
    [intervalTarget, currentInterval]
  );

  const playIntervalDemo = () => {
    const ctx = getAudioContext();
    const now = ctx.currentTime + 0.04;
    playBassNote(intervalRoot.string, intervalRoot.fret, { when: now, durationSec: 0.55 });
    playBassNote(intervalTarget.string, intervalTarget.fret, {
      when: now + 0.5,
      durationSec: 0.85,
    });
  };

  // ---- 3. スケールマーカー ----
  const currentScale = SCALE_DEFS.find((s) => s.id === scaleId) ?? SCALE_DEFS[0];
  const scalePcs = useMemo(
    () => new Set(currentScale.intervals.map((i) => (scaleKeyPc + i) % 12)),
    [currentScale, scaleKeyPc]
  );

  const scaleMarkers: FretMarker[] = useMemo(() => {
    const out: FretMarker[] = [];
    for (const s of LOW_TO_HIGH_STRINGS) {
      for (let f = 0; f <= 12; f++) {
        const pc = stringFretToMidi(s, f) % 12;
        if (scalePcs.has(pc)) {
          out.push({
            string: s,
            fret: f,
            label: NOTE_NAMES_SHARP[pc],
            role: pc === scaleKeyPc ? 'root' : 'scale',
          });
        }
      }
    }
    return out;
  }, [scalePcs, scaleKeyPc]);

  const playScaleDemo = () => {
    const ctx = getAudioContext();
    const now = ctx.currentTime + 0.04;
    // ベース低音域の自然なルート開始音（E1=28 〜 Eb2=39）
    const rootMidi = scaleKeyPc >= 4 ? 24 + scaleKeyPc : 36 + scaleKeyPc;
    const seq = [...currentScale.intervals, 12];
    seq.forEach((interval, idx) => {
      playBassMidi(rootMidi + interval, {
        when: now + idx * 0.34,
        durationSec: idx === seq.length - 1 ? 0.75 : 0.3,
        volume: 0.5,
      });
    });
  };

  // ---- 4. コード構成音 ----
  const currentChord = CHORD_DEFS.find((c) => c.id === chordTypeId) ?? CHORD_DEFS[0];
  const chordRootMidi = chordRootPc >= 4 ? 24 + chordRootPc : 36 + chordRootPc;

  const chordNotes = useMemo(
    () =>
      currentChord.intervals.map((semi, idx) => {
        const midi = chordRootMidi + semi;
        const pos = midiToPreferredPosition(midi);
        return {
          ...pos,
          midi,
          degree: currentChord.degrees[idx],
          noteName: NOTE_NAMES_SHARP[midi % 12],
        };
      }),
    [currentChord, chordRootMidi]
  );

  const chordFretMarkers: FretMarker[] = useMemo(() => {
    const out: FretMarker[] = [];
    for (const s of LOW_TO_HIGH_STRINGS) {
      for (let f = 0; f <= 12; f++) {
        const pc = stringFretToMidi(s, f) % 12;
        const degIdx = currentChord.intervals.findIndex((i) => (chordRootPc + i) % 12 === pc);
        if (degIdx !== -1) {
          out.push({
            string: s,
            fret: f,
            label: currentChord.degrees[degIdx],
            role: degIdx === 0 ? 'root' : 'tone',
          });
        }
      }
    }
    return out;
  }, [currentChord, chordRootPc]);

  const playChordArpeggio = () => {
    const ctx = getAudioContext();
    const now = ctx.currentTime + 0.04;
    chordNotes.forEach((cn, idx) => {
      playBassMidi(cn.midi, {
        when: now + idx * 0.38,
        durationSec: idx === chordNotes.length - 1 ? 0.85 : 0.36,
        volume: 0.52,
      });
    });
  };

  // ---- 5. ダイアトニック ----
  const diatonicChords = useMemo(
    () =>
      DIATONIC_META.map((m) => {
        const pc = (diatonicKeyPc + m.offset) % 12;
        const midi = pc >= 4 ? 24 + pc : 36 + pc;
        const pos = midiToPreferredPosition(midi);
        return {
          ...m,
          pc,
          midi,
          pos,
          symbol: `${NOTE_NAMES_SHARP[pc]}${m.suffix}`,
        };
      }),
    [diatonicKeyPc]
  );

  const playProgression = (degrees: number[]) => {
    const ctx = getAudioContext();
    const now = ctx.currentTime + 0.04;
    const stepSec = 0.65;

    degrees.forEach((degIdx, i) => {
      const ch = diatonicChords[degIdx];
      playBassMidi(ch.midi, {
        when: now + i * stepSec,
        durationSec: stepSec * 0.9,
        volume: 0.52,
      });
      window.setTimeout(() => setActiveProgStep(degIdx), i * stepSec * 1000);
    });
    window.setTimeout(() => setActiveProgStep(null), degrees.length * stepSec * 1000 + 150);
  };

  const diatonicMarkers: FretMarker[] = useMemo(() => {
    if (activeProgStep !== null) {
      const ch = diatonicChords[activeProgStep];
      return [{ string: ch.pos.string, fret: ch.pos.fret, label: ch.roman, role: 'active' }];
    }
    return diatonicChords.slice(0, 6).map((ch, idx) => ({
      string: ch.pos.string,
      fret: ch.pos.fret,
      label: ch.roman,
      role: idx === 0 ? 'root' : 'scale',
    }));
  }, [diatonicChords, activeProgStep]);

  return (
    <div className="space-y-6">
      {/* トピック選択 */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'fretboard', label: '指板の音名' },
            { id: 'intervals', label: '度数（インターバル）' },
            { id: 'scales', label: 'スケール' },
            { id: 'chords', label: 'コードの構成音' },
            { id: 'diatonic', label: 'ダイアトニックと進行' },
          ] as { id: TheoryTopic; label: string }[]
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

      {/* ======== 1. 指板の音名 ======== */}
      {topic === 'fretboard' && (
        <section className="rounded-2xl bg-[#14171F] border border-[#232834] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">指板の音名と並び方</h2>
            <p className="text-sm text-slate-400 mt-1 leading-relaxed">
              1フレット上がると<strong className="text-slate-200">半音</strong>、2フレット上がると
              <strong className="text-slate-200">全音</strong>です。
              <strong className="text-amber-300">「E と F」「B と C」の間だけ半音（1フレット差）</strong>
              で、それ以外は2フレット差になります。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 mr-1">探す音：</span>
            {NATURAL_PCS.map((n) => (
              <button
                key={n.pc}
                type="button"
                onClick={() => {
                  setSelectedPc(n.pc);
                  const midi = n.pc >= 4 ? 24 + n.pc : 36 + n.pc;
                  playBassMidi(midi, { durationSec: 0.6 });
                }}
                className={`w-10 h-9 rounded-lg font-mono font-bold text-sm border transition-colors cursor-pointer ${
                  selectedPc === n.pc
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-[#0F1117] text-slate-300 border-[#262B36] hover:border-slate-500'
                }`}
              >
                {n.label}
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-[#0F1117] border border-[#232834] p-3">
            <Fretboard maxFret={12} markers={noteNameMarkers} />
          </div>

          <ul className="space-y-1.5 text-sm text-slate-300 pt-1">
            <li className="flex gap-2">
              <span className="text-slate-500">•</span>
              <span>
                <strong className="text-slate-100">5フレットルール：</strong>
                太い弦の5フレット ＝ 1本細い隣の弦の開放弦（例：4弦5F ＝ 3弦開放A）。
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-slate-500">•</span>
              <span>
                <strong className="text-slate-100">オクターブの形：</strong>
                2本細い弦の2フレット先が、ちょうど1オクターブ上の同じ音名になります。
              </span>
            </li>
          </ul>
        </section>
      )}

      {/* ======== 2. 度数（インターバル） ======== */}
      {topic === 'intervals' && (
        <section className="rounded-2xl bg-[#14171F] border border-[#232834] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-100">度数（インターバル）の指板の形</h2>
              <p className="text-sm text-slate-400 mt-1">
                ベースはすべての弦が「完全4度」間隔のため、ルート（R）からの距離を<strong className="text-slate-200">図形（形）</strong>でそのまま覚えられます。
              </p>
            </div>
            <button
              type="button"
              onClick={playIntervalDemo}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold cursor-pointer shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              響きを聴く
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {INTERVAL_DEFS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedIntervalId(item.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  selectedIntervalId === item.id
                    ? 'bg-sky-500/15 text-sky-300 border-sky-400/50'
                    : 'bg-[#0F1117] text-slate-400 border-[#262B36] hover:text-slate-200'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-[#0F1117] border border-[#232834] p-3">
            <Fretboard maxFret={7} markers={intervalMarkers} />
          </div>

          <div className="p-4 rounded-xl bg-[#0F1117] border border-[#232834] text-sm">
            <div className="font-semibold text-slate-100">
              {currentInterval.name}{' '}
              <span className="font-mono text-xs text-slate-400 ml-1">
                （半音 {currentInterval.semitones} つ上）
              </span>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">{currentInterval.desc}</p>
          </div>
        </section>
      )}

      {/* ======== 3. スケール ======== */}
      {topic === 'scales' && (
        <section className="rounded-2xl bg-[#14171F] border border-[#232834] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-100">基本スケール</h2>
              <p className="text-sm text-slate-400 mt-1">{currentScale.desc}</p>
            </div>
            <button
              type="button"
              onClick={playScaleDemo}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold cursor-pointer shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              スケール再生
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {SCALE_DEFS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScaleId(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    scaleId === s.id
                      ? 'bg-sky-500/15 text-sky-300 border-sky-400/50'
                      : 'bg-[#0F1117] text-slate-400 border-[#262B36] hover:text-slate-200'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400">キー:</span>
              {KEY_CHOICES.map((k) => (
                <button
                  key={k.pc}
                  type="button"
                  onClick={() => setScaleKeyPc(k.pc)}
                  className={`w-8 h-8 rounded-md font-mono text-xs font-bold border cursor-pointer ${
                    scaleKeyPc === k.pc
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-[#0F1117] text-slate-300 border-[#262B36]'
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#0F1117] border border-[#232834] text-xs font-mono">
            <span className="text-slate-400">構造: {currentScale.formula}</span>
            <span className="text-slate-200">
              構成音:{' '}
              {currentScale.intervals
                .map((i) => NOTE_NAMES_SHARP[(scaleKeyPc + i) % 12])
                .join(' - ')}
            </span>
          </div>

          <div className="rounded-xl bg-[#0F1117] border border-[#232834] p-3">
            <Fretboard maxFret={12} markers={scaleMarkers} />
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
              ルート音（主音）
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-600 border border-slate-400 inline-block" />
              スケール構成音
            </span>
          </div>
        </section>
      )}

      {/* ======== 4. コードの構成音 ======== */}
      {topic === 'chords' && (
        <section className="rounded-2xl bg-[#14171F] border border-[#232834] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-100">コードトーン（和音の構成音）</h2>
              <p className="text-sm text-slate-400 mt-1">
                ベースラインはコードの<strong className="text-amber-300">ルート（R）</strong>
                を土台に、<strong className="text-emerald-400">3度・5度・7度</strong>
                を混ぜることで作られます。
              </p>
            </div>
            <button
              type="button"
              onClick={playChordArpeggio}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold cursor-pointer shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              アルペジオ再生
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {CHORD_DEFS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setChordTypeId(c.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    chordTypeId === c.id
                      ? 'bg-sky-500/15 text-sky-300 border-sky-400/50'
                      : 'bg-[#0F1117] text-slate-400 border-[#262B36] hover:text-slate-200'
                  }`}
                >
                  {NOTE_NAMES_SHARP[chordRootPc]}
                  {c.suffix} ({c.name})
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400">ルート:</span>
              {KEY_CHOICES.map((k) => (
                <button
                  key={k.pc}
                  type="button"
                  onClick={() => setChordRootPc(k.pc)}
                  className={`w-8 h-8 rounded-md font-mono text-xs font-bold border cursor-pointer ${
                    chordRootPc === k.pc
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-[#0F1117] text-slate-300 border-[#262B36]'
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#0F1117] border border-[#232834] p-3">
            <StaffNoteView
              notes={chordNotes.map((cn, idx) => ({
                string: cn.string,
                fret: cn.fret,
                highlight: idx === 0,
                label: `${cn.degree} (${cn.noteName})`,
              }))}
              showStaff={true}
              showTab={true}
            />
          </div>

          <div className="rounded-xl bg-[#0F1117] border border-[#232834] p-3">
            <Fretboard maxFret={12} markers={chordFretMarkers} />
          </div>
        </section>
      )}

      {/* ======== 5. ダイアトニックと進行 ======== */}
      {topic === 'diatonic' && (
        <section className="rounded-2xl bg-[#14171F] border border-[#232834] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-100">ダイアトニックコードと進行</h2>
              <p className="text-sm text-slate-400 mt-1">
                メジャースケールの7つの音を土台にしてできる基本の7コードです。多くの楽曲はこの組み合わせでできています。
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400">キー:</span>
              {KEY_CHOICES.map((k) => (
                <button
                  key={k.pc}
                  type="button"
                  onClick={() => setDiatonicKeyPc(k.pc)}
                  className={`w-8 h-8 rounded-md font-mono text-xs font-bold border cursor-pointer ${
                    diatonicKeyPc === k.pc
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-[#0F1117] text-slate-300 border-[#262B36]'
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </div>

          {/* 7コード一覧 */}
          <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
            {diatonicChords.map((ch, idx) => {
              const isActive = activeProgStep === idx;
              return (
                <button
                  key={ch.roman}
                  type="button"
                  onClick={() => playBassMidi(ch.midi, { durationSec: 0.7 })}
                  className={`p-3 rounded-xl border text-center transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : idx === 0
                        ? 'bg-amber-500/10 border-amber-400/40 text-slate-100'
                        : 'bg-[#0F1117] border-[#232834] text-slate-200 hover:border-slate-600'
                  }`}
                >
                  <div className="font-mono text-[11px] text-slate-400">{ch.roman}</div>
                  <div className="font-mono font-bold text-sm mt-0.5">{ch.symbol}</div>
                  <div className="text-[10px] text-slate-500 mt-1 leading-tight">
                    {ch.role.split('（')[0]}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 定番コード進行（ルート音のみクリーン再生） */}
          <div className="space-y-2">
            <div className="text-xs text-slate-400">
              定番進行のルート音の動きを聴いて確認する
            </div>
            <div className="flex flex-wrap gap-2">
              {CLASSIC_PROGRESSIONS.map((prog) => (
                <button
                  key={prog.id}
                  type="button"
                  onClick={() => playProgression(prog.degrees)}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0F1117] hover:bg-[#1A1F2B] border border-[#262B36] text-xs font-medium text-slate-200 transition-colors cursor-pointer"
                >
                  <Play className="w-3 h-3 text-sky-400 fill-current" />
                  <span>{prog.name}</span>
                  <span className="font-mono text-slate-400">
                    ({prog.degrees.map((d) => diatonicChords[d].symbol).join(' → ')})
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#0F1117] border border-[#232834] p-3">
            <Fretboard maxFret={7} markers={diatonicMarkers} />
          </div>
        </section>
      )}
    </div>
  );
};
