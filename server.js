import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const AUTHORIZED_EMAIL = 'gabrillo2010@gmail.com';
const UNLOCK_AMOUNT_NGN = 15000;
const ALLOWED_PROVIDERS = new Set(['paystack', 'flutterwave', 'opay', 'card']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIREBASE_CONFIG_PATH = path.join(__dirname, 'firebase-applet-config.json');

let firebaseWebConfig = null;
try {
  firebaseWebConfig = JSON.parse(fs.readFileSync(FIREBASE_CONFIG_PATH, 'utf8'));
} catch (err) {
  console.warn('Unable to load firebase-applet-config.json:', err.message);
}

// Protected catalogue items kept strictly server-side behind verified Google Sign-In
const SCM_SCREENSHOTS = Array.from({ length: 16 }, (_, idx) => {
  const num = idx + 1;
  return {
    src: `assets/images/scm/screenshots/scm_${num}.webp`,
    caption: `SCM Preview ${num} of 16`
  };
});

const PRIVATE_APPS = [
  {
    id: 'fintech-architect',
    name: 'Fintech Architect',
    category: 'Finance',
    packageId: 'com.maverick.fintecharchitect',
    iconUrl: 'assets/images/icons/finarch.webp',
    releaseDate: '2026-03-18',
    assetsDir: 'assets/images/fintech-architect',
    optInUrl: 'https://play.google.com/apps/testing/com.maverick.fintecharchitect',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.maverick.fintecharchitect',
    shortDescription:
      'Private early-access build for Fintech Architect on Android. Review architecture flows, typography, and device compatibility.',
    architecturalHighlight: 'Paid / authorized release on the 14-day Google Play testing track.',
    iconKey: 'layers',
    accentClasses: 'bg-indigo-50 text-indigo-700 border border-indigo-200/70 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
    restricted: true,
    testingChecklist: [
      'Install from Google Play after opting in on the web and explore the main sections.',
      'Confirm text legibility, layout alignment, and navigation transitions on your device.',
      'Allow 15–30 minutes after opting in for Google to sync your approved email before downloading.'
    ]
  },
  {
    id: 'nexus',
    name: 'Nexus',
    category: 'Tools',
    packageId: 'com.maverick.nexus',
    iconUrl: 'assets/images/icons/nex.webp',
    releaseDate: '2026-03-22',
    assetsDir: 'assets/images/nexus',
    optInUrl: 'https://play.google.com/apps/testing/com.maverick.nexus',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.maverick.nexus',
    shortDescription:
      'Private early-access build for Nexus on Android. Validate core navigation, responsiveness, and overall stability.',
    architecturalHighlight: 'Paid / authorized release on the 14-day Google Play testing track.',
    iconKey: 'nodes',
    accentClasses: 'bg-amber-50 text-amber-700 border border-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    restricted: true,
    testingChecklist: [
      'Install from Google Play after opting in on the web and verify smooth launch and navigation.',
      'Report any layout, performance, or crash issues directly during the testing window.',
      'Allow 15–30 minutes after opting in for Google to sync your approved email before downloading.'
    ]
  },
  {
    id: 'scm',
    name: 'SCM',
    category: 'Tools',
    packageId: 'com.maverick.mlscm',
    iconUrl: 'assets/images/icons/scm.webp',
    releaseDate: '2026-03-28',
    assetsDir: 'assets/images/scm',
    screenshots: SCM_SCREENSHOTS,
    optInUrl: 'https://play.google.com/apps/testing/com.maverick.mlscm',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.maverick.mlscm',
    shortDescription:
      'Private early-access build for SCM on Android. Test usability, screen layout, and stability.',
    architecturalHighlight: 'Paid / authorized release on the 14-day Google Play testing track.',
    iconKey: 'box',
    accentClasses: 'bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-700/40 dark:text-slate-200 dark:border-slate-600/50',
    restricted: true,
    testingChecklist: [
      'Install from Google Play after opting in on the web and verify smooth launch and navigation.',
      'Report any display, scrolling, or stability issues during the testing window.',
      'Allow 15–30 minutes after opting in for Google to sync your approved email before downloading.'
    ]
  }
];

const PUBLIC_ASSET_IDS = [
  'dotnet-prep',
  'cyber-flipper',
  'stratos-learning',
  'einvoicing-service-providers',
  'arcadia',
  'genome',
  'kcna-prep',
  'lets-speak-french',
  'lsf-reprised-edition',
  'maverick-shield',
  'nigeria-fintech-registry',
  'payments-e2e',
  'sharevault'
];

const ICON_EXTS = ['png', 'jpg', 'jpeg', 'webp'];

function findLocalAppIcon(appId) {
  const safeId = String(appId || '');
  if (!/^[a-z0-9-]+$/.test(safeId)) return null;
  for (const ext of ICON_EXTS) {
    const fileName = `icon.${ext}`;
    const fullPath = path.join(__dirname, 'assets', 'images', safeId, fileName);
    if (fs.existsSync(fullPath)) {
      return `assets/images/${safeId}/${fileName}`;
    }
    const flatPath = path.join(__dirname, 'assets', 'images', 'icons', `${safeId}.${ext}`);
    if (fs.existsSync(flatPath)) {
      return `assets/images/icons/${safeId}.${ext}`;
    }
  }
  return null;
}

const CHANGELOG_ENTRIES = [
  {
    date: '2026-12-19',
    version: 'v1.4.0',
    title: 'Asset consolidation, white Play buttons, sorting & owner changelog',
    changes: [
      'Moved all app icons from assets/icons/ into assets/images/icons/ so every image lives inside assets/images/.',
      'Switched all small Google Play Store buttons from emerald green to crisp white backgrounds with the official 4-color logo.',
      'Renamed the Hero Google Group button from "Join Testing Google Group" to "Join Testing".',
      'Added catalogue sorting by Alphabetical (A–Z / Z–A) and Release Date (Newest / Oldest).',
      'Removed Google Play Store, Google Group, and Settings links from the footer.',
      'Added this owner-only Changelog view in the left sidebar, served exclusively via authenticated /api/changelog.',
      'Expanded README.md with programming languages, tools, updated project tree, and local setup instructions.'
    ]
  },
  {
    date: '2026-12-19',
    version: 'v1.3.0',
    title: 'README, crisp Play Store badges & strict Google Sign-In',
    changes: [
      'Created root README.md documenting features, architecture, authentication, and security notes.',
      'Replaced pale Play Store button SVG fills with the official 4-color Google Play prism.',
      'Restricted Google Sign-In strictly to gabrillo2010@gmail.com with immediate sign-out for other accounts.',
      'Registered onAuthStateChanged before any Firestore reads and added explicit Firebase Auth error reporting.',
      'Tightened firestore.rules on /users/{userId}/private/settings to require isCatalogOwner() and deployed rules.'
    ]
  },
  {
    date: '2026-12-18',
    version: 'v1.2.0',
    title: 'Complete app icons, SCM gallery & developer Play Store page',
    changes: [
      'Added remaining restricted app logos (Fintech Architect, Nexus, SCM) under padlock watermarks.',
      'Added all 16 SCM preview screenshots strictly behind verified owner authentication.',
      'Added official Maverick Technologies Google Play developer page link and updated iOS label.'
    ]
  },
  {
    date: '2026-12-18',
    version: 'v1.1.0',
    title: 'Branding intro, sidebar navigation, fonts & payment gateway UI',
    changes: [
      'Added 3-second animated MVT splash intro, favicon, and top-bar lockup.',
      'Added live Left Sidebar navigation toggle, Grid / Lines layout toggle, and 3 font pairings with Technical italic default.',
      'Added paid unlock modal (₦15,000) with Paystack, Flutterwave, OPay, and Card gateway support via /api/payments/initialize.',
      'Fixed .NET Prep screenshots display and hero top-right C# .NET visual.'
    ]
  }
];

function getMaskedLockedPreviews() {
  // Never expose packageId, optInUrl, playStoreUrl, or screenshots for locked entries
  return PRIVATE_APPS.map(({ id, name, category, iconKey, iconUrl, accentClasses, releaseDate }) => ({
    id,
    name,
    category,
    iconKey,
    iconUrl: findLocalAppIcon(id) || iconUrl || null,
    accentClasses,
    releaseDate,
    locked: true,
    shortDescription: 'Protected release — unlock full catalogue access or sign in with an authorized account.'
  }));
}

async function verifyFirebaseIdToken(idToken) {
  if (!firebaseWebConfig?.apiKey) {
    throw new Error('Firebase configuration unavailable');
  }
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseWebConfig.apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken })
    }
  );
  if (!response.ok) {
    return null;
  }
  const data = await response.json();
  const user = Array.isArray(data?.users) ? data.users[0] : null;
  if (!user || !user.email) {
    return null;
  }
  return {
    uid: user.localId,
    email: String(user.email).toLowerCase(),
    emailVerified: Boolean(user.emailVerified)
  };
}

