export const config = {
  matcher: [
    '/((?!api/|_astro/|og/|data/|badge/|video/|\\.well-known/|favicon\\.svg|robots\\.txt|sitemap.*\\.xml|llms.*\\.txt|openapi\\.json|auth\\.md|webmcp\\.js|coa-updates\\.xml).*)',
  ],
};

export default function middleware(request) {
  const accept = (request.headers.get('accept') || '').toLowerCase();
  if (!accept.includes('text/markdown')) {
    return;
  }
  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/') || /\.(?:js|css|png|jpg|jpeg|svg|webp|ico|xml|json|csv|txt|mp4|pdf|md)$/i.test(url.pathname)) {
    return;
  }
  const target = new URL('/api/markdown', url.origin);
  target.searchParams.set('path', url.pathname);
  return new Response(null, {
    headers: {
      'x-middleware-rewrite': target.toString(),
    },
  });
}
