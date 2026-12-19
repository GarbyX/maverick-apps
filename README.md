# Maverick Technologies — Google Play Store App Catalogue

A web showcase and early-access catalogue for the **Maverick Technologies** Android app lineup on Google Play (16 apps: 13 public releases and 3 restricted releases protected behind owner authentication), with Apple App Store apps coming soon.

**Official Google Play Developer Page:** [Maverick Technologies on Google Play](https://play.google.com/store/apps/dev?id=7286272633836977764&pli=1)

---

## Programming Languages & Tools

### Languages
- **HTML5** — semantic layout, modals, accessibility attributes, and inline brand SVGs
- **CSS3** — responsive grid/list/sidebar layouts, glassmorphic presets, dark/light/system themes, and intro animations
- **JavaScript (ES Modules)** — client-side catalogue filtering, sorting, auth flows, settings persistence, and Express backend (`server.js`)
- **Firestore Security Rules** — declarative access control (`firestore.rules`)

### Tools, Frameworks & Services
- **Node.js** & **Express (`^4.21.2`)** — static file server and secured `/api/*` endpoints
- **Tailwind CSS** (CDN) — utility-first styling and responsive design
- **Firebase Authentication** — Google Sign-In restricted exclusively to `gabrillo2010@gmail.com`
- **Cloud Firestore** — per-user preference syncing and owner-only private app schema
- **Google Fonts** — *Outfit*, *Manrope* (default Technical pairing), *Plus Jakarta Sans*, *DM Sans*, *Fraunces*, and *Source Serif 4*
- **ESLint** & **`@firebase/eslint-plugin-security-rules`** — automated syntax and Firestore rules validation
- **Payment Gateways (server-side ready)** — Paystack, Flutterwave, OPay, and hosted Card checkout
- **ImageMagick** — brand emblem cleanup and favicon generation

---

## Features

- **Brand Intro & Navigation**
  - 3-second animated **MVT** splash intro on load (with skip button), favicon, and top-bar lockup.
  - Real-time **Left Sidebar Navigation** toggle inside Settings to move Access Guide, Catalogue, Payments, and App Swap between the top bar and left sidebar.
  - Owner-only **Changelog** button in the left sidebar (hidden unless signed in as `gabrillo2010@gmail.com`, loaded via authenticated `/api/changelog`).
- **Catalogue, Layouts & Sorting**
  - **16 total Android apps** counted dynamically (13 public + 3 restricted apps shown with a padlock watermark).
  - Switch between **Grid** and **Lines** (horizontal list) views.
  - Sort apps **Alphabetically (A–Z / Z–A)** or by **Release Date (Newest / Oldest)**.
  - Category filtering, live search, white Google Play Store action buttons with the official 4-color prism, and screenshot lightboxes.
- **Appearance & Settings**
  - Presets: **Glossy Polished** and **Classic Slate**.
  - Font pairings: **Technical** (`Outfit` + `Manrope`, default), **Modern**, and **Editorial**.
  - **Italicise Text** toggle (enabled by default).
  - **Colour Mode**: Light, Dark, or **System** (default).
- **Paid Unlock Gateway (₦15,000)**
  - Supports **Paystack**, **Flutterwave**, **OPay**, and **Card Payment** via server-side `/api/payments/initialize`.
  - No raw card details are collected in the browser page.

---

## Project Tree

```text
.
├── assets/
│   └── images/
│       ├── README.md                # Media directory guidelines
│       ├── brand/                   # MVT brand marks, cleaned logo & favicon
│       ├── icons/                   # 15 app icons (.webp) for public & locked cards
│       ├── dotnet-prep/             # .NET Prep icon, hero, badge & 6 screenshots
│       │   └── screenshots/
│       ├── scm/                     # SCM owner-only gallery (server-gated)
│       │   └── screenshots/         # scm_1.webp .. scm_16.webp
│       ├── arcadia/                 # App-specific media folders
│       ├── cyber-flipper/
│       ├── einvoicing-service-providers/
│       ├── fintech-architect/
│       ├── genome/
│       ├── kcna-prep/
│       ├── lets-speak-french/
│       ├── lsf-reprised-edition/
│       ├── maverick-shield/
│       ├── nexus/
│       ├── nigeria-fintech-registry/
│       ├── payments-e2e/
│       ├── sharevault/
│       └── stratos-learning/
├── index.html                       # Frontend UI, themes, sorting & Firebase client
├── server.js                        # Express server + secured /api/* endpoints
├── package.json                     # Dependencies & npm scripts
├── firebase-applet-config.json      # Public Firebase web config
├── firebase-blueprint.json          # Firestore schema blueprint
├── firestore.rules                  # Owner-only Firestore security rules
├── eslint.config.js                 # ESLint configuration for Firestore rules
├── security_spec.md                 # Security design specification
├── .env.example                     # Environment variable template (no secrets)
└── README.md                        # Project documentation
```

---

## How to Run Locally

### Prerequisites
- **Node.js** 18+ (20+ recommended)
- **npm**

### Steps

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd <your-repo-folder>
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables (optional for live payments)**
   Copy `.env.example` to `.env` and fill in any gateway credentials you want to activate:
   ```bash
   cp .env.example .env
   ```
   Supported variables:
   - `PORT` (defaults to `3000`)
   - `APP_URL`
   - `PAYSTACK_SECRET_KEY`
   - `FLUTTERWAVE_SECRET_KEY`
   - `OPAY_SECRET_KEY`
   - `OPAY_MERCHANT_ID`

   Payment endpoints return `503` with a configuration notice until the corresponding server-side keys are added.

4. **Start the local server**
   ```bash
   npm start
   ```
   Then open **`http://localhost:3000`** in your browser. (The Express server binds to `0.0.0.0:3000`.)

5. **Run checks**
   ```bash
   npm run build
   npm run lint
   npx eslint firestore.rules
   ```

---

## Authentication & Local Domain Note

- **Authorized account only:** Google Sign-In accepts only `gabrillo2010@gmail.com` with a verified email address. Any other account is signed out immediately on the client and rejected with HTTP `403` on protected API routes.
- **Localhost Google Sign-In:** If you test Google Sign-In on `http://localhost:3000`, make sure `localhost` is listed under **Firebase Console → Authentication → Settings → Authorized domains**.
- **Popups inside embedded previews:** If your browser blocks the Google Sign-In popup, allow popups for the site or open the app in a standalone browser tab.
- **Closed testing sync:** After opting in on Google Play, testers may need to wait 15–30 minutes for Google to sync their email to the approved whitelist before the download link activates.

---

## Security Highlights

- Restricted app package IDs, opt-in URLs, Play Store URLs, and private screenshots are kept strictly server-side behind verified Bearer ID tokens on `/api/private-apps`.
- The sidebar **Changelog** is served exclusively through `/api/changelog` for `gabrillo2010@gmail.com` and is never embedded in public `index.html`.
- `firestore.rules` uses a global default-deny fallback and enforces verified owner-only access (`isCatalogOwner()`) across `/users/{userId}/private/settings` and `/privateApps/{appId}`.
- Payment gateway secret keys remain strictly in server environment variables.
