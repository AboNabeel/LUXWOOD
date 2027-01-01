import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONFIG,
  DEFAULT_TESTIMONIALS,
  DEFAULT_VIDEOS,
} from '../data/defaults';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  AdminUserItem,
  InquiryItem,
  InquiryStatus,
  ProjectItem,
  ServiceInquiryType,
  ServiceItem,
  SiteConfig,
  TestimonialItem,
  VideoItem,
} from '../types/site';
import { makeSafeDocId, sanitizeMediaUrl } from '../utils/content';

export interface PublicSiteData {
  config: SiteConfig;
  projects: ProjectItem[];
  videos: VideoItem[];
  services: ServiceItem[];
  testimonials: TestimonialItem[];
  isFromDatabase: boolean;
}

export async function fetchPublicSiteData(): Promise<PublicSiteData> {
  let config: SiteConfig = DEFAULT_SITE_CONFIG;
  let projects: ProjectItem[] = DEFAULT_PROJECTS;
  let videos: VideoItem[] = DEFAULT_VIDEOS;
  let services: ServiceItem[] = DEFAULT_SERVICES;
  let testimonials: TestimonialItem[] = DEFAULT_TESTIMONIALS;
  let isFromDatabase = false;

  try {
    const configSnap = await getDoc(doc(db, 'siteConfig', 'main'));
    if (configSnap.exists()) {
      config = { ...DEFAULT_SITE_CONFIG, ...(configSnap.data() as Partial<SiteConfig>) };
      isFromDatabase = true;
    }
  } catch {
    // Graceful fallback to bundled defaults if not yet seeded
  }

  try {
    const q = query(collection(db, 'projects'), where('isPublished', '==', true), limit(60));
    const snap = await getDocs(q);
    if (!snap.empty) {
      projects = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) }))
        .sort((a, b) => a.order - b.order);
      isFromDatabase = true;
    }
  } catch {
    // Keep default showcase projects on fresh DB
  }

  try {
    const q = query(collection(db, 'videos'), where('isPublished', '==', true), limit(40));
    const snap = await getDocs(q);
    if (!snap.empty) {
      videos = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<VideoItem, 'id'>) }))
        .sort((a, b) => a.order - b.order);
      isFromDatabase = true;
    }
  } catch {
    // Keep default showcase videos on fresh DB
  }

  try {
    const q = query(collection(db, 'services'), where('isPublished', '==', true), limit(24));
    const snap = await getDocs(q);
    if (!snap.empty) {
      services = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
        .sort((a, b) => a.order - b.order);
      isFromDatabase = true;
    }
  } catch {
    // Keep default services
  }

  try {
    const q = query(collection(db, 'testimonials'), where('isPublished', '==', true), limit(24));
    const snap = await getDocs(q);
    if (!snap.empty) {
      testimonials = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<TestimonialItem, 'id'>) }))
        .sort((a, b) => a.order - b.order);
      isFromDatabase = true;
    }
  } catch {
    // Keep default testimonials
  }

  return { config, projects, videos, services, testimonials, isFromDatabase };
}

export interface AdminBundle {
  config: SiteConfig;
  hasConfigDoc: boolean;
  projects: ProjectItem[];
  videos: VideoItem[];
  services: ServiceItem[];
  testimonials: TestimonialItem[];
  inquiries: InquiryItem[];
  admins: AdminUserItem[];
}