app.use(express.json({ limit: '16kb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use('/assets', express.static(path.join(__dirname, 'assets')), (_req, res) => {
  res.status(404).end();
});

app.get('/favicon.ico', (_req, res) => {
  res.sendFile(path.join(__dirname, 'assets', 'images', 'brand', 'mvt-favicon.png'));
});

app.get('/firebase-applet-config.json', (_req, res) => {
  if (!firebaseWebConfig) {
    return res.status(500).json({ error: 'Firebase configuration not found' });
  }
  res.setHeader('Cache-Control', 'no-store');
  return res.json(firebaseWebConfig);
});

app.get('/api/app-media', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const icons = {};
  for (const id of PUBLIC_ASSET_IDS) {
    const found = findLocalAppIcon(id);
    if (found) icons[id] = found;
  }
  return res.json({
    icons,
    restrictedCount: PRIVATE_APPS.length
  });
});

app.get('/api/locked-preview', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  return res.json({
    unlockPriceNgn: UNLOCK_AMOUNT_NGN,
    restrictedCount: PRIVATE_APPS.length,
    apps: getMaskedLockedPreviews()
  });
});

app.get('/api/private-apps', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const authHeader = req.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    const verifiedUser = await verifyFirebaseIdToken(idToken);
    if (!verifiedUser) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }
    if (!verifiedUser.emailVerified || verifiedUser.email !== AUTHORIZED_EMAIL) {
      return res.status(403).json({ error: 'Access restricted to authorized account' });
    }
    const enriched = PRIVATE_APPS.map((item) => {
      const iconUrl = findLocalAppIcon(item.id) || item.iconUrl;
      return iconUrl ? { ...item, iconUrl } : item;
    });
    return res.json({ apps: enriched });
  } catch (err) {
    console.error('Private apps verification error:', err.message);
    return res.status(502).json({ error: 'Unable to verify authentication session' });
  }
});

