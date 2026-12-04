import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, X, Upload, Trash2, Film, Download, AlertTriangle } from 'lucide-react';
import { AppLang } from '../lib/i18n';

interface TeacherVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl: string | null;
  customVideoBlob: Blob | null;
  isEditMode: boolean;
  lang: AppLang;
  onSaveVideo: (blob: Blob | null) => Promise<void>;
}

export function TeacherVideoModal({
  isOpen,
  onClose,
  videoUrl,
  customVideoBlob,
  isEditMode,
  lang,
  onSaveVideo,
}: TeacherVideoModalProps) {
  const [uploading, setUploading] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeVideoSrc = customVideoBlob
    ? URL.createObjectURL(customVideoBlob)
    : videoUrl || '/assets/aistudio/IMG_1107_b235ecbe.MOV';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setVideoError(false);
    try {
      await onSaveVideo(file);
    } finally {
      setUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleDeleteVideo = async () => {
    if (
      window.confirm(
        lang === 'kk'
          ? 'Бейнетаныстырылымды жоюды растайсыз ба?'
          : 'Удалить видеовизитку и сбросить к умолчанию?'
      )
    ) {
      await onSaveVideo(null);
      setVideoError(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#020617]/85 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-[#071D3B] border border-[#22D3EE]/40 shadow-[0_25px_60px_-15px_rgba(2,6,20,0.9),0_0_40px_rgba(34,211,238,0.25)] flex flex-col"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-[#040B1E]/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#22D3EE] to-[#3B82F6] flex items-center justify-center shadow-[0_0_12px_rgba(34,211,238,0.5)]">
                  <Film className="w-4 h-4 text-[#04142B]" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#FFFFFF]">
                    {lang === 'kk' ? 'Педагогтің бейнетаныстырылымы' : 'Видеовизитка педагога'}
                  </h3>
                  <p className="text-xs text-[#93C5FD]">
                    {lang === 'kk'
                      ? 'Куратордың кәсіби бейнепрезентациясы'
                      : 'Профессиональная видеопрезентация куратора'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isEditMode && (
                  <>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="video/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#22D3EE]/20 hover:bg-[#22D3EE]/35 border border-[#22D3EE]/50 text-xs font-semibold text-[#22D3EE] transition-all"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{lang === 'kk' ? 'Жүктеу' : 'Загрузить новый'}</span>
                    </button>
                    {customVideoBlob && (
                      <button
                        type="button"
                        onClick={handleDeleteVideo}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/35 border border-red-500/40 text-xs font-semibold text-red-300 transition-all"
                        title={lang === 'kk' ? 'Жою' : 'Удалить'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-[#C7DAFA] hover:text-white flex items-center justify-center transition-colors"
                  aria-label="Закрыть"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Codec notice banner if audio-only or black screen */}
            <div className="bg-[#040B1E]/90 px-4 py-2 border-b border-white/10 flex items-center gap-2 text-[11px] text-[#E9BD68]">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#E9BD68]" />
              <span>
                {lang === 'kk'
                  ? 'Егер бейне көрінбей, тек дыбыс шықса, бұл браузердің бейне кодегін (HEVC/MOV) қолдамауынан. MP4 (H.264) форматын пайдаланыңыз немесе жүктеп алыңыз.'
                  : 'Если видео отображается чёрным экраном (слышен только звук), это ограничение кодека браузера (например, HEVC в MOV). Рекомендуется формат MP4 (H.264) или скачивание файла.'}
              </span>
            </div>

            {/* Video Player Container */}
            <div className="relative w-full aspect-video bg-black flex items-center justify-center overflow-hidden">
              {videoError ? (
                <div className="p-8 text-center space-y-4 max-w-md">
                  <Film className="w-12 h-12 text-[#22D3EE] mx-auto opacity-75" />
                  <p className="text-sm text-[#F4F7FF] font-medium">
                    {lang === 'kk'
                      ? 'Бұл бейне пішімі шолғышта ойнатылмайды.'
                      : 'Этот формат видео не поддерживается декодером браузера.'}
                  </p>
                  <a
                    href={activeVideoSrc}
                    download="videovizitka.mp4"
                    className="btn-tech-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold"
                  >
                    <Download className="w-4 h-4 text-[#FFE3A1]" />
                    <span>{lang === 'kk' ? 'Бейнені жүктеп алу' : 'Скачать видеофайл'}</span>
                  </a>
                </div>
              ) : (
                <video
                  src={activeVideoSrc}
                  controls
                  autoPlay
                  playsInline
                  preload="auto"
                  onError={() => setVideoError(true)}
                  className="w-full h-full object-contain max-h-[70vh] bg-black"
                />
              )}
            </div>

            {/* Footer note */}
            <div className="px-5 py-3 bg-[#040B1E]/80 border-t border-white/10 flex items-center justify-between text-xs text-[#93C5FD]">
              <div className="flex items-center gap-3">
                <span>
                  {lang === 'kk' ? 'Конкурсқа қатысушы материалдары' : 'Конкурсный материал портфолио педагога'}
                </span>
                <a
                  href={activeVideoSrc}
                  download="videovizitka.mp4"
                  className="text-[#22D3EE] hover:underline inline-flex items-center gap-1 font-medium"
                >
                  <Download className="w-3 h-3" />
                  <span>{lang === 'kk' ? 'Жүктеу' : 'Скачать'}</span>
                </a>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium transition-colors"
              >
                {lang === 'kk' ? 'Жабу' : 'Закрыть'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
