import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: "Oniel's Diary — Ohyul Kwon Scrapbook",
    short_name: 'Oniel Diary',
    description:
      'A cozy pastel digital scrapbook of memories, playlists, moodboards, fun facts, quiz, and letters for Ohyul Kwon (Oniel).',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#FAF5F7',
    theme_color: '#F8E8EE',
    icons: [
      {
        src: '/pwa-192',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}