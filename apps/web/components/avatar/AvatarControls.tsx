'use client';

import { HairDryer, IdentificationCard, PersonSimple, Smiley, TShirt } from '@phosphor-icons/react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { AVATAR_OPTIONS, avatarOptionLabel, type AvatarConfig, type AvatarProfile, type AvatarOutfit } from '../../lib/avatar';

export type AvatarStudioTab = 'face' | 'hair' | 'body' | 'clothing' | 'identity';
const TABS = [['face', 'Face', Smiley], ['hair', 'Hair', HairDryer], ['body', 'Body', PersonSimple], ['clothing', 'Clothing', TShirt], ['identity', 'Identity', IdentificationCard]] as const;

const SWATCHES: Record<string, string> = {
  porcelain: '#f6d6c2', fair: '#edc6ac', sun: '#e9b78f', amber: '#d9905e', umber: '#9d5d3e', ebony: '#5a3428',
  brown: '#6b3c18', hazel: '#78823c', green: '#4c8a68', blue: '#3e82ae', grey: '#778492',
  espresso: '#28150f', chestnut: '#5b2f1d', black: '#1c1e24', copper: '#8b3e22', gold: '#b9812e', silver: '#aab0ba', auburn: '#71301f', platinum: '#ddd6c8',
  navy: '#142644', forest: '#285642', sage: '#688a71', white: '#f5f6f8', slate: '#596273', sand: '#c9ad85', burgundy: '#763245', cobalt: '#326dd1',
  taupe: '#837467', denim: '#49698b', emerald: '#3bc23f', violet: '#8b6de0', amberAccent: '#e2a52f'
};

export function AvatarControls({ tab, onTabChange, avatar, profile, activeOutfit, onAvatarChange, onProfileChange, onOutfitChange }: {
  tab: AvatarStudioTab; onTabChange: (tab: AvatarStudioTab) => void; avatar: AvatarConfig; profile: AvatarProfile; activeOutfit: AvatarOutfit;
  onAvatarChange: (avatar: AvatarConfig) => void; onProfileChange: (profile: AvatarProfile) => void; onOutfitChange: (outfit: AvatarOutfit) => void;
}) {
  return <section className="avatar-controls" aria-label="Avatar customisation">
    <nav className="avatar-tabs" aria-label="Avatar sections" role="tablist">
      {TABS.map(([key, label, Icon]) => <button key={key} type="button" role="tab" className={tab === key ? 'is-active' : ''} aria-selected={tab === key} onClick={() => onTabChange(key)}><Icon size={18} weight="duotone" aria-hidden="true"/><span>{label}</span></button>)}
    </nav>
    <div className="avatar-controls__body">
      {tab === 'face' ? <FaceControls avatar={avatar} onChange={onAvatarChange}/> : null}
      {tab === 'hair' ? <HairControls avatar={avatar} onChange={onAvatarChange}/> : null}
      {tab === 'body' ? <BodyControls avatar={avatar} onChange={onAvatarChange}/> : null}
      {tab === 'clothing' ? <ClothingControls avatar={avatar} activeOutfit={activeOutfit} onChange={onAvatarChange} onOutfitChange={onOutfitChange}/> : null}
      {tab === 'identity' ? <IdentityControls value={profile} onChange={onProfileChange}/> : null}
    </div>
  </section>;
}

