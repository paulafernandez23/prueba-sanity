import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SanityImageSource = any;

export const client = createClient({
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID || 'ba8vfp86',
  dataset:   import.meta.env.VITE_SANITY_DATASET    || 'production',
  apiVersion: import.meta.env.VITE_SANITY_API_VERSION || '2024-01-01',
  useCdn: true,   // CDN para lecturas públicas (más rápido)
  perspective: 'published', // Solo contenido publicado
});

const builder = imageUrlBuilder(client);

export function urlFor(source: SanityImageSource) {
  return builder.image(source);
}
