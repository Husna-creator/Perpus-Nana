import React, { useEffect, useRef, useState } from 'react';
import { BookPlus, CheckCircle2, MessageCircle, Send, X } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  showProposalForm?: boolean;
  proposalSubmitted?: { title: string; author: string };
}

const QUICK_REPLIES = [
  'Cara Daftar Anggota',
  'Aturan & Durasi Pinjam',
  'Cara Baca E-Book Offline',
  'Usul Pengadaan Koleksi',
] as const;

function getTimeLabel(): string {
  return new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function buildBotReply(input: string): { text: string; openForm?: boolean } {
  const q = input.toLowerCase();

  if (q.includes('usul') || q.includes('pengadaan') || q.includes('request')) {
    return {
      text: 'Tentu! Silakan isi formulir singkat di bawah ini untuk mengusulkan judul buku baru agar dapat dipertimbangkan dalam pengadaan koleksi Lentera Pustaka.',
      openForm: true,
    };
  }

  if (q.includes('cara daftar anggota') || q.includes('daftar') || q.includes('anggota') || q.includes('kartu') || q.includes('masuk')) {
    return {
      text: 'Untuk mendaftar anggota: klik tombol "Masuk Anggota" di kanan atas, isi Nama Lengkap, Email, dan Kategori Anggota pada tab "Daftar Kartu Baru", lalu klik terbitkan. Kartu Anggota Digital beserta Nomor Anggota unik (LP-2026-XXXX) akan langsung aktif.',
    };
  }

  if (q.includes('aturan & durasi pinjam') || q.includes('pinjam') || q.includes('durasi') || q.includes('batas') || q.includes('kembali')) {
    return {
      text: 'Setiap anggota dapat meminjam maksimal 3 buku secara bersamaan dengan durasi peminjaman 7 hari. Anda dapat memantau sisa hari dan mengembalikan buku kapan saja lewat menu "Pinjaman" atau tombol "Kembalikan" pada kartu buku.',
    };
  }

  if (q.includes('cara baca e-book offline') || q.includes('offline') || q.includes('pdf')) {
    return {
      text: 'Untuk membaca e-book PDF secara nyaman meski tanpa mengunduh ulang: unggah berkas PDF ke buku melalui Detail Buku atau Ruang Baca (tersimpan lokal di IndexedDB peramban Anda), sehingga halaman PDF dapat langsung dibuka cepat di dalam aplikasi. Untuk teks bab, seluruh ringkasan bab juga tersedia langsung di ruang baca.',
    };
  }

  if (q.includes('alamat') || q.includes('lokasi') || q.includes('tempat') || q.includes('dimana') || q.includes('di mana')) {
    return {
      text: 'Perpustakaan fisik Lentera Pustaka berlokasi di Jl. Basuki No. 15, Jakarta Utara. Anda juga dapat mengakses seluruh layanan sirkulasi digital dari mana saja.',
    };
  }

  if (q.includes('jam') || q.includes('buka') || q.includes('tutup') || q.includes('operasional')) {
    return {
      text: 'Layanan gedung perpustakaan buka Senin–Sabtu pukul 08.00–17.00 WIB. Sementara itu, layanan peminjaman digital dan pembaca e-book PDF di website aktif 24 jam setiap hari.',
    };
  }

  if (q.includes('email') || q.includes('kontak') || q.includes('hubungi')) {
    return {
      text: 'Anda dapat menghubungi tim pustakawan kami melalui email resmi di layanan@lenterapustaka.id untuk pertanyaan administrasi maupun kerja sama literasi.',
    };
  }

  if (q.includes('denda') || q.includes('telat') || q.includes('terlambat')) {
    return {
      text: 'Untuk koleksi digital Lentera Pustaka tidak dikenakan denda uang. Namun, pinjaman yang melewati batas 7 hari akan berstatus "Terlambat" dan Anda perlu mengembalikan buku tersebut terlebih dahulu agar kuota pinjam (maks. 3 buku) kembali terbuka.',
    };
  }

  if (q.includes('buku') || q.includes('katalog') || q.includes('ddc') || q.includes('isbn')) {
    return {
      text: 'Seluruh buku di Katalog Lentera Pustaka dilengkapi metadata perpustakaan resmi (Nomor Panggil DDC, ISBN, Penerbit, Tahun Terbit) serta informasi stok eksemplar tersedia. Gunakan kolom pencarian di halaman utama untuk mencari berdasarkan judul, penulis, ISBN, atau kode DDC.',
    };
  }

  return {
    text: 'Terima kasih atas pesan Anda! Saya dapat membantu informasi seputar pendaftaran Kartu Anggota, aturan pinjam 7 hari, pembaca PDF, alamat & jam layanan, denda, serta usul pengadaan buku. Silakan pilih tombol cepat di bawah atau ketik kata kunci yang ingin Anda tanyakan.',
  };
}

export const LibrarianChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [inputText, setInputText] = useState('');
  const [proposalTitle, setProposalTitle] = useState('');
  const [proposalAuthor, setProposalAuthor] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-1',
      sender: 'bot',
      text: 'Halo! Selamat datang di Lentera Pustaka. Ada yang bisa saya bantu seputar keanggotaan, peminjaman buku 7 hari, pembaca PDF, atau usul koleksi baru?',
      timestamp: getTimeLabel(),
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: getTimeLabel(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    const reply = buildBotReply(trimmed);
    typingTimerRef.current = window.setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          text: reply.text,
          timestamp: getTimeLabel(),
          showProposalForm: Boolean(reply.openForm),
        },
      ]);
    }, 1000);
  };

  const handleFormSubmit = (e: React.FormEvent, messageId: string) => {
    e.preventDefault();
    const cleanTitle = proposalTitle.trim();
    const cleanAuthor = proposalAuthor.trim();
    if (!cleanTitle || !cleanAuthor || isTyping) return;

    // Persist proposal cleanly in localStorage
    try {
      const existing = JSON.parse(localStorage.getItem('lentera_book_proposals') || '[]');
      existing.push({
        title: cleanTitle,
        author: cleanAuthor,
        submittedAt: new Date().toISOString(),
      });
      localStorage.setItem('lentera_book_proposals', JSON.stringify(existing));
    } catch {
      // Ignore storage quota issues
    }

    setMessages((prev) => [
      ...prev.map((m) =>
        m.id === messageId
          ? {
              ...m,
              showProposalForm: false,
              proposalSubmitted: { title: cleanTitle, author: cleanAuthor },
            }
          : m
      ),
      {
        id: `user-prop-${Date.now()}`,
        sender: 'user',
        text: `Usul buku: "${cleanTitle}" oleh ${cleanAuthor}`,
        timestamp: getTimeLabel(),
      },
    ]);

    setProposalTitle('');
    setProposalAuthor('');
    setIsTyping(true);

    typingTimerRef.current = window.setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-prop-${Date.now()}`,
          sender: 'bot',
          text: `Terima kasih! Usulan pengadaan buku "${cleanTitle}" karya ${cleanAuthor} telah dicatat ke daftar pertimbangan pustakawan kami.`,
          timestamp: getTimeLabel(),
        },
      ]);
    }, 1000);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {/* Chat Popup Window */}
      {isOpen && (
        <section
          aria-label="Jendela chat Pustakawan Virtual"
          className="mb-3 flex w-[min(calc(100vw-2rem),390px)] max-h-[min(calc(100vh-7rem),560px)] flex-col overflow-hidden rounded-2xl border border-[#D8CFC0] bg-[#FAF7F2] shadow-2xl"
        >
          {/* Header */}
          <header className="flex items-center justify-between gap-3 bg-[#0E3B34] px-4 py-3.5 text-white">
            <div className="min-w-0">
              <h2 className="font-serif text-sm sm:text-base font-semibold truncate">
                Pustakawan Virtual - Lentera Pustaka
              </h2>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#D1E7E2]">
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-2 rounded-full bg-emerald-400"
                />
                <span>Online</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup chat Pustakawan"
              className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#0F766E] text-white rounded-br-sm'
                      : 'border border-[#E5DDD0] bg-white text-[#142621] rounded-bl-sm shadow-xs'
                  }`}
                >
                  <p>{msg.text}</p>

                  {/* Mini Book Proposal Form */}
                  {msg.showProposalForm && (
                    <form
                      onSubmit={(e) => handleFormSubmit(e, msg.id)}
                      className="mt-3 space-y-2.5 border-t border-[#EFE9DE] pt-3"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F3D34]">
                        <BookPlus className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                        <span>Formulir Usul Pengadaan</span>
                      </div>
                      <div>
                        <label
                          htmlFor={`prop-title-${msg.id}`}
                          className="block text-[11px] font-medium text-[#52665E]"
                        >
                          Judul Buku
                        </label>
                        <input
                          id={`prop-title-${msg.id}`}
                          type="text"
                          required
                          value={proposalTitle}
                          onChange={(e) => setProposalTitle(e.target.value)}
                          placeholder="Contoh: Laut Bercerita"
                          className="mt-1 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-2.5 py-1.5 text-xs text-[#142621] focus:border-[#0F766E] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`prop-author-${msg.id}`}
                          className="block text-[11px] font-medium text-[#52665E]"
                        >
                          Nama Pengarang
                        </label>
                        <input
                          id={`prop-author-${msg.id}`}
                          type="text"
                          required
                          value={proposalAuthor}
                          onChange={(e) => setProposalAuthor(e.target.value)}
                          placeholder="Contoh: Leila S. Chudori"
                          className="mt-1 w-full rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-2.5 py-1.5 text-xs text-[#142621] focus:border-[#0F766E] focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={!proposalTitle.trim() || !proposalAuthor.trim()}
                        className="w-full rounded-lg bg-[#D97706] px-3 py-2 text-xs font-semibold text-white hover:bg-[#B45309] disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        Kirim Usulan Buku
                      </button>
                    </form>
                  )}

                  {msg.proposalSubmitted && (
                    <div className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-[#E6F4F1] px-2.5 py-1.5 text-[11px] font-medium text-[#0F5149]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Usulan terkirim: {msg.proposalSubmitted.title}</span>
                    </div>
                  )}
                </div>

                <span className="mt-1 px-1 text-[10px] text-[#6B7D75] tabular-nums">
                  {msg.timestamp}
                </span>
              </div>
            ))}

            {/* Animated Typing Indicator */}
            {isTyping && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-[#E5DDD0] bg-white px-3.5 py-2.5 text-xs text-[#52665E]">
                  <span>Sedang mengetik</span>
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E] animate-bounce [animation-delay:0ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E] animate-bounce [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E] animate-bounce [animation-delay:300ms]" />
                  </span>
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Quick Replies Strip */}
          <div className="border-t border-[#E5DDD0] bg-[#F3EDE3] px-3 py-2.5">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#52665E]">
              Pertanyaan Cepat
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_REPLIES.map((label) => (
                <button
                  key={label}
                  type="button"
                  disabled={isTyping}
                  onClick={() => sendMessage(label)}
                  className="rounded-lg border border-[#D8CFC0] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0E3B34] hover:border-[#0F766E] hover:bg-[#E6F4F1] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Message Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(inputText);
            }}
            className="flex items-center gap-2 border-t border-[#E5DDD0] bg-white px-3 py-2.5"
          >
            <label htmlFor="librarian-chat-input" className="sr-only">
              Ketik pertanyaan untuk pustakawan
            </label>
            <input
              id="librarian-chat-input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ketik pertanyaan (alamat, jam, pinjam, denda)..."
              className="flex-1 rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-xs text-[#142621] placeholder:text-[#6B7D75] focus:border-[#0F766E] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isTyping}
              aria-label="Kirim pesan"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F766E] text-white hover:bg-[#0D5D57] disabled:opacity-40 transition-colors cursor-pointer shrink-0"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="inline-flex items-center gap-2.5 rounded-full bg-[#0E3B34] px-5 py-3 text-sm font-semibold text-white shadow-lg ring-1 ring-white/15 hover:bg-[#0F766E] active:scale-[0.99] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] focus-visible:ring-offset-2"
      >
        <MessageCircle className="h-4 w-4 text-[#FCD34D]" aria-hidden="true" />
        <span>Tanya Pustakawan</span>
      </button>
    </div>
  );
};
