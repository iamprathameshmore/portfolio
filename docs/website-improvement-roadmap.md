# Strix Website — Consolidated Improvement Roadmap

> **Repository:** `strix-engineering-studio/strix-website`  
> **Production:** https://strix.website  
> **Current architecture:** Astro 7 + React 19 + MDX + Tailwind CSS 4  
> **Target:** `main`  
> **Objective:** Improve visual quality, design consistency, commercial positioning, portfolio presentation, conversion readiness, and engineering maintainability.

The intended result is a focused, premium product engineering studio website. Use Wednesday's clarity, hierarchy, and commercial storytelling as a reference for quality, not as a design to copy.

## Scope and delivery rules

- Execute phases in dependency order; do not redesign downstream components before the design foundation is approved.
- Keep the current production experience stable while work is in progress.
- Use verified project facts, screenshots, metrics, client names, testimonials, and delivery status only.
- Do not add a contact form until the submission endpoint, validation, spam protection, notifications, and success/error states are tested.
- Keep Astro as the production routing framework. Treat legacy Next.js-era code as audit scope; do not delete it until references and build/runtime usage have been checked.
- Keep React islands for genuinely interactive UI; use Astro for static page composition and MDX for editorial/case-study content.
- Avoid adding unnecessary service/repository abstractions or duplicating components.
- Each phase should be implemented and reviewed independently, with acceptance criteria verified before progressing.
- This roadmap PR documents and tracks the work; it does not claim the implementation tasks are already complete.

## Phase 1 — Design system and visual foundation

**Priority:** P0 · Critical

### Tasks
- [x] Consolidate CSS variables into one source of design tokens.
- [x] Remove duplicate and conflicting colour definitions.
- [x] Standardize the Strix palette:
  - Burnt orange: `#F7931E`
  - Antique gold: `#D4AF75`
  - Deep brown: `#2A1E17`
  - Warm white: `#FAF8F3`
- [x] Remove the conflicting portfolio accent `#E97937`, or explicitly document its semantic role and permitted usage.
- [x] Explicitly load Instrument Serif (or an approved display alternative).
- [x] Explicitly load Inter Variable for body typography.
- [x] Load a monospace font for technical labels.
- [x] Define a consistent type scale for display, headings, body, captions, and metadata.
- [x] Standardize content widths, grid, responsive spacing, and breakpoints.
- [ ] Migrate shared component borders, shadows, radii, surfaces, buttons, links, hover, focus, and transitions to the new tokens.
- [x] Define shared light/dark semantic tokens and theme behaviour.
- [ ] Visually verify both themes across mobile, tablet, and desktop after browser QA.
- [x] Document the final design tokens and usage rules.

**Acceptance criteria**
- There is one documented source of truth for global design tokens.
- No unintended conflicting palette or typography definitions remain.
- Fonts load in production and typography is consistent across pages.
- Core components render consistently in both supported themes and at mobile, tablet, and desktop widths.

**Deliverable:** A documented, consistent Strix design system.

**Implementation update:** The global token layer now owns the brand palette, semantic surfaces, typography, layout, radius, shadow, and transition tokens. Legacy portfolio variables are aliases to the same tokens. Instrument Serif and Geist Mono are explicitly loaded in the shared layout; Inter Variable remains locally bundled. Shared component migration to every new radius/shadow/transition token and visual browser QA remain outstanding.

## Phase 2 — Header, navigation, and footer

**Priority:** P0 · Critical  
**Dependency:** Phase 1

### Tasks
- [x] Redesign navigation to be minimal and commercially focused.
- [x] Use the Strix logo and wordmark consistently.
- [x] Consolidate primary navigation to Home, Work, Services, About, Insights, and Contact.
- [x] Add a prominent “Discuss a Project” CTA.
- [x] Reduce the navigation prominence of Tools and Products; retain access through appropriate secondary destinations.
- [x] Improve mobile navigation, keyboard operation, and accessible labels.
- [x] Standardize active navigation states.
- [ ] Visually verify theme-toggle placement and behaviour across supported themes and viewports.
- [x] Redesign the footer with studio description, contact details, navigation, and social links.
- [ ] Verify the shared header and footer across every public route.

