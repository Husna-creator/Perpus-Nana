import React from 'react';
import { AppMode, Member } from '../types/library';
import { LenteraLogo } from './LenteraLogo';

interface NavbarProps {
  currentMember: Member | null;
  activeLoanCount: number;
  appMode: AppMode;
  onOpenAuthOrCard: () => void;
  onSwitchMode: (mode: AppMode) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentMember,
  activeLoanCount,
  appMode,
  onOpenAuthOrCard,
  onSwitchMode,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5DDD0] bg-[#FAF7F2]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-5 py-3 sm:px-8">
        {/* Zone 1: Custom SVG crest + wordmark */}
        <a
          href="#beranda"
          onClick={() => onSwitchMode('anggota')}
          className="inline-flex items-center gap-2.5 font-serif text-xl font-semibold tracking-tight text-[#0F3D34] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-lg"
        >
          <LenteraLogo className="h-9 w-9" />
          <span>Lentera Pustaka</span>
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3E524B]"
        >
          <a
            href="#katalog"
            onClick={() => onSwitchMode('anggota')}
            className="hover:text-[#0F766E] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
          >
            Katalog
          </a>
          <a
            href="#sirkulasi"
            onClick={() => onSwitchMode('anggota')}
            className="hover:text-[#0F766E] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            Pinjaman ({activeLoanCount})
          </a>
          <button
            type="button"
            onClick={onOpenAuthOrCard}
            className="hover:text-[#0F766E] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Kartu Anggota
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode(appMode === 'pustakawan' ? 'anggota' : 'pustakawan')}
            className={`underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              appMode === 'pustakawan' ? 'text-[#0F766E] font-semibold underline' : 'hover:text-[#0F766E]'
            }`}
          >
            Pustakawan
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenAuthOrCard}
            className="inline-flex items-center justify-center rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#0D5D57] active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]"
          >
            {currentMember ? 'Kartu Anggota' : 'Masuk Anggota'}
          </button>
        </div>
      </div>
    </header>
  );
};
