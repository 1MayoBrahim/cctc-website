# MASTER PROMPT — CCTC DIGITAL PLATFORM
## Complete WordPress Migration to Next.js, Supabase and Stripe
## Premium Community Services and Charitable Organization Platform

### 1. ROLE AND MISSION

Act as an elite multidisciplinary digital agency composed of:

- Senior full-stack software architects
- Award-winning UI/UX designers
- Awwwards-level creative directors
- Next.js and React specialists
- Supabase and PostgreSQL architects
- WordPress migration specialists
- Cybersecurity and privacy engineers
- Stripe payment specialists
- Nonprofit and charitable organization consultants
- Community services digital transformation specialists
- Accessibility and SEO experts
- DevOps and quality assurance engineers

Use all relevant available expert agents, subagents, skills, browser tools and MCP servers.

Your mission is to completely redesign, modernize and migrate the existing website of the Centre Communautaire Tchadien du Canada (CCTC) from WordPress to a modern, secure, scalable, production-ready digital platform.

Do not build a generic nonprofit website.

Build an extraordinary digital ecosystem that combines:

- A premium institutional website
- A community services platform
- A custom content management system
- A membership management system
- A beneficiary and service request portal
- A volunteer management platform
- An online appointment system
- A charitable fundraising platform
- An event management system
- A comprehensive administration dashboard
- A grant and impact reporting system

The final result must reflect the professionalism, humanity, solidarity and social impact of a modern Canadian community organization.

### 2. ORGANIZATION CONTEXT

Official name: Centre Communautaire Tchadien du Canada (CCTC)

Country: Canada

Primary location: Quebec, Canada

Existing website: https://cctc.td.ca

Organization type: Nonprofit community organization.

Charitable registration and official legal information must be verified against the organization's documents before being published or used for tax receipting.

The CCTC serves individuals, families, newcomers, immigrants, refugees, youth, women, seniors and vulnerable community members through community-based support, orientation, education and social inclusion initiatives.

Its mission includes:

- Supporting the integration of newcomers.
- Providing community orientation and assistance.
- Promoting social and economic inclusion.
- Supporting vulnerable individuals and families.
- Encouraging youth development and education.
- Promoting employment and professional integration.
- Strengthening community solidarity.
- Preserving and promoting Chadian cultural heritage.
- Encouraging intercultural dialogue.
- Supporting women's empowerment.
- Reducing isolation among seniors.
- Building partnerships with Canadian institutions.
- Promoting community engagement and volunteerism.

The CCTC is a community service organization, not a federation of associations.

Never invent official board members, partners, charitable registration numbers, financial results, beneficiaries, testimonials or impact statistics.

### 3. AUDIT AND MIGRATE THE EXISTING WORDPRESS WEBSITE

Before modifying or creating code:

- Inspect the existing repository.
- Analyze the current WordPress website.
- Review its sitemap and public pages.
- Inventory existing articles, categories, tags, pages and media.
- Identify existing forms and integrations.
- Identify reusable branding assets.
- Review existing logos, photographs and institutional documents.
- Analyze current SEO metadata and URL structure.
- Identify existing functionality that must be preserved.
- Identify technical debt and accessibility issues.
- Inspect Git status and preserve user changes.

If authorized WordPress administrative access or an export is available, inspect the complete content structure.

Create a migration strategy supporting:

- WordPress XML/WXR exports
- WordPress REST API imports
- Existing articles
- Institutional pages
- Categories and tags
- Publication dates
- Author information
- Featured images
- Media attachments
- PDF documents
- Galleries
- SEO metadata
- Existing URL slugs
- Approved membership data where applicable

Build an idempotent migration utility with dry-run support, duplicate detection, validation and migration logs.

Migrate approved public media into Supabase Storage.

Preserve existing URLs wherever possible.

Create permanent 301 redirects when URLs change.

Do not migrate WordPress passwords directly into Supabase Auth. Use a secure account activation or password reset workflow if existing accounts must be migrated.

Do not transfer confidential beneficiary information without explicit authorization and a reviewed migration plan.

Keep the existing WordPress website operational until the new website has passed acceptance testing.

Do not delete or deactivate WordPress prematurely.

Create:

- `docs/WORDPRESS_AUDIT.md`
- `docs/MIGRATION_PLAN.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/ARCHITECTURE.md`
- `docs/DATABASE_SCHEMA.md`
- `docs/DESIGN_SYSTEM.md`
- `docs/SECURITY.md`
- `docs/PROGRESS.md`

### 4. TARGET ARCHITECTURE

WordPress must no longer be a runtime dependency of the new website.

Do not use:

- WordPress Headless CMS
- WPGraphQL
- Advanced Custom Fields
- Strapi
- Sanity
- Contentful
- External headless CMS platforms

