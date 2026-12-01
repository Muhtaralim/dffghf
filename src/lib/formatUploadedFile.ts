import type { AppLang } from './i18n';
import { isImageType, isPdfType, isVideoType } from './portfolioStorage';

export interface FormattedUploadMeta {
  title: string;
  description: string;
  dateLabel: string;
}

export interface DisplayDocumentMeta {
  displayTitle: string;
  displayDescription: string;
  displayDate: string;
  folderLabel: string | null;
  roleLabel: string;
  needsFormatting: boolean;
}

const SECTION_GENERIC_TITLES_RU: Record<number, { image: string; video: string; doc: string }> = {
  1: {
    image: 'Фотоматериал и сведения о педагоге',
    video: 'Видеопрезентация педагога',
    doc: 'Документ об образовании и деятельности',
  },
  2: {
    image: 'Награда и достижение педагога',
    video: 'Видеоматериал о награждении',
    doc: 'Наградной документ педагога',
  },
  3: {
    image: 'Методический материал и разработка',
    video: 'Видеофрагмент открытого занятия',
    doc: 'Методическая разработка',
  },
  4: {
    image: 'Сертификат повышения квалификации',
    video: 'Видеоматериал обучающего курса',
    doc: 'Сертификат и программа курса',
  },
  5: {
    image: 'Материалы паспорта группы 4ПВТ-23-2',
    video: 'Видеоматериал группы 4ПВТ-23-2',
    doc: 'Учётный документ группы 4ПВТ-23-2',
  },
  6: {
    image: 'Фотоотчёт кураторского часа',
    video: 'Видеоотчёт кураторского часа',
    doc: 'Сценарий и материалы кураторского часа',
  },
  7: {
    image: 'Материалы документации и работы с родителями',
    video: 'Видеоматериал встречи с родителями',
    doc: 'Кураторская документация и протокол',
  },
  8: {
    image: 'Событие и жизнь группы 4ПВТ-23-2',
    video: 'Видео из жизни группы 4ПВТ-23-2',
    doc: 'Материалы о традициях и жизни группы',
  },
  9: {
    image: 'Достижение студентов группы 4ПВТ-23-2',
    video: 'Видео награждения студентов',
    doc: 'Диплом и подтверждение победы студента',
  },
  10: {
    image: 'Итоговый фотоматериал портфолио',
    video: 'Итоговое видеообращение куратора',
    doc: 'Итоговый документ портфолио',
  },
  11: {
    image: 'Фотоматериал педагогической деятельности',
    video: 'Видеоматериал деятельности группы',
    doc: 'Отчёт и материалы педагогической деятельности',
  },
  12: {
    image: 'Слайд к кураторскому часу',
    video: 'Видеофрагмент к кураторскому часу',
    doc: 'Презентация для кураторского часа',
  },
  13: {
    image: 'Скан профессионального достижения',
    video: 'Видеоматериал профессионального конкурса',
    doc: 'Диплом и подтверждение достижения',
  },
  14: {
    image: 'Фотоотчёт о работе с родителями',
    video: 'Видеоматериал родительского собрания',
    doc: 'Протокол и материалы для родителей',
  },
  15: {
    image: 'Фотоматериал творческой и экспертной группы',
    video: 'Видеоматериал проектной деятельности',
    doc: 'Материалы творческой и экспертной группы',
  },
};

