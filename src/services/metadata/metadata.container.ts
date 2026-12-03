import 'server-only';

import { getApiService } from '@/services/api/api.container';
import { getEnvService } from '@/services/env/env.container';
import { getLoggerService } from '@/services/logger/logger.container';
import { MetadataRepository } from './metadata.repository';
import { MetadataService } from './metadata.service';

const metadataRepository: MetadataRepository = new MetadataRepository(getApiService());
const metadataService: MetadataService = new MetadataService(
  metadataRepository,
  getEnvService(),
  getLoggerService(),
);

export const getMetadataService = (): MetadataService => metadataService;