function FaceControls({ avatar, onChange }: { avatar: AvatarConfig; onChange: (avatar: AvatarConfig) => void }) {
  const face = avatar.face;
  const update = <K extends keyof AvatarConfig['face']>(key: K, value: AvatarConfig['face'][K]) => onChange({ ...avatar, face: { ...face, [key]: value } });
  const updateBody = <K extends keyof AvatarConfig['body']>(key: K, value: AvatarConfig['body'][K]) => onChange({ ...avatar, body: { ...avatar.body, [key]: value } });
  return <div className="avatar-control-groups">
    <ControlGroup label="Skin tone"><Swatches options={AVATAR_OPTIONS.skinTone} value={avatar.body.skinTone} onChange={(value) => updateBody('skinTone', value as AvatarConfig['body']['skinTone'])}/></ControlGroup>
    <ControlGroup label="Face shape"><VisualChoices options={AVATAR_OPTIONS.faceShape} value={face.shape} kind="face" onChange={(value) => update('shape', value as AvatarConfig['face']['shape'])}/></ControlGroup>
    <div className="avatar-control-split">
      <ControlGroup label="Eyes"><Swatches options={AVATAR_OPTIONS.eyeColor} value={face.eyeColor} onChange={(value) => update('eyeColor', value as AvatarConfig['face']['eyeColor'])}/></ControlGroup>
      <ControlGroup label="Eye shape"><Segmented options={AVATAR_OPTIONS.eyeShape} value={face.eyeShape} onChange={(value) => update('eyeShape', value as AvatarConfig['face']['eyeShape'])}/></ControlGroup>
    </div>
    <div className="avatar-control-split">
      <ControlGroup label="Eyebrows"><VisualChoices options={AVATAR_OPTIONS.browStyle} value={face.browStyle} kind="brow" onChange={(value) => update('browStyle', value as AvatarConfig['face']['browStyle'])}/></ControlGroup>
      <ControlGroup label="Expression"><Segmented options={AVATAR_OPTIONS.expression} value={face.expression} onChange={(value) => update('expression', value as AvatarConfig['face']['expression'])}/></ControlGroup>
    </div>
    <div className="avatar-control-split">
      <ControlGroup label="Nose"><VisualChoices options={AVATAR_OPTIONS.noseShape} value={face.noseShape} kind="nose" onChange={(value) => update('noseShape', value as AvatarConfig['face']['noseShape'])}/></ControlGroup>
      <ControlGroup label="Mouth"><VisualChoices options={AVATAR_OPTIONS.mouthShape} value={face.mouthShape} kind="mouth" onChange={(value) => update('mouthShape', value as AvatarConfig['face']['mouthShape'])}/></ControlGroup>
    </div>
    <div className="avatar-control-split">
      <ControlGroup label="Jaw"><Segmented options={AVATAR_OPTIONS.jaw} value={face.jaw} onChange={(value) => update('jaw', value as AvatarConfig['face']['jaw'])}/></ControlGroup>
      <ControlGroup label="Cheekbones"><Segmented options={AVATAR_OPTIONS.cheekbones} value={face.cheekbones} onChange={(value) => update('cheekbones', value as AvatarConfig['face']['cheekbones'])}/></ControlGroup>
    </div>
    <div className="avatar-control-split">
      <ControlGroup label="Skin detail"><Segmented options={AVATAR_OPTIONS.skinDetail} value={face.skinDetail} onChange={(value) => update('skinDetail', value as AvatarConfig['face']['skinDetail'])}/></ControlGroup>
      <ControlGroup label="Glasses"><Segmented options={AVATAR_OPTIONS.glasses} value={face.glasses} onChange={(value) => update('glasses', value as AvatarConfig['face']['glasses'])}/></ControlGroup>
    </div>
  </div>;
}

function HairControls({ avatar, onChange }: { avatar: AvatarConfig; onChange: (avatar: AvatarConfig) => void }) {
  const update = <K extends keyof AvatarConfig['hair']>(key: K, value: AvatarConfig['hair'][K]) => onChange({ ...avatar, hair: { ...avatar.hair, [key]: value } });
  const updateFace = <K extends keyof AvatarConfig['face']>(key: K, value: AvatarConfig['face'][K]) => onChange({ ...avatar, face: { ...avatar.face, [key]: value } });
  return <div className="avatar-control-groups">
    <ControlGroup label="Hair style"><VisualChoices options={AVATAR_OPTIONS.hairStyle} value={avatar.hair.style} kind="hair" labelled onChange={(value) => update('style', value as AvatarConfig['hair']['style'])}/></ControlGroup>
    <ControlGroup label="Hair colour"><Swatches options={AVATAR_OPTIONS.hairColor} value={avatar.hair.color} onChange={(value) => update('color', value as AvatarConfig['hair']['color'])}/></ControlGroup>
    <ControlGroup label="Texture"><Segmented options={AVATAR_OPTIONS.hairTexture} value={avatar.hair.texture} onChange={(value) => update('texture', value as AvatarConfig['hair']['texture'])}/></ControlGroup>
    <ControlGroup label="Facial hair"><Segmented options={AVATAR_OPTIONS.facialHair} value={avatar.face.facialHair} onChange={(value) => updateFace('facialHair', value as AvatarConfig['face']['facialHair'])}/></ControlGroup>
    <div className="avatar-editor-note"><strong>One face, every view</strong><span>Portrait, full body, web, and ChatGPT share this exact versioned configuration.</span></div>
  </div>;
}

