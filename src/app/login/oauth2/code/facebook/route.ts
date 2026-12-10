import { NextResponse } from 'next/server';

function copySessionCookies(response: Response, target: NextResponse, hostname: string) {
  const headers = response.headers as Headers & { getSetCookie?: () => string[] };
  const cookies = headers.getSetCookie?.() || [];
  for (const cookie of cookies) {
    const normalized = hostname.endsWith('stwis.com')
      ? cookie.replace(/;\s*Domain=[^;]*/i, '; Domain=.stwis.com')
      : cookie;
    target.headers.append('set-cookie', normalized);
  }
}

export async function GET(request: Request) {
  const incomingUrl = new URL(request.url);
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:8000';
  const callbackUrl = new URL('/login/oauth2/code/facebook', backendUrl);
  callbackUrl.search = incomingUrl.search;

  const response = await fetch(callbackUrl, {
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
