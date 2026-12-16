import React from 'react';
import { CreditCard, ShieldCheck, UserCheck } from 'lucide-react';
import { AppMode, Member } from '../types/library';
import { MAX_BORROW_LIMIT } from '../utils/libraryHelpers';

interface WorkspaceBarProps {
  appMode: AppMode;
  onChangeMode: (mode: AppMode) => void;
  currentMember: Member | null;
  activeLoanCount: number;
  onOpenAuth: () => void;
  onOpenCard: () => void;
}

export const WorkspaceBar: React.FC<WorkspaceBarProps> = ({
  appMode,
  onChangeMode,
  currentMember,
  activeLoanCount,
  onOpenAuth,
  onOpenCard,
}) => {
  return (
    <div className="border-b border-[#E5DDD0] bg-[#F4EFE6]">
      <div className="mx-auto flex max-w-7xl flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-2.5 sm:px-8">
        {/* Left: Member Identity & Borrow Quota Status */}
        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#3E524B]">
          {currentMember ? (
            <>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F3D34]">
                <UserCheck className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                {currentMember.name}
              </span>
              <span aria-hidden="true" className="text-[#B8AFA0]">·</span>
              <span className="font-mono text-xs text-[#52665E] tabular-nums">
                {currentMember.memberNumber}
              </span>
              <span aria-hidden="true" className="text-[#B8AFA0]">·</span>
              <span className="tabular-nums">
                Kuota pinjam:{' '}
                <strong className="font-semibold text-[#0F766E]">
                  {activeLoanCount}/{MAX_BORROW_LIMIT} buku
                </strong>
              </span>
              <button
                type="button"
                onClick={onOpenCard}
                className="inline-flex items-center gap-1 font-semibold text-[#B45309] hover:underline cursor-pointer whitespace-nowrap"
              >
                <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                Lihat Kartu
              </button>
            </>
          ) : (
            <>
              <span>Masuk atau daftar untuk meminjam buku (batas maks. {MAX_BORROW_LIMIT} buku / 7 hari).</span>
              <button
                type="button"
                onClick={onOpenAuth}
                className="font-semibold text-[#0F766E] hover:underline cursor-pointer whitespace-nowrap"
              >
                Daftar Kartu Anggota
              </button>
            </>
          )}
        </div>

        {/* Right: Mode Anggota vs Mode Admin / Pustakawan Switcher */}
        <div
          role="group"
          aria-label="Pilih mode ruang kerja"
          className="inline-flex items-center self-start sm:self-auto rounded-lg border border-[#D8CFC0] bg-white p-0.5"
        >
          <button
            type="button"
            onClick={() => onChangeMode('anggota')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              appMode === 'anggota'
                ? 'bg-[#0E3B34] text-white'
                : 'text-[#3E524B] hover:text-[#142621]'
            }`}
          >
            Ruang Anggota
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('pustakawan')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              appMode === 'pustakawan'
                ? 'bg-[#1E3A5F] text-white'
                : 'text-[#3E524B] hover:text-[#142621]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Admin / Pustakawan
          </button>
        </div>
      </div>
    </div>
  );
};
