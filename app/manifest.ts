import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Protoclinic',
    short_name: 'Protoclinic',
    start_url: '/',
    display: 'standalone',
    background_color: '#F4F8F8',
    theme_color: '#0F5E63',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