function BodyControls({ avatar, onChange }: { avatar: AvatarConfig; onChange: (avatar: AvatarConfig) => void }) {
  const updateBody = <K extends keyof AvatarConfig['body']>(key: K, value: AvatarConfig['body'][K]) => onChange({ ...avatar, body: { ...avatar.body, [key]: value } });
  const updateIdentity = <K extends keyof AvatarConfig['identity']>(key: K, value: AvatarConfig['identity'][K]) => onChange({ ...avatar, identity: { ...avatar.identity, [key]: value } });
  const updatePresentation = <K extends keyof AvatarConfig['presentation']>(key: K, value: AvatarConfig['presentation'][K]) => onChange({ ...avatar, presentation: { ...avatar.presentation, [key]: value } });
  return <div className="avatar-control-groups">
    <div className="avatar-control-split">
      <ControlGroup label="Presentation"><Segmented options={AVATAR_OPTIONS.identityPresentation} value={avatar.identity.presentation} onChange={(value) => updateIdentity('presentation', value as AvatarConfig['identity']['presentation'])}/></ControlGroup>
      <ControlGroup label="Apparent age"><Segmented options={AVATAR_OPTIONS.apparentAge} value={avatar.identity.apparentAge} onChange={(value) => updateIdentity('apparentAge', value as AvatarConfig['identity']['apparentAge'])}/></ControlGroup>
    </div>
    <ControlGroup label="Body frame"><VisualChoices options={AVATAR_OPTIONS.bodyFrame} value={avatar.body.frame} kind="body" labelled onChange={(value) => updateBody('frame', value as AvatarConfig['body']['frame'])}/></ControlGroup>
    <div className="avatar-control-split">
      <ControlGroup label="Height"><Segmented options={AVATAR_OPTIONS.bodyHeight} value={avatar.body.height} onChange={(value) => updateBody('height', value as AvatarConfig['body']['height'])}/></ControlGroup>
      <ControlGroup label="Build"><Segmented options={AVATAR_OPTIONS.bodyBuild} value={avatar.body.build} onChange={(value) => updateBody('build', value as AvatarConfig['body']['build'])}/></ControlGroup>
    </div>
    <div className="avatar-control-split">
      <ControlGroup label="Shoulders"><Segmented options={AVATAR_OPTIONS.shoulders} value={avatar.body.shoulders} onChange={(value) => updateBody('shoulders', value as AvatarConfig['body']['shoulders'])}/></ControlGroup>
      <ControlGroup label="Skin undertone"><Segmented options={AVATAR_OPTIONS.skinUndertone} value={avatar.body.skinUndertone} onChange={(value) => updateBody('skinUndertone', value as AvatarConfig['body']['skinUndertone'])}/></ControlGroup>
    </div>
    <div className="avatar-control-split">
      <ControlGroup label="Pose"><Segmented options={AVATAR_OPTIONS.pose} value={avatar.presentation.pose} onChange={(value) => updatePresentation('pose', value as AvatarConfig['presentation']['pose'])}/></ControlGroup>
      <ControlGroup label="Lighting"><Segmented options={AVATAR_OPTIONS.lighting} value={avatar.presentation.lighting} onChange={(value) => updatePresentation('lighting', value as AvatarConfig['presentation']['lighting'])}/></ControlGroup>
    </div>
    <div className="avatar-control-split">
      <ControlGroup label="Backdrop"><Segmented options={AVATAR_OPTIONS.background} value={avatar.presentation.background} onChange={(value) => updatePresentation('background', value as AvatarConfig['presentation']['background'])}/></ControlGroup>
      <ControlGroup label="Accent"><Swatches options={AVATAR_OPTIONS.accent} value={avatar.presentation.accent} onChange={(value) => updatePresentation('accent', value as AvatarConfig['presentation']['accent'])}/></ControlGroup>
    </div>
  </div>;
}