**Acceptance criteria**
- All primary routes are reachable in desktop and mobile navigation.
- Mobile navigation is keyboard-accessible and does not overflow.
- CTA, theme toggle, active states, header, and footer work consistently across pages.

**Deliverable:** A consistent site-wide shell.

**Implementation update:** The primary navigation now prioritizes Home, Work, Services, About, and Insights, with a prominent Discuss a Project action. Products and developer tools are secondary footer destinations. Active route states, mobile menu state/keyboard dismissal, semantic theme tokens, and the shared responsive footer have been implemented. Theme-toggle visual verification and route-by-route QA remain outstanding.

## Phase 3 — Homepage redesign

**Priority:** P0 · Critical  
**Dependencies:** Phases 1–2

### 3.1 Hero
- [x] Clarify the product engineering positioning and supporting copy.
- [x] Evaluate the suggested headline: **“Build products that work beyond launch.”**
- [x] Use concise supporting copy describing the studio's work with startups and growing businesses.
- [x] Replace the abstract system-map illustration with actual product imagery or a deliberate, art-directed product composition.
- [x] Reduce decorative labels and nonessential metadata.
- [x] Simplify CTA hierarchy and placement.
- [x] Add a concise credibility statement based only on verifiable facts.
- [ ] Validate the hero at mobile, tablet, and desktop breakpoints in a real browser.

Suggested supporting copy: “A product engineering studio helping startups and growing businesses design, build, and evolve reliable digital products.”

### 3.2 Credibility
- [x] Add a compact credibility strip.
- [x] Show verified client engagements and delivery experience.
- [x] Highlight relevant engineering capabilities.
- [ ] Use only verified client names, metrics, and testimonials; omit unsupported claims.

### 3.3 Selected work
- [x] Redesign project cards with consistent image ratios and metadata.
- [x] Prioritize Hugged, MagicalStones, and Classes360 where current status and evidence support featuring them.
- [ ] Add actual product screenshots rather than generic decorative imagery.
- [x] Increase the visual prominence of selected flagship work.
- [x] Reduce excessive technology labels.
- [x] Distinguish client engagements from Strix-owned products and experiments.
- [ ] Add verified product-interface screenshots and link each selected project to its appropriate case study or product overview.

### 3.4 Services
- [x] Consolidate the current capability categories into four understandable service groups:
  1. Product discovery and architecture.
  2. Web and platform engineering.
  3. Mobile application engineering.
  4. Backend, cloud, and AI systems.
- [ ] Link each service group to a detailed service page.

### 3.5 Process
- [x] Present a clear engineering delivery process: Discovery and research → Product definition and architecture → Engineering and validation → Release and evolution.
- [x] Remove repetitive engineering-philosophy statements.

### 3.6 Why Strix
- [x] Explain direct engineering ownership.
- [x] Explain architecture-first decision-making.
- [x] Explain transparent delivery.
- [x] Explain long-term product support.
- [ ] Support each differentiator with specific examples from the case studies.

### 3.7 Insights and conversion
- [x] Feature up to three relevant engineering articles.
- [x] Add a strong final CTA.
- [x] Make the project inquiry path obvious.
- [x] Remove redundant or low-value homepage sections.

**Acceptance criteria**
- The homepage presents a coherent sequence: positioning → proof → selected work → services → process/differentiation → insights → inquiry.
- Every major section has a clear purpose and visual hierarchy.
- Featured claims and project status are verifiable.
- The page is responsive and the primary CTA is easy to locate.

**Deliverable:** A focused homepage with a clear commercial narrative.

