import type { ProjectCategory, ProjectItem, ServiceInquiryType } from '../types/site';

export interface ParsedVideoEmbed {
  kind: 'iframe' | 'video' | 'invalid';
  src: string;
}

export function sanitizeMediaUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^\/src\/assets\/images\/[a-zA-Z0-9_\-.]+$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function parseVideoEmbedUrl(raw: string): ParsedVideoEmbed {
  const safe = sanitizeMediaUrl(raw);
  if (!safe) {
    return { kind: 'invalid', src: '' };
  }

  try {
    const url = new URL(safe);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (url.pathname === '/watch') {
        const videoId = url.searchParams.get('v');
        if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
          return {
            kind: 'iframe',
            src: `https://www.youtube.com/embed/${videoId}?rel=0`,
          };
        }
      }
      const shortMatch = url.pathname.match(/^\/(embed|shorts)\/([a-zA-Z0-9_-]{6,20})/);
      if (shortMatch) {
        return {
          kind: 'iframe',
          src: `https://www.youtube.com/embed/${shortMatch[2]}?rel=0`,
        };
      }
    }

    if (host === 'youtu.be') {
      const videoId = url.pathname.replace('/', '').split('/')[0];
      if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
        return {
          kind: 'iframe',
          src: `https://www.youtube.com/embed/${videoId}?rel=0`,
        };
      }
    }

    if (host === 'vimeo.com') {
      const match = url.pathname.match(/^\/(\d{5,15})/);
      if (match) {
        return {
          kind: 'iframe',
          src: `https://player.vimeo.com/video/${match[1]}`,
        };
      }
    }

    if (host === 'player.vimeo.com' && /^\/video\/\d{5,15}/.test(url.pathname)) {
      return { kind: 'iframe', src: safe };
    }

    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url.pathname + url.search)) {
      return { kind: 'video', src: safe };
    }
  } catch {
    return { kind: 'invalid', src: '' };
  }

  return { kind: 'invalid', src: '' };
}

export function filterProjectsByCategory(
  projects: ProjectItem[],
  category: 'الكل' | ProjectCategory
): ProjectItem[] {
  const ordered = [...projects].sort((a, b) => a.order - b.order);
  if (category === 'الكل') {
    return ordered;
  }
  return ordered.filter((project) => project.category === category);
}

export interface InquiryFormInput {
  fullName: string;
  phone: string;
  email: string;
  serviceType: ServiceInquiryType;
  budget: string;
  message: string;
}

export interface InquiryValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof InquiryFormInput, string>>;
}

export function validateInquiryForm(input: InquiryFormInput): InquiryValidationResult {
  const errors: Partial<Record<keyof InquiryFormInput, string>> = {};
  const name = input.fullName.trim();
  const phone = input.phone.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (name.length < 2 || name.length > 100) {
    errors.fullName = 'يرجى إدخال الاسم الكامل (حرفين على الأقل).';
  }

  const digitsOnly = phone.replace(/[^\d]/g, '');
  if (digitsOnly.length < 7 || phone.length > 30) {
    errors.phone = 'يرجى إدخال رقم هاتف صحيح للتواصل.';
  }

  if (email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'صيغة البريد الإلكتروني غير صحيحة.';
  }

  if (message.length < 5 || message.length > 1500) {
    errors.message = 'يرجى كتابة تفاصيل طلبك أو المشروع (5 أحرف على الأقل).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildWhatsAppUrl(rawPhone: string, message?: string): string {
  const digits = rawPhone.replace(/[^\d]/g, '');
  if (!digits) return '';
  const base = `https://wa.me/${digits}`;
  if (!message || !message.trim()) return base;
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}

export function makeSafeDocId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'item';
  const rand = Math.random().toString(36).slice(2, 8);
  return `${cleanPrefix}-${Date.now().toString(36)}-${rand}`;
}
