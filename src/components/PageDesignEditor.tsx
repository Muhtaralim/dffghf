import { ChangeEvent, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Download,
  Eye,
  Layout,
  Palette,
  RotateCcw,
  Sliders,
  Type,
  Upload,
  X,
} from 'lucide-react';
import { CuratorProfileData } from '../data/portfolioData';
import {
  CardRadiusChoice,
  DEFAULT_DESIGN_SETTINGS,
  DESIGN_PRESETS,
  DesignFontChoice,
  PortraitFrameStyle,
  SiteDesignSettings,
} from '../lib/designSettings';
import { AppLang } from '../lib/i18n';

interface PageDesignEditorProps {
  open: boolean;
  lang: AppLang;
  settings: SiteDesignSettings;
  profile: CuratorProfileData;
  onChangeSettings: (next: SiteDesignSettings) => void;
  onResetSettings: () => void;
  onQuickUpdateProfile: (patch: Partial<CuratorProfileData>) => void;
  onClose: () => void;
}

type EditorTab = 'colors' | 'content' | 'layout';

export function PageDesignEditor({
  open,
  lang,
  settings,
  profile,
  onChangeSettings,
  onResetSettings,
  onQuickUpdateProfile,
  onClose,
}: PageDesignEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('colors');
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isKk = lang === 'kk';

  const patch = (partial: Partial<SiteDesignSettings>) => {
    onChangeSettings({ ...settings, ...partial });
  };

  const handleExportTheme = () => {
    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio-design-theme.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportTheme = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<SiteDesignSettings>;
      onChangeSettings({ ...DEFAULT_DESIGN_SETTINGS, ...parsed });
      setImportNotice(isKk ? 'Дизайн баптаулары жүктелді' : 'Настройки дизайна загружены');
    } catch {
      setImportNotice(isKk ? 'Файлды оқу мүмкін болмады' : 'Не удалось прочитать JSON-файл');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
      window.setTimeout(() => setImportNotice(null), 3000);
    }
  };

  const tabs: Array<{ id: EditorTab; label: string; icon: typeof Palette }> = [
    { id: 'colors', label: isKk ? 'Түстер' : 'Цвета', icon: Palette },
    { id: 'content', label: isKk ? 'Бет және мәтін' : 'Страница', icon: Type },
    { id: 'layout', label: isKk ? 'Макет' : 'Макет', icon: Layout },
  ];

  const visibilityItems: Array<{
    key: keyof Pick<
      SiteDesignSettings,
      | 'showPortrait'
      | 'showKpiCard'
      | 'showHologramScene'
      | 'showSectionsDock'
      | 'showCreedQuote'
      | 'showAnimatedBackdrop'
      | 'showCodeSymbols'
    >;
    label: string;
  }> = [
    { key: 'showPortrait', label: isKk ? 'Куратор портреті' : 'Портрет куратора' },
    { key: 'showKpiCard', label: isKk ? 'Көрсеткіштер панелі (KPI)' : 'Панель показателей (KPI)' },
    { key: 'showHologramScene', label: isKk ? 'Глобус және </> ноутбук' : 'Глобус и ноутбук </>' },
    { key: 'showSectionsDock', label: isKk ? '10 бөлім панелі' : 'Нижняя панель разделов' },
    { key: 'showCreedQuote', label: isKk ? 'Төменгі ұстаным (дәйексөз)' : 'Цитата / кредо внизу' },
    { key: 'showAnimatedBackdrop', label: isKk ? 'Анимациялы фон және толқындар' : 'Анимированный фон и волны' },
    { key: 'showCodeSymbols', label: isKk ? 'Фондағы код белгілері (</>)' : 'Символы кода на фоне (</>)' },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          role="dialog"
          aria-modal="false"
          aria-label={isKk ? 'Бет және дизайн редакторы' : 'Редактор страниц и дизайна'}
          initial={{ x: '100%', opacity: 0.9 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0.9 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="fixed top-14 right-0 bottom-0 z-50 w-full max-w-[376px] bg-[#06132E]/96 backdrop-blur-2xl border-l border-[#38BDF8]/35 shadow-[-20px_0_60px_rgba(2,6,20,0.85)] flex flex-col text-[#F8FAFF] no-print"
        >
          {/* Editor Header */}
          <div className="px-4 py-3.5 border-b border-[#38BDF8]/20 bg-[#081A3D]/85 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#06B6D4]/25 to-[#A855F7]/25 border border-[#38BDF8]/40 flex items-center justify-center shrink-0">
                <Sliders className="w-4 h-4 text-[#22D3EE]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[#FFFFFF] leading-tight truncate">
                  {isKk ? 'Дизайн редакторы' : 'Редактор дизайна'}
                </h2>
                <p className="text-[11px] text-[#B9CDE8] truncate">
                  {isKk ? 'Өзгерістер бірден көрінеді' : 'Изменения применяются сразу'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={isKk ? 'Редакторды жабу' : 'Закрыть редактор'}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#B9CDE8] hover:text-[#FFFFFF] hover:bg-white/10 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Segmented Tabs */}
          <div className="px-4 py-2.5 border-b border-[#38BDF8]/16 bg-[#040D24]/70 shrink-0">
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#071636] border border-[#38BDF8]/20">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                      active
                        ? 'bg-gradient-to-r from-[#06B6D4]/30 to-[#8B5CF6]/35 text-[#FFFFFF] border border-[#38BDF8]/50 shadow-[0_0_12px_rgba(34,211,238,0.22)]'
                        : 'text-[#B9CDE8] hover:text-[#FFFFFF] border border-transparent'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Controls Body */}
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-5">
            {importNotice && (
              <div
                role="status"
                className="px-3 py-2 rounded-lg bg-[#0C2B5E]/80 border border-[#22D3EE]/50 text-xs text-[#E0F2FE]"
              >
                {importNotice}
              </div>
            )}

            {/* ================= TAB 1: COLORS & COLOR GRADING ================= */}
            {activeTab === 'colors' && (
              <>
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-[#E0F2FE]">
                    {isKk ? 'Дайын түс схемалары' : 'Готовые цветовые темы'}
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {DESIGN_PRESETS.map((preset) => {
                      const isSelected = settings.presetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            patch({
                              presetId: preset.id,
                              canvasBg: preset.canvasBg,
                              accentPrimary: preset.accentPrimary,
                              accentSecondary: preset.accentSecondary,
                              portraitFrame: preset.portraitFrame,
                            })
                          }
                          className={`w-full px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-all ${
                            isSelected
                              ? 'bg-[#0D2757]/90 border-[#22D3EE]/75 shadow-[0_0_16px_-4px_rgba(34,211,238,0.45)]'
                              : 'bg-[#081A3D]/65 border-[#38BDF8]/18 hover:border-[#38BDF8]/45'
                          }`}
                        >
                          <span className="text-xs font-semibold text-[#F8FAFF]">
                            {isKk ? preset.nameKk : preset.nameRu}
                          </span>
                          <span className="inline-flex items-center gap-1.5 shrink-0" aria-hidden="true">
                            <span
                              className="w-4 h-4 rounded-full border border-white/25"
                              style={{ backgroundColor: preset.canvasBg }}
                            />
                            <span
                              className="w-4 h-4 rounded-full border border-white/25"
                              style={{ backgroundColor: preset.accentPrimary }}
                            />
                            <span
                              className="w-4 h-4 rounded-full border border-white/25"
                              style={{ backgroundColor: preset.accentSecondary }}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Color Pickers */}
                <div className="space-y-2.5 pt-3 border-t border-[#38BDF8]/15">
                  <div className="text-xs font-semibold text-[#E0F2FE]">
                    {isKk ? 'Жеке түстерді таңдау' : 'Свои цвета'}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      {
                        key: 'canvasBg' as const,
                        label: isKk ? 'Фон' : 'Фон',
                        value: settings.canvasBg,
                      },
                      {
                        key: 'accentPrimary' as const,
                        label: isKk ? 'Негізгі' : 'Акцент 1',
                        value: settings.accentPrimary,
                      },
                      {
                        key: 'accentSecondary' as const,
                        label: isKk ? 'Қосымша' : 'Акцент 2',
                        value: settings.accentSecondary,
                      },
                    ].map((item) => (
                      <label
                        key={item.key}
                        className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-[#081A3D]/75 border border-[#38BDF8]/20 hover:border-[#38BDF8]/50 cursor-pointer transition-colors"
                      >
                        <input
                          type="color"
                          value={item.value}
                          onChange={(e) =>
                            patch({ presetId: 'custom', [item.key]: e.target.value })
                          }
                          className="w-8 h-8 rounded-lg border-0 bg-transparent cursor-pointer"
                        />
                        <span className="text-[11px] font-medium text-[#C7DAFA]">{item.label}</span>
                        <span className="font-mono-num text-[10px] text-[#7DD3FC]">
                          {item.value.toUpperCase()}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Live Color Grading & Glass Sliders */}
                <div className="space-y-3.5 pt-3 border-t border-[#38BDF8]/15">
                  <div className="text-xs font-semibold text-[#E0F2FE]">
                    {isKk ? 'Түс коррекциясы және әйнек' : 'Цветокоррекция и стекло'}
                  </div>

                  {[
                    {
                      key: 'brightness' as const,
                      label: isKk ? 'Жарықтық' : 'Яркость',
                      min: 85,
                      max: 115,
                      unit: '%',
                    },
                    {
                      key: 'contrast' as const,
                      label: isKk ? 'Контраст' : 'Контраст',
                      min: 90,
                      max: 115,
                      unit: '%',
                    },
                    {
                      key: 'saturation' as const,
                      label: isKk ? 'Қанықтық' : 'Насыщенность',
                      min: 70,
                      max: 140,
                      unit: '%',
                    },
                    {
                      key: 'glassOpacity' as const,
                      label: isKk ? 'Әйнек тығыздығы' : 'Плотность стекла',
                      min: 40,
                      max: 92,
                      unit: '%',
                    },
                    {
                      key: 'glowIntensity' as const,
                      label: isKk ? 'Жарқырау күші' : 'Яркость свечения',
                      min: 0,
                      max: 140,
                      unit: '%',
                    },
                  ].map((slider) => (
                    <label key={slider.key} className="block space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#C7DAFA]">{slider.label}</span>
                        <span className="font-mono-num text-[#67E8F9] font-semibold">
                          {settings[slider.key]}
                          {slider.unit}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={slider.min}
                        max={slider.max}
                        value={settings[slider.key]}
                        onChange={(e) => patch({ [slider.key]: Number(e.target.value) })}
                        className="w-full accent-[#22D3EE] cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              </>
            )}

            {/* ================= TAB 2: PAGE CONTENT & VISIBILITY ================= */}
            {activeTab === 'content' && (
              <>
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-[#E0F2FE]">
                    {isKk ? 'Басты бет мәтіндері' : 'Тексты главной страницы'}
                  </div>

                  <label className="block space-y-1">
                    <span className="text-[11px] text-[#B9CDE8]">
                      {isKk ? 'Басты тақырып' : 'Главный заголовок'}
                    </span>
                    <input
                      type="text"
                      value={settings.customCoverHeading}
                      onChange={(e) => patch({ customCoverHeading: e.target.value })}
                      placeholder="ПОРТФОЛИО"
                      className="w-full px-3 py-2 rounded-xl bg-[#081A3D] border border-[#38BDF8]/25 text-xs text-[#FFFFFF] placeholder:text-[#B9CDE8]/50 focus:outline-none focus:border-[#22D3EE]"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] text-[#B9CDE8]">
                      {isKk ? 'Таспадағы тақырыпша' : 'Текст на цветной ленте'}
                    </span>
                    <input
                      type="text"
                      value={profile.contestTitle}
                      onChange={(e) => onQuickUpdateProfile({ contestTitle: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#081A3D] border border-[#38BDF8]/25 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#22D3EE]"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[11px] text-[#B9CDE8]">
                      {isKk ? 'Куратордың аты-жөні' : 'ФИО куратора'}
                    </span>
                    <input
                      type="text"
                      value={profile.fullName}
                      onChange={(e) => onQuickUpdateProfile({ fullName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#081A3D] border border-[#38BDF8]/25 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#22D3EE]"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="block space-y-1">
                      <span className="text-[11px] text-[#B9CDE8]">
                        {isKk ? 'Лауазымы' : 'Специализация'}
                      </span>
                      <input
                        type="text"
                        value={settings.customRoleSubtitle}
                        onChange={(e) => patch({ customRoleSubtitle: e.target.value })}
                        placeholder={isKk ? 'Арнайы пәндер оқытушысы' : 'Преподаватель специальных дисциплин'}
                        className="w-full px-2.5 py-2 rounded-xl bg-[#081A3D] border border-[#38BDF8]/25 text-xs text-[#FFFFFF] placeholder:text-[#B9CDE8]/50 focus:outline-none focus:border-[#22D3EE]"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-[11px] text-[#B9CDE8]">
                        {isKk ? 'Топ' : 'Группа'}
                      </span>
                      <input
                        type="text"
                        value={profile.groupName}
                        onChange={(e) => onQuickUpdateProfile({ groupName: e.target.value })}
                        className="w-full px-2.5 py-2 rounded-xl bg-[#081A3D] border border-[#38BDF8]/25 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#22D3EE]"
                      />
                    </label>
                  </div>

                  <label className="block space-y-1">
                    <span className="text-[11px] text-[#B9CDE8]">
                      {isKk ? 'Төменгі ұстаным (кредо)' : 'Цитата / кредо внизу'}
                    </span>
                    <textarea
                      rows={2}
                      value={settings.customCreedQuote}
                      onChange={(e) => patch({ customCreedQuote: e.target.value })}
                      placeholder={
                        isKk
                          ? 'Мен үшін куратор болу — әрбір студентке тәлімгер болу...'
                          : 'Быть куратором — значит быть для каждого студента наставником...'
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#081A3D] border border-[#38BDF8]/25 text-xs text-[#FFFFFF] placeholder:text-[#B9CDE8]/50 focus:outline-none focus:border-[#22D3EE] resize-none"
                    />
                  </label>
                </div>

                {/* Section Visibility Toggles */}
                <div className="space-y-2 pt-3 border-t border-[#38BDF8]/15">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#E0F2FE]">
                    <Eye className="w-3.5 h-3.5 text-[#22D3EE]" aria-hidden="true" />
                    <span>{isKk ? 'Бет блоктарын басқару' : 'Блоки на странице'}</span>
                  </div>

                  <div className="space-y-1.5">
                    {visibilityItems.map((item) => {
                      const checked = settings[item.key];
                      return (
                        <button
                          key={item.key}
                          type="button"
                          role="switch"
                          aria-checked={checked}
                          onClick={() => patch({ [item.key]: !checked })}
                          className="w-full px-3 py-2 rounded-xl bg-[#081A3D]/70 hover:bg-[#0D2554]/80 border border-[#38BDF8]/18 flex items-center justify-between gap-3 text-left transition-colors"
                        >
                          <span className="text-xs text-[#E0F2FE]">{item.label}</span>
                          <span
                            className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                              checked
                                ? 'bg-gradient-to-r from-[#06B6D4] to-[#8B5CF6] justify-end'
                                : 'bg-[#172B52] justify-start'
                            }`}
                          >
                            <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* ================= TAB 3: LAYOUT, TYPOGRAPHY & SCALE ================= */}
            {activeTab === 'layout' && (
              <>
                {/* Interface Scale Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#E0F2FE]">
                      {isKk ? 'Бет масштабы' : 'Масштаб интерфейса'}
                    </span>
                    <span className="font-mono-num text-[#67E8F9] font-semibold">
                      {settings.uiScale}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={85}
                    max={110}
                    step={5}
                    value={settings.uiScale}
                    onChange={(e) => patch({ uiScale: Number(e.target.value) })}
                    className="w-full accent-[#22D3EE] cursor-pointer"
                  />
                  <div className="flex justify-between font-mono-num text-[10px] text-[#B9CDE8]/75">
                    <span>85%</span>
                    <span>100%</span>
                    <span>110%</span>
                  </div>
                </div>

                {/* Heading Font Selector */}
                <div className="space-y-2 pt-3 border-t border-[#38BDF8]/15">
                  <div className="text-xs font-semibold text-[#E0F2FE]">
                    {isKk ? 'Тақырып қаріпі' : 'Шрифт заголовков'}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'sans', label: 'Sans' },
                        { id: 'serif', label: 'Serif' },
                        { id: 'mono', label: 'Mono' },
                      ] as Array<{ id: DesignFontChoice; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ headingFont: opt.id })}
                        className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          settings.headingFont === opt.id
                            ? 'bg-[#0D2B63] border-[#22D3EE]/75 text-[#FFFFFF]'
                            : 'bg-[#081A3D]/65 border-[#38BDF8]/18 text-[#C7DAFA] hover:text-[#FFFFFF]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Card Border Radius */}
                <div className="space-y-2 pt-3 border-t border-[#38BDF8]/15">
                  <div className="text-xs font-semibold text-[#E0F2FE]">
                    {isKk ? 'Карточка бұрыштары' : 'Скругление карточек'}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'sharp', label: isKk ? 'Тік' : 'Строгие' },
                        { id: 'medium', label: isKk ? 'Орташа' : 'Средние' },
                        { id: 'soft', label: isKk ? 'Жұмсақ' : 'Мягкие' },
                      ] as Array<{ id: CardRadiusChoice; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ cardRadius: opt.id })}
                        className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          settings.cardRadius === opt.id
                            ? 'bg-[#0D2B63] border-[#22D3EE]/75 text-[#FFFFFF]'
                            : 'bg-[#081A3D]/65 border-[#38BDF8]/18 text-[#C7DAFA] hover:text-[#FFFFFF]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Portrait Frame Style */}
                <div className="space-y-2 pt-3 border-t border-[#38BDF8]/15">
                  <div className="text-xs font-semibold text-[#E0F2FE]">
                    {isKk ? 'Портрет жиектемесі' : 'Стиль рамки портрета'}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'cyber', label: isKk ? 'Неон' : 'Неон' },
                        { id: 'gold', label: isKk ? 'Алтын' : 'Золото' },
                        { id: 'minimal', label: isKk ? 'Минимал' : 'Минимал' },
                      ] as Array<{ id: PortraitFrameStyle; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ portraitFrame: opt.id })}
                        className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          settings.portraitFrame === opt.id
                            ? 'bg-[#0D2B63] border-[#22D3EE]/75 text-[#FFFFFF]'
                            : 'bg-[#081A3D]/65 border-[#38BDF8]/18 text-[#C7DAFA] hover:text-[#FFFFFF]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dock Grid Density */}
                <div className="space-y-2 pt-3 border-t border-[#38BDF8]/15">
                  <div className="text-xs font-semibold text-[#E0F2FE]">
                    {isKk ? 'Бөлімдер панелінің торы' : 'Сетка панели разделов'}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { cols: 5 as const, label: isKk ? '5 баған (2×5)' : '5 в ряд (2×5)' },
                      { cols: 10 as const, label: isKk ? '10 баған (1 қатар)' : '10 в ряд (1 строка)' },
                    ].map((opt) => (
                      <button
                        key={opt.cols}
                        type="button"
                        onClick={() => patch({ dockColumns: opt.cols })}
                        className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          settings.dockColumns === opt.cols
                            ? 'bg-[#0D2B63] border-[#22D3EE]/75 text-[#FFFFFF]'
                            : 'bg-[#081A3D]/65 border-[#38BDF8]/18 text-[#C7DAFA] hover:text-[#FFFFFF]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Element & Window Positions */}
                <div className="space-y-3 pt-3 border-t border-[#38BDF8]/15">
                  <div className="text-xs font-semibold text-[#E0F2FE]">
                    {isKk ? 'Элементтер мен терезелердің орналасуы' : 'Положение элементов и окон'}
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] text-[#B9CDE8] block">
                      {isKk ? 'Портрет орны' : 'Положение портрета'}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'left' as const, label: isKk ? 'Сол жақта' : 'Слева' },
                        { id: 'right' as const, label: isKk ? 'Оң жақта' : 'Справа' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => patch({ portraitSide: opt.id })}
                          className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                            settings.portraitSide === opt.id
                              ? 'bg-[#0D2B63] border-[#22D3EE]/75 text-[#FFFFFF]'
                              : 'bg-[#081A3D]/65 border-[#38BDF8]/18 text-[#C7DAFA]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] text-[#B9CDE8] block">
                      {isKk ? 'KPI статистика орны' : 'Положение KPI панели'}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'right' as const, label: isKk ? 'Оң жақта' : 'Справа' },
                        { id: 'left' as const, label: isKk ? 'Сол жақта' : 'Слева' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => patch({ kpiPosition: opt.id })}
                          className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                            settings.kpiPosition === opt.id
                              ? 'bg-[#0D2B63] border-[#22D3EE]/75 text-[#FFFFFF]'
                              : 'bg-[#081A3D]/65 border-[#38BDF8]/18 text-[#C7DAFA]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Editor Footer Actions: Export / Import / Reset */}
          <div className="px-4 py-3 border-t border-[#38BDF8]/20 bg-[#040D24]/88 space-y-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleImportTheme(e)}
              className="hidden"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExportTheme}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl btn-tech-glass text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5 text-[#22D3EE]" aria-hidden="true" />
                <span>{isKk ? 'Экспорт' : 'Экспорт'}</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl btn-tech-glass text-xs font-semibold"
              >
                <Upload className="w-3.5 h-3.5 text-[#C084FC]" aria-hidden="true" />
                <span>{isKk ? 'Импорт' : 'Импорт'}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={onResetSettings}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0A1F47]/80 hover:bg-[#132E63] border border-[#38BDF8]/22 text-xs font-semibold text-[#C7DAFA] hover:text-[#FFFFFF] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#67E8F9]" aria-hidden="true" />
              <span>{isKk ? 'Бастапқы дизайнға қайтару' : 'Сбросить дизайн по умолчанию'}</span>
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