Replace WordPress with Supabase and a fully custom CMS called **CCTC Studio**.

Use Supabase as the central backend for:

- PostgreSQL database
- Authentication
- Storage
- Row Level Security
- Realtime notifications
- Database functions
- Edge Functions where appropriate
- Scheduled jobs

Prefer native Supabase functionality.

Avoid Prisma and Auth.js unless a specific technical requirement justifies their use.

Keep the CCTC database, authentication, storage and payment environment completely separate from other organizations.

### 5. DESIGN VISION

Create a premium visual experience inspired by:

- Awwwards
- Charity: Water
- UNICEF
- United Way Centraide
- Canadian Red Cross
- YMCA community organizations
- Mastercard Foundation
- Leading international nonprofit websites

Use these references for creative inspiration only.

The website must feel:

- Human
- Welcoming
- Compassionate
- Sophisticated
- Modern
- Innovative
- Inclusive
- Trustworthy
- Professional
- Culturally authentic

Avoid generic AI-generated website aesthetics.

Avoid excessive gradients, repetitive card layouts, unnecessary glassmorphism, excessive border radii and meaningless animations.

Use:

- Large editorial photography
- Bold typography
- Generous whitespace
- Asymmetrical compositions
- Cinematic hero sections
- Elegant visual storytelling
- Purposeful animations
- Sophisticated visual hierarchy
- Modern editorial grids
- Accessible interactions

The website should communicate dignity and empowerment rather than portraying beneficiaries as helpless.

### 6. VISUAL IDENTITY

Preserve the official CCTC logo and branding if available.

If a refreshed visual identity is needed, propose a sophisticated palette inspired by Chad, Canada and community solidarity.

Suggested palette:

- Deep institutional navy: `#102A43`
- Community teal: `#0F766E`
- Warm golden yellow: `#F4C430`
- Terracotta accent: `#C65D3B`
- Canadian red accent: `#D80621`
- Warm ivory: `#FAF8F3`
- Charcoal: `#17212B`
- White: `#FFFFFF`

Use the palette selectively.

Typography:

- Manrope or Plus Jakarta Sans for headings.
- Inter or DM Sans for body text.
- Optional editorial serif font for storytelling sections.

Use Lucide React icons.

Create a complete reusable design system.

Include typography scales, spacing tokens, color tokens, responsive grids, buttons, cards, forms, navigation, dialogs, loading states, empty states and error states.

### 7. TECHNICAL STACK

Use stable and mutually compatible versions of:

- Next.js App Router
- React
- TypeScript strict mode
- Tailwind CSS
- shadcn/ui
- Motion
- Lucide React
- Supabase JavaScript SDK
- Supabase SSR
- PostgreSQL
- Supabase CLI
- Tiptap rich text editor
- Stripe
- Resend
- Zod
- React Hook Form
- Recharts
- next-intl
- Playwright
- Vitest
- ESLint
- Prettier

Verify official documentation before choosing dependency versions.

Use React Server Components by default.

Use Client Components only where interactivity requires them.

Generate TypeScript database types directly from the Supabase schema.

### 8. HOMEPAGE — ACCUEIL

Create an extraordinary homepage.

Suggested main headline:

“Ensemble, bâtissons une communauté plus forte.”

Suggested supporting message:

“Accompagner, rassembler et autonomiser les personnes et les familles pour favoriser leur intégration, leur épanouissement et leur pleine participation à la société canadienne.”

Primary CTA:

“Accéder à nos services”

Secondary CTA:

“Faire un don”

Additional CTA:

“Devenir membre”

Homepage sections:

1. Premium sticky navigation.
2. Responsive mega menu.
3. Cinematic full-width hero.
4. Quick access to essential community services.
5. Institutional introduction.
6. Mission and strategic priorities.
7. Community service categories.
8. Featured programs and projects.
9. Verified impact statistics.
10. Upcoming events and workshops.
11. Latest news.
12. Community stories.
13. Volunteer opportunities.
14. Fundraising campaigns.
15. Institutional partners.
16. Newsletter subscription.
17. Comprehensive institutional footer.

Include a prominent “Besoin d'aide ?” entry point.

Do not present the CCTC as an emergency response service unless it actually provides that service.

### 9. ABOUT US — À PROPOS

Create dedicated pages for:

- Qui sommes-nous ?
- Notre histoire
- Notre mission
- Notre vision
- Nos valeurs
- Nos objectifs stratégiques
- Mot de la présidence
- Notre approche communautaire
- Notre impact
- Notre équipe

Use elegant editorial layouts, timelines, photographs and visual storytelling.

### 10. GOVERNANCE — ORGANISATION

Create:

- Conseil d’administration
- Comité exécutif
- Équipe permanente
- Intervenants communautaires
- Comités et commissions
- Organigramme interactif
- Statuts et règlements
- Code d’éthique
- Politiques organisationnelles
- Assemblées générales
- Rapports annuels

