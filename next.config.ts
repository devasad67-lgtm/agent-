import type { NextConfig } from 'next';
const standalone = process.env.NEXT_STANDALONE === '1';
const previewBuild = ['deploy-preview','branch-deploy'].includes(process.env.CONTEXT || '');
const config: NextConfig = {
  output: standalone ? 'standalone' : undefined,
  env: { SITE_BUILD_INDEXING_DISABLED: previewBuild||process.env.SITE_INDEXING_DISABLED==='1'?'1':'0' },
  images: standalone ? { maximumDiskCacheSize: 0 } : undefined,
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'Content-Security-Policy', value: "object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'" },
    ] }, ...['/admin/:path*','/login','/api/:path*'].map(source=>({
      source,headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'}],
    }))];
  },
};
export default config;
