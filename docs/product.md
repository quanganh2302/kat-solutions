# Product brief

## Purpose

Kat Solutions is a B2B software company website. It demonstrates solutions to factory owners and business owners who want to digitize, automate, or better manage production and operations.

The primary conversion goal is a contact request. In V1 the contact page is visual only; email delivery will be added later.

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
- Real demo links for approved products only (ASA, teaching center, Wonders shoe shop), listed in `src/content/projects.ts`; the eight homepage areas link to `/projects?area=<id>`, and areas without a demo show "Sắp ra mắt"
- Public trial accounts on each project card must be view-only, enforced by the demo app itself, with sample data only
- Figma-matched desktop, tablet, and mobile layouts
- UI-only chat widget on every page (owner approved, 2026-12-27). It is not connected to any bot: each message gets a fixed notice pointing to the contact page

## Out of scope for V1

- Email submission, working chatbot (replies), database, authentication, CMS, and analytics

## Content integrity

Use only approved text and case studies from the Figma design or material supplied by the owner. Project cards are featured projects: their copy describes what KAT can build in that domain and may go beyond the demo (owner decision, 2026-12-26). Never fabricate client names, numerical results, testimonials, or integration claims.
