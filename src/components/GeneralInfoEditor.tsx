import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpenCheck,
  Building2,
  Calendar,
  Camera,
  Check,
  GraduationCap,
  Landmark,
  Pencil,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { CuratorProfileData, DEFAULT_CURATOR_PROFILE } from '../data/portfolioData';
import { CONCLUSION_CONTENT } from '../data/sectionContentData';
import { AppLang, SECTION_COPY_KK } from '../lib/i18n';
import { CuratorPortrait } from './CuratorPortrait';

interface GeneralInfoEditorProps {
  profile: CuratorProfileData;
  customPhotoBlob: Blob | null;
  isEditMode: boolean;
  lang?: AppLang;
  onSaveProfile: (next: CuratorProfileData) => Promise<void>;
  onSavePhoto: (blob: Blob | null) => Promise<void>;
}

export function GeneralInfoEditor({
  profile,
  customPhotoBlob,
  isEditMode,
  lang = 'ru',
  onSaveProfile,
  onSavePhoto,
}: GeneralInfoEditorProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<CuratorProfileData>(profile);
  const [valuesInput, setValuesInput] = useState(profile.values.join(', '));
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const isDirtyRef = useRef(false);
  const latestStateRef = useRef({ draft, valuesInput, onSaveProfile });

  useEffect(() => {
    latestStateRef.current = { draft, valuesInput, onSaveProfile };
  }, [draft, valuesInput, onSaveProfile]);

  useEffect(() => {
    if (!isEditMode) {
      setEditing(false);
    }
  }, [isEditMode]);

  useEffect(() => {
    if (!editing) {
      setDraft(profile);
      setValuesInput(profile.values.join(', '));
      isDirtyRef.current = false;
    }
  }, [profile, editing]);

  const buildProfilePayload = (d: CuratorProfileData, rawValues: string): CuratorProfileData => {
    const parsedValues = rawValues
      .split(/[,·•\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    return {
      ...d,
      values: parsedValues.length > 0 ? parsedValues : DEFAULT_CURATOR_PROFILE.values,
    };
  };

  useEffect(() => {
    if (!editing || !isDirtyRef.current) return;
    const timer = setTimeout(() => {
      isDirtyRef.current = false;
      void onSaveProfile(buildProfilePayload(draft, valuesInput));
    }, 550);

    return () => clearTimeout(timer);
  }, [draft, valuesInput, editing, onSaveProfile]);

  useEffect(() => {
    return () => {
      if (isDirtyRef.current) {
        isDirtyRef.current = false;
        const { draft: d, valuesInput: v, onSaveProfile: save } = latestStateRef.current;
        void save(buildProfilePayload(d, v));
      }
    };
  }, []);

  const customPhotoUrl = useMemo(() => {
    if (!customPhotoBlob) return null;
    return URL.createObjectURL(customPhotoBlob);
  }, [customPhotoBlob]);

  useEffect(() => {
    return () => {
      if (customPhotoUrl) URL.revokeObjectURL(customPhotoUrl);
    };
  }, [customPhotoUrl]);

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    void onSavePhoto(file);
    if (photoInputRef.current) photoInputRef.current.value = '';
  };

  const handleSave = async () => {
    if (isDirtyRef.current) {
      isDirtyRef.current = false;
      await onSaveProfile(buildProfilePayload(draft, valuesInput));
    }
    setEditing(false);
  };

  const sectionTitle =
    lang === 'kk' && SECTION_COPY_KK[1]
      ? SECTION_COPY_KK[1].title
      : 'Общие сведения о педагоге';

  const roleTitle =
    lang === 'kk' ? 'Арнайы пәндер оқытушысы' : 'Преподаватель специальных дисциплин';

  const creedText =
    lang === 'kk'
      ? 'Мен үшін куратор болу — әрбір студентке тәлімгер, дос және сенімді тірек болу.'
      : CONCLUSION_CONTENT.creed;

  return (
    <section
      aria-labelledby="general-info-heading"
      className="pb-10 mb-8 w-full"
    >
      {/* Section Header with Light-Golden Typography & Blue-Purple Gradient Glow Line */}
      <div className="mb-6 sm:mb-8 text-center">
        <h2
          id="general-info-heading"
          className="font-display font-bold text-[36px] sm:text-[40px] text-[#FDE68A] tracking-tight leading-tight drop-shadow-[0_2px_16px_rgba(233,189,104,0.35)]"
        >
          {sectionTitle}
        </h2>
        <div
          aria-hidden="true"
          className="mt-3 h-[2.5px] w-48 sm:w-64 mx-auto rounded-full bg-gradient-to-r from-[#00D9FF] via-[#8957F5] to-transparent shadow-[0_0_14px_rgba(0,217,255,0.45)]"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column (~30%): Curator Portrait */}
        <div className="lg:col-span-4 flex flex-col items-center pt-2 sm:pt-4">
          <div className="w-full max-w-[280px] sm:max-w-[310px] lg:max-w-[330px]">
            <CuratorPortrait
              variant="editorial"
              size="lg"
              customPhotoUrl={customPhotoUrl}
              curatorName={profile.fullName}
              groupName={profile.groupName}
              showCaption={false}
            />
          </div>

          {isEditMode && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 no-print">
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl btn-tech-glass text-xs font-semibold"
              >
                <Camera className="w-3.5 h-3.5 text-[#00D9FF]" aria-hidden="true" />
                <span>Заменить фото</span>
              </button>
              {customPhotoBlob && (
                <button
                  type="button"
                  onClick={() => void onSavePhoto(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#B8C9E2] hover:text-[#F4F7FF] hover:bg-white/10"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Вернуть исходное</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Column (~70%): Professional Profile & Table */}
        <div className="lg:col-span-8 space-y-6">
          {/* Name & Title Block directly above the table */}
          <div className="px-1 sm:px-2">
            <h3 className="font-display font-bold text-[28px] sm:text-[32px] text-[#FFFFFF] tracking-tight leading-tight">
              {profile.fullName}
            </h3>
            <p className="mt-2 font-display font-semibold text-[18px] sm:text-[20px] text-[#FDE68A] tracking-wide leading-snug drop-shadow-[0_2px_10px_rgba(233,189,104,0.3)]">
              {roleTitle}
            </p>
          </div>

          {isEditMode && !editing && (
            <div className="flex justify-end no-print">
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl btn-tech-glass text-xs font-semibold"
              >
                <Pencil className="w-3.5 h-3.5 text-[#00D9FF]" aria-hidden="true" />
                <span>Редактировать сведения</span>
              </button>
            </div>
          )}

          {editing ? (
            <div className="space-y-4 p-5 sm:p-6 rounded-2xl glass-card border border-[#00D9FF]/35">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#F4F7FF]">Редактирование сведений</h4>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  aria-label="Закрыть"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#B8C9E2] hover:text-[#F4F7FF] hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#B8C9E2] mb-1">ФИО</label>
                <input
                  type="text"
                  value={draft.fullName}
                  onChange={(e) => {
                    isDirtyRef.current = true;
                    setDraft({ ...draft, fullName: e.target.value });
                  }}
                  className="w-full px-3.5 py-2 text-sm bg-[#031126]/75 text-[#F4F7FF] rounded-xl border border-[#00D9FF]/25 focus:outline-none focus:border-[#00D9FF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#B8C9E2] mb-1">Группа</label>
                  <input
                    type="text"
                    value={draft.groupName}
                    onChange={(e) => {
                      isDirtyRef.current = true;
                      setDraft({ ...draft, groupName: e.target.value });
                    }}
                    className="w-full px-3.5 py-2 text-sm bg-[#031126]/75 text-[#F4F7FF] rounded-xl border border-[#00D9FF]/25 focus:outline-none focus:border-[#00D9FF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#B8C9E2] mb-1">Конкурс</label>
                  <input
                    type="text"
                    value={draft.contestTitle}
                    onChange={(e) => {
                      isDirtyRef.current = true;
                      setDraft({ ...draft, contestTitle: e.target.value });
                    }}
                    className="w-full px-3.5 py-2 text-sm bg-[#031126]/75 text-[#F4F7FF] rounded-xl border border-[#00D9FF]/25 focus:outline-none focus:border-[#00D9FF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#B8C9E2] mb-1">Образование</label>
                <textarea
                  rows={3}
                  value={draft.education}
                  onChange={(e) => {
                    isDirtyRef.current = true;
                    setDraft({ ...draft, education: e.target.value });
                  }}
                  className="w-full px-3.5 py-2 text-sm bg-[#031126]/75 text-[#F4F7FF] rounded-xl border border-[#00D9FF]/25 focus:outline-none focus:border-[#00D9FF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#B8C9E2] mb-1">
                    Педагогический стаж
                  </label>
                  <input
                    type="text"
                    value={draft.teachingExperience}
                    onChange={(e) => {
                      isDirtyRef.current = true;
                      setDraft({ ...draft, teachingExperience: e.target.value });
                    }}
                    className="w-full px-3.5 py-2 text-sm bg-[#031126]/75 text-[#F4F7FF] rounded-xl border border-[#00D9FF]/25 focus:outline-none focus:border-[#00D9FF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#B8C9E2] mb-1">
                    Стаж кураторской деятельности
                  </label>
                  <input
                    type="text"
                    value={draft.curatorialExperience}
                    onChange={(e) => {
                      isDirtyRef.current = true;
                      setDraft({ ...draft, curatorialExperience: e.target.value });
                    }}
                    className="w-full px-3.5 py-2 text-sm bg-[#031126]/75 text-[#F4F7FF] rounded-xl border border-[#00D9FF]/25 focus:outline-none focus:border-[#00D9FF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#B8C9E2] mb-1">
                  Профессиональные ценности (через запятую)
                </label>
                <input
                  type="text"
                  value={valuesInput}
                  onChange={(e) => {
                    isDirtyRef.current = true;
                    setValuesInput(e.target.value);
                  }}
                  className="w-full px-3.5 py-2 text-sm bg-[#031126]/75 text-[#F4F7FF] rounded-xl border border-[#00D9FF]/25 focus:outline-none focus:border-[#00D9FF]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <span className="text-[11px] text-[#B8C9E2]">
                  Изменения сохраняются автоматически
                </span>
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold btn-tech-primary rounded-xl"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Готово</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-[22px] glass-card border border-[#00D9FF]/30 shadow-[0_20px_50px_-14px_rgba(2,6,20,0.82),0_0_30px_-10px_rgba(0,217,255,0.25)]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#00D9FF] via-[#8957F5] to-[#E9BD68]"
              />
              <dl className="divide-y divide-[#00D9FF]/15">
                {[
                  {
                    icon: Calendar,
                    label: lang === 'kk' ? 'Туған күні:' : 'Дата рождения:',
                    value: '16 ноября 1981 года',
                    accent: false,
                  },
                  {
                    icon: Building2,
                    label: lang === 'kk' ? 'Жұмыс орны:' : 'Место работы:',
                    value: 'Жамбылский политехнический высший колледж',
                    accent: false,
                  },
                  {
                    icon: GraduationCap,
                    label: lang === 'kk' ? 'Білімі:' : 'Образование:',
                    value: 'высшее',
                    accent: false,
                  },
                  {
                    icon: Landmark,
                    label: lang === 'kk' ? 'Оқу орны:' : 'Учебное заведение:',
                    value: 'Университет «Аулие-Ата»',
                    accent: false,
                  },
                  {
                    icon: BookOpenCheck,
                    label: lang === 'kk' ? 'Диплом бойынша мамандығы:' : 'Специальность по диплому:',
                    value: '«Информационные системы (в экономике)»',
                    accent: false,
                  },
                  {
                    icon: Award,
                    label: lang === 'kk' ? 'Жалпы педагогикалық өтілі:' : 'Общий педагогический стаж:',
                    value: profile.teachingExperience.trim().replace(/\.$/, ''),
                    accent: true,
                  },
                  {
                    icon: Users,
                    label: lang === 'kk' ? 'Жетекшілік ететін тобы:' : 'Курируемая группа:',
                    value: profile.groupName.replace(/\.$/, ''),
                    accent: true,
                  },
                ].map(({ icon: RowIcon, label, value, accent }) => (
                  <div
                    key={label}
                    className="px-5 py-3 sm:py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline hover:bg-[#00D9FF]/[0.04] transition-colors"
                  >
                    <dt className="sm:col-span-5 flex items-center gap-3 text-sm sm:text-[17px] font-medium text-[#9EC0E6]">
                      <RowIcon className="w-4.5 h-4.5 text-[#00D9FF] shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </dt>
                    <dd
                      className={
                        accent
                          ? 'sm:col-span-7 text-base sm:text-[19px] font-semibold text-[#FFE3A1] pl-7 sm:pl-0 leading-relaxed'
                          : 'sm:col-span-7 text-base sm:text-[19px] font-normal sm:font-medium text-[#F4F7FF] pl-7 sm:pl-0 leading-relaxed'
                      }
                    >
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Pedagogical Creed: Full width below photo & table */}
      <div className="mt-6 sm:mt-8 w-full">
        <div className="relative p-5 sm:p-7 rounded-[22px] glass-card border border-[#E9BD68]/38 shadow-[0_22px_55px_-14px_rgba(2,6,20,0.85),0_0_36px_-10px_rgba(233,189,104,0.3)] overflow-hidden text-center">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#E9BD68] to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#00D9FF] to-transparent"
          />
          <blockquote className="font-display italic text-base sm:text-lg lg:text-[21px] font-medium text-[#FDE68A] leading-[1.45] tracking-wide drop-shadow-[0_2px_12px_rgba(233,189,104,0.28)] max-w-4xl mx-auto">
            «{creedText}»
          </blockquote>
        </div>
      </div>
    </section>
  );
}
