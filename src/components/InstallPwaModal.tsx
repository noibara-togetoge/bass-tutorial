import React from 'react';
import { Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';

interface InstallPwaModalProps {
  canPromptInstall: boolean;
  onTriggerInstall: () => void;
  onClose: () => void;
}

export const InstallPwaModal: React.FC<InstallPwaModalProps> = ({
  canPromptInstall,
  onTriggerInstall,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl bg-[#0F1420] border border-white/15 p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center">
              <Smartphone className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white">
                ホーム画面にインストール
              </h3>
              <p className="text-[11px] text-slate-400">
                アプリのように全画面＆オフライン対応で起動できます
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

        {canPromptInstall ? (
          <div className="space-y-3">
            <p className="text-xs text-slate-300 leading-relaxed">
              下のボタンを押すと、Androidのインストール確認ダイアログが開き、ホーム画面に
              <strong className="text-white"> bass-tutorial </strong>
              のアイコンが追加されます！
            </p>
            <button
              type="button"
              onClick={onTriggerInstall}
              className="w-full py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              今すぐホーム画面に追加する
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Android Chrome 手順 */}
            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-emerald-400/25 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-black text-emerald-300">
                <MoreVertical className="w-4 h-4" />
                Android（Chrome）での追加手順
              </div>
              <ol className="text-xs text-slate-300 space-y-1 list-decimal list-inside leading-relaxed">
                <li>
                  画面右上のメニュー <strong className="text-white">「⋮」</strong> をタップ
                </li>
                <li>
                  <strong className="text-white">「アプリをインストール」</strong>（または「ホーム画面に追加」）を選択
                </li>
                <li>
                  <strong className="text-white">「インストール」</strong> をタップして完了！
                </li>
              </ol>
            </div>

            {/* iPhone / iPad Safari 手順 */}
            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-white/10 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                <Share className="w-3.5 h-3.5 text-cyan-400" />
                iPhone / iPad（Safari）の場合
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                画面下の共有ボタン <strong className="text-slate-200">「□↑」</strong> →{' '}
                <strong className="text-slate-200">「ホーム画面に追加」</strong> を選んで追加できます。
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