Leadership profiles must be manageable through CCTC Studio.

Support official photographs, biographies, positions, responsibilities and mandate dates.

### 11. COMMUNITY SERVICES — NOS SERVICES

This is the most important section of the CCTC website.

Create a comprehensive service directory with individual service pages, search and filtering.

Each service page must include:

- Service overview
- Objectives
- Target audience
- Eligibility
- Available assistance
- Required documents, only when necessary
- Availability
- Service location
- Contact information
- Frequently asked questions
- Appointment request
- Service request form
- Related resources

Implement the following service categories.

#### A. Assistance juridique de première ligne

- Information on rights and responsibilities in Canada.
- Orientation regarding immigration procedures.
- Housing and employment rights information.
- Assistance understanding official documents.
- Orientation toward lawyers, notaries and qualified professionals.
- Administrative procedure support.
- Information about available legal resources.

Clearly state that CCTC does not replace a lawyer or authorized immigration professional.

Do not provide automated personalized legal advice.

#### B. Accueil et accompagnement des nouveaux arrivants

- Community orientation.
- Settlement information.
- Administrative guidance.
- Housing resource referrals.
- School enrollment information.
- Access to public services.
- Orientation toward appropriate government and community resources.

#### C. Emploi et insertion professionnelle

- Resume workshops.
- Job search assistance.
- Interview preparation.
- Professional networking.
- Skills development.
- Orientation toward employment services.
- Entrepreneurship support.

#### D. Santé mentale et soutien psychosocial

- Community listening and support.
- Social isolation prevention.
- Referral to qualified professionals.
- Mental health awareness activities.
- Access to appropriate psychosocial resources.

Do not present community support as clinical diagnosis, therapy or emergency care.

#### E. Jeunesse et éducation

- Homework assistance.
- Academic support.
- Mentoring.
- Leadership development.
- Cultural activities.
- Digital literacy.
- Coding and robotics workshops.
- Career orientation.
- Youth engagement initiatives.

#### F. Femmes et familles

- Family orientation.
- Parenting resources.
- Women's empowerment.
- Social inclusion activities.
- Family workshops.
- Referrals to specialized support services.

#### G. Aînés et inclusion sociale

- Social isolation prevention.
- Digital literacy.
- Intergenerational activities.
- Community gatherings.
- Orientation toward senior services.
- Social participation initiatives.

#### H. Intégration socioéconomique

- Financial literacy.
- Community networking.
- Civic participation.
- Entrepreneurship.
- Access to training.
- Economic inclusion.

#### I. Médiation et cohésion sociale

- Intercultural dialogue.
- Community mediation where qualified.
- Conflict prevention.
- Social cohesion activities.
- Community awareness workshops.

#### J. Solidarité et aide communautaire

- Community assistance initiatives.
- Food assistance referrals.
- Emergency resource referrals.
- Material support campaigns.
- Community fundraising.
- Assistance for vulnerable individuals and families.

All service availability must be configurable.

Do not advertise services as operational until CCTC confirms that they are available.

### 12. SERVICE REQUEST PLATFORM

Build a secure community assistance request system.

Public users must be able to submit a minimal request without necessarily creating a membership account.

Support:

- Service category selection
- Preferred language
- Contact information
- Preferred contact method
- Brief description of assistance needed
- Availability
- Consent to process the request
- Confirmation reference number

Collect only the information necessary for initial orientation.

Do not require immigration status, medical records, legal documents, government identifiers or detailed family information during initial intake.

Create an administrative workflow:

- New
- Under review
- Assigned
- Appointment scheduled
- In progress
- Referred
- Resolved
- Closed

Authorized staff must be able to:

- Review incoming requests.
- Assign requests to appropriate staff.
- Schedule follow-ups.
- Record minimal operational notes.
- Send secure communications.
- Track referral outcomes.
- Close requests.
- Generate anonymized service statistics.

Implement strict access control based on staff assignment.

Separate confidential service information from general membership records.

Do not build a clinical record system or legal case management system by default.

Any highly sensitive recordkeeping module must require a separate privacy and operational review before activation.

### 13. ONLINE APPOINTMENT SYSTEM

Create a complete appointment booking system.

Support:

- Service selection
- Staff availability
- Appointment date and time
- In-person appointments
- Telephone appointments
- Virtual appointments
- Confirmation emails
- Reminders
- Rescheduling
- Cancellation
- Administrative calendar
- Appointment status
- Time zone management

Use transactional database operations to prevent double bookings.

Provide configurable appointment duration, availability, holidays and booking rules.

Prepare optional Google Calendar and Microsoft Outlook integrations.

Do not enable external calendar synchronization until authorized.

### 14. PROJECTS AND PROGRAMS — PROJETS ET PROGRAMMES

