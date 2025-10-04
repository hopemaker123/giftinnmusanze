import { MetadataRoute } from 'next'
 
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Gift Inn',
    short_name: 'Gift Inn',
    description: 'Find your perfect guesthouse stay.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f4fcf7',
    theme_color: '#22c55e',
    icons: [
      {
        src: 'https://i.ibb.co/v4zdyJrh/bland.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any maskable'
      },
      {
        src: 'https://i.ibb.co/v4zdyJrh/bland.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any maskable'
      }
    ],
  }
}
