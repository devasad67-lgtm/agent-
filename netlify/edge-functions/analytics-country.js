export default function analyticsCountry(request, context) {
  const headers = new Headers(request.headers);
  headers.set('x-connect-country', context.geo?.country?.code || 'ZZ');
  return context.next(new Request(request, { headers }));
}

export const config = { path: '/api/analytics' };