type ClothingCategory = 'tops' | 'bottoms' | 'shoes' | 'outerwear' | 'accessories';
function ClothingControls({ avatar, activeOutfit, onChange, onOutfitChange }: { avatar: AvatarConfig; activeOutfit: AvatarOutfit; onChange: (avatar: AvatarConfig) => void; onOutfitChange: (outfit: AvatarOutfit) => void }) {
  const [category, setCategory] = useState<ClothingCategory>('tops');
  const clothing = avatar.clothing;
  const update = <K extends keyof AvatarConfig['clothing']>(key: K, value: AvatarConfig['clothing'][K]) => onChange({ ...avatar, clothing: { ...clothing, [key]: value } });
  const data = { tops: ['top', AVATAR_OPTIONS.top], bottoms: ['bottom', AVATAR_OPTIONS.bottom], shoes: ['shoes', AVATAR_OPTIONS.shoes], outerwear: ['outerwear', AVATAR_OPTIONS.outerwear], accessories: ['accessory', AVATAR_OPTIONS.accessory] } as const;
  const [field, options] = data[category];
  const colourField = category === 'shoes' ? 'shoeColor' : category === 'bottoms' ? 'bottomColor' : 'topColor';
  const colours = category === 'shoes' ? AVATAR_OPTIONS.shoeColor : category === 'bottoms' ? AVATAR_OPTIONS.bottomColor : AVATAR_OPTIONS.topColor;
  return <div className="avatar-control-groups avatar-clothing-controls">
    <div className="clothing-categories">{(['tops','bottoms','shoes','outerwear','accessories'] as const).map((item) => <button key={item} type="button" className={category === item ? 'is-active' : ''} onClick={() => setCategory(item)}>{avatarOptionLabel(item)}</button>)}</div>
    <ControlGroup label={`Select ${category === 'accessories' ? 'accessory' : category.slice(0, -1)}`}><GarmentChoices options={options} value={String(clothing[field])} onChange={(value) => update(field, value as never)}/></ControlGroup>
    {category === 'tops' || category === 'bottoms' || category === 'shoes' ? <ControlGroup label="Colour"><Swatches options={colours} value={String(clothing[colourField])} onChange={(value) => update(colourField, value as never)}/></ControlGroup> : null}
    <div className="avatar-clothing-meta"><div><ControlGroup label="Style"><Segmented options={AVATAR_OPTIONS.clothingStyle} value={clothing.style} onChange={(value) => update('style', value as AvatarConfig['clothing']['style'])}/></ControlGroup><ControlGroup label="Palette"><Segmented options={AVATAR_OPTIONS.palette} value={clothing.palette} onChange={(value) => update('palette', value as AvatarConfig['clothing']['palette'])}/></ControlGroup></div>
      <fieldset className="outfit-details"><legend>Outfit details</legend><label>Name<input value={activeOutfit.name} maxLength={60} onChange={(event) => onOutfitChange({ ...activeOutfit, name: event.target.value })}/></label><small>Stable key: {activeOutfit.key}</small></fieldset>
    </div>
  </div>;
}

