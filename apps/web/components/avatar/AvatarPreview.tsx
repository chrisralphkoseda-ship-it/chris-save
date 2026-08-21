'use client';

import { useId } from 'react';
import type { AvatarConfig } from '../../lib/avatar';

const SKIN = {
  porcelain: ['#f6d6c2', '#d9997e'], fair: ['#efc7ac', '#c88b6d'], sun: ['#e9b78f', '#bd7658'], amber: ['#d9905e', '#a95e3f'],
  umber: ['#9d5d3e', '#714029'], ebony: ['#6b3f2d', '#45271d']
} as const;
const HAIR = { espresso: '#28150f', chestnut: '#5b2f1d', black: '#15171c', copper: '#8b3e22', gold: '#b9812e', silver: '#9aa0aa', auburn: '#71301f', platinum: '#ddd6c8' } as const;
const EYES = { brown: '#6b3c18', hazel: '#78823c', green: '#4c8a68', blue: '#3e82ae', grey: '#778492', amber: '#a86f27' } as const;
const CLOTHES = { black: '#1c1e24', navy: '#142644', white: '#f5f6f8', charcoal: '#4a4d55', slate: '#596273', sage: '#4f725e', forest: '#285642', brown: '#6d412c', sand: '#c9ad85', taupe: '#837467', denim: '#49698b', burgundy: '#763245', cobalt: '#326dd1' } as const;
const SHOES = { white: '#f4f5f7', black: '#202228', brown: '#65422f', navy: '#1c2c4a', forest: '#285642' } as const;
const ACCENT = { emerald: '#3bc23f', cobalt: '#326dd1', violet: '#8b6de0', amber: '#e2a52f' } as const;
const BACKGROUNDS = {
  sky: ['#eff8ff', '#c2dcf4'], mint: ['#f0fff8', '#c1e6d5'], sunrise: ['#fff7ef', '#f1c9b7'],
  lilac: ['#f8f3ff', '#d7caef'], ocean: ['#edfaff', '#b0d8df'], studio: ['#f4f6fa', '#cdd5e2']
} as const;

type RenderConfig = {
  face: { skinTone: keyof typeof SKIN; shape: 'oval'|'round'|'angular'|'heart'|'long'; eyeColor: keyof typeof EYES; browStyle: 'soft'|'straight'|'arched'|'defined'; expression: 'smile'|'calm'|'bright'|'focused'|'playful'; eyeSize: number; eyeSpacing: number; noseWidth: number; mouthFullness: number };
  hair: { style: 'wave'|'crop'|'curls'|'bob'|'buzz'|'bun'|'coils'|'long'; color: keyof typeof HAIR; facialHair: string };
  body: { frame: 'slender'|'balanced'|'athletic'|'broad'|'curvy'; height: 'short'|'medium'|'tall'; shoulderWidth: number; definition: number };
  clothing: { topStyle: string; topColor: keyof typeof CLOTHES; bottomStyle: string; bottomColor: keyof typeof CLOTHES; shoesStyle: string; shoesColor: keyof typeof SHOES; outerwearStyle: string; accessory: string };
  presentation: { background: keyof typeof BACKGROUNDS; accent: keyof typeof ACCENT };
};

