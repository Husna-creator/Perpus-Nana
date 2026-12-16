import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, FileText, ZoomIn, ZoomOut } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfCanvasViewerProps {
  pdfBlob: Blob | null;
  fileName?: string;
  isDarkReader?: boolean;
}

export const PdfCanvasViewer: React.FC<PdfCanvasViewerProps> = ({
  pdfBlob,
  fileName,
  isDarkReader = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.15);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;
    let loadedDoc: pdfjsLib.PDFDocumentProxy | null = null;

    async function loadDocument() {
      if (!pdfBlob) {
        setPdfDoc(null);
        setNumPages(0);
        return;
      }
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const buffer = await pdfBlob.arrayBuffer();
        loadingTask = pdfjsLib.getDocument({ data: buffer });
        const doc = await loadingTask.promise;
        if (cancelled) {
          void doc.cleanup();
          return;
        }
        loadedDoc = doc;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setPageNumber(1);
      } catch {
        if (!cancelled) {
          setErrorMsg('Berkas PDF tidak dapat dibuka. Pastikan berkas berformat PDF yang valid.');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadDocument();

    return () => {
      cancelled = true;
      if (loadedDoc) {
        void loadedDoc.cleanup();
      }
      if (loadingTask) {
        void loadingTask.destroy();
      }
    };
  }, [pdfBlob]);

  useEffect(() => {
    let renderTask: pdfjsLib.RenderTask | null = null;
    let cancelled = false;

    async function renderPage() {
      if (!pdfDoc || !canvasRef.current) return;
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled || !canvasRef.current) return;

        const outputScale = window.devicePixelRatio || 1;
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        if (!context) return;

        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : undefined;
        renderTask = page.render({
          canvasContext: context,
          canvas,
          transform,
          viewport,
        });
        await renderTask.promise;
      } catch {
        // Ignore cancellation exceptions when switching pages quickly
      }
    }

    renderPage();

    return () => {
      cancelled = true;
      if (renderTask) {
        renderTask.cancel();
      }
    };
  }, [pdfDoc, pageNumber, scale]);

  if (!pdfBlob) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-[#CBD5E1] bg-white/60 p-8 text-center text-[#3E524B]">
        <FileText className="mx-auto h-10 w-10 text-[#0F766E]" aria-hidden="true" />
        <p className="mt-3 font-serif text-lg font-semibold text-[#142621]">
          Belum ada berkas PDF terlampir
        </p>
        <p className="mt-1.5 text-sm">
          Unggah file PDF dari komputer Anda atau muat contoh PDF untuk membaca langsung di dalam pembaca dokumen.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      {/* PDF Toolbar */}
      <div
        className={`mb-5 flex flex-wrap items-center justify-center gap-3 rounded-xl border px-4 py-2 text-xs shadow-sm ${
          isDarkReader
            ? 'border-[#263631] bg-[#182320] text-[#EAE6DC]'
            : 'border-[#E2D8C7] bg-white text-[#142621]'
        }`}
      >
        {fileName && (
          <span className="max-w-[180px] truncate font-medium text-[#0F766E]">{fileName}</span>
        )}
        <span aria-hidden="true" className="opacity-30">|</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={pageNumber <= 1}
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            aria-label="Halaman sebelumnya"
            className="rounded-md p-1.5 hover:bg-black/5 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono tabular-nums px-1">
            Hal. {pageNumber} / {numPages || 1}
          </span>
          <button
            type="button"
            disabled={pageNumber >= numPages}
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
            aria-label="Halaman berikutnya"
            className="rounded-md p-1.5 hover:bg-black/5 disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <span aria-hidden="true" className="opacity-30">|</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={scale <= 0.75}
            onClick={() => setScale((s) => Math.max(0.75, Number((s - 0.15).toFixed(2))))}
            aria-label="Perkecil halaman PDF"
            className="rounded-md p-1.5 hover:bg-black/5 disabled:opacity-40 cursor-pointer"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="font-mono tabular-nums w-12 text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            disabled={scale >= 1.75}
            onClick={() => setScale((s) => Math.min(1.75, Number((s + 0.15).toFixed(2))))}
            aria-label="Perbesar halaman PDF"
            className="rounded-md p-1.5 hover:bg-black/5 disabled:opacity-40 cursor-pointer"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Rendered PDF Page Canvas */}
      {isLoading && (
        <div className="py-12 text-sm text-[#52665E]">Memuat dokumen PDF...</div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {errorMsg}
        </div>
      )}
      {!isLoading && !errorMsg && (
        <div className="max-w-full overflow-x-auto rounded-lg border border-[#D8CFC0] bg-white shadow-lg">
          <canvas ref={canvasRef} className="block" />
        </div>
      )}
    </div>
  );
};
