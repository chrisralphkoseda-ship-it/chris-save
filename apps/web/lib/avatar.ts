import { z } from 'zod';

export const AVATAR_OPTIONS = {
  identityPresentation: ['masculine', 'feminine', 'androgynous'],
  apparentAge: ['young-adult', 'adult', 'mature'],
  bodyFrame: ['slim', 'balanced', 'athletic', 'soft', 'broad'],
  bodyHeight: ['short', 'average', 'tall'],
  bodyBuild: ['slender', 'average', 'toned', 'muscular', 'soft', 'broad'],
  shoulders: ['narrow', 'balanced', 'broad'],
  skinTone: ['porcelain', 'fair', 'sun', 'amber', 'umber', 'ebony'],
  skinUndertone: ['cool', 'neutral', 'warm'],
  faceShape: ['oval', 'round', 'angular', 'heart'],
  jaw: ['soft', 'balanced', 'defined'],
  cheekbones: ['soft', 'balanced', 'high'],
  eyeShape: ['almond', 'round', 'hooded', 'upturned'],
  eyeColor: ['brown', 'hazel', 'blue', 'green', 'grey', 'amber'],
  browStyle: ['soft', 'straight', 'arched', 'bold'],
  noseShape: ['straight', 'soft', 'wide', 'aquiline'],
  mouthShape: ['soft', 'full', 'wide', 'defined'],
  expression: ['smile', 'calm', 'bright', 'focused'],
  facialHair: ['none', 'stubble', 'moustache', 'short-beard', 'full-beard'],
  skinDetail: ['clear', 'freckles', 'beauty-mark', 'sun-kissed'],
  glasses: ['none', 'round', 'square', 'aviator', 'cat-eye'],
  hairStyle: ['wave', 'crop', 'curls', 'bob', 'buzz', 'bun', 'coils', 'locs', 'braids', 'swept'],
  hairTexture: ['straight', 'wavy', 'curly', 'coily'],
  hairColor: ['espresso', 'chestnut', 'black', 'copper', 'gold', 'silver', 'auburn', 'platinum'],
  clothingStyle: ['casual', 'smart', 'athletic', 'formal', 'creative'],
  top: ['fitted-tee', 'button-down', 'henley', 'sweater', 'tank', 'blazer', 'hoodie'],
  topColor: ['navy', 'forest', 'sage', 'white', 'slate', 'sand', 'burgundy', 'cobalt'],
  bottom: ['tapered-chinos', 'jeans', 'slate-trousers', 'shorts', 'joggers', 'pleated-skirt'],
  bottomColor: ['taupe', 'denim', 'slate', 'black', 'sage', 'sand'],
  shoes: ['low-trainers', 'court-trainers', 'loafers', 'boots', 'runners', 'flats'],
  shoeColor: ['white', 'navy', 'brown', 'black', 'forest'],
  outerwear: ['none', 'blazer', 'bomber', 'cardigan', 'coat'],
  accessory: ['none', 'watch', 'necklace', 'scarf', 'earrings'],
  palette: ['navy-sage', 'forest-stone', 'cobalt-sand', 'burgundy-slate', 'monochrome'],
  pose: ['neutral', 'confident', 'relaxed'],
  background: ['sky', 'mint', 'sunrise', 'lilac', 'ocean', 'studio'],
  lighting: ['soft', 'bright', 'warm', 'cool'],
  accent: ['emerald', 'cobalt', 'violet', 'amber']
} as const;

const enumFrom = <T extends readonly [string, ...string[]]>(values: T) => z.enum(values);

export const AvatarClothingSchema = z.object({
  style: enumFrom(AVATAR_OPTIONS.clothingStyle),
  top: enumFrom(AVATAR_OPTIONS.top),
  topColor: enumFrom(AVATAR_OPTIONS.topColor),
  bottom: enumFrom(AVATAR_OPTIONS.bottom),
  bottomColor: enumFrom(AVATAR_OPTIONS.bottomColor),
  shoes: enumFrom(AVATAR_OPTIONS.shoes),
  shoeColor: enumFrom(AVATAR_OPTIONS.shoeColor),
  outerwear: enumFrom(AVATAR_OPTIONS.outerwear),
  accessory: enumFrom(AVATAR_OPTIONS.accessory),
  palette: enumFrom(AVATAR_OPTIONS.palette)
}).strict();