**Implementation update:** Replaced the abstract system-map hero with an editorial product-engineering statement, simplified the CTA hierarchy, and added a compact credibility strip based on the current project records. The homepage now features Hugged, MagicalStones, and Classes360 with explicit status/ownership labels and concise technology scope; four linked service groups; a four-step delivery process; studio operating principles; three existing engineering articles; and a single final inquiry CTA. Removed the extra embedded Hugged previews from the homepage to avoid repeating the same project surface. The repository does not currently contain the referenced Hugged screenshot assets, and the existing production-systems images are editorial illustrations rather than product UI. Genuine screenshots and browser-based responsive verification remain open. Classes360 is labelled only as a product in development because its ownership is not specified in the current product content.

## Phase 4 — Portfolio and case studies

**Priority:** P0 · Critical  
**Dependency:** Phase 3

### 4.1 Portfolio model
- [x] Separate client projects, studio-owned products, and experiments.
- [x] Define consistent project metadata (role, category, status, platform, and timeframe where verified).
- [x] Standardize project image ratios and card composition.
- [x] Improve portfolio filters and categorization where they add useful discovery.
- [x] Remove duplicate project presentations.
- [x] Verify every displayed project status before publishing.

### 4.2 Hugged case study
- [x] Create a strong visual introduction.
- [x] Explain the product context and business requirements.
- [x] Present the Flutter mobile application.
- [x] Present the public website and admin console.
- [x] Explain the Firebase backend architecture.
- [x] Explain Razorpay payment workflows.
- [x] Explain notification infrastructure.
- [x] Include the verified Hugged mobile OTP verification screen. Public website and admin-console screenshots remain outstanding.
- [x] Document meaningful engineering challenges and decisions.
- [x] Clearly distinguish delivered functionality from ongoing work.

### 4.3 MagicalStones case study
- [x] Present the storefront and commerce experience.
- [x] Show product discovery and catalogue.
- [x] Show product detail experience.
- [x] Show cart and checkout.
- [x] Show order management.
- [x] Explain Firebase integration.
- [ ] Add approved storefront and console screenshots. Current repo contains the MagicalStones logo, not product UI captures.
- [x] Document meaningful engineering decisions and delivery scope.

### 4.4 Classes360 case study
- [x] Explain the institute operations problem.
- [x] Present enquiry and admission workflows where implemented.
- [x] Present student management where implemented.
- [x] Present administrative workflows where implemented.
- [ ] Add approved Classes360 screenshots when available.
- [x] Clearly identify current development and release status.

### 4.5 Other projects
- [x] Present Imrabo accurately as a Strix-owned product initiative.
- [x] Present H2Go according to its verified development stage.
- [ ] Review MK Basketball and The Vivaah Tales for portfolio suitability.
- [x] Do not present prototypes or experiments as completed client deliveries.

**Acceptance criteria**
- Every featured project has accurate ownership and status.
- Case studies explain context, scope, implementation, and engineering decisions.
- Screenshots are genuine and current.
- No fabricated metrics, testimonials, outcomes, or client claims are published.

**Deliverable:** A credible, visually rich engineering portfolio.

**Implementation update:** The portfolio now separates client case studies, client products, studio products, experiments, and anonymized engineering projects. Added explicit engagement-role metadata and a product-to-case-study relationship to avoid listing MagicalStones twice in the combined work index. Fixed Hugged's broken screenshot paths to the existing `public/projects/hugged/` assets and verified the three images are real product promotional/onboarding screens. Added a MagicalStones storefront case study using only the documented public scope; no metrics, payment-provider name, client quote, or unverified console features are claimed. Product cards no longer use generic `production-systems` illustrations as if they were product screenshots; actual logos or a typographic fallback are used instead. Classes360 remains an in-development product profile, not a published client case study, because ownership and delivery evidence are not established in the current project content. Genuine MagicalStones and Classes360 interface screenshots, additional Hugged web/console evidence, and MK Basketball/The Vivaah Tales suitability review remain open.

## Phase 5 — Individual website pages

**Priority:** P1 · High