function toRenderConfig(config: AvatarConfig): RenderConfig {
  const buildDefinition = ({ slender: 25, average: 42, toned: 64, muscular: 88, soft: 34, broad: 56 } as const)[config.body.build];
  const shoulderWidth = ({ narrow: 30, balanced: 52, broad: 82 } as const)[config.body.shoulders];
  const topStyle = ({ 'fitted-tee': 'fitted-tee', 'button-down': 'shirt', henley: 'henley', sweater: 'sweatshirt', tank: 'fitted-tee', blazer: 'shirt', hoodie: 'hoodie' } as const)[config.clothing.top];
  const bottomStyle = ({ 'tapered-chinos': 'tailored-trousers', jeans: 'jeans', 'slate-trousers': 'tailored-trousers', shorts: 'shorts', joggers: 'jeans', 'pleated-skirt': 'skirt' } as const)[config.clothing.bottom];
  const shoesStyle = ({ 'low-trainers': 'trainers', 'court-trainers': 'trainers', loafers: 'loafers', boots: 'boots', runners: 'trainers', flats: 'loafers' } as const)[config.clothing.shoes];
  const hairStyle = ({ locs: 'coils', braids: 'long', swept: 'wave' } as Record<string, RenderConfig['hair']['style']>)[config.hair.style] ?? config.hair.style as RenderConfig['hair']['style'];
  return {
    face: {
      skinTone: config.body.skinTone,
      shape: config.face.shape,
      eyeColor: config.face.eyeColor,
      browStyle: config.face.browStyle === 'bold' ? 'defined' : config.face.browStyle,
      expression: config.face.expression,
      eyeSize: config.face.eyeShape === 'round' ? 64 : config.face.eyeShape === 'hooded' ? 42 : 52,
      eyeSpacing: config.face.eyeShape === 'upturned' ? 56 : 48,
      noseWidth: config.face.noseShape === 'wide' ? 78 : config.face.noseShape === 'soft' ? 58 : 46,
      mouthFullness: config.face.mouthShape === 'full' ? 78 : config.face.mouthShape === 'wide' ? 62 : 50
    },
    hair: { style: hairStyle, color: config.hair.color, facialHair: config.face.facialHair },
    body: { frame: config.body.frame === 'slim' ? 'slender' : config.body.frame === 'soft' ? 'curvy' : config.body.frame, height: config.body.height === 'average' ? 'medium' : config.body.height, shoulderWidth, definition: buildDefinition },
    clothing: { topStyle, topColor: config.clothing.topColor, bottomStyle, bottomColor: config.clothing.bottomColor, shoesStyle, shoesColor: config.clothing.shoeColor, outerwearStyle: config.clothing.outerwear === 'coat' ? 'jacket' : config.clothing.outerwear, accessory: config.face.glasses !== 'none' ? 'glasses' : config.clothing.accessory },
    presentation: { background: config.presentation.background, accent: config.presentation.accent }
  };
}

function tint(hex: string, amount: number) {
  const value = Number.parseInt(hex.slice(1), 16);
  const channel = (shift: number) => Math.max(0, Math.min(255, ((value >> shift) & 255) + amount));
  return `#${[channel(16), channel(8), channel(0)].map((part) => part.toString(16).padStart(2, '0')).join('')}`;
}

function HairShape({ config, colour }: { config: RenderConfig; colour: string }) {
  switch (config.hair.style) {
    case 'crop': return <path d="M105 173C101 83 170 54 246 79c39 13 59 45 49 101-28-23-51-36-80-39-35-3-67 9-110 32Z" fill={colour} />;
    case 'curls': case 'coils': return <g fill={colour}>{[[113,161,44],[122,119,45],[154,90,44],[199,78,45],[245,91,46],[278,125,42],[287,166,39],[147,157,38],[194,139,41],[241,151,40]].map(([cx,cy,r], index)=><circle key={index} cx={cx} cy={cy} r={config.hair.style === 'coils' ? Number(r) * .82 : r}/>)}</g>;
    case 'bob': case 'long': return <><path d="M91 181c0-81 44-124 111-124 71 0 116 46 116 131l-21 116-32-80 3-82c-41 18-88 17-137-3l5 88-31 77Z" fill={colour}/><path d="M120 139c37-74 121-82 173-11-54-16-112-12-173 11Z" fill={colour}/></>;
    case 'buzz': return <path d="M108 166c-2-70 39-105 94-105 59 0 99 39 94 108-31-28-62-41-94-41-32 0-64 13-94 38Z" fill={colour} opacity=".96"/>;
    case 'bun': return <><circle cx="211" cy="58" r="49" fill={colour}/><path d="M102 181C97 92 153 57 207 63c69 7 103 50 91 120-33-26-63-41-95-41-31 0-64 13-101 39Z" fill={colour}/></>;
    default: return <><path d="M101 183c-9-54 3-98 37-123 22-17 45-15 55-28 4 13 17 21 37 20 42-2 75 30 72 93-18-16-37-25-55-29-19 18-42 28-70 29-24 0-49 12-76 38Z" fill={colour}/><path d="M119 127c21-66 70-82 104-67 18 8 35 9 54 5-7 24-24 44-52 57-31-9-66-7-106 5Z" fill={colour} opacity=".9"/></>;
  }
}

