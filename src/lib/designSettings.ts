export type DesignFontChoice = 'sans' | 'serif' | 'mono';
export type CardRadiusChoice = 'sharp' | 'medium' | 'soft';
export type PortraitFrameStyle = 'cyber' | 'gold' | 'minimal';

export interface SiteDesignSettings {
  presetId: string;
  canvasBg: string;
  accentPrimary: string;
  accentSecondary: string;
  brightness: number; // 85..115
  contrast: number; // 90..115
  saturation: number; // 75..135
  glassOpacity: number; // 40..92
  glowIntensity: number; // 0..140
  uiScale: number; // 85..110
  headingFont: DesignFontChoice;
  cardRadius: CardRadiusChoice;
  portraitFrame: PortraitFrameStyle;
  dockColumns: 5 | 10;
  // Cover text overrides (empty = use default/localized profile text)
  customCoverHeading: string;
  customRoleSubtitle: string;
  customCreedQuote: string;
  // Visibility toggles
  showPortrait: boolean;
  showKpiCard: boolean;
  showHologramScene: boolean;
  showSectionsDock: boolean;
  showCreedQuote: boolean;
  showAnimatedBackdrop: boolean;
  showCodeSymbols: boolean;
  portraitSide: 'left' | 'right';
  kpiPosition: 'right' | 'left';
  heroAlign: 'left' | 'center';
}

export interface DesignPreset {
  id: string;
  nameRu: string;
  nameKk: string;
  canvasBg: string;
  accentPrimary: string;
  accentSecondary: string;
  portraitFrame: PortraitFrameStyle;
}

export const DESIGN_PRESETS: DesignPreset[] = [
  {
    id: 'cyber-sapphire',
    nameRu: 'Кибер-сапфир',
    nameKk: 'Кибер-сапфир',
    canvasBg: '#040B1E',
    accentPrimary: '#00E5FF',
    accentSecondary: '#A855F7',
    portraitFrame: 'cyber',
  },
  {
    id: 'emerald-code',
    nameRu: 'Изумрудный код',
    nameKk: 'Зүмірет код',
    canvasBg: '#031517',
    accentPrimary: '#10B981',
    accentSecondary: '#22D3EE',
    portraitFrame: 'cyber',
  },
  {
    id: 'royal-gold',
    nameRu: 'Академическое золото',
    nameKk: 'Академиялық алтын',
    canvasBg: '#060E24',
    accentPrimary: '#E9BD68',
    accentSecondary: '#3B82F6',
    portraitFrame: 'gold',
  },
  {
    id: 'neon-amethyst',
    nameRu: 'Неоновый аметист',
    nameKk: 'Неон аметист',
    canvasBg: '#0E0622',
    accentPrimary: '#EC4899',
    accentSecondary: '#8B5CF6',
    portraitFrame: 'cyber',
  },
  {
    id: 'arctic-cobalt',
    nameRu: 'Арктический кобальт',
    nameKk: 'Арктикалық кобальт',
    canvasBg: '#081833',
    accentPrimary: '#38BDF8',
    accentSecondary: '#6366F1',
    portraitFrame: 'minimal',
  },
];

export const DEFAULT_DESIGN_SETTINGS: SiteDesignSettings = {
  presetId: 'cyber-sapphire',
  canvasBg: '#040B1E',
  accentPrimary: '#00E5FF',
  accentSecondary: '#A855F7',
  brightness: 100,
  contrast: 100,
  saturation: 100,
  glassOpacity: 64,
  glowIntensity: 100,
  uiScale: 100,
  headingFont: 'sans',
  cardRadius: 'medium',
  portraitFrame: 'cyber',
  dockColumns: 5,
  customCoverHeading: '',
  customRoleSubtitle: '',
  customCreedQuote: '',
  showPortrait: true,
  showKpiCard: true,
  showHologramScene: true,
  showSectionsDock: true,
  showCreedQuote: false,
  showAnimatedBackdrop: true,
  showCodeSymbols: true,
  portraitSide: 'left',
  kpiPosition: 'right',
  heroAlign: 'left',
};

const DESIGN_STORAGE_KEY = 'portfolio_2026_site_design_v1';

export function loadDesignSettings(): SiteDesignSettings {
  try {
    const raw = window.localStorage.getItem(DESIGN_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DESIGN_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<SiteDesignSettings>;
    const normalizedDockColumns: 5 | 10 = parsed.dockColumns === 10 ? 10 : 5;
    return {
      ...DEFAULT_DESIGN_SETTINGS,
      ...parsed,
      dockColumns: normalizedDockColumns,
    };
  } catch {
    return { ...DEFAULT_DESIGN_SETTINGS };
  }
}

export function saveDesignSettings(settings: SiteDesignSettings): void {
  try {
    window.localStorage.setItem(DESIGN_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore restricted storage environments
  }
}

export function hexToRgbString(hex: string, fallback: string): string {
  const cleaned = (hex || '').trim().replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return fallback;
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

export function applyDesignSettingsToDom(settings: SiteDesignSettings): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const primaryRgb = hexToRgbString(settings.accentPrimary, '0, 229, 255');
  const secondaryRgb = hexToRgbString(settings.accentSecondary, '168, 85, 247');
  const canvasRgb = hexToRgbString(settings.canvasBg, '4, 11, 30');

  root.style.setProperty('--bg-canvas', settings.canvasBg);
  root.style.setProperty('--design-canvas-rgb', canvasRgb);
  root.style.setProperty('--design-accent-primary', settings.accentPrimary);
  root.style.setProperty('--design-accent-secondary', settings.accentSecondary);
  root.style.setProperty('--design-primary-rgb', primaryRgb);
  root.style.setProperty('--design-secondary-rgb', secondaryRgb);
  root.style.setProperty('--design-glass-alpha', (settings.glassOpacity / 100).toFixed(2));
  root.style.setProperty('--design-glow-factor', (settings.glowIntensity / 100).toFixed(2));
  root.style.setProperty('--design-brightness', `${settings.brightness}%`);
  root.style.setProperty('--design-contrast', `${settings.contrast}%`);
  root.style.setProperty('--design-saturate', `${settings.saturation}%`);

  const radiusPx =
    settings.cardRadius === 'sharp' ? '10px' : settings.cardRadius === 'soft' ? '26px' : '18px';
  root.style.setProperty('--design-card-radius', radiusPx);

  const headingFontStack =
    settings.headingFont === 'serif'
      ? '"Noto Serif", Georgia, serif'
      : settings.headingFont === 'mono'
      ? '"JetBrains Mono", ui-monospace, monospace'
      : '"Noto Sans", system-ui, -apple-system, sans-serif';
  root.style.setProperty('--design-heading-font', headingFontStack);

  // Smoothly scale root rem font-size so user can dial 85%-110% cleanly across any screen
  root.style.fontSize = `${(settings.uiScale / 100) * 16}px`;
}