function clipText(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function stripExtension(fileName: string): string {
  return fileName.replace(/\.[^/.]+$/, '');
}

export function extractDateFromFilename(rawText: string): string | null {
  // 1. YYYY-MM-DD, YYYY_MM_DD, YYYY.MM.DD
  const isoMatch = rawText.match(/\b(20[1-3]\d)[-_.](0[1-9]|1[0-2])[-_.](0[1-9]|[12]\d|3[01])\b/);
  if (isoMatch) {
    return `${isoMatch[3]}.${isoMatch[2]}.${isoMatch[1]}`;
  }

  // 2. DD.MM.YYYY, DD-MM-YYYY, DD_MM_YYYY
  const dmyMatch = rawText.match(/\b(0[1-9]|[12]\d|3[01])[-_.](0[1-9]|1[0-2])[-_.](20[1-3]\d)\b/);
  if (dmyMatch) {
    return `${dmyMatch[1]}.${dmyMatch[2]}.${dmyMatch[3]}`;
  }

  // 3. Compact YYYYMMDD (e.g. IMG_20260402_112233)
  const compactMatch = rawText.match(/(?:^|[^0-9])(20[1-3]\d)(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?:[^0-9]|$)/);
  if (compactMatch) {
    return `${compactMatch[3]}.${compactMatch[2]}.${compactMatch[1]}`;
  }

  // 4. Standalone academic/calendar year range like 2025-2026
  const rangeMatch = rawText.match(/\b(20[1-3]\d)\s*[-–]\s*(20[1-3]\d)\b/);
  if (rangeMatch) {
    return `${rangeMatch[1]}–${rangeMatch[2]} уч. г.`;
  }

  return null;
}

export function isGenericCameraOrMessengerName(baseName: string): boolean {
  const s = baseName.trim();
  if (!s) return true;
  if (/^(whatsapp\s*(image|video|audio)|wa\d+)/i.test(s)) return true;
  if (/^(img|dsc|dcim|pxl|mvimg|vid|mov|pic|photo|image|video|clip)[-_.\s]?\d+/i.test(s)) return true;
  if (/^(screenshot|снимок[\s_]+экрана|экран[\s_]+суреті|camscanner|scan|скан|doc|file|document|безымянный|новый[\s_]+документ)[-_.\s0-9()]*$/i.test(s)) {
    return true;
  }
  if (/^[\d\s_\-().]+$/.test(s)) return true;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(s) || /^[0-9a-f]{16,}$/i.test(s)) return true;
  return false;
}

function cleanHumanTitleSegment(rawSegment: string): string {
  let s = rawSegment.trim();

  // Remove browser duplicate counters like " (1)", " (2)" and common export suffixes
  s = s.replace(/\s*\(\d{1,2}\)\s*$/g, '');
  s = s.replace(/(?:[_\-\s]+(copy|копия|final|fin|edited|edit|compressed|converted|new|v\d+))+$/gi, '');

  // Strip noisy leading ordering prefix like "01_", "1.", "2) ", "03 - " (never strip years 20xx)
  s = s.replace(/^(?:0?\d{1,2}|[1-9]\d?)\s*(?:[._)\-–]+\s*|_)/, (match) => {
    const num = parseInt(match, 10);
    return num >= 1900 ? match : '';
  });

  // Replace underscores & pluses with spaces
  s = s.replace(/[_+]+/g, ' ');

  // Convert kebab-case to spaces ONLY if string lacks spaces and has 2+ hyphens (keeping 4ПВТ-23-2)
  if (!/\s/.test(s) && (s.match(/-/g)?.length ?? 0) >= 2 && !/4ПВТ-23-2/i.test(s)) {
    s = s.replace(/-/g, ' ');
  }

  // Replace spaced dots (except decimals/dates) or multiple dots
  s = s.replace(/\.{2,}/g, ' ');

  // Normalize whitespace & tidy dashes
  s = s.replace(/\s*[-–—]\s*/g, (m) => (m.includes(' ') ? ' — ' : '-'));
  s = s.replace(/\s{2,}/g, ' ').trim();
  s = s.replace(/^[-–—.,:;\s]+|[-–—.,:;\s]+$/g, '');

  if (!s) return '';

  // Capitalize first letter while preserving uppercase acronyms
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function formatFolderLabelFromPath(
  webkitRelativePath?: string,
  sectionTitle?: string
): string | null {
  if (!webkitRelativePath || !webkitRelativePath.includes('/')) return null;
  const parts = webkitRelativePath.split('/').filter(Boolean);
  if (parts.length <= 1) return null;

  // Exclude filename
  const dirParts = parts.slice(0, -1);
  if (dirParts.length === 0) return null;

  // Skip root folder if it mirrors the section title
  const normalizedSec = (sectionTitle || '').toLowerCase().replace(/[^a-zа-яёәіңғүұқөһ0-9]/gi, '');
  const filtered = dirParts.filter((part, index) => {
    if (index === 0 && normalizedSec) {
      const normPart = part.toLowerCase().replace(/[^a-zа-яёәіңғүұқөһ0-9]/gi, '');
      if (
        normPart === normalizedSec ||
        (normPart.length >= 6 && (normalizedSec.includes(normPart) || normPart.includes(normalizedSec)))
      ) {
        return dirParts.length === 1; // Keep if it's the only folder, else skip redundant root
      }
    }
    return true;
  });

  const formatted = (filtered.length > 0 ? filtered : dirParts)
    .map(cleanHumanTitleSegment)
    .filter(Boolean);

  return formatted.length > 0 ? formatted.join(' · ') : null;
}