function Plumbob({ config }: { config: RenderConfig }) {
  const colour = ACCENT[config.presentation.accent];
  return <g transform="translate(27 25)"><path d="M21 0 40 31 21 65 2 31Z" fill={colour}/><path d="M21 0 21 65 2 31Z" fill="#fff" opacity=".28"/><path d="m21 0 19 31-19-7Z" fill="#fff" opacity=".2"/></g>;
}

function Portrait({ config, rawId }: { config: RenderConfig; rawId: string }) {
  const [skinLight, skinShade] = SKIN[config.face.skinTone];
  const [bgLight, bgShade] = BACKGROUNDS[config.presentation.background];
  const bgId = `avatar-bg-${rawId}`;
  const skinId = `avatar-skin-${rawId}`;
  const faceRx = config.face.shape === 'round' ? 83 : config.face.shape === 'angular' ? 70 : config.face.shape === 'long' ? 67 : 76;
  const browY = config.face.browStyle === 'arched' ? 180 : 184;
  const mouth = config.face.expression === 'calm' || config.face.expression === 'focused'
    ? 'M181 273c15 4 31 4 46 0'
    : config.face.expression === 'bright' ? 'M176 268c18 19 42 19 58 0' : config.face.expression === 'playful' ? 'M180 270c18 10 34 7 48-5' : 'M180 270c14 12 34 12 49 0';
  const topColour = CLOTHES[config.clothing.topColor];
  const eyeOffset = 28 + (config.face.eyeSpacing - 50) * .12;
  const eyeSize = 11 + config.face.eyeSize * .04;

  return <>
    <defs>
      <linearGradient id={bgId} x1="0" x2="1" y1="0" y2="1"><stop stopColor={bgLight}/><stop offset="1" stopColor={bgShade}/></linearGradient>
      <linearGradient id={skinId} x1=".25" x2=".8" y1="0" y2="1"><stop stopColor={skinLight}/><stop offset="1" stopColor={skinShade}/></linearGradient>
      <filter id={`shadow-${rawId}`} x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#18305a" floodOpacity=".15"/></filter>
    </defs>
    <rect width="400" height="480" rx="32" fill={`url(#${bgId})`}/>
    <path d="M0 98 126 0h62L55 192ZM268 0h132v75L305 164l-56-55Z" fill="#fff" opacity=".28"/>
    <g transform="translate(26 18)" filter={`url(#shadow-${rawId})`}>
      <path d="M82 443c9-80 56-126 122-126 71 0 116 47 126 126Z" fill={topColour}/>
      {config.clothing.outerwearStyle !== 'none' && <path d="M84 443c12-76 37-111 78-123l43 47 44-47c42 13 68 49 79 123h-47l-16-87-60 66-61-66-16 87Z" fill={CLOTHES[config.clothing.bottomColor]} opacity=".95"/>}
      <path d="M163 300h86v69c-28 24-57 24-86 0Z" fill={`url(#${skinId})`}/>
      {(config.hair.style === 'bob' || config.hair.style === 'bun' || config.hair.style === 'long') && <path d="M91 170c0-87 45-129 113-129 73 0 117 48 113 146l-22 116H111Z" fill={HAIR[config.hair.color]}/>} 
      <ellipse cx="121" cy="218" rx="22" ry="37" fill={skinShade}/><ellipse cx="287" cy="218" rx="22" ry="37" fill={skinShade}/>
      <ellipse cx="204" cy="211" rx={faceRx} ry={config.face.shape === 'long' ? 132 : 124} fill={`url(#${skinId})`}/>
      <HairShape config={config} colour={HAIR[config.hair.color]} />
      <g fill="none" stroke={HAIR[config.hair.color]} strokeWidth={config.face.browStyle === 'straight' ? 7 : 8} strokeLinecap="round">
        <path d={config.face.browStyle === 'arched' ? `M151 ${browY}q20-16 39 0` : `M151 ${browY}q20-7 39 0`}/>
        <path d={config.face.browStyle === 'arched' ? `M219 ${browY}q20-16 39 0` : `M219 ${browY}q20-7 39 0`}/>
      </g>
      <g>
        <ellipse cx={204-eyeOffset} cy="207" rx={eyeSize*1.65} ry={eyeSize} fill="#fff" opacity=".94"/><ellipse cx={204+eyeOffset} cy="207" rx={eyeSize*1.65} ry={eyeSize} fill="#fff" opacity=".94"/>
        <circle cx={206-eyeOffset} cy="207" r={eyeSize*.62} fill={EYES[config.face.eyeColor]}/><circle cx={202+eyeOffset} cy="207" r={eyeSize*.62} fill={EYES[config.face.eyeColor]}/>
        <circle cx={208-eyeOffset} cy="204" r="2.5" fill="#fff"/><circle cx={204+eyeOffset} cy="204" r="2.5" fill="#fff"/>
      </g>
      <path d={`M205 215c-${3 + config.face.noseWidth*.04} 19-${5 + config.face.noseWidth*.05} 32-2 38 6 4 ${9 + config.face.noseWidth*.05} 3 ${14 + config.face.noseWidth*.08} 0`} fill="none" stroke={skinShade} strokeWidth="4" strokeLinecap="round" opacity=".62"/>
      <path d={mouth} fill={config.face.expression === 'bright' ? '#fff' : 'none'} stroke="#8f4c43" strokeWidth={3.5 + config.face.mouthFullness*.025} strokeLinecap="round" strokeLinejoin="round"/>
      {config.hair.facialHair !== 'none' && <path d="M161 252c14 55 73 61 91 0-8 47-19 70-46 70-28 0-38-25-45-70Z" fill={HAIR[config.hair.color]} opacity={config.hair.facialHair === 'stubble' ? .18 : .72}/>} 
      {config.clothing.accessory === 'glasses' && <g fill="none" stroke="#263652" strokeWidth="4"><rect x="145" y="190" width="52" height="35" rx="14"/><rect x="213" y="190" width="52" height="35" rx="14"/><path d="M197 201h16"/></g>}
    </g>
    <Plumbob config={config}/>
  </>;
}

