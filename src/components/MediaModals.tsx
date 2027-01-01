import { useEffect } from 'react';
import { X, ArrowUpLeft } from 'lucide-react';
import type { ProjectItem, VideoItem } from '../types/site';
import { parseVideoEmbedUrl } from '../utils/content';
import { SafeImage } from './SafeImage';

interface ProjectLightboxProps {
  project: ProjectItem | null;
  onClose: () => void;
  onRequestSimilar: (project: ProjectItem) => void;
}

export function ProjectLightbox({ project, onClose, onRequestSimilar }: ProjectLightboxProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/80 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white text-[#1C1917] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق معاينة المشروع"
          className="absolute top-4 left-4 z-10 flex items-center justify-center w-10 h-10 bg-white/95 text-[#1C1917] border border-[#E7E5E4] hover:bg-[#1C1917] hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-7 bg-[#F3F2EE]">
            <SafeImage
              src={project.imageUrl}
              alt={project.title}
              className="w-full aspect-[4/3] md:aspect-auto md:h-full md:min-h-[420px] object-cover"
            />
          </div>
          <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] mb-3">
                <span>{project.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{project.year}</span>
              </div>
              <h3
                className="text-2xl font-bold leading-snug text-[#1C1917] mb-4"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {project.title}
              </h3>
              <p className="text-sm text-[#44403C] leading-7 mb-6">{project.description}</p>

              <dl className="divide-y divide-[#E7E5E4] border-t border-b border-[#E7E5E4] text-sm">
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#57534E] shrink-0">الخامة</dt>
                  <dd className="text-[#1C1917] font-medium text-left">{project.material}</dd>
                </div>
                {project.dimensions && (
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-[#57534E] shrink-0">الأبعاد</dt>
                    <dd className="text-[#1C1917] font-medium tabular-nums text-left">
                      {project.dimensions}
                    </dd>
                  </div>
                )}
                {project.location && (
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-[#57534E] shrink-0">الموقع</dt>
                    <dd className="text-[#1C1917] font-medium text-left">{project.location}</dd>
                  </div>
                )}
              </dl>
            </div>

            <button
              type="button"
              onClick={() => onRequestSimilar(project)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#1C1917] text-white text-sm font-medium hover:bg-[#8A6232] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>اطلب تنفيذاً مشابهاً</span>
              <ArrowUpLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface VideoPlayerModalProps {
  video: VideoItem | null;
  onClose: () => void;
}

export function VideoPlayerModal({ video, onClose }: VideoPlayerModalProps) {
  useEffect(() => {
    if (!video) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [video, onClose]);

  if (!video) return null;

  const parsed = parseVideoEmbedUrl(video.videoUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/85 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white text-[#1C1917] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E7E5E4]">
          <div className="min-w-0">
            <div className="text-xs text-[#57534E] mb-0.5">
              <span>{video.category}</span>
              {video.duration ? (
                <>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span className="tabular-nums">{video.duration}</span>
                </>
              ) : null}
            </div>
            <h3
              className="text-lg sm:text-xl font-bold truncate"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {video.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق مشغل الفيديو"
            className="flex items-center justify-center w-10 h-10 shrink-0 text-[#1C1917] hover:bg-[#F3F2EE] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="bg-[#1C1917] aspect-video w-full">
          {parsed.kind === 'iframe' ? (
            <iframe
              src={parsed.src}
              title={video.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : parsed.kind === 'video' ? (
            <video
              src={parsed.src}
              poster={video.thumbnailUrl}
              controls
              playsInline
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-white/80 p-8 text-center">
              <p className="text-sm mb-3">تعذر تشغيل رابط الفيديو مباشرة داخل الموقع.</p>
              <a
                href={video.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-[#8A6232] text-white text-sm hover:bg-[#704E27] transition-colors"
              >
                فتح رابط الفيديو
              </a>
            </div>
          )}
        </div>

        {video.description && (
          <div className="px-6 py-4 bg-white border-t border-[#E7E5E4]">
            <p className="text-sm text-[#44403C] leading-7">{video.description}</p>
          </div>
        )}
      </div>
    </div>
  );
}
