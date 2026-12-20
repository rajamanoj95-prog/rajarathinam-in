// Vercel Routing Middleware: password gate for the case-study pages (/work/*). The home page stays public.
// On PREVIEW deployments (VERCEL_ENV=preview) the whole site sits behind the same gate, so work-in-progress branches
// are private to Raja. Production behaviour is unchanged: only /work/* is locked there.
//
// The password lives ONLY in the Vercel environment variable SITE_PASSWORD (Project Settings -> Environment Variables),
// never in this public repo. A correct password sets an HttpOnly cookie holding an HMAC derived from it, so changing
// SITE_PASSWORD logs everyone out. With no SITE_PASSWORD set the gate stays shut (fails closed).
//
// Locked requests are rewritten to /unlock (the lock page) while the URL stays /work/...; the lock page posts the
// code to /api/unlock, which this middleware answers itself (no separate function needed).
import { next, rewrite } from '@vercel/functions/middleware';

// everything except built assets, fonts and the favicon (the lock page itself needs those)
export const config = { matcher: ['/((?!_astro/|favicon\\.svg|robots\\.txt).*)'] };

const COOKIE = 'rm_pass';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

const enc = new TextEncoder();
async function token(secret: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode('rm-unlock-v1'));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
/** constant-time string compare */
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
function readCookie(req: Request, name: string) {
  const m = (req.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? m[1] : '';
}
const json = (body: unknown, status: number, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });

export default async function middleware(req: Request) {
  const url = new URL(req.url);
  const pass = process.env.SITE_PASSWORD || '';

  if (url.pathname === '/api/unlock') {
    if (req.method !== 'POST') return json({ ok: false }, 405);
    let given = '';
    try { given = String(((await req.json()) as { password?: unknown }).password ?? '').trim(); } catch { /* bad body */ }
    if (!pass || !same(given, pass)) {
      await new Promise((r) => setTimeout(r, 700)); // slow down guessing
      return json({ ok: false }, 401);
    }
    const t = await token(pass);
    const res = json({ ok: true }, 200);
    res.headers.append('set-cookie', `${COOKIE}=${t}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`);
    // readable flag so the home page can skip the lock dialog; grants nothing by itself
    res.headers.append('set-cookie', `rm_unlocked=1; Path=/; Max-Age=${MAX_AGE}; Secure; SameSite=Lax`);
    return res;
  }

  // production: only /work/* is gated; previews: every page
  const isWork = url.pathname === '/work' || url.pathname.startsWith('/work/');
  const isPreview = process.env.VERCEL_ENV === 'preview';
  if (!isWork && !isPreview) return next();
  if (url.pathname === '/unlock') return next();

  // let through with a valid cookie, otherwise show the lock in place
  if (pass) {
    const have = readCookie(req, COOKIE);
    if (have && same(have, await token(pass))) return next();
  }
  return rewrite(new URL('/unlock', req.url), { headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' } });
}
