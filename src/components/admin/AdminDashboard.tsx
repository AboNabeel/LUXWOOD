import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Database,
  FileText,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  PlaySquare,
  Settings,
  ShieldAlert,
} from 'lucide-react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from '../../lib/firebase';
import {
  checkIsAdminUser,
  fetchAdminBundle,
  seedInitialContentToFirestore,
  type AdminBundle,
} from '../../lib/repository';
import { BOOTSTRAPPED_ADMIN_EMAIL, type SiteConfig } from '../../types/site';
import { SiteSettingsTab } from './SiteSettingsTab';
import { ProjectsTab } from './ProjectsTab';
import { VideosTab } from './VideosTab';
import { ServicesReviewsTab } from './ServicesReviewsTab';
import { InquiriesTab } from './InquiriesTab';

type AdminTab = 'overview' | 'settings' | 'projects' | 'videos' | 'services' | 'inquiries';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  onExit: () => void;
  onPublicDataChanged: () => Promise<void>;
}

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
  { id: 'settings', label: 'معلومات الموقع', icon: Settings },
  { id: 'projects', label: 'المشاريع والصور', icon: Images },
  { id: 'videos', label: 'الفيديوهات', icon: PlaySquare },
  { id: 'services', label: 'الخدمات والشهادات', icon: FileText },
  { id: 'inquiries', label: 'طلبات العملاء', icon: Inbox },
];

