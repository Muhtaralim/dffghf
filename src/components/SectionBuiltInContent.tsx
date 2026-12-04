import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  Award,
  BookMarked,
  BookOpenCheck,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  FileText,
  FolderOpen,
  GraduationCap,
  HeartHandshake,
  ListTree,
  Lock,
  Medal,
  MonitorPlay,
  Pencil,
  Plus,
  Quote,
  Sparkles,
  Trash2,
  TrendingUp,
  Trophy,
  Upload,
  Users,
  X,
  ShieldCheck,
} from 'lucide-react';
import {
  BuiltInMediaItem,
  CONCLUSION_CONTENT,
  DOCUMENTATION_CHECKLISTS,
  getBuiltInMediaForSection,
  GROUP_PASSPORT_META,
  METHOD_ACTIVITY_BLOCKS,
  PRIDE_HIGHLIGHTS,
  STUDENT_ACHIEVEMENTS,
} from '../data/sectionContentData';
import type { AppLang } from '../lib/i18n';
import { UploadedDocumentRecord } from '../lib/portfolioStorage';
import { getDisplayDocumentMeta } from '../lib/formatUploadedFile';
import { ViewerDocumentItem } from './DocumentViewerModal';
import { AnimatedCounter } from './AnimatedCounter';
import { DocumentMiniPreview } from './DocumentMiniPreview';

interface SectionBuiltInContentProps {
  sectionId: number;
  lang: AppLang;
  onOpenMedia: (mediaId: string) => void;
  onOpenCustomViewer?: (items: ViewerDocumentItem[], activeId: string) => void;
  documents?: UploadedDocumentRecord[];
  isEditMode?: boolean;
  onUploadFiles?: (sectionId: number, files: File[]) => Promise<void>;
  onUpdateDocument?: (doc: UploadedDocumentRecord) => Promise<void>;
  onDeleteDocument?: (id: string) => Promise<void>;
  onReplaceDocument?: (docId: string, file: File) => Promise<void>;
  onDownloadDocument?: (doc: UploadedDocumentRecord) => void;
}