export const AvatarConfigSchema = z.object({
  version: z.literal(2),
  identity: z.object({
    presentation: enumFrom(AVATAR_OPTIONS.identityPresentation),
    apparentAge: enumFrom(AVATAR_OPTIONS.apparentAge)
  }).strict(),
  body: z.object({
    frame: enumFrom(AVATAR_OPTIONS.bodyFrame),
    height: enumFrom(AVATAR_OPTIONS.bodyHeight),
    build: enumFrom(AVATAR_OPTIONS.bodyBuild),
    shoulders: enumFrom(AVATAR_OPTIONS.shoulders),
    skinTone: enumFrom(AVATAR_OPTIONS.skinTone),
    skinUndertone: enumFrom(AVATAR_OPTIONS.skinUndertone)
  }).strict(),
  face: z.object({
    shape: enumFrom(AVATAR_OPTIONS.faceShape),
    jaw: enumFrom(AVATAR_OPTIONS.jaw),
    cheekbones: enumFrom(AVATAR_OPTIONS.cheekbones),
    eyeShape: enumFrom(AVATAR_OPTIONS.eyeShape),
    eyeColor: enumFrom(AVATAR_OPTIONS.eyeColor),
    browStyle: enumFrom(AVATAR_OPTIONS.browStyle),
    noseShape: enumFrom(AVATAR_OPTIONS.noseShape),
    mouthShape: enumFrom(AVATAR_OPTIONS.mouthShape),
    expression: enumFrom(AVATAR_OPTIONS.expression),
    facialHair: enumFrom(AVATAR_OPTIONS.facialHair),
    skinDetail: enumFrom(AVATAR_OPTIONS.skinDetail),
    glasses: enumFrom(AVATAR_OPTIONS.glasses)
  }).strict(),
  hair: z.object({
    style: enumFrom(AVATAR_OPTIONS.hairStyle),
    texture: enumFrom(AVATAR_OPTIONS.hairTexture),
    color: enumFrom(AVATAR_OPTIONS.hairColor)
  }).strict(),
  clothing: AvatarClothingSchema,
  presentation: z.object({
    pose: enumFrom(AVATAR_OPTIONS.pose),
    background: enumFrom(AVATAR_OPTIONS.background),
    lighting: enumFrom(AVATAR_OPTIONS.lighting),
    accent: enumFrom(AVATAR_OPTIONS.accent)
  }).strict()
}).strict();

export type AvatarConfig = z.infer<typeof AvatarConfigSchema>;
export type AvatarClothing = z.infer<typeof AvatarClothingSchema>;

export const AvatarProfileSchema = z.object({
  title: z.string().trim().max(40),
  givenName: z.string().trim().max(80),
  middleName: z.string().trim().max(120),
  familyName: z.string().trim().max(80),
  nickname: z.string().trim().max(80),
  displayName: z.string().trim().min(1).max(80),
  pronouns: z.string().trim().max(40),
  description: z.string().max(500),
  lifeStage: z.enum(['Infant', 'Toddler', 'Child', 'Teen', 'Young Adult', 'Adult', 'Elder']),
  currentWorld: z.string().trim().min(1).max(80),
  homeLabel: z.string().trim().max(120),
  careerTitle: z.string().trim().max(120),
  careerOrganisation: z.string().trim().max(120),
  goals: z.array(z.object({
    id: z.string().uuid().optional(),
    title: z.string().trim().min(1).max(160),
    status: z.enum(['active', 'completed', 'archived'])
  }).strict()).max(5)
}).strict();
export type AvatarProfile = z.infer<typeof AvatarProfileSchema>;

export const AvatarOutfitSchema = z.object({
  key: z.string().regex(/^[a-z0-9][a-z0-9-]{1,47}$/),
  name: z.string().trim().min(1).max(60),
  clothing: AvatarClothingSchema
}).strict();
export type AvatarOutfit = z.infer<typeof AvatarOutfitSchema>;

export const AvatarStudioSaveSchema = z.object({
  expectedRevision: z.number().int().nonnegative(),
  observedStateVersion: z.number().int().nonnegative(),
  idempotencyKey: z.string().trim().min(8).max(180),
  config: AvatarConfigSchema,
  profile: AvatarProfileSchema,
  savedOutfits: z.array(AvatarOutfitSchema).min(1).max(12),
  activeOutfitKey: z.string().min(2).max(48),
  changeSummary: z.string().trim().min(1).max(240)
}).strict().superRefine((value, context) => {
  const active = value.savedOutfits.find((outfit) => outfit.key === value.activeOutfitKey);
  if (!active) {
    context.addIssue({ code: 'custom', path: ['activeOutfitKey'], message: 'The active outfit must be saved.' });
  } else if (JSON.stringify(active.clothing) !== JSON.stringify(value.config.clothing)) {
    context.addIssue({ code: 'custom', path: ['config', 'clothing'], message: 'The active outfit must match the current clothing.' });
  }
});
export type AvatarStudioSave = z.infer<typeof AvatarStudioSaveSchema>;