function IdentityControls({ value, onChange }: { value: AvatarProfile; onChange: (value: AvatarProfile) => void }) {
  const set = <K extends keyof AvatarProfile>(key: K, next: AvatarProfile[K]) => onChange({ ...value, [key]: next });
  return <div className="avatar-identity-fields">
    <label>Title<input value={value.title} maxLength={40} placeholder="e.g. Dr" onChange={(event) => set('title', event.target.value)}/></label>
    <label>Given name<input value={value.givenName} maxLength={80} onChange={(event) => set('givenName', event.target.value)}/></label>
    <label>Middle name<input value={value.middleName} maxLength={120} onChange={(event) => set('middleName', event.target.value)}/></label>
    <label>Family name<input value={value.familyName} maxLength={80} onChange={(event) => set('familyName', event.target.value)}/></label>
    <label>Nickname<input value={value.nickname} maxLength={80} onChange={(event) => set('nickname', event.target.value)}/></label>
    <label>Display name<input value={value.displayName} maxLength={80} onChange={(event) => set('displayName', event.target.value)}/></label>
    <label>Pronouns<input value={value.pronouns} maxLength={40} placeholder="e.g. He / Him" onChange={(event) => set('pronouns', event.target.value)}/></label>
    <label>Life stage<select value={value.lifeStage} onChange={(event) => set('lifeStage', event.target.value as AvatarProfile['lifeStage'])}>{['Infant','Toddler','Child','Teen','Young Adult','Adult','Elder'].map((stage) => <option key={stage}>{stage}</option>)}</select></label>
    <label>Career<input value={value.careerTitle} maxLength={120} onChange={(event) => set('careerTitle', event.target.value)}/></label>
    <label>Organisation<input value={value.careerOrganisation} maxLength={120} onChange={(event) => set('careerOrganisation', event.target.value)}/></label>
    <label>World<input value={value.currentWorld} maxLength={80} onChange={(event) => set('currentWorld', event.target.value)}/></label>
    <label>Home<input value={value.homeLabel} maxLength={120} onChange={(event) => set('homeLabel', event.target.value)}/></label>
    <label className="avatar-field-wide">Description<textarea value={value.description} maxLength={500} onChange={(event) => set('description', event.target.value)}/><small>{value.description.length}/500</small></label>
    <div className="avatar-editor-note avatar-field-wide"><strong>Private canonical identity</strong><span>Structured names, profile data, career, and goals travel with this revision across the dashboard and authorised ChatGPT connector.</span></div>
  </div>;
}

function ControlGroup({ label, children }: { label: string; children: ReactNode }) { return <section className="avatar-control-group"><h3>{label}</h3>{children}</section>; }
function Swatches({ options, value, onChange }: { options: readonly string[]; value: string; onChange: (value: string) => void }) { return <div className="avatar-swatches">{options.map((option) => <button key={option} type="button" className={value === option ? 'is-active' : ''} style={{ '--avatar-swatch': SWATCHES[option === 'amber' && options === AVATAR_OPTIONS.accent ? 'amberAccent' : option] ?? '#71809a' } as CSSProperties} aria-label={avatarOptionLabel(option)} aria-pressed={value === option} title={avatarOptionLabel(option)} onClick={() => onChange(option)}><span/></button>)}</div>; }
function VisualChoices({ options, value, onChange, kind, labelled = false }: { options: readonly string[]; value: string; onChange: (value: string) => void; kind: string; labelled?: boolean }) { return <div className={`avatar-visual-choices ${labelled ? 'avatar-visual-choices--labelled' : ''}`}>{options.map((option) => <button key={option} type="button" className={value === option ? 'is-active' : ''} aria-pressed={value === option} onClick={() => onChange(option)}><span className="avatar-choice-glyph" data-kind={kind} data-option={option} aria-hidden="true"/>{labelled ? <small>{avatarOptionLabel(option)}</small> : null}</button>)}</div>; }
function GarmentChoices({ options, value, onChange }: { options: readonly string[]; value: string; onChange: (value: string) => void }) { return <div className="garment-choices">{options.map((option) => <button key={option} type="button" className={value === option ? 'is-active' : ''} aria-pressed={value === option} onClick={() => onChange(option)}><span data-garment={option} aria-hidden="true"><TShirt size={38} weight={option === 'none' ? 'thin' : 'duotone'}/></span><small>{avatarOptionLabel(option)}</small></button>)}</div>; }
function Segmented({ options, value, onChange }: { options: readonly string[]; value: string; onChange: (value: string) => void }) { return <div className="avatar-segmented">{options.map((option) => <button key={option} type="button" className={value === option ? 'is-active' : ''} aria-pressed={value === option} onClick={() => onChange(option)}>{avatarOptionLabel(option)}</button>)}</div>; }