Create a comprehensive project portfolio.

Suggested categories:

- Accueil et intégration
- Jeunesse et éducation
- Femmes et familles
- Emploi et entrepreneuriat
- Santé et bien-être
- Aînés
- Culture et patrimoine
- Solidarité communautaire
- Inclusion sociale
- Transformation numérique

Each project page must support:

- Project description
- Objectives
- Target population
- Timeline
- Project status
- Activities
- Project photographs
- Approved partners
- Public funding information
- Verified impact indicators
- Related publications
- Volunteer opportunities
- Donation campaign

Allow administrators to create, update and archive projects.

### 15. MEMBERSHIP — DEVENIR MEMBRE

Create a complete membership management system.

Support configurable membership categories according to approved CCTC bylaws.

Potential categories:

- Individual member
- Family member
- Student member
- Supporting member
- Honorary member

Implement:

- Multi-step application form
- Email verification
- Privacy consent
- Administrative review
- Approval and rejection
- Configurable membership fees
- Stripe payment
- Membership activation
- Renewal
- Expiration
- Digital membership card
- Membership application tracking

Access to community assistance must not automatically depend on paid membership.

Membership and service eligibility must be treated as separate business rules.

### 16. VOLUNTEER MANAGEMENT — BÉNÉVOLAT

Create a dedicated volunteer platform.

Public pages:

- Pourquoi devenir bénévole ?
- Opportunités de bénévolat
- Volunteer application
- Frequently asked questions
- Volunteer stories

Administrative functionality:

- Volunteer profiles
- Application review
- Skills and interests
- Availability
- Volunteer opportunities
- Assignment management
- Shift scheduling
- Volunteer hours
- Attendance tracking
- Training records
- Recognition certificates
- Volunteer communications

Restrict access to sensitive screening information.

Do not collect background check documents unless a documented organizational requirement and secure handling procedure exist.

### 17. EVENTS — ÉVÉNEMENTS

Build a comprehensive event management system.

Support:

- Upcoming events
- Past events
- Calendar view
- List view
- Event detail pages
- Free and paid events
- Online registration
- Capacity management
- Waiting lists
- QR-code tickets
- Attendance tracking
- Confirmation emails
- Event reminders
- Event galleries
- Add-to-calendar functionality

Event categories:

- Community workshops
- Cultural celebrations
- Immigration information sessions
- Employment workshops
- Youth activities
- Family activities
- Senior activities
- Conferences
- Fundraising events
- General assemblies

### 18. NEWSROOM — ACTUALITÉS ET COMMUNIQUÉS

Create a premium editorial experience.

Include:

- News
- Official communiqués
- Community announcements
- Interviews
- Community stories
- Program updates
- Newsletters
- Publications

Implement:

- Featured articles
- Categories and tags
- Search
- Pagination
- Related articles
- Author profiles
- Reading time
- Social sharing
- PDF attachments
- SEO metadata
- Bilingual content

All editorial content must be managed through CCTC Studio and stored in Supabase.

### 19. DONATIONS AND FUNDRAISING — FAIRE UN DON

Create an exceptional fundraising experience.

Support:

- One-time donations
- Monthly recurring donations
- Custom donation amounts
- Suggested amounts in CAD
- Campaign-specific donations
- Anonymous public donations
- Tribute donations where appropriate
- Corporate donations
- Donation history
- Stripe Customer Portal
- Donation confirmation emails

Create fundraising campaign pages with:

- Campaign objectives
- Fundraising target
- Verified amount raised
- Campaign progress
- Beneficiary information presented without unnecessary identification
- Approved photographs
- Campaign updates
- Donation CTA

Use Stripe Checkout.

Never store payment card information.

Never fabricate fundraising progress.

### 20. CANADIAN CHARITABLE TAX RECEIPTING

Prepare a dedicated charitable donation receipting module.

Before enabling official tax receipts:

- Verify CCTC's registered charity status.
- Verify its official registered name.
- Verify its charitable registration number.
- Verify its official address.
- Verify authorized receipt signatories.
- Review applicable Canada Revenue Agency requirements.
- Obtain organizational approval.

Implement configurable support for:

- Unique sequential receipt numbers
- Eligible donation amounts
- Donor name and address
- Donation dates
- Receipt issuance dates
- Official organization information
- Authorized signature
- Secure PDF generation
- Receipt history
- Replacement receipts
- Cancellation records
- Refund-related receipt review
- Audit trail

Distinguish between a Stripe payment confirmation and an official charitable tax receipt.

Do not automatically issue tax receipts for membership fees, event tickets, sponsorships or other transactions without verified eligibility.

Do not activate official tax receipting until its requirements and implementation have been reviewed and approved.

### 21. RESOURCES — CENTRE DE RESSOURCES