export function beautifyDocumentTitle(params: {
  fileName: string;
  fileType: string;
  sectionId: number;
  fallbackIndex?: number;
}): string {
  const { fileName, fileType, sectionId, fallbackIndex } = params;
  const base = stripExtension(fileName);

  if (isGenericCameraOrMessengerName(base)) {
    const templates = SECTION_GENERIC_TITLES_RU[sectionId] || {
      image: 'Фотоматериал раздела',
      video: 'Видеоматериал раздела',
      doc: 'Документ раздела',
    };
    const baseTitle = isImageType(fileType, fileName)
      ? templates.image
      : isVideoType(fileType, fileName)
      ? templates.video
      : templates.doc;

    const extractedDate = extractDateFromFilename(base);
    if (typeof fallbackIndex === 'number' && fallbackIndex > 0) {
      return clipText(
        extractedDate ? `${baseTitle} № ${fallbackIndex} (${extractedDate})` : `${baseTitle} № ${fallbackIndex}`,
        240
      );
    }
    return clipText(extractedDate ? `${baseTitle} (${extractedDate})` : baseTitle, 240);
  }

  let cleaned = cleanHumanTitleSegment(base);
  if (!cleaned || cleaned.length < 2) {
    cleaned = cleanHumanTitleSegment(stripExtension(fileName)) || fileName;
  }

  return clipText(cleaned, 240);
}

export function buildUploadedDocumentMeta(params: {
  file: File;
  sectionId: number;
  sectionTitle?: string;
  todayLabel: string;
  genericSequenceIndex?: number;
}): FormattedUploadMeta {
  const { file, sectionId, sectionTitle, todayLabel, genericSequenceIndex } = params;
  const relPath = (file as File & { webkitRelativePath?: string }).webkitRelativePath;
  const folderLabel = formatFolderLabelFromPath(relPath, sectionTitle);
  const extractedDate = extractDateFromFilename(file.name);

  const title = beautifyDocumentTitle({
    fileName: file.name,
    fileType: file.type || 'application/octet-stream',
    sectionId,
    fallbackIndex: genericSequenceIndex,
  });

  const roleLabel = getFileRoleLabel(file.type || '', file.name, 'ru');
  const description = folderLabel ? `Папка: ${folderLabel} · ${roleLabel}` : '';

  return {
    title: clipText(title || file.name, 240),
    description: clipText(description, 2000),
    dateLabel: clipText(extractedDate || todayLabel, 60),
  };
}

