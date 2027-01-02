import React from 'react';
import { Check, Lock, Palette, X } from 'lucide-react';
import type { PickguardStyle } from '../types/bass';
import { BASS_FINISHES, PICKGUARD_OPTIONS } from '../data/finishes';

interface CustomizerModalProps {
  level: number;
  selectedFinishId: string;
  selectedPickguard: PickguardStyle;
  onSelect: (finishId: string, pickguard: PickguardStyle) => void;
  onClose: () => void;
}

export const CustomizerModal: React.FC<CustomizerModalProps> = ({
  level,
  selectedFinishId,
  selectedPickguard,
  onSelect,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-3xl bg-[#0F1420] border border-white/15 p-4 sm:p-6 shadow-2xl max-h-[90dvh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center">
              <Palette className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">3Dベース・カスタムショップ</h3>
              <p className="text-xs text-slate-400">
                レッスンでレベルを上げると新しいFenderカラーが解放されます！（現在 Lv.{level}）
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

        {/* ボディカラー選択 */}
        <div className="mb-6">
          <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-3">
            BODY FINISH
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BASS_FINISHES.map((f) => {
              const unlocked = level >= f.unlockLevel;
              const isSelected = selectedFinishId === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onSelect(f.id, selectedPickguard)}
                  className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? 'bg-cyan-500/15 border-cyan-400 shadow-lg shadow-cyan-500/15'
                      : unlocked
                        ? 'bg-slate-900/70 border-white/10 hover:border-white/25 cursor-pointer'
                        : 'bg-slate-950/60 border-white/5 opacity-55 cursor-not-allowed'
                  }`}
                >
                  <div
                    className="w-12 h-12 rounded-xl border border-white/20 shrink-0 shadow-inner flex items-center justify-center"
                    style={{
                      background:
                        f.bodyStyle === 'sunburst'
                          ? `radial-gradient(circle, ${f.primaryColor} 15%, ${f.secondaryColor} 58%, ${f.tertiaryColor} 95%)`
                          : f.primaryColor,
                    }}
                  >
                    {!unlocked && <Lock className="w-4 h-4 text-white/90 drop-shadow" />}
                    {unlocked && isSelected && (
                      <Check className="w-5 h-5 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white truncate">{f.name}</span>
                      {!unlocked && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-amber-300">
                          Lv.{f.unlockLevel}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{f.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ピックガード選択 */}
        <div>
          <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-3">
            PICKGUARD STYLE
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {PICKGUARD_OPTIONS.map((pg) => {
              const isSelected = selectedPickguard === pg.id;
              return (
                <button
                  key={pg.id}
                  type="button"
                  onClick={() => onSelect(selectedFinishId, pg.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-500/15 border-cyan-400'
                      : 'bg-slate-900/70 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div
                    className="w-full h-6 rounded-md border border-white/20 mb-2"
                    style={{ backgroundColor: pg.swatch }}
                  />
                  <div className="text-xs font-bold text-white">{pg.name}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