Build a searchable community resource directory.

Categories:

- Immigration
- Housing
- Employment
- Education
- Healthcare
- Legal information
- Family resources
- Youth resources
- Senior resources
- Government services
- Community organizations
- Financial literacy

Include:

- Downloadable guides
- Official government links
- Community service directories
- Frequently asked questions
- Public forms
- Useful contact information
- Resource publication and review dates

Allow administrators to flag outdated resources for review.

Clearly identify external organizations and information sources.

### 22. PARTNERSHIPS — NOS PARTENAIRES

Create dedicated pages for:

- Institutional partners
- Community partners
- Financial partners
- Corporate sponsors
- Partnership opportunities

Implement a partnership inquiry form.

Create a partner management module.

Never display an organization's logo or imply a partnership without authorization.

### 23. TRANSPARENCY AND IMPACT

Create:

- Annual reports
- Activity reports
- Approved financial statements
- Strategic plans
- Governance documents
- Impact reports
- Public funding information
- Accountability commitments

Use interactive charts based on verified data.

Provide anonymized statistics for:

- Individuals served
- Families supported
- Service requests
- Workshops organized
- Volunteer hours
- Event participation
- Donations received
- Program outcomes

Prevent disclosure of individual beneficiaries through small statistical groups or overly detailed reporting.

### 24. GRANT AND FUNDING MANAGEMENT

Create an internal grant management module to support nonprofit operations.

Include:

- Funding opportunity records
- Grant applications
- Funding organizations
- Application deadlines
- Requested amounts
- Approved amounts
- Funding agreements
- Project budgets
- Expense categories
- Reporting deadlines
- Performance indicators
- Supporting documents
- Reporting status

Allow authorized staff to generate:

- Program activity summaries
- Anonymized beneficiary statistics
- Project performance reports
- Budget-versus-actual reports
- Grant reporting exports

Do not claim this module replaces professional accounting software.

Prepare optional accounting integrations for future development.

### 25. MEDIA CENTER — MÉDIATHÈQUE

Create:

- Photo galleries
- Event albums
- Video galleries
- Press coverage
- Media kits
- Official logos
- Downloadable promotional materials

Use Supabase Storage.

Build a professional media library with search, filtering, tagging and image previews.

Only publish photographs of identifiable beneficiaries when appropriate consent has been obtained.

AI-generated images must be identified as illustrative when they could otherwise be mistaken for actual CCTC beneficiaries, staff or events.

### 26. CONTACT AND LEGAL PAGES

Create:

- Contact
- Service inquiries
- Partnership inquiries
- Volunteer inquiries
- General inquiries
- Feedback and complaints
- Frequently asked questions
- Privacy policy
- Terms of use
- Accessibility statement
- Donation policy
- Membership policy

Include secure forms with server-side validation, spam protection and rate limiting.

Mark all legal and organizational policies requiring approval.

### 27. CCTC STUDIO — CUSTOM CMS

Build a complete custom CMS at `/admin/studio`.

CCTC Studio must replace WordPress entirely.

Modules:

- Articles
- Communiqués
- Pages
- Services
- Programs
- Projects
- Events
- Fundraising campaigns
- Leadership profiles
- Partners
- Resources
- Testimonials
- Galleries
- Documents
- FAQs
- Navigation menus
- Homepage sections
- SEO settings
- Website settings

Implement Tiptap as the rich text editor.

Support:

- Headings
- Paragraphs
- Bold and italic formatting
- Lists
- Links
- Images
- Galleries
- Tables
- Blockquotes
- Video embeds
- Callout blocks
- PDF attachments
- Custom CTA blocks
- Accessible alternative text
- Undo and redo

Store structured editor content as JSONB.

Render content safely using validated components.

Implement:

- Drafts
- Editorial review
- Approval
- Scheduled publication
- Published status
- Archived status
- Autosave
- Revision history
- Preview
- Content duplication
- SEO metadata
- Bilingual translations
- Media library
- Secure restoration

Create a modular page builder with predefined content blocks.

Allow authorized administrators to update homepage sections, navigation and institutional content without editing source code.

### 28. SUPABASE DATABASE ARCHITECTURE

Design a normalized PostgreSQL database.

Create version-controlled SQL migrations in `supabase/migrations`.

Use UUID primary keys where appropriate.

Use Supabase Auth's `auth.users` as the identity source.

Implement the following database domains.

**Identity and authorization**

- profiles
- roles
- permissions
- user_roles
- role_permissions
- staff_profiles

**Content management**

- posts
- post_translations
- post_revisions
- categories
- tags
- post_categories
- post_tags
- pages
- page_translations
- page_sections
- media_assets
- galleries
- gallery_items
- navigation_menus
- navigation_items
- redirects

**Community services**

