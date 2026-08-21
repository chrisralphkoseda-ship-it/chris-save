'use client';

import { Plus } from '@phosphor-icons/react';
import type { AvatarConfig, AvatarOutfit } from '../../lib/avatar';
import { AvatarPreview } from './AvatarPreview';

export function AvatarOutfitRail({
  avatar,
  outfits,
  activeOutfitKey,
  onSelect,
  onCreate,
  onManage
}: {
  avatar: AvatarConfig;
  outfits: AvatarOutfit[];
  activeOutfitKey: string;
  onSelect: (outfit: AvatarOutfit) => void;
  onCreate: () => void;
  onManage: () => void;
}) {
  return <section className="avatar-outfit-rail" aria-label="Saved outfits">
    <header><h2>Saved Outfits</h2><button type="button" onClick={onManage}>Manage Outfits</button></header>
    <div className="avatar-outfit-list">
      {outfits.map((outfit) => <button key={outfit.key} type="button" className={outfit.key === activeOutfitKey ? 'avatar-outfit-card is-active' : 'avatar-outfit-card'} aria-pressed={outfit.key === activeOutfitKey} onClick={() => onSelect(outfit)}>
        <span className="avatar-outfit-card__preview"><AvatarPreview config={{ ...avatar, clothing: outfit.clothing }} name={outfit.name} view="fullBody"/></span>
        <strong>{outfit.name}</strong>
      </button>)}
      <button type="button" className="avatar-outfit-card avatar-outfit-card--new" disabled={outfits.length >= 12} onClick={onCreate}><span><Plus size={23} weight="bold" aria-hidden="true"/></span><strong>{outfits.length >= 12 ? '12 outfit limit' : 'Save Outfit'}</strong></button>
    </div>
  </section>;
}
