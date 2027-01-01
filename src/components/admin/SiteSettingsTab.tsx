import React, { useEffect, useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import type { SiteConfig } from '../../types/site';
import { saveSiteConfig } from '../../lib/repository';
import { ImagePresetPicker } from './ImagePresetPicker';

interface SiteSettingsTabProps {
  config: SiteConfig;
  onSaved: (updated: SiteConfig) => void;
}

export function SiteSettingsTab({ config, onSaved }: SiteSettingsTabProps) {
  const [form, setForm] = useState<SiteConfig>(config);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(config);
  }, [config]);

  const update = <K extends keyof SiteConfig>(key: K, value: SiteConfig[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFeedback(null);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.brandName.trim() || !form.heroTitle.trim() || !form.phone.trim()) {
      setError('يرجى التأكد من تعبئة اسم الموقع وعنوان الواجهة الرئيسية ورقم الهاتف.');
      return;
    }

    setSaving(true);
    setFeedback(null);
    setError(null);
    try {
      await saveSiteConfig(form);
      onSaved(form);
      setFeedback('تم حفظ جميع معلومات الموقع وتحديث الصفحة الرئيسية بنجاح.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حفظ الإعدادات.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E7E5E4]">
        <div>
          <h2
            className="text-2xl font-bold text-[#1C1917]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            معلومات الموقع والواجهة الرئيسية
          </h2>
          <p className="text-sm text-[#57534E] mt-1">
            عدّل اسم الموقع والنصوص والصور والأرقام ومعلومات التواصل لتظهر فوراً للزوار.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#8A6232] text-white text-sm font-medium hover:bg-[#704E27] disabled:opacity-60 transition-colors cursor-pointer shrink-0"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>{saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}</span>
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2 p-3.5 bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-sm"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm"
        >
          {error}
        </div>
      )}

      {/* Brand & Hero */}
      <section className="bg-white border border-[#E7E5E4] p-6 space-y-5">
        <h3 className="text-base font-bold text-[#1C1917] pb-3 border-b border-[#F3F2EE]">
          الهوية والواجهة الرئيسية
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="cfg-brand" className="block text-xs font-medium text-[#1C1917] mb-1.5">
              اسم الموقع
            </label>
            <input
              id="cfg-brand"
              type="text"
              value={form.brandName}
              onChange={(e) => update('brandName', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="cfg-tagline" className="block text-xs font-medium text-[#1C1917] mb-1.5">
              الوصف التعريفي القصير
            </label>
            <input
              id="cfg-tagline"
              type="text"
              value={form.tagline}
              onChange={(e) => update('tagline', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="sm:col-span-2">
            <label htmlFor="cfg-hero-title" className="block text-xs font-medium text-[#1C1917] mb-1.5">
              العنوان الرئيسي في الواجهة
            </label>
            <input
              id="cfg-hero-title"
              type="text"
              value={form.heroTitle}
              onChange={(e) => update('heroTitle', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="cfg-hero-cta" className="block text-xs font-medium text-[#1C1917] mb-1.5">
              نص الزر الرئيسي
            </label>
            <input
              id="cfg-hero-cta"
              type="text"
              value={form.heroCtaLabel}
              onChange={(e) => update('heroCtaLabel', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cfg-hero-sub" className="block text-xs font-medium text-[#1C1917] mb-1.5">
            النص التوضيحي أسفل العنوان
          </label>
          <textarea
            id="cfg-hero-sub"
            rows={3}
            value={form.heroSubtitle}
            onChange={(e) => update('heroSubtitle', e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
          />
        </div>

        <ImagePresetPicker
          inputId="cfg-hero-img"
          label="صورة الخلفية الرئيسية (Hero)"
          value={form.heroImageUrl}
          onChange={(url) => update('heroImageUrl', url)}
        />
      </section>

      {/* Stats Strip */}
      <section className="bg-white border border-[#E7E5E4] p-6 space-y-5">
        <h3 className="text-base font-bold text-[#1C1917] pb-3 border-b border-[#F3F2EE]">
          شريط الأرقام والإنجازات
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { vk: 'statYearsValue', lk: 'statYearsLabel', title: 'المؤشر 1' },
            { vk: 'statProjectsValue', lk: 'statProjectsLabel', title: 'المؤشر 2' },
            { vk: 'statWarrantyValue', lk: 'statWarrantyLabel', title: 'المؤشر 3' },
            { vk: 'statCustomValue', lk: 'statCustomLabel', title: 'المؤشر 4' },
          ].map((item) => {
            const vk = item.vk as keyof SiteConfig;
            const lk = item.lk as keyof SiteConfig;
            return (
              <div key={item.vk} className="space-y-2 p-3 bg-[#FAFAF9] border border-[#E7E5E4]">
                <span className="text-xs font-medium text-[#8A6232]">{item.title}</span>
                <input
                  type="text"
                  aria-label={`${item.title} الرقم`}
                  value={String(form[vk] || '')}
                  onChange={(e) => update(vk, e.target.value)}
                  className="w-full px-2.5 py-1.5 text-sm font-semibold bg-white border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
                />
                <input
                  type="text"
                  aria-label={`${item.title} الوصف`}
                  value={String(form[lk] || '')}
                  onChange={(e) => update(lk, e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* About Section */}
      <section className="bg-white border border-[#E7E5E4] p-6 space-y-5">
        <h3 className="text-base font-bold text-[#1C1917] pb-3 border-b border-[#F3F2EE]">
          قسم «من نحن» والحرفية
        </h3>
        <div>
          <label htmlFor="cfg-about-title" className="block text-xs font-medium text-[#1C1917] mb-1.5">
            عنوان قسم عن الورشة
          </label>
          <input
            id="cfg-about-title"
            type="text"
            value={form.aboutTitle}
            onChange={(e) => update('aboutTitle', e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="cfg-about-body" className="block text-xs font-medium text-[#1C1917] mb-1.5">
            نبذة عن الورشة والخبرة
          </label>
          <textarea
            id="cfg-about-body"
            rows={4}
            value={form.aboutBody}
            onChange={(e) => update('aboutBody', e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
          />
        </div>
        <ImagePresetPicker
          inputId="cfg-about-img"
          label="صورة الورشة / الحرفية"
          value={form.aboutImageUrl}
          onChange={(url) => update('aboutImageUrl', url)}
        />
      </section>

      {/* Contact & Social */}
      <section className="bg-white border border-[#E7E5E4] p-6 space-y-5">
        <h3 className="text-base font-bold text-[#1C1917] pb-3 border-b border-[#F3F2EE]">
          بيانات التواصل وروابط الشبكات الاجتماعية
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="cfg-phone" className="block text-xs font-medium text-[#1C1917] mb-1.5">
              رقم الهاتف
            </label>
            <input
              id="cfg-phone"
              type="text"
              dir="ltr"
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none text-right"
            />
          </div>
          <div>
            <label htmlFor="cfg-whatsapp" className="block text-xs font-medium text-[#1C1917] mb-1.5">
              رقم واتساب (مع رمز الدولة دون +)
            </label>
            <input
              id="cfg-whatsapp"
              type="text"
              dir="ltr"
              value={form.whatsapp}
              onChange={(e) => update('whatsapp', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none text-right"
            />
          </div>
          <div>
            <label htmlFor="cfg-email" className="block text-xs font-medium text-[#1C1917] mb-1.5">
              البريد الإلكتروني
            </label>
            <input
              id="cfg-email"
              type="email"
              dir="ltr"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none text-right"
            />
          </div>
          <div>
            <label htmlFor="cfg-hours" className="block text-xs font-medium text-[#1C1917] mb-1.5">
              أوقات العمل
            </label>
            <input
              id="cfg-hours"
              type="text"
              value={form.workingHours}
              onChange={(e) => update('workingHours', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cfg-address" className="block text-xs font-medium text-[#1C1917] mb-1.5">
            عنوان المعرض والورشة
          </label>
          <input
            id="cfg-address"
            type="text"
            value={form.address}
            onChange={(e) => update('address', e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
          <div>
            <label htmlFor="cfg-ig" className="block text-xs font-medium text-[#1C1917] mb-1.5">
              رابط Instagram (اختياري)
            </label>
            <input
              id="cfg-ig"
              type="url"
              dir="ltr"
              value={form.instagramUrl || ''}
              onChange={(e) => update('instagramUrl', e.target.value)}
              placeholder="https://instagram.com/..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none text-right"
            />
          </div>
          <div>
            <label htmlFor="cfg-fb" className="block text-xs font-medium text-[#1C1917] mb-1.5">
              رابط Facebook (اختياري)
            </label>
            <input
              id="cfg-fb"
              type="url"
              dir="ltr"
              value={form.facebookUrl || ''}
              onChange={(e) => update('facebookUrl', e.target.value)}
              placeholder="https://facebook.com/..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none text-right"
            />
          </div>
          <div>
            <label htmlFor="cfg-yt" className="block text-xs font-medium text-[#1C1917] mb-1.5">
              رابط YouTube (اختياري)
            </label>
            <input
              id="cfg-yt"
              type="url"
              dir="ltr"
              value={form.youtubeUrl || ''}
              onChange={(e) => update('youtubeUrl', e.target.value)}
              placeholder="https://youtube.com/..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none text-right"
            />
          </div>
          <div>
            <label htmlFor="cfg-tt" className="block text-xs font-medium text-[#1C1917] mb-1.5">
              رابط TikTok (اختياري)
            </label>
            <input
              id="cfg-tt"
              type="url"
              dir="ltr"
              value={form.tiktokUrl || ''}
              onChange={(e) => update('tiktokUrl', e.target.value)}
              placeholder="https://tiktok.com/@..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none text-right"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cfg-footer" className="block text-xs font-medium text-[#1C1917] mb-1.5">
            نص الحقوق أسفل الصفحة (Footer)
          </label>
          <input
            id="cfg-footer"
            type="text"
            value={form.footerNote || ''}
            onChange={(e) => update('footerNote', e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
          />
        </div>
      </section>
    </form>
  );
}
