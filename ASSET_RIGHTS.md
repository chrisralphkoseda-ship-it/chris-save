# Asset rights and provenance manifest

Last reviewed: 2026-08-21.

Chris Save is an independent life-simulation project. It is not affiliated with, endorsed by, or sponsored by Electronic Arts or Maxis. Do not copy, bundle, stream, imitate, or derive from The Sims 4 soundtrack, Simlish recordings, EA/Maxis logos, proprietary UI sprites, fonts, code, models, textures, characters, or pixel-identical layouts.

| Repository asset | Role | Provenance | Rights/release status |
|---|---|---|---|
| `apps/web/public/icons/chris-save-source.png` | Original 1024px source icon | Generated for this implementation on 2026-08-21 with OpenAI image generation from a prompt requesting an original navy/emerald life-companion gem/checkpoint mark, explicitly excluding text, logos, and third-party game assets | Original commissioned generation for Chris Save; retain prompt/run evidence. Visual legal review still required before public trademark use |
| `apps/web/public/icons/icon-512.png` | PWA any/maskable icon | Deterministic resize of the source above | Same status as source |
| `apps/web/public/icons/icon-192.png` | PWA any/maskable icon | Deterministic resize of the source above | Same status as source |
| `apps/web/public/icons/favicon-48.png` | Browser icon | Deterministic resize of the source above | Same status as source |
| `apps/web/public/assets/chris-sim-portrait.jpg` | Existing approved portrait shown by recovered production | Recovered byte-for-byte from the currently deployed public web asset | Product approval is evidenced by production use and migration references, but original author/provider/licence evidence was not recovered; do not expand distribution until owner confirms provenance |
| `apps/web/public/assets/chris-sim-full-body.webp` | Existing approved full-body avatar render | Recovered byte-for-byte from the currently deployed public web asset; database migration labels it `approved-canonical-render` | Same provenance caveat as portrait; acceptable for recovery parity, blocked for new derivative campaigns pending confirmation |
| Phosphor Icons | UI iconography | `@phosphor-icons/react` package | Third-party open-source dependency; retain its package licence notices in distributions |
| Nunito Sans Variable | UI font | `@fontsource-variable/nunito-sans` package | Third-party open-source font package; retain licence notices |

## Generated icon prompt record

The prompt asked for an original square PWA icon: a clean geometric life-companion/checkpoint emblem, navy and emerald palette, pale background, strong silhouette at 48px, no words, no letters, no EA/Maxis/Sims/plumbob branding, no copied game interface, no photographic person, and safe maskable margins. The source generation is stored outside Git in the Codex generated-image workspace; the committed source and deterministic derivatives are the release artifacts.

## Prohibited additions

- No music or SFX may be added without an original composition agreement or explicit compatible licence recorded here.
- No photo-to-avatar source may be retained without consent, metadata stripping, moderation/scanning, provider/retention disclosure, deletion controls, and ownership mapping.
- No generated avatar derivative may be activated without job provenance, moderation state, owner approval, and storage RLS.
- Do not describe generic life-simulation concepts as proprietary branding or use misleading affiliation language.

Every new binary/creative asset requires a row recording source, author/provider, date, licence/commission terms, modification chain, and release approval before production promotion.
