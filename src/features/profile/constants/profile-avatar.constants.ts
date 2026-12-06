import {
  PROFILE_AVATAR_CONTENT_TYPES,
  PROFILE_AVATAR_MAX_BYTE_SIZE,
} from '@kk-garden/shared/constants';

type ProfileAvatarContentType = (typeof PROFILE_AVATAR_CONTENT_TYPES)[number];

const profileAvatarContentTypeLabels: Record<ProfileAvatarContentType, string> = {
  'image/jpeg': 'JPEG',
  'image/png': 'PNG',
  'image/webp': 'WebP',
};

export const profileAvatarAccept: string = PROFILE_AVATAR_CONTENT_TYPES.join(',');

export const profileAvatarTypeList: string = new Intl.ListFormat('en', {
  type: 'disjunction',
}).format(
  PROFILE_AVATAR_CONTENT_TYPES.map(
    (contentType: ProfileAvatarContentType): string => profileAvatarContentTypeLabels[contentType],
  ),
);

export const profileAvatarMaxSizeLabel: string = `${PROFILE_AVATAR_MAX_BYTE_SIZE / 1_000_000} MB`;
