import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Camera,
  Check,
  FileText,
  GraduationCap,
  Pencil,
  Quote,
  RotateCcw,
  X,
} from 'lucide-react';
import { CuratorProfileData, DEFAULT_CURATOR_PROFILE } from '../data/portfolioData';
import { CuratorPortrait } from './CuratorPortrait';

interface GeneralInfoEditorProps {
  profile: CuratorProfileData;
  customPhotoBlob: Blob | null;
  isEditMode: boolean;
  onSaveProfile: (next: CuratorProfileData) => Promise<void>;
  onSavePhoto: (blob: Blob | null) => Promise<void>;
}

export function GeneralInfoEditor({
  profile,
  customPhotoBlob,
  isEditMode,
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

  return (
    <section
      aria-labelledby="general-info-heading"
      className="pb-10 mb-10 border-b border-[#00D9FF]/16"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left Column: Expressive Portrait in Digital Education Premium Frame */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="w-full max-w-[290px] sm:max-w-[330px] lg:max-w-[356px] py-3">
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
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 no-print">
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

        {/* Right Column: Digital Professional Profile */}
        <div className="lg:col-span-7">
          {isEditMode && !editing && (
            <div className="flex justify-end mb-4 no-print">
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
                <h2 id="general-info-heading" className="text-sm font-bold text-[#F4F7FF]">
                  Редактирование сведений
                </h2>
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
            <div className="space-y-6 relative">
              <div className="relative overflow-hidden p-5 sm:p-6 rounded-2xl glass-card">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#E9BD68]/80 via-[#00D9FF]/50 to-transparent"
                />
                {/* Subtle holographic </> laptop accent matching Ref 3 */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 140 96"
                  fill="none"
                  className="pointer-events-none hidden sm:block absolute top-2 right-3 w-32 h-22 opacity-25"
                >
                  <rect
                    x="22"
                    y="12"
                    width="96"
                    height="58"
                    rx="7"
                    stroke="#00D9FF"
                    strokeWidth="1.3"
                    fill="rgba(7,29,59,0.55)"
                  />
                  <path d="M10 76 H130" stroke="#E9BD68" strokeWidth="1.4" strokeLinecap="round" />
                  <path
                    d="M56 35 L46 41 L56 47 M84 35 L94 41 L84 47 M74 31 L66 51"
                    stroke="#00D9FF"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <div className="relative flex items-center gap-2 text-xs font-semibold text-[#00D9FF] mb-1.5">
                  <FileText className="w-4 h-4 text-[#E9BD68]" aria-hidden="true" />
                  <span>ФИО куратора</span>
                </div>
                <h2
                  id="general-info-heading"
                  className="relative font-display text-2xl sm:text-3xl font-bold text-[#F4F7FF]"
                >
                  {profile.fullName}
                </h2>
                <div
                  aria-hidden="true"
                  className="mt-3 mb-2.5 h-[2px] w-44 sm:w-64 rounded-full bg-gradient-to-r from-[#E9BD68] via-[#00D9FF] to-transparent"
                />
                <p className="relative text-sm text-[#B8C9E2]">
                  Куратор группы{' '}
                  <span className="font-mono-num font-semibold text-[#00D9FF]">
                    {profile.groupName}
                  </span>
                </p>
              </div>

              <div className="relative overflow-hidden p-5 sm:p-6 rounded-2xl glass-card">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#00D9FF]/65 via-[#8957F5]/35 to-transparent"
                />
                <h3 className="flex items-center gap-2 text-xs font-semibold text-[#00D9FF] mb-2">
                  <GraduationCap className="w-4 h-4 text-[#E9BD68]" aria-hidden="true" />
                  <span>Образование</span>
                </h3>
                <p className="text-base text-[#F4F7FF]/95 leading-relaxed">{profile.education}</p>
              </div>

              <div>
                <h3 className="flex items-center gap-2 text-xs font-semibold text-[#00D9FF] mb-3">
                  <Award className="w-4 h-4 text-[#E9BD68]" aria-hidden="true" />
                  <span>Стаж работы</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative overflow-hidden p-5 rounded-2xl glass-card border border-[#00D9FF]/24">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#00D9FF]/80 to-transparent"
                    />
                    <div className="text-xs text-[#B8C9E2]">Педагогический стаж</div>
                    <div className="font-mono-num text-2xl sm:text-3xl font-bold text-[#00D9FF] mt-1">
                      {profile.teachingExperience}
                    </div>
                  </div>
                  <div className="relative overflow-hidden p-5 rounded-2xl glass-card-gold">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#E9BD68]/85 to-transparent"
                    />
                    <div className="text-xs text-[#FFE3A1]/85">Стаж кураторской деятельности</div>
                    <div className="font-mono-num text-2xl sm:text-3xl font-bold text-[#E9BD68] mt-1">
                      {profile.curatorialExperience}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-6 rounded-2xl glass-card-gold relative overflow-hidden">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#E9BD68]/90 via-[#00D9FF]/45 to-transparent"
                />
                <div className="flex items-center gap-2 text-xs font-semibold text-[#E9BD68] mb-3">
                  <Quote className="w-4 h-4" aria-hidden="true" />
                  <span>Мои профессиональные ценности</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 text-base font-semibold text-[#F4F7FF]">
                  {profile.values.map((val, idx) => (
                    <span key={`${val}-${idx}`} className="inline-flex items-center gap-3.5">
                      <span>{val}</span>
                      {idx < profile.values.length - 1 && (
                        <span
                          className="w-1.5 h-1.5 rotate-45 bg-[#E9BD68] inline-block"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
