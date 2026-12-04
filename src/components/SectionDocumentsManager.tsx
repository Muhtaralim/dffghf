import { ChangeEvent, DragEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Calendar,
  Check,
  Download,
  Eye,
  FolderOpen,
  FolderUp,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  UploadCloud,
  X,
} from 'lucide-react';
import { PORTFOLIO_SECTIONS, PortfolioSectionMeta } from '../data/portfolioData';
import {
  beautifyDocumentTitle,
  extractDateFromFilename,
  getDisplayDocumentMeta,
  isGenericCameraOrMessengerName,
} from '../lib/formatUploadedFile';
import type { AppLang } from '../lib/i18n';
import {
  formatFileSize,
  getFileExtensionLabel,
  isImageType,
  isPdfType,
  isWordType,
  SectionNoteRecord,
  UploadedDocumentRecord,
} from '../lib/portfolioStorage';
import { DocumentMiniPreview } from './DocumentMiniPreview';

interface SectionDocumentsManagerProps {
  section: PortfolioSectionMeta;
  documents: UploadedDocumentRecord[];
  notes: SectionNoteRecord[];
  isEditMode: boolean;
  lang?: AppLang;
  hasBuiltInContent?: boolean;
  onOpenDocument: (docId: string) => void;
  onUploadFiles: (sectionId: number, files: File[]) => Promise<void>;
  onUpdateDocument: (doc: UploadedDocumentRecord) => Promise<void>;
  onBatchUpdateDocuments?: (docs: UploadedDocumentRecord[]) => Promise<void>;
  onDeleteDocument: (id: string) => Promise<void>;
  onReorderDocument: (sectionId: number, id: string, direction: 'up' | 'down') => Promise<void>;
  onSaveNote: (
    sectionId: number,
    note: { id?: string; title: string; content: string }
  ) => Promise<SectionNoteRecord>;
  onDeleteNote: (id: string) => Promise<void>;
  onReplaceDocument?: (docId: string, file: File) => Promise<void>;
  onMoveDocument?: (docId: string, targetSectionId: number) => Promise<void>;
  onDownloadDocument?: (doc: UploadedDocumentRecord) => void;
}

type DocTypeFilter = 'all' | 'pdf' | 'word' | 'images' | 'other';
type DocDateFilter = 'all' | 'today' | '7d' | '30d';
type DocSortOrder = 'order' | 'newest' | 'oldest';