| Route | Required work |
| --- | --- |
| `/work/` | Redesign portfolio listing and useful filters. |
| `/case-studies/` | Improve case-study discovery and presentation. |
| `/services/` | Create structured service pages. |
| `/about/` | Explain studio identity, philosophy, and working model. |
| `/insights/` | Improve article listing and editorial layout. |
| `/contact/` | Provide a tested project inquiry experience and direct contact options. |
| `/technology-decisions/` | Explain engineering choices and stack where useful. |
| `/tools/` | Keep developer tools as a secondary offering. |

### Shared page tasks
- [x] Standardize page headers and section spacing.
- [x] Add breadcrumbs where they improve orientation.
- [x] Standardize page metadata.
- [x] Improve empty states and error pages.
- [x] Add relevant related-content links.
- [x] Ensure CTA placement is consistent and contextually appropriate.

**Acceptance criteria**
- [ ] All published routes have consistent layout, metadata, navigation, responsive behaviour, and useful cross-links.
- [ ] No dead links or accidental empty pages remain.


**Implementation update:** Strengthened the About page with a clear studio positioning statement, working model, principles, and links into services, work, and insights. Reworked Services discovery to explain Validate / Launch / Improve and added an engagement-scoping explanation; service detail pages now share a clearer structure and CTA. Removed the generic “Evidence from Strix work” blocks from service detail pages because several entries contained quantified or outcome claims that were not independently supported by the current public project evidence. Improved Insights with topic filters, client-side title/summary search, an empty state, article author/date metadata, related reading, share links, and contextual CTAs. Updated the 404 page with recovery links. Contact now explains that the static site does not have a verified server-side form endpoint and provides a prefilled direct-email brief instead of implying that a form submission works. The Privacy Policy was corrected to disclose the globally loaded Google Tag Manager container and the fact that the current cookie preference does not gate its loading. Remaining: route-by-route link verification, browser-based responsive/theme QA, confirmation of live Tag Manager container behaviour, and a tested inquiry backend (tracked in Phase 6).## Phase 6 — Contact and lead conversion

**Priority:** P1 · High  
**Dependency:** Contact page scope confirmed

### Agreed inquiry flow
- [x] Keep the inquiry short and limited to two steps.
- [x] Step 1: let visitors select one or more services — App, Website, and/or AI.
- [x] Step 2: ask for the estimated project budget in INR.
- [x] Validate that at least one service and one budget range are selected.
- [x] Generate a prefilled WhatsApp message with the selected services and budget.
- [x] Open the WhatsApp conversation for **+91 84213 34187**.
- [x] Keep direct email and WhatsApp contact options available.
- [ ] Verify the complete flow on mobile and desktop, including WhatsApp app and WhatsApp Web handoff.

### Submission behaviour
The website does not send a message in the background. It opens WhatsApp with a prefilled message; the visitor reviews the message and presses **Send** in WhatsApp. This avoids collecting personal information or requiring a server-side form endpoint for this simple inquiry flow.

**Acceptance criteria**
- Visitors can complete the inquiry in two short steps.
- Service selection supports multiple choices.
- A budget selection is required.
- The generated message includes all selected services and the chosen budget.
- The WhatsApp destination is exactly +91 84213 34187.
- The visitor is clearly told that they must press Send in WhatsApp.

**Deliverable:** A two-step project inquiry flow that hands off to WhatsApp.

**Implementation update:** Replaced the previous email-only contact placeholder with a two-step Astro form. Step one collects service interest (App, Website, AI; multiple selections allowed). Step two collects a budget range in INR. The form validates both steps and creates a URL-encoded WhatsApp message for +91 84213 34187. No API endpoint, database, or server-side submission is required. WhatsApp requires the visitor to press Send after reviewing the prefilled message.

## Phase 7 — Engineering architecture and code cleanup

**Priority:** P1 · High