export async function fetchAdminBundle(): Promise<AdminBundle> {
  const [configSnap, projectsSnap, videosSnap, servicesSnap, testimonialsSnap, inquiriesSnap] =
    await Promise.all([
      getDoc(doc(db, 'siteConfig', 'main')).catch((err) =>
        handleFirestoreError(err, OperationType.GET, 'siteConfig/main')
      ),
      getDocs(query(collection(db, 'projects'), limit(100))).catch((err) =>
        handleFirestoreError(err, OperationType.LIST, 'projects')
      ),
      getDocs(query(collection(db, 'videos'), limit(100))).catch((err) =>
        handleFirestoreError(err, OperationType.LIST, 'videos')
      ),
      getDocs(query(collection(db, 'services'), limit(50))).catch((err) =>
        handleFirestoreError(err, OperationType.LIST, 'services')
      ),
      getDocs(query(collection(db, 'testimonials'), limit(50))).catch((err) =>
        handleFirestoreError(err, OperationType.LIST, 'testimonials')
      ),
      getDocs(query(collection(db, 'inquiries'), limit(100))).catch((err) =>
        handleFirestoreError(err, OperationType.LIST, 'inquiries')
      ),
    ]);

  let admins: AdminUserItem[] = [];
  try {
    const adminsSnap = await getDocs(query(collection(db, 'admins'), limit(50)));
    admins = adminsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AdminUserItem, 'id'>),
    }));
  } catch {
    admins = [];
  }

  const sortByOrder = <T extends { order: number }>(items: T[]) =>
    items.sort((a, b) => a.order - b.order);

  const sortByNewest = (items: InquiryItem[]) =>
    items.sort((a, b) => {
      const aSec =
        a.createdAt && typeof a.createdAt === 'object' && 'seconds' in a.createdAt
          ? Number((a.createdAt as { seconds: number }).seconds)
          : 0;
      const bSec =
        b.createdAt && typeof b.createdAt === 'object' && 'seconds' in b.createdAt
          ? Number((b.createdAt as { seconds: number }).seconds)
          : 0;
      return bSec - aSec;
    });

  return {
    config: configSnap.exists()
      ? { ...DEFAULT_SITE_CONFIG, ...(configSnap.data() as Partial<SiteConfig>) }
      : DEFAULT_SITE_CONFIG,
    hasConfigDoc: configSnap.exists(),
    projects: sortByOrder(
      projectsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) }))
    ),
    videos: sortByOrder(
      videosSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<VideoItem, 'id'>) }))
    ),
    services: sortByOrder(
      servicesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
    ),
    testimonials: sortByOrder(
      testimonialsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<TestimonialItem, 'id'>),
      }))
    ),
    inquiries: sortByNewest(
      inquiriesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryItem, 'id'>) }))
    ),
    admins,
  };
}

