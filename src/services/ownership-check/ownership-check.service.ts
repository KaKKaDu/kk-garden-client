'use client';

import type { OwnershipCheckRepository } from './ownership-check.repository';
import type { OwnershipCheckResult } from './ownership-check.types';

export class OwnershipCheckService {
  public constructor(private readonly ownershipCheckRepository: OwnershipCheckRepository) {}

  public checkOwnership(): Promise<OwnershipCheckResult> {
    return this.ownershipCheckRepository.checkOwnership();
  }
}
