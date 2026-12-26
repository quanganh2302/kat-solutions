# Architecture decisions

## V1

- Use Next.js with the App Router, TypeScript, and Tailwind CSS.
- Keep pages static-first and deploy on Vercel.
- Store structured page content in local typed modules so it can later move into a CMS without rewriting presentation components.
- Keep shared UI in `src/components/`, page-specific sections close to their route, and content models in `src/content/`.
- The contact form posts to EmailJS from the browser (`src/components/contact-form.tsx`); nothing is stored. Without its variables the form is not rendered.
- Live chat (owner approved, 2026-12-27) is on only when `DATABASE_URL` is set at build time. Without it the widget shows a fixed notice pointing to Contact.
  - Visitor widget: `src/components/chat-widget.tsx` → `/api/chat`. The conversation key (a random UUID) in the visitor's `localStorage` is what gives access to that conversation. Both sides poll every 4 seconds, or every 1.5 seconds for two minutes after a message. `vercel.json` runs functions in Singapore, next to the Neon database; keep them in the same region.
  - Owner inbox: `/admin` → `/api/admin/*`, code in `src/features/chat/`, tables in `db/schema.sql`. Sessions are signed with `ADMIN_PASSWORD`, so changing it signs everyone out.
  - Both sides show a sent message at once and save it in the background, one at a time; a failed one stays on screen with a retry button. Poll results that started before a write are dropped.
  - "On duty" counts only if `/admin` was open in the last 30 minutes, so visitors are not promised a reply when the owner forgets to switch it off.
  - Notification emails go out from the visitor's browser through EmailJS: one per unanswered round, plus one when the visitor leaves an email. An ad blocker can stop them; the message is still in the inbox.
  - Limits: 5 new conversations per hour per IP (stored hashed), 10 messages per minute, 200 per conversation, 5 wrong passwords per 15 minutes.
- Page titles, descriptions, canonical/hreflang and share-image tags come from `src/lib/seo.ts`; a new page needs an entry there, which also adds it to `sitemap.xml`. Unprefixed routes point their canonical to `/vi/...`.

## Growth boundaries

- Create `src/features/<feature>/` only when a domain has more than one route-level concern or needs its own components, types, validation schema, or service.
- Keep simple static sections in their route and shared pieces in `src/components/`; do not abstract only for symmetry.
- The future integration flow is `page/component → typed content or client form → Route Handler → provider or CMS service`.
- Keep API routes thin: validate input, call one service/provider boundary, return a typed response.

## Deferred work

### Email contact

The owner chose EmailJS from the browser (2026-12-27). If spam becomes a problem, move to a server-side Route Handler with an email provider. The intended recipient is `anh.doanquang98@gmail.com`. Keep API keys exclusively in Vercel environment variables. Validate the request with Zod, then add loading, success, error, and anti-spam behavior before exposing the endpoint.

### Localization

Vietnamese is the default locale and English is available through static `/vi/...` and `/en/...` routes. The switcher preserves the current page and exposes active and hover states. Keep translations in local typed data/modules; do not add another i18n library without a clear migration plan.

### Content management

The owner wants non-developers to update content eventually. Select a headless CMS only after defining editors, approval/publishing workflow, and the product/demo content model.

### Data and backend

Do not introduce Azure or a database until a real data requirement exists. For future relational leads/content needs, evaluate Azure SQL; keep browser clients away from database credentials.

## Quality automation

- The initial quality gate is `npm run lint` plus `npm run build`.
- Add a CI workflow only when the project has a remote repository and pull-request workflow. It should run the same two commands before merge.