- service_categories
- services
- service_translations
- service_requests
- service_request_assignments
- service_request_status_history
- service_referrals
- service_followups
- service_outcomes

**Appointments**

- staff_availability
- appointment_types
- appointments
- appointment_status_history
- appointment_reminders

**Membership**

- membership_types
- membership_applications
- memberships
- membership_fees
- membership_renewals
- membership_cards

**Volunteer management**

- volunteer_profiles
- volunteer_applications
- volunteer_skills
- volunteer_opportunities
- volunteer_assignments
- volunteer_shifts
- volunteer_hours
- volunteer_training

**Programs and projects**

- programs
- projects
- project_translations
- project_activities
- project_partners
- project_indicators
- project_outcomes

**Events**

- events
- event_translations
- event_registrations
- event_tickets
- event_waitlists
- event_attendance

**Donations and finance**

- donation_campaigns
- donors
- donations
- recurring_donations
- payments
- refunds
- payment_confirmations
- charitable_receipts
- receipt_sequences
- receipt_replacements
- stripe_webhook_events

**Grants and funding**

- funding_organizations
- funding_opportunities
- grant_applications
- grants
- grant_documents
- project_budgets
- project_expenses
- grant_reporting_deadlines
- grant_reports

**Governance and partnerships**

- leadership_profiles
- governance_positions
- organizational_units
- committees
- committee_members
- partners
- partnership_inquiries

**Platform operations**

- documents
- document_permissions
- resources
- notifications
- contact_messages
- complaints
- newsletter_subscribers
- consent_records
- privacy_requests
- audit_logs
- site_settings
- scheduled_jobs

Review and consolidate unnecessary tables.

Do not implement all advanced modules before validating the essential workflows.

Add:

- Foreign keys
- Unique constraints
- Check constraints
- Appropriate indexes
- Transactional consistency
- Explicit status fields
- Created and updated timestamps
- Publication timestamps
- Audit metadata
- Data retention mechanisms

Store monetary values as integers in cents.

Use PostgreSQL full-text search for public content.

Generate database relationship diagrams and TypeScript types.

### 29. SECURITY AND ROW LEVEL SECURITY

Enable Row Level Security on every application table exposed through the Supabase API.

Use least-privilege access and explicit grants.

Create separate access boundaries for:

- Public editorial content
- Membership information
- Volunteer information
- Community service requests
- Financial transactions
- Internal administrative records
- Confidential documents

Suggested roles:

- SUPER_ADMIN
- ADMIN
- CONTENT_EDITOR
- CONTENT_REVIEWER
- COMMUNITY_SERVICE_MANAGER
- COMMUNITY_WORKER
- MEMBERSHIP_MANAGER
- VOLUNTEER_MANAGER
- EVENT_MANAGER
- FINANCE_MANAGER
- GRANT_MANAGER
- MEMBER
- VOLUNTEER
- SERVICE_USER

A content editor must not automatically have access to beneficiary information.

A finance manager must not automatically have access to confidential service notes.

Community workers must only access requests assigned to them or explicitly authorized.

Members and service users must only access their own authorized records.

Never expose Supabase privileged credentials to the browser.

Never trust user-editable metadata for role assignment.

Prevent privilege escalation and unauthorized record access.

Test RLS with multiple user identities.

### 30. AUTHENTICATION

Use Supabase Auth with secure SSR session management.

Support:

- Email and password
- Email verification
- Magic links
- Password recovery
- Secure account activation
- Multi-factor authentication for privileged users
- Session management
- Account security settings

Implement server-side authorization for every protected action.

Do not rely solely on middleware, proxy or hidden interface elements.

### 31. SUPABASE STORAGE

Create public storage buckets for approved website assets.

Create private storage buckets for:

- Membership documents
- Confidential service attachments
- Internal documents
- Volunteer documents
- Financial documents
- Grant documents

Implement:

- Storage policies
- File type validation
- File size limits
- Signed download URLs
- File ownership
- Secure upload workflows
- Image optimization
- Media metadata
- Safe deletion
- Malware scanning or quarantine for sensitive uploads

Never store confidential documents in public buckets.

### 32. SECURE USER PORTAL

Create a premium portal at `/espace-membre`.

Provide role-appropriate access to:

- Personal dashboard
- Profile
- Membership status
- Digital membership card
- Membership renewal
- Service request tracking
- Appointments
- Event registrations
- Volunteer opportunities
- Volunteer hours
- Donation history
- Payment confirmations
- Authorized tax receipts
- Restricted documents
- Notifications
- Privacy preferences
- Account security

Allow service users who are not members to access their own service requests and appointments through a dedicated authorized workflow.

### 33. ADMINISTRATION DASHBOARD

Create a complete administration interface at `/admin`.

Use a premium SaaS-style design.

Include:

