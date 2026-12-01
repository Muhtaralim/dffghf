import { FormEvent, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  HeartHandshake,
  Pencil,
  Plus,
  Quote,
  Trash2,
  X,
} from 'lucide-react';
import { AppLang, UI_TEXT } from '../lib/i18n';
import { PortfolioReviewRecord, ReviewAuthorRole } from '../lib/portfolioStorage';

interface ReviewsBookPageProps {
  reviews: PortfolioReviewRecord[];
  isEditMode: boolean;
  lang: AppLang;
  onGoContents: () => void;
  onSaveReview: (input: {
    id?: string;
    authorName: string;
    authorRole: ReviewAuthorRole;
    authorMeta: string;
    message: string;
    dateLabel: string;
  }) => Promise<void>;
  onDeleteReview: (id: string) => Promise<void>;
}

export function ReviewsBookPage({
  reviews,
  isEditMode,
  lang,
  onGoContents,
  onSaveReview,
  onDeleteReview,
}: ReviewsBookPageProps) {
  const t = UI_TEXT[lang];
  const [roleFilter, setRoleFilter] = useState<'all' | ReviewAuthorRole>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [authorName, setAuthorName] = useState('');
  const [authorRole, setAuthorRole] = useState<ReviewAuthorRole>('student');
  const [authorMeta, setAuthorMeta] = useState('');
  const [message, setMessage] = useState('');
  const [dateLabel, setDateLabel] = useState(() => new Date().getFullYear().toString());
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEditMode) {
      setShowForm(false);
      setEditingId(null);
    }
  }, [isEditMode]);

  const roleLabels: Record<ReviewAuthorRole, string> = {
    student: t.roleStudent,
    parent: t.roleParent,
    colleague: t.roleColleague,
  };

  const filtered = useMemo(() => {
    if (roleFilter === 'all') return reviews;
    return reviews.filter((r) => r.authorRole === roleFilter);
  }, [reviews, roleFilter]);

  const openNew = () => {
    setEditingId(null);
    setAuthorName('');
    setAuthorRole('student');
    setAuthorMeta('');
    setMessage('');
    setDateLabel(
      new Date().toLocaleDateString('ru-RU', {
        month: 'long',
        year: 'numeric',
      })
    );
    setShowForm(true);
  };

  const openEdit = (rev: PortfolioReviewRecord) => {
    setEditingId(rev.id);
    setAuthorName(rev.authorName);
    setAuthorRole(rev.authorRole);
    setAuthorMeta(rev.authorMeta);
    setMessage(rev.message);
    setDateLabel(rev.dateLabel);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !message.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onSaveReview({
        id: editingId || undefined,
        authorName: authorName.trim(),
        authorRole,
        authorMeta: authorMeta.trim(),
        message: message.trim(),
        dateLabel: dateLabel.trim() || '2026',
      });
      setShowForm(false);
      setEditingId(null);
      setAuthorName('');
      setAuthorMeta('');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="reviews-book-heading"
      className="relative min-h-[calc(100dvh-4rem)] py-6 sm:py-12"
    >
      <div className="relative max-w-5xl mx-auto px-4 sm:px-8 space-y-7">
        {/* Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoContents}
            aria-label={`Вернуться к странице: ${t.navContents}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl btn-tech-glass text-xs sm:text-sm font-semibold min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4 text-[#00D9FF]" aria-hidden="true" />
            <span>{t.navContents}</span>
          </button>

          {isEditMode && !showForm && (
            <button
              type="button"
              onClick={openNew}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl btn-tech-primary text-xs sm:text-sm font-semibold min-h-[40px]"
            >
              <Plus className="w-4 h-4 text-[#FFE3A1]" aria-hidden="true" />
              <span>{t.addReview}</span>
            </button>
          )}
        </div>

        {/* Hero Banner */}
        <div className="rounded-[24px] sm:rounded-[28px] bg-imperial-banner border border-[#8957F5]/38 text-[#F4F7FF] px-5 sm:px-10 py-7 sm:py-10 relative overflow-hidden shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)]">
          {/* Glowing Gratitude / Review Bubbles SVG Motif (Ref 2 inspiration) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 160 110"
            fill="none"
            className="pointer-events-none hidden md:block absolute right-6 top-1/2 -translate-y-1/2 w-36 h-24 opacity-35"
          >
            <rect
              x="24"
              y="18"
              width="84"
              height="52"
              rx="14"
              stroke="#B9A4FF"
              strokeWidth="1.5"
              fill="rgba(137,87,245,0.14)"
            />
            <path d="M44 70 L36 86 L58 70" stroke="#B9A4FF" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="52" cy="44" r="3" fill="#E9BD68" />
            <circle cx="66" cy="44" r="3" fill="#00D9FF" />
            <circle cx="80" cy="44" r="3" fill="#E9BD68" />
            <rect
              x="82"
              y="48"
              width="62"
              height="38"
              rx="10"
              stroke="#00D9FF"
              strokeWidth="1.3"
              fill="rgba(0,217,255,0.1)"
            />
            <path d="M96 63 H130 M96 72 H120" stroke="#F4F7FF" strokeOpacity="0.7" strokeWidth="1.4" strokeLinecap="round" />
          </svg>

          <div className="relative flex items-start sm:items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#8957F5]/20 border border-[#B9A4FF]/45 text-[#B9A4FF] flex items-center justify-center shrink-0 shadow-[0_0_24px_rgba(137,87,245,0.28)]">
              <HeartHandshake className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="max-w-2xl">
              <h1
                id="reviews-book-heading"
                className="font-display text-2xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-[#F4F7FF] via-[#F4F7FF] to-[#B9A4FF] bg-clip-text text-transparent"
              >
                {t.reviewsTitle}
              </h1>
              <p className="text-xs sm:text-sm text-[#B8C9E2] mt-1.5 leading-relaxed">
                {t.reviewsSubtitle}
              </p>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-gradient-to-r from-[#B9A4FF] via-[#00D9FF]/60 to-transparent"
          />
        </div>

        {/* Add / Edit Review Form (Edit Mode Only) */}
        {isEditMode && showForm && (
          <form
            onSubmit={handleSubmit}
            className="p-5 sm:p-6 rounded-2xl glass-panel space-y-4 no-print"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-[#F4F7FF]">
                {editingId ? 'Редактировать отзыв' : t.addReview}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Закрыть форму"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#B8C9E2] hover:text-[#F4F7FF] hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#B8C9E2] mb-1">
                  Имя автора *
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Например: Айгерим Нурланова"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#00D9FF]/22 bg-[#031126]/70 focus:bg-[#071D3B] text-[#F4F7FF] placeholder:text-[#B8C9E2]/55 focus:outline-none focus:border-[#00D9FF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B8C9E2] mb-1">
                  Кто оставил отзыв
                </label>
                <select
                  value={authorRole}
                  onChange={(e) => setAuthorRole(e.target.value as ReviewAuthorRole)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#00D9FF]/22 bg-[#071D3B] text-[#F4F7FF] focus:outline-none focus:border-[#00D9FF]"
                >
                  <option value="student" className="bg-[#071D3B] text-[#F4F7FF]">
                    {t.roleStudent}
                  </option>
                  <option value="parent" className="bg-[#071D3B] text-[#F4F7FF]">
                    {t.roleParent}
                  </option>
                  <option value="colleague" className="bg-[#071D3B] text-[#F4F7FF]">
                    {t.roleColleague}
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B8C9E2] mb-1">
                  Подпись / группа / должность
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={authorMeta}
                  onChange={(e) => setAuthorMeta(e.target.value)}
                  placeholder="Например: Студентка группы 4ПВТ-23-2"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#00D9FF]/22 bg-[#031126]/70 focus:bg-[#071D3B] text-[#F4F7FF] placeholder:text-[#B8C9E2]/55 focus:outline-none focus:border-[#00D9FF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#B8C9E2] mb-1">
                  Дата / год
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={dateLabel}
                  onChange={(e) => setDateLabel(e.target.value)}
                  placeholder="2026"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#00D9FF]/22 bg-[#031126]/70 focus:bg-[#071D3B] text-[#F4F7FF] placeholder:text-[#B8C9E2]/55 focus:outline-none focus:border-[#00D9FF]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#B8C9E2] mb-1">
                Текст отзыва или благодарности *
              </label>
              <textarea
                rows={4}
                required
                maxLength={3000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Введите слова благодарности, впечатления о работе куратора..."
                className="w-full px-3.5 py-3 text-sm rounded-xl border border-[#00D9FF]/22 bg-[#031126]/70 focus:bg-[#071D3B] text-[#F4F7FF] placeholder:text-[#B8C9E2]/55 focus:outline-none focus:border-[#00D9FF] resize-y"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#B8C9E2] hover:bg-white/10"
              >
                Отмена
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl btn-tech-primary text-xs sm:text-sm font-semibold disabled:opacity-50"
              >
                <Check className="w-4 h-4 text-[#FFE3A1]" aria-hidden="true" />
                <span>{submitting ? 'Сохранение...' : 'Сохранить'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Role Filter */}
        {reviews.length > 0 && (
          <div
            role="group"
            aria-label="Фильтр отзывов по автору"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#071D3B]/90 border border-[#00D9FF]/20 max-w-full overflow-x-auto no-scrollbar"
          >
            {(
              [
                ['all', t.reviewsAll],
                ['student', t.roleStudent],
                ['parent', t.roleParent],
                ['colleague', t.roleColleague],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setRoleFilter(key)}
                aria-pressed={roleFilter === key}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap min-h-[34px] border ${
                  roleFilter === key
                    ? 'bg-gradient-to-r from-[#3478F6]/90 to-[#00B8E6]/90 border-[#E9BD68]/50 text-[#F4F7FF] shadow-[0_0_16px_rgba(0,217,255,0.28)]'
                    : 'border-transparent text-[#B8C9E2] hover:text-[#F4F7FF]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Reviews Grid or Empty State */}
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center rounded-2xl glass-panel space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E9BD68]/15 border border-[#E9BD68]/35 text-[#E9BD68] flex items-center justify-center">
              <Quote className="w-7 h-7" aria-hidden="true" />
            </div>
            <p className="text-sm text-[#B8C9E2] max-w-md mx-auto leading-relaxed">
              {t.reviewsEmpty}
            </p>
            {isEditMode && !showForm && (
              <button
                type="button"
                onClick={openNew}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-tech-primary text-xs sm:text-sm font-semibold"
              >
                <Plus className="w-4 h-4 text-[#FFE3A1]" aria-hidden="true" />
                <span>{t.addReview}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((rev, idx) => (
              <motion.article
                key={rev.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: Math.min(idx * 0.04, 0.24) }}
                className="relative overflow-hidden p-6 rounded-2xl glass-card hover:border-[#E9BD68]/55 hover:shadow-[0_18px_40px_-14px_rgba(137,87,245,0.25)] transition-all flex flex-col justify-between gap-5"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#8957F5]/80 via-[#00D9FF]/45 to-[#E9BD68]/65"
                />
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00D9FF]">
                      <Quote className="w-3.5 h-3.5 text-[#E9BD68]" aria-hidden="true" />
                      <span>{roleLabels[rev.authorRole]}</span>
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="font-mono-num text-[11px] text-[#B8C9E2]">
                        {rev.dateLabel}
                      </span>
                      {isEditMode && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEdit(rev)}
                            aria-label={`Редактировать отзыв: ${rev.authorName}`}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#B8C9E2] hover:text-[#00D9FF] hover:bg-white/10 no-print"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDeleteReview(rev.id)}
                            aria-label={`Удалить отзыв: ${rev.authorName}`}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#B8C9E2] hover:text-rose-300 hover:bg-rose-500/15 no-print"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <div
                    aria-hidden="true"
                    className="font-display text-4xl leading-none text-[#E9BD68] drop-shadow-[0_2px_10px_rgba(233,189,104,0.3)] mb-1 select-none"
                  >
                    “
                  </div>
                  <p className="text-sm sm:text-[15px] italic text-[#F4F7FF]/95 leading-relaxed whitespace-pre-line">
                    {rev.message}
                  </p>
                </div>

                <div className="pt-3.5 border-t border-[#00D9FF]/16">
                  <div className="font-display text-base font-bold text-[#F4F7FF]">
                    {rev.authorName}
                  </div>
                  {rev.authorMeta && (
                    <div className="text-xs text-[#B8C9E2] mt-0.5">{rev.authorMeta}</div>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
