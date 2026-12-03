import type { MetadataRoute } from 'next';
import { getMetadataService } from '@/services/metadata/metadata.container';

export default function robots(): MetadataRoute.Robots {
  return getMetadataService().formRobots();
}
