import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AppError } from '@kk-garden/shared/errors';
import type { MetadataNameResult } from '../metadata.types';
import type { EnvValueResult } from '@/services/env/env.types';

let cookie: string | null = 'session=abc';
jest.unstable_mockModule('server-only', () => ({}), { virtual: true });
jest.unstable_mockModule('next/headers', () => ({
  headers: async () => new Headers(cookie === null ? {} : { cookie }),
}));

const { MetadataService } = await import('../metadata.service');
const { createLogger, profileName } = await import('./metadata-fixtures');

type NameFn = (...args: unknown[]) => Promise<MetadataNameResult>;
const named = (name: string | null): MetadataNameResult => ({ success: true, data: { name } });
const createService = (
  siteUrl: EnvValueResult = { success: true, data: { value: 'https://garden.test' } },
) => {
  const repository = {
    getProfileName: jest.fn<NameFn>(async () => named(profileName)),
    getSharedGardenOwnerName: jest.fn<NameFn>(async () => named('Ivy')),
  };
  const env = { getRawEnvValue: jest.fn(() => siteUrl) };
  const logger = createLogger();
  return {
    service: new MetadataService(repository as never, env as never, logger as never),
    repository,
    logger,
  };
};

describe('MetadataService', () => {
  beforeEach(() => {
    cookie = 'session=abc';
  });

  it('forms the root metadata with the site URL', () => {
    const meta = createService().service.formRootMeta();

    expect(meta.title).toEqual({ absolute: '2k-garden' });
    expect(meta.metadataBase).toEqual(new URL('https://garden.test'));
    expect(meta.robots).toEqual({ index: true, follow: true });
    expect(meta.alternates).toEqual({ canonical: '/' });
    expect(meta.openGraph).toMatchObject({ siteName: '2k-garden', locale: 'en_US', url: '/' });
  });

  it('uses the viewer name in a page title and passes the cookie', async () => {
    const { service, repository } = createService();

    const meta = await service.formPageMeta('home');

    expect(meta.title).toEqual({ absolute: `${profileName}'s garden · 2k-garden` });
    expect(meta.twitter).toMatchObject({ card: 'summary_large_image' });
    expect(repository.getProfileName).toHaveBeenCalledWith('session=abc');
  });

  it('skips the name lookup for pages without a named title', async () => {
    const { service, repository } = createService();

    const meta = await service.formPageMeta('signIn');

    expect(meta.title).toEqual({ absolute: 'Sign in · 2k-garden' });
    expect(meta.alternates).toEqual({ canonical: '/sign-in' });
    expect(repository.getProfileName).not.toHaveBeenCalled();
  });

  it('falls back to the plain title and logs when the name lookup fails', async () => {
    const { service, repository, logger } = createService();
    const failure = {
      success: false as const,
      errors: [new AppError({ status: 503, message: 'down' })],
    };
    repository.getProfileName.mockResolvedValueOnce(failure as never);
    repository.getProfileName.mockResolvedValueOnce(named(null));
    cookie = null;

    expect((await service.formPageMeta('home')).title).toEqual({
      absolute: 'My garden · 2k-garden',
    });
    expect((await service.formPageMeta('home')).title).toEqual({
      absolute: 'My garden · 2k-garden',
    });
    expect(logger.report).toHaveBeenCalledWith('MetadataService.getViewerName', failure);
    expect(repository.getProfileName).toHaveBeenLastCalledWith(null);
  });

  it('forms shared garden metadata that search engines skip', async () => {
    const { service, repository } = createService();

    const meta = await service.formSharedGardenMeta('a/b');

    expect(repository.getSharedGardenOwnerName).toHaveBeenCalledWith('a/b', 'session=abc');
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.alternates).toEqual({ canonical: '/view/a%2Fb' });
    expect(meta.title).toEqual({ absolute: "Ivy's garden · 2k-garden" });
    expect(meta.description).toBe("Take a look at Ivy's unique digital garden.");
  });

  it('points robots to the sitemap only when the site URL is known', () => {
    const missing = createService({ success: true, data: { value: null } }).service;

    expect(createService().service.formRobots()).toEqual({
      rules: { userAgent: '*', allow: '/' },
      sitemap: 'https://garden.test/sitemap.xml',
    });
    expect(missing.formRobots()).toEqual({ rules: { userAgent: '*', allow: '/' } });
  });

  it('lists the public pages in the sitemap', () => {
    expect(createService().service.formSitemap()).toEqual([
      { url: 'https://garden.test/', changeFrequency: 'monthly' },
      { url: 'https://garden.test/about', changeFrequency: 'monthly' },
      { url: 'https://garden.test/sign-in', changeFrequency: 'monthly' },
      { url: 'https://garden.test/privacy', changeFrequency: 'monthly' },
      { url: 'https://garden.test/terms', changeFrequency: 'monthly' },
    ]);
  });

  it('logs an env failure and leaves the site URL out', () => {
    const failure = {
      success: false as const,
      errors: [new AppError({ status: 500, message: 'bad env' })],
    };
    const { service, logger } = createService(failure as never);

    expect(service.formSitemap()).toEqual([]);
    expect(service.formRootMeta().metadataBase).toBeNull();
    expect(logger.report).toHaveBeenCalledWith('MetadataService.getSiteUrl', failure);
  });
});