export function AdminDashboard({
  user,
  authReady,
  onExit,
  onPublicDataChanged,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [bundle, setBundle] = useState<AdminBundle | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);

  const loadBundle = useCallback(async () => {
    setLoadingData(true);
    try {
      const data = await fetchAdminBundle();
      setBundle(data);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function verifyRole() {
      if (!authReady || !user) {
        setIsAuthorized(false);
        setBundle(null);
        return;
      }

      setCheckingRole(true);
      const isOwner =
        user.emailVerified && user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
      const inAdminsCollection = !isOwner && user.emailVerified ? await checkIsAdminUser(user.uid) : false;
      const allowed = isOwner || inAdminsCollection;

      if (!active) return;
      setIsAuthorized(allowed);
      setCheckingRole(false);

      if (allowed) {
        await loadBundle();
      }
    }

    verifyRole();
    return () => {
      active = false;
    };
  }, [authReady, user, loadBundle]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError('تعذر إتمام تسجيل الدخول. تأكد من السماح بالنوافذ المنبثقة والمحاولة مرة أخرى.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setBundle(null);
    setIsAuthorized(false);
  };

  const handleRefreshAll = async () => {
    await loadBundle();
    await onPublicDataChanged();
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setSeedMessage(null);
    try {
      await seedInitialContentToFirestore();
      await handleRefreshAll();
      setSeedMessage('تم حفظ جميع البيانات الأولية (المشاريع، الفيديوهات، الخدمات، والشهادات) في قاعدة البيانات.');
    } catch {
      setSeedMessage('تعذر حفظ البيانات الأولية حالياً.');
    } finally {
      setSeeding(false);
    }
  };

  // Sign-In Gate
  if (!authReady || checkingRole) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#FAFAF9] flex items-center justify-center p-6">
        <p className="text-sm text-[#57534E]">جاري التحقق من صلاحيات المدير...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#FAFAF9] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E7E5E4] p-8 sm:p-10">
          <div
            dir="ltr"
            className="text-2xl font-bold text-[#1C1917] mb-2 inline-block"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Abo Nabel
          </div>
          <h1
            className="text-2xl font-bold text-[#1C1917] mb-3"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            دخول لوحة تحكم المدير
          </h1>
          <p className="text-sm text-[#57534E] leading-7 mb-6">
            لتعديل معلومات الموقع، رفع المشاريع والصور، إدارة الفيديوهات، والاطلاع على طلبات
            العملاء، يرجى تسجيل الدخول بحساب Google المصرّح له.
          </p>

          {authError && (
            <div
              role="alert"
              className="mb-4 p-3 bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs"
            >
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleSignIn}
              className="w-full py-3 bg-[#1C1917] text-white text-sm font-medium hover:bg-[#8A6232] transition-colors cursor-pointer"
            >
              تسجيل الدخول عبر Google
            </button>
            <button
              type="button"
              onClick={onExit}
              className="w-full inline-flex items-center justify-center gap-2 py-3 border border-[#D6D3D1] text-[#1C1917] text-sm hover:bg-[#F3F2EE] transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
              <span>العودة إلى الموقع الرئيسي</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#FAFAF9] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E7E5E4] p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-[#991B1B] mx-auto mb-4" aria-hidden="true" />
          <h1
            className="text-2xl font-bold text-[#1C1917] mb-2"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            لا تملك صلاحية الدخول
          </h1>
          <p className="text-sm text-[#57534E] leading-7 mb-6">
            الحساب الحالي (<span dir="ltr">{user.email}</span>) غير مسجّل كمدير لموقع Abo Nabel.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full sm:w-auto px-5 py-2.5 bg-[#1C1917] text-white text-sm cursor-pointer"
            >
              تبديل الحساب
            </button>
            <button
              type="button"
              onClick={onExit}
              className="w-full sm:w-auto px-5 py-2.5 border border-[#D6D3D1] text-sm cursor-pointer"
            >
              العودة للموقع
            </button>
          </div>
        </div>
      </div>
    );
  }

  const unreadCount = bundle?.inquiries.filter((i) => i.status === 'new').length || 0;
  const needsSeeding =
    bundle &&
    !bundle.hasConfigDoc &&
    bundle.projects.length === 0 &&
    bundle.videos.length === 0;

  return (
    <div dir="rtl" className="min-h-screen bg-[#FAFAF9] flex flex-col lg:flex-row">
      {/* Dark Walnut Admin Sidebar */}
      <aside className="lg:w-64 lg:min-h-screen bg-[#1C1917] text-white flex flex-col justify-between shrink-0">
        <div>
          <div className="px-6 py-6 border-b border-white/10 flex items-center justify-between lg:block">
            <div
              dir="ltr"
              className="text-2xl font-bold text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Abo Nabel
            </div>
            <p className="text-xs text-white/60 mt-1 hidden lg:block">لوحة إدارة المحتوى</p>
          </div>

          <nav
            aria-label="أقسام لوحة المدير"
            className="flex lg:flex-col overflow-x-auto lg:overflow-visible p-3 lg:p-4 gap-1"
          >
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#8A6232] text-white font-medium'
                      : 'text-white/75 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'inquiries' && unreadCount > 0 && (
                    <span className="text-xs font-mono tabular-nums text-white/95">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2 hidden lg:block">
          <div className="text-xs text-white/60 truncate" dir="ltr">
            {user.email}
          </div>
          <button
            type="button"
            onClick={onExit}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs text-white border border-white/20 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span>معاينة الموقع</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs text-white/75 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Editing Surface */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl w-full mx-auto">
        <div className="lg:hidden flex items-center justify-between mb-6 pb-4 border-b border-[#E7E5E4]">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C1917] cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للموقع</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 text-xs text-[#991B1B] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>خروج</span>
          </button>
        </div>

        {loadingData && !bundle ? (
          <div className="py-20 text-center text-sm text-[#57534E]">جاري تحميل بيانات الموقع...</div>
        ) : bundle ? (
          <>
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div className="pb-5 border-b border-[#E7E5E4]">
                  <h1
                    className="text-3xl font-bold text-[#1C1917]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    أهلاً بك في إدارة {bundle.config.brandName}
                  </h1>
                  <p className="text-sm text-[#57534E] mt-1">
                    من هنا يمكنك تعديل كل نصوص الموقع والصور والفيديوهات والخدمات ومتابعة طلبات
                    العملاء.
                  </p>
                </div>

                {(needsSeeding || seedMessage) && (
                  <div className="bg-white border border-[#E7E5E4] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-2 text-sm font-bold text-[#1C1917]">
                        <Database className="w-4 h-4 text-[#8A6232]" aria-hidden="true" />
                        <span>تهيئة قاعدة البيانات بالمحتوى الجاهز</span>
                      </div>
                      <p className="text-xs text-[#57534E] leading-relaxed">
                        {seedMessage ||
                          'قاعدة البيانات فارغة حالياً. يمكنك بضغطة واحدة حفظ جميع المشاريع والفيديوهات والخدمات الافتراضية ثم تعديلها بحرية.'}
                      </p>
                    </div>
                    {needsSeeding && (
                      <button
                        type="button"
                        disabled={seeding}
                        onClick={handleSeedDatabase}
                        className="px-5 py-2.5 bg-[#8A6232] text-white text-sm font-medium hover:bg-[#704E27] disabled:opacity-60 cursor-pointer shrink-0"
                      >
                        {seeding ? 'جاري التهيئة...' : 'حفظ المحتوى الأولي'}
                      </button>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                  {[
                    { label: 'المشاريع والصور', value: bundle.projects.length, tab: 'projects' as AdminTab },
                    { label: 'الفيديوهات', value: bundle.videos.length, tab: 'videos' as AdminTab },
                    { label: 'الخدمات والشهادات', value: bundle.services.length + bundle.testimonials.length, tab: 'services' as AdminTab },
                    { label: 'طلبات العملاء الجديدة', value: unreadCount, tab: 'inquiries' as AdminTab },
                  ].map((card) => (
                    <button
                      key={card.label}
                      type="button"
                      onClick={() => setActiveTab(card.tab)}
                      className="text-right bg-white border border-[#E7E5E4] p-6 hover:border-[#8A6232] transition-colors cursor-pointer"
                    >
                      <div
                        className="text-4xl font-bold text-[#1C1917] tabular-nums mb-1"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {card.value}
                      </div>
                      <div className="text-xs text-[#57534E]">{card.label}</div>
                    </button>
                  ))}
                </div>

                <div className="bg-white border border-[#E7E5E4] p-6">
                  <h2 className="text-base font-bold text-[#1C1917] mb-3">إجراءات سريعة</h2>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('settings')}
                      className="px-4 py-2 bg-[#1C1917] text-white text-xs hover:bg-[#8A6232] cursor-pointer"
                    >
                      تعديل عنوان الموقع وأرقام التواصل
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('projects')}
                      className="px-4 py-2 border border-[#D6D3D1] text-[#1C1917] text-xs hover:border-[#8A6232] cursor-pointer"
                    >
                      إضافة صورة مشروع جديد
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('videos')}
                      className="px-4 py-2 border border-[#D6D3D1] text-[#1C1917] text-xs hover:border-[#8A6232] cursor-pointer"
                    >
                      إضافة فيديو جديد
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('inquiries')}
                      className="px-4 py-2 border border-[#D6D3D1] text-[#1C1917] text-xs hover:border-[#8A6232] cursor-pointer"
                    >
                      مراجعة رسائل العملاء
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <SiteSettingsTab
                config={bundle.config}
                onSaved={async (updated: SiteConfig) => {
                  setBundle((prev) => (prev ? { ...prev, config: updated, hasConfigDoc: true } : prev));
                  await onPublicDataChanged();
                }}
              />
            )}

            {activeTab === 'projects' && (
              <ProjectsTab projects={bundle.projects} onRefresh={handleRefreshAll} />
            )}

            {activeTab === 'videos' && (
              <VideosTab videos={bundle.videos} onRefresh={handleRefreshAll} />
            )}

            {activeTab === 'services' && (
              <ServicesReviewsTab
                services={bundle.services}
                testimonials={bundle.testimonials}
                onRefresh={handleRefreshAll}
              />
            )}

            {activeTab === 'inquiries' && (
              <InquiriesTab inquiries={bundle.inquiries} onRefresh={handleRefreshAll} />
            )}
          </>
        ) : null}
      </main>
    </div>
  );
}
