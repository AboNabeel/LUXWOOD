import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  filterProjectsByCategory,
  makeSafeDocId,
  parseVideoEmbedUrl,
  sanitizeMediaUrl,
  validateInquiryForm,
} from './content';
import { DEFAULT_PROJECTS } from '../data/defaults';

test('sanitizeMediaUrl permits safe https and generated asset paths and rejects javascript', () => {
  assert.equal(
    sanitizeMediaUrl('/src/assets/images/hero_walnut_kitchen_1798824269199.jpg'),
    '/src/assets/images/hero_walnut_kitchen_1798824269199.jpg'
  );
  assert.equal(sanitizeMediaUrl('https://example.com/photo.jpg'), 'https://example.com/photo.jpg');
  assert.equal(sanitizeMediaUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeMediaUrl('data:text/html,<script>alert(1)</script>'), '');
});

test('parseVideoEmbedUrl converts YouTube, Vimeo, and direct MP4 links', () => {
  assert.deepEqual(parseVideoEmbedUrl('https://www.youtube.com/watch?v=aqz-KE-bpKQ'), {
    kind: 'iframe',
    src: 'https://www.youtube.com/embed/aqz-KE-bpKQ?rel=0',
  });
  assert.deepEqual(parseVideoEmbedUrl('https://youtu.be/ysz5S6PUM-U'), {
    kind: 'iframe',
    src: 'https://www.youtube.com/embed/ysz5S6PUM-U?rel=0',
  });
  assert.deepEqual(parseVideoEmbedUrl('https://vimeo.com/123456789'), {
    kind: 'iframe',
    src: 'https://player.vimeo.com/video/123456789',
  });
  assert.equal(parseVideoEmbedUrl('https://cdn.example.com/tour.mp4').kind, 'video');
  assert.equal(parseVideoEmbedUrl('javascript:alert(1)').kind, 'invalid');
});

test('filterProjectsByCategory filters accurately and preserves order', () => {
  const all = filterProjectsByCategory(DEFAULT_PROJECTS, 'الكل');
  assert.equal(all.length, DEFAULT_PROJECTS.length);
  const kitchens = filterProjectsByCategory(DEFAULT_PROJECTS, 'مطابخ');
  assert.equal(kitchens.length, 2);
  assert.ok(kitchens.every((item) => item.category === 'مطابخ'));
});

test('validateInquiryForm rejects missing or invalid fields without silently defaulting', () => {
  const invalid = validateInquiryForm({
    fullName: '',
    phone: '123',
    email: 'bad-email',
    serviceType: 'مطابخ',
    budget: '',
    message: 'مر',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.message);

  const valid = validateInquiryForm({
    fullName: 'أحمد العلي',
    phone: '+962 79 123 4567',
    email: 'ahmad@example.com',
    serviceType: 'مطابخ',
    budget: '5000 - 8000',
    message: 'أرغب في تصميم مطبخ خشب جوز مع جزيرة رخامية.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildWhatsAppUrl normalizes phone numbers and encodes Arabic messages', () => {
  const url = buildWhatsAppUrl('+962 79 123-4567', 'مرحباً أبو نبيل');
  assert.ok(url.startsWith('https://wa.me/962791234567?text='));
  assert.ok(decodeURIComponent(url).includes('مرحباً أبو نبيل'));
});

test('makeSafeDocId matches Firestore safe ID regex', () => {
  const id = makeSafeDocId('project!');
  assert.match(id, /^[a-zA-Z0-9_-]+$/);
});
