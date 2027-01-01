export type ProjectCategory = 'مطابخ' | 'موبيليا' | 'غرف نوم' | 'خزائن' | 'ديكور خشبي';
export type VideoCategory = 'مطابخ' | 'موبيليا' | 'الورشة' | 'خزائن' | 'ديكور خشبي';
export type ServiceInquiryType =
  | 'مطابخ'
  | 'موبيليا'
  | 'غرف نوم'
  | 'خزائن'
  | 'ديكور خشبي'
  | 'استشارة عامة';
export type InquiryStatus = 'new' | 'contacted' | 'completed';

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'مطابخ',
  'موبيليا',
  'غرف نوم',
  'خزائن',
  'ديكور خشبي',
];

export const VIDEO_CATEGORIES: VideoCategory[] = [
  'مطابخ',
  'موبيليا',
  'الورشة',
  'خزائن',
  'ديكور خشبي',
];

export const SERVICE_INQUIRY_TYPES: ServiceInquiryType[] = [
  'مطابخ',
  'موبيليا',
  'غرف نوم',
  'خزائن',
  'ديكور خشبي',
  'استشارة عامة',
];

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'جديد',
  contacted: 'تم التواصل',
  completed: 'مكتمل',
};

export interface SiteConfig {
  brandName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  heroCtaLabel: string;
  aboutTitle: string;
  aboutBody: string;
  aboutImageUrl: string;
  statYearsValue: string;
  statYearsLabel: string;
  statProjectsValue: string;
  statProjectsLabel: string;
  statWarrantyValue: string;
  statWarrantyLabel: string;
  statCustomValue: string;
  statCustomLabel: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  workingHours: string;
  instagramUrl?: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  tiktokUrl?: string;
  footerNote?: string;
  updatedAt?: unknown;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  summary: string;
  description: string;
  imageUrl: string;
  material: string;
  dimensions?: string;
  location?: string;
  year: string;
  order: number;
  isFeatured: boolean;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VideoItem {
  id: string;
  title: string;
  category: VideoCategory;
  description?: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration?: string;
  order: number;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
  order: number;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  clientRole: string;
  quote: string;
  projectRef?: string;
  order: number;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InquiryItem {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  serviceType: ServiceInquiryType;
  budget?: string;
  message: string;
  status: InquiryStatus;
  adminNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminUserItem {
  id: string;
  email: string;
  displayName?: string;
  createdAt?: unknown;
}

export const BOOTSTRAPPED_ADMIN_EMAIL = 'brahymfhd13@gmail.com';
