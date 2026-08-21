import Image from 'next/image';
import type { AccountAvatar } from '../../lib/account';
import { DEFAULT_AVATAR, normaliseAvatarConfig } from '../../lib/avatar';
import { AvatarPreview } from './AvatarPreview';

export function AvatarView({ avatar, name, priority = false }: { avatar: AccountAvatar | null; name: string; priority?: boolean }) {
  if (avatar?.sourceKind === 'portrait' && avatar.imageUrl) {
    return <Image src={avatar.imageUrl} alt={`${name} portrait`} fill priority={priority} sizes="(max-width: 560px) 112px, (max-width: 899px) 140px, 260px" />;
  }
  return <AvatarPreview config={avatar?.config ? normaliseAvatarConfig(avatar.config) : DEFAULT_AVATAR} name={name} />;
}
