import React, { useState } from 'react';
import { Pencil, Play, Plus, Trash2, X } from 'lucide-react';
import { VIDEO_CATEGORIES, type VideoCategory, type VideoItem } from '../../types/site';
import { PRESET_IMAGES } from '../../data/defaults';
import { removeVideo, saveVideo } from '../../lib/repository';
import { parseVideoEmbedUrl } from '../../utils/content';
import { SafeImage } from '../SafeImage';
import { ImagePresetPicker } from './ImagePresetPicker';

interface VideosTabProps {
  videos: VideoItem[];
  onRefresh: () => Promise<void>;
}

const EMPTY_VIDEO = {
  title: '',
  category: 'مطابخ' as VideoCategory,
  description: '',
  videoUrl: '',
  thumbnailUrl: PRESET_IMAGES[0].url as string,
  duration: '02:30',
  order: 1,
  isPublished: true,
};

export function VideosTab({ videos, onRefresh }: VideosTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_VIDEO);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_VIDEO, order: videos.length + 1 });
    setError(null);
    setShowForm(true);
  };

  const openEdit = (video: VideoItem) => {
    setEditingId(video.id);
    setForm({
      title: video.title,
      category: video.category,
      description: video.description || '',
      videoUrl: video.videoUrl,
      thumbnailUrl: video.thumbnailUrl,
      duration: video.duration || '',
      order: video.order,
      isPublished: video.isPublished,
    });
    setError(null);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.videoUrl.trim()) {
      setError('يرجى إدخال عنوان الفيديو ورابط الفيديو (YouTube أو Vimeo أو MP4).');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await saveVideo({ ...form, id: editingId || undefined });
      await onRefresh();
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حفظ الفيديو.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await removeVideo(id);
      setConfirmDeleteId(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حذف الفيديو.');
    }
  };

  const previewParsed = parseVideoEmbedUrl(form.videoUrl);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E7E5E4]">
        <div>
          <h2
            className="text-2xl font-bold text-[#1C1917]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            إدارة الفيديوهات
          </h2>
          <p className="text-sm text-[#57534E] mt-1">
            أضف روابط YouTube أو Vimeo أو ملفات MP4 مباشرة لعرض جولات المشاريع وأعمال الورشة.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#1C1917] text-white text-sm font-medium hover:bg-[#8A6232] transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>إضافة فيديو جديد</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="bg-white border border-[#E7E5E4] p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#F3F2EE]">
            <h3 className="text-lg font-bold text-[#1C1917]">
              {editingId ? 'تعديل الفيديو' : 'إضافة فيديو جديد'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="إغلاق النموذج"
              className="p-1.5 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div role="alert" className="p-3 bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="vid-title" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                عنوان الفيديو *
              </label>
              <input
                id="vid-title"
                type="text"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full px-3.5 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="vid-cat" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                التصنيف
              </label>
              <select
                id="vid-cat"
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({ ...p, category: e.target.value as VideoCategory }))
                }
                className="w-full px-3.5 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
              >
                {VIDEO_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="vid-dur" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                المدة (مثال 02:45)
              </label>
              <input
                id="vid-dur"
                type="text"
                dir="ltr"
                value={form.duration}
                onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
                className="w-full px-3.5 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none text-right"
              />
            </div>
          </div>

          <div>
            <label htmlFor="vid-url" className="block text-xs font-medium text-[#1C1917] mb-1.5">
              رابط الفيديو (YouTube / Vimeo / رابط مباشر MP4) *
            </label>
            <input
              id="vid-url"
              type="url"
              dir="ltr"
              value={form.videoUrl}
              onChange={(e) => setForm((p) => ({ ...p, videoUrl: e.target.value }))}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full px-3.5 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none text-right"
            />
            {form.videoUrl && previewParsed.kind === 'invalid' && (
              <p className="text-xs text-[#92400E] mt-1">
                تأكد من أن الرابط من YouTube أو Vimeo أو ينتهي بصيغة MP4/WebM.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="vid-desc" className="block text-xs font-medium text-[#1C1917] mb-1.5">
              وصف قصير للفيديو
            </label>
            <textarea
              id="vid-desc"
              rows={2}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3.5 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
            />
          </div>

          <ImagePresetPicker
            inputId="vid-thumb"
            label="الصورة المصغرة للفيديو"
            value={form.thumbnailUrl}
            onChange={(url) => setForm((p) => ({ ...p, thumbnailUrl: url }))}
          />

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-[#1C1917] cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))}
                className="w-4 h-4 accent-[#8A6232]"
              />
              <span>منشور للزوار</span>
            </label>
            <div className="flex items-center gap-2">
              <label htmlFor="vid-order" className="text-xs font-medium text-[#57534E]">
                الترتيب:
              </label>
              <input
                id="vid-order"
                type="number"
                value={form.order}
                onChange={(e) => setForm((p) => ({ ...p, order: Number(e.target.value) || 0 }))}
                className="w-20 px-2.5 py-1.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1]"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-3 border-t border-[#F3F2EE]">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#8A6232] text-white text-sm font-medium hover:bg-[#704E27] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'جاري الحفظ...' : editingId ? 'حفظ التعديلات' : 'إضافة الفيديو'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-5 py-2.5 border border-[#D6D3D1] text-sm text-[#57534E] cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map((video) => (
          <div key={video.id} className="bg-white border border-[#E7E5E4] flex flex-col">
            <div className="relative aspect-video bg-[#1C1917] overflow-hidden">
              <SafeImage
                src={video.thumbnailUrl}
                alt={video.title}
                className="w-full h-full object-cover opacity-85"
              />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="w-11 h-11 rounded-full bg-white/90 text-[#1C1917] flex items-center justify-center">
                  <Play className="w-4 h-4 fill-[#1C1917]" />
                </span>
              </span>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#57534E] mb-1">
                  <span>{video.category}</span>
                  {video.duration ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums font-mono">{video.duration}</span>
                    </>
                  ) : null}
                  <span aria-hidden="true">·</span>
                  <span className={video.isPublished ? 'text-[#065F46]' : 'text-[#92400E]'}>
                    {video.isPublished ? 'منشور' : 'مسودة'}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#1C1917] line-clamp-1">{video.title}</h3>
              </div>

              {confirmDeleteId === video.id ? (
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#F3F2EE]">
                  <span className="text-xs text-[#991B1B]">تأكيد الحذف؟</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDelete(video.id)}
                      className="px-3 py-1.5 bg-[#991B1B] text-white text-xs cursor-pointer"
                    >
                      حذف
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1.5 border border-[#D6D3D1] text-xs cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#F3F2EE]">
                  <button
                    type="button"
                    onClick={() => openEdit(video)}
                    aria-label={`تعديل فيديو ${video.title}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1C1917] border border-[#E7E5E4] hover:border-[#8A6232] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>تعديل</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(video.id)}
                    aria-label={`حذف فيديو ${video.title}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#991B1B] border border-[#FEE2E2] hover:bg-[#FEF2F2] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>حذف</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
