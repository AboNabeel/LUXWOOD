import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  PROJECT_CATEGORIES,
  type ProjectCategory,
  type ProjectItem,
} from '../../types/site';
import { PRESET_IMAGES } from '../../data/defaults';
import { removeProject, saveProject } from '../../lib/repository';
import { SafeImage } from '../SafeImage';
import { ImagePresetPicker } from './ImagePresetPicker';

interface ProjectsTabProps {
  projects: ProjectItem[];
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM = {
  title: '',
  category: 'مطابخ' as ProjectCategory,
  summary: '',
  description: '',
  imageUrl: PRESET_IMAGES[0].url as string,
  material: 'خشب جوز أمريكي طبيعي',
  dimensions: '',
  location: '',
  year: '2026',
  order: 10,
  isFeatured: false,
  isPublished: true,
};

export function ProjectsTab({ projects, onRefresh }: ProjectsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, order: projects.length + 1 });
    setError(null);
    setShowForm(true);
  };

  const openEdit = (item: ProjectItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      category: item.category,
      summary: item.summary,
      description: item.description,
      imageUrl: item.imageUrl,
      material: item.material,
      dimensions: item.dimensions || '',
      location: item.location || '',
      year: item.year,
      order: item.order,
      isFeatured: item.isFeatured,
      isPublished: item.isPublished,
    });
    setError(null);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.summary.trim() || !form.description.trim()) {
      setError('يرجى تعبئة عنوان المشروع والملخص والوصف الكامل.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await saveProject({ ...form, id: editingId || undefined });
      await onRefresh();
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حفظ المشروع.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await removeProject(id);
      setConfirmDeleteId(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حذف المشروع.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E7E5E4]">
        <div>
          <h2
            className="text-2xl font-bold text-[#1C1917]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            المشاريع ومعرض الصور
          </h2>
          <p className="text-sm text-[#57534E] mt-1">
            أضف أو عدّل أو احذف صور المطابخ والموبيليا والخزائن، وتحكم بحالة النشر لكل عمل.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#1C1917] text-white text-sm font-medium hover:bg-[#8A6232] transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>إضافة مشروع جديد</span>
        </button>
      </div>

      {error && !showForm && (
        <div role="alert" className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSave} className="bg-white border border-[#E7E5E4] p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#F3F2EE]">
            <h3 className="text-lg font-bold text-[#1C1917]">
              {editingId ? 'تعديل المشروع' : 'إضافة مشروع جديد'}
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="prj-title" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                عنوان المشروع *
              </label>
              <input
                id="prj-title"
                type="text"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full px-3.5 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prj-cat" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                التصنيف
              </label>
              <select
                id="prj-cat"
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({ ...p, category: e.target.value as ProjectCategory }))
                }
                className="w-full px-3.5 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
              >
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="prj-summary" className="block text-xs font-medium text-[#1C1917] mb-1.5">
              ملخص قصير يظهر على البطاقة *
            </label>
            <input
              id="prj-summary"
              type="text"
              value={form.summary}
              onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
              className="w-full px-3.5 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prj-desc" className="block text-xs font-medium text-[#1C1917] mb-1.5">
              الوصف التفصيلي الكامل *
            </label>
            <textarea
              id="prj-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3.5 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
            />
          </div>

          <ImagePresetPicker
            inputId="prj-img"
            label="صورة المشروع (رابط أو اختيار جاهز)"
            value={form.imageUrl}
            onChange={(url) => setForm((p) => ({ ...p, imageUrl: url }))}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="prj-mat" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                نوع الخشب / الخامة
              </label>
              <input
                id="prj-mat"
                type="text"
                value={form.material}
                onChange={(e) => setForm((p) => ({ ...p, material: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prj-dim" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                الأبعاد (اختياري)
              </label>
              <input
                id="prj-dim"
                type="text"
                value={form.dimensions}
                onChange={(e) => setForm((p) => ({ ...p, dimensions: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prj-year" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                السنة
              </label>
              <input
                id="prj-year"
                type="text"
                value={form.year}
                onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="prj-order" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                ترتيب العرض
              </label>
              <input
                id="prj-order"
                type="number"
                value={form.order}
                onChange={(e) => setForm((p) => ({ ...p, order: Number(e.target.value) || 0 }))}
                className="w-full px-3 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="inline-flex items-center gap-2 text-sm text-[#1C1917] cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))}
                className="w-4 h-4 accent-[#8A6232]"
              />
              <span>منشور في الموقع للزوار</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-[#1C1917] cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                className="w-4 h-4 accent-[#8A6232]"
              />
              <span>مشروع مميز</span>
            </label>
          </div>

          <div className="flex items-center gap-3 pt-3 border-t border-[#F3F2EE]">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#8A6232] text-white text-sm font-medium hover:bg-[#704E27] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'جاري الحفظ...' : editingId ? 'حفظ التعديلات' : 'إضافة المشروع'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-5 py-2.5 border border-[#D6D3D1] text-sm text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      {projects.length === 0 ? (
        <div className="py-16 text-center bg-white border border-[#E7E5E4]">
          <p className="text-sm text-[#57534E]">لا توجد مشاريع في قاعدة البيانات بعد.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((item) => (
            <div key={item.id} className="bg-white border border-[#E7E5E4] flex flex-col">
              <div className="aspect-[4/3] bg-[#EBE9E4] overflow-hidden">
                <SafeImage src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#57534E] mb-1">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.year}</span>
                    <span aria-hidden="true">·</span>
                    <span className={item.isPublished ? 'text-[#065F46]' : 'text-[#92400E]'}>
                      {item.isPublished ? 'منشور' : 'مسودة'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#1C1917] line-clamp-1">{item.title}</h3>
                  <p className="text-xs text-[#57534E] mt-1 line-clamp-2">{item.summary}</p>
                </div>

                {confirmDeleteId === item.id ? (
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#F3F2EE]">
                    <span className="text-xs text-[#991B1B]">تأكيد الحذف؟</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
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
                      onClick={() => openEdit(item)}
                      aria-label={`تعديل مشروع ${item.title}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1C1917] border border-[#E7E5E4] hover:border-[#8A6232] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>تعديل</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label={`حذف مشروع ${item.title}`}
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
      )}
    </div>
  );
}