export function getFileRoleLabel(fileType: string, fileName: string, lang: AppLang = 'ru'): string {
  if (isImageType(fileType, fileName)) {
    return lang === 'kk' ? 'Фотосурет / скан' : 'Фотография / скан';
  }
  if (isVideoType(fileType, fileName)) {
    return lang === 'kk' ? 'Бейнематериал' : 'Видеоматериал';
  }
  if (isPdfType(fileType, fileName)) {
    return lang === 'kk' ? 'PDF құжаты' : 'PDF-документ';
  }
  if (/\.(ppt|pptx|odp)$/i.test(fileName)) {
    return lang === 'kk' ? 'PowerPoint презентациясы' : 'Презентация PowerPoint';
  }
  if (/\.(doc|docx|odt|rtf)$/i.test(fileName)) {
    return lang === 'kk' ? 'Word құжаты' : 'Документ Word';
  }
  if (/\.(xls|xlsx|csv|ods)$/i.test(fileName)) {
    return lang === 'kk' ? 'Excel кестесі' : 'Таблица Excel';
  }
  if (/\.(txt|md)$/i.test(fileName)) {
    return lang === 'kk' ? 'Мәтіндік файл' : 'Текстовый файл';
  }
  return lang === 'kk' ? 'Материал' : 'Материал раздела';
}

export function isRawStoredTitle(title: string, fileName: string): boolean {
  const trimmed = (title || '').trim();
  if (!trimmed) return true;

  const base = stripExtension(fileName).trim();
  if (trimmed === fileName.trim()) return true;
  if (/\.[a-z0-9]{2,5}$/i.test(trimmed)) return true; // Has extension inside title
  if (isGenericCameraOrMessengerName(trimmed)) return true;
  if (trimmed.includes('_')) return true;
  if (/^\d{1,2}[._)]\s*\S/.test(trimmed)) return true; // Starts with raw file numbering like "01_..." or "1. ..."
  if (/^[a-zа-яёәіңғүұқөһ]/.test(trimmed)) return true; // Lowercase start
  if (!/\s/.test(trimmed) && (trimmed.match(/-/g)?.length ?? 0) >= 2 && !/4ПВТ-23-2/i.test(trimmed)) {
    return true;
  }
  if (trimmed === base && /[-_]{2,}|\(\d+\)$/.test(trimmed)) return true;

  return false;
}

export function parseFolderFromDescription(description: string): {
  folderLabel: string | null;
  cleanDescription: string;
} {
  const desc = (description || '').trim();
  if (!desc) return { folderLabel: null, cleanDescription: '' };

  // Format created by buildUploadedDocumentMeta: "Папка: <Folder> · <Role>" or "Папка: <Folder>"
  const match = desc.match(/^Папка:\s*([^·\n]+)(?:\s*·\s*(.+))?$/i);
  if (match) {
    return {
      folderLabel: match[1].trim(),
      cleanDescription: (match[2] || '').trim(),
    };
  }
  return { folderLabel: null, cleanDescription: desc };
}

export function getDisplayDocumentMeta(
  doc: {
    sectionId?: number;
    title: string;
    description: string;
    dateLabel: string;
    fileName: string;
    fileType: string;
  },
  lang: AppLang = 'ru',
  fallbackGenericIndex?: number
): DisplayDocumentMeta {
  const sectionId = doc.sectionId ?? 1;
  const needsFormatting = isRawStoredTitle(doc.title, doc.fileName);
  const roleLabel = getFileRoleLabel(doc.fileType, doc.fileName, lang);
  const { folderLabel, cleanDescription } = parseFolderFromDescription(doc.description);

  const displayTitle = needsFormatting
    ? beautifyDocumentTitle({
        fileName: doc.fileName,
        fileType: doc.fileType,
        sectionId,
        fallbackIndex: fallbackGenericIndex,
      })
    : doc.title.trim();

  const extractedDate = extractDateFromFilename(doc.fileName);
  const displayDate = doc.dateLabel?.trim() || extractedDate || '';

  return {
    displayTitle,
    displayDescription: cleanDescription,
    displayDate,
    folderLabel,
    roleLabel,
    needsFormatting,
  };
}
