import {
  profileAvatarMaxSizeLabel,
  profileAvatarTypeList,
} from '@/features/profile/constants/profile-avatar.constants';
import type { StaticTexts } from '@/types/static-texts.types';

export const profileEditFormTexts = {
  loading: 'Loading profile...',
  displayName: 'Name',
  displayNamePlaceholder: 'How others will see you',
  bio: 'Bio',
  bioHint: 'Up to 280 characters. Leave blank to clear your bio.',
  lookupCode: 'Lookup code',
  lookupCodeUnavailable: 'Not available',
  copyLookupCode: 'Copy lookup code',
  lookupCodeCopied: 'Lookup code copied.',
  lookupCodeCopyError: 'Could not copy lookup code.',
  avatar: 'Profile image',
  changeAvatar: 'Change image',
  avatarHint: `Choose a ${profileAvatarTypeList} image up to ${profileAvatarMaxSizeLabel}.`,
  avatarInvalid: `Choose a ${profileAvatarTypeList} image up to ${profileAvatarMaxSizeLabel}.`,
  save: 'Save changes',
  saving: 'Saving...',
  saveError: 'Could not save your profile.',
  avatarPartialError: 'Your profile details were saved, but the image could not be updated.',
  saved: 'Profile updated.',
  profileError: 'Could not load your profile.',
} as const satisfies StaticTexts;
