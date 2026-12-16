import React from 'react';
import { LenteraLogo } from './LenteraLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-10 border-t border-[#E5DDD0] bg-[#F3EDE3]">
      <div className="mx-auto flex max-w-7xl flex-col md:flex-row items-start md:items-center justify-between gap-6 px-5 py-8 sm:px-8 text-sm text-[#3E524B]">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2.5">
            <LenteraLogo className="h-8 w-8" />
            <p className="font-serif text-base font-semibold text-[#0F3D34]">Lentera Pustaka</p>
          </div>
          <p className="text-xs text-[#52665E]">
            Sistem manajemen perpustakaan digital untuk sirkulasi buku, e-book PDF, dan literasi Nusantara.
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#3E524B]">
            <span>Alamat: Jl. Basuki No. 15, Jakarta Utara</span>
            <span aria-hidden="true" className="text-[#A89E8E]">·</span>
            <span>
              Email:{' '}
              <a
                href="mailto:layanan@lenterapustaka.id"
                className="font-medium text-[#0F766E] hover:underline"
              >
                layanan@lenterapustaka.id
              </a>
            </span>
          </div>
        </div>

        <nav aria-label="Tautan kaki halaman" className="flex flex-wrap items-center gap-6 text-xs font-medium shrink-0">
          <a href="#beranda" className="hover:text-[#0F766E] transition-colors">
            Beranda
          </a>
          <a href="#katalog" className="hover:text-[#0F766E] transition-colors">
            Katalog DDC
          </a>
          <a href="#sirkulasi" className="hover:text-[#0F766E] transition-colors">
            Pinjaman Saya
          </a>
          <a href="#rak-saya" className="hover:text-[#0F766E] transition-colors">
            Rak Tersimpan
          </a>
        </nav>
      </div>
    </footer>
  );
};
