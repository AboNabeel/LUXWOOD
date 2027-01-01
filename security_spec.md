# Abo Nabel — Security Specification (Phase 0)

## 1. Data Invariants
1. Only a verified administrator (`email_verified == true` and either bootstrapped owner email `brahymfhd13@gmail.com` or UID present in `/admins/{uid}`) may mutate `/siteConfig`, `/projects`, `/videos`, `/services`, or `/testimonials`.
2. Unpublished drafts (`isPublished == false`) in `/projects`, `/videos`, `/services`, and `/testimonials` are never readable or listable by unauthenticated visitors or non-admins.
3. Customer inquiries (`/inquiries`) contain PII (`fullName`, `phone`, `email`, `message`) and are strictly **write-only for the public** (`create` with `status == 'new'` and `adminNote == ''`). Reading, listing, updating, or deleting inquiries is strictly restricted to verified admins.
4. Every document ID on single-document operations matches `^[a-zA-Z0-9_\-]+$` with length <= 128.
5. Every string field enforces strict `.size()` bounds and strict `keys().hasAll(...)` / `keys().hasOnly(...)` schema validation on create, plus `affectedKeys().hasOnly(...)` and `isValid*()` on update.
6. All `createdAt` and `updatedAt` timestamps must match `request.time`; `createdAt` is immutable on update.
7. Non-owners cannot self-assign admin roles in `/admins/{adminUid}`.

## 2. The "Dirty Dozen" Attack Payloads
1. Unverified email spoofing `brahymfhd13@gmail.com` attempting to update `/siteConfig/main`.
2. Anonymous visitor attempting `list` or `get` on `/inquiries`.
3. Visitor submitting `/inquiries/inq-1` with `status: "completed"` (state shortcutting).
4. Visitor injecting shadow field `isAdmin: true` into `/inquiries/inq-2`.
5. Visitor submitting `/inquiries/inq-3` with a 5000-char `message` (payload overflow).
6. Visitor submitting `/inquiries/inq-4` with a forged past `createdAt` timestamp.
7. Attacker using a 200-char malformed document ID `/projects/<invalid>` with spaces or `$`.
8. Authenticated non-admin attempting to create `/admins/{theirUid}` (privilege escalation).
9. Authenticated non-admin attempting to `create` or `delete` `/projects/p1`.
10. Anonymous visitor attempting to `get` an unpublished draft `/projects/draft1` where `isPublished == false`.
11. Admin updating `/projects/p1` with an invalid category enum `"سيارات"` (value poisoning).
12. Admin updating `/inquiries/inq-1` while mutating the immutable `createdAt` timestamp.