function GroupCardModal({
  cardKey,
  cardTitle,
  documents,
  isEditMode,
  onClose,
  onUploadFiles,
  onUpdateDocument,
  onDeleteDocument,
  onReplaceDocument,
  onDownloadDocument,
  onOpenDocViewer,
}: {
  cardKey: 'card1' | 'card2' | 'card3';
  cardTitle: string;
  documents: UploadedDocumentRecord[];
  isEditMode: boolean;
  onClose: () => void;
  onUploadFiles?: (sectionId: number, files: File[]) => Promise<void>;
  onUpdateDocument?: (doc: UploadedDocumentRecord) => Promise<void>;
  onDeleteDocument?: (id: string) => Promise<void>;
  onReplaceDocument?: (docId: string, file: File) => Promise<void>;
  onDownloadDocument?: (doc: UploadedDocumentRecord) => void;
  onOpenDocViewer: (docId: string) => void;
}) {
  const cardDocs = documents.filter(
    (d) => d.sectionId === 5 && (d.description?.includes(`[${cardKey}]`) || (!d.description?.includes('[card1]') && !d.description?.includes('[card2]') && !d.description?.includes('[card3]') && cardKey === 'card1'))
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRefs = useRef<Map<string, HTMLInputElement>>(new Map());
  const [isUploading, setIsUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !onUploadFiles) return;
    setIsUploading(true);
    try {
      await onUploadFiles(5, Array.from(files));
      // Tag newly added docs without card tag
      const latestSec5Docs = documents.filter((d) => d.sectionId === 5 && !d.description?.includes('[card1]') && !d.description?.includes('[card2]') && !d.description?.includes('[card3]'));
      for (const d of latestSec5Docs) {
        if (onUpdateDocument) {
          await onUpdateDocument({ ...d, description: `[${cardKey}] ${d.description || ''}` });
        }
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020614]/85 backdrop-blur-md p-4 overflow-y-auto no-print">
      <div className="relative w-full max-w-3xl rounded-[24px] glass-card p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-[#00D9FF]/20">
          <div>
            <div className="text-xs font-semibold text-[#00D9FF]">Раздел 05 · Паспорт курируемой группы</div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF] mt-0.5">{cardTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-[#F4F7FF] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isEditMode && (
          <div className="p-4 rounded-2xl bg-[#031126]/80 border border-dashed border-[#00D9FF]/40 text-center space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleUpload}
              className="hidden"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
            />
            <p className="text-xs text-[#B8C9E2]">
              Загрузите или замените документы для этой карточки (поддерживаются Word и PDF в оригинальном качестве):
            </p>
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="btn-tech-primary px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2"
            >
              <Upload className="w-4 h-4 text-[#FFE3A1]" />
              <span>{isUploading ? 'Загрузка...' : 'Выбрать файлы'}</span>
            </button>
          </div>
        )}

        <div className="space-y-3">
          {cardDocs.length === 0 ? (
            <div className="text-center py-10 text-sm text-[#B8C9E2]">
              В этой карточке пока нет загруженных документов.{isEditMode ? ' Воспользуйтесь кнопкой выше для добавления материалов.' : ''}
            </div>
          ) : (
            cardDocs.map((doc) => (
              <div key={doc.id} className="p-4 rounded-xl glass-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  {editingId === doc.id ? (
                    <div className="space-y-2 w-full">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg bg-[#04142B] border border-[#00D9FF]/30 text-[#F4F7FF]"
                      />
                      <input
                        type="text"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Описание..."
                        className="w-full px-3 py-1.5 text-xs rounded-lg bg-[#04142B] border border-[#00D9FF]/30 text-[#F4F7FF]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            if (onUpdateDocument) {
                              await onUpdateDocument({ ...doc, title: editTitle, description: `[${cardKey}] ${editDesc}` });
                            }
                            setEditingId(null);
                          }}
                          className="px-3 py-1 rounded bg-emerald-500 text-xs font-bold text-white inline-flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Сохранить
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1 rounded bg-white/10 text-xs text-[#B8C9E2]"
                        >
                          Отмена
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h4 className="font-semibold text-sm text-[#F4F7FF] truncate">{doc.title}</h4>
                      <p className="text-xs text-[#B8C9E2] mt-0.5 truncate">{doc.fileName} · {doc.dateLabel}</p>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenDocViewer(doc.id)}
                    className="px-3 py-1.5 rounded-lg btn-tech-glass text-xs font-semibold text-[#00D9FF] inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Открыть</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDownloadDocument?.(doc)}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-[#F4F7FF] inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-[#E9BD68]" />
                    <span>Скачать</span>
                  </button>
                  {isEditMode && (
                    <>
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
                        className="px-2.5 py-1.5 rounded-lg bg-[#00D9FF]/15 text-xs font-semibold text-[#00D9FF]"
                      >
                        Заменить
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(doc.id);
                          setEditTitle(doc.title);
                          setEditDesc(doc.description?.replace(`[${cardKey}]`, '').trim() || '');
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white/10 text-xs font-semibold text-[#F4F7FF] inline-flex items-center gap-1"
                      >
                        <Pencil className="w-3 h-3 text-[#E9BD68]" /> Правка
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDocument?.(doc.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 text-xs font-semibold text-rose-300 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" /> Удалить
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function Section6CardModal({
  cardKey,
  cardTitle,
  documents,
  isEditMode,
  onClose,
  onUploadFiles,
  onUpdateDocument,
  onDeleteDocument,
  onReplaceDocument,
  onDownloadDocument,
  onOpenDocViewer,
}: {
  cardKey: 'c1' | 'c2' | 'c3' | 'c4' | 'c5';
  cardTitle: string;
  documents: UploadedDocumentRecord[];
  isEditMode: boolean;
  onClose: () => void;
  onUploadFiles?: (sectionId: number, files: File[]) => Promise<void>;
  onUpdateDocument?: (doc: UploadedDocumentRecord) => Promise<void>;
  onDeleteDocument?: (id: string) => Promise<void>;
  onReplaceDocument?: (docId: string, file: File) => Promise<void>;
  onDownloadDocument?: (doc: UploadedDocumentRecord) => void;
  onOpenDocViewer: (docId: string) => void;
}) {
  const cardDocs = documents.filter(
    (d) =>
      d.sectionId === 6 &&
      (d.description?.includes(`[${cardKey}]`) ||
        (!d.description?.includes('[c1]') &&
          !d.description?.includes('[c2]') &&
          !d.description?.includes('[c3]') &&
          !d.description?.includes('[c4]') &&
          !d.description?.includes('[c5]') &&
          cardKey === 'c1'))
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRefs = useRef<Map<string, HTMLInputElement>>(new Map());
  const [isUploading, setIsUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const handleUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || !onUploadFiles) return;
    setIsUploading(true);
    try {
      await onUploadFiles(6, Array.from(fileList));
      const latestSec6Docs = documents.filter(
        (d) =>
          d.sectionId === 6 &&
          !d.description?.includes('[c1]') &&
          !d.description?.includes('[c2]') &&
          !d.description?.includes('[c3]') &&
          !d.description?.includes('[c4]') &&
          !d.description?.includes('[c5]')
      );
      for (const d of latestSec6Docs) {
        if (onUpdateDocument) {
          await onUpdateDocument({ ...d, description: `[${cardKey}] ${d.description || ''}` });
        }
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (folderInputRef.current) folderInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020614]/85 backdrop-blur-md p-4 overflow-y-auto no-print">
      <div className="relative w-full max-w-3xl rounded-[24px] glass-card p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-[#00D9FF]/20">
          <div>
            <div className="text-xs font-semibold text-[#00D9FF]">
              Раздел 06 · Воспитательная работа
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF] mt-0.5">
              {cardTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-[#F4F7FF] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isEditMode && (
          <div className="p-5 rounded-2xl bg-[#031126]/80 border border-dashed border-[#00D9FF]/40 text-center space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={(e) => void handleUpload(e.target.files)}
              className="hidden"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.webp"
            />
            <input
              ref={folderInputRef}
              type="file"
              multiple
              {...({ webkitdirectory: '' } as Record<string, string>)}
              onChange={(e) => void handleUpload(e.target.files)}
              className="hidden"
            />
            <p className="text-xs text-[#B8C9E2]">
              Загрузите документы Word, PDF или презентации PowerPoint (поддерживаются одиночные файлы, пакетная загрузка и папки):
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="btn-tech-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Upload className="w-4 h-4 text-[#FFE3A1]" />
                <span>{isUploading ? 'Загрузка...' : 'Загрузить файл(ы)'}</span>
              </button>
              <button
                type="button"
                disabled={isUploading}
                onClick={() => folderInputRef.current?.click()}
                className="btn-tech-glass px-4 py-2 rounded-xl text-xs font-semibold text-[#00D9FF] inline-flex items-center gap-1.5"
              >
                <FolderOpen className="w-4 h-4" />
                <span>Загрузить папку</span>
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {cardDocs.length === 0 ? (
            <div className="text-center py-10 text-sm text-[#B8C9E2]">
              В этой карточке пока нет загруженных документов.{isEditMode ? ' Воспользуйтесь кнопкой выше для добавления материалов.' : ''}
            </div>
          ) : (
            cardDocs.map((doc) => (
              <div
                key={doc.id}
                className="p-4 rounded-xl glass-card flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  {editingId === doc.id ? (
                    <div className="space-y-2 w-full">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg bg-[#04142B] border border-[#00D9FF]/30 text-[#F4F7FF]"
                      />
                      <input
                        type="text"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Описание..."
                        className="w-full px-3 py-1.5 text-xs rounded-lg bg-[#04142B] border border-[#00D9FF]/30 text-[#F4F7FF]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            if (onUpdateDocument) {
                              await onUpdateDocument({
                                ...doc,
                                title: editTitle,
                                description: `[${cardKey}] ${editDesc}`,
                              });
                            }
                            setEditingId(null);
                          }}
                          className="px-3 py-1 rounded bg-emerald-500 text-xs font-bold text-white inline-flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Сохранить
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1 rounded bg-white/10 text-xs text-[#B8C9E2]"
                        >
                          Отмена
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h4 className="font-semibold text-sm text-[#F4F7FF] truncate">{doc.title}</h4>
                      <p className="text-xs text-[#B8C9E2] mt-0.5 truncate">
                        {doc.fileName} · {doc.dateLabel}
                      </p>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenDocViewer(doc.id)}
                    className="px-3 py-1.5 rounded-lg btn-tech-glass text-xs font-semibold text-[#00D9FF] inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Просмотреть</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDownloadDocument?.(doc)}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-[#F4F7FF] inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-[#E9BD68]" />
                    <span>Скачать</span>
                  </button>
                  {isEditMode && (
                    <>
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
                        className="px-2.5 py-1.5 rounded-lg bg-[#00D9FF]/15 text-xs font-semibold text-[#00D9FF]"
                      >
                        Заменить
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(doc.id);
                          setEditTitle(doc.title);
                          setEditDesc(
                            doc.description?.replace(`[${cardKey}]`, '').trim() || ''
                          );
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white/10 text-xs font-semibold text-[#F4F7FF] inline-flex items-center gap-1"
                      >
                        <Pencil className="w-3 h-3 text-[#E9BD68]" /> Редактировать
                      </button>
                      {isEditMode && (
                        <select
                          value={cardKey}
                          onChange={async (e) => {
                            const nextCard = e.target.value as 'c1' | 'c2' | 'c3' | 'c4' | 'c5';
                            if (onUpdateDocument) {
                              const cleanDesc = doc.description
                                ?.replace(/\[c[1-5]\]/g, '')
                                .trim();
                              await onUpdateDocument({
                                ...doc,
                                description: `[${nextCard}] ${cleanDesc || ''}`,
                              });
                            }
                          }}
                          title="Переместить в другую карточку"
                          className="px-2.5 py-1.5 rounded-lg bg-[#04142B] text-xs text-[#00D9FF] border border-[#00D9FF]/30 focus:outline-none cursor-pointer"
                        >
                          <option value="c1">Годовой план</option>
                          <option value="c2">Тематический план</option>
                          <option value="c3">Журнал куратора</option>
                          <option value="c4">Краткосрочные планы (КСП)</option>
                          <option value="c5">Презентации и мат-лы</option>
                        </select>
                      )}

                      <button
                        type="button"
                        onClick={() => onDeleteDocument?.(doc.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 text-xs font-semibold text-rose-300 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" /> Удалить
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function Section7CardModal({
  cardKey,
  cardTitle,
  documents,
  isEditMode,
  onClose,
  onUploadFiles,
  onUpdateDocument,
  onDeleteDocument,
  onReplaceDocument,
  onDownloadDocument,
  onOpenDocViewer,
}: {
  cardKey: 's7_smartnation' | 's7_grades' | 's7_attendance' | 's7_indiv' | 's7_parents_meetings' | 's7_parents_photos' | 's7_parents_video';
  cardTitle: string;
  documents: UploadedDocumentRecord[];
  isEditMode: boolean;
  onClose: () => void;
  onUploadFiles?: (sectionId: number, files: File[]) => Promise<void>;
  onUpdateDocument?: (doc: UploadedDocumentRecord) => Promise<void>;
  onDeleteDocument?: (id: string) => Promise<void>;
  onReplaceDocument?: (docId: string, file: File) => Promise<void>;
  onDownloadDocument?: (doc: UploadedDocumentRecord) => void;
  onOpenDocViewer: (docId: string) => void;
}) {
  const cardDocs = documents.filter(
    (d) =>
      d.sectionId === 7 &&
      (d.description?.includes(`[${cardKey}]`) ||
        (!d.description?.includes('[s7_smartnation]') &&
          !d.description?.includes('[s7_grades]') &&
          !d.description?.includes('[s7_attendance]') &&
          !d.description?.includes('[s7_indiv]') &&
          !d.description?.includes('[s7_parents_meetings]') &&
          !d.description?.includes('[s7_parents_photos]') &&
          !d.description?.includes('[s7_parents_video]') &&
          cardKey === 's7_smartnation'))
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRefs = useRef<Map<string, HTMLInputElement>>(new Map());
  const [isUploading, setIsUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const handleUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || !onUploadFiles) return;
    setIsUploading(true);
    try {
      await onUploadFiles(7, Array.from(fileList));
      const latestSec7Docs = documents.filter(
        (d) =>
          d.sectionId === 7 &&
          !d.description?.includes('[s7_smartnation]') &&
          !d.description?.includes('[s7_grades]') &&
          !d.description?.includes('[s7_attendance]') &&
          !d.description?.includes('[s7_indiv]') &&
          !d.description?.includes('[s7_parents_meetings]') &&
          !d.description?.includes('[s7_parents_photos]') &&
          !d.description?.includes('[s7_parents_video]')
      );
      for (const d of latestSec7Docs) {
        if (onUpdateDocument) {
          await onUpdateDocument({ ...d, description: `[${cardKey}] ${d.description || ''}` });
        }
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (folderInputRef.current) folderInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020614]/85 backdrop-blur-md p-4 overflow-y-auto no-print">
      <div className="relative w-full max-w-3xl rounded-[24px] glass-card p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-[#00D9FF]/20">
          <div>
            <div className="text-xs font-semibold text-[#00D9FF]">
              Раздел 07 · Работа со студентами и родителями
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF] mt-0.5">
              {cardTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-[#F4F7FF] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isEditMode && (
          <div className="p-5 rounded-2xl bg-[#031126]/80 border border-dashed border-[#00D9FF]/40 text-center space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={(e) => void handleUpload(e.target.files)}
              className="hidden"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.mp4,.mov,.jpg,.jpeg,.png,.webp"
            />
            <input
              ref={folderInputRef}
              type="file"
              multiple
              {...({ webkitdirectory: '' } as Record<string, string>)}
              onChange={(e) => void handleUpload(e.target.files)}
              className="hidden"
            />
            <p className="text-xs text-[#B8C9E2]">
              Загрузите документы, фотографии или видеозаписи для этой категории:
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="btn-tech-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Upload className="w-4 h-4 text-[#FFE3A1]" />
                <span>{isUploading ? 'Загрузка...' : 'Загрузить файл(ы)'}</span>
              </button>
              <button
                type="button"
                disabled={isUploading}
                onClick={() => folderInputRef.current?.click()}
                className="btn-tech-glass px-4 py-2 rounded-xl text-xs font-semibold text-[#00D9FF] inline-flex items-center gap-1.5"
              >
                <FolderOpen className="w-4 h-4" />
                <span>Загрузить папку</span>
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {cardDocs.length === 0 ? (
            <div className="text-center py-10 text-sm text-[#B8C9E2]">
              В этой категории пока нет загруженных документов.{isEditMode ? ' Воспользуйтесь кнопкой выше для добавления материалов.' : ''}
            </div>
          ) : (
            cardDocs.map((doc) => (
              <div
                key={doc.id}
                className="p-4 rounded-xl glass-card flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  {editingId === doc.id ? (
                    <div className="space-y-2 w-full">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg bg-[#04142B] border border-[#00D9FF]/30 text-[#F4F7FF]"
                      />
                      <input
                        type="text"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Описание..."
                        className="w-full px-3 py-1.5 text-xs rounded-lg bg-[#04142B] border border-[#00D9FF]/30 text-[#F4F7FF]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            if (onUpdateDocument) {
                              await onUpdateDocument({
                                ...doc,
                                title: editTitle,
                                description: `[${cardKey}] ${editDesc}`,
                              });
                            }
                            setEditingId(null);
                          }}
                          className="px-3 py-1 rounded bg-emerald-500 text-xs font-bold text-white inline-flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Сохранить
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1 rounded bg-white/10 text-xs text-[#B8C9E2]"
                        >
                          Отмена
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h4 className="font-semibold text-sm text-[#F4F7FF] truncate">{doc.title}</h4>
                      <p className="text-xs text-[#B8C9E2] mt-0.5 truncate">
                        {doc.fileName} · {doc.dateLabel}
                      </p>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenDocViewer(doc.id)}
                    className="px-3 py-1.5 rounded-lg btn-tech-glass text-xs font-semibold text-[#00D9FF] inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Просмотреть</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDownloadDocument?.(doc)}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-[#F4F7FF] inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-[#E9BD68]" />
                    <span>Скачать</span>
                  </button>
                  {isEditMode && (
                    <>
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
                        className="px-2.5 py-1.5 rounded-lg bg-[#00D9FF]/15 text-xs font-semibold text-[#00D9FF]"
                      >
                        Заменить
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(doc.id);
                          setEditTitle(doc.title);
                          setEditDesc(
                            doc.description?.replace(`[${cardKey}]`, '').trim() || ''
                          );
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white/10 text-xs font-semibold text-[#F4F7FF] inline-flex items-center gap-1"
                      >
                        <Pencil className="w-3 h-3 text-[#E9BD68]" /> Редактировать
                      </button>
                      <select
                        value={cardKey}
                        onChange={async (e) => {
                          const nextCard = e.target.value as any;
                          if (onUpdateDocument) {
                            const cleanDesc = doc.description
                              ?.replace(/\[s7_[a-z_]+\]/g, '')
                              .trim();
                            await onUpdateDocument({
                              ...doc,
                              description: `[${nextCard}] ${cleanDesc || ''}`,
                            });
                          }
                        }}
                        title="Переместить в другую категорию"
                        className="px-2.5 py-1.5 rounded-lg bg-[#04142B] text-xs text-[#00D9FF] border border-[#00D9FF]/30 focus:outline-none cursor-pointer"
                      >
                        <option value="s7_smartnation">SmartNation</option>
                        <option value="s7_grades">Текущая успеваемость</option>
                        <option value="s7_attendance">Посещаемость</option>
                        <option value="s7_indiv">Индивидуальная работа</option>
                        <option value="s7_parents_meetings">Родительские собрания</option>
                        <option value="s7_parents_photos">Фотоотчёты</option>
                        <option value="s7_parents_video">Взаимодействие с родителями</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => onDeleteDocument?.(doc.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 text-xs font-semibold text-rose-300 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" /> Удалить
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StudentCardModal({
  studentKey,
  studentName,
  studentRole,
  defaultBuiltInIds,
  mediaById,
  documents,
  isEditMode,
  onClose,
  onUploadFiles,
  onUpdateDocument,
  onDeleteDocument,
  onReplaceDocument,
  onDownloadDocument,
  onOpenDocViewer,
}: {
  studentKey: 's8_stud_1' | 's8_stud_2' | 's8_stud_3' | 's8_stud_4';
  studentName: string;
  studentRole: string;
  defaultBuiltInIds: string[];
  mediaById: Map<string, BuiltInMediaItem>;
  documents: UploadedDocumentRecord[];
  isEditMode: boolean;
  onClose: () => void;
  onUploadFiles?: (sectionId: number, files: File[]) => Promise<void>;
  onUpdateDocument?: (doc: UploadedDocumentRecord) => Promise<void>;
  onDeleteDocument?: (id: string) => Promise<void>;
  onReplaceDocument?: (docId: string, file: File) => Promise<void>;
  onDownloadDocument?: (doc: UploadedDocumentRecord) => void;
  onOpenDocViewer: (docId: string) => void;
}) {
  const uploadedCardDocs = documents.filter(
    (d) => d.sectionId === 8 && d.description?.includes(`[${studentKey}]`)
  );
  const builtInItems = defaultBuiltInIds
    .map((id) => mediaById.get(id))
    .filter((x): x is BuiltInMediaItem => Boolean(x));

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !onUploadFiles) return;
    setIsUploading(true);
    try {
      await onUploadFiles(8, Array.from(files));
      const latestSec8Docs = documents.filter(
        (d) => d.sectionId === 8 && !d.description?.includes('[s8_stud_') && !d.description?.includes('[s8_intl]') && !d.description?.includes('[s8_chronicle]') && !d.description?.includes('[s8_achievements]')
      );
      for (const d of latestSec8Docs) {
        if (onUpdateDocument) {
          await onUpdateDocument({ ...d, description: `[${studentKey}] ${d.description || ''}` });
        }
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020614]/85 backdrop-blur-md p-4 overflow-y-auto no-print">
      <div className="relative w-full max-w-3xl rounded-[24px] glass-card p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-[#00D9FF]/20">
          <div>
            <div className="text-xs font-semibold text-[#E9BD68]">Раздел 08 · Моя группа — моя гордость</div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF] mt-0.5">{studentName}</h3>
            <p className="text-xs text-[#B8C9E2] mt-0.5">{studentRole}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-[#F4F7FF] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isEditMode && (
          <div className="p-4 rounded-2xl bg-[#031126]/80 border border-dashed border-[#E9BD68]/40 text-center space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleUpload}
              className="hidden"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.mp4"
            />
            <p className="text-xs text-[#B8C9E2]">Загрузите документы, грамоты или фотографии для этого студента:</p>
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="btn-tech-primary px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2"
            >
              <Upload className="w-4 h-4 text-[#FFE3A1]" />
              <span>{isUploading ? 'Загрузка...' : 'Выбрать файлы'}</span>
            </button>
          </div>
        )}

        <div className="space-y-4">
          <h4 className="text-sm font-bold text-[#00D9FF]">Подтверждающие документы и награды:</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {builtInItems.map((item) => (
              <MediaCard key={item.id} item={item} onOpen={onOpenDocViewer} aspectClass="aspect-[4/3]" gold />
            ))}
          </div>

          {uploadedCardDocs.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-[#00D9FF]/20">
              <h4 className="text-sm font-bold text-[#E9BD68]">Загруженные материалы:</h4>
              {uploadedCardDocs.map((doc) => (
                <div key={doc.id} className="p-4 rounded-xl glass-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h5 className="font-semibold text-sm text-[#F4F7FF] truncate">{doc.title}</h5>
                    <p className="text-xs text-[#B8C9E2] mt-0.5 truncate">{doc.fileName} · {doc.dateLabel}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenDocViewer(doc.id)}
                      className="px-3 py-1.5 rounded-lg btn-tech-glass text-xs font-semibold text-[#00D9FF] inline-flex items-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" /> <span>Просмотреть</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownloadDocument?.(doc)}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-[#F4F7FF] inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5 text-[#E9BD68]" /> <span>Скачать</span>
                    </button>
                    {isEditMode && (
                      <button
                        type="button"
                        onClick={() => onDeleteDocument?.(doc.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 text-xs font-semibold text-rose-300 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" /> Удалить
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Section8CardModal({
  cardKey,
  cardTitle,
  defaultBuiltInIds,
  mediaById,
  documents,
  isEditMode,
  onClose,
  onUploadFiles,
  onUpdateDocument,
  onDeleteDocument,
  onReplaceDocument,
  onDownloadDocument,
  onOpenDocViewer,
}: {
  cardKey: 's8_intl' | 's8_chronicle' | 's8_achievements';
  cardTitle: string;
  defaultBuiltInIds: string[];
  mediaById: Map<string, BuiltInMediaItem>;
  documents: UploadedDocumentRecord[];
  isEditMode: boolean;
  onClose: () => void;
  onUploadFiles?: (sectionId: number, files: File[]) => Promise<void>;
  onUpdateDocument?: (doc: UploadedDocumentRecord) => Promise<void>;
  onDeleteDocument?: (id: string) => Promise<void>;
  onReplaceDocument?: (docId: string, file: File) => Promise<void>;
  onDownloadDocument?: (doc: UploadedDocumentRecord) => void;
  onOpenDocViewer: (docId: string) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'photo' | 'video'>('all');
  const uploadedCardDocs = documents.filter(
    (d) => d.sectionId === 8 && d.description?.includes(`[${cardKey}]`)
  );
  const builtInItems = defaultBuiltInIds
    .map((id) => mediaById.get(id))
    .filter((x): x is BuiltInMediaItem => Boolean(x));

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !onUploadFiles) return;
    setIsUploading(true);
    try {
      await onUploadFiles(8, Array.from(files));
      const latestSec8Docs = documents.filter(
        (d) => d.sectionId === 8 && !d.description?.includes('[s8_stud_') && !d.description?.includes('[s8_intl]') && !d.description?.includes('[s8_chronicle]') && !d.description?.includes('[s8_achievements]')
      );
      for (const d of latestSec8Docs) {
        if (onUpdateDocument) {
          await onUpdateDocument({ ...d, description: `[${cardKey}] ${d.description || ''}` });
        }
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020614]/85 backdrop-blur-md p-4 overflow-y-auto no-print">
      <div className="relative w-full max-w-4xl rounded-[24px] glass-card p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-[#00D9FF]/20">
          <div>
            <div className="text-xs font-semibold text-[#00D9FF]">Раздел 08 · Моя группа — моя гордость</div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF] mt-0.5">{cardTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-[#F4F7FF] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {cardKey === 's8_chronicle' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${filter === 'all' ? 'btn-tech-primary' : 'btn-tech-glass text-[#B8C9E2]'}`}
            >
              Все
            </button>
            <button
              type="button"
              onClick={() => setFilter('photo')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${filter === 'photo' ? 'btn-tech-primary' : 'btn-tech-glass text-[#B8C9E2]'}`}
            >
              Фото
            </button>
            <button
              type="button"
              onClick={() => setFilter('video')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${filter === 'video' ? 'btn-tech-primary' : 'btn-tech-glass text-[#B8C9E2]'}`}
            >
              Видео
            </button>
          </div>
        )}

        {isEditMode && (
          <div className="p-4 rounded-2xl bg-[#031126]/80 border border-dashed border-[#00D9FF]/40 text-center space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleUpload}
              className="hidden"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.mp4"
            />
            <p className="text-xs text-[#B8C9E2]">Загрузите материалы в эту категорию:</p>
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="btn-tech-primary px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2"
            >
              <Upload className="w-4 h-4 text-[#FFE3A1]" />
              <span>{isUploading ? 'Загрузка...' : 'Выбрать файлы'}</span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {builtInItems.map((item) => (
            <MediaCard key={item.id} item={item} onOpen={onOpenDocViewer} aspectClass="aspect-[4/3]" />
          ))}
          {uploadedCardDocs.map((doc) => (
            <div key={doc.id} className="p-4 rounded-xl glass-card flex flex-col justify-between gap-3">
              <div>
                <h4 className="font-semibold text-sm text-[#F4F7FF] truncate">{doc.title}</h4>
                <p className="text-xs text-[#B8C9E2] mt-0.5 truncate">{doc.fileName}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenDocViewer(doc.id)}
                  className="px-3 py-1.5 rounded-lg btn-tech-glass text-xs font-semibold text-[#00D9FF] inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" /> Открыть
                </button>
                {isEditMode && (
                  <button
                    type="button"
                    onClick={() => onDeleteDocument?.(doc.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 text-xs font-semibold text-rose-300"
                  >
                    Удалить
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PdfMediaCardPreview({ src, fileName, title }: { src: string; fileName: string; title: string }) {
  const [blob, setBlob] = useState<Blob | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(src)
      .then((res) => res.blob())
      .then((b) => {
        if (!cancelled) setBlob(b);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [src]);

  return (
    <div className="w-full h-full bg-[#051630] overflow-hidden">
      {blob ? (
        <DocumentMiniPreview blob={blob} fileName={fileName} fileType="application/pdf" title={title} />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-xs text-[#00D9FF] font-mono-num">
          Загрузка PDF...
        </div>
      )}
    </div>
  );
}

function MediaCard({
  item,
  onOpen,
  aspectClass = 'aspect-[4/3]',
  gold = false,
}: {
  item: BuiltInMediaItem;
  onOpen: (id: string) => void;
  aspectClass?: string;
  gold?: boolean;
}) {
  const isPdf = item.src.toLowerCase().endsWith('.pdf');

  return (
    <article
      className={`relative rounded-2xl transition-all duration-200 overflow-hidden flex flex-col group hover:-translate-y-0.5 ${
        gold
          ? 'glass-card-gold hover:border-[#E9BD68]/85 hover:shadow-[0_18px_42px_-14px_rgba(233,189,104,0.26)]'
          : 'glass-card hover:border-[#00D9FF]/60 hover:shadow-[0_18px_42px_-14px_rgba(0,217,255,0.22)]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-[1.5px] bg-gradient-to-r ${
          gold
            ? 'from-[#E9BD68]/85 via-[#FFE3A1]/40 to-transparent'
            : 'from-[#00D9FF]/75 via-[#8957F5]/35 to-transparent'
        }`}
      />
      <button
        type="button"
        onClick={() => onOpen(item.id)}
        aria-label={`Открыть во весь экран: ${item.title}`}
        className={`relative ${aspectClass} w-full bg-[#051630] border-b border-[#00D9FF]/16 overflow-hidden block text-left p-2.5 sm:p-3`}
      >
        {isPdf ? (
          <PdfMediaCardPreview src={item.src} fileName={item.fileName} title={item.title} />
        ) : (
          <img
            src={item.src}
            alt={item.title}
            loading="lazy"
            className="w-full h-full object-contain rounded-md transition-transform duration-300 group-hover:scale-[1.03]"
          />
        )}
        <div className="absolute inset-0 bg-[#031126]/0 group-hover:bg-[#031126]/45 transition-colors flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#071D3B]/95 border border-[#00D9FF]/45 text-[#F4F7FF] text-xs font-semibold shadow-lg">
            <Eye className="w-3.5 h-3.5 text-[#00D9FF]" aria-hidden="true" />
            <span>Открыть</span>
          </span>
        </div>
      </button>

      <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          {item.issuer && (
            <div className="text-[11px] font-semibold text-[#00D9FF] mb-1 line-clamp-1">
              {item.issuer}
            </div>
          )}
          <h3 className="text-sm font-bold text-[#F4F7FF] leading-snug">{item.title}</h3>
          {item.description && (
            <p className="text-xs text-[#B8C9E2] mt-1.5 leading-relaxed line-clamp-3">
              {item.description}
            </p>
          )}
        </div>
        <div className="pt-2 border-t border-[#00D9FF]/12 flex items-center justify-between text-[11px] font-mono-num text-[#B8C9E2]/80">
          <span>{item.dateLabel}</span>
          <span className="text-[#E9BD68] font-semibold">Увеличить</span>
        </div>
      </div>
    </article>
  );
}

function PhotoFrameCard({
  item,
  onOpen,
  aspectClass = 'aspect-[16/10]',
  cover = true,
}: {
  item: BuiltInMediaItem;
  onOpen: (id: string) => void;
  aspectClass?: string;
  cover?: boolean;
}) {
  return (
    <article className="relative rounded-2xl glass-card hover:border-[#00D9FF]/60 hover:shadow-[0_18px_38px_-16px_rgba(0,217,255,0.26)] transition-all duration-200 overflow-hidden flex flex-col group">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[1.5px] bg-gradient-to-r from-[#00D9FF]/75 via-[#8957F5]/35 to-transparent"
      />
      <button
        type="button"
        onClick={() => onOpen(item.id)}
        aria-label={`Открыть фото во весь экран: ${item.title}`}
        className={`relative ${aspectClass} w-full bg-[#051630] overflow-hidden block text-left`}
      >
        <img
          src={item.src}
          alt={item.title}
          loading="lazy"
          className={`w-full h-full ${
            cover ? 'object-cover' : 'object-contain p-1.5'
          } transition-transform duration-300 group-hover:scale-[1.03]`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#031126]/85 via-[#031126]/15 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />
        <div className="absolute inset-x-0 bottom-0 p-4 text-[#F4F7FF] flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold leading-snug">{item.title}</div>
            {item.subtitle && (
              <div className="text-[11px] text-[#B8C9E2] mt-0.5 line-clamp-1">{item.subtitle}</div>
            )}
          </div>
          <span className="w-8 h-8 rounded-xl bg-[#071D3B]/80 backdrop-blur-xs border border-[#00D9FF]/35 flex items-center justify-center shrink-0 text-[#E9BD68]">
            <Eye className="w-4 h-4" aria-hidden="true" />
          </span>
        </div>
      </button>
    </article>
  );
}

function Section2TimelineCard({
  item,
  onOpen,
  isLast,
}: {
  item: BuiltInMediaItem;
  onOpen: (id: string) => void;
  isLast?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(item.id)}
      className={`relative overflow-hidden text-left p-4 rounded-xl transition-all group border ${
        isLast
          ? 'bg-gradient-to-br from-[#E9BD68]/16 to-[#031126]/80 border-[#E9BD68]/50 hover:border-[#E9BD68]'
          : 'bg-[#031126]/70 hover:bg-[#102B4D]/85 border-[#00D9FF]/22 hover:border-[#00D9FF]/60'
      }`}
    >
      <div className="flex items-center gap-3 mb-2.5">
        <img
          src={item.src}
          alt=""
          loading="lazy"
          className="w-10 h-10 rounded-lg object-cover border border-[#00D9FF]/25 bg-[#051630] shrink-0"
        />
        <div className="min-w-0">
          <div
            className={`font-mono-num text-[18px] font-bold ${
              isLast ? 'text-[#FFE3A1]' : 'text-[#E9BD68]'
            }`}
          >
            {item.dateLabel}
          </div>
          <div className="text-[13px] text-[#00D9FF] truncate">
            {item.issuer || 'Портфолио'}
          </div>
        </div>
      </div>
      <div className="text-sm sm:text-base font-semibold text-[#F4F7FF] group-hover:text-[#00D9FF] transition-colors line-clamp-2 leading-snug">
        {item.title}
      </div>
    </button>
  );
}

function Section2AwardCard({
  item,
  onOpen,
}: {
  item: BuiltInMediaItem;
  onOpen: (id: string) => void;
}) {
  const isPdf = item.src.toLowerCase().endsWith('.pdf');

  return (
    <article className="relative rounded-2xl glass-card-gold hover:border-[#E9BD68]/85 hover:shadow-[0_18px_42px_-14px_rgba(233,189,104,0.26)] transition-all duration-200 overflow-hidden flex flex-col group">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[1.5px] bg-gradient-to-r from-[#E9BD68]/85 via-[#FFE3A1]/40 to-transparent"
      />
      <button
        type="button"
        onClick={() => onOpen(item.id)}
        aria-label={`Открыть во весь экран: ${item.title}`}
        className="relative aspect-[4/3] w-full bg-[#051630] border-b border-[#00D9FF]/16 overflow-hidden block text-left p-3"
      >
        {isPdf ? (
          <PdfMediaCardPreview src={item.src} fileName={item.fileName} title={item.title} />
        ) : (
          <img
            src={item.src}
            alt={item.title}
            loading="lazy"
            className="w-full h-full object-contain rounded-md transition-transform duration-300 group-hover:scale-[1.03]"
          />
        )}
        <div className="absolute inset-0 bg-[#031126]/0 group-hover:bg-[#031126]/45 transition-colors flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#071D3B]/95 border border-[#00D9FF]/45 text-[#F4F7FF] text-[14px] sm:text-base font-semibold shadow-lg">
            <Eye className="w-4 h-4 text-[#00D9FF]" aria-hidden="true" />
            <span>Открыть</span>
          </span>
        </div>
      </button>

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-3">
        <div>
          {item.issuer && (
            <div className="text-[15px] sm:text-base font-semibold text-[#00D9FF] mb-1 line-clamp-1">
              {item.issuer}
            </div>
          )}
          <h3 className="text-lg sm:text-[20px] font-bold text-[#F4F7FF] leading-snug">{item.title}</h3>
          {item.description && (
            <p className="text-[15px] sm:text-base text-[#B8C9E2] mt-2 leading-relaxed line-clamp-3">
              {item.description}
            </p>
          )}
        </div>
        <div className="pt-3 border-t border-[#00D9FF]/12 flex items-center justify-between text-[14px] sm:text-base font-mono-num text-[#B8C9E2]/90">
          <span>{item.dateLabel}</span>
          <span className="text-[#E9BD68] font-semibold">Увеличить</span>
        </div>
      </div>
    </article>
  );
}

export function SectionBuiltInContent({
  sectionId,
  lang,
  onOpenMedia,
  onOpenCustomViewer,
  documents = [],
  isEditMode = false,
  onUploadFiles,
  onUpdateDocument,
  onDeleteDocument,
  onReplaceDocument,
  onDownloadDocument,
}: SectionBuiltInContentProps) {
  const media = getBuiltInMediaForSection(sectionId);
  const mediaById = new Map(media.map((m) => [m.id, m]));

  if (sectionId === 1 || sectionId > 10) {
    return null;
  }

  /* ======================== SECTION 02: DEVELOPMENT & AWARDS ======================== */
  if (sectionId === 2) {
    // Chronological milestones strictly derived from real Section 02 items
    const chronologicalTimeline = [...media].sort((a, b) => {
      const yearA = parseInt(a.dateLabel.slice(-4), 10) || 2026;
      const yearB = parseInt(b.dateLabel.slice(-4), 10) || 2026;
      return yearA - yearB;
    });

    return (
      <div className="pb-10 mb-10 border-b border-[#00D9FF]/16 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00D9FF]">
              <span className="w-5 h-[1.5px] bg-[#E9BD68]" aria-hidden="true" />
              <span className="text-xl sm:text-[22px] font-semibold text-[#00D9FF]">
                {lang === 'kk' ? 'Марапаттар, дипломдар және сертификаттар' : 'Награды, дипломы и сертификаты'}
              </span>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 text-lg sm:text-[20px] font-semibold text-[#B8C9E2]">
            <Award className="w-5 h-5 text-[#E9BD68]" aria-hidden="true" />
            <span className="font-mono-num">
              {media.length} {lang === 'kk' ? 'марапат · 2024–2026' : 'наград · 2024–2026'}
            </span>
          </div>
        </div>

        {/* Interactive Luminous Wave Timeline strictly from real dates */}
        <div className="relative overflow-hidden rounded-2xl glass-card p-5 sm:p-6">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#00D9FF]/80 via-[#8957F5]/55 to-[#E9BD68]/80"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2 text-xl sm:text-[22px] font-bold text-[#E9BD68]">
              <Calendar className="w-5 h-5" aria-hidden="true" />
              <span>
                {lang === 'kk'
                  ? 'Жетістіктер хронологиясы'
                  : 'Хронология профессиональных достижений'}
              </span>
            </div>
            <span className="font-mono-num text-base sm:text-[18px] text-[#00D9FF]">2024 — 2026</span>
          </div>

          <div className="relative">
            {/* 8 mini-cards strictly in 4 columns and 2 rows */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {chronologicalTimeline.map((item, idx) => {
                const isLast = idx === chronologicalTimeline.length - 1;
                return (
                  <Section2TimelineCard
                    key={`tl-${item.id}`}
                    item={item}
                    onOpen={onOpenMedia}
                    isLast={isLast}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Lower Gallery of 8 awards in 4 columns and 2 rows */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 items-stretch">
          {media.map((item) => (
            <Section2AwardCard key={item.id} item={item} onOpen={onOpenMedia} />
          ))}
        </div>

        {/* Author Quote at the Bottom of Section 2 */}
        <div className="mt-10 pt-6 border-t border-[#00D9FF]/20 flex items-center justify-center gap-4 sm:gap-6 px-2 text-center">
          <span
            aria-hidden="true"
            className="hidden sm:block w-16 sm:w-28 md:w-40 h-[1.5px] bg-gradient-to-r from-transparent via-[#00D9FF]/70 to-[#E9BD68]"
          />
          <p className="font-display italic text-lg sm:text-xl md:text-2xl font-medium text-[#FFE3A1] tracking-wide drop-shadow-[0_2px_14px_rgba(233,189,104,0.38)]">
            {lang === 'kk'
              ? '«Өзім дами отырып, студенттеріме жаңа мүмкіндіктер ашамын»'
              : '«Развиваясь сама, я открываю новые возможности для своих студентов»'}
          </p>
          <span
            aria-hidden="true"
            className="hidden sm:block w-16 sm:w-28 md:w-40 h-[1.5px] bg-gradient-to-l from-transparent via-[#00D9FF]/70 to-[#E9BD68]"
          />
        </div>
      </div>
    );
  }

  /* ======================== SECTION 03: METHODOLOGY & INNOVATION ======================== */
  if (sectionId === 3) {
    const orders = media.filter((m) => m.category === 'order' || m.category === 'photo' || m.category === 'award');
    const registry = media.filter((m) => m.category === 'registry');

    return (
      <div className="pb-10 mb-10 border-b border-[#36C9F5]/16 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 items-stretch">
          {/* Block 1: Методическая деятельность */}
          <div className="relative rounded-[24px] p-6 sm:p-7 glass-card-gold border border-[#DCC18B]/40 flex flex-col justify-between overflow-hidden shadow-[0_20px_50px_-16px_rgba(10,20,45,0.85)]">
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#DCC18B] via-[#36C9F5] to-transparent" />
            
            {/* Decorative Top-Right Art: Low Poly Wireframe Academic Cap on Stacked Books */}
            <div className="absolute top-1 right-4 w-[170px] sm:w-[185px] h-[120px] sm:h-[135px] pointer-events-none hidden sm:block overflow-hidden z-0 opacity-80 [mask-image:linear-gradient(to_left,rgba(0,0,0,1)70%,rgba(0,0,0,0)100%)]">
              <svg viewBox="0 0 320 230" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" style={{ filter: 'drop-shadow(0 0 3px #22D3EE) drop-shadow(0 0 8px #06B6D4) drop-shadow(0 0 14px #7C3AED)' }}>
                <defs>
                  <linearGradient id="polyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#67E8F9" />
                    <stop offset="50%" stopColor="#00D9E8" />
                    <stop offset="100%" stopColor="#8B5CF6" />
                  </linearGradient>
                  <style>{`
                    @keyframes wireframeGlow {
                      0%, 100% { opacity: 0.75; }
                      50% { opacity: 0.95; }
                    }
                    .animate-wireframe { animation: wireframeGlow 5s ease-in-out infinite; }
                  `}</style>
                </defs>

                <g className="animate-wireframe">
                  {/* --- BOTTOM BOOK (Book 3) --- */}
                  <g stroke="#00D9E8" strokeWidth="2" fill="#0891B2" fillOpacity="0.12">
                    <polygon points="60,170 180,150 250,170 130,190" />
                    <polygon points="60,170 130,190 130,205 60,185" fill="#8B5CF6" fillOpacity="0.15" stroke="#8B5CF6" />
                    <polygon points="180,150 250,170 250,185 180,165" fill="#67E8F9" fillOpacity="0.1" />
                  </g>
                  <g stroke="#0891B2" strokeWidth="0.8" opacity="0.45">
                    <line x1="60" y1="170" x2="200" y2="165" />
                    <line x1="90" y1="165" x2="110" y2="185" />
                    <line x1="120" y1="162" x2="150" y2="180" />
                    <line x1="150" y1="158" x2="190" y2="175" />
                    <line x1="180" y1="150" x2="220" y2="165" />
                  </g>

                  {/* --- MIDDLE BOOK (Book 2) --- */}
                  <g stroke="#00D9E8" strokeWidth="2" fill="#0891B2" fillOpacity="0.15">
                    <polygon points="75,140 185,122 245,140 135,158" />
                    <polygon points="75,140 135,158 135,172 75,154" fill="#8B5CF6" fillOpacity="0.18" stroke="#8B5CF6" />
                    <polygon points="185,122 245,140 245,155 185,137" fill="#67E8F9" fillOpacity="0.12" />
                  </g>
                  <g stroke="#0891B2" strokeWidth="0.8" opacity="0.45">
                    <line x1="75" y1="140" x2="205" y2="132" />
                    <line x1="105" y1="135" x2="125" y2="152" />
                    <line x1="135" y1="130" x2="165" y2="148" />
                    <line x1="165" y1="127" x2="205" y2="143" />
                  </g>

                  {/* --- TOP BOOK (Book 1) --- */}
                  <g stroke="#00D9E8" strokeWidth="2" fill="#0891B2" fillOpacity="0.18">
                    <polygon points="90,110 190,95 240,112 140,127" />
                    <polygon points="90,110 140,127 140,140 90,123" fill="#8B5CF6" fillOpacity="0.2" stroke="#8B5CF6" />
                    <polygon points="190,95 240,112 240,127 190,110" fill="#67E8F9" fillOpacity="0.15" />
                  </g>
                  <g stroke="#0891B2" strokeWidth="0.8" opacity="0.45">
                    <line x1="90" y1="110" x2="210" y2="104" />
                    <line x1="120" y1="105" x2="140" y2="120" />
                    <line x1="150" y1="100" x2="175" y2="118" />
                  </g>

                  {/* --- ACADEMIC CAP ON TOP --- */}
                  <g>
                    <path d="M 130 85 C 130 70, 190 70, 190 85 L 180 92 C 180 95, 140 95, 140 92 Z" fill="#0891B2" fillOpacity="0.25" stroke="#00D9E8" strokeWidth="1.8" />
                    <polygon points="160,45 220,65 160,85 100,65" fill="#00D9E8" fillOpacity="0.2" stroke="url(#polyGrad)" strokeWidth="2.2" />
                    
                    <g stroke="#0891B2" strokeWidth="0.8" opacity="0.5">
                      <line x1="160" y1="45" x2="160" y2="85" />
                      <line x1="100" y1="65" x2="220" y2="65" />
                      <line x1="160" y1="45" x2="130" y2="55" />
                      <line x1="160" y1="45" x2="190" y2="55" />
                      <line x1="160" y1="85" x2="130" y2="75" />
                      <line x1="160" y1="85" x2="190" y2="75" />
                    </g>

                    <path d="M 220 65 L 235 85 L 238 105" stroke="#8B5CF6" strokeWidth="1.8" fill="none" />
                    <circle cx="238" cy="106" r="2.5" fill="#67E8F9" />
                  </g>

                  {/* Glowing Connection Dots */}
                  <g fill="#A5F3FC">
                    <circle cx="60" cy="170" r="1.5" />
                    <circle cx="180" cy="150" r="1.5" />
                    <circle cx="250" cy="170" r="1.5" />
                    <circle cx="130" cy="190" r="1.5" />
                    <circle cx="75" cy="140" r="1.5" />
                    <circle cx="185" cy="122" r="1.5" />
                    <circle cx="245" cy="140" r="1.5" />
                    <circle cx="90" cy="110" r="1.5" />
                    <circle cx="190" cy="95" r="1.5" />
                    <circle cx="240" cy="112" r="1.5" />
                    <circle cx="160" cy="45" r="2" />
                    <circle cx="220" cy="65" r="2" />
                    <circle cx="100" cy="65" r="2" />
                  </g>
                </g>
              </svg>
            </div>

            <div className="relative z-10">
              <div className="flex items-center gap-3.5 mb-4">
                <div>
                  <h3 className="text-[24px] sm:text-[26px] font-bold text-[#F1F5FF]">
                    {lang === 'kk' ? 'Әдістемелік қызмет' : 'Методическая деятельность'}
                  </h3>
                  <span className="text-[17px] sm:text-[18px] text-[#DCC18B] font-medium">Педагогическое мастерство и стандарты</span>
                </div>
              </div>
              <p className="text-[16px] sm:text-[18px] text-[#C8D5EB] leading-[1.5] mb-6 min-h-[75px] sm:min-h-[85px]">
                Профессиональный опыт, педагогическое мастерство, разработка и внедрение современных методик обучения, приказы и экспертная работа WorldSkills.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-6">
                {orders.map((item) => (
                  <Section3MediaCard key={item.id} item={item} onOpen={onOpenMedia} gold />
                ))}
              </div>
            </div>

            <div className="relative z-10 pt-4 border-t border-[#DCC18B]/20 flex items-center justify-between text-[14px] sm:text-[16px] font-mono-num text-[#C8D5EB]">
              <span>Документов и приказов:</span>
              <strong className="text-[#DCC18B]">{orders.length}</strong>
            </div>
          </div>

          {/* Block 2: Инновационная деятельность */}
          <div className="relative rounded-[24px] p-6 sm:p-7 glass-card border border-[#36C9F5]/40 flex flex-col justify-between overflow-hidden shadow-[0_20px_50px_-16px_rgba(10,20,45,0.85)]">
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#36C9F5] via-[#5036A0] to-transparent" />
            
            {/* Decorative Top-Right Art: Detailed Holographic AI Digital Brain */}
            <div className="absolute top-1 right-4 w-[170px] sm:w-[185px] h-[120px] sm:h-[135px] pointer-events-none hidden sm:block overflow-hidden z-0 opacity-90 [mask-image:linear-gradient(to_left,rgba(0,0,0,1)70%,rgba(0,0,0,0)100%)]">
              <svg viewBox="0 0 320 230" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full" style={{ filter: 'drop-shadow(0 0 3px #38BDF8) drop-shadow(0 0 7px #A855F7) drop-shadow(0 0 12px #2563EB)' }}>
                <defs>
                  <linearGradient id="brainNeonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="25%" stopColor="#A855F7" />
                    <stop offset="50%" stopColor="#F0ABFC" />
                    <stop offset="75%" stopColor="#FDE68A" />
                    <stop offset="100%" stopColor="#5EEAD4" />
                  </linearGradient>
                  <linearGradient id="circuitGradLeft" x1="100%" y1="0%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="100%" stopColor="#2563EB" opacity="0.3" />
                  </linearGradient>
                  <linearGradient id="circuitGradRight" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#5EEAD4" />
                    <stop offset="100%" stopColor="#A855F7" opacity="0.3" />
                  </linearGradient>
                  <style>{`
                    @keyframes brainPulse {
                      0%, 100% { opacity: 0.85; transform: scale(1); }
                      50% { opacity: 1; transform: scale(1.01); }
                    }
                    @keyframes pulseNode {
                      0%, 100% { r: 2px; opacity: 0.6; }
                      50% { r: 4px; opacity: 1; }
                    }
                    @keyframes circuitPulse {
                      0%, 100% { stroke-dashoffset: 20; opacity: 0.6; }
                      50% { stroke-dashoffset: 0; opacity: 1; }
                    }
                    .animate-brain { animation: brainPulse 5s ease-in-out infinite; transform-origin: center; }
                    .animate-node { animation: pulseNode 3s ease-in-out infinite; }
                    .animate-circuit { stroke-dasharray: 8 4; animation: circuitPulse 4s linear infinite; }
                  `}</style>
                </defs>

                {/* Left Microchip Tracks */}
                <g stroke="url(#circuitGradLeft)" strokeWidth="1.2" opacity="0.75" fill="none">
                  <path d="M 90 75 L 70 75 L 60 85 L 45 85" className="animate-circuit" />
                  <path d="M 88 100 L 75 100 L 65 110 L 40 110" />
                  <path d="M 92 125 L 68 125 L 55 135 L 48 135" className="animate-circuit" />
                  <path d="M 85 150 L 72 150 L 60 160 L 42 160" />
                  <path d="M 95 90 L 80 90" />
                  <path d="M 90 140 L 78 140" />
                  <circle cx="45" cy="85" r="2" fill="#38BDF8" opacity="0.9" />
                  <circle cx="40" cy="110" r="2.5" fill="#5EEAD4" opacity="0.9" />
                  <circle cx="48" cy="135" r="2" fill="#C084FC" opacity="0.9" />
                  <circle cx="42" cy="160" r="2" fill="#FDE68A" opacity="0.9" />
                </g>

                {/* Right Microchip Tracks */}
                <g stroke="url(#circuitGradRight)" strokeWidth="1.2" opacity="0.75" fill="none">
                  <path d="M 230 75 L 250 75 L 260 85 L 275 85" className="animate-circuit" />
                  <path d="M 232 100 L 245 100 L 255 110 L 280 110" />
                  <path d="M 228 125 L 252 125 L 265 135 L 272 135" className="animate-circuit" />
                  <path d="M 235 150 L 248 150 L 260 160 L 278 160" />
                  <path d="M 225 90 L 240 90" />
                  <path d="M 230 140 L 242 140" />
                  <circle cx="275" cy="85" r="2" fill="#5EEAD4" opacity="0.9" />
                  <circle cx="280" cy="110" r="2.5" fill="#38BDF8" opacity="0.9" />
                  <circle cx="272" cy="135" r="2" fill="#A855F7" opacity="0.9" />
                  <circle cx="278" cy="160" r="2" fill="#FDE68A" opacity="0.9" />
                </g>

                {/* Main Brain Outer Neon Contour */}
                <g className="animate-brain">
                  <path
                    d="M 120 48 C 150 38, 195 38, 225 50 C 250 62, 268 85, 265 110 C 262 135, 248 152, 230 162 C 215 170, 195 165, 182 158 C 172 166, 150 172, 132 165 C 112 158, 92 142, 86 118 C 80 94, 95 62, 120 48 Z"
                    stroke="url(#brainNeonGrad)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                    opacity="0.95"
                  />
                  <path
                    d="M 175 155 C 190 155, 215 165, 210 180 C 205 192, 185 198, 168 190 C 155 183, 160 165, 175 155 Z"
                    stroke="url(#brainNeonGrad)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                    opacity="0.9"
                  />
                </g>

                {/* Inner Geometric Neural Network */}
                <g opacity="0.65">
                  <path
                    d="M 120 70 L 150 60 L 170 85 L 140 95 Z
                       M 170 85 L 200 70 L 225 95 L 195 110 Z
                       M 140 95 L 165 115 L 130 135 L 110 110 Z
                       M 165 115 L 195 110 L 210 135 L 175 145 Z
                       M 130 135 L 165 145 L 150 175 L 115 150 Z
                       M 195 110 L 230 120 L 240 145 L 210 135 Z
                       M 175 145 L 205 155 L 190 185 L 150 175 Z"
                    stroke="#5EEAD4"
                    strokeWidth="1"
                    fill="#38BDF8"
                    fillOpacity="0.04"
                  />
                  <path d="M 150 60 L 130 90 M 200 70 L 220 110 M 165 115 L 150 145 M 195 110 L 175 130 M 130 135 L 105 125" stroke="#C084FC" strokeWidth="0.9" fill="none" />
                  <path d="M 170 170 L 185 185 M 160 165 L 165 180" stroke="#FDE68A" strokeWidth="0.9" fill="none" />
                </g>

                {/* Glowing Nodes / Junctions */}
                <g fill="#E0F2FE">
                  <circle cx="120" cy="70" r="3" className="animate-node" />
                  <circle cx="150" cy="60" r="2.5" />
                  <circle cx="170" cy="85" r="3.5" className="animate-node" />
                  <circle cx="140" cy="95" r="2" />
                  <circle cx="200" cy="70" r="3" className="animate-node" />
                  <circle cx="225" cy="95" r="2.5" />
                  <circle cx="165" cy="115" r="3.5" className="animate-node" />
                  <circle cx="130" cy="135" r="2.5" />
                  <circle cx="195" cy="110" r="3" />
                  <circle cx="210" cy="135" r="2.5" className="animate-node" />
                  <circle cx="175" cy="145" r="3" />
                  <circle cx="150" cy="175" r="2.5" className="animate-node" />
                  <circle cx="115" cy="150" r="2" />
                  <circle cx="190" cy="185" r="2.5" />
                  <circle cx="240" cy="145" r="3" className="animate-node" />
                </g>

                {/* Floating glowing particles */}
                <g fill="#38BDF8" opacity="0.8">
                  <circle cx="100" cy="30" r="2" />
                  <circle cx="220" cy="25" r="2.5" fill="#F0ABFC" />
                  <circle cx="280" cy="65" r="1.5" />
                  <circle cx="45" cy="60" r="2" fill="#FDE68A" />
                  <circle cx="285" cy="170" r="2" fill="#5EEAD4" />
                  <circle cx="60" cy="185" r="2.5" fill="#A855F7" />
                </g>
              </svg>
            </div>

            <div className="relative z-10">
              <div className="flex items-center gap-3.5 mb-4">
                <div>
                  <h3 className="text-[24px] sm:text-[26px] font-bold text-[#F1F5FF]">
                    {lang === 'kk' ? 'Инновациялық қызмет' : 'Инновационная деятельность'}
                  </h3>
                  <span className="text-[17px] sm:text-[18px] text-[#DCC18B] font-medium">Цифровые ресурсы и реестр НАО «Talap»</span>
                </div>
              </div>
              <p className="text-[16px] sm:text-[18px] text-[#C8D5EB] leading-[1.5] mb-6 min-h-[75px] sm:min-h-[85px]">
                Внедрение инновационных образовательных технологий, искусственного интеллекта и цифровых ресурсов в учебный процесс, Реестр НАО «Talap».
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-6">
                {registry.map((item) => (
                  <Section3MediaCard key={item.id} item={item} onOpen={onOpenMedia} />
                ))}
              </div>
            </div>

            <div className="relative z-10 pt-4 border-t border-[#36C9F5]/20 flex items-center justify-between text-[14px] sm:text-[16px] font-mono-num text-[#C8D5EB]">
              <span>Материалов реестра:</span>
              <strong className="text-[#36C9F5]">{registry.length}</strong>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function Section3MediaCard({
    item,
    onOpen,
    gold = false,
  }: {
    item: BuiltInMediaItem;
    onOpen: (id: string) => void;
    gold?: boolean;
  }) {
    const isPdf = item.src.toLowerCase().endsWith('.pdf');

    return (
      <article
        className={`relative rounded-2xl transition-all duration-200 overflow-hidden flex flex-col group hover:-translate-y-0.5 ${
          gold
            ? 'glass-card-gold hover:border-[#DCC18B]/85 hover:shadow-[0_18px_42px_-14px_rgba(220,193,139,0.26)]'
            : 'glass-card hover:border-[#36C9F5]/60 hover:shadow-[0_18px_42px_-14px_rgba(54,201,245,0.22)]'
        }`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-[1.5px] bg-gradient-to-r ${
            gold
              ? 'from-[#DCC18B]/85 via-[#F3E7C4]/40 to-transparent'
              : 'from-[#36C9F5]/75 via-[#5036A0]/35 to-transparent'
          }`}
        />
        <button
          type="button"
          onClick={() => onOpen(item.id)}
          aria-label={`Открыть во весь экран: ${item.title}`}
          className="relative aspect-[4/3] w-full bg-[#0A142D] border-b border-[#36C9F5]/16 overflow-hidden block text-left p-3"
        >
          {isPdf ? (
            <PdfMediaCardPreview src={item.src} fileName={item.fileName} title={item.title} />
          ) : (
            <img
              src={item.src}
              alt={item.title}
              loading="lazy"
              className="w-full h-full object-contain rounded-md transition-transform duration-300 group-hover:scale-[1.03]"
            />
          )}
          <div className="absolute inset-0 bg-[#0A142D]/0 group-hover:bg-[#0A142D]/45 transition-colors flex items-center justify-center">
            <span className="opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#173C85]/95 border border-[#36C9F5]/45 text-[#F1F5FF] text-[14px] sm:text-[16px] font-semibold shadow-lg">
              <Eye className="w-4 h-4 text-[#36C9F5]" aria-hidden="true" />
              <span>Открыть</span>
            </span>
          </div>
        </button>

        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-3">
          <div>
            {item.issuer && (
              <div className="text-[14px] sm:text-[15px] font-semibold text-[#64CFFF] mb-1.5 line-clamp-1">
                {item.issuer}
              </div>
            )}
            <h4 className="text-[17px] sm:text-[18px] font-semibold text-[#F1F5FF] leading-snug">{item.title}</h4>
            {item.description && (
              <p className="text-[15px] sm:text-[16px] text-[#C8D5EB] mt-2 leading-[1.5] line-clamp-3">
                {item.description}
              </p>
            )}
          </div>
          <div className="pt-3 border-t border-[#36C9F5]/12 flex items-center justify-between text-[14px] sm:text-[16px] font-mono-num text-[#DCC18B]">
            <span>{item.dateLabel}</span>
            <span className="font-semibold">Увеличить</span>
          </div>
        </div>
      </article>
    );
  }

  /* ======================== SECTION 04: QUALIFICATION COURSES ======================== */
  if (sectionId === 4) {
    return (
      <div className="pb-10 mb-10 border-b border-[#00D9FF]/16 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl glass-card">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#00D9FF]/14 border border-[#00D9FF]/35 text-[#00D9FF] flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs sm:text-sm text-[#B8C9E2] mt-0.5">
                Искусственный интеллект, цифровая трансформация, профилактика и методика ТиППО
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 font-mono-num text-xs text-[#B8C9E2]">
            <span className="font-bold text-[#FFE3A1]">260 акад. часов</span>
            <span aria-hidden="true" className="text-[#00D9FF]/50">
              ·
            </span>
            <span className="font-semibold text-[#00D9FF]">2023–2025 гг.</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {media.map((item) => (
            <MediaCard key={item.id} item={item} onOpen={onOpenMedia} aspectClass="aspect-[4/3]" />
          ))}
        </div>
      </div>
    );
  }

  /* ======================== SECTION 05: GROUP PASSPORT ======================== */
  if (sectionId === 5) {
    const [activeCardModal, setActiveCardModal] = useState<'card1' | 'card2' | 'card3' | null>(null);

    const openCardViewerOrModal = (
      filterFn: (d: UploadedDocumentRecord) => boolean,
      openModal: () => void,
      defaultCardKey: 'card1' | 'card2' | 'card3',
      cardTitle: string
    ) => {
      if (isEditMode) {
        openModal();
        return;
      }
      let cardDocs = (documents || []).filter(filterFn);
      let items: ViewerDocumentItem[] = cardDocs.map((d) => {
        const meta = getDisplayDocumentMeta(d, lang);
        return {
          id: d.id,
          title: meta.displayTitle,
          description: meta.folderLabel ? `${meta.folderLabel} · ${meta.displayDescription}` : meta.displayDescription,
          dateLabel: meta.displayDate,
          fileName: d.fileName,
          fileType: d.fileType || '',
          fileSize: d.fileSize,
          blob: d.blob,
          previewUrl: d.previewUrl,
        };
      });
      if (items.length === 0) {
        const defaultPdf = defaultCardKey === 'card1'
          ? '/assets/aistudio/_____________ae2f9125.pdf'
          : defaultCardKey === 'card2'
          ? '/assets/aistudio/WS_2025_12.54_008f8b76.pdf'
          : '/assets/aistudio/____________f5fc23ac.pdf';
        items = [{
          id: `default-${defaultCardKey}`,
          title: cardTitle,
          description: `Официальная документация категории "${cardTitle}" группы 4ПВТ-23-2. Куратор: Иманбекова Н.Б.`,
          dateLabel: '2026–2027 уч. год',
          fileName: `${defaultCardKey}_group_document.pdf`,
          fileType: 'application/pdf',
          previewUrl: defaultPdf,
        }];
      }
      if (items.length > 0 && onOpenCustomViewer) {
        onOpenCustomViewer(items, items[0].id);
      } else if (items.length > 0) {
        onOpenMedia(items[0].id);
      }
    };

    return (
      <div className="pb-10 mb-10 border-b border-[#00D9FF]/16 space-y-7">
        {/* Top Institutional Header + Motto */}
        <div className="rounded-2xl glass-card p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-3.5">
          <div className="inline-flex items-center gap-2.5 text-base sm:text-lg font-bold text-[#00D9FF]">
            <Building2 className="w-5 h-5 text-[#E9BD68] shrink-0" aria-hidden="true" />
            <span>{GROUP_PASSPORT_META.college}</span>
          </div>

          <div className="text-[#FFE3A1] text-sm sm:text-base font-display italic tracking-wide">
            «{GROUP_PASSPORT_META.motto}»
          </div>
        </div>

        {/* 3 Analytical KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {GROUP_PASSPORT_META.stats.map((st, idx) => {
            const numericMatch = st.value.match(/^(\d+)(.*)$/);
            return (
              <div
                key={st.label}
                className={`p-5 rounded-2xl ${idx === 0 ? 'glass-card-gold' : 'glass-card'}`}
              >
                <div className="text-xs font-medium text-[#B8C9E2]">{st.label}</div>
                <div
                  className={`font-mono-num text-2xl sm:text-3xl font-bold mt-1 ${
                    idx === 0 ? 'text-[#E9BD68]' : idx === 1 ? 'text-[#00D9FF]' : 'text-[#F4F7FF]'
                  }`}
                >
                  {idx === 0 && numericMatch ? (
                    <>
                      <AnimatedCounter value={Number(numericMatch[1])} />
                      {numericMatch[2]}
                    </>
                  ) : (
                    st.value
                  )}
                </div>
                <div className="text-xs text-[#B8C9E2] mt-1">{st.sub}</div>
              </div>
            );
          })}
        </div>

        {/* Split: Structured Passport Table + 5 Work Directions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl glass-card overflow-hidden">
            <div className="px-5 py-3.5 bg-[#031126]/70 border-b border-[#00D9FF]/16 flex items-center justify-between">
              <span className="text-xs font-bold text-[#F4F7FF]">
                Учётные характеристики группы
              </span>
              <span className="font-mono-num text-xs font-semibold text-[#00D9FF]">4ПВТ-23-2</span>
            </div>
            <dl className="divide-y divide-[#00D9FF]/12">
              {GROUP_PASSPORT_META.fields.map((field) => (
                <div
                  key={field.label}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 break-words"
                >
                  <dt className="text-xs sm:text-sm font-medium text-[#B8C9E2] shrink-0 sm:max-w-[55%]">
                    {field.label}
                  </dt>
                  <dd
                    className={`text-sm font-semibold sm:text-right break-words sm:max-w-[45%] ${
                      field.highlight ? 'text-[#00D9FF]' : 'text-[#F4F7FF]'
                    }`}
                  >
                    {field.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5 rounded-2xl glass-card-gold p-5 sm:p-6 space-y-3 overflow-hidden">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#E9BD68]/25">
              <div className="w-9 h-9 rounded-xl bg-[#E9BD68]/16 border border-[#E9BD68]/40 text-[#E9BD68] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#F4F7FF]">
                Основные направления работы с группой
              </h3>
            </div>
            <ol className="divide-y divide-[#E9BD68]/18">
              {GROUP_PASSPORT_META.directions.map((dir, i) => (
                <li
                  key={dir}
                  className="flex items-start gap-3 py-3 first:pt-1 last:pb-0 text-sm text-[#F4F7FF]/90 leading-snug break-words"
                >
                  <span className="font-mono-num text-xs font-bold text-[#E9BD68] pt-0.5 shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="break-words">{dir}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* New Compact Block: Документация курируемой группы */}
        <div className="pt-4 space-y-4">
          <div className="flex items-center gap-3 pb-2 border-b border-[#00D9FF]/20">
            <div className="w-9 h-9 rounded-xl bg-[#00D9FF]/16 border border-[#00D9FF]/40 text-[#00D9FF] flex items-center justify-center shrink-0">
              <FileCheck2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#F4F7FF]">
                Документация курируемой группы
              </h3>
              <p className="text-xs text-[#B8C9E2]">Справочные материалы, списки и документация 4ПВТ-23-2</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Card 1: Список студентов группы */}
            <div className="rounded-2xl glass-card p-5 flex flex-col justify-between gap-4 group hover:border-[#00D9FF]/60 hover:shadow-[0_16px_36px_-14px_rgba(0,217,255,0.25)] transition-all">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#00D9FF]/16 border border-[#00D9FF]/40 text-[#00D9FF] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-display text-base font-bold text-[#F4F7FF]">Список студентов группы</h4>
                  <p className="text-xs text-[#B8C9E2] mt-1">Списочный состав — 23 студента</p>
                </div>
              </div>
              <div className="pt-3 border-t border-[#00D9FF]/12 flex items-center justify-between">
                <span className="text-xs text-[#00D9FF] font-mono-num">
                  {documents?.filter(d => d.sectionId === 5 && (d.description?.includes('[card1]') || (!d.description?.includes('[card1]') && !d.description?.includes('[card2]') && !d.description?.includes('[card3]')))).length || 0} файл(ов)
                </span>
                <button
                  type="button"
                  onClick={() => openCardViewerOrModal(
                    (d) => d.sectionId === 5 && (d.description?.includes('[card1]') || (!d.description?.includes('[card1]') && !d.description?.includes('[card2]') && !d.description?.includes('[card3]'))),
                    () => setActiveCardModal('card1'),
                    'card1',
                    'Список студентов группы'
                  )}
                  className="px-4 py-2 rounded-xl btn-tech-primary text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5 text-[#FFE3A1]" />
                  <span>Открыть список</span>
                </button>
              </div>
            </div>

            {/* Card 2: Актив группы */}
            <div className="rounded-2xl glass-card p-5 flex flex-col justify-between gap-4 group hover:border-[#00D9FF]/60 hover:shadow-[0_16px_36px_-14px_rgba(0,217,255,0.25)] transition-all">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#8957F5]/18 border border-[#B9A4FF]/40 text-[#B9A4FF] flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-display text-base font-bold text-[#F4F7FF]">Актив группы</h4>
                  <p className="text-xs text-[#B8C9E2] mt-1">Студенческое самоуправление</p>
                </div>
              </div>
              <div className="pt-3 border-t border-[#00D9FF]/12 flex items-center justify-between">
                <span className="text-xs text-[#B9A4FF] font-mono-num">
                  {documents?.filter(d => d.sectionId === 5 && d.description?.includes('[card2]')).length || 0} файл(ов)
                </span>
                <button
                  type="button"
                  onClick={() => openCardViewerOrModal(
                    (d) => d.sectionId === 5 && d.description?.includes('[card2]'),
                    () => setActiveCardModal('card2'),
                    'card2',
                    'Актив группы'
                  )}
                  className="px-4 py-2 rounded-xl btn-tech-glass text-xs font-semibold text-[#00D9FF] inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Подробнее</span>
                </button>
              </div>
            </div>

            {/* Card 3: Социальный паспорт группы */}
            <div className="rounded-2xl glass-card p-5 flex flex-col justify-between gap-4 group hover:border-[#00D9FF]/60 hover:shadow-[0_16px_36px_-14px_rgba(0,217,255,0.25)] transition-all">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#E9BD68]/16 border border-[#E9BD68]/40 text-[#E9BD68] flex items-center justify-center shrink-0">
                  <FileCheck2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-display text-base font-bold text-[#F4F7FF]">Социальный паспорт группы</h4>
                  <p className="text-xs text-[#B8C9E2] mt-1">Социальная характеристика группы</p>
                </div>
              </div>
              <div className="pt-3 border-t border-[#00D9FF]/12 flex items-center justify-between">
                <span className="text-xs text-[#E9BD68] font-mono-num">
                  {documents?.filter(d => d.sectionId === 5 && d.description?.includes('[card3]')).length || 0} файл(ов)
                </span>
                <button
                  type="button"
                  onClick={() => openCardViewerOrModal(
                    (d) => d.sectionId === 5 && d.description?.includes('[card3]'),
                    () => setActiveCardModal('card3'),
                    'card3',
                    'Социальный паспорт группы'
                  )}
                  className="px-4 py-2 rounded-xl btn-tech-glass text-xs font-semibold text-[#E9BD68] inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Открыть паспорт</span>
                </button>
              </div>
            </div>

            {/* Card 4: Контактные данные родителей */}
            <div className="rounded-2xl glass-card-gold p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#E9BD68]/20 border border-[#E9BD68]/50 text-[#E9BD68] flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-display text-base font-bold text-[#F4F7FF]">Контактные данные родителей</h4>
                  <p className="text-xs text-[#FFE3A1] mt-1 font-semibold">Документ ограниченного доступа</p>
                </div>
              </div>
              <div className="pt-3 border-t border-[#E9BD68]/20 text-xs text-[#B8C9E2] italic">
                Предоставляется конкурсной комиссии по запросу.
              </div>
            </div>
          </div>
        </div>

        {activeCardModal && (
          <GroupCardModal
            cardKey={activeCardModal}
            cardTitle={
              activeCardModal === 'card1'
                ? 'Список студентов группы'
                : activeCardModal === 'card2'
                ? 'Актив группы'
                : 'Социальный паспорт группы'
            }
            documents={documents || []}
            isEditMode={Boolean(isEditMode)}
            onClose={() => setActiveCardModal(null)}
            onUploadFiles={onUploadFiles}
            onUpdateDocument={onUpdateDocument}
            onDeleteDocument={onDeleteDocument}
            onReplaceDocument={onReplaceDocument}
            onDownloadDocument={onDownloadDocument}
            onOpenDocViewer={onOpenMedia}
          />
        )}
      </div>
    );
  }

  /* ======================== SECTION 06: EDUCATIONAL WORK ======================== */
  if (sectionId === 6) {
    const [activeCardModal, setActiveCardModal] = useState<
      'c1' | 'c2' | 'c3' | 'c4' | 'c5' | null
    >(null);

    const openCardViewerOrModal = (
      filterFn: (d: UploadedDocumentRecord) => boolean,
      openModal: () => void
    ) => {
      if (isEditMode) {
        openModal();
        return;
      }
      const cardDocs = (documents || []).filter(filterFn);
      const items: ViewerDocumentItem[] = cardDocs.map((d) => {
        const meta = getDisplayDocumentMeta(d, lang);
        return {
          id: d.id,
          title: meta.displayTitle,
          description: meta.folderLabel ? `${meta.folderLabel} · ${meta.displayDescription}` : meta.displayDescription,
          dateLabel: meta.displayDate,
          fileName: d.fileName,
          fileType: d.fileType || '',
          fileSize: d.fileSize,
          blob: d.blob,
          previewUrl: d.previewUrl,
        };
      });
      if (items.length > 0 && onOpenCustomViewer) {
        onOpenCustomViewer(items, items[0].id);
      } else if (items.length > 0) {
        onOpenMedia(items[0].id);
      } else {
        openModal();
      }
    };

    const heroPhoto = media[0];
    const sidePhoto = media[1];
    const bottomPhotos = media.slice(2);

    return (
      <div className="pb-10 mb-10 border-b border-[#00D9FF]/16 space-y-8">
        {/* Top Centered Titles */}
        <div className="text-center space-y-2 py-2">
          <h3 className="font-display text-base sm:text-lg font-bold text-[#00D9FF] tracking-wide">
            {lang === 'kk' ? 'Жоспарлау және өткізу' : 'Планирование и проведение'}
          </h3>
          <p className="font-display text-sm sm:text-base font-semibold italic text-[#E9BD68]">
            {lang === 'kk' ? '2026–2027 оқу жылы' : '2026–2027 учебный год'}
          </p>
        </div>

        {/* 5 Interactive Documentation Cards */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Card 1: Годовой план */}
            <div className="rounded-2xl glass-card p-5 flex flex-col justify-between gap-4 group hover:border-[#00D9FF]/60 hover:shadow-[0_16px_36px_-14px_rgba(0,217,255,0.25)] transition-all">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#00D9FF]/16 border border-[#00D9FF]/40 text-[#00D9FF] flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-display text-base font-bold text-[#F4F7FF]">
                    {lang === 'kk' ? 'Жылдық жоспар' : 'Годовой план'}
                  </h4>
                  <p className="text-xs text-[#B8C9E2] mt-1">
                    {lang === 'kk' ? 'Негізгі тәрбие жұмысының жоспары' : 'Основной план воспитательной работы'}
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-[#00D9FF]/12 flex items-center justify-between">
                <span className="text-xs text-[#00D9FF] font-mono-num">
                  {documents?.filter(
                    (d) =>
                      d.sectionId === 6 &&
                      (d.description?.includes('[c1]') ||
                        (!d.description?.includes('[c1]') &&
                          !d.description?.includes('[c2]') &&
                          !d.description?.includes('[c3]') &&
                          !d.description?.includes('[c4]') &&
                          !d.description?.includes('[c5]')))
                  ).length || 0}{' '}
                  {lang === 'kk' ? 'файл' : 'файл(ов)'}
                </span>
                <button
                  type="button"
                  onClick={() => openCardViewerOrModal(
                    (d) => d.sectionId === 6 && (d.description?.includes('[c1]') || (!d.description?.includes('[c1]') && !d.description?.includes('[c2]') && !d.description?.includes('[c3]') && !d.description?.includes('[c4]') && !d.description?.includes('[c5]'))),
                    () => setActiveCardModal('c1')
                  )}
                  className="px-4 py-2 rounded-xl btn-tech-primary text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5 text-[#FFE3A1]" />
                  <span>{lang === 'kk' ? 'Ашу' : 'Открыть'}</span>
                </button>
              </div>
            </div>

            {/* Card 2: Тематический план */}
            <div className="rounded-2xl glass-card p-5 flex flex-col justify-between gap-4 group hover:border-[#00D9FF]/60 hover:shadow-[0_16px_36px_-14px_rgba(0,217,255,0.25)] transition-all">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#8957F5]/18 border border-[#B9A4FF]/40 text-[#B9A4FF] flex items-center justify-center shrink-0">
                  <ListTree className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-display text-base font-bold text-[#F4F7FF]">
                    {lang === 'kk' ? 'Тақырыптық жоспар' : 'Тематический план'}
                  </h4>
                  <p className="text-xs text-[#B8C9E2] mt-1">
                    {lang === 'kk' ? 'Сынып сағаттары мен іс-шаралар' : 'План кураторских часов и мероприятий'}
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-[#00D9FF]/12 flex items-center justify-between">
                <span className="text-xs text-[#B9A4FF] font-mono-num">
                  {documents?.filter((d) => d.sectionId === 6 && d.description?.includes('[c2]'))
                    .length || 0}{' '}
                  {lang === 'kk' ? 'файл' : 'файл(ов)'}
                </span>
                <button
                  type="button"
                  onClick={() => openCardViewerOrModal(
                    (d) => d.sectionId === 6 && d.description?.includes('[c2]'),
                    () => setActiveCardModal('c2')
                  )}
                  className="px-4 py-2 rounded-xl btn-tech-glass text-xs font-semibold text-[#00D9FF] inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{lang === 'kk' ? 'Толығырақ' : 'Подробнее'}</span>
                </button>
              </div>
            </div>

            {/* Card 3: Журнал куратора */}
            <div className="rounded-2xl glass-card p-5 flex flex-col justify-between gap-4 group hover:border-[#00D9FF]/60 hover:shadow-[0_16px_36px_-14px_rgba(0,217,255,0.25)] transition-all">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#E9BD68]/16 border border-[#E9BD68]/40 text-[#E9BD68] flex items-center justify-center shrink-0">
                  <BookMarked className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-display text-base font-bold text-[#F4F7FF]">
                    {lang === 'kk' ? 'Куратор журналы' : 'Журнал куратора'}
                  </h4>
                  <p className="text-xs text-[#B8C9E2] mt-1">
                    {lang === 'kk' ? 'Топтың есебі мен қатысуы' : 'Учёт посещаемости и активности'}
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-[#00D9FF]/12 flex items-center justify-between">
                <span className="text-xs text-[#E9BD68] font-mono-num">
                  {documents?.filter((d) => d.sectionId === 6 && d.description?.includes('[c3]'))
                    .length || 0}{' '}
                  {lang === 'kk' ? 'файл' : 'файл(ов)'}
                </span>
                <button
                  type="button"
                  onClick={() => openCardViewerOrModal(
                    (d) => d.sectionId === 6 && d.description?.includes('[c3]'),
                    () => setActiveCardModal('c3')
                  )}
                  className="px-4 py-2 rounded-xl btn-tech-glass text-xs font-semibold text-[#E9BD68] inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{lang === 'kk' ? 'Журналды ашу' : 'Открыть журнал'}</span>
                </button>
              </div>
            </div>

            {/* Card 4: Краткосрочные планы (КСП) */}
            <div className="rounded-2xl glass-card p-5 flex flex-col justify-between gap-4 group hover:border-[#00D9FF]/60 hover:shadow-[0_16px_36px_-14px_rgba(0,217,255,0.25)] transition-all">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#3478F6]/20 border border-[#00D9FF]/40 text-[#00D9FF] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-display text-base font-bold text-[#F4F7FF]">
                    {lang === 'kk' ? 'Қысқа мерзімді жоспарлар (ҚМЖ)' : 'Краткосрочные планы (КСП)'}
                  </h4>
                  <p className="text-xs text-[#B8C9E2] mt-1">
                    {lang === 'kk' ? 'Сабақтар мен тәрбие сағаттарының жоспарлары' : 'Планы мероприятий и занятий'}
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-[#00D9FF]/12 flex items-center justify-between">
                <span className="text-xs text-[#00D9FF] font-mono-num">
                  {documents?.filter((d) => d.sectionId === 6 && d.description?.includes('[c4]'))
                    .length || 0}{' '}
                  {lang === 'kk' ? 'файл' : 'файл(ов)'}
                </span>
                <button
                  type="button"
                  onClick={() => openCardViewerOrModal(
                    (d) => d.sectionId === 6 && d.description?.includes('[c4]'),
                    () => setActiveCardModal('c4')
                  )}
                  className="px-4 py-2 rounded-xl btn-tech-glass text-xs font-semibold text-[#00D9FF] inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{lang === 'kk' ? 'ҚМЖ көру' : 'Открыть КСП'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Card 5: Презентации и материалы кураторских часов (Full width) */}
          <div className="rounded-2xl glass-card-gold p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:border-[#E9BD68]/80 hover:shadow-[0_16px_36px_-14px_rgba(233,189,104,0.3)] transition-all">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#E9BD68]/20 border border-[#E9BD68]/50 text-[#E9BD68] flex items-center justify-center shrink-0">
                <MonitorPlay className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h4 className="font-display text-base sm:text-lg font-bold text-[#F4F7FF]">
                  {lang === 'kk' ? 'Кураторлық сағаттардың презентациялары мен материалдары' : 'Презентации и материалы кураторских часов'}
                </h4>
                <p className="text-xs sm:text-sm text-[#B8C9E2] mt-0.5">
                  {lang === 'kk' ? 'Презентациялар, құжаттар, фотосуреттер мен бейнелер (PPTX, PPT, PDF, DOCX)' : 'Презентации, документы, фотографии и видео открытых кураторских часов'}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-0 border-[#E9BD68]/20">
              <span className="text-xs text-[#FFE3A1] font-mono-num font-semibold">
                {documents?.filter((d) => d.sectionId === 6 && d.description?.includes('[c5]'))
                  .length || 0}{' '}
                {lang === 'kk' ? 'материал' : 'материалов'}
              </span>
              <button
                type="button"
                onClick={() => openCardViewerOrModal(
                  (d) => d.sectionId === 6 && d.description?.includes('[c5]'),
                  () => setActiveCardModal('c5')
                )}
                className="px-5 py-2.5 rounded-xl btn-tech-primary text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Eye className="w-4 h-4 text-[#FFE3A1]" />
                <span>{lang === 'kk' ? 'Материалдарды ашу' : 'Открыть материалы'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Existing Photo/Video Reports Gallery (Preserved 100%) */}
        <div className="space-y-4 pt-4 border-t border-[#00D9FF]/16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00D9FF]">
                <span className="w-5 h-[1.5px] bg-[#E9BD68]" aria-hidden="true" />
                <span>{lang === 'kk' ? 'Фотоесептер мен бейнематериалдар' : 'Фото- и видеоотчёты кураторских часов'}</span>
              </div>
            </div>
            <span className="font-mono-num text-xs font-semibold text-[#B8C9E2]">
              {media.length} фотоматериала
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {sidePhoto && (
              <div className="lg:col-span-5">
                <PhotoFrameCard item={sidePhoto} onOpen={onOpenMedia} aspectClass="aspect-[3/4] h-full" />
              </div>
            )}

            <div className="lg:col-span-7 flex flex-col gap-5">
              {heroPhoto && (
                <PhotoFrameCard item={heroPhoto} onOpen={onOpenMedia} aspectClass="aspect-[16/9]" />
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {bottomPhotos.map((item) => (
                  <PhotoFrameCard key={item.id} item={item} onOpen={onOpenMedia} aspectClass="aspect-[4/3]" />
                ))}
              </div>
            </div>
          </div>
        </div>

        {activeCardModal && (
          <Section6CardModal
            cardKey={activeCardModal}
            cardTitle={
              activeCardModal === 'c1'
                ? 'Годовой план воспитательной работы'
                : activeCardModal === 'c2'
                ? 'Тематический план кураторских часов'
                : activeCardModal === 'c3'
                ? 'Журнал куратора и учёт активности'
                : activeCardModal === 'c4'
                ? 'Краткосрочные планы (КСП)'
                : 'Презентационные материалы'
            }
            documents={documents || []}
            isEditMode={Boolean(isEditMode)}
            onClose={() => setActiveCardModal(null)}
            onUploadFiles={onUploadFiles}
            onUpdateDocument={onUpdateDocument}
            onDeleteDocument={onDeleteDocument}
            onReplaceDocument={onReplaceDocument}
            onDownloadDocument={onDownloadDocument}
            onOpenDocViewer={onOpenMedia}
          />
        )}
      </div>
    );
  }

  /* ======================== SECTION 07: DOCUMENTATION & PARENTS ======================== */
  if (sectionId === 7) {
    const [smartNationUrl, setSmartNationUrl] = useState(() => {
      return localStorage.getItem('portfolio_smartnation_url') || 'https://college.snation.kz/ru/tko/control/journals/teacher-groups';
    });

    useEffect(() => {
      localStorage.setItem('portfolio_smartnation_url', smartNationUrl);
    }, [smartNationUrl]);

    const [watchCount, setWatchCount] = useState('0');
    const [violationCount, setViolationCount] = useState('0');

    const [activeModal, setActiveModal] = useState<
      | 's7_smartnation'
      | 's7_grades'
      | 's7_attendance'
      | 's7_indiv'
      | 's7_parents_meetings'
      | 's7_parents_photos'
      | 's7_parents_video'
      | null
    >(null);

    return (
      <div className="pb-10 mb-10 border-b border-[#00D9FF]/16 space-y-8">
        {/* Top Centered Titles */}
        <div className="text-center space-y-2">
          <h3 className="font-display text-base sm:text-lg font-medium text-[#F4F7FF]">
            {lang === 'kk' ? 'Сүйемелдеу, қолдау және өзара әрекеттесу' : 'Сопровождение, поддержка и взаимодействие'}
          </h3>
          <div className="font-display italic text-sm sm:text-base text-[#E9BD68]">
            {lang === 'kk' ? '2026–2027 оқу жылы' : '2026–2027 учебный год'}
          </div>
        </div>

        {/* Three Vertical Blocks */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* Block 1: Успеваемость и посещаемость */}
          <div className="rounded-[24px] glass-card p-6 flex flex-col justify-between gap-6 border border-[#00D9FF]/35">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#00D9FF]/16 border border-[#00D9FF]/40 text-[#00D9FF] flex items-center justify-center shrink-0">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-display text-lg font-bold text-[#F4F7FF]">
                    {lang === 'kk' ? 'Үлгерім және қатысу' : 'Успеваемость и посещаемость'}
                  </h4>
                  <span className="text-xs text-[#00D9FF]">Мониторинг и учет</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#B8C9E2] leading-relaxed">
                Мониторинг успеваемости и посещаемости студентов осуществляется посредством электронной информационной системы SmartNation.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {/* SmartNation button / link */}
              <div className="p-3.5 rounded-xl bg-[#031126]/90 border border-[#00D9FF]/30 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#00D9FF]">
                    <Building2 className="w-4 h-4 text-[#E9BD68]" />
                    <span>Электронный журнал SmartNation</span>
                  </div>
                  <a
                    href={smartNationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg btn-tech-primary text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>Открыть</span>
                  </a>
                </div>
                {isEditMode && (
                  <div className="flex items-center gap-2 pt-2 border-t border-[#00D9FF]/20">
                    <input
                      type="text"
                      value={smartNationUrl}
                      onChange={(e) => setSmartNationUrl(e.target.value)}
                      placeholder="https://college.snation.kz/ru/tko/control/journals/teacher-groups"
                      className="w-full px-2.5 py-1 text-xs rounded bg-[#04142B] border border-[#00D9FF]/30 text-[#F4F7FF]"
                    />
                  </div>
                )}
              </div>

              {/* Текущая успеваемость */}
              <div className="p-3.5 rounded-xl bg-[#031126]/90 border border-[#00D9FF]/25 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F7FF]">
                  <FileText className="w-4 h-4 text-[#00D9FF]" />
                  <span>Текущая успеваемость</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal('s7_grades')}
                  className="px-3.5 py-1.5 rounded-lg btn-tech-glass text-xs font-semibold text-[#00D9FF] inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Документы ({documents.filter(d => d.sectionId === 7 && d.description?.includes('[s7_grades]')).length})</span>
                </button>
              </div>

              {/* Посещаемость */}
              <div className="p-3.5 rounded-xl bg-[#031126]/90 border border-[#00D9FF]/25 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F7FF]">
                  <BookOpenCheck className="w-4 h-4 text-[#E9BD68]" />
                  <span>Посещаемость</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal('s7_attendance')}
                  className="px-3.5 py-1.5 rounded-lg btn-tech-glass text-xs font-semibold text-[#E9BD68] inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Документы ({documents.filter(d => d.sectionId === 7 && d.description?.includes('[s7_attendance]')).length})</span>
                </button>
              </div>
            </div>
          </div>

          {/* Block 2: Индивидуальная и профилактическая работа */}
          <div className="rounded-[24px] glass-card p-6 flex flex-col justify-between gap-6 border border-[#8957F5]/35">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#8957F5]/18 border border-[#B9A4FF]/40 text-[#B9A4FF] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-display text-lg font-bold text-[#F4F7FF]">
                    {lang === 'kk' ? 'Жеке және профилактикалық жұмыс' : 'Индивидуальная и профилактическая работа'}
                  </h4>
                  <span className="text-xs text-[#B9A4FF]">Дисциплина и поддержка</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#B8C9E2] leading-relaxed">
                Профилактическая работа направлена на укрепление дисциплины, формирование правовой культуры, ответственного поведения и создание безопасной образовательной среды. Индивидуальная работа предусматривает поддержку студентов и взаимодействие с семьями.
              </p>

              {/* Two compact editable statistic indicators */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[#031126]/80 border border-[#00D9FF]/25 text-center">
                  <div className="font-mono-num text-2xl font-bold text-[#E9BD68]">
                    {watchCount}
                  </div>
                  <div className="text-[11px] text-[#B8C9E2] mt-1">Студентов на учёте</div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#031126]/80 border border-[#00D9FF]/25 text-center">
                  <div className="font-mono-num text-2xl font-bold text-[#00D9FF]">
                    {violationCount}
                  </div>
                  <div className="text-[11px] text-[#B8C9E2] mt-1">Дисципл. нарушений</div>
                </div>
              </div>

              {isEditMode && (
                <div className="p-3 rounded-xl bg-[#04142B] border border-[#00D9FF]/30 space-y-2">
                  <div className="text-xs text-[#00D9FF] font-semibold">Редактирование показателей:</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-[#B8C9E2]">Студентов на учёте:</label>
                      <input
                        type="number"
                        value={watchCount}
                        onChange={(e) => setWatchCount(e.target.value)}
                        className="w-full px-2 py-1 text-xs rounded bg-[#020614] border border-[#00D9FF]/30 text-[#F4F7FF]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[#B8C9E2]">Нарушений:</label>
                      <input
                        type="number"
                        value={violationCount}
                        onChange={(e) => setViolationCount(e.target.value)}
                        className="w-full px-2 py-1 text-xs rounded bg-[#020614] border border-[#00D9FF]/30 text-[#F4F7FF]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setActiveModal('s7_indiv')}
                className="w-full py-2.5 px-4 rounded-xl btn-tech-glass text-xs font-semibold text-[#00D9FF] flex items-center justify-center gap-2"
              >
                <FolderOpen className="w-4 h-4 text-[#E9BD68]" />
                <span>Материалы индивидуальной работы ({documents.filter(d => d.sectionId === 7 && d.description?.includes('[s7_indiv]')).length})</span>
              </button>
            </div>
          </div>

          {/* Block 3: Работа с родителями */}
          <div className="rounded-[24px] glass-card-gold p-6 flex flex-col justify-between gap-6 border border-[#E9BD68]/45">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#E9BD68]/18 border border-[#E9BD68]/45 text-[#E9BD68] flex items-center justify-center shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-display text-lg font-bold text-[#F4F7FF]">
                    {lang === 'kk' ? 'Ата-аналармен жұмыс' : 'Работа с родителями'}
                  </h4>
                  <span className="text-xs text-[#E9BD68]">Взаимодействие и собрания</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#B8C9E2] leading-relaxed">
                Систематическое взаимодействие с родителями, проведение родительских собраний, обмен информацией и поддержка обратной связи.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {/* Материалы родительских собраний */}
              <div className="p-3.5 rounded-xl bg-[#031126]/90 border border-[#E9BD68]/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F7FF]">
                  <BookMarked className="w-4 h-4 text-[#E9BD68]" />
                  <span>Материалы родительских собраний</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal('s7_parents_meetings')}
                  className="px-3.5 py-1.5 rounded-lg btn-tech-primary text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5 text-[#FFE3A1]" />
                  <span>Материалы ({documents.filter(d => d.sectionId === 7 && d.description?.includes('[s7_parents_meetings]')).length})</span>
                </button>
              </div>

              {/* Фотоотчёты */}
              <div className="p-3.5 rounded-xl bg-[#031126]/90 border border-[#E9BD68]/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F7FF]">
                  <MonitorPlay className="w-4 h-4 text-[#00D9FF]" />
                  <span>Фотоотчёты</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal('s7_parents_photos')}
                  className="px-3.5 py-1.5 rounded-lg btn-tech-glass text-xs font-semibold text-[#00D9FF] inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Фото ({documents.filter(d => d.sectionId === 7 && d.description?.includes('[s7_parents_photos]')).length})</span>
                </button>
              </div>

              {/* Взаимодействие с родителями */}
              <div className="p-3.5 rounded-xl bg-[#031126]/90 border border-[#E9BD68]/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F7FF]">
                  <HeartHandshake className="w-4 h-4 text-[#E9BD68]" />
                  <span>Взаимодействие с родителями (Видео)</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal('s7_parents_video')}
                  className="px-3.5 py-1.5 rounded-lg btn-tech-glass text-xs font-semibold text-[#E9BD68] inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Видео ({documents.filter(d => d.sectionId === 7 && d.description?.includes('[s7_parents_video]')).length})</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {activeModal && (
          <Section7CardModal
            cardKey={activeModal}
            cardTitle={
              activeModal === 's7_smartnation'
                ? 'Электронный журнал SmartNation'
                : activeModal === 's7_grades'
                ? 'Текущая успеваемость студентов'
                : activeModal === 's7_attendance'
                ? 'Учёт посещаемости группы'
                : activeModal === 's7_indiv'
                ? 'Материалы индивидуальной и профилактической работы'
                : activeModal === 's7_parents_meetings'
                ? 'Материалы родительских собраний'
                : activeModal === 's7_parents_photos'
                ? 'Фотоотчёты мероприятий с родителями'
                : 'Взаимодействие с родителями и видеозаписи чатов'
            }
            documents={documents || []}
            isEditMode={Boolean(isEditMode)}
            onClose={() => setActiveModal(null)}
            onUploadFiles={onUploadFiles}
            onUpdateDocument={onUpdateDocument}
            onDeleteDocument={onDeleteDocument}
            onReplaceDocument={onReplaceDocument}
            onDownloadDocument={onDownloadDocument}
            onOpenDocViewer={onOpenMedia}
          />
        )}
      </div>
    );
  }

  /* ======================== SECTION 08: MY GROUP IS MY PRIDE (UNIFIED) ======================== */
  if (sectionId === 8) {
    const [activeStudentModal, setActiveStudentModal] = useState<'s8_stud_1' | 's8_stud_2' | 's8_stud_3' | 's8_stud_4' | null>(null);
    const [activeCardModal, setActiveCardModal] = useState<'s8_intl' | 's8_chronicle' | 's8_achievements' | null>(null);

    const studentsList = [
      {
        key: 's8_stud_1' as const,
        name: 'Иманкулов Богдан',
        role: 'II место в конкурсе «ТОП-100 студентов»',
        portrait: '/assets/portfolio/sec09_bogdan_portrait.jpg',
        defaultBuiltInIds: ['builtin-09-bogdan-top100', 'builtin-09-china-gold'],
      },
      {
        key: 's8_stud_2' as const,
        name: 'Абдиева Сара',
        role: 'Журналист 77-го телеканала Жамбылской области',
        portrait: '/assets/portfolio/sec09_sara_portrait.jpg',
        defaultBuiltInIds: ['builtin-09-sara-1', 'builtin-09-sara-2', 'builtin-09-sara-3', 'builtin-09-sara-4'],
      },
      {
        key: 's8_stud_3' as const,
        name: 'Шрейдер Марк',
        role: 'WorldSkills Kazakhstan 2026 — медальон',
        portrait: '/assets/portfolio/sec09_mark_portrait.jpg',
        defaultBuiltInIds: ['builtin-09-china-gold', 'builtin-02-worldskills'],
      },
      {
        key: 's8_stud_4' as const,
        name: 'Иса Адема',
        role: 'Кандидат в мастера спорта по пятиборью',
        portrait: '/assets/portfolio/sec09_adema_portrait.jpg',
        defaultBuiltInIds: ['builtin-09-adema-podium', 'builtin-09-adema-medals'],
      },
    ];

    return (
      <div className="pb-12 mb-12 border-b border-[#00D9FF]/16 space-y-10">
        {/* Subtitle centered */}
        <div className="text-center space-y-2">
          <div className="font-display italic text-sm sm:text-base text-[#E9BD68] tracking-wide">
            {lang === 'kk' ? '«Студенттік белсенділіктен кәсіби қалыптасуға дейін»' : '«От студенческой активности к профессиональному становлению»'}
          </div>
        </div>

        {/* Part 1: Лица нашего успеха */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E9BD68]/18 border border-[#E9BD68]/45 text-[#E9BD68] flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF]">
                {lang === 'kk' ? 'Жетістігіміздің жарқын тұлғалары' : 'Лица нашего успеха'}
              </h3>
              <p className="text-xs sm:text-sm text-[#B8C9E2]">
                {lang === 'kk' ? 'Біздің студенттердің жетістіктері мен марапаттары' : 'Выдающиеся успехи, победы и признание студентов группы 4ПВТ-23-2'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {studentsList.map((stud) => (
              <button
                key={stud.key}
                type="button"
                onClick={() => setActiveStudentModal(stud.key)}
                className="group relative rounded-2xl glass-card-gold p-4 sm:p-5 text-left flex flex-col justify-between gap-4 hover:border-[#E9BD68]/90 hover:shadow-[0_20px_45px_-14px_rgba(233,189,104,0.3)] transition-all duration-200 hover:-translate-y-1"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#E9BD68] via-[#00D9FF]/60 to-transparent"
                />
                <div className="flex flex-col items-center text-center space-y-3.5">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-[#E9BD68]/80 shadow-[0_0_22px_rgba(233,189,104,0.25)] bg-[#051630]">
                    <img
                      src={stud.portrait}
                      alt={stud.name}
                      loading="lazy"
                      className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div>
                    <h4 className="font-display text-base sm:text-lg font-bold text-[#F4F7FF] group-hover:text-[#E9BD68] transition-colors">
                      {stud.name}
                    </h4>
                    <p className="text-xs text-[#B8C9E2] mt-1 leading-snug font-medium">
                      {stud.role}
                    </p>
                  </div>
                </div>

                <div className="w-full pt-3 border-t border-[#E9BD68]/20 flex items-center justify-between text-xs text-[#E9BD68] font-semibold">
                  <span>{lang === 'kk' ? 'Галереяны ашу' : 'Открыть галерею'}</span>
                  <Eye className="w-4 h-4 transition-transform group-hover:scale-110" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Part 2: Международные победы */}
        <div className="relative rounded-2xl glass-card-gold p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-5 border border-[#E9BD68]/60 shadow-[0_18px_45px_-15px_rgba(233,189,104,0.28)]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#E9BD68] via-[#FFE3A1] to-transparent"
          />
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-[#E9BD68]/20 border border-[#E9BD68]/60 text-[#E9BD68] flex items-center justify-center shrink-0 shadow-[0_0_25px_rgba(233,189,104,0.35)]">
              <Award className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#E9BD68]">
                {lang === 'kk' ? 'Халықаралық арена' : 'Мировое признание'}
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF] mt-0.5">
                {lang === 'kk' ? 'Халықаралық жеңістер' : 'Международные победы'}
              </h3>
              <p className="text-xs sm:text-sm text-[#B8C9E2] mt-1">
                {lang === 'kk' ? 'Қытай Халық Республикасындағы World Vocational College Skills Competition алтын медальдары (Шрейдер Марк пен Иманкулов Богдан)' : 'Золотые медали Шрейдера Марка и Иманкулова Богдана на международном конкурсе в КНР (Сиань)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveCardModal('s8_intl')}
            className="px-6 py-3 rounded-xl btn-tech-primary text-xs sm:text-sm font-semibold shrink-0 inline-flex items-center gap-2"
          >
            <Trophy className="w-4 h-4 text-[#FFE3A1]" />
            <span>{lang === 'kk' ? 'Материалдарды ашу' : 'Открыть материалы'}</span>
          </button>
        </div>

        {/* Part 3: Две основные интерактивные карточки */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Летопись нашей группы */}
          <div className="relative rounded-[26px] glass-card p-6 sm:p-7 flex flex-col justify-between gap-6 border border-[#00D9FF]/40 shadow-[0_20px_50px_-16px_rgba(2,6,20,0.85)] group hover:border-[#00D9FF]/75 transition-all">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#00D9FF] via-[#8957F5] to-transparent"
            />
            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#00D9FF]/16 border border-[#00D9FF]/45 text-[#00D9FF] flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(0,217,255,0.3)]">
                  <MonitorPlay className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#F4F7FF]">
                    {lang === 'kk' ? 'Тобымыздың жылнамасы' : 'Летопись нашей группы'}
                  </h3>
                  <p className="text-xs text-[#00D9FF] font-medium">
                    {lang === 'kk' ? 'Студенттік өмірдің жарқын сәттері' : 'Яркие моменты студенческой жизни'}
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#B8C9E2] leading-relaxed">
                Фотографии учебных занятий, видеозаписи открытых уроков, агитационные ролики, общественная деятельность, мероприятия колледжа, хакатоны, WorldSkills и поездки.
              </p>
            </div>

            <div className="pt-4 border-t border-[#00D9FF]/20 flex items-center justify-between">
              <span className="text-xs font-mono-num text-[#B8C9E2]">
                {media.filter(m => m.category === 'photo' || m.category === 'award').length + documents.filter(d => d.sectionId === 8 && d.description?.includes('[s8_chronicle]')).length} материалов
              </span>
              <button
                type="button"
                onClick={() => setActiveCardModal('s8_chronicle')}
                className="px-5 py-2.5 rounded-xl btn-tech-glass text-xs font-semibold text-[#00D9FF] inline-flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                <span>{lang === 'kk' ? 'Галереяны ашу' : 'Открыть галерею'}</span>
              </button>
            </div>
          </div>

          {/* Card 2: Копилка достижений */}
          <div className="relative rounded-[26px] glass-card-gold p-6 sm:p-7 flex flex-col justify-between gap-6 border border-[#E9BD68]/50 shadow-[0_20px_50px_-16px_rgba(233,189,104,0.28)] group hover:border-[#E9BD68] transition-all">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#E9BD68] via-[#00D9FF] to-transparent"
            />
            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#E9BD68]/18 border border-[#E9BD68]/50 text-[#E9BD68] flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(233,189,104,0.3)]">
                  <Medal className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#F4F7FF]">
                    {lang === 'kk' ? 'Жетістіктер қоржыны' : 'Копилка достижений'}
                  </h3>
                  <p className="text-xs text-[#E9BD68] font-medium">
                    {lang === 'kk' ? 'Жеңістеріміз бен жетістіктеріміз' : 'Наши победы и признание'}
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#B8C9E2] leading-relaxed">
                Дипломы студентов, грамоты, благодарственные письма, сертификаты, коллективные достижения и награждения ко Дню студента.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E9BD68]/20 flex items-center justify-between">
              <span className="text-xs font-mono-num text-[#FFE3A1]">
                {media.length + documents.filter(d => d.sectionId === 8 && d.description?.includes('[s8_achievements]')).length} документов
              </span>
              <button
                type="button"
                onClick={() => setActiveCardModal('s8_achievements')}
                className="px-5 py-2.5 rounded-xl btn-tech-primary text-xs font-semibold inline-flex items-center gap-2"
              >
                <Eye className="w-4 h-4 text-[#FFE3A1]" />
                <span>{lang === 'kk' ? 'Қоржынды ашу' : 'Открыть копилку'}</span>
              </button>
            </div>
          </div>
        </div>

        {activeStudentModal && (
          <StudentCardModal
            studentKey={activeStudentModal}
            studentName={studentsList.find((s) => s.key === activeStudentModal)?.name || ''}
            studentRole={studentsList.find((s) => s.key === activeStudentModal)?.role || ''}
            defaultBuiltInIds={studentsList.find((s) => s.key === activeStudentModal)?.defaultBuiltInIds || []}
            mediaById={mediaById}
            documents={documents || []}
            isEditMode={Boolean(isEditMode)}
            onClose={() => setActiveStudentModal(null)}
            onUploadFiles={onUploadFiles}
            onUpdateDocument={onUpdateDocument}
            onDeleteDocument={onDeleteDocument}
            onReplaceDocument={onReplaceDocument}
            onDownloadDocument={onDownloadDocument}
            onOpenDocViewer={onOpenMedia}
          />
        )}

        {activeCardModal && (
          <Section8CardModal
            cardKey={activeCardModal}
            cardTitle={
              activeCardModal === 's8_intl'
                ? 'Международные победы (КНР, Сиань)'
                : activeCardModal === 's8_chronicle'
                ? 'Летопись нашей группы — Медиагалерея'
                : 'Копилка достижений и наград'
            }
            defaultBuiltInIds={
              activeCardModal === 's8_intl'
                ? ['builtin-09-china-gold']
                : activeCardModal === 's8_chronicle'
                ? ['builtin-08-pride-photo']
                : ['builtin-09-sara-1', 'builtin-09-sara-2', 'builtin-09-sara-3', 'builtin-09-sara-4', 'builtin-09-bogdan-top100']
            }
            mediaById={mediaById}
            documents={documents || []}
            isEditMode={Boolean(isEditMode)}
            onClose={() => setActiveCardModal(null)}
            onUploadFiles={onUploadFiles}
            onUpdateDocument={onUpdateDocument}
            onDeleteDocument={onDeleteDocument}
            onReplaceDocument={onReplaceDocument}
            onDownloadDocument={onDownloadDocument}
            onOpenDocViewer={onOpenMedia}
          />
        )}
      </div>
    );
  }

  return null;
}
