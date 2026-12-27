# MOHAMMED ISMAEEL M — Swiss-Editorial Portfolio

A high-performance, single-file frontend portfolio designed with a warm cream/espresso & emerald green Swiss-Editorial aesthetic, **Orbitron** display typography, an interactive 2D field canvas, center-to-right scroll docking for the profile card, and zero exposed phone digits.

---

## 1. Technologies Used

### Frontend (Included in this ZIP)
- **HTML5**: Semantic document structure, accessibility attributes (`aria-*`), and modal/dialog markup.
- **CSS3**: Custom properties (`:root` variables) for Dark/Light theme switching, CSS Grid & Flexbox layouts, frosted-glass `backdrop-filter`, sticky header, and responsive breakpoints (`1024px`, `820px`).
- **Vanilla JavaScript (ES6+)**:
  - **2D HTML5 Canvas Engine**: DPR-scaled responsive field supporting `BOTH`, `NEURAL`, `VECTOR`, `DOTS`, and `OFF` modes with smooth pointer tracking, radial emerald glow, dot-matrix pulse, vector rotation, neural web links, and click shockwave ripples.
  - **Scroll Choreography**: Zero-jump `.profile-slot` wrapper that docks the profile card to the right side once scrolling starts on desktop.
  - **Privacy-First WhatsApp Trigger**: Stores the destination as a Base64 token decoded strictly in memory only when a user clicks a WhatsApp button (zero digits in the DOM or printable resume).
  - **Mouse Tracking Cursor & Button Effects**: Custom magnetic morphing cursor with contextual labels (auto-hidden on touch devices), magnetic hover pull, emerald sweep shimmer, and click ripples.
  - **Dynamic Printable Resume**: Generates a clean A4 print-ready resume view directly in the browser.
  - **Hidden Owner Portal**: Accessible via `Shift + A` or `#owner-portal`.
- **Typography**: Google Fonts — **Orbitron** (display), **Inter** (body), and **JetBrains Mono** (telemetry & metadata).

### Planned Backend / Cloud Stack (To Connect)
- **Database & Auth**: Supabase or Firebase (projects CRUD, contact submissions, admin authentication).
- **Email Service**: Resend (or EmailJS / Formspree) for server-side contact form notifications.
- **Hosting & CDN**: Vercel, Netlify, or Cloudflare Pages.

---

## 2. Backend & Frontend Connections Needed

To move this portfolio from a static frontend into a fully connected full-stack application, fill in the following integrations:

| Feature | What Needs to Be Connected | Where to Wire It |
| --- | --- | --- |
| **Contact Form Submissions** | Backend API endpoint (`POST /api/contact`) using **Resend**, **Supabase Edge Function**, or **Formspree** to store and email inquiries automatically instead of only opening `mailto:` / WhatsApp. | `#contact-form` submit handler in `index.html` |
| **Owner Admin Portal Auth** | **Google OAuth Client ID** (via Supabase Auth or Firebase Auth) restricted to your owner email (`Ismaeel032007@gmail.com`). | `#oauth-demo-btn` inside the Owner Modal in `index.html` |
| **Dynamic Projects CMS** | Database table (`projects`) in **Supabase** or **MongoDB** so you can add/edit/delete projects from the Owner Portal without editing HTML. | Replace static `#project-grid` cards with a `fetch()` call |
| **Project Live & Repo Links** | Add live deployment URLs and GitHub repository URLs for **WHATIF AI**, **Unwanted Nexus**, **Almahina Goods Carrier**, and **Star Communication**. | Inside each `.project-card` in `index.html` |
| **Certificate Verification Links** | Upload or link your **Maiyyam Data Analyst** and **Great Learning Networking** certificates. | `04 // CREDENTIALS` section in `index.html` |
| **Persistent Profile Photo** | Host your portrait image on **Supabase Storage**, **Cloudinary**, or `/assets/profile.jpg` (currently uses local browser preview up to 5 MB). | `#profile-avatar` in `index.html` |
| **WhatsApp Destination Token** | Keep `SITE_CONFIG.waToken` Base64-encoded; optionally move the redirect to a lightweight serverless endpoint (`/api/wa`) if you want complete obfuscation from client-side source inspection. | `SITE_CONFIG.waToken` in `index.html` |
| **Analytics (Optional)** | Add privacy-friendly analytics such as **Cloudflare Web Analytics** or **Vercel Analytics**. | Before `</head>` in `index.html` |

---

## 3. Environment Variables Template (for Backend / Vercel)

Copy `.env.example` to `.env` when adding a backend or serverless API routes:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
RESEND_API_KEY=your_resend_api_key
GOOGLE_OAUTH_CLIENT_ID=your_google_oauth_client_id
OWNER_EMAIL=Ismaeel032007@gmail.com
CONTACT_WA_TOKEN=base64_encoded_number
```

---

## 4. Quick Local Preview

1. Extract the ZIP archive.
2. Open `index.html` directly in any modern browser — or serve it locally with:
   ```bash
   npx serve .
   ```
3. Press `Shift + A` to open the hidden Owner Portal modal.
