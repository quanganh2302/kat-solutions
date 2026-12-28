# Product brief

## Purpose

Kat Solutions is a B2B software company website. It demonstrates solutions to factory owners and business owners who want to digitize, automate, or better manage production and operations.

The primary conversion goal is a contact request. The contact form sends through EmailJS (same approach as the owner's portfolio) and stays hidden until its three `VITE_EMAILJS_*` variables are set; until then visitors use the email button.

## Solution domains

- ERP and CRM
- Web platforms and business applications
- AI and process automation, including factory applications/RPA
- Computer Vision
- Data and integration appear as supporting capabilities in the homepage ecosystem

## V1 scope

- Vietnamese is the default language, with an English translation for each public page
- Four page types: home, projects, about, contact; each is available at `/vi/...` and `/en/...`
- Static presentation content
- Real demo links for approved products only (ASA, teaching center, Wonders shoe shop, Factory Trace), listed in `src/content/projects.ts`; the eight homepage areas link to `/projects?area=<id>`, and areas without a demo show "Sắp ra mắt"
- Public trial accounts on each project card must be view-only, enforced by the demo app itself, with sample data only
- Figma-matched desktop, tablet, and mobile layouts
- Live chat on every page: visitors talk to the owner, who replies from `/admin`. When no one is on duty the visitor is asked for an email. The bot is a later step; its draft knowledge is in `docs/chatbot-knowledge.md`.

## Out of scope for V1

- Chatbot answers, visitor accounts, CMS, and analytics

## Content integrity

Use only approved text and case studies from the Figma design or material supplied by the owner. Project cards are featured projects: their copy describes what KAT can build in that domain and may go beyond the demo (owner decision, 2026-12-26). Never fabricate client names, numerical results, testimonials, or integration claims.
