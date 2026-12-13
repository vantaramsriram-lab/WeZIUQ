import { PDFParse } from 'pdf-parse';

export async function extractCleanText(pdfBuffer) {
  const parser = new PDFParse({
    data: pdfBuffer
  });
  const data = await parser.getText();

  if (!data.text || !data.text.trim()) {
    throw new Error('PDF contains no selectable text (may be a scanned image).');
  }

  return data.text
    .replace(/\r\n/g, '\n')
    .replace(/-\n/g, '')          // Rejoin words hyphenated across line breaks
    .replace(/\n+/g, ' ')         // Collapse newlines into spaces
    .replace(/\s{2,}/g, ' ')      // Collapse multiple spaces
    .trim();
}
/**
 * Splits text into ~800-char chunks with ~150-char overlap without breaking words.
 */
export function chunkText(text, chunkSize = 800, overlap = 150) {
  if (overlap >= chunkSize) {
    throw new Error('Overlap must be strictly less than chunkSize');
  }

  const chunks = [];
  let start = 0;

  while (start < text.length) {
    let end = Math.min(start + chunkSize, text.length);

    // If not at the very end, backtrack to the nearest space so words stay intact
    if (end < text.length) {
      const lastSpace = text.lastIndexOf(' ', end);
      if (lastSpace > start + chunkSize * 0.5) {
        end = lastSpace;
      }
    }

    const slice = text.slice(start, end).trim();
    if (slice.length > 0) {
      chunks.push({
        index: chunks.length,
        text: slice,
        charCount: slice.length,
      });
    }

    if (end === text.length) break;

    // Advance window keeping the ~150-char overlap, aligned to a word start
    let nextStart = end - overlap;
    const nextSpace = text.indexOf(' ', nextStart);
    if (nextSpace !== -1 && nextSpace < end) {
      nextStart = nextSpace + 1;
    }

    // Safety guard against infinite loops on massive unbroken strings
    start = nextStart > start ? nextStart : end;
  }

  return chunks;
}