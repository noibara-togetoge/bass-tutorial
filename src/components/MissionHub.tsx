import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  FileAudio,
  Music,
  Play,
  Upload,
} from 'lucide-react';
import type { GeneratedSession, MissionDef, MissionRecord } from '../types/bass';
import { MISSION_STAGES, MISSIONS } from '../data/missions';
import { pitchClassToName, SCALE_LABELS } from '../utils/music';
import {
  midiTrackToSession,
  parseMidiArrayBuffer,
  type ParsedMidiFile,
} from '../engine/midiParser';

interface MissionHubProps {
  records: Record<string, MissionRecord>;
  onSelectMission: (mission: MissionDef) => void;
  onStartMidiSession: (session: GeneratedSession) => void;
}

export const MissionHub: React.FC<MissionHubProps> = ({
  records,
  onSelectMission,
  onStartMidiSession,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [parsedMidi, setParsedMidi] = useState<ParsedMidiFile | null>(null);
  const [selectedTrackIdx, setSelectedTrackIdx] = useState<number>(0);
  const [midiError, setMidiError] = useState<string | null>(null);

  const handleMidiFile = async (file: File) => {
    setMidiError(null);
    try {
      const buf = await file.arrayBuffer();
      const parsed = parseMidiArrayBuffer(buf, file.name);
      setParsedMidi(parsed);
      setSelectedTrackIdx(parsed.recommendedTrackIndex);
    } catch (err) {
      setMidiError(err instanceof Error ? err.message : 'MIDIファイルの読み込みに失敗しました。');
      setParsedMidi(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* 外部MIDI読み込みバー（本物の曲で練習する導線） */}
      <div className="rounded-2xl bg-gradient-to-r from-[#12192B] via-[#111726] to-[#13202E] border border-cyan-400/25 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-400/15 border border-cyan-400/35 flex items-center justify-center shrink-0">
              <FileAudio className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-white">
                外部 MIDI ファイル（.mid）からベースライン練習
              </h3>
              <p className="text-xs text-slate-400">
                お手持ちの楽曲MIDIを読み込むとベースパートを自動抽出し、3D指板＋マイク判定＋ウェイトモードで練習できます。
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".mid,.midi,audio/midi,audio/x-midi"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleMidiFile(f);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs cursor-pointer shadow-lg shadow-cyan-400/20"
            >
              <Upload className="w-4 h-4" />
              .mid を読み込む
            </button>
          </div>
        </div>

        {midiError && (
          <div className="mt-3 px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200">
            {midiError}
          </div>
        )}

        {parsedMidi && (
          <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-bold text-cyan-300">{parsedMidi.fileName}</span>
              <span className="text-slate-400">BPM {parsedMidi.bpm}</span>
              <select
                value={selectedTrackIdx}
                onChange={(e) => setSelectedTrackIdx(Number(e.target.value))}
                className="bg-slate-950 border border-white/15 rounded-lg px-2.5 py-1 text-white font-mono text-xs"
              >
                {parsedMidi.summaries.map((tr) => (
                  <option key={tr.index} value={tr.index}>
                    {tr.isBassLike ? '★ ' : ''}
                    {tr.name} ({tr.noteCount}音 / avg MIDI {tr.avgMidi})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => {
                const sess = midiTrackToSession(parsedMidi, selectedTrackIdx);
                onStartMidiSession(sess);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              このトラックで練習開始
            </button>
          </div>
        )}
      </div>

      {/* ステージ別ミッション一覧（すべて多彩なキー・1〜2分で弾ける実践型） */}
      {MISSION_STAGES.map((stage) => {
        const stageMissions = MISSIONS.filter((m) => m.stageId === stage.id).sort(
          (a, b) => a.order - b.order
        );
        const clearedCount = stageMissions.filter((m) => records[m.id]?.completed).length;

        return (
          <section key={stage.id} className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: stage.accentColor }}
                />
                <h2 className="text-base sm:text-lg font-black text-white">{stage.title}</h2>
                <span className="text-xs text-slate-400 hidden sm:inline">{stage.subtitle}</span>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {clearedCount} / {stageMissions.length} クリア
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {stageMissions.map((mission) => {
                const rec = records[mission.id];
                const keyName = `${pitchClassToName(mission.keyPc, mission.preferFlats)} ${
                  SCALE_LABELS[mission.scaleType]
                }`;

                return (
                  <button
                    key={mission.id}
                    type="button"
                    onClick={() => onSelectMission(mission)}
                    className="group relative flex flex-col justify-between rounded-2xl bg-[#111623] hover:bg-[#161D2E] border border-white/10 hover:border-cyan-400/50 p-4 text-left transition-all cursor-pointer shadow-lg"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span
                          className="px-2 py-0.5 rounded-md font-mono text-[11px] font-bold border"
                          style={{
                            borderColor: `${stage.accentColor}66`,
                            color: stage.accentColor,
                            backgroundColor: `${stage.accentColor}16`,
                          }}
                        >
                          Key: {keyName}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[11px] text-slate-400">
                            BPM {mission.defaultBpm}
                          </span>
                          {rec?.completed && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          )}
                        </div>
                      </div>

                      <h3 className="font-black text-sm sm:text-base text-white group-hover:text-cyan-300 transition-colors">
                        {mission.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {mission.subtitle}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                      {rec?.completed ? (
                        <div className="flex items-center gap-2 font-mono">
                          <span className="text-amber-300">
                            {'★'.repeat(rec.stars)}
                            {'☆'.repeat(3 - rec.stars)}
                          </span>
                          <span className="text-emerald-300">{rec.bestAccuracy}%</span>
                          <span className="text-slate-400">最高 {rec.bestBpm}BPM</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-slate-500 font-mono text-[11px]">
                          <Music className="w-3.5 h-3.5" />
                          <span>{mission.groove}</span>
                        </div>
                      )}

                      <span className="inline-flex items-center gap-1 font-bold text-cyan-400 group-hover:translate-x-0.5 transition-transform">
                        弾く
                        <Play className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
};
