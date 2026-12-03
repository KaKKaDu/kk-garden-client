import type { MetadataRoute } from 'next';
import { getMetadataService } from '@/services/metadata/metadata.container';

export default function sitemap(): MetadataRoute.Sitemap {
  return getMetadataService().formSitemap();
}
