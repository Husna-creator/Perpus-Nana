import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppMode,
  Book,
  BookCategory,
  LoanRecord,
  Member,
  MemberCategory,
  ReadingNote,
  ReadingProgress,
} from './types/library';
import {
  LOAN_DURATION_DAYS,
  MAX_BORROW_LIMIT,
  addDaysIso,
  buildAccessionNumber,
  generateMemberNumber,
} from './utils/libraryHelpers';
import {
  buildDefaultBooks,
  loadCurrentMemberId,
  loadLocalBooks,
  loadLocalLoans,
  loadLocalMembers,
  loadMonthlyGoal,
  loadReadingNotes,
  loadReadingProgress,
  loadSavedBookIds,
  saveCurrentMemberId,
  saveLocalBooks,
  saveLocalLoans,
  saveLocalMembers,
  saveMonthlyGoal,
  saveReadingNotes,
  saveReadingProgress,
  saveSavedBookIds,
} from './utils/localLibraryStorage';
import { deletePdfBlob, savePdfBlob } from './utils/pdfStorage';
import { Navbar } from './components/Navbar';
import { WorkspaceBar } from './components/WorkspaceBar';
import { HeroSection } from './components/HeroSection';
import { FeaturedCollections } from './components/FeaturedCollections';
import { CatalogSection, SortOption } from './components/CatalogSection';
import { PersonalShelfSection } from './components/PersonalShelfSection';
import { AdminDashboard } from './components/AdminDashboard';
import { BookDetailModal } from './components/BookDetailModal';
import { EbookReaderModal } from './components/EbookReaderModal';
import { MemberAuthModal } from './components/MemberAuthModal';
import { MemberCardModal } from './components/MemberCardModal';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { LibrarianChatWidget } from './components/LibrarianChatWidget';

