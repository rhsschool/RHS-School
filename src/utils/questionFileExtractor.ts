import JSZip from 'jszip';
import * as XLSX from 'xlsx';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  CustomGameQuestion,
  normalizeImportedQuestions,
  parseUnstructuredQuestionsText,
  QuestionSubject,
} from '../data/gameQuestions';
import { Language } from '../i18n';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

export interface FileExtractionResult {
  questions: CustomGameQuestion[];
  sourceMethod: 'local' | 'ai-ocr';
  extractedPreviewText?: string;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

async function extractTextFromDocx(buffer: ArrayBuffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const docFile = zip.file('word/document.xml');
  if (!docFile) return '';
  const xml = await docFile.async('string');
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, 'application/xml');
  const paragraphs = Array.from(doc.getElementsByTagName('w:p'));
  const lines: string[] = [];
  for (const p of paragraphs) {
    const texts = Array.from(p.getElementsByTagName('w:t')).map((el) => el.textContent || '');
    const joined = texts.join('').trim();
    if (joined) lines.push(joined);
  }
  return lines.join('\n');
}

async function extractTextFromPptx(buffer: ArrayBuffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const slidePaths = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
    .sort((a, b) => {
      const na = Number(a.match(/slide(\d+)\.xml/i)?.[1] || 0);
      const nb = Number(b.match(/slide(\d+)\.xml/i)?.[1] || 0);
      return na - nb;
    });

  const parser = new DOMParser();
  const allLines: string[] = [];
  for (const sp of slidePaths) {
    const xml = await zip.file(sp)?.async('string');
    if (!xml) continue;
    const doc = parser.parseFromString(xml, 'application/xml');
    const paras = Array.from(doc.getElementsByTagName('a:p'));
    for (const p of paras) {
      const texts = Array.from(p.getElementsByTagName('a:t')).map((el) => el.textContent || '');
      const joined = texts.join('').trim();
      if (joined) allLines.push(joined);
    }
  }
  return allLines.join('\n');
}

async function extractTextFromPdf(buffer: ArrayBuffer): Promise<string> {
  const doc = await pdfjsLib.getDocument({ data: new Uint8Array(buffer) }).promise;
  const maxPages = Math.min(doc.numPages, 25);
  const pagesText: string[] = [];
  for (let i = 1; i <= maxPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    if (strings.length > 0) {
      pagesText.push(strings.join(' '));
    }
  }
  return pagesText.join('\n');
}