function FullBodyHair({ config, colour }: { config: RenderConfig; colour: string }) {
  if (config.hair.style === 'buzz') return <path d="M169 138c3-50 28-73 54-73 30 0 53 27 51 73-28-17-72-19-105 0Z" fill={colour}/>;
  if (config.hair.style === 'bun') return <><circle cx="222" cy="67" r="26" fill={colour}/><path d="M165 144c-4-55 26-88 57-88 35 0 60 35 56 90-30-24-74-25-113-2Z" fill={colour}/></>;
  if (config.hair.style === 'curls' || config.hair.style === 'coils') return <g fill={colour}>{[[174,126],[175,97],[196,78],[225,72],[253,85],[270,112],[268,139],[198,118],[231,111]].map(([cx,cy], index)=><circle key={index} cx={cx} cy={cy} r={config.hair.style === 'coils' ? 19 : 23}/>)}</g>;
  if (config.hair.style === 'bob' || config.hair.style === 'long') return <path d="M158 144c-2-59 27-92 64-92 42 0 68 35 65 101l-14 112-26-75-50 2-27 74Z" fill={colour}/>;
  if (config.hair.style === 'crop') return <path d="M164 142c-2-52 28-82 62-82 40 0 61 32 55 85-33-24-77-26-117-3Z" fill={colour}/>;
  return <><path d="M160 148c-7-44 2-77 28-95 17-12 33-9 41-20 4 12 15 18 28 17 30-1 45 31 34 83-18-15-33-23-47-25-19 20-47 31-84 40Z" fill={colour}/><path d="M178 97c20-42 57-55 91-29-26 3-53 14-91 29Z" fill={colour} opacity=".82"/></>;
}

