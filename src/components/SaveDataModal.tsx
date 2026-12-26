import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, FileJson, Trash2, Upload, X } from 'lucide-react';
import type { UserProgress } from '../types/bass';
import { exportProgressJson, importProgressJson } from '../storage/saveCodec';
import { DEFAULT_PROGRESS } from '../storage/progress';
import { getLevelInfo } from '../utils/music';
import { playSuccessChime } from '../audio/BassSynth';

interface SaveDataModalProps {
  progress: UserProgress;
  onRestoreProgress: (next: UserProgress) => void;
  onClose: () => void;
}

export const SaveDataModal: React.FC<SaveDataModalProps> = ({
  progress,
  onRestoreProgress,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const currentJson = useMemo(() => exportProgressJson(progress), [progress]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentJson);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setFeedback({
        kind: 'error',
        text: 'クリップボードへのコピーに失敗しました。テキストを選択してコピーしてください。',
      });
    }
  };

  const handleDownloadFile = () => {
    const blob = new Blob([currentJson], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bass-tutorial-save.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleRestoreJson = () => {
    setFeedback(null);
    try {
      const restored = importProgressJson(jsonInput);
      const lv = getLevelInfo(restored.xp);
      const cleared = Object.values(restored.lessons).filter((l) => l.completed).length;
      onRestoreProgress(restored);
      playSuccessChime(true);
      setFeedback({
        kind: 'success',
        text: `JSONバックアップから復元しました（Lv.${lv.level} / ${restored.xp} XP / クリア ${cleared}ステージ）`,
      });
      setJsonInput('');
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'JSONの読み込みに失敗しました。',
      });
    }
  };

  const handleUploadJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setJsonInput(text);
      try {
        const restored = importProgressJson(text);
        const lv = getLevelInfo(restored.xp);
        onRestoreProgress(restored);
        playSuccessChime(true);
        setFeedback({
          kind: 'success',
          text: `ファイル「${file.name}」から復元しました（Lv.${lv.level} / ${restored.xp} XP）`,
        });
      } catch (err) {
        setFeedback({
          kind: 'error',
          text: err instanceof Error ? err.message : 'ファイルの形式が正しくありません。',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-3xl bg-[#0F1420] border border-white/15 p-4 sm:p-6 shadow-2xl max-h-[90dvh] overflow-y-auto space-y-5">
        {/* ヘッダー */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/35 flex items-center justify-center">
              <FileJson className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">セーブデータ管理（JSON）</h3>
              <p className="text-xs text-slate-400">
                ブラウザ保存（localStorage）に加えて、JSON形式でバックアップ・復元できます。
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* フィードバック通知 */}
        {feedback && (
          <div
            className={`p-3.5 rounded-2xl border text-xs font-bold leading-relaxed ${
              feedback.kind === 'success'
                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* 出力エリア */}
        <div className="rounded-2xl bg-[#07090F] border border-white/10 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-cyan-300">現在のセーブデータ（JSON）</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'コピー完了' : 'JSONコピー'}
              </button>
              <button
                type="button"
                onClick={handleDownloadFile}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-bold text-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                .json保存
              </button>
            </div>
          </div>
          <pre className="rounded-xl bg-slate-950 border border-white/10 p-3 text-[11px] font-mono text-slate-300 max-h-48 overflow-auto">
            {currentJson}
          </pre>
        </div>

        {/* 復元エリア */}
        <div className="rounded-2xl bg-slate-900/60 border border-white/10 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-200">JSONから復元する</span>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleUploadJsonFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-cyan-300 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                .jsonファイルを選択
              </button>
            </div>
          </div>
          <textarea
            rows={4}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder='{ "app": "bass-tutorial", "progress": { ... } }'
            className="w-full rounded-xl bg-[#070A11] border border-white/15 p-3 text-xs font-mono text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
          />
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!jsonInput.trim()}
              onClick={handleRestoreJson}
              className={`flex items-center gap-2 px-5 py-2 rounded-xl font-black text-sm transition-all ${
                jsonInput.trim()
                  ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              JSONから復元
            </button>
          </div>
        </div>

        {/* フッター：初期化オプション */}
        <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-slate-500">
            ※ 通常の練習進捗はブラウザの localStorage にも自動保存されます。
          </span>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-rose-400 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              データを初期化
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-rose-300 font-bold">本当に初期化しますか？</span>
              <button
                type="button"
                onClick={() => {
                  onRestoreProgress({ ...DEFAULT_PROGRESS });
                  setConfirmReset(false);
                  setFeedback({
                    kind: 'success',
                    text: 'セーブデータを初期状態にリセットしました。',
                  });
                }}
                className="px-2.5 py-1 rounded-lg bg-rose-500 text-white text-xs font-bold cursor-pointer"
              >
                初期化する
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1 rounded-lg bg-white/10 text-slate-300 text-xs cursor-pointer"
              >
                キャンセル
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
