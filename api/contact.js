// POST /api/contact
// Saves the message to Supabase and sends an email with Resend.
//
// Required environment variables (set them in Vercel -> Settings -> Environment Variables):
//   SUPABASE_URL           e.g. https://xxxx.supabase.co
//   SUPABASE_SERVICE_KEY   Supabase service role key (server only, never in index.html)
//   RESEND_API_KEY         Resend API key
//   OWNER_EMAIL            where the email goes, e.g. Ismaeel032007@gmail.com
// Optional:
//   CONTACT_FROM_EMAIL     verified sender in Resend (default: onboarding@resend.dev)
//   SUPABASE_TABLE         table name (default: contact_submissions)

const MAX = { name: 100, email: 254, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Simple per-IP rate limit. This is kept in memory, so each serverless
// instance has its own counter. It is enough to stop casual abuse.
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const hits = new Map();

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const ip = (raw || req.headers['x-real-ip'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  return ip || 'unknown';
}

function checkRateLimit(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent);
    const retryAfter = Math.ceil((RATE_WINDOW_MS - (now - recent[0])) / 1000);
    return { allowed: false, retryAfter };
  }
  recent.push(now);
  hits.set(ip, recent);
  // Remove old entries now and then so the map does not grow forever.
  if (hits.size > 5000) {
    for (const [key, times] of hits) {
      if (!times.some((t) => now - t < RATE_WINDOW_MS)) hits.delete(key);
    }
  }
  return { allowed: true };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function readBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return null;
}

function validate(data) {
  const errors = {};
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const email = typeof data.email === 'string' ? data.email.trim() : '';
  const message = typeof data.message === 'string' ? data.message.trim() : '';

  if (!name) errors.name = 'Please enter your name.';
  else if (name.length > MAX.name) errors.name = `Name must be ${MAX.name} characters or less.`;

  if (!email) errors.email = 'Please enter your email.';
  else if (email.length > MAX.email || !EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address.';

  if (!message) errors.message = 'Please enter a message.';
  else if (message.length > MAX.message) errors.message = `Message must be ${MAX.message} characters or less.`;

  return { errors, value: { name, email, message } };
}

async function saveToSupabase({ name, email, message }) {
  const url = `${process.env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/${process.env.SUPABASE_TABLE || 'contact_submissions'}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      apikey: process.env.SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ name, email, message }),
  });
  if (!res.ok) {
    throw new Error(`Supabase insert failed (${res.status}): ${await res.text()}`);
  }
}

async function sendEmail({ name, email, message }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>',
      to: [process.env.OWNER_EMAIL],
      reply_to: email,
      subject: `Portfolio inquiry from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      html: `
        <h2>New portfolio message</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Message:</strong></p>
        <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
      `,
    }),
  });
  if (!res.ok) {
    throw new Error(`Resend send failed (${res.status}): ${await res.text()}`);
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfter));
    return res.status(429).json({ ok: false, error: 'Too many messages. Please wait a few minutes and try again.' });
  }

  const data = readBody(req);
  if (!data) {
    return res.status(400).json({ ok: false, error: 'Request body must be JSON.' });
  }

  // Honeypot: real visitors never fill this hidden field. Bots often do.
  // Pretend the message was sent so bots get no hint, but save and send nothing.
  if (typeof data.website === 'string' && data.website.trim() !== '') {
    return res.status(200).json({ ok: true });
  }

  const { errors, value } = validate(data);
  if (Object.keys(errors).length > 0) {
    return res.status(422).json({ ok: false, error: 'Please check the form fields.', fieldErrors: errors });
  }

  const missing = ['SUPABASE_URL', 'SUPABASE_SERVICE_KEY', 'RESEND_API_KEY', 'OWNER_EMAIL'].filter(
    (key) => !process.env[key],
  );
  if (missing.length > 0) {
    console.error('contact: missing environment variables:', missing.join(', '));
    return res.status(500).json({ ok: false, error: 'The contact form is not configured yet.' });
  }

  try {
    await saveToSupabase(value);
  } catch (err) {
    console.error(err);
    return res.status(502).json({ ok: false, error: 'Could not save your message. Please try again later.' });
  }

  try {
    await sendEmail(value);
  } catch (err) {
    console.error(err);
    return res.status(502).json({ ok: false, error: 'Your message was saved, but the email could not be sent.' });
  }

  return res.status(200).json({ ok: true });
};
