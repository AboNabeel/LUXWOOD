import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Play,
} from 'lucide-react';
import {
  PROJECT_CATEGORIES,
  SERVICE_INQUIRY_TYPES,
  type ProjectCategory,
  type ProjectItem,
  type ServiceInquiryType,
  type ServiceItem,
  type SiteConfig,
  type TestimonialItem,
  type VideoItem,
} from '../types/site';
import {
  buildWhatsAppUrl,
  filterProjectsByCategory,
  sanitizeMediaUrl,
  validateInquiryForm,
} from '../utils/content';
import { submitPublicInquiry } from '../lib/repository';
import { PublicHeader } from './PublicHeader';
import { ProjectLightbox, VideoPlayerModal } from './MediaModals';
import { SafeImage } from './SafeImage';

interface PublicSiteProps {
  config: SiteConfig;
  projects: ProjectItem[];
  videos: VideoItem[];
  services: ServiceItem[];
  testimonials: TestimonialItem[];
  onOpenAdmin: () => void;
}

export function PublicSite({
  config,
  projects,
  videos,
  services,
  testimonials,
  onOpenAdmin,
}: PublicSiteProps) {
  const [selectedCategory, setSelectedCategory] = useState<'الكل' | ProjectCategory>('الكل');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  // Inquiry form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [serviceType, setServiceType] = useState<ServiceInquiryType>('مطابخ');
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitFailure, setSubmitFailure] = useState<string | null>(null);

  const filteredProjects = useMemo(
    () => filterProjectsByCategory(projects, selectedCategory),
    [projects, selectedCategory]
  );

  const stats = [
    { value: config.statYearsValue, label: config.statYearsLabel },
    { value: config.statProjectsValue, label: config.statProjectsLabel },
    { value: config.statWarrantyValue, label: config.statWarrantyLabel },
    { value: config.statCustomValue, label: config.statCustomLabel },
  ];

  const socialLinks = [
    { label: 'Instagram', href: sanitizeMediaUrl(config.instagramUrl || '') },
    { label: 'Facebook', href: sanitizeMediaUrl(config.facebookUrl || '') },
    { label: 'YouTube', href: sanitizeMediaUrl(config.youtubeUrl || '') },
    { label: 'TikTok', href: sanitizeMediaUrl(config.tiktokUrl || '') },
  ].filter((link) => Boolean(link.href));

  const whatsappHref = buildWhatsAppUrl(
    config.whatsapp,
    `مرحباً ورشة ${config.brandName}، أود الاستفسار عن تفصيل عمل خشبي.`
  );

  const handleRequestSimilar = (project: ProjectItem) => {
    setActiveProject(null);
    if (SERVICE_INQUIRY_TYPES.includes(project.category as ServiceInquiryType)) {
      setServiceType(project.category as ServiceInquiryType);
    }
    setMessage(`أرغب في طلب عرض سعر لتنفيذ مشروع مشابه لـ «${project.title}».`);
    const el = document.getElementById('contact');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitSuccess(null);
    setSubmitFailure(null);

    const validation = validateInquiryForm({
      fullName,
      phone,
      email,
      serviceType,
      budget,
      message,
    });

    if (!validation.valid) {
      setFormErrors(validation.errors as Record<string, string>);
      return;
    }

    setFormErrors({});
    setSubmitting(true);
    try {
      await submitPublicInquiry({
        fullName,
        phone,
        email,
        serviceType,
        budget,
        message,
      });
      setSubmitSuccess('تم استلام طلبك بنجاح. سيتواصل معك فريق أبو نبيل في أقرب وقت ممكن.');
      setFullName('');
      setPhone('');
      setEmail('');
      setBudget('');
      setMessage('');
    } catch {
      setSubmitFailure('تعذر إرسال الطلب حالياً. يمكنك التواصل معنا مباشرة عبر الهاتف أو واتساب.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="top" dir="rtl" className="min-h-screen w-full overflow-x-clip bg-[#FAFAF9] text-[#1C1917]">
      <PublicHeader brandName={config.brandName} onOpenAdmin={onOpenAdmin} />

      <main>
        {/* Full-bleed Architectural Hero */}
        <section className="relative w-full min-h-[560px] lg:min-h-[640px] flex items-end overflow-hidden bg-[#1C1917]">
          <SafeImage
            src={config.heroImageUrl}
            alt={config.heroTitle}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-l from-[#1C1917]/90 via-[#1C1917]/58 to-[#1C1917]/20"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/80 via-transparent to-transparent"
          />

          <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 py-16 lg:py-24">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-medium text-[#E7D8C3] mb-4 tracking-wide">
                {config.tagline}
              </p>
              <h1
                className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.22] mb-6"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {config.heroTitle}
              </h1>
              <p className="text-base sm:text-lg text-[#F5F5F4]/90 leading-8 mb-9 max-w-xl">
                {config.heroSubtitle}
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#8A6232] text-white text-sm font-medium hover:bg-[#704E27] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{config.heroCtaLabel}</span>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 px-6 py-3.5 border border-white/50 text-white text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                >
                  استعراض الأعمال
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Width Proof & KPI Strip */}
        <section className="bg-white border-b border-[#E7E5E4]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-[#E7E5E4]">
              {stats.map((stat, idx) => (
                <div key={idx} className="py-8 px-2 sm:px-6 text-center">
                  <div
                    dir={/^[+\d%]+$/.test(stat.value.trim()) ? 'ltr' : 'rtl'}
                    className="text-3xl sm:text-4xl font-bold text-[#1C1917] tabular-nums mb-1 inline-block"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {stat.value}
                  </div>
                  <div className="text-xs sm:text-sm text-[#57534E]">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Photo Portfolio Section */}
        <section id="projects" className="py-20 lg:py-24 max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 pb-6 border-b border-[#E7E5E4]">
            <div>
              <p className="text-xs font-medium text-[#8A6232] mb-2">معرض الصور</p>
              <h2
                className="text-3xl sm:text-4xl font-bold text-[#1C1917]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                أعمالنا المختارة في المطابخ والموبيليا
              </h2>
            </div>

            {/* Interactive Category Filter Buttons */}
            <div
              role="tablist"
              aria-label="تصفية الأعمال حسب القسم"
              className="flex flex-wrap items-center gap-1 p-1 bg-[#F3F2EE]"
            >
              {(['الكل', ...PROJECT_CATEGORIES] as const).map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1C1917] text-white'
                        : 'text-[#57534E] hover:text-[#1C1917] hover:bg-white/60'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="py-16 text-center bg-white border border-[#E7E5E4]">
              <p className="text-sm text-[#57534E]">لا توجد مشاريع منشورة في هذا التصنيف حالياً.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {filteredProjects.map((project) => (
                <article key={project.id} className="group flex flex-col h-full">
                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    className="text-right flex-1 flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8A6232]"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#EBE9E4] mb-4 shrink-0">
                      <SafeImage
                        src={project.imageUrl}
                        alt={project.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#57534E] mb-1.5">
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{project.year}</span>
                    </div>
                    <h3
                      className="text-xl font-bold text-[#1C1917] mb-2 group-hover:text-[#8A6232] transition-colors leading-snug"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {project.title}
                    </h3>
                    <p className="text-sm text-[#57534E] leading-relaxed line-clamp-2 mb-4">
                      {project.summary}
                    </p>
                    <span className="mt-auto self-start text-xs font-medium text-[#1C1917] border-b border-[#1C1917]/30 pb-0.5 group-hover:border-[#8A6232] group-hover:text-[#8A6232] transition-colors">
                      عرض التفاصيل والمقاسات
                    </span>
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Videos Showcase Section */}
        <section id="videos" className="py-20 lg:py-24 bg-[#1C1917] text-white">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 pb-6 border-b border-white/15">
              <div>
                <p className="text-xs font-medium text-[#D6B991] mb-2">الفيديوهات والجولات</p>
                <h2
                  className="text-3xl sm:text-4xl font-bold text-white"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  شاهد أعمالنا وجودة التنفيذ من داخل الورشة
                </h2>
              </div>
              <p className="text-sm text-white/70 max-w-md leading-relaxed">
                جولات مصوّرة بعد التسليم ولقطات حية من مراحل القص والتجميع والتركيب النهائي.
              </p>
            </div>

            {videos.length === 0 ? (
              <div className="py-16 text-center border border-white/15">
                <p className="text-sm text-white/70">لم يتم إضافة فيديوهات منشورة بعد.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {videos.map((video) => (
                  <article key={video.id} className="group flex flex-col">
                    <button
                      type="button"
                      onClick={() => setActiveVideo(video)}
                      aria-label={`تشغيل فيديو: ${video.title}`}
                      className="text-right cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D6B991]"
                    >
                      <div className="relative aspect-video w-full overflow-hidden bg-[#292524] mb-4">
                        <SafeImage
                          src={video.thumbnailUrl}
                          alt={video.title}
                          className="w-full h-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-[1.03] group-hover:opacity-100"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-[#1C1917]/35 group-hover:bg-[#1C1917]/20 transition-colors flex items-center justify-center"
                        >
                          <span className="w-14 h-14 rounded-full bg-white/95 text-[#1C1917] flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                            <Play className="w-5 h-5 fill-[#1C1917] translate-x-[2px]" />
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-white/65 mb-1.5">
                        <span>{video.category}</span>
                        {video.duration ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums font-mono">{video.duration}</span>
                          </>
                        ) : null}
                      </div>
                      <h3
                        className="text-xl font-bold text-white mb-2 group-hover:text-[#E7D8C3] transition-colors leading-snug"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {video.title}
                      </h3>
                      {video.description && (
                        <p className="text-sm text-white/70 leading-relaxed line-clamp-2">
                          {video.description}
                        </p>
                      )}
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Craftsmanship, About & Editorial Services */}
        <section id="services" className="py-20 lg:py-28 max-w-7xl mx-auto px-5 sm:px-8">
          <div id="about" className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-5">
              <div className="w-full aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[360px] bg-[#EBE9E4] overflow-hidden">
                <SafeImage
                  src={config.aboutImageUrl}
                  alt={config.aboutTitle}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between gap-10">
              <div>
                <p className="text-xs font-medium text-[#8A6232] mb-2">عن الورشة وخدماتنا</p>
                <h2
                  className="text-3xl sm:text-4xl font-bold text-[#1C1917] leading-snug mb-5"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {config.aboutTitle}
                </h2>
                <p className="text-base text-[#44403C] leading-8 max-w-2xl">{config.aboutBody}</p>
              </div>

              <div className="divide-y divide-[#E7E5E4] border-t border-b border-[#E7E5E4]">
                {services.map((service) => (
                  <div
                    key={service.id}
                    className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
                  >
                    <span className="sm:col-span-1 text-sm font-mono tabular-nums text-[#8A6232]">
                      {service.number}
                    </span>
                    <h3
                      className="sm:col-span-4 text-lg font-bold text-[#1C1917]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {service.title}
                    </h3>
                    <p className="sm:col-span-7 text-sm text-[#57534E] leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Client Testimonials */}
        {testimonials.length > 0 && (
          <section className="py-20 bg-[#F3F2EE] border-t border-b border-[#E7E5E4]">
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
              <div className="mb-12">
                <p className="text-xs font-medium text-[#8A6232] mb-2">ثقة عملائنا</p>
                <h2
                  className="text-3xl sm:text-4xl font-bold text-[#1C1917]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  ماذا يقول أصحاب المنازل والمهندسون عن أعمالنا
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {testimonials.map((review) => (
                  <blockquote
                    key={review.id}
                    className="flex flex-col justify-between bg-white p-8 border border-[#E7E5E4]"
                  >
                    <p className="text-sm sm:text-base text-[#292524] leading-8 mb-6">
                      «{review.quote}»
                    </p>
                    <footer className="pt-4 border-t border-[#F3F2EE]">
                      <div className="font-semibold text-sm text-[#1C1917]">
                        {review.clientName}
                      </div>
                      <div className="text-xs text-[#57534E] mt-0.5">
                        <span>{review.clientRole}</span>
                        {review.projectRef ? (
                          <>
                            <span className="mx-1.5" aria-hidden="true">
                              ·
                            </span>
                            <span>{review.projectRef}</span>
                          </>
                        ) : null}
                      </div>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Contact & Quote Request Section */}
        <section id="contact" className="py-20 lg:py-28 max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-5 flex flex-col justify-between gap-8">
              <div>
                <p className="text-xs font-medium text-[#8A6232] mb-2">تواصل معنا</p>
                <h2
                  className="text-3xl sm:text-4xl font-bold text-[#1C1917] leading-snug mb-4"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  اطلب معاينة أو عرض سعر لمشروعك
                </h2>
                <p className="text-sm sm:text-base text-[#57534E] leading-8">
                  شاركنا نوع العمل والمساحة التقريبية، وسنرتب معك موعداً للمعاينة وتقديم تصور
                  مبدئي وعرض سعر واضح وشفاف.
                </p>
              </div>

              <div className="space-y-4 text-sm text-[#292524] border-t border-[#E7E5E4] pt-6">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#8A6232] mt-1 shrink-0" aria-hidden="true" />
                  <a
                    href={`tel:${config.phone.replace(/\s+/g, '')}`}
                    dir="ltr"
                    className="hover:text-[#8A6232] transition-colors font-mono tabular-nums"
                  >
                    {config.phone}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#8A6232] mt-1 shrink-0" aria-hidden="true" />
                  <a
                    href={`mailto:${config.email}`}
                    dir="ltr"
                    className="hover:text-[#8A6232] transition-colors"
                  >
                    {config.email}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#8A6232] mt-1 shrink-0" aria-hidden="true" />
                  <span>{config.address}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#8A6232] mt-1 shrink-0" aria-hidden="true" />
                  <span>{config.workingHours}</span>
                </div>
              </div>

              {whatsappHref && (
                <div>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#1C1917] text-white text-sm font-medium hover:bg-[#8A6232] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>تواصل سريع عبر واتساب</span>
                  </a>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E7E5E4] p-6 sm:p-10">
              <form onSubmit={handleSubmitInquiry} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="inq-name"
                      className="block text-xs font-medium text-[#1C1917] mb-2"
                    >
                      الاسم الكامل *
                    </label>
                    <input
                      id="inq-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="مثال: أحمد المنصور"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
                    />
                    {formErrors.fullName && (
                      <p className="text-xs text-[#991B1B] mt-1">{formErrors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="inq-phone"
                      className="block text-xs font-medium text-[#1C1917] mb-2"
                    >
                      رقم الهاتف / واتساب *
                    </label>
                    <input
                      id="inq-phone"
                      type="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+962 79 000 0000"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none text-right"
                    />
                    {formErrors.phone && (
                      <p className="text-xs text-[#991B1B] mt-1">{formErrors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="inq-service"
                      className="block text-xs font-medium text-[#1C1917] mb-2"
                    >
                      نوع الخدمة المطلوبة *
                    </label>
                    <select
                      id="inq-service"
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value as ServiceInquiryType)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
                    >
                      {SERVICE_INQUIRY_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="inq-email"
                      className="block text-xs font-medium text-[#1C1917] mb-2"
                    >
                      البريد الإلكتروني (اختياري)
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none text-right"
                    />
                    {formErrors.email && (
                      <p className="text-xs text-[#991B1B] mt-1">{formErrors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inq-budget"
                    className="block text-xs font-medium text-[#1C1917] mb-2"
                  >
                    الميزانية التقريبية أو المساحة (اختياري)
                  </label>
                  <input
                    id="inq-budget"
                    type="text"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="مثال: مطبخ بطول 5 متر"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inq-message"
                    className="block text-xs font-medium text-[#1C1917] mb-2"
                  >
                    تفاصيل الطلب أو نوع الخشب المفضل *
                  </label>
                  <textarea
                    id="inq-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="اذكر تفاصيل الغرفة أو المطبخ أو الموبيليا المطلوبة..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF9] border border-[#D6D3D1] focus:border-[#8A6232] focus:outline-none resize-y"
                  />
                  {formErrors.message && (
                    <p className="text-xs text-[#991B1B] mt-1">{formErrors.message}</p>
                  )}
                </div>

                {submitSuccess && (
                  <div
                    role="status"
                    className="flex items-start gap-2.5 p-3.5 bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-sm"
                  >
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{submitSuccess}</span>
                  </div>
                )}

                {submitFailure && (
                  <div
                    role="alert"
                    className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm"
                  >
                    {submitFailure}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-8 py-3 bg-[#8A6232] text-white text-sm font-medium hover:bg-[#704E27] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'جاري الإرسال...' : 'إرسال طلب عرض السعر'}
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="bg-[#1C1917] text-white/80 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div
              dir="ltr"
              className="text-2xl font-bold text-white mb-1 inline-block"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {config.brandName}
            </div>
            <p className="text-xs text-white/60 max-w-md leading-relaxed">
              {config.footerNote || config.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs">
            <a href="#projects" className="hover:text-white transition-colors whitespace-nowrap">
              أعمالنا
            </a>
            <a href="#videos" className="hover:text-white transition-colors whitespace-nowrap">
              الفيديوهات
            </a>
            <a href="#services" className="hover:text-white transition-colors whitespace-nowrap">
              خدماتنا
            </a>
            <a href="#contact" className="hover:text-white transition-colors whitespace-nowrap">
              تواصل معنا
            </a>
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                {social.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#D6B991] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              لوحة المدير
            </button>
          </div>
        </div>
      </footer>

      <ProjectLightbox
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onRequestSimilar={handleRequestSimilar}
      />
      <VideoPlayerModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </div>
  );
}