export async function checkIsAdminUser(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function seedInitialContentToFirestore(): Promise<void> {
  const batch = writeBatch(db);
  const now = serverTimestamp();

  batch.set(doc(db, 'siteConfig', 'main'), buildSiteConfigPayload(DEFAULT_SITE_CONFIG));

  for (const project of DEFAULT_PROJECTS) {
    batch.set(doc(db, 'projects', project.id), {
      title: project.title,
      category: project.category,
      summary: project.summary,
      description: project.description,
      imageUrl: project.imageUrl,
      material: project.material,
      dimensions: project.dimensions || '',
      location: project.location || '',
      year: project.year,
      order: project.order,
      isFeatured: project.isFeatured,
      isPublished: project.isPublished,
      createdAt: now,
      updatedAt: now,
    });
  }

  for (const video of DEFAULT_VIDEOS) {
    batch.set(doc(db, 'videos', video.id), {
      title: video.title,
      category: video.category,
      description: video.description || '',
      videoUrl: video.videoUrl,
      thumbnailUrl: video.thumbnailUrl,
      duration: video.duration || '',
      order: video.order,
      isPublished: video.isPublished,
      createdAt: now,
      updatedAt: now,
    });
  }

  for (const service of DEFAULT_SERVICES) {
    batch.set(doc(db, 'services', service.id), {
      number: service.number,
      title: service.title,
      description: service.description,
      order: service.order,
      isPublished: service.isPublished,
      createdAt: now,
      updatedAt: now,
    });
  }

  for (const testimonial of DEFAULT_TESTIMONIALS) {
    batch.set(doc(db, 'testimonials', testimonial.id), {
      clientName: testimonial.clientName,
      clientRole: testimonial.clientRole,
      quote: testimonial.quote,
      projectRef: testimonial.projectRef || '',
      order: testimonial.order,
      isPublished: testimonial.isPublished,
      createdAt: now,
      updatedAt: now,
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed-initial-content');
  }
}

function buildSiteConfigPayload(config: SiteConfig) {
  return {
    brandName: config.brandName.trim().slice(0, 80),
    tagline: config.tagline.trim().slice(0, 140),
    heroTitle: config.heroTitle.trim().slice(0, 160),
    heroSubtitle: config.heroSubtitle.trim().slice(0, 420),
    heroImageUrl: sanitizeMediaUrl(config.heroImageUrl) || DEFAULT_SITE_CONFIG.heroImageUrl,
    heroCtaLabel: config.heroCtaLabel.trim().slice(0, 60),
    aboutTitle: config.aboutTitle.trim().slice(0, 140),
    aboutBody: config.aboutBody.trim().slice(0, 1200),
    aboutImageUrl: sanitizeMediaUrl(config.aboutImageUrl) || DEFAULT_SITE_CONFIG.aboutImageUrl,
    statYearsValue: config.statYearsValue.trim().slice(0, 30),
    statYearsLabel: config.statYearsLabel.trim().slice(0, 60),
    statProjectsValue: config.statProjectsValue.trim().slice(0, 30),
    statProjectsLabel: config.statProjectsLabel.trim().slice(0, 60),
    statWarrantyValue: config.statWarrantyValue.trim().slice(0, 30),
    statWarrantyLabel: config.statWarrantyLabel.trim().slice(0, 60),
    statCustomValue: config.statCustomValue.trim().slice(0, 30),
    statCustomLabel: config.statCustomLabel.trim().slice(0, 60),
    phone: config.phone.trim().slice(0, 40),
    whatsapp: config.whatsapp.trim().slice(0, 40),
    email: config.email.trim().slice(0, 120),
    address: config.address.trim().slice(0, 240),
    workingHours: config.workingHours.trim().slice(0, 160),
    instagramUrl: sanitizeMediaUrl(config.instagramUrl || '').slice(0, 300),
    facebookUrl: sanitizeMediaUrl(config.facebookUrl || '').slice(0, 300),
    youtubeUrl: sanitizeMediaUrl(config.youtubeUrl || '').slice(0, 300),
    tiktokUrl: sanitizeMediaUrl(config.tiktokUrl || '').slice(0, 300),
    footerNote: (config.footerNote || '').trim().slice(0, 220),
    updatedAt: serverTimestamp(),
  };
}

export async function saveSiteConfig(config: SiteConfig): Promise<void> {
  const payload = buildSiteConfigPayload(config);
  try {
    await setDoc(doc(db, 'siteConfig', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteConfig/main');
  }
}

export async function saveProject(
  input: Omit<ProjectItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<string> {
  const id = input.id || makeSafeDocId('proj');
  const safeUrl = sanitizeMediaUrl(input.imageUrl);
  if (!safeUrl) {
    throw new Error('رابط الصورة غير صالح. يرجى إدخال رابط https أو اختيار صورة من المعرض.');
  }
  const common = {
    title: input.title.trim().slice(0, 120),
    category: input.category,
    summary: input.summary.trim().slice(0, 240),
    description: input.description.trim().slice(0, 1200),
    imageUrl: safeUrl.slice(0, 600),
    material: input.material.trim().slice(0, 100),
    dimensions: (input.dimensions || '').trim().slice(0, 80),
    location: (input.location || '').trim().slice(0, 100),
    year: input.year.trim().slice(0, 12),
    order: Number.isFinite(input.order) ? Math.max(0, Math.min(10000, Math.round(input.order))) : 0,
    isFeatured: Boolean(input.isFeatured),
    isPublished: Boolean(input.isPublished),
    updatedAt: serverTimestamp(),
  };

  try {
    if (input.id) {
      await updateDoc(doc(db, 'projects', id), common);
    } else {
      await setDoc(doc(db, 'projects', id), { ...common, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, `projects/${id}`);
  }
}

export async function removeProject(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
  }
}

export async function saveVideo(
  input: Omit<VideoItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<string> {
  const id = input.id || makeSafeDocId('vid');
  const safeVideo = sanitizeMediaUrl(input.videoUrl);
  const safeThumb = sanitizeMediaUrl(input.thumbnailUrl);
  if (!safeVideo || !safeThumb) {
    throw new Error('يرجى التأكد من صحة رابط الفيديو ورابط الصورة المصغرة.');
  }
  const common = {
    title: input.title.trim().slice(0, 120),
    category: input.category,
    description: (input.description || '').trim().slice(0, 600),
    videoUrl: safeVideo.slice(0, 600),
    thumbnailUrl: safeThumb.slice(0, 600),
    duration: (input.duration || '').trim().slice(0, 20),
    order: Number.isFinite(input.order) ? Math.max(0, Math.min(10000, Math.round(input.order))) : 0,
    isPublished: Boolean(input.isPublished),
    updatedAt: serverTimestamp(),
  };

  try {
    if (input.id) {
      await updateDoc(doc(db, 'videos', id), common);
    } else {
      await setDoc(doc(db, 'videos', id), { ...common, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, `videos/${id}`);
  }
}

export async function removeVideo(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'videos', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `videos/${id}`);
  }
}

export async function saveService(
  input: Omit<ServiceItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<string> {
  const id = input.id || makeSafeDocId('srv');
  const common = {
    number: input.number.trim().slice(0, 10),
    title: input.title.trim().slice(0, 120),
    description: input.description.trim().slice(0, 500),
    order: Number.isFinite(input.order) ? Math.max(0, Math.min(10000, Math.round(input.order))) : 0,
    isPublished: Boolean(input.isPublished),
    updatedAt: serverTimestamp(),
  };

  try {
    if (input.id) {
      await updateDoc(doc(db, 'services', id), common);
    } else {
      await setDoc(doc(db, 'services', id), { ...common, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, `services/${id}`);
  }
}

export async function removeService(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
  }
}

export async function saveTestimonial(
  input: Omit<TestimonialItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<string> {
  const id = input.id || makeSafeDocId('rev');
  const common = {
    clientName: input.clientName.trim().slice(0, 80),
    clientRole: input.clientRole.trim().slice(0, 120),
    quote: input.quote.trim().slice(0, 600),
    projectRef: (input.projectRef || '').trim().slice(0, 100),
    order: Number.isFinite(input.order) ? Math.max(0, Math.min(10000, Math.round(input.order))) : 0,
    isPublished: Boolean(input.isPublished),
    updatedAt: serverTimestamp(),
  };

  try {
    if (input.id) {
      await updateDoc(doc(db, 'testimonials', id), common);
    } else {
      await setDoc(doc(db, 'testimonials', id), { ...common, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      input.id ? OperationType.UPDATE : OperationType.CREATE,
      `testimonials/${id}`
    );
  }
}

export async function removeTestimonial(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'testimonials', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `testimonials/${id}`);
  }
}

export async function submitPublicInquiry(input: {
  fullName: string;
  phone: string;
  email: string;
  serviceType: ServiceInquiryType;
  budget: string;
  message: string;
}): Promise<string> {
  const id = makeSafeDocId('inq');
  try {
    await setDoc(doc(db, 'inquiries', id), {
      fullName: input.fullName.trim().slice(0, 100),
      phone: input.phone.trim().slice(0, 30),
      email: input.email.trim().slice(0, 120),
      serviceType: input.serviceType,
      budget: input.budget.trim().slice(0, 80),
      message: input.message.trim().slice(0, 1500),
      status: 'new',
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `inquiries/${id}`);
  }
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
  adminNote: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status,
      adminNote: adminNote.trim().slice(0, 600),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `inquiries/${id}`);
  }
}

export async function removeInquiry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `inquiries/${id}`);
  }
}