### 7.1 Production architecture
- [x] Keep Astro as the single production routing framework.
- [x] Audit all legacy Next.js-era source files.
- [x] Identify unused Next.js pages and components.
- [x] Trace imports, route references, scripts, tests, and build/runtime usage before removing anything.
- [ ] Remove obsolete homepage implementations only after verifying they are not used.
- [ ] Remove unused 3D components and animation dependencies only when confirmed unnecessary.
- [x] Ensure Astro owns all public routes.
- [x] Use React only for genuinely interactive components.
- [x] Maintain MDX content collections as the source of truth for editorial content.

### 7.2 Component architecture
Use the existing architecture consistently:

| Layer | Responsibility |
| --- | --- |
| `pages/` | Route definitions |
| `layouts/` | Shared page layouts |
| `components/layout/` | Header, footer, and global layout components |
| `components/sections/` | Page-specific sections |
| `components/react/` | Interactive React components |
| `content/` | MDX content |
| `styles/` | Design tokens and shared styling |
| `seo/` | SEO configuration and content |

- [x] Identify reusable components and clear ownership.
- [x] Avoid unnecessary component duplication.
- [x] Standardize component naming and TypeScript types.
- [ ] Remove unused CSS after confirming no active usage.
- [ ] Remove conflicting global styles.
- [x] Keep content separate from presentation.
- [x] Avoid unnecessary service/repository layers or other abstractions not justified by the current architecture.

**Acceptance criteria**
- Astro is the only production router.
- No active route depends on legacy Next.js runtime behaviour.
- Removed code has no remaining imports or references.
- Build, type checks, and tests pass after cleanup.
- Component boundaries remain understandable without unnecessary abstractions.

**Deliverable:** One maintainable Astro architecture without competing production implementations.

**Implementation update:** Astro is confirmed as the production router through `astro.config.mjs`, Astro page routes, and the production build pipeline. React is integrated through Astro's React integration, with the homepage rendered as a React island. MDX content collections remain the source for insights, case studies, and product content. Audited the legacy Next.js source tree and confirmed it is excluded from Astro's TypeScript/build scope; the Next.js runtime is not installed. Removed obsolete root-level Next.js, Next.js ESLint, and Tailwind v3 configuration files. The legacy `src/app` and related Next-only components remain isolated in the repository for a separately reviewed deletion; they are not production routes. Generated route and asset validation is now part of `pnpm build`.

## Phase 8 — Responsive UI, accessibility, and performance

**Priority:** P1 · High

### Responsive UI
- [ ] Review every public page on mobile, tablet, and large desktop widths.
- [ ] Fix horizontal overflow and clipped content.
- [ ] Improve mobile typography and spacing.
- [ ] Verify image sizing, ratios, and cropping.
- [ ] Review navigation, dialogs, forms, and buttons at touch sizes.

### Accessibility
- [x] Use semantic HTML.
- [ ] Add meaningful image alt text; use empty alt for decorative imagery.
- [ ] Verify keyboard navigation and visible focus states.
- [ ] Verify colour contrast.
- [x] Respect reduced-motion preferences.
- [ ] Check heading hierarchy.
- [x] Check form labels, instructions, and error announcements.

### Performance
- [ ] Optimize image formats, dimensions, and delivery.
- [ ] Use responsive images where appropriate.
- [ ] Lazy-load below-the-fold images.
- [x] Avoid unnecessary client-side JavaScript.
- [ ] Remove unnecessary animations.
- [ ] Review font loading and layout shifts.
- [ ] Review third-party scripts and their impact.
- [ ] Audit Core Web Vitals.
- [ ] Test production build performance.

**Acceptance criteria**
- No major layout defects at agreed viewport sizes.
- Keyboard and screen-reader basics work on core journeys.
- No avoidable large assets or unnecessary client bundles remain.
- Performance is measured on the deployed production site and regressions are addressed.

**Implementation update:** Added shared focus-visible styling, reduced-motion handling, image sizing safeguards, and semantic component surface tokens. Added a generated-site validator that checks every built HTML page for document language, title, description, canonical URL, Open Graph metadata, image alt attributes, and resolvable local links/assets; it also checks sitemap, robots.txt, and web manifest output. The validator passed for 106 generated HTML files in CI before the latest validator extension. Real-device viewport, keyboard/screen-reader, contrast, and Core Web Vitals testing still require browser/device verification and remain release gates.