export const DEFAULT_AVATAR: AvatarConfig = {
  version: 2,
  identity: { presentation: 'masculine', apparentAge: 'young-adult' },
  body: { frame: 'athletic', height: 'average', build: 'toned', shoulders: 'balanced', skinTone: 'amber', skinUndertone: 'warm' },
  face: {
    shape: 'angular', jaw: 'defined', cheekbones: 'high', eyeShape: 'almond', eyeColor: 'brown',
    browStyle: 'bold', noseShape: 'straight', mouthShape: 'defined', expression: 'smile',
    facialHair: 'none', skinDetail: 'clear', glasses: 'none'
  },
  hair: { style: 'wave', texture: 'wavy', color: 'espresso' },
  clothing: {
    style: 'casual', top: 'fitted-tee', topColor: 'navy', bottom: 'tapered-chinos',
    bottomColor: 'taupe', shoes: 'low-trainers', shoeColor: 'white', outerwear: 'none',
    accessory: 'watch', palette: 'navy-sage'
  },
  presentation: { pose: 'neutral', background: 'sky', lighting: 'soft', accent: 'emerald' }
};

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const isOption = <T extends readonly string[]>(options: T, value: unknown): value is T[number] =>
  typeof value === 'string' && options.includes(value);

export function isAvatarConfig(value: unknown): value is AvatarConfig {
  return AvatarConfigSchema.safeParse(value).success;
}

export function normaliseAvatarConfig(value: unknown): AvatarConfig {
  const parsed = AvatarConfigSchema.safeParse(value);
  if (parsed.success) return clone(parsed.data);

  const legacy = value && typeof value === 'object' ? value as Record<string, any> : {};
  const next = clone(DEFAULT_AVATAR);
  const body = legacy.body ?? legacy;
  const face = legacy.face ?? legacy;
  const hair = legacy.hair ?? legacy;
  const clothing = legacy.clothing ?? legacy;
  const presentation = legacy.presentation ?? legacy;

  if (isOption(AVATAR_OPTIONS.skinTone, body.skinTone)) next.body.skinTone = body.skinTone;
  if (isOption(AVATAR_OPTIONS.faceShape, face.shape ?? face.faceShape)) next.face.shape = face.shape ?? face.faceShape;
  if (isOption(AVATAR_OPTIONS.eyeColor, face.eyeColor)) next.face.eyeColor = face.eyeColor;
  if (isOption(AVATAR_OPTIONS.browStyle, face.browStyle)) next.face.browStyle = face.browStyle;
  if (isOption(AVATAR_OPTIONS.expression, face.expression)) next.face.expression = face.expression;
  if (isOption(AVATAR_OPTIONS.hairStyle, hair.style ?? hair.hairStyle)) next.hair.style = hair.style ?? hair.hairStyle;
  if (isOption(AVATAR_OPTIONS.hairColor, hair.color ?? hair.hairColor)) next.hair.color = hair.color ?? hair.hairColor;
  if (isOption(AVATAR_OPTIONS.background, presentation.background ?? legacy.background)) next.presentation.background = presentation.background ?? legacy.background;
  if (isOption(AVATAR_OPTIONS.accent, presentation.accent ?? legacy.accent)) next.presentation.accent = presentation.accent ?? legacy.accent;
  if (isOption(AVATAR_OPTIONS.topColor, clothing.topColor)) next.clothing.topColor = clothing.topColor;
  return next;
}

