import 'server-only';

import type { Metadata, MetadataRoute } from 'next';
import { headers } from 'next/headers';
import type { Nullable } from '@kk-garden/shared/types';
import { metadataTexts } from '@/metadata-texts';
import type { EnvService } from '@/services/env/env.service';
import type { EnvValueResult } from '@/services/env/env.types';
import type { LoggerService } from '@/services/logger/logger.service';
import {
  metadataImage,
  metadataLocale,
  metadataPagePaths,
  metadataSharedGardenPath,
  metadataSitemapSlugs,
} from './metadata.constants';
import type { MetadataRepository } from './metadata.repository';
import type {
  MetadataContent,
  MetadataNameResult,
  MetadataPageSlug,
  MetadataPageTexts,
} from './metadata.types';

export class MetadataService {
  public constructor(
    private readonly metadataRepository: MetadataRepository,
    private readonly envService: EnvService,
    private readonly loggerService: LoggerService,
  ) {}

  public formRootMeta(): Metadata {
    return {
      ...this.formMeta({
        title: metadataTexts.siteName,
        description: metadataTexts.description,
        path: metadataPagePaths.home,
      }),
      metadataBase: this.getSiteUrl(),
      applicationName: metadataTexts.siteName,
      icons: { icon: '/logo.svg' },
      robots: { index: true, follow: true },
    };
  }

  public async formPageMeta(slug: MetadataPageSlug): Promise<Metadata> {
    const pageTexts: MetadataPageTexts = metadataTexts.pages[slug];
    const pageTitle: string =
      'namedTitle' in pageTexts
        ? this.applyName(pageTexts.namedTitle, pageTexts.title, await this.getViewerName())
        : pageTexts.title;

    return this.formMeta({
      title: metadataTexts.title(pageTitle),
      description: pageTexts.description,
      path: metadataPagePaths[slug],
    });
  }

  public async formSharedGardenMeta(grantId: string): Promise<Metadata> {
    const texts: typeof metadataTexts.sharedGarden = metadataTexts.sharedGarden;
    const ownerName: Nullable<string> = await this.getSharedGardenOwnerName(grantId);

    return {
      ...this.formMeta({
        title: metadataTexts.title(this.applyName(texts.namedTitle, texts.title, ownerName)),
        description: this.applyName(texts.namedDescription, texts.description, ownerName),
        path: metadataSharedGardenPath(grantId),
      }),
      robots: { index: false, follow: false },
    };
  }

  public formRobots(): MetadataRoute.Robots {
    const siteUrl: URL | null = this.getSiteUrl();

    return {
      rules: { userAgent: '*', allow: '/' },
      ...(siteUrl === null ? {} : { sitemap: new URL('/sitemap.xml', siteUrl).toString() }),
    };
  }

  public formSitemap(): MetadataRoute.Sitemap {
    const siteUrl: URL | null = this.getSiteUrl();

    if (siteUrl === null) {
      return [];
    }

    return metadataSitemapSlugs.map((slug: MetadataPageSlug): MetadataRoute.Sitemap[number] => ({
      url: new URL(metadataPagePaths[slug], siteUrl).toString(),
      changeFrequency: 'monthly',
    }));
  }

  private formMeta({ title, description, path }: MetadataContent): Metadata {
    return {
      title: { absolute: title },
      description,
      alternates: { canonical: path },
      openGraph: {
        type: 'website',
        siteName: metadataTexts.siteName,
        locale: metadataLocale,
        url: path,
        title,
        description,
        images: [{ ...metadataImage, alt: metadataTexts.imageAlt }],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [{ url: metadataImage.url, alt: metadataTexts.imageAlt }],
      },
    };
  }

  private applyName(
    formTitle: (name: string) => string,
    fallback: string,
    name: Nullable<string>,
  ): string {
    return name === null || name === undefined ? fallback : formTitle(name);
  }

  private async getViewerName(): Promise<Nullable<string>> {
    const nameResult: MetadataNameResult = await this.metadataRepository.getProfileName(
      await this.getCookieHeader(),
    );

    return this.readName('MetadataService.getViewerName', nameResult);
  }

  private async getSharedGardenOwnerName(grantId: string): Promise<Nullable<string>> {
    const nameResult: MetadataNameResult = await this.metadataRepository.getSharedGardenOwnerName(
      grantId,
      await this.getCookieHeader(),
    );

    return this.readName('MetadataService.getSharedGardenOwnerName', nameResult);
  }

  private async getCookieHeader(): Promise<Nullable<string>> {
    const requestHeaders: Headers = await headers();

    return requestHeaders.get('cookie');
  }

  private readName(context: string, nameResult: MetadataNameResult): Nullable<string> {
    if (!nameResult.success) {
      this.loggerService.report(context, nameResult);
      return null;
    }

    return nameResult.data?.name ?? null;
  }

  private getSiteUrl(): URL | null {
    const envResult: EnvValueResult = this.envService.getRawEnvValue('NEXT_PUBLIC_SITE_URL');

    if (!envResult.success) {
      this.loggerService.report('MetadataService.getSiteUrl', envResult);
      return null;
    }

    const siteUrl: Nullable<string> = envResult.data?.value ?? null;

    return siteUrl === null || siteUrl === undefined ? null : new URL(siteUrl);
  }
}