function formatAddedDateShort(timestamp: number): string {
  if (!timestamp || !Number.isFinite(timestamp)) return '';
  const d = new Date(timestamp);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function ImageThumb({ doc, altText }: { doc: UploadedDocumentRecord; altText: string }) {
  const url = useMemo(() => URL.createObjectURL(doc.blob), [doc.blob]);
  useEffect(() => {
    return () => URL.revokeObjectURL(url);
  }, [url]);

  return (
    <img
      src={url}
      alt={altText}
      loading="lazy"
      className="w-full h-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

export function SectionDocumentsManager({
  section,
  documents,
  notes,
  isEditMode,
  lang = 'ru',
  hasBuiltInContent = false,
  onOpenDocument,
  onUploadFiles,
  onUpdateDocument,
  onBatchUpdateDocuments,
  onDeleteDocument,
  onReorderDocument,
  onSaveNote,
  onDeleteNote,
  onReplaceDocument,
  onMoveDocument,
  onDownloadDocument,
}: SectionDocumentsManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRefs = useRef<Map<string, HTMLInputElement>>(new Map());
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isFormattingBatch, setIsFormattingBatch] = useState(false);

  // Editing document metadata with real-time autosave
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [editDocTitle, setEditDocTitle] = useState('');
  const [editDocDate, setEditDocDate] = useState('');
  const [editDocDesc, setEditDocDesc] = useState('');
  const docDirtyRef = useRef(false);

  // Adding / editing text notes with real-time autosave
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const noteDirtyRef = useRef(false);

  // In-section file-type filter, date-added filter/sort, folder & search
  const [docFilter, setDocFilter] = useState<DocTypeFilter>('all');
  const [dateFilter, setDateFilter] = useState<DocDateFilter>('all');
  const [sortOrder, setSortOrder] = useState<DocSortOrder>('order');
  const [folderFilter, setFolderFilter] = useState<string>('all');
  const [docSearch, setDocSearch] = useState('');

  useEffect(() => {
    setDocFilter('all');
    setDateFilter('all');
    setSortOrder('order');
    setFolderFilter('all');
    setDocSearch('');
  }, [section.id]);

  useEffect(() => {
    if (!isEditMode) {
      setShowNoteForm(false);
      setEditingDocId(null);
    }
  }, [isEditMode]);

  const latestRef = useRef({
    sectionId: section.id,
    documents,
    editingDocId,
    editDocTitle,
    editDocDate,
    editDocDesc,
    editingNoteId,
    noteTitle,
    noteContent,
    onUpdateDocument,
    onSaveNote,
  });

  useEffect(() => {
    latestRef.current = {
      sectionId: section.id,
      documents,
      editingDocId,
      editDocTitle,
      editDocDate,
      editDocDesc,
      editingNoteId,
      noteTitle,
      noteContent,
      onUpdateDocument,
      onSaveNote,
    };
  }, [
    section.id,
    documents,
    editingDocId,
    editDocTitle,
    editDocDate,
    editDocDesc,
    editingNoteId,
    noteTitle,
    noteContent,
    onUpdateDocument,
    onSaveNote,
  ]);

  // Debounced autosave for note draft
  useEffect(() => {
    if (!showNoteForm || !noteDirtyRef.current) return;
    if (!noteTitle.trim() && !noteContent.trim()) return;

    const timer = setTimeout(() => {
      noteDirtyRef.current = false;
      void onSaveNote(section.id, {
        id: editingNoteId || undefined,
        title: noteTitle.trim() || 'Текстовый блок',
        content: noteContent.trim(),
      }).then((saved) => {
        if (!editingNoteId && saved?.id) {
          setEditingNoteId(saved.id);
        }
      });
    }, 550);

    return () => clearTimeout(timer);
  }, [showNoteForm, noteTitle, noteContent, editingNoteId, section.id, onSaveNote]);

  // Debounced autosave for document metadata edits (title, date, description)
  useEffect(() => {
    if (!editingDocId || !docDirtyRef.current) return;
    const targetDoc = documents.find((d) => d.id === editingDocId);
    if (!targetDoc) return;

    const timer = setTimeout(() => {
      docDirtyRef.current = false;
      void onUpdateDocument({
        ...targetDoc,
        title: editDocTitle.trim() || targetDoc.fileName,
        dateLabel: editDocDate.trim(),
        description: editDocDesc.trim(),
      });
    }, 550);

    return () => clearTimeout(timer);
  }, [editingDocId, editDocTitle, editDocDate, editDocDesc, documents, onUpdateDocument]);

  // Flush any pending unsaved note or document metadata edits on unmount / section switch
  useEffect(() => {
    return () => {
      const cur = latestRef.current;
      if (noteDirtyRef.current && (cur.noteTitle.trim() || cur.noteContent.trim())) {
        noteDirtyRef.current = false;
        void cur.onSaveNote(cur.sectionId, {
          id: cur.editingNoteId || undefined,
          title: cur.noteTitle.trim() || 'Текстовый блок',
          content: cur.noteContent.trim(),
        });
      }
      if (docDirtyRef.current && cur.editingDocId) {
        const targetDoc = cur.documents.find((d) => d.id === cur.editingDocId);
        if (targetDoc) {
          docDirtyRef.current = false;
          void cur.onUpdateDocument({
            ...targetDoc,
            title: cur.editDocTitle.trim() || targetDoc.fileName,
            dateLabel: cur.editDocDate.trim(),
            description: cur.editDocDesc.trim(),
          });
        }
      }
    };
  }, []);

  // Precompute display metadata for every document in this section (sequential numbering for generic camera names)
  const docMetaMap = useMemo(() => {
    const genericTotal = documents.filter((d) =>
      isGenericCameraOrMessengerName(d.fileName.replace(/\.[^/.]+$/, ''))
    ).length;
    let genericIdx = 0;

    const map = new Map<string, ReturnType<typeof getDisplayDocumentMeta>>();
    documents.forEach((doc) => {
      const isGen = isGenericCameraOrMessengerName(doc.fileName.replace(/\.[^/.]+$/, ''));
      if (isGen) genericIdx += 1;
      map.set(
        doc.id,
        getDisplayDocumentMeta(doc, lang, isGen && genericTotal > 1 ? genericIdx : undefined)
      );
    });
    return map;
  }, [documents, lang]);

  const unformattedDocs = useMemo(() => {
    return documents.filter((doc) => docMetaMap.get(doc.id)?.needsFormatting);
  }, [documents, docMetaMap]);

  const folderOptions = useMemo(() => {
    const set = new Set<string>();
    documents.forEach((doc) => {
      const f = docMetaMap.get(doc.id)?.folderLabel;
      if (f) set.add(f);
    });
    return Array.from(set);
  }, [documents, docMetaMap]);

  const totalSectionBytes = useMemo(
    () => documents.reduce((sum, d) => sum + d.fileSize, 0),
    [documents]
  );

  const handleBeautifyAllTitles = async () => {
    if (unformattedDocs.length === 0 || isFormattingBatch) return;
    setIsFormattingBatch(true);
    try {
      const genericTotal = documents.filter((d) =>
        isGenericCameraOrMessengerName(d.fileName.replace(/\.[^/.]+$/, ''))
      ).length;
      let genericSeq = 0;

      const updates: UploadedDocumentRecord[] = [];
      documents.forEach((doc) => {
        const isGen = isGenericCameraOrMessengerName(doc.fileName.replace(/\.[^/.]+$/, ''));
        if (isGen) genericSeq += 1;

        const meta = docMetaMap.get(doc.id);
        if (!meta?.needsFormatting) return;

        const nextTitle = beautifyDocumentTitle({
          fileName: doc.fileName,
          fileType: doc.fileType,
          sectionId: doc.sectionId,
          fallbackIndex: isGen && genericTotal > 1 ? genericSeq : undefined,
        });
        const extractedDate = extractDateFromFilename(doc.fileName);

        updates.push({
          ...doc,
          title: nextTitle,
          dateLabel: extractedDate || doc.dateLabel,
        });
      });

      if (onBatchUpdateDocuments) {
        await onBatchUpdateDocuments(updates);
      } else {
        for (const item of updates) {
          await onUpdateDocument(item);
        }
      }
    } finally {
      setIsFormattingBatch(false);
    }
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setIsUploading(true);
    try {
      await onUploadFiles(section.id, files);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (folderInputRef.current) folderInputRef.current.value = '';
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    void handleFilesSelected(e.target.files);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (!isEditMode) return;
    void handleFilesSelected(e.dataTransfer.files);
  };

  const startEditDoc = (doc: UploadedDocumentRecord) => {
    const meta = docMetaMap.get(doc.id);
    docDirtyRef.current = false;
    setEditingDocId(doc.id);
    setEditDocTitle(meta?.displayTitle || doc.title);
    setEditDocDate(meta?.displayDate || doc.dateLabel);
    setEditDocDesc(doc.description);
  };

  const commitEditDoc = async (doc: UploadedDocumentRecord) => {
    if (docDirtyRef.current) {
      docDirtyRef.current = false;
      await onUpdateDocument({
        ...doc,
        title: editDocTitle.trim() || doc.fileName,
        dateLabel: editDocDate.trim(),
        description: editDocDesc.trim(),
      });
    }
    setEditingDocId(null);
  };

  const openNewNoteForm = () => {
    noteDirtyRef.current = false;
    setEditingNoteId(null);
    setNoteTitle('');
    setNoteContent('');
    setShowNoteForm(true);
  };

  const openEditNoteForm = (note: SectionNoteRecord) => {
    noteDirtyRef.current = false;
    setEditingNoteId(note.id);
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setShowNoteForm(true);
  };

  const submitNote = async () => {
    if (!noteTitle.trim() && !noteContent.trim()) return;
    noteDirtyRef.current = false;
    await onSaveNote(section.id, {
      id: editingNoteId || undefined,
      title: noteTitle.trim() || 'Текстовый блок',
      content: noteContent.trim(),
    });
    setShowNoteForm(false);
    setEditingNoteId(null);
    setNoteTitle('');
    setNoteContent('');
  };

  const allImageDocs = useMemo(
    () => documents.filter((d) => isImageType(d.fileType, d.fileName)),
    [documents]
  );
  const allOtherDocs = useMemo(
    () => documents.filter((d) => !isImageType(d.fileType, d.fileName)),
    [documents]
  );
  const allPdfDocs = useMemo(
    () => documents.filter((d) => isPdfType(d.fileType, d.fileName)),
    [documents]
  );
  const allWordDocs = useMemo(
    () => documents.filter((d) => isWordType(d.fileType, d.fileName)),
    [documents]
  );
  const allMiscDocs = useMemo(
    () =>
      documents.filter(
        (d) =>
          !isImageType(d.fileType, d.fileName) &&
          !isPdfType(d.fileType, d.fileName) &&
          !isWordType(d.fileType, d.fileName)
      ),
    [documents]
  );

  const normalizedQuery = docSearch.trim().toLowerCase();
  const filteredAndSortedDocs = useMemo(() => {
    const now = Date.now();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayCutoff = startOfToday.getTime();
    const sevenDaysCutoff = now - 7 * 24 * 60 * 60 * 1000;
    const thirtyDaysCutoff = now - 30 * 24 * 60 * 60 * 1000;

    const filtered = documents.filter((doc) => {
      const isImg = isImageType(doc.fileType, doc.fileName);
      const isPdf = isPdfType(doc.fileType, doc.fileName);
      const isWord = isWordType(doc.fileType, doc.fileName);

      if (docFilter === 'pdf' && !isPdf) return false;
      if (docFilter === 'word' && !isWord) return false;
      if (docFilter === 'images' && !isImg) return false;
      if (docFilter === 'other' && (isImg || isPdf || isWord)) return false;

      if (dateFilter !== 'all') {
        const addedAt = doc.createdAt || 0;
        if (dateFilter === 'today' && addedAt < todayCutoff) return false;
        if (dateFilter === '7d' && addedAt < sevenDaysCutoff) return false;
        if (dateFilter === '30d' && addedAt < thirtyDaysCutoff) return false;
      }

      const meta = docMetaMap.get(doc.id);
      if (folderFilter !== 'all' && meta?.folderLabel !== folderFilter) {
        return false;
      }

      if (!normalizedQuery) return true;
      return (
        (meta?.displayTitle || doc.title).toLowerCase().includes(normalizedQuery) ||
        doc.title.toLowerCase().includes(normalizedQuery) ||
        doc.fileName.toLowerCase().includes(normalizedQuery) ||
        doc.description.toLowerCase().includes(normalizedQuery) ||
        (meta?.displayDate || doc.dateLabel).toLowerCase().includes(normalizedQuery) ||
        (meta?.roleLabel || '').toLowerCase().includes(normalizedQuery)
      );
    });

    if (sortOrder === 'newest') {
      return [...filtered].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }
    if (sortOrder === 'oldest') {
      return [...filtered].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    }
    return filtered;
  }, [documents, docFilter, dateFilter, sortOrder, folderFilter, normalizedQuery, docMetaMap]);

  const imageDocs = useMemo(
    () => filteredAndSortedDocs.filter((d) => isImageType(d.fileType, d.fileName)),
    [filteredAndSortedDocs]
  );
  const otherDocs = useMemo(
    () => filteredAndSortedDocs.filter((d) => !isImageType(d.fileType, d.fileName)),
    [filteredAndSortedDocs]
  );

  const showFilterBar = documents.length >= 1;
  const hasActiveFilter =
    docFilter !== 'all' ||
    dateFilter !== 'all' ||
    sortOrder !== 'order' ||
    folderFilter !== 'all' ||
    normalizedQuery.length > 0;
  const noFilterMatches =
    showFilterBar && hasActiveFilter && imageDocs.length === 0 && otherDocs.length === 0;
  const isEmpty = documents.length === 0 && notes.length === 0;

  const renderEditActions = (doc: UploadedDocumentRecord) => {
    if (!isEditMode) return null;
    return (
      <div className="px-4 pb-4 pt-2.5 border-t border-[#00D9FF]/16 flex flex-wrap items-center gap-1.5 no-print bg-[#031126]/60">
        <input
          type="file"
          ref={(el) => {
            if (el) replaceInputRefs.current.set(doc.id, el);
          }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f && onReplaceDocument) {
              void onReplaceDocument(doc.id, f);
            }
            e.target.value = '';
          }}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => replaceInputRefs.current.get(doc.id)?.click()}
          title="Заменить файл на компьютере"
          className="px-2.5 py-1.5 rounded-lg bg-[#00D9FF]/15 hover:bg-[#00D9FF]/25 text-[#00D9FF] text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Заменить</span>
        </button>
        <button
          type="button"
          onClick={() => startEditDoc(doc)}
          title="Редактировать название и описание"
          className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#F4F7FF] text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
        >
          <Pencil className="w-3.5 h-3.5 text-[#E9BD68]" />
          <span>Правка</span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (onDownloadDocument) onDownloadDocument(doc);
          }}
          title="Скачать оригинальный файл"
          className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#F4F7FF] text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5 text-[#00D9FF]" />
          <span>Скачать</span>
        </button>
        <select
          value={doc.sectionId}
          onChange={(e) => {
            const nextSec = Number(e.target.value);
            if (nextSec && onMoveDocument) {
              void onMoveDocument(doc.id, nextSec);
            }
          }}
          title="Переместить в другой раздел"
          className="px-2.5 py-1.5 rounded-lg bg-[#04142B] text-xs text-[#F4F7FF] border border-[#00D9FF]/30 focus:outline-none cursor-pointer"
        >
          {PORTFOLIO_SECTIONS.map((s) => (
            <option key={s.id} value={s.id}>
              Раздел {s.id}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => void onDeleteDocument(doc.id)}
          title="Удалить карточку"
          className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-semibold transition-colors ml-auto inline-flex items-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Удалить</span>
        </button>
      </div>
    );
  };

  const resetAllFilters = () => {
    setDocFilter('all');
    setDateFilter('all');
    setSortOrder('order');
    setFolderFilter('all');
    setDocSearch('');
  };

  return (
    <div className="space-y-8">
      {/* Upload & Note Creation Area (Edit Mode Only) */}
      {isEditMode && (
        <div className="space-y-4 no-print">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-2xl border border-dashed p-7 sm:p-9 text-center transition-all duration-200 ${
              isDragging
                ? 'border-[#00D9FF] bg-[#00D9FF]/10 shadow-[inset_0_0_32px_rgba(0,217,255,0.14)]'
                : 'border-[#00D9FF]/30 bg-[#0A2040]/70 hover:border-[#00D9FF]/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleInputChange}
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png,.webp,.gif,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.mp4,.mov"
            />
            <input
              ref={folderInputRef}
              type="file"
              multiple
              {...({ webkitdirectory: '' } as Record<string, string>)}
              onChange={handleInputChange}
              className="hidden"
            />

            <div className="w-13 h-13 mx-auto mb-4 rounded-2xl bg-[#102B4D]/85 border border-[#00D9FF]/30 text-[#00D9FF] flex items-center justify-center shadow-[0_0_24px_-8px_rgba(0,217,255,0.45)]">
              <UploadCloud className="w-6 h-6" aria-hidden="true" />
            </div>

            <h2 className="font-display text-lg sm:text-xl font-bold text-[#F4F7FF]">
              {isUploading ? 'Сохраняем и оформляем файлы...' : 'Загрузите документы, фото или целую папку'}
            </h2>
            <p className="text-xs sm:text-sm text-[#B8C9E2] mt-1.5 max-w-xl mx-auto leading-relaxed">
              {section.uploadHint}
            </p>
            <p className="text-xs text-[#B8C9E2]/80 mt-1">{section.acceptedExamples}</p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="btn-tech-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold min-h-[42px] whitespace-nowrap"
              >
                <UploadCloud className="w-4 h-4 text-[#FFE3A1]" aria-hidden="true" />
                <span>Выбрать файлы</span>
              </button>

              <button
                type="button"
                disabled={isUploading}
                onClick={() => folderInputRef.current?.click()}
                className="btn-tech-glass inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold min-h-[42px] whitespace-nowrap"
              >
                <FolderUp className="w-4 h-4 text-[#00D9FF]" aria-hidden="true" />
                <span>Загрузить папку</span>
              </button>

              <button
                type="button"
                onClick={openNewNoteForm}
                className="btn-tech-glass inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold min-h-[42px] whitespace-nowrap"
              >
                <Plus className="w-4 h-4 text-[#00D9FF]" aria-hidden="true" />
                <span>Добавить текст</span>
              </button>
            </div>
          </div>

          {/* Inline Add/Edit Note Form */}
          {showNoteForm && (
            <div className="p-5 sm:p-6 rounded-2xl glass-card border-[#00D9FF]/35 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#F4F7FF]">
                  {editingNoteId ? 'Редактировать текстовый блок' : 'Новый текстовый блок'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowNoteForm(false)}
                  aria-label="Отменить"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#B8C9E2] hover:text-[#F4F7FF] hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => {
                  noteDirtyRef.current = true;
                  setNoteTitle(e.target.value);
                }}
                placeholder="Заголовок (например: Итоги семестра или Педагогическое кредо)"
                className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#04142B]/85 border border-[#00D9FF]/22 text-[#F4F7FF] placeholder:text-[#B8C9E2]/55 focus:outline-none focus:border-[#00D9FF]"
              />
              <textarea
                rows={4}
                value={noteContent}
                onChange={(e) => {
                  noteDirtyRef.current = true;
                  setNoteContent(e.target.value);
                }}
                placeholder="Введите текст, описание мероприятий, выводы или список достижений..."
                className="w-full px-4 py-3 text-sm rounded-xl bg-[#04142B]/85 border border-[#00D9FF]/22 text-[#F4F7FF] placeholder:text-[#B8C9E2]/55 focus:outline-none focus:border-[#00D9FF] resize-y"
              />
              <div className="flex items-center justify-between gap-2.5">
                <span className="text-[11px] text-[#B8C9E2]">
                  Текст сохраняется автоматически в IndexedDB
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowNoteForm(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-[#B8C9E2] hover:text-[#F4F7FF] hover:bg-white/10 transition-colors"
                  >
                    Закрыть
                  </button>
                  <button
                    type="button"
                    onClick={() => void submitNote()}
                    className="btn-tech-primary inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold"
                  >
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Готово</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}



      {/* Text Notes List (Editorial Cards) */}
      {notes.length > 0 && (
        <section aria-labelledby="section-notes-heading" className="space-y-4">
          {isEditMode && (
            <div className="flex items-baseline justify-between">
              <h2 id="section-notes-heading" className="text-sm font-bold text-[#F4F7FF]">
                {lang === 'kk' ? 'Мәтіндік бөлімдер' : 'Текстовые разделы и пояснения'}
              </h2>
              <span className="font-mono-num text-xs text-[#B8C9E2]">{notes.length} шт.</span>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {notes.map((note, idx) => (
              <article
                key={note.id}
                className="relative rounded-2xl glass-card p-5 sm:p-6 flex flex-col justify-between gap-3 print-clean-paper"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#F4F7FF] leading-snug">
                      <span className="font-mono-num text-xs font-semibold text-[#E9BD68] mr-2">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {note.title}
                    </h3>
                    {isEditMode && (
                      <div className="flex items-center gap-1 shrink-0 no-print">
                        <button
                          type="button"
                          onClick={() => openEditNoteForm(note)}
                          aria-label="Редактировать текст"
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#B8C9E2] hover:text-[#00D9FF] hover:bg-white/10 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteNote(note.id)}
                          aria-label="Удалить текст"
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#B8C9E2] hover:text-rose-400 hover:bg-rose-500/15 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-[#B8C9E2] leading-relaxed whitespace-pre-line">
                    {note.content}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}



      {noFilterMatches && (
        <div className="py-10 px-6 text-center rounded-2xl glass-card space-y-3 no-print">
          <p className="text-sm text-[#B8C9E2]">
            По выбранному фильтру материалы в этом разделе не найдены.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="btn-tech-glass inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold"
          >
            Сбросить фильтр
          </button>
        </div>
      )}

      {/* Uploaded Documents & Presentations — Exhibition Folio Cards with Live Mini Preview */}
      {otherDocs.length > 0 && (
        <section aria-labelledby="section-files-heading" className="space-y-4">
          {isEditMode && (
            <div className="flex items-baseline justify-between">
              <h3 id="section-files-heading" className="text-sm font-bold text-[#F4F7FF]">
                Документы, презентации и отчёты
              </h3>
              <span className="font-mono-num text-xs text-[#B8C9E2]">{otherDocs.length} шт.</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {otherDocs.map((doc, idx) => {
              const meta = docMetaMap.get(doc.id);
              const displayTitle = meta?.displayTitle || doc.title;
              const displayDescription = meta?.displayDescription || '';
              const displayDate = meta?.displayDate || doc.dateLabel;
              const folderLabel = meta?.folderLabel || null;
              const roleLabel = meta?.roleLabel || getFileExtensionLabel(doc.fileName);

              const isEditing = editingDocId === doc.id;

              return (
                <article
                  key={doc.id}
                  className="group relative rounded-2xl glass-card hover:border-[#00D9FF]/45 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_20px_42px_-16px_rgba(0,217,255,0.22)] flex flex-col overflow-hidden"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-gradient-to-r from-[#00D9FF] via-[#E9BD68] to-[#8957F5] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left z-10"
                  />

                  <button
                    type="button"
                    onClick={() => onOpenDocument(doc.id)}
                    aria-label={`Открыть документ: ${displayTitle}`}
                    className="relative aspect-[16/10] w-full border-b border-[#00D9FF]/16 overflow-hidden block text-left"
                  >
                    <DocumentMiniPreview
                      blob={doc.blob}
                      fileName={doc.fileName}
                      fileType={doc.fileType}
                      title={displayTitle}
                    />
                    <div className="absolute inset-0 bg-[#031126]/0 group-hover:bg-[#031126]/38 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#071D3B]/95 border border-[#00D9FF]/45 text-[#F4F7FF] text-xs font-semibold shadow-lg">
                        <Eye className="w-3.5 h-3.5 text-[#00D9FF]" aria-hidden="true" />
                        <span>Открыть</span>
                      </span>
                    </div>
                  </button>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    {isEditing ? (
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={editDocTitle}
                          onChange={(e) => {
                            docDirtyRef.current = true;
                            setEditDocTitle(e.target.value);
                          }}
                          placeholder="Красивое название документа"
                          className="w-full px-3 py-1.5 text-sm rounded-lg bg-[#04142B]/90 border border-[#00D9FF]/28 text-[#F4F7FF] placeholder:text-[#B8C9E2]/55 focus:outline-none focus:border-[#00D9FF]"
                        />
                        <input
                          type="text"
                          value={editDocDate}
                          onChange={(e) => {
                            docDirtyRef.current = true;
                            setEditDocDate(e.target.value);
                          }}
                          placeholder="Дата / учебный год"
                          className="w-full px-3 py-1.5 text-xs rounded-lg bg-[#04142B]/90 border border-[#00D9FF]/28 text-[#F4F7FF] placeholder:text-[#B8C9E2]/55 focus:outline-none focus:border-[#00D9FF]"
                        />
                        <input
                          type="text"
                          value={editDocDesc}
                          onChange={(e) => {
                            docDirtyRef.current = true;
                            setEditDocDesc(e.target.value);
                          }}
                          placeholder="Краткий комментарий"
                          className="w-full px-3 py-1.5 text-xs rounded-lg bg-[#04142B]/90 border border-[#00D9FF]/28 text-[#F4F7FF] placeholder:text-[#B8C9E2]/55 focus:outline-none focus:border-[#00D9FF]"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] text-[#B8C9E2]">Автосохранение</span>
                          <button
                            type="button"
                            onClick={() => void commitEditDoc(doc)}
                            className="btn-tech-primary px-3 py-1 text-xs font-semibold rounded-lg"
                          >
                            Готово
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="min-w-0">
                          {folderLabel && (
                            <div className="text-[11px] font-semibold text-[#00D9FF] mb-0.5 truncate">
                              {folderLabel}
                            </div>
                          )}

                          <h4 className="text-sm font-bold text-[#F4F7FF] group-hover:text-[#00D9FF] transition-colors leading-snug line-clamp-2">
                            <span className="font-mono-num text-xs font-semibold text-[#E9BD68] mr-1.5">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <button
                              type="button"
                              onClick={() => onOpenDocument(doc.id)}
                              aria-label={`Открыть документ: ${displayTitle}`}
                              className="text-left hover:underline"
                            >
                              {displayTitle}
                            </button>
                          </h4>

                          <p className="text-xs text-[#B8C9E2] mt-1 leading-relaxed line-clamp-2">
                            {displayDescription || roleLabel}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-[#00D9FF]/14 flex flex-wrap items-center justify-between gap-2">
                          <div
                            title={
                              doc.createdAt
                                ? `Добавлено: ${formatAddedDateShort(doc.createdAt)}`
                                : undefined
                            }
                            className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono-num text-[#B8C9E2]"
                          >
                            <span className="font-semibold text-[#00D9FF]">
                              {getFileExtensionLabel(doc.fileName)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{formatFileSize(doc.fileSize)}</span>
                            {(displayDate || formatAddedDateShort(doc.createdAt)) && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{displayDate || formatAddedDateShort(doc.createdAt)}</span>
                              </>
                            )}
                          </div>

                          <div className="flex items-center gap-1 no-print">
                            <button
                              type="button"
                              onClick={() => onOpenDocument(doc.id)}
                              className="text-[11px] font-semibold text-[#00D9FF] hover:text-[#FFE3A1] hover:underline shrink-0"
                            >
                              Открыть
                            </button>

                            {isEditMode && (
                              <div className="flex items-center gap-0.5 pl-1.5 ml-1 border-l border-[#00D9FF]/20">
                                <button
                                  type="button"
                                  onClick={() => void onReorderDocument(section.id, doc.id, 'up')}
                                  aria-label="Переместить раньше"
                                  className="w-7 h-7 rounded-lg flex items-center justify-center text-[#B8C9E2] hover:bg-white/10 hover:text-[#F4F7FF]"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void onReorderDocument(section.id, doc.id, 'down')}
                                  aria-label="Переместить позже"
                                  className="w-7 h-7 rounded-lg flex items-center justify-center text-[#B8C9E2] hover:bg-white/10 hover:text-[#F4F7FF]"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => startEditDoc(doc)}
                                  aria-label="Редактировать"
                                  className="w-7 h-7 rounded-lg flex items-center justify-center text-[#B8C9E2] hover:bg-white/10 hover:text-[#00D9FF]"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void onDeleteDocument(doc.id)}
                                  aria-label="Удалить"
                                  className="w-7 h-7 rounded-lg flex items-center justify-center text-[#B8C9E2] hover:bg-rose-500/15 hover:text-rose-400"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  {renderEditActions(doc)}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Uploaded Images & Certificates Photo Grid (Editorial MediaCards) */}
      {imageDocs.length > 0 && (
        <section aria-labelledby="section-images-heading" className="space-y-4">
          {isEditMode && (
            <div className="flex items-baseline justify-between">
              <h3 id="section-images-heading" className="text-sm font-bold text-[#F4F7FF]">
                Изображения, грамоты и фотоматериалы
              </h3>
              <span className="font-mono-num text-xs text-[#B8C9E2]">{imageDocs.length} шт.</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {imageDocs.map((doc, idx) => {
              const meta = docMetaMap.get(doc.id);
              const displayTitle = meta?.displayTitle || doc.title;
              const displayDescription = meta?.displayDescription || '';
              const displayDate = meta?.displayDate || doc.dateLabel;
              const folderLabel = meta?.folderLabel || null;
              const isEditing = editingDocId === doc.id;

              return (
                <article
                  key={doc.id}
                  className="group relative rounded-2xl glass-card hover:border-[#00D9FF]/45 hover:-translate-y-0.5 hover:shadow-[0_20px_42px_-16px_rgba(0,217,255,0.22)] transition-all duration-200 overflow-hidden flex flex-col"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-gradient-to-r from-[#00D9FF] via-[#E9BD68] to-[#8957F5] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left z-10"
                  />

                  <button
                    type="button"
                    onClick={() => onOpenDocument(doc.id)}
                    aria-label={`Открыть документ во весь экран: ${displayTitle}`}
                    className="relative aspect-[4/3] w-full bg-[#051630] border-b border-[#00D9FF]/15 overflow-hidden block text-left"
                  >
                    <ImageThumb doc={doc} altText={displayTitle} />
                    <div className="absolute inset-0 bg-[#031126]/0 group-hover:bg-[#031126]/38 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#071D3B]/95 border border-[#00D9FF]/45 text-[#F4F7FF] text-xs font-semibold shadow-lg">
                        <Eye className="w-3.5 h-3.5 text-[#00D9FF]" aria-hidden="true" />
                        <span>Открыть</span>
                      </span>
                    </div>
                  </button>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    {isEditing ? (
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={editDocTitle}
                          onChange={(e) => {
                            docDirtyRef.current = true;
                            setEditDocTitle(e.target.value);
                          }}
                          placeholder="Название"
                          className="w-full px-3 py-1.5 text-sm rounded-lg bg-[#04142B]/90 border border-[#00D9FF]/28 text-[#F4F7FF] placeholder:text-[#B8C9E2]/55 focus:outline-none focus:border-[#00D9FF]"
                        />
                        <input
                          type="text"
                          value={editDocDate}
                          onChange={(e) => {
                            docDirtyRef.current = true;
                            setEditDocDate(e.target.value);
                          }}
                          placeholder="Дата / год"
                          className="w-full px-3 py-1.5 text-xs rounded-lg bg-[#04142B]/90 border border-[#00D9FF]/28 text-[#F4F7FF] placeholder:text-[#B8C9E2]/55 focus:outline-none focus:border-[#00D9FF]"
                        />
                        <textarea
                          rows={2}
                          value={editDocDesc}
                          onChange={(e) => {
                            docDirtyRef.current = true;
                            setEditDocDesc(e.target.value);
                          }}
                          placeholder="Краткое описание"
                          className="w-full px-3 py-1.5 text-xs rounded-lg bg-[#04142B]/90 border border-[#00D9FF]/28 text-[#F4F7FF] placeholder:text-[#B8C9E2]/55 focus:outline-none focus:border-[#00D9FF]"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] text-[#B8C9E2]">Автосохранение</span>
                          <button
                            type="button"
                            onClick={() => void commitEditDoc(doc)}
                            className="btn-tech-primary px-3 py-1 rounded-lg text-xs font-semibold"
                          >
                            Готово
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          {folderLabel && (
                            <div className="text-[11px] font-semibold text-[#00D9FF] mb-1 truncate">
                              {folderLabel}
                            </div>
                          )}
                          <h4 className="text-sm font-bold text-[#F4F7FF] group-hover:text-[#00D9FF] transition-colors leading-snug line-clamp-2">
                            <span className="font-mono-num text-xs font-semibold text-[#E9BD68] mr-1.5">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            {displayTitle}
                          </h4>
                          {displayDescription && (
                            <p className="text-xs text-[#B8C9E2] mt-1.5 line-clamp-2 leading-relaxed">
                              {displayDescription}
                            </p>
                          )}
                        </div>

                        <div className="pt-2.5 border-t border-[#00D9FF]/14 flex items-center justify-between gap-2">
                          <div
                            title={
                              doc.createdAt
                                ? `Добавлено: ${formatAddedDateShort(doc.createdAt)}`
                                : undefined
                            }
                            className="text-[11px] text-[#B8C9E2] font-mono-num truncate"
                          >
                            {displayDate || formatAddedDateShort(doc.createdAt)
                              ? `${displayDate || formatAddedDateShort(doc.createdAt)} · `
                              : ''}
                            {formatFileSize(doc.fileSize)}
                          </div>

                          {isEditMode ? (
                            <div className="flex items-center gap-0.5 shrink-0 no-print">
                              <button
                                type="button"
                                onClick={() => void onReorderDocument(section.id, doc.id, 'up')}
                                aria-label="Переместить раньше"
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#B8C9E2] hover:bg-white/10 hover:text-[#F4F7FF]"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void onReorderDocument(section.id, doc.id, 'down')}
                                aria-label="Переместить позже"
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#B8C9E2] hover:bg-white/10 hover:text-[#F4F7FF]"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => startEditDoc(doc)}
                                aria-label="Редактировать подпись"
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#B8C9E2] hover:bg-white/10 hover:text-[#00D9FF]"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void onDeleteDocument(doc.id)}
                                aria-label="Удалить файл"
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#B8C9E2] hover:bg-rose-500/15 hover:text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onOpenDocument(doc.id)}
                              className="text-[11px] font-semibold text-[#00D9FF] hover:text-[#FFE3A1] hover:underline shrink-0"
                            >
                              Увеличить
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                  {renderEditActions(doc)}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Clean Empty State in View Mode (only for sections without built-in content) */}
      {isEmpty && !isEditMode && !hasBuiltInContent && (
        <div className="py-12 px-5 text-center rounded-2xl glass-card">
          <p className="text-sm text-[#B8C9E2]">
            В этот раздел пока не добавлены материалы.
          </p>
        </div>
      )}
    </div>
  );
}
