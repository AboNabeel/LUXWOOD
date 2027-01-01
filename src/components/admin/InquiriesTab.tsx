import { useMemo, useState } from 'react';
import { MessageCircle, Phone, Trash2 } from 'lucide-react';
import {
  INQUIRY_STATUS_LABELS,
  type InquiryItem,
  type InquiryStatus,
} from '../../types/site';
import { removeInquiry, updateInquiryStatus } from '../../lib/repository';
import { buildWhatsAppUrl } from '../../utils/content';

interface InquiriesTabProps {
  inquiries: InquiryItem[];
  onRefresh: () => Promise<void>;
}

export function InquiriesTab({ inquiries, onRefresh }: InquiriesTabProps) {
  const [filter, setFilter] = useState<'all' | InquiryStatus>('all');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'all') return inquiries;
    return inquiries.filter((item) => item.status === filter);
  }, [inquiries, filter]);

  const handleUpdate = async (item: InquiryItem, nextStatus: InquiryStatus) => {
    setSavingId(item.id);
    try {
      const note = notesDraft[item.id] ?? item.adminNote ?? '';
      await updateInquiryStatus(item.id, nextStatus, note);
      await onRefresh();
    } finally {
      setSavingId(null);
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
            طلبات العملاء وعروض الأسعار
          </h2>
          <p className="text-sm text-[#57534E] mt-1">
            الرسائل الواردة من نموذج الموقع محمية ولا يمكن لأي زائر الاطلاع عليها غير المدير.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F3F2EE]">
          {(['all', 'new', 'contacted', 'completed'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                filter === status ? 'bg-[#1C1917] text-white' : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {status === 'all' ? 'الكل' : INQUIRY_STATUS_LABELS[status]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center bg-white border border-[#E7E5E4]">
          <p className="text-sm text-[#57534E]">لا توجد طلبات عملاء في هذا القسم حالياً.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const wa = buildWhatsAppUrl(
              item.phone,
              `مرحباً ${item.fullName}، معك ورشة Abo Nabel بخصوص طلبك (${item.serviceType}).`
            );
            const draftNote = notesDraft[item.id] ?? item.adminNote ?? '';
            return (
              <div key={item.id} className="bg-white border border-[#E7E5E4] p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] mb-1">
                      <span className="font-semibold text-[#1C1917] text-sm">{item.fullName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.serviceType}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          item.status === 'new'
                            ? 'text-[#8A6232] font-medium'
                            : item.status === 'completed'
                              ? 'text-[#065F46] font-medium'
                              : 'text-[#1D4ED8] font-medium'
                        }
                      >
                        {INQUIRY_STATUS_LABELS[item.status]}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#57534E] mt-1">
                      <a
                        href={`tel:${item.phone}`}
                        dir="ltr"
                        className="inline-flex items-center gap-1 hover:text-[#1C1917] font-mono tabular-nums"
                      >
                        <Phone className="w-3 h-3" aria-hidden="true" />
                        <span>{item.phone}</span>
                      </a>
                      {item.email && <span dir="ltr">{item.email}</span>}
                      {item.budget && <span>المساحة/الميزانية: {item.budget}</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {wa && (
                      <a
                        href={wa}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1C1917] text-white text-xs hover:bg-[#8A6232]"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>رد واتساب</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        await removeInquiry(item.id);
                        await onRefresh();
                      }}
                      aria-label={`حذف طلب ${item.fullName}`}
                      className="p-1.5 border border-[#FEE2E2] text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-[#292524] leading-7 bg-[#FAFAF9] p-3.5 border border-[#F3F2EE]">
                  {item.message}
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
                  <input
                    type="text"
                    aria-label="ملاحظة داخلية للمدير"
                    placeholder="أضف ملاحظة داخلية (مثال: تم إرسال عرض السعر)"
                    value={draftNote}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    className="flex-1 px-3 py-2 text-xs bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
                  />
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`حالة طلب ${item.fullName}`}
                      value={item.status}
                      disabled={savingId === item.id}
                      onChange={(e) => handleUpdate(item, e.target.value as InquiryStatus)}
                      className="px-3 py-2 text-xs bg-white border border-[#D6D3D1]"
                    >
                      <option value="new">جديد</option>
                      <option value="contacted">تم التواصل</option>
                      <option value="completed">مكتمل</option>
                    </select>
                    <button
                      type="button"
                      disabled={savingId === item.id}
                      onClick={() => handleUpdate(item, item.status)}
                      className="px-4 py-2 bg-[#8A6232] text-white text-xs hover:bg-[#704E27] cursor-pointer disabled:opacity-60"
                    >
                      حفظ الملاحظة
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
