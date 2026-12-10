import { NextResponse } from 'next/server';

function copySessionCookies(response: Response, target: NextResponse, hostname: string) {
  const headers = response.headers as Headers & { getSetCookie?: () => string[] };
  const cookies = headers.getSetCookie?.() || parseSetCookieHeader(headers.get('set-cookie'));
  for (const cookie of cookies) {
    const normalized = normalizeCookie(cookie, hostname);
    target.headers.append('set-cookie', normalized);
  }
}

function parseSetCookieHeader(value: string | null): string[] {
  if (!value) return [];
  return value.split(/,(?=\s*[^;,=]+=[^;,]+)/g);
}

function normalizeCookie(cookie: string, hostname: string): string {
  if (!hostname.endsWith('stwis.com')) return cookie;
  if (/;\s*Domain=/i.test(cookie)) {
    return cookie.replace(/;\s*Domain=[^;]*/i, '; Domain=.stwis.com');
  }
  return `${cookie}; Domain=.stwis.com`;
}

export async function GET(request: Request) {
  const incomingUrl = new URL(request.url);
  const provider = incomingUrl.searchParams.get('provider') || 'google';
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:8000';
  const endpoint = provider === 'google'
    ? '/auth/redirect'
    : '/auth/' + encodeURIComponent(provider) + '/redirect';
  const response = await fetch(new URL(endpoint, backendUrl), {
    redirect: 'manual',
    headers: {
      Accept: 'text/html,application/xhtml+xml',
      ...(request.headers.get('cookie') ? { Cookie: request.headers.get('cookie') as string } : {}),
    },
  });

  const location = response.headers.get('location');
  if (!location) {
    return new NextResponse(await response.text(), {
      status: response.status,
      headers: { 'Content-Type': response.headers.get('content-type') || 'text/html' },
    });
  }

  const redirectResponse = NextResponse.redirect(new URL(location, incomingUrl.origin));
  copySessionCookies(response, redirectResponse, incomingUrl.hostname);
  return redirectResponse;
}