export default function App() {
  const [appMode, setAppMode] = useState<AppMode>('anggota');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<BookCategory>('Semua');
  const [sortBy, setSortBy] = useState<SortOption>('unggulan');

  // Local-first library state (persisted in localStorage + IndexedDB for PDFs)
  const [books, setBooks] = useState<Book[]>(() => loadLocalBooks());
  const [members, setMembers] = useState<Member[]>(() => loadLocalMembers());
  const [currentMemberId, setCurrentMemberId] = useState<string | null>(() =>
    loadCurrentMemberId()
  );
  const [loans, setLoans] = useState<LoanRecord[]>(() => loadLocalLoans());

  const scopeKey = currentMemberId ?? 'guest';
  const [savedBookIds, setSavedBookIds] = useState<string[]>(() => loadSavedBookIds(scopeKey));
  const [readingProgress, setReadingProgress] = useState<Record<string, ReadingProgress>>(() =>
    loadReadingProgress(scopeKey)
  );
  const [notes, setNotes] = useState<ReadingNote[]>(() => loadReadingNotes(scopeKey));
  const [monthlyGoal, setMonthlyGoal] = useState<number>(() => loadMonthlyGoal(scopeKey));

  // UI Modal states
  const [detailBookId, setDetailBookId] = useState<string | null>(null);
  const [readerState, setReaderState] = useState<{ bookId: string; chapterIndex: number } | null>(
    null
  );
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [pendingBorrowBook, setPendingBorrowBook] = useState<Book | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync core collections to localStorage
  useEffect(() => {
    saveLocalBooks(books);
  }, [books]);

  useEffect(() => {
    saveLocalMembers(members);
  }, [members]);

  useEffect(() => {
    saveCurrentMemberId(currentMemberId);
  }, [currentMemberId]);

  useEffect(() => {
    saveLocalLoans(loans);
  }, [loans]);

  // Reload per-member shelf, progress, notes, and monthly goal when active member changes
  useEffect(() => {
    setSavedBookIds(loadSavedBookIds(scopeKey));
    setReadingProgress(loadReadingProgress(scopeKey));
    setNotes(loadReadingNotes(scopeKey));
    setMonthlyGoal(loadMonthlyGoal(scopeKey));
  }, [scopeKey]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const activeLoans = useMemo(() => loans.filter((l) => l.status === 'aktif'), [loans]);

  const currentMember = useMemo(() => {
    if (!currentMemberId) return null;
    const found = members.find((m) => m.id === currentMemberId);
    if (!found) return null;
    const activeCount = activeLoans.filter((l) => l.memberId === found.id).length;
    return { ...found, activeLoanCount: activeCount };
  }, [members, currentMemberId, activeLoans]);

  const memberActiveLoans = useMemo(
    () => (currentMember ? activeLoans.filter((l) => l.memberId === currentMember.id) : []),
    [activeLoans, currentMember]
  );

  const memberReturnedLoans = useMemo(
    () =>
      currentMember
        ? loans.filter((l) => l.memberId === currentMember.id && l.status === 'dikembalikan')
        : [],
    [loans, currentMember]
  );

  const totalCopiesCount = useMemo(
    () => books.reduce((sum, b) => sum + b.totalCopies, 0),
    [books]
  );

  const filteredBooks = useMemo(() => {
    const queryText = searchQuery.trim().toLowerCase();
    const list = books.filter((book) => {
      const matchesCategory = selectedCategory === 'Semua' || book.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!queryText) return true;
      return (
        book.title.toLowerCase().includes(queryText) ||
        book.subtitle.toLowerCase().includes(queryText) ||
        book.author.toLowerCase().includes(queryText) ||
        book.category.toLowerCase().includes(queryText) ||
        book.ddcCallNumber.toLowerCase().includes(queryText) ||
        book.isbn.toLowerCase().includes(queryText)
      );
    });

    const sorted = [...list];
    if (sortBy === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'terbaru') {
      sorted.sort((a, b) => b.year - a.year);
    } else if (sortBy === 'judul') {
      sorted.sort((a, b) => a.title.localeCompare(b.title, 'id'));
    }
    return sorted;
  }, [books, searchQuery, selectedCategory, sortBy]);

  const savedBooks = useMemo(
    () => books.filter((book) => savedBookIds.includes(book.id)),
    [books, savedBookIds]
  );

  const detailBook = useMemo(
    () => books.find((b) => b.id === detailBookId) ?? null,
    [books, detailBookId]
  );

  const readerBook = useMemo(
    () => (readerState ? books.find((b) => b.id === readerState.bookId) ?? null : null),
    [books, readerState]
  );

  const scrollToCatalog = useCallback(() => {
    setAppMode('anggota');
    window.setTimeout(() => {
      document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  }, []);

  const executeBorrowForMember = useCallback(
    (book: Book, member: Member): boolean => {
      const memberCurrentActive = loans.filter(
        (l) => l.memberId === member.id && l.status === 'aktif'
      );

      if (memberCurrentActive.some((l) => l.bookId === book.id)) {
        setToastMessage(`Anda sedang meminjam “${book.title}”.`);
        return false;
      }

      if (memberCurrentActive.length >= MAX_BORROW_LIMIT) {
        setToastMessage(
          `Batas maksimal ${MAX_BORROW_LIMIT} buku pinjaman aktif telah tercapai. Kembalikan salah satu buku terlebih dahulu.`
        );
        return false;
      }

      const bookActiveCount = loans.filter(
        (l) => l.bookId === book.id && l.status === 'aktif'
      ).length;
      const available = book.availableCopies ?? Math.max(0, book.totalCopies - bookActiveCount);

      if (available <= 0) {
        setToastMessage(`Stok eksemplar “${book.title}” sedang habis.`);
        return false;
      }

      const nowIso = new Date().toISOString();
      const newLoan: LoanRecord = {
        id: `loan_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        bookId: book.id,
        memberId: member.id,
        memberName: member.name,
        memberNumber: member.memberNumber,
        borrowedAt: nowIso,
        dueDate: addDaysIso(nowIso, LOAN_DURATION_DAYS),
        status: 'aktif',
      };

      setLoans((prev) => [newLoan, ...prev]);
      setBooks((prev) =>
        prev.map((b) =>
          b.id === book.id
            ? {
                ...b,
                availableCopies: Math.max(
                  0,
                  (b.availableCopies ?? b.totalCopies) - 1
                ),
              }
            : b
        )
      );
      setToastMessage(`Berhasil meminjam “${book.title}” selama ${LOAN_DURATION_DAYS} hari.`);
      return true;
    },
    [loans]
  );

  const handleRegisterMember = useCallback(
    (payload: { name: string; email: string; category: MemberCategory }) => {
      const now = new Date();
      const validUntil = new Date(now);
      validUntil.setFullYear(validUntil.getFullYear() + 2);

      const newMember: Member = {
        id: `member_${Date.now()}`,
        memberNumber: generateMemberNumber(members.map((m) => m.memberNumber)),
        name: payload.name,
        email: payload.email,
        category: payload.category,
        joinedAt: now.toISOString(),
        validUntil: validUntil.toISOString(),
        maxBorrowLimit: MAX_BORROW_LIMIT,
        activeLoanCount: 0,
      };

      setMembers((prev) => [...prev, newMember]);
      setCurrentMemberId(newMember.id);
      setIsAuthModalOpen(false);

      if (pendingBorrowBook) {
        const borrowed = executeBorrowForMember(pendingBorrowBook, newMember);
        if (!borrowed) {
          setToastMessage(`Kartu Anggota ${newMember.memberNumber} berhasil diterbitkan!`);
        }
        setPendingBorrowBook(null);
      } else {
        setToastMessage(`Kartu Anggota ${newMember.memberNumber} berhasil diterbitkan!`);
        setIsCardModalOpen(true);
      }
    },
    [members, pendingBorrowBook, executeBorrowForMember]
  );

  const handleLoginMember = useCallback(
    (member: Member) => {
      setCurrentMemberId(member.id);
      setIsAuthModalOpen(false);

      if (pendingBorrowBook) {
        const borrowed = executeBorrowForMember(pendingBorrowBook, member);
        if (!borrowed) {
          setToastMessage(`Selamat datang kembali, ${member.name}.`);
        }
        setPendingBorrowBook(null);
      } else {
        setToastMessage(`Selamat datang kembali, ${member.name} (${member.memberNumber}).`);
      }
    },
    [pendingBorrowBook, executeBorrowForMember]
  );

  const handleLogoutMember = useCallback(() => {
    setCurrentMemberId(null);
    setIsCardModalOpen(false);
    setToastMessage('Anda telah keluar dari kartu anggota.');
  }, []);

  const handleBorrowBook = useCallback(
    (book: Book) => {
      if (!currentMember) {
        setPendingBorrowBook(book);
        setIsAuthModalOpen(true);
        setToastMessage('Daftar atau masuk Kartu Anggota untuk meminjam buku.');
        return;
      }
      executeBorrowForMember(book, currentMember);
    },
    [currentMember, executeBorrowForMember]
  );

  const handleReturnBook = useCallback(
    (loanId: string) => {
      const targetLoan = loans.find((l) => l.id === loanId && l.status === 'aktif');
      if (!targetLoan) return;

      const returnedAt = new Date().toISOString();
      setLoans((prev) =>
        prev.map((l) =>
          l.id === loanId ? { ...l, status: 'dikembalikan', returnedAt } : l
        )
      );
      setBooks((prev) =>
        prev.map((b) =>
          b.id === targetLoan.bookId
            ? {
                ...b,
                availableCopies: Math.min(
                  b.totalCopies,
                  (b.availableCopies ?? b.totalCopies) + 1
                ),
              }
            : b
        )
      );
      setToastMessage('Buku berhasil dikembalikan. Stok eksemplar diperbarui.');
    },
    [loans]
  );

  const handleToggleSave = useCallback(
    (book: Book) => {
      const isSaved = savedBookIds.includes(book.id);
      const next = isSaved
        ? savedBookIds.filter((id) => id !== book.id)
        : [...savedBookIds, book.id];
      setSavedBookIds(next);
      saveSavedBookIds(scopeKey, next);
      setToastMessage(
        isSaved
          ? `“${book.title}” dikeluarkan dari Rak Tersimpan`
          : `“${book.title}” disimpan ke Rak Tersimpan`
      );
    },
    [savedBookIds, scopeKey]
  );

  const handleOpenReader = useCallback((book: Book, chapterIndex = 0) => {
    setDetailBookId(null);
    setReaderState({ bookId: book.id, chapterIndex });
  }, []);

  const handleChapterVisit = useCallback(
    (bookId: string, chapterIndex: number, chapterId: string) => {
      setReadingProgress((prev) => {
        const existing = prev[bookId];
        const completed = existing?.completedChapters ?? [];
        const nextCompleted = completed.includes(chapterId)
          ? completed
          : [...completed, chapterId];

        if (
          existing &&
          existing.chapterIndex === chapterIndex &&
          nextCompleted.length === completed.length
        ) {
          return prev;
        }

        const next: Record<string, ReadingProgress> = {
          ...prev,
          [bookId]: {
            chapterIndex,
            completedChapters: nextCompleted,
            lastReadAt: new Date().toISOString(),
          },
        };
        saveReadingProgress(scopeKey, next);
        return next;
      });
    },
    [scopeKey]
  );

  const handleAddNote = useCallback(
    (bookId: string, chapterTitle: string, content: string) => {
      const newNote: ReadingNote = {
        id: `note_${Date.now()}`,
        bookId,
        chapterTitle: chapterTitle.slice(0, 160),
        content: content.slice(0, 2000),
        createdAt: new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
      };
      setNotes((prev) => {
        const next = [newNote, ...prev];
        saveReadingNotes(scopeKey, next);
        return next;
      });
      setToastMessage('Catatan membaca disimpan.');
    },
    [scopeKey]
  );

  const handleDeleteNote = useCallback(
    (noteId: string) => {
      setNotes((prev) => {
        const next = prev.filter((n) => n.id !== noteId);
        saveReadingNotes(scopeKey, next);
        return next;
      });
      setToastMessage('Catatan dihapus.');
    },
    [scopeKey]
  );

  const handleChangeGoal = useCallback(
    (goal: number) => {
      setMonthlyGoal(goal);
      saveMonthlyGoal(scopeKey, goal);
    },
    [scopeKey]
  );

  const handleUploadPdfForBook = useCallback(async (bookId: string, file: File) => {
    const pdfFileId = `pdf-${bookId}-${Date.now()}`;
    try {
      await savePdfBlob(pdfFileId, file, file.name);
      setBooks((prev) =>
        prev.map((b) =>
          b.id === bookId
            ? {
                ...b,
                pdfFileId,
                pdfFileName: file.name,
                pdfSizeBytes: file.size,
              }
            : b
        )
      );
      setToastMessage(`PDF “${file.name}” siap dibaca di aplikasi.`);
    } catch {
      setToastMessage('Gagal menyimpan berkas PDF.');
    }
  }, []);

  const handleAttachGeneratedPdf = useCallback(
    async (bookId: string, blob: Blob, fileName: string) => {
      const pdfFileId = `pdf-${bookId}-${Date.now()}`;
      try {
        await savePdfBlob(pdfFileId, blob, fileName);
        setBooks((prev) =>
          prev.map((b) =>
            b.id === bookId
              ? {
                  ...b,
                  pdfFileId,
                  pdfFileName: fileName,
                  pdfSizeBytes: blob.size,
                }
              : b
          )
        );
        setToastMessage(`Contoh PDF “${fileName}” siap dibaca.`);
      } catch {
        setToastMessage('Gagal memuat contoh PDF.');
      }
    },
    []
  );

  const handleAddBook = useCallback(
    async (
      bookData: Omit<
        Book,
        | 'id'
        | 'accessionNumber'
        | 'rating'
        | 'reviewCount'
        | 'coverTheme'
        | 'chapters'
        | 'pdfFileId'
        | 'pdfFileName'
        | 'pdfSizeBytes'
      >,
      pdfFile?: File
    ) => {
      const id = `book_${Date.now()}`;
      let pdfMeta: Pick<Book, 'pdfFileId' | 'pdfFileName' | 'pdfSizeBytes'> = {};

      if (pdfFile) {
        const pdfFileId = `pdf-${id}`;
        await savePdfBlob(pdfFileId, pdfFile, pdfFile.name);
        pdfMeta = {
          pdfFileId,
          pdfFileName: pdfFile.name,
          pdfSizeBytes: pdfFile.size,
        };
      }

      const themes: Book['coverTheme'][] = [
        { bg: '#0E4D45', accent: '#F59E0B', text: '#FAF7F2', motif: 'botanical' },
        { bg: '#16324F', accent: '#34D399', text: '#F8FAFC', motif: 'waves' },
        { bg: '#7C2D12', accent: '#FCD34D', text: '#FFFBEB', motif: 'arch' },
        { bg: '#3B1E54', accent: '#FDBA74', text: '#FAF5FF', motif: 'grid' },
      ];

      const newBook: Book = {
        ...bookData,
        ...pdfMeta,
        id,
        accessionNumber: buildAccessionNumber(books.length),
        availableCopies: bookData.totalCopies,
        rating: 4.8,
        reviewCount: 1,
        coverTheme: themes[books.length % themes.length],
        chapters: [
          {
            id: 'bab-1',
            number: '01',
            title: 'Pendahuluan & Ringkasan Edisi',
            readMinutes: 4,
            paragraphs: [
              bookData.synopsis,
              pdfFile
                ? `Buku ini telah dilengkapi berkas dokumen PDF resmi (${pdfFile.name}). Gunakan tab "Dokumen PDF" di ruang baca untuk membacanya.`
                : 'Anda dapat mengunggah file PDF untuk buku ini kapan saja melalui panel Admin/Pustakawan atau jendela Detail Buku.',
            ],
          },
        ],
      };

      setBooks((prev) => [newBook, ...prev]);
      setToastMessage(`Buku “${newBook.title}” ditambahkan ke katalog.`);
    },
    [books.length]
  );

  const handleUpdateBook = useCallback(
    (bookId: string, updates: Partial<Book>) => {
      const activeForBook = activeLoans.filter((l) => l.bookId === bookId).length;
      setBooks((prev) =>
        prev.map((b) => {
          if (b.id !== bookId) return b;
          const nextTotal = updates.totalCopies ?? b.totalCopies;
          const nextAvailable = Math.max(0, nextTotal - activeForBook);
          return { ...b, ...updates, availableCopies: nextAvailable };
        })
      );
      setToastMessage('Data bibliografi & stok buku diperbarui.');
    },
    [activeLoans]
  );

  const handleDeleteBook = useCallback(
    (bookId: string) => {
      const target = books.find((b) => b.id === bookId);
      if (target?.pdfFileId) {
        void deletePdfBlob(target.pdfFileId).catch(() => {});
      }
      setBooks((prev) => prev.filter((b) => b.id !== bookId));
      setToastMessage('Buku dihapus dari katalog.');
    },
    [books]
  );

  const handleResetCatalog = useCallback(() => {
    const defaults = buildDefaultBooks().map((book) => {
      const activeForBook = activeLoans.filter((l) => l.bookId === book.id).length;
      return {
        ...book,
        availableCopies: Math.max(0, book.totalCopies - activeForBook),
      };
    });
    setBooks(defaults);
    setToastMessage('Katalog awal perpustakaan berhasil dipulihkan.');
  }, [activeLoans]);

  const handleSelectCategory = useCallback(
    (category: BookCategory) => {
      setSelectedCategory(category);
      scrollToCatalog();
    },
    [scrollToCatalog]
  );

  const handleBorrowFeatured = useCallback(() => {
    const featured = books.find((b) => b.id === 'senja-di-pelabuhan-banda') ?? books[0];
    if (featured) {
      handleBorrowBook(featured);
    }
  }, [books, handleBorrowBook]);

  const detailActiveLoansCount = detailBook
    ? activeLoans.filter((l) => l.bookId === detailBook.id).length
    : 0;
  const detailAvailableCopies = detailBook
    ? (detailBook.availableCopies ?? Math.max(0, detailBook.totalCopies - detailActiveLoansCount))
    : 0;
  const detailUserLoan =
    detailBook && currentMember
      ? activeLoans.find((l) => l.bookId === detailBook.id && l.memberId === currentMember.id)
      : undefined;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#142621]">
      <Navbar
        currentMember={currentMember}
        activeLoanCount={memberActiveLoans.length}
        appMode={appMode}
        onOpenAuthOrCard={() => {
          if (currentMember) {
            setIsCardModalOpen(true);
          } else {
            setIsAuthModalOpen(true);
          }
        }}
        onSwitchMode={setAppMode}
      />

      <WorkspaceBar
        appMode={appMode}
        onChangeMode={setAppMode}
        currentMember={currentMember}
        activeLoanCount={memberActiveLoans.length}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenCard={() => setIsCardModalOpen(true)}
      />

      <main>
        {appMode === 'pustakawan' ? (
          <AdminDashboard
            books={books}
            loans={loans}
            members={members}
            onResetCatalog={handleResetCatalog}
            onAddBook={(data, file) => void handleAddBook(data, file)}
            onUpdateBook={handleUpdateBook}
            onDeleteBook={handleDeleteBook}
            onUploadPdfForBook={(id, file) => void handleUploadPdfForBook(id, file)}
            onReturnLoan={handleReturnBook}
            onPreviewBook={(book) => setDetailBookId(book.id)}
          />
        ) : (
          <>
            <HeroSection
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              totalBooks={books.length}
              totalCopies={totalCopiesCount}
              activeLoansCount={books.reduce(
                (sum, b) => sum + Math.max(0, b.totalCopies - (b.availableCopies ?? b.totalCopies)),
                0
              )}
              onExploreCatalog={scrollToCatalog}
              onBorrowFeaturedBook={handleBorrowFeatured}
            />

            <FeaturedCollections
              onSelectCategory={handleSelectCategory}
              onOpenBook={(bookId) => setDetailBookId(bookId)}
            />

            <CatalogSection
              books={filteredBooks}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              sortBy={sortBy}
              onSortChange={setSortBy}
              searchQuery={searchQuery}
              onResetFilters={() => {
                setSearchQuery('');
                setSelectedCategory('Semua');
                setSortBy('unggulan');
              }}
              savedBookIds={savedBookIds}
              activeLoans={activeLoans}
              currentMemberId={currentMember?.id ?? null}
              readingProgress={readingProgress}
              onBorrowBook={handleBorrowBook}
              onReturnBook={handleReturnBook}
              onReadBook={handleOpenReader}
              onToggleSaveBook={handleToggleSave}
              onOpenBookDetail={(book) => setDetailBookId(book.id)}
            />

            <PersonalShelfSection
              currentMember={currentMember}
              memberActiveLoans={memberActiveLoans}
              memberReturnedLoans={memberReturnedLoans}
              savedBooks={savedBooks}
              allBooks={books}
              readingProgress={readingProgress}
              notes={notes}
              monthlyGoal={monthlyGoal}
              onChangeGoal={handleChangeGoal}
              onReadBook={handleOpenReader}
              onReturnBook={handleReturnBook}
              onRemoveSaved={handleToggleSave}
              onBrowseCatalog={scrollToCatalog}
              onOpenAuth={() => setIsAuthModalOpen(true)}
            />
          </>
        )}
      </main>

      <Footer />

      <BookDetailModal
        book={detailBook}
        isSaved={detailBook ? savedBookIds.includes(detailBook.id) : false}
        availableCopies={detailAvailableCopies}
        activeUserLoan={detailUserLoan}
        progress={detailBook ? readingProgress[detailBook.id] : undefined}
        notes={notes}
        onClose={() => setDetailBookId(null)}
        onBorrow={handleBorrowBook}
        onReturn={handleReturnBook}
        onReadChapter={handleOpenReader}
        onToggleSave={handleToggleSave}
        onUploadPdfForBook={(id, file) => void handleUploadPdfForBook(id, file)}
      />

      <EbookReaderModal
        book={readerBook}
        initialChapterIndex={readerState?.chapterIndex ?? 0}
        isSaved={readerBook ? savedBookIds.includes(readerBook.id) : false}
        progress={readerBook ? readingProgress[readerBook.id] : undefined}
        notes={notes}
        onClose={() => setReaderState(null)}
        onToggleSave={handleToggleSave}
        onChapterVisit={handleChapterVisit}
        onAddNote={handleAddNote}
        onDeleteNote={handleDeleteNote}
        onUploadPdfForBook={(id, file) => void handleUploadPdfForBook(id, file)}
        onAttachGeneratedPdf={(id, blob, name) => void handleAttachGeneratedPdf(id, blob, name)}
      />

      <MemberAuthModal
        isOpen={isAuthModalOpen}
        existingMembers={members}
        onClose={() => {
          setIsAuthModalOpen(false);
          setPendingBorrowBook(null);
        }}
        onRegisterMember={handleRegisterMember}
        onLoginMember={handleLoginMember}
      />

      <MemberCardModal
        isOpen={isCardModalOpen}
        member={currentMember}
        activeLoans={memberActiveLoans}
        books={books}
        onClose={() => setIsCardModalOpen(false)}
        onLogout={handleLogoutMember}
        onReturnBook={handleReturnBook}
        onReadBook={(book) => handleOpenReader(book, readingProgress[book.id]?.chapterIndex ?? 0)}
      />

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
      <LibrarianChatWidget />
    </div>
  );
}
