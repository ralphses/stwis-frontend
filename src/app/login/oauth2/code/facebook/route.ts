import { NextResponse } from 'next/server';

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
  const setCookie = response.headers.get('set-cookie');
  if (setCookie) redirectResponse.headers.append('set-cookie', setCookie);
  return redirectResponse;
}
