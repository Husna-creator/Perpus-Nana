import React, { useEffect, useState } from 'react';
import { CreditCard, LogIn, UserPlus, X } from 'lucide-react';
import { Member, MemberCategory } from '../types/library';
import { MAX_BORROW_LIMIT } from '../utils/libraryHelpers';

interface MemberAuthModalProps {
  isOpen: boolean;
  existingMembers: Member[];
  onClose: () => void;
  onRegisterMember: (payload: {
    name: string;
    email: string;
    category: MemberCategory;
  }) => void;
  onLoginMember: (member: Member) => void;
}

export const MemberAuthModal: React.FC<MemberAuthModalProps> = ({
  isOpen,
  existingMembers,
  onClose,
  onRegisterMember,
  onLoginMember,
}) => {
  const [tab, setTab] = useState<'daftar' | 'masuk'>('daftar');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<MemberCategory>('Umum');
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (existingMembers.length > 0 && tab === 'daftar' && !name && !email) {
      // Keep default on daftar or allow easy switching
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, existingMembers.length, tab, name, email]);

  if (!isOpen) return null;

  const handleSubmitRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setErrorMsg('Nama lengkap minimal terdiri dari 2 karakter.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Masukkan alamat email yang valid.');
      return;
    }

    const duplicate = existingMembers.find(
      (m) => m.email.toLowerCase() === cleanEmail
    );
    if (duplicate) {
      setErrorMsg(
        `Email ${cleanEmail} sudah terdaftar dengan nomor ${duplicate.memberNumber}. Silakan masuk melalui tab "Masuk Anggota".`
      );
      return;
    }

    onRegisterMember({ name: cleanName, email: cleanEmail, category });
    setName('');
    setEmail('');
  };

  const handleSubmitLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const q = loginIdentifier.trim().toLowerCase();
    if (!q) {
      setErrorMsg('Masukkan Nomor Anggota (LP-2026-XXXX) atau Email terdaftar.');
      return;
    }

    const found = existingMembers.find(
      (m) => m.memberNumber.toLowerCase() === q || m.email.toLowerCase() === q
    );
    if (!found) {
      setErrorMsg(
        'Kartu anggota tidak ditemukan di peramban ini. Silakan daftar kartu anggota baru terlebih dahulu.'
      );
      return;
    }

    onLoginMember(found);
    setLoginIdentifier('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2420]/65 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E5DDD0] bg-[#FAF7F2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E5DDD0] bg-[#0E3B34] px-6 py-4 text-white">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FCD34D]">
              Keanggotaan Lentera Pustaka
            </p>
            <h2 id="auth-modal-title" className="font-serif text-xl font-semibold">
              {tab === 'daftar' ? 'Daftar Kartu Anggota Digital' : 'Masuk Kartu Anggota'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela keanggotaan"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="border-b border-[#E5DDD0] bg-[#F3EDE3] px-6 pt-3 flex gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('daftar');
              setErrorMsg(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-t-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'daftar'
                ? 'bg-[#FAF7F2] text-[#0E3B34] border-t border-x border-[#E5DDD0]'
                : 'text-[#52665E] hover:text-[#142621]'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            Daftar Kartu Baru
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('masuk');
              setErrorMsg(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-t-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'masuk'
                ? 'bg-[#FAF7F2] text-[#0E3B34] border-t border-x border-[#E5DDD0]'
                : 'text-[#52665E] hover:text-[#142621]'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            Masuk Anggota ({existingMembers.length})
          </button>
        </div>

        <div className="p-6 space-y-5">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800"
            >
              {errorMsg}
            </div>
          )}

          {tab === 'daftar' ? (
            <form onSubmit={handleSubmitRegister} className="space-y-4">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-semibold text-[#142621]">
                  Nama Lengkap pada Kartu Anggota
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Anisa Pratiwi"
                  className="mt-1.5 w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2.5 text-sm text-[#142621] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                />
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-xs font-semibold text-[#142621]">
                  Alamat Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="anisa@contoh.id"
                  className="mt-1.5 w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2.5 text-sm text-[#142621] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                />
              </div>

              <div>
                <label htmlFor="reg-category" className="block text-xs font-semibold text-[#142621]">
                  Kategori Anggota
                </label>
                <select
                  id="reg-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MemberCategory)}
                  className="mt-1.5 w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2.5 text-sm text-[#142621] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                >
                  <option value="Umum">Umum</option>
                  <option value="Pelajar">Pelajar</option>
                  <option value="Mahasiswa">Mahasiswa</option>
                  <option value="Peneliti">Peneliti</option>
                </select>
              </div>

              <div className="rounded-xl bg-[#E6F4F1] px-4 py-3 text-xs text-[#0F5149] leading-relaxed">
                Nomor Anggota unik (<span className="font-mono font-semibold">LP-2026-XXXX</span>) akan dibuat otomatis dengan kuota pinjam hingga{' '}
                <strong>{MAX_BORROW_LIMIT} buku</strong> selama 7 hari.
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0D5D57] transition-colors cursor-pointer"
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                Terbitkan Kartu Anggota Digital
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <form onSubmit={handleSubmitLogin} className="space-y-4">
                <div>
                  <label htmlFor="login-id" className="block text-xs font-semibold text-[#142621]">
                    Nomor Anggota atau Email Terdaftar
                  </label>
                  <input
                    id="login-id"
                    type="text"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="Contoh: LP-2026-1042 atau anisa@contoh.id"
                    className="mt-1.5 w-full rounded-xl border border-[#D8CFC0] bg-white px-3.5 py-2.5 text-sm text-[#142621] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0D5D57] transition-colors cursor-pointer"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Masuk ke Perpustakaan
                </button>
              </form>

              {existingMembers.length > 0 && (
                <div className="border-t border-[#E5DDD0] pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52665E] mb-2">
                    Kartu Tersimpan di Peramban Ini
                  </p>
                  <div className="space-y-2 max-h-44 overflow-y-auto">
                    {existingMembers.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onLoginMember(m)}
                        className="w-full flex items-center justify-between rounded-xl border border-[#E5DDD0] bg-white px-3.5 py-2.5 text-left hover:border-[#0F766E] hover:bg-[#F2FAF8] transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#142621] truncate">{m.name}</p>
                          <p className="text-[11px] text-[#52665E] truncate">{m.email}</p>
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#0F766E] shrink-0 ml-2">
                          {m.memberNumber}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
