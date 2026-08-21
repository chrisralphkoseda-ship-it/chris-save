'use client';

import { ArrowsClockwise } from '@phosphor-icons/react';
import { AVATAR_OPTIONS, avatarOptionLabel, randomAvatar, type AvatarConfig } from '../../lib/avatar';
import { AvatarPreview } from './AvatarPreview';

export function AvatarEditor({ value, onChange, name = 'Your Sim', compact = false }: { value: AvatarConfig; onChange: (next: AvatarConfig) => void; name?: string; compact?: boolean }) {
  const setFace = <K extends keyof AvatarConfig['face']>(key: K, next: AvatarConfig['face'][K]) => onChange({ ...value, face: { ...value.face, [key]: next } });
  const setHair = <K extends keyof AvatarConfig['hair']>(key: K, next: AvatarConfig['hair'][K]) => onChange({ ...value, hair: { ...value.hair, [key]: next } });
  const setBody = <K extends keyof AvatarConfig['body']>(key: K, next: AvatarConfig['body'][K]) => onChange({ ...value, body: { ...value.body, [key]: next } });
  const setClothing = <K extends keyof AvatarConfig['clothing']>(key: K, next: AvatarConfig['clothing'][K]) => onChange({ ...value, clothing: { ...value.clothing, [key]: next } });
  return <div className={`avatar-editor ${compact ? 'avatar-editor--compact' : ''}`}>
    <div className="avatar-editor__stage">
      <AvatarPreview config={value} name={name} view="fullBody" />
      <button type="button" className="avatar-randomise" onClick={() => onChange(randomAvatar())}><ArrowsClockwise size={18} weight="bold" aria-hidden="true" />Randomise</button>
    </div>
    <div className="avatar-editor__controls">
      <Select label="Skin tone" value={value.body.skinTone} options={AVATAR_OPTIONS.skinTone} onChange={(next) => setBody('skinTone', next as AvatarConfig['body']['skinTone'])}/>
      <Select label="Face shape" value={value.face.shape} options={AVATAR_OPTIONS.faceShape} onChange={(next) => setFace('shape', next as AvatarConfig['face']['shape'])}/>
      <Select label="Eyes" value={value.face.eyeColor} options={AVATAR_OPTIONS.eyeColor} onChange={(next) => setFace('eyeColor', next as AvatarConfig['face']['eyeColor'])}/>
      <Select label="Expression" value={value.face.expression} options={AVATAR_OPTIONS.expression} onChange={(next) => setFace('expression', next as AvatarConfig['face']['expression'])}/>
      <Select label="Hair style" value={value.hair.style} options={AVATAR_OPTIONS.hairStyle} onChange={(next) => setHair('style', next as AvatarConfig['hair']['style'])}/>
      <Select label="Hair colour" value={value.hair.color} options={AVATAR_OPTIONS.hairColor} onChange={(next) => setHair('color', next as AvatarConfig['hair']['color'])}/>
      <Select label="Body frame" value={value.body.frame} options={AVATAR_OPTIONS.bodyFrame} onChange={(next) => setBody('frame', next as AvatarConfig['body']['frame'])}/>
      <Select label="Height" value={value.body.height} options={AVATAR_OPTIONS.bodyHeight} onChange={(next) => setBody('height', next as AvatarConfig['body']['height'])}/>
      <Select label="Build" value={value.body.build} options={AVATAR_OPTIONS.bodyBuild} onChange={(next) => setBody('build', next as AvatarConfig['body']['build'])}/>
      <Select label="Top" value={value.clothing.top} options={AVATAR_OPTIONS.top} onChange={(next) => setClothing('top', next as AvatarConfig['clothing']['top'])}/>
      <Select label="Top colour" value={value.clothing.topColor} options={AVATAR_OPTIONS.topColor} onChange={(next) => setClothing('topColor', next as AvatarConfig['clothing']['topColor'])}/>
      <Select label="Bottoms" value={value.clothing.bottom} options={AVATAR_OPTIONS.bottom} onChange={(next) => setClothing('bottom', next as AvatarConfig['clothing']['bottom'])}/>
      <Select label="Shoes" value={value.clothing.shoes} options={AVATAR_OPTIONS.shoes} onChange={(next) => setClothing('shoes', next as AvatarConfig['clothing']['shoes'])}/>
    </div>
  </div>;
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (value: string) => void }) {
  return <label>{label}<select value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option} value={option}>{avatarOptionLabel(option)}</option>)}</select></label>;
}
