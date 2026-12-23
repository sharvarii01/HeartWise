import { Logo } from './Logo';
import { ModeBadge } from './ModeBadge';
import type { AppView } from '../types';

export function Navbar({
  view,
  onNavigate,
  onStartSimulation,
  aiMode,
}: {
  view: AppView;
  onNavigate: (view: AppView, sectionId?: string) => void;
  onStartSimulation: () => void;
  aiMode: 'gemini' | 'demo';
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5DACB]/80 bg-[#FBF8F3]/85 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6F8F7D] rounded-xl"
        >
          <Logo size={36} />
          <div className="leading-tight">
            <span className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#2B2D2F] block">
              Heartwise
            </span>
            <span className="hidden sm:block text-[10.5px] uppercase tracking-[0.14em] text-[#5F6368]">
              Care Communication Lab
            </span>
          </div>
        </button>

        {view === 'landing' && (
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4D5155]">
            <button
              type="button"
              onClick={() => onNavigate('landing', 'top')}
              className="hover:text-[#2F4E3D] transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('landing', 'how-it-works')}
              className="hover:text-[#2F4E3D] transition-colors cursor-pointer"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => onNavigate('landing', 'about')}
              className="hover:text-[#2F4E3D] transition-colors cursor-pointer"
            >
              About
            </button>
          </nav>
        )}

        <div className="flex items-center gap-2.5 sm:gap-3">
          {view !== 'landing' && (
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hidden sm:inline-flex text-sm font-medium text-[#4D5155] hover:text-[#2B2D2F] px-3 py-1.5 rounded-full hover:bg-[#EFE8DD] transition-colors cursor-pointer"
            >
              Scenarios
            </button>
          )}
          <div className="hidden sm:block">
            <ModeBadge mode={aiMode} compact />
          </div>
          {view === 'landing' && (
            <button
              type="button"
              onClick={onStartSimulation}
              className="inline-flex items-center justify-center rounded-full bg-[#3E5A4B] hover:bg-[#31483B] text-[#FBF8F3] text-sm font-medium px-4 sm:px-5 py-2 shadow-sm transition-all cursor-pointer"
            >
              Start Simulation
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
