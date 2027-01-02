import { useState } from 'react';
import { BasicPractice } from './components/BasicPractice';
import { NotationGuide } from './components/NotationGuide';
import { TheoryGuide } from './components/TheoryGuide';

type SectionId = 'practice' | 'notation' | 'theory';

const TABS: { id: SectionId; label: string }[] = [
  { id: 'practice', label: '基本練習' },
  { id: 'notation', label: 'タブ譜・五線譜' },
  { id: 'theory', label: '音楽理論' },
];

export function App() {
  const [section, setSection] = useState<SectionId>('practice');

  return (
    <div className="min-h-screen bg-[#0D0F14] text-slate-100 flex flex-col">
      {/* ミニマルヘッダー */}
      <header className="sticky top-0 z-30 border-b border-[#20242F] bg-[#0D0F14]/90 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <span className="font-mono font-semibold text-sm tracking-tight text-slate-200 shrink-0">
            bass-tutorial
          </span>

          <nav className="flex items-center gap-1" aria-label="メインメニュー">
            {TABS.map((tab) => {
              const active = section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSection(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1D222E] text-white'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#151922]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8">
        {section === 'practice' && <BasicPractice />}
        {section === 'notation' && <NotationGuide />}
        {section === 'theory' && <TheoryGuide />}
      </main>
    </div>
  );
}

export default App;
