'use client';

import { getApiService } from '@/services/api/api.container';
import { AuthRepository } from './auth.repository';
import { AuthService } from './auth.service';

const authRepository: AuthRepository = new AuthRepository(getApiService());
const authService: AuthService = new AuthService(authRepository);

export const getAuthService = (): AuthService => authService;