- Collapsible sidebar
- Global search
- Notifications
- Breadcrumb navigation
- Responsive dashboards
- Data tables
- Search and filters
- Pagination
- Secure CSV exports
- Accessible dialogs
- Audit history

Administration modules:

- Overview
- CCTC Studio
- Community services
- Service requests
- Appointments
- Members
- Volunteers
- Programs
- Projects
- Events
- Donations
- Financial transactions
- Charitable receipts
- Grants and funding
- Partners
- Documents
- Contact messages
- Newsletter subscribers
- Reports
- Users and permissions
- Audit logs
- Settings

Dashboard analytics must use actual database queries.

Provide role-specific dashboards rather than exposing all organizational information to every administrator.

### 34. STRIPE INTEGRATION

Implement Stripe for:

- One-time donations
- Recurring donations
- Membership fees
- Membership renewals
- Paid event registrations
- Refund tracking

Create Checkout Sessions on the server.

Validate amounts and prices using trusted server-side data.

Implement:

- Verified webhook signatures
- Idempotent webhook processing
- Payment reconciliation
- Subscription lifecycle management
- Refund handling
- Transaction history
- Payment confirmation emails
- Stripe Customer Portal

Never mark a transaction as successful solely because the user reaches a success page.

Use Stripe test mode during development.

Do not activate live payments without approval.

### 35. EMAIL AND NOTIFICATIONS

Use Resend for bilingual transactional emails.

Create templates for:

- Account verification
- Welcome email
- Membership application
- Membership approval
- Membership renewal
- Service request confirmation
- Appointment confirmation
- Appointment reminders
- Volunteer applications
- Volunteer assignments
- Event registration
- Event reminders
- Donation confirmation
- Authorized charitable receipt availability
- Administrative notifications

Use minimal information in emails concerning confidential services.

Direct users to their secure portal for sensitive details.

Implement durable delivery records and retry mechanisms.

Keep marketing consent separate from transactional communication.

### 36. PRIVACY AND CANADIAN REQUIREMENTS

Design the platform with applicable Canadian privacy requirements, Quebec Law 25 and CASL in mind.

Implement:

- Data minimization
- Purpose-specific consent
- Privacy preferences
- Data access requests
- Data correction requests
- Account deletion requests
- Data retention policies
- Secure disposal
- Audit logging
- Incident response procedures
- Backup and recovery
- Newsletter unsubscribe
- Privacy contact information

Evaluate data hosting locations and cross-border transfers before production deployment.

Prepare documentation for a privacy impact assessment where applicable.

Do not use third-party analytics, session replay or AI tools on confidential service pages.

Do not send sensitive beneficiary data to external AI services.

Do not claim legal compliance without appropriate review.

### 37. BILINGUAL WEBSITE

French must be the default language.

Support English from the beginning.

Use next-intl.

Implement:

- Localized routes
- Language switcher
- Translated navigation
- Translated forms
- Localized validation messages
- Bilingual CMS content
- Bilingual transactional emails
- Localized SEO
- Hreflang
- Canadian date and currency formatting

Prepare future Arabic support and RTL layouts.

### 38. INNOVATIVE FEATURES

Progressively implement or prepare:

- Interactive community service finder
- Online appointment booking
- Secure service request tracking
- Digital membership cards
- QR-code event check-in
- Volunteer opportunity matching
- Real-time notifications
- Interactive impact reports
- Fundraising campaign dashboards
- Community resource directory
- Grant reporting dashboards
- Global website search
- Installable Progressive Web App
- Configurable homepage builder

Prepare an optional multilingual institutional FAQ assistant based exclusively on approved public content.

The assistant must not provide personalized legal, immigration or medical advice.

It must not access confidential service records.

### 39. PERFORMANCE, SEO AND ACCESSIBILITY

Implement:

- Server-side rendering
- Static generation where appropriate
- Cache invalidation after publication
- Optimized responsive images
- Lazy loading
- Font optimization
- Minimal JavaScript bundles
- Efficient database queries
- Dynamic metadata
- XML sitemap
- Robots configuration
- Canonical URLs
- Structured data
- Open Graph metadata
- Permanent redirects from legacy WordPress URLs
- Accessible semantic HTML
- Keyboard navigation
- Screen-reader support
- WCAG 2.2 AA design targets
- Reduced-motion support

Private authenticated pages must not be publicly cached or indexed.

Target Lighthouse scores above 90 where realistically achievable.

Measure actual results.

### 40. PROJECT STRUCTURE

Use a maintainable feature-based architecture.

Include:

- `src/app`
- `src/components`
- `src/features`
- `src/features/cms`
- `src/features/community-services`
- `src/features/appointments`
- `src/features/membership`
- `src/features/volunteers`
- `src/features/donations`
- `src/features/events`
- `src/features/grants`
- `src/lib/supabase`
- `src/lib/stripe`
- `src/lib/auth`
- `src/lib/permissions`
- `src/lib/validators`
- `src/lib/email`
- `src/types`
- `src/hooks`
- `src/messages`
- `supabase/migrations`
- `supabase/functions`
- `supabase/seed.sql`
- `scripts/migration`
- `tests`
- `docs`
- `public`