app.get('/api/changelog', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const authHeader = req.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    const verifiedUser = await verifyFirebaseIdToken(idToken);
    if (!verifiedUser) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }
    if (!verifiedUser.emailVerified || verifiedUser.email !== AUTHORIZED_EMAIL) {
      return res.status(403).json({ error: 'Access restricted to authorized account' });
    }
    return res.json({ entries: CHANGELOG_ENTRIES });
  } catch (err) {
    console.error('Changelog verification error:', err.message);
    return res.status(502).json({ error: 'Unable to verify authentication session' });
  }
});

app.get('/api/payments/status', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const paystackReady = Boolean(process.env.PAYSTACK_SECRET_KEY);
  const flutterwaveReady = Boolean(process.env.FLUTTERWAVE_SECRET_KEY);
  const opayReady = Boolean(process.env.OPAY_SECRET_KEY && process.env.OPAY_MERCHANT_ID);
  return res.json({
    amountNgn: UNLOCK_AMOUNT_NGN,
    gateways: {
      paystack: paystackReady,
      flutterwave: flutterwaveReady,
      opay: opayReady,
      card: paystackReady || flutterwaveReady
    }
  });
});

app.post('/api/payments/initialize', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const provider = String(req.body?.provider || '').toLowerCase().trim();
  const email = String(req.body?.email || '').toLowerCase().trim();

  if (!ALLOWED_PROVIDERS.has(provider)) {
    return res.status(400).json({ error: 'Select a valid payment option: Paystack, Flutterwave, OPay, or Card.' });
  }
  if (!email || email.length > 160 || !EMAIL_REGEX.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address to continue.' });
  }

  const reference = `MVT-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const callbackBase = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;

  try {
    if (provider === 'paystack' || (provider === 'card' && process.env.PAYSTACK_SECRET_KEY)) {
      const secretKey = process.env.PAYSTACK_SECRET_KEY;
      if (!secretKey) {
        return res.status(503).json({
          configured: false,
          reference,
          provider,
          amountNgn: UNLOCK_AMOUNT_NGN,
          error: 'Paystack checkout is ready to connect. Add PAYSTACK_SECRET_KEY in server environment secrets to activate live ₦15,000 payments.'
        });
      }
      const resp = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          amount: UNLOCK_AMOUNT_NGN * 100, // kobo
          currency: 'NGN',
          reference,
          channels: provider === 'card' ? ['card'] : ['card', 'bank', 'ussd', 'bank_transfer'],
          callback_url: `${callbackBase}/?payment_ref=${encodeURIComponent(reference)}`
        })
      });
      const data = await resp.json();
      if (!resp.ok || !data?.data?.authorization_url) {
        return res.status(502).json({ error: data?.message || 'Unable to start Paystack checkout.' });
      }
      return res.json({
        configured: true,
        provider,
        reference,
        amountNgn: UNLOCK_AMOUNT_NGN,
        checkoutUrl: data.data.authorization_url
      });
    }

    if (provider === 'flutterwave' || (provider === 'card' && process.env.FLUTTERWAVE_SECRET_KEY)) {
      const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;
      if (!secretKey) {
        return res.status(503).json({
          configured: false,
          reference,
          provider,
          amountNgn: UNLOCK_AMOUNT_NGN,
          error: 'Flutterwave checkout is ready to connect. Add FLUTTERWAVE_SECRET_KEY in server environment secrets to activate live ₦15,000 payments.'
        });
      }
      const resp = await fetch('https://api.flutterwave.com/v3/payments', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tx_ref: reference,
          amount: UNLOCK_AMOUNT_NGN,
          currency: 'NGN',
          payment_options: provider === 'card' ? 'card' : 'card,banktransfer,ussd,opay',
          redirect_url: `${callbackBase}/?payment_ref=${encodeURIComponent(reference)}`,
          customer: { email },
          customizations: {
            title: 'Maverick Technologies',
            description: 'Paid App Catalogue Unlock (₦15,000)'
          }
        })
      });
      const data = await resp.json();
      if (!resp.ok || !data?.data?.link) {
        return res.status(502).json({ error: data?.message || 'Unable to start Flutterwave checkout.' });
      }
      return res.json({
        configured: true,
        provider,
        reference,
        amountNgn: UNLOCK_AMOUNT_NGN,
        checkoutUrl: data.data.link
      });
    }

    if (provider === 'opay') {
      const secretKey = process.env.OPAY_SECRET_KEY;
      const merchantId = process.env.OPAY_MERCHANT_ID;
      if (!secretKey || !merchantId) {
        return res.status(503).json({
          configured: false,
          reference,
          provider,
          amountNgn: UNLOCK_AMOUNT_NGN,
          error: 'OPay checkout is ready to connect. Add OPAY_SECRET_KEY and OPAY_MERCHANT_ID in server environment secrets to activate live ₦15,000 payments.'
        });
      }
      const resp = await fetch('https://liveapi.opaycheckout.com/api/v1/international/cashier/create', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          MerchantId: merchantId,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          country: 'NG',
          reference,
          amount: {
            currency: 'NGN',
            total: UNLOCK_AMOUNT_NGN * 100
          },
          returnUrl: `${callbackBase}/?payment_ref=${encodeURIComponent(reference)}`,
          callbackUrl: `${callbackBase}/api/payments/webhook`,
          userInfo: { userEmail: email },
          product: {
            name: 'Maverick Technologies Paid Catalogue',
            description: 'Unlock restricted apps access'
          }
        })
      });
      const data = await resp.json();
      if (!resp.ok || !data?.data?.cashierUrl) {
        return res.status(502).json({ error: data?.message || 'Unable to start OPay checkout.' });
      }
      return res.json({
        configured: true,
        provider,
        reference,
        amountNgn: UNLOCK_AMOUNT_NGN,
        checkoutUrl: data.data.cashierUrl
      });
    }

    return res.status(503).json({
      configured: false,
      reference,
      provider,
      amountNgn: UNLOCK_AMOUNT_NGN,
      error: 'Card checkout requires PAYSTACK_SECRET_KEY or FLUTTERWAVE_SECRET_KEY in server environment secrets.'
    });
  } catch (err) {
    console.error('Payment initialization error:', err.message);
    return res.status(502).json({ error: 'Unable to reach the payment provider right now.' });
  }
});

app.get(['/', '/index.html'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Not found' });
  }
  if (req.method === 'GET' || req.method === 'HEAD') {
    return res.sendFile(path.join(__dirname, 'index.html'));
  }
  return res.status(404).end();
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
