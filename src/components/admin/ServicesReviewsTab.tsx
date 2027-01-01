import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { ServiceItem, TestimonialItem } from '../../types/site';
import {
  removeService,
  removeTestimonial,
  saveService,
  saveTestimonial,
} from '../../lib/repository';

interface ServicesReviewsTabProps {
  services: ServiceItem[];
  testimonials: TestimonialItem[];
  onRefresh: () => Promise<void>;
}

export function ServicesReviewsTab({
  services,
  testimonials,
  onRefresh,
}: ServicesReviewsTabProps) {
  // Services state
  const [srvEditId, setSrvEditId] = useState<string | null>(null);
  const [srvForm, setSrvForm] = useState({
    number: '01.',
    title: '',
    description: '',
    order: 1,
    isPublished: true,
  });
  const [showSrvForm, setShowSrvForm] = useState(false);

  // Testimonials state
  const [revEditId, setRevEditId] = useState<string | null>(null);
  const [revForm, setRevForm] = useState({
    clientName: '',
    clientRole: '',
    quote: '',
    projectRef: '',
    order: 1,
    isPublished: true,
  });
  const [showRevForm, setShowRevForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!srvForm.title.trim() || !srvForm.description.trim()) {
      setError('يرجى إدخال عنوان الخدمة والوصف.');
      return;
    }
    setError(null);
    await saveService({ ...srvForm, id: srvEditId || undefined });
    await onRefresh();
    setShowSrvForm(false);
    setSrvEditId(null);
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revForm.clientName.trim() || !revForm.quote.trim()) {
      setError('يرجى إدخال اسم العميل ونص التقييم.');
      return;
    }
    setError(null);
    await saveTestimonial({ ...revForm, id: revEditId || undefined });
    await onRefresh();
    setShowRevForm(false);
    setRevEditId(null);
  };

  return (
    <div className="space-y-12">
      {error && (
        <div role="alert" className="p-3 bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm">
          {error}
        </div>
      )}

      {/* Services Section */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E7E5E4]">
          <div>
            <h2
              className="text-2xl font-bold text-[#1C1917]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              إدارة الخدمات
            </h2>
            <p className="text-sm text-[#57534E]">الخدمات التي تقدمها الورشة في المطابخ والموبيليا والديكور.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSrvEditId(null);
              const nextNum = String(services.length + 1).padStart(2, '0') + '.';
              setSrvForm({
                number: nextNum,
                title: '',
                description: '',
                order: services.length + 1,
                isPublished: true,
              });
              setShowSrvForm(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#1C1917] text-white text-sm hover:bg-[#8A6232] cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة خدمة</span>
          </button>
        </div>

        {showSrvForm && (
          <form onSubmit={handleSaveService} className="bg-white border border-[#E7E5E4] p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <input
                type="text"
                aria-label="ترقيم الخدمة"
                placeholder="01."
                value={srvForm.number}
                onChange={(e) => setSrvForm((p) => ({ ...p, number: e.target.value }))}
                className="px-3 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1]"
              />
              <input
                type="text"
                aria-label="عنوان الخدمة"
                placeholder="عنوان الخدمة"
                value={srvForm.title}
                onChange={(e) => setSrvForm((p) => ({ ...p, title: e.target.value }))}
                className="sm:col-span-3 px-3 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1]"
              />
            </div>
            <textarea
              rows={2}
              aria-label="وصف الخدمة"
              placeholder="وصف مختصر للخدمة..."
              value={srvForm.description}
              onChange={(e) => setSrvForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1]"
            />
            <div className="flex items-center gap-3">
              <button type="submit" className="px-5 py-2 bg-[#8A6232] text-white text-sm cursor-pointer">
                حفظ
              </button>
              <button
                type="button"
                onClick={() => setShowSrvForm(false)}
                className="px-4 py-2 border border-[#D6D3D1] text-sm cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-[#E7E5E4] bg-white border border-[#E7E5E4]">
          {services.map((srv) => (
            <div key={srv.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-sm text-[#8A6232] tabular-nums">{srv.number}</span>
                <div>
                  <h3 className="text-sm font-bold text-[#1C1917]">{srv.title}</h3>
                  <p className="text-xs text-[#57534E] mt-0.5">{srv.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setSrvEditId(srv.id);
                    setSrvForm({
                      number: srv.number,
                      title: srv.title,
                      description: srv.description,
                      order: srv.order,
                      isPublished: srv.isPublished,
                    });
                    setShowSrvForm(true);
                  }}
                  aria-label={`تعديل خدمة ${srv.title}`}
                  className="p-2 border border-[#E7E5E4] hover:border-[#8A6232] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await removeService(srv.id);
                    await onRefresh();
                  }}
                  aria-label={`حذف خدمة ${srv.title}`}
                  className="p-2 border border-[#FEE2E2] text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E7E5E4]">
          <div>
            <h2
              className="text-2xl font-bold text-[#1C1917]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              آراء وشهادات العملاء
            </h2>
            <p className="text-sm text-[#57534E]">أضف تقييمات العملاء الحقيقية لتعزيز الثقة بالموقع.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setRevEditId(null);
              setRevForm({
                clientName: '',
                clientRole: 'صاحب منزل',
                quote: '',
                projectRef: '',
                order: testimonials.length + 1,
                isPublished: true,
              });
              setShowRevForm(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#1C1917] text-white text-sm hover:bg-[#8A6232] cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة شهادة</span>
          </button>
        </div>

        {showRevForm && (
          <form onSubmit={handleSaveTestimonial} className="bg-white border border-[#E7E5E4] p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="text"
                aria-label="اسم العميل"
                placeholder="اسم العميل"
                value={revForm.clientName}
                onChange={(e) => setRevForm((p) => ({ ...p, clientName: e.target.value }))}
                className="px-3 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1]"
              />
              <input
                type="text"
                aria-label="صفة العميل"
                placeholder="مثال: صاحب فيلا سكنية"
                value={revForm.clientRole}
                onChange={(e) => setRevForm((p) => ({ ...p, clientRole: e.target.value }))}
                className="px-3 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1]"
              />
              <input
                type="text"
                aria-label="المشروع المنفذ"
                placeholder="نوع المشروع (اختياري)"
                value={revForm.projectRef}
                onChange={(e) => setRevForm((p) => ({ ...p, projectRef: e.target.value }))}
                className="px-3 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1]"
              />
            </div>
            <textarea
              rows={2}
              aria-label="نص شهادة العميل"
              placeholder="رأي العميل في جودة التنفيذ والالتزام..."
              value={revForm.quote}
              onChange={(e) => setRevForm((p) => ({ ...p, quote: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-[#FAFAF9] border border-[#D6D3D1]"
            />
            <div className="flex items-center gap-3">
              <button type="submit" className="px-5 py-2 bg-[#8A6232] text-white text-sm cursor-pointer">
                حفظ
              </button>
              <button
                type="button"
                onClick={() => setShowRevForm(false)}
                className="px-4 py-2 border border-[#D6D3D1] text-sm cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {testimonials.map((rev) => (
            <div key={rev.id} className="bg-white border border-[#E7E5E4] p-5 flex flex-col justify-between gap-4">
              <div>
                <p className="text-sm text-[#292524] leading-7 mb-3">«{rev.quote}»</p>
                <div className="text-xs text-[#57534E]">
                  <span className="font-semibold text-[#1C1917]">{rev.clientName}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{rev.clientRole}</span>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#F3F2EE]">
                <button
                  type="button"
                  onClick={() => {
                    setRevEditId(rev.id);
                    setRevForm({
                      clientName: rev.clientName,
                      clientRole: rev.clientRole,
                      quote: rev.quote,
                      projectRef: rev.projectRef || '',
                      order: rev.order,
                      isPublished: rev.isPublished,
                    });
                    setShowRevForm(true);
                  }}
                  aria-label={`تعديل شهادة ${rev.clientName}`}
                  className="p-2 border border-[#E7E5E4] hover:border-[#8A6232] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await removeTestimonial(rev.id);
                    await onRefresh();
                  }}
                  aria-label={`حذف شهادة ${rev.clientName}`}
                  className="p-2 border border-[#FEE2E2] text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
