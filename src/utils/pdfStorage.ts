const DB_NAME = 'lentera_pustaka_pdfs';
const STORE_NAME = 'pdfs';
const DB_VERSION = 1;

interface StoredPdfRecord {
  id: string;
  fileName: string;
  blob: Blob;
  updatedAt: string;
}

function openPdfDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function savePdfBlob(id: string, blob: Blob, fileName: string): Promise<void> {
  const db = await openPdfDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const record: StoredPdfRecord = {
      id,
      fileName,
      blob,
      updatedAt: new Date().toISOString(),
    };
    store.put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getPdfBlob(id: string): Promise<Blob | null> {
  const db = await openPdfDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(id);
    request.onsuccess = () => {
      const result = request.result as StoredPdfRecord | undefined;
      resolve(result ? result.blob : null);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function deletePdfBlob(id: string): Promise<void> {
  const db = await openPdfDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function escapePdfText(input: string): string {
  return input
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

/**
 * Generates a valid single-page PDF document in memory so users can test
 * real PDF rendering immediately even before uploading their own file.
 */
export function generateSampleBookPdfBlob(params: {
  title: string;
  author: string;
  ddc: string;
  isbn: string;
  publisher: string;
  year: number;
  synopsis: string;
  firstChapterTitle: string;
  firstParagraph: string;
}): Blob {
  const wrapText = (text: string, maxChars: number): string[] => {
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
      if ((current + ' ' + word).trim().length > maxChars) {
        if (current) lines.push(current);
        current = word;
      } else {
        current = (current + ' ' + word).trim();
      }
    }
    if (current) lines.push(current);
    return lines;
  };

  const lines: { text: string; size: number; y: number }[] = [];
  let y = 760;

  lines.push({ text: 'LENTERA PUSTAKA - EDISI DIGITAL RESMI', size: 10, y });
  y -= 28;
  for (const l of wrapText(params.title, 48)) {
    lines.push({ text: l, size: 18, y });
    y -= 24;
  }
  lines.push({ text: `Penulis: ${params.author}`, size: 12, y });
  y -= 20;
  lines.push({
    text: `DDC: ${params.ddc} | ISBN: ${params.isbn} | ${params.publisher} (${params.year})`,
    size: 9,
    y,
  });
  y -= 28;
  lines.push({ text: 'Ringkasan Katalog:', size: 11, y });
  y -= 16;
  for (const l of wrapText(params.synopsis, 78).slice(0, 5)) {
    lines.push({ text: l, size: 10, y });
    y -= 14;
  }
  y -= 18;
  lines.push({ text: `Bab 01: ${params.firstChapterTitle}`, size: 13, y });
  y -= 20;
  for (const l of wrapText(params.firstParagraph, 78).slice(0, 14)) {
    lines.push({ text: l, size: 10, y });
    y -= 15;
  }

  const streamContent = lines
    .map(
      (item) =>
        `BT /F1 ${item.size} Tf 54 ${item.y} Td (${escapePdfText(item.text)}) Tj ET`
    )
    .join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}