function extractQuestionsFromWorkbook(
  buffer: ArrayBuffer,
  subject: QuestionSubject,
  categoryTag?: string
): { questions: CustomGameQuestion[]; rawText: string } {
  const wb = XLSX.read(buffer, { type: 'array' });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) return { questions: [], rawText: '' };
  const sheet = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1, blankrows: false });

  const questions: CustomGameQuestion[] = [];
  const rawLines: string[] = [];
  const now = Date.now();

  rows.forEach((row, idx) => {
    const cells = row.map((c) => String(c ?? '').trim()).filter(Boolean);
    if (cells.length === 0) return;
    rawLines.push(cells.join(' | '));
    if (idx === 0 && /^(question|سؤال|السؤال|prompt)/i.test(cells[0])) {
      return; // skip header row
    }
    if (cells.length >= 2) {
      const prompt = cells[0];
      let opts = cells.slice(1);
      let ansIdx = 0;
      if (opts.length >= 3 && /^[1-4١-٤]$/.test(opts[opts.length - 1])) {
        const easternMap: Record<string, number> = { '١': 1, '٢': 2, '٣': 3, '٤': 4 };
        const n = easternMap[opts[opts.length - 1]] ?? Number(opts[opts.length - 1]);
        opts = opts.slice(0, -1);
        ansIdx = Math.max(0, Math.min(opts.length - 1, n - 1));
      }
      if (opts.length === 1) {
        const num = Number(opts[0]);
        const d1 = !Number.isNaN(num) ? String(num + 1) : 'خيار بديل ١';
        const d2 = !Number.isNaN(num) ? String(num + 2) : 'خيار بديل ٢';
        opts = [opts[0], d1, d2];
        ansIdx = 0;
      }
      questions.push({
        id: `xls-${now}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        subject,
        categoryTag: categoryTag?.trim() || undefined,
        qAr: prompt,
        qEn: prompt,
        options: opts.slice(0, 4),
        answerIdx: ansIdx,
        isCustom: true,
      });
    }
  });

  return { questions, rawText: rawLines.join('\n') };
}

async function callServerExtractQuestions(payload: {
  rawText?: string;
  imageBase64?: string;
  mimeType?: string;
  language: Language;
  filename: string;
}): Promise<Array<Record<string, unknown>>> {
  const res = await fetch('/api/ai/extract-questions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as { questions?: Array<Record<string, unknown>>; error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Server error (${res.status})`);
  }
  return Array.isArray(data.questions) ? data.questions : [];
}

/**
 * Extracts questions from .json, .txt, .csv, .xlsx, .xls, .docx, .pptx, .pdf, or images (OCR).
 * Performs local browser-side parsing first so offline mode works cleanly for documents & spreadsheets.
 */
export async function extractQuestionsFromFile(
  file: File,
  options: {
    subject: QuestionSubject;
    categoryTag?: string;
    language: Language;
    isOnline: boolean;
    preferAiRefinement?: boolean;
  }
): Promise<FileExtractionResult> {
  const nameLower = file.name.toLowerCase();
  const isImage =
    file.type.startsWith('image/') ||
    /\.(png|jpe?g|webp|gif|bmp)$/i.test(nameLower);

  if (isImage) {
    if (!options.isOnline) {
      throw new Error(
        options.language === 'ar'
          ? 'استخراج الأسئلة من الصور (OCR) يتطلب اتصالاً بالإنترنت — يمكنك لصق النص أو رفع ملف PDF/Word/Excel محلياً.'
          : 'Image OCR requires an active internet connection. PDF, Word, Excel, CSV, and TXT files still work offline.'
      );
    }
    const base64 = await fileToBase64(file);
    const extracted = await callServerExtractQuestions({
      imageBase64: base64,
      mimeType: file.type || 'image/png',
      language: options.language,
      filename: file.name,
    });
    const normalized = normalizeImportedQuestions(
      extracted as Array<Partial<CustomGameQuestion>>,
      options.subject,
      options.categoryTag
    );
    return {
      questions: normalized,
      sourceMethod: 'ai-ocr',
    };
  }

  // JSON files
  if (nameLower.endsWith('.json')) {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const arr = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.questions)
      ? parsed.questions
      : [];
    const normalized = normalizeImportedQuestions(arr, options.subject, options.categoryTag);
    return {
      questions: normalized,
      sourceMethod: 'local',
      extractedPreviewText: text.slice(0, 1200),
    };
  }

  // Spreadsheets (.xlsx, .xls, .csv)
  if (/\.(xlsx|xls|csv)$/i.test(nameLower)) {
    const buffer = await file.arrayBuffer();
    const { questions, rawText } = extractQuestionsFromWorkbook(
      buffer,
      options.subject,
      options.categoryTag
    );
    if (questions.length > 0) {
      return {
        questions,
        sourceMethod: 'local',
        extractedPreviewText: rawText.slice(0, 1200),
      };
    }
    if (options.isOnline && rawText.trim()) {
      const extracted = await callServerExtractQuestions({
        rawText,
        language: options.language,
        filename: file.name,
      });
      return {
        questions: normalizeImportedQuestions(
          extracted as Array<Partial<CustomGameQuestion>>,
          options.subject,
          options.categoryTag
        ),
        sourceMethod: 'ai-ocr',
        extractedPreviewText: rawText.slice(0, 1200),
      };
    }
    return { questions: [], sourceMethod: 'local', extractedPreviewText: rawText.slice(0, 1200) };
  }

  // Word (.docx)
  if (nameLower.endsWith('.docx')) {
    const buffer = await file.arrayBuffer();
    const rawText = await extractTextFromDocx(buffer);
    const localParsed = parseUnstructuredQuestionsText(
      rawText,
      options.subject,
      options.categoryTag
    );
    if ((localParsed.length === 0 || options.preferAiRefinement) && options.isOnline && rawText.trim()) {
      const extracted = await callServerExtractQuestions({
        rawText,
        language: options.language,
        filename: file.name,
      });
      const aiParsed = normalizeImportedQuestions(
        extracted as Array<Partial<CustomGameQuestion>>,
        options.subject,
        options.categoryTag
      );
      if (aiParsed.length > 0) {
        return {
          questions: aiParsed,
          sourceMethod: 'ai-ocr',
          extractedPreviewText: rawText.slice(0, 1200),
        };
      }
    }
    return {
      questions: localParsed,
      sourceMethod: 'local',
      extractedPreviewText: rawText.slice(0, 1200),
    };
  }

  // PowerPoint (.pptx)
  if (nameLower.endsWith('.pptx')) {
    const buffer = await file.arrayBuffer();
    const rawText = await extractTextFromPptx(buffer);
    const localParsed = parseUnstructuredQuestionsText(
      rawText,
      options.subject,
      options.categoryTag
    );
    if ((localParsed.length === 0 || options.preferAiRefinement) && options.isOnline && rawText.trim()) {
      const extracted = await callServerExtractQuestions({
        rawText,
        language: options.language,
        filename: file.name,
      });
      const aiParsed = normalizeImportedQuestions(
        extracted as Array<Partial<CustomGameQuestion>>,
        options.subject,
        options.categoryTag
      );
      if (aiParsed.length > 0) {
        return {
          questions: aiParsed,
          sourceMethod: 'ai-ocr',
          extractedPreviewText: rawText.slice(0, 1200),
        };
      }
    }
    return {
      questions: localParsed,
      sourceMethod: 'local',
      extractedPreviewText: rawText.slice(0, 1200),
    };
  }

  // PDF (.pdf)
  if (nameLower.endsWith('.pdf') || file.type === 'application/pdf') {
    const buffer = await file.arrayBuffer();
    const rawText = await extractTextFromPdf(buffer);
    const localParsed = parseUnstructuredQuestionsText(
      rawText,
      options.subject,
      options.categoryTag
    );
    if (localParsed.length > 0 && !options.preferAiRefinement) {
      return {
        questions: localParsed,
        sourceMethod: 'local',
        extractedPreviewText: rawText.slice(0, 1200),
      };
    }
    if (options.isOnline) {
      if (rawText.trim().length > 40) {
        const extracted = await callServerExtractQuestions({
          rawText,
          language: options.language,
          filename: file.name,
        });
        const aiParsed = normalizeImportedQuestions(
          extracted as Array<Partial<CustomGameQuestion>>,
          options.subject,
          options.categoryTag
        );
        if (aiParsed.length > 0) {
          return {
            questions: aiParsed,
            sourceMethod: 'ai-ocr',
            extractedPreviewText: rawText.slice(0, 1200),
          };
        }
      } else {
        // Scanned PDF with no embedded text -> send PDF binary directly for multimodal Gemini OCR
        const base64 = await fileToBase64(file);
        const extracted = await callServerExtractQuestions({
          imageBase64: base64,
          mimeType: 'application/pdf',
          language: options.language,
          filename: file.name,
        });
        return {
          questions: normalizeImportedQuestions(
            extracted as Array<Partial<CustomGameQuestion>>,
            options.subject,
            options.categoryTag
          ),
          sourceMethod: 'ai-ocr',
        };
      }
    }
    return {
      questions: localParsed,
      sourceMethod: 'local',
      extractedPreviewText: rawText.slice(0, 1200),
    };
  }

  // Plain Text / Markdown / Fallback
  const text = await file.text();
  const localParsed = parseUnstructuredQuestionsText(text, options.subject, options.categoryTag);
  if ((localParsed.length === 0 || options.preferAiRefinement) && options.isOnline && text.trim()) {
    const extracted = await callServerExtractQuestions({
      rawText: text,
      language: options.language,
      filename: file.name,
    });
    const aiParsed = normalizeImportedQuestions(
      extracted as Array<Partial<CustomGameQuestion>>,
      options.subject,
      options.categoryTag
    );
    if (aiParsed.length > 0) {
      return { questions: aiParsed, sourceMethod: 'ai-ocr', extractedPreviewText: text.slice(0, 1200) };
    }
  }
  return {
    questions: localParsed,
    sourceMethod: 'local',
    extractedPreviewText: text.slice(0, 1200),
  };
}
