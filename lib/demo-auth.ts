import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

const COOKIE = 'interview_demo';
const TTL_SECONDS = 60 * 60 * 24 * 7;
const OWNER_ID = 'demo-workspace';

function secret() {
  const code = process.env.DEMO_ACCESS_CODE?.trim();
  return code && code.length >= 24 ? code : null;
}

function equal(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function signature(expires: string, code: string) {
  return createHmac('sha256', code).update('interview-demo:' + expires).digest('hex');
}

export async function loginDemo(value: FormDataEntryValue | null) {
  const code = secret();
  if (!code || typeof value !== 'string' || !equal(value, code)) return false;

  const expires = String(Math.floor(Date.now() / 1000) + TTL_SECONDS);
  (await cookies()).set(COOKIE, expires + '.' + signature(expires, code), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: TTL_SECONDS,
  });
  return true;
}

export async function demoOwner() {
  const code = secret();
  const token = (await cookies()).get(COOKIE)?.value;
  if (!code || !token) return null;

  const match = /^(\d{10})\.([0-9a-f]{64})$/.exec(token);
  if (!match || Number(match[1]) <= Math.floor(Date.now() / 1000)) return null;
  return equal(match[2], signature(match[1], code)) ? OWNER_ID : null;
}