## Phase 9 — SEO, analytics, and quality assurance

**Priority:** P2 · Important

### SEO and analytics
- [x] Review title and meta descriptions across all public pages.
- [x] Verify canonical URLs.
- [x] Verify sitemap generation and sitemap accessibility.
- [x] Verify robots.txt.
- [x] Verify Open Graph metadata and social previews.
- [ ] Add appropriate structured data only where content supports it.
- [x] Validate internal links and image URLs.
- [ ] Check redirects and trailing-slash behaviour.
- [ ] Verify Google Search Console indexing.
- [ ] Verify Google Tag Manager configuration.
- [ ] Verify analytics events and project inquiry conversions.

### QA and release
- [x] Add automated link and build checks where practical.
- [ ] Verify production deployment and custom-domain behaviour.
- [ ] Check browser console and network errors.
- [ ] Test core user journeys from homepage to work/case study to inquiry.
- [ ] Record known issues and confirm they are non-blocking before release.

**Acceptance criteria**
- SEO assets are reachable and consistent with canonical production URLs.
- Analytics events fire as expected and conversions are measurable.
- Production smoke tests pass with no critical console/network errors.

**Implementation update:** Astro's sitemap integration, canonical metadata, robots.txt, manifest, and Open Graph/Twitter metadata are present in the production route/layout source. Google Tag Manager is gated behind optional analytics consent: it loads only after a saved or newly selected `all` consent state. The privacy notice now describes that behaviour. CI performs generated HTML, metadata, asset, local-link, sitemap, robots, and manifest validation after the production build. Google Search Console indexing status, published GTM container tags, live social previews, browser network/console checks, and production custom-domain smoke tests remain external verification gates and are not marked complete.

## Recommended implementation order

| Order | Phase | Priority | Completion gate |
| ---: | --- | --- | --- |
| 1 | Design system | P0 | Design tokens and typography approved |
| 2 | Header and footer | P0 | Shared site shell verified |
| 3 | Homepage | P0 | Homepage narrative and visuals approved |
| 4 | Portfolio and case studies | P0 | Three flagship case studies are accurate and complete |
| 5 | Individual pages | P1 | Public pages are consistent and usable |
| 6 | Contact conversion | P1 | Inquiry flow tested end-to-end |
| 7 | Architecture cleanup | P1 | Astro-only production architecture verified |
| 8 | Responsive, accessibility, performance | P1 | Responsive and quality checks pass |
| 9 | SEO and QA | P2 | Production validation complete |

## Overall release checklist

### Design foundation
- [ ] Single design-token system
- [ ] Typography and font loading
- [ ] Responsive grid and spacing
- [ ] Shared component styling

### Website experience
- [ ] Navigation and footer
- [ ] Homepage redesign
- [ ] Portfolio redesign
- [ ] Services and About pages
- [ ] Insights and Tools pages

### Commercial readiness
- [ ] Three flagship case studies
- [ ] Working project inquiry flow
- [ ] Verified proof and testimonials (or omitted where unavailable)
- [ ] Conversion tracking

### Engineering quality
- [ ] Astro as the single production framework
- [ ] Verified obsolete code removed
- [ ] Responsive testing
- [ ] Accessibility testing
- [ ] Performance and SEO audit
- [ ] Production deployment verification

## Final recommendation

Do not execute all phases simultaneously. Start with Phase 1, approve the visual direction, and then implement each phase independently.

Track work as separate implementation/review tasks with explicit dependencies and acceptance criteria. This PR targets `main` as requested and serves as the consolidated roadmap; implementation changes should be made in focused commits and reviewed before production release.

**Intended outcome:** Strix should present as a focused, premium product engineering studio with a recognizable brand, credible engineering work, and a clear path for prospective clients to engage.