export function createDefaultOutfits(): AvatarOutfit[] {
  const everyday = clone(DEFAULT_AVATAR.clothing);
  return [
    { key: 'everyday-scholar', name: 'Everyday Scholar', clothing: everyday },
    {
      key: 'smart-teacher', name: 'Smart Teacher',
      clothing: { ...clone(everyday), style: 'smart', top: 'button-down', topColor: 'white', bottom: 'slate-trousers', bottomColor: 'slate', shoes: 'loafers', shoeColor: 'brown', outerwear: 'blazer', palette: 'cobalt-sand' }
    },
    {
      key: 'gym-session', name: 'Gym Session',
      clothing: { ...clone(everyday), style: 'athletic', top: 'tank', topColor: 'navy', bottom: 'shorts', bottomColor: 'black', shoes: 'runners', shoeColor: 'white', outerwear: 'none', accessory: 'none', palette: 'monochrome' }
    },
    {
      key: 'formal-faculty', name: 'Formal Faculty',
      clothing: { ...clone(everyday), style: 'formal', top: 'button-down', topColor: 'white', bottom: 'slate-trousers', bottomColor: 'black', shoes: 'loafers', shoeColor: 'black', outerwear: 'blazer', accessory: 'watch', palette: 'monochrome' }
    }
  ];
}

const randomChoice = <T>(options: readonly T[], random: () => number): T =>
  options[Math.min(options.length - 1, Math.floor(random() * options.length))]!;

export function randomAvatar(random: () => number = Math.random): AvatarConfig {
  return {
    version: 2,
    identity: { presentation: randomChoice(AVATAR_OPTIONS.identityPresentation, random), apparentAge: randomChoice(AVATAR_OPTIONS.apparentAge, random) },
    body: {
      frame: randomChoice(AVATAR_OPTIONS.bodyFrame, random), height: randomChoice(AVATAR_OPTIONS.bodyHeight, random),
      build: randomChoice(AVATAR_OPTIONS.bodyBuild, random), shoulders: randomChoice(AVATAR_OPTIONS.shoulders, random),
      skinTone: randomChoice(AVATAR_OPTIONS.skinTone, random), skinUndertone: randomChoice(AVATAR_OPTIONS.skinUndertone, random)
    },
    face: {
      shape: randomChoice(AVATAR_OPTIONS.faceShape, random), jaw: randomChoice(AVATAR_OPTIONS.jaw, random),
      cheekbones: randomChoice(AVATAR_OPTIONS.cheekbones, random), eyeShape: randomChoice(AVATAR_OPTIONS.eyeShape, random),
      eyeColor: randomChoice(AVATAR_OPTIONS.eyeColor, random), browStyle: randomChoice(AVATAR_OPTIONS.browStyle, random),
      noseShape: randomChoice(AVATAR_OPTIONS.noseShape, random), mouthShape: randomChoice(AVATAR_OPTIONS.mouthShape, random),
      expression: randomChoice(AVATAR_OPTIONS.expression, random), facialHair: randomChoice(AVATAR_OPTIONS.facialHair, random),
      skinDetail: randomChoice(AVATAR_OPTIONS.skinDetail, random), glasses: randomChoice(AVATAR_OPTIONS.glasses, random)
    },
    hair: { style: randomChoice(AVATAR_OPTIONS.hairStyle, random), texture: randomChoice(AVATAR_OPTIONS.hairTexture, random), color: randomChoice(AVATAR_OPTIONS.hairColor, random) },
    clothing: {
      style: randomChoice(AVATAR_OPTIONS.clothingStyle, random), top: randomChoice(AVATAR_OPTIONS.top, random),
      topColor: randomChoice(AVATAR_OPTIONS.topColor, random), bottom: randomChoice(AVATAR_OPTIONS.bottom, random),
      bottomColor: randomChoice(AVATAR_OPTIONS.bottomColor, random), shoes: randomChoice(AVATAR_OPTIONS.shoes, random),
      shoeColor: randomChoice(AVATAR_OPTIONS.shoeColor, random), outerwear: randomChoice(AVATAR_OPTIONS.outerwear, random),
      accessory: randomChoice(AVATAR_OPTIONS.accessory, random), palette: randomChoice(AVATAR_OPTIONS.palette, random)
    },
    presentation: {
      pose: randomChoice(AVATAR_OPTIONS.pose, random), background: randomChoice(AVATAR_OPTIONS.background, random),
      lighting: randomChoice(AVATAR_OPTIONS.lighting, random), accent: randomChoice(AVATAR_OPTIONS.accent, random)
    }
  };
}

export function uniqueOutfitKey(name: string, existing: string[]) {
  const base = name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'custom-outfit';
  let candidate = base.length >= 2 ? base : `${base}-outfit`;
  let suffix = 2;
  while (existing.includes(candidate)) candidate = `${base.slice(0, 40)}-${suffix++}`.slice(0, 48);
  return candidate;
}

export function avatarOptionLabel(value: string) {
  return value
    .replaceAll('-', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
