const FALLBACK_IMAGE = `data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">
    <defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f6f2ec"/><stop offset="1" stop-color="#e7e2db"/></linearGradient></defs>
    <rect width="640" height="480" fill="url(#g)"/>
    <g fill="none" stroke="#b6aea2" stroke-linecap="round" stroke-linejoin="round" stroke-width="8">
      <path d="M259 194h122l20 172H239l20-172Z"/><path d="M278 195v-24a42 42 0 0 1 84 0v24"/>
    </g>
    <text x="320" y="410" fill="#82796e" font-family="Arial,sans-serif" font-size="18" text-anchor="middle">Image coming soon</text>
  </svg>
`)}`;

const apiOrigin = new URL(
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  window.location.origin
).origin;

export function getProductImageUrl(image) {
  if (typeof image !== 'string' || !image.trim()) return FALLBACK_IMAGE;
  try {
    if (image.startsWith('/images/')) {
      return new URL(image, window.location.origin).href;
    }
    const url = /^https?:\/\//i.test(image)
      ? new URL(image)
      : new URL(`/${image.replace(/^\/+/, '')}`, apiOrigin);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : FALLBACK_IMAGE;
  } catch {
    return FALLBACK_IMAGE;
  }
}

export { FALLBACK_IMAGE };