function FullBody({ config, rawId, facing }: { config: RenderConfig; rawId: string; facing: 'front'|'left'|'right' }) {
  const [skinLight, skinShade] = SKIN[config.face.skinTone];
  const [bgLight, bgShade] = BACKGROUNDS[config.presentation.background];
  const skinId = `full-skin-${rawId}`;
  const bgId = `full-bg-${rawId}`;
  const bodyWidth = ({ slender: -10, balanced: 0, athletic: 8, broad: 18, curvy: 9 } as const)[config.body.frame];
  const shoulder = 80 + bodyWidth + (config.body.shoulderWidth - 50) * .22;
  const heightScale = config.body.height === 'short' ? .93 : config.body.height === 'tall' ? 1.035 : 1;
  const eyeOffset = 17 + (config.face.eyeSpacing - 50) * .065;
  const eyeSize = 5.7 + config.face.eyeSize * .018;
  const topColour = CLOTHES[config.clothing.topColor];
  const bottomColour = CLOTHES[config.clothing.bottomColor];
  const shoeColour = SHOES[config.clothing.shoesColor];
  const hairColour = HAIR[config.hair.color];
  const topId = `full-top-${rawId}`;
  const bottomId = `full-bottom-${rawId}`;
  const hairId = `full-hair-${rawId}`;
  const facePath = config.face.shape === 'round'
    ? 'M165 146c0-43 20-67 55-67s55 24 55 67c0 45-21 79-55 82-34-3-55-37-55-82Z'
    : config.face.shape === 'long'
      ? 'M172 140c1-45 18-66 48-66s48 21 49 66c1 52-17 91-49 97-32-6-49-45-48-97Z'
      : config.face.shape === 'angular'
        ? 'M168 140c1-43 20-64 52-64 33 0 52 21 53 64 1 42-12 70-34 88l-19 8-19-8c-22-18-34-46-33-88Z'
        : config.face.shape === 'heart'
          ? 'M166 140c1-43 20-65 54-65 35 0 54 22 55 65 1 43-21 79-55 94-34-15-55-51-54-94Z'
          : 'M169 141c1-43 20-65 51-65 32 0 51 22 52 65 1 47-19 84-52 91-33-7-52-44-51-91Z';
  const flip = facing === 'left' ? 'translate(440 0) scale(-1 1)' : facing === 'right' ? 'translate(5 0)' : '';

  return <>
    <defs>
      <linearGradient id={bgId} x1="0" x2="1" y1="0" y2="1"><stop stopColor={bgLight}/><stop offset="1" stopColor={bgShade}/></linearGradient>
      <linearGradient id={skinId} x1=".2" x2=".8" y1="0" y2="1"><stop stopColor={skinLight}/><stop offset="1" stopColor={skinShade}/></linearGradient>
      <linearGradient id={topId} x1=".15" x2=".9" y1="0" y2="1"><stop stopColor={tint(topColour, 20)}/><stop offset=".48" stopColor={topColour}/><stop offset="1" stopColor={tint(topColour, -20)}/></linearGradient>
      <linearGradient id={bottomId} x1=".2" x2=".85" y1="0" y2="1"><stop stopColor={tint(bottomColour, 14)}/><stop offset=".55" stopColor={bottomColour}/><stop offset="1" stopColor={tint(bottomColour, -18)}/></linearGradient>
      <linearGradient id={hairId} x1=".12" x2=".9" y1="0" y2="1"><stop stopColor={tint(hairColour, 24)}/><stop offset=".5" stopColor={hairColour}/><stop offset="1" stopColor={tint(hairColour, -16)}/></linearGradient>
      <filter id={`full-shadow-${rawId}`} x="-30%" y="-20%" width="160%" height="160%"><feDropShadow dx="0" dy="12" stdDeviation="11" floodColor="#18305a" floodOpacity=".18"/></filter>
    </defs>
    <rect width="440" height="760" rx="28" fill={`url(#${bgId})`}/>
    <path d="M0 160 160 0h75L51 250ZM322 0h118v156L340 241l-77-70Z" fill="#fff" opacity=".23"/>
    <ellipse cx="220" cy="710" rx="118" ry="24" fill="#5077a0" opacity=".13"/>
    <g transform={flip || undefined}>
      <g transform={`translate(0 ${config.body.height === 'short' ? 24 : 0}) scale(1 ${heightScale})`} style={{ transformOrigin: '220px 690px' }} filter={`url(#full-shadow-${rawId})`}>
        <path d="M197 209h49v57c-15 15-33 15-49 0Z" fill={`url(#${skinId})`}/>
        <path d={`M${220-shoulder} 277c13-25 44-40 76-40h8c33 0 64 15 77 40l-13 178H${220-shoulder+13}Z`} fill={`url(#${topId})`}/>
        {config.clothing.topStyle === 'polo' && <><path d="m198 244 22 30-33 25-11-45Z" fill="#fff" opacity=".34"/><path d="m242 244-22 30 33 25 11-45Z" fill="#fff" opacity=".34"/></>}
        {config.clothing.topStyle === 'shirt' && <><path d="m198 243 22 29-27 28-15-48Z" fill="#fff" opacity=".42"/><path d="m242 243-22 29 27 28 15-48Z" fill="#fff" opacity=".42"/><path d="M220 271v181" stroke="#fff" strokeOpacity=".32" strokeWidth="3"/></>}
        {(config.clothing.topStyle === 'hoodie' || config.clothing.topStyle === 'sweatshirt') && <path d="M184 251q36-29 72 0l-12 44h-48Z" fill="#0e1729" opacity=".22"/>}
        <path d={`M${220-shoulder+5} 286c-22 45-28 104-35 163-3 24 3 46 17 48 16 2 25-18 26-42l4-111`} fill={`url(#${skinId})`}/>
        <path d={`M${220+shoulder-5} 286c22 45 28 104 35 163 3 24-3 46-17 48-16 2-25-18-26-42l-4-111`} fill={`url(#${skinId})`}/>
        <path d={`M${220-shoulder} 277c-17 15-24 39-27 67l35 8 14-83Z`} fill={`url(#${topId})`}/><path d={`M${220+shoulder} 277c17 15 24 39 27 67l-35 8-14-83Z`} fill={`url(#${topId})`}/>
        {config.clothing.outerwearStyle !== 'none' && <path d={`M${220-shoulder} 278c14-25 42-39 72-42l28 38 28-38c31 3 60 17 73 42l-17 181h-59l-25-145-25 145h-59Z`} fill={`url(#${bottomId})`} opacity=".96"/>}
        <path d="M158 442h124l-8 79-12 166h-65l-13-166-13 166h-65l-11-166Z" fill={`url(#${bottomId})`}/>
        {config.clothing.bottomStyle === 'shorts' && <><path d="M157 443h126l-10 105-53-3-55 3Z" fill={`url(#${bottomId})`}/><path d="M166 534h45l-8 152h-46Z" fill={`url(#${skinId})`}/><path d="M229 534h45l9 152h-46Z" fill={`url(#${skinId})`}/></>}
        {config.clothing.bottomStyle === 'skirt' && <><path d="M158 443h124l27 133H132Z" fill={`url(#${bottomId})`}/><path d="M164 560h45l-6 126h-46Z" fill={`url(#${skinId})`}/><path d="M231 560h45l7 126h-46Z" fill={`url(#${skinId})`}/></>}
        <path d="M145 675h70l4 29c-22 15-58 19-96 7-5-14 4-27 22-36Z" fill={shoeColour} stroke="#aeb7c5" strokeWidth="2"/><path d="M225 675h70c19 9 27 22 22 36-38 12-74 8-96-7Z" fill={shoeColour} stroke="#aeb7c5" strokeWidth="2"/>
        {config.clothing.shoesStyle === 'boots' && <><path d="M143 641h69v54h-69Z" fill={shoeColour}/><path d="M228 641h69v54h-69Z" fill={shoeColour}/></>}
        <ellipse cx="168" cy="161" rx="7" ry="17" fill={skinShade}/><ellipse cx="272" cy="161" rx="7" ry="17" fill={skinShade}/>
        <path d={facePath} fill={`url(#${skinId})`}/>
        <path d="M179 174c7 31 21 49 41 57-22-3-39-22-47-52Z" fill="#fff" opacity=".09"/>
        <path d="M195 220q25 17 50 0-8 15-25 16-17-1-25-16Z" fill={skinShade} opacity=".12"/>
        <FullBodyHair config={config} colour={`url(#${hairId})`}/>
        {config.hair.style === 'wave' && <g fill="none" stroke={tint(hairColour, 27)} strokeWidth="3" strokeLinecap="round" opacity=".38"><path d="M174 107q28-35 60-42"/><path d="M188 123q34-32 71-39"/><path d="M217 112q30-25 55-23"/></g>}
        <g fill="none" stroke={hairColour} strokeWidth="4.5" strokeLinecap="round"><path d="M184 146q16-9 29 0"/><path d="M228 146q16-9 29 0"/></g>
        <ellipse cx={220-eyeOffset} cy="165" rx={eyeSize*1.35} ry={eyeSize*.9} fill="#fff"/><ellipse cx={220+eyeOffset} cy="165" rx={eyeSize*1.35} ry={eyeSize*.9} fill="#fff"/>
        <circle cx={220-eyeOffset} cy="165" r={eyeSize*.58} fill={EYES[config.face.eyeColor]}/><circle cx={220+eyeOffset} cy="165" r={eyeSize*.58} fill={EYES[config.face.eyeColor]}/>
        <circle cx={220-eyeOffset} cy="165" r={eyeSize*.25} fill="#2a201b"/><circle cx={220+eyeOffset} cy="165" r={eyeSize*.25} fill="#2a201b"/>
        <circle cx={222-eyeOffset} cy="163" r="1.2" fill="#fff"/><circle cx={222+eyeOffset} cy="163" r="1.2" fill="#fff"/>
        <path d="M220 171q-6 20 2 25 7 2 13-2" fill="none" stroke={skinShade} strokeWidth="3" strokeLinecap="round" opacity=".62"/>
        <path d={config.face.expression === 'calm' || config.face.expression === 'focused' ? 'M204 210q16 3 32 0' : config.face.expression === 'bright' ? 'M201 204q19 22 38 0' : 'M203 207q17 13 35 0'} fill={config.face.expression === 'bright' ? '#fff' : 'none'} stroke="#8f4c43" strokeWidth={2.5 + config.face.mouthFullness*.018} strokeLinecap="round"/>
        {config.hair.facialHair !== 'none' && <path d="M189 197c4 45 56 49 64 0-4 43-17 56-32 56-17 0-28-14-32-56Z" fill={HAIR[config.hair.color]} opacity={config.hair.facialHair === 'stubble' ? .18 : .7}/>} 
        {config.clothing.accessory === 'glasses' && <g fill="none" stroke="#263652" strokeWidth="3"><rect x="178" y="153" width="35" height="24" rx="9"/><rect x="227" y="153" width="35" height="24" rx="9"/><path d="M213 161h14"/></g>}
        {config.clothing.accessory === 'necklace' && <path d="M197 251q23 29 46 0" fill="none" stroke="#d6ac3b" strokeWidth="3"/>}
        {config.clothing.accessory === 'watch' && <rect x={220+shoulder+15} y="456" width="19" height="26" rx="6" fill="#1c2940"/>}
        <g opacity={config.body.definition/180}><path d="M178 326q42 18 84 0M190 370q30 12 60 0" fill="none" stroke="#fff" strokeWidth="3"/></g>
      </g>
    </g>
    <Plumbob config={config}/>
  </>;
}

export function AvatarPreview({
  config,
  name = 'Your Sim',
  className = '',
  view = 'portrait',
  facing = 'front'
}: {
  config: AvatarConfig;
  name?: string;
  className?: string;
  view?: 'portrait' | 'fullBody';
  facing?: 'front' | 'left' | 'right';
}) {
  const rawId = useId().replace(/:/g, '');
  const rendered = toRenderConfig(config);
  return <svg
    className={`avatar-preview avatar-preview--${view === 'fullBody' ? 'full-body' : 'portrait'} ${className}`.trim()}
    viewBox={view === 'fullBody' ? '0 0 440 760' : '0 0 400 480'}
    role="img"
    aria-label={`${name} ${view === 'fullBody' ? 'full-body' : 'portrait'} avatar`}
  >
    {view === 'fullBody' ? <FullBody config={rendered} rawId={rawId} facing={facing}/> : <Portrait config={rendered} rawId={rawId}/>} 
  </svg>;
}