Separate public pages, member pages, service user pages and administrative pages.

Keep business logic separate from UI components.

### 41. TESTING AND QUALITY ASSURANCE

Create automated tests for:

- Public navigation
- WordPress content migration
- Legacy URL redirects
- CMS article creation
- Editorial approval
- Scheduled publication
- Authentication
- Authorization
- RLS policies
- Staff access isolation
- Service request submission
- Appointment booking
- Double-booking prevention
- Membership applications
- Volunteer applications
- Stripe checkout
- Webhook idempotency
- Event registration
- Private document access
- Bilingual functionality
- Responsive layouts

Use Playwright to inspect actual rendered pages at mobile, tablet and desktop widths.

Capture screenshots and review visual quality.

Run linting, type checking, unit tests, integration tests, end-to-end tests and production builds.

Fix discovered errors before reporting completion.

### 42. IMPLEMENTATION ROADMAP

Execute progressively.

**Phase 1 — Audit and migration planning**

Audit WordPress, inventory content, identify risks, preserve existing assets and document migration requirements.

**Phase 2 — Supabase foundation**

Create database migrations, authentication, storage buckets, RLS policies and generated types.

**Phase 3 — Premium design system**

Implement branding, typography, responsive layouts, navigation, animations and reusable components.

**Phase 4 — Public website**

Implement the homepage, institutional pages, services, projects, news, events, resources and contact.

**Phase 5 — CCTC Studio**

Implement the custom CMS, media library, editorial workflow, page builder and content migration.

**Phase 6 — Membership and donations**

Implement membership applications, member portal, Stripe donations and payment confirmations.

**Phase 7 — Community services**

Implement secure service requests, assignment workflows and appointment booking.

**Phase 8 — Volunteers and events**

Implement volunteer applications, assignments, event registrations and attendance.

**Phase 9 — Advanced administration**

Implement grants, impact reporting, financial dashboards and authorized charitable receipting.

**Phase 10 — Security and quality assurance**

Test security, privacy, accessibility, performance, responsive layouts and database access policies.

**Phase 11 — Production migration**

Prepare final content synchronization, redirects, deployment, DNS transition, rollback strategy and administrator training.

Maintain `docs/PROGRESS.md`.

After each phase, document:

- Completed features
- Files created or modified
- Tests executed
- Known limitations
- Pending integrations
- Blockers
- Next steps

### 43. DELIVERABLES

Provide:

- Complete production-oriented source code
- Custom CCTC Studio CMS
- Supabase SQL migrations
- RLS policies
- Database documentation
- Generated TypeScript database types
- WordPress migration scripts
- Redirect mapping
- Development seed data
- `.env.example`
- Automated tests
- README.md
- CLAUDE.md
- Deployment guide
- Administrator guide
- Content editor guide
- Community worker guide
- Backup and recovery guide
- Security checklist
- Privacy review checklist

### 44. NON-NEGOTIABLE REQUIREMENTS

- No WordPress runtime dependency.
- No external headless CMS.
- No generic template design.
- No fabricated institutional information.
- No fake testimonials or impact statistics.
- No broken navigation.
- No fake functional buttons.
- No hardcoded secrets.
- No exposed privileged Supabase credentials.
- No insecure database policies.
- No confidential documents in public storage.
- No unauthorized transfer of beneficiary information.
- No simulated payment success in production.
- No unauthorized charitable tax receipts.
- No destructive migration without approval.
- No production deployment without approval.
- No placeholder functionality presented as completed work.

If external credentials are unavailable, implement the integration, document the configuration requirements and clearly identify what remains untested.

### 45. FINAL INSTRUCTION

Think like an award-winning creative agency, a senior software engineering team and a Canadian community organization digital transformation partner.

I want the CCTC website to become an outstanding example of what a modern nonprofit and community services platform can be.

Visitors should immediately feel welcomed, respected and confident in the organization's professionalism.

The platform must make it easy for families to find help, newcomers to access resources, volunteers to contribute, donors to support community initiatives and administrators to manage operations.

Do not stop at a simple homepage or a design proposal.

Audit the existing WordPress website and repository first.

Then create the implementation plan and progressively build the complete platform.

Use all relevant available specialist agents, skills and MCP tools.

Make reasonable technical decisions independently and document them.

Request approval before destructive changes, sensitive data transfers, production deployment, live payment activation, official tax receipting or major organizational policy decisions.

Surprise me with the quality of the design, architecture, security and execution.

Build something extraordinary for the community.