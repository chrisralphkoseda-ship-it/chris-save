# Chris Save — Exhaustive Codex Cloud Planning Handoff

**Prepared for:** Codex Cloud, in planning mode  
**Product owner:** Chris Ralph Koseda  
**Evidence cut-off:** 15 August 2026, Europe/London  
**Programme:** Chris Save / Sim Live  
**Primary production URL:** <https://chris-save.vercel.app/dashboard>  
**Public read-only demo:** <https://chris-save.vercel.app/demo>  
**MCP endpoint:** <https://chris-save-mcp.vercel.app/mcp>  
**Repository:** `chrisralphkoseda-ship-it/chris-save`  
**Codex preparation branch:** `codex-cloud-setup`

---

## 0. Instruction to Codex Cloud: plan first; do not implement yet

You are entering a project with three different and presently divergent forms of truth:

1. a stale GitHub `main` branch;
2. a materially newer, coherent source archive at commit `53a40916e67fc41fde3d7a49cdc33fe39b459e19`;
3. an even newer live deployment whose Google login, public demo, and MCP OAuth metadata are not represented by that archive.

Your first mission is therefore **source reconciliation and master planning**, not feature implementation.

Until the reconciliation gate is passed:

- do not deploy;
- do not overwrite production;
- do not apply database migrations;
- do not rotate or expose credentials;
- do not merge broad feature work;
- do not treat GitHub `main` as authoritative merely because it is connected;
- do not recreate the application from screenshots;
- do not discard the event-sourced architecture or native Android work;
- do not silently narrow the long-term vision to the current private alpha;
- do not represent a specification, mock-up, detached code fragment, or historical test report as shipped functionality.

Produce an evidence-led plan that distinguishes:

- **live and freshly observable**;
- **implemented in the `53a4091` archive**;
- **implemented only in detached post-baseline fragments**;
- **specified but unverified**;
- **aspirational long-term product vision**;
- **blocked by a product, privacy, safety, platform, or intellectual-property decision**.

The project owner wants the entire vision retained, but sequenced into reversible, testable vertical slices. Do not reject a feature merely because it is distant; instead, record its dependencies, constraints, and rightful phase.

---

## 1. Product thesis

Chris Save is a private-first, life-simulation companion that converts a person's changing real life into a playful, legible, persistent Sim-like representation.

The intended experience is not a static tracker and not a decorative dashboard. It is a living personal model in which:

- ordinary life inputs become attributable evidence;
- explicit, supportable inputs update one canonical simulated state;
- needs, mood, skills, aspirations, career, relationships, tasks, routines, bills, money, place, weather, health signals, and life history can be viewed together;
- ChatGPT, the website, native Android, and Chromebook surfaces operate over the same save;
- the system gives useful, explainable suggestions without fabricating data or seizing control from the user;
- the avatar, home, pets, other characters, and social phone make personal organisation emotionally engaging rather than clinical;
- personal details remain private unless the user deliberately discloses them;
- users may eventually communicate through their avatars while retaining granular control over identity, health, needs, and location.

The emotional promise is: **your life becomes visible as a coherent, motivating simulation; every action leaves a trustworthy history; and the experience remains unmistakably yours.**

### 1.1 Primary user outcomes

1. See a faithful, current, comprehensible model of oneself.
2. Record life events quickly through ChatGPT or first-party UI.
3. Convert goals and obligations into motivating canonical tasks, routines, and milestones.
4. Receive timely, proportionate suggestions grounded in real inputs.
5. Personalise an avatar, interface, world, room, pets, and save identity.
6. Preserve a corrigible long-term timeline rather than scattered context.
7. Use the same state across web, Android, Chromebook, and ChatGPT.
8. Optionally socialise through an avatar and deliberately disclosed profile, without exposing private life data by default.

### 1.2 Non-goals unless licensing or a later specification changes them

- Directly reading or modifying The Sims 4 game process or save files.
- Copying EA/Maxis logos, Plumbob artwork, proprietary icons, fonts, sprites, soundtrack, sound effects, screenshots, or pixel-identical UI.
- Allowing an AI model to invent Need percentages, skill XP, relationship deltas, moodlet weights, financial values, health facts, or location.
- Treating Google sign-in as consent to read Gmail, Drive, contacts, Calendar, Fitbit, or location.
- Performing hidden, irreversible, or identity-ambiguous writes.
- Sharing exact location, health signals, Needs, addresses, bills, or private notes by default.
- Replacing the native Android application with a WebView, PWA shell, Expo recreation, or other substitute.

---

## 2. Source authority and precedence

Use this precedence order during reconciliation. “Higher” does not mean “safe to overwrite lower”; it means the evidence is more recent or specific and must be reconciled deliberately.

1. **Authenticated live behavior and the exact source revision that produced it**, once recovered.
2. **Current production deployment metadata and current database migration/function state.**
3. **The two identical 8 August source archives at commit `53a4091`.**
4. **Post-baseline specifications and detached SQL/TypeScript fragments supplied with this handoff.**
5. **`codex-cloud-setup` documentation**, which correctly warns about source drift but adds no newer product source.
6. **GitHub `main`**, useful as historical evidence only until repaired.
7. **Screenshots and visual mock-ups**, authoritative for hierarchy and intent, never proof of backend functionality.
8. **Older chat descriptions**, useful for chronology but subordinate to code and direct deployment evidence.

When two sources conflict, record the conflict explicitly. Do not resolve it by recency alone if the newer source weakens privacy, security, auditability, or the canonical state invariant.

---

## 3. Freshly verified state on 15 August 2026

### 3.1 Production web

Fresh unauthenticated HTTP and rendered-text checks established:

- `https://chris-save.vercel.app/` returns a redirect to `/login` and then HTTP 200.
- The live login page contains **Continue with Google**, email/password access, a statement that Google supplies identity only, and a link to the read-only demo.
- `https://chris-save.vercel.app/dashboard` returns HTTP 200 and, without a session, shows the shell in a connecting state rather than private data.
- `https://chris-save.vercel.app/demo` returns HTTP 200 and shows the populated Chris design fixture with writes disabled.
- The public demo includes the dense dashboard, portrait, six Needs, Traits, Aspiration, Mood, Skills, Career, Upcoming, Quick Log, and Advanced Controls.

This proves that production contains post-`53a4091` work, because Google sign-in and the explicit `/demo` route are absent from that archive.

### 3.2 Production MCP and OAuth

Fresh checks established:

- `https://chris-save-mcp.vercel.app/api/health` returns HTTP 200 with `{ "ok": true, "service": "chris-save-mcp", "auth": "oauth-2.1" }`.
- An unauthenticated request to `/mcp` correctly returns HTTP 401 and a bearer challenge.
- Protected-resource metadata is live and advertises `openid email profile`.
- Supabase OIDC discovery now advertises a dynamic client registration endpoint at `/auth/v1/oauth/clients/register`.
- The live OAuth server therefore appears to have cleared the earlier dynamic-client-registration blocker.

An authenticated MCP read/write session was not replayed during this preparation because no user token was extracted. Earlier project evidence records that Chris completed the Gmail/Google login and connected the MCP endpoint to ChatGPT. Treat that as user-observed success requiring a fresh dedicated test-account smoke test during reconciliation.

### 3.3 GitHub

The connected repository is public and reports admin/push permission, but the code history is stale:

- default branch: `main`;
- newest visible `main` commit: `5c80150652241e4541f82823cd5c02ca69f9c603`, dated 7 August 2026;
- `main` uses a small historical prototype, including Next 14.1.0, React 18, hard-coded 80% Needs, and an obsolete domain/rules shape;
- the branch `codex-cloud-setup` is exactly two commits ahead of `main` and adds only `AGENTS.md` and `docs/CODEX_CLOUD_HANDOFF.md`;
- that branch correctly instructs Codex to reconcile before implementing, but it does not contain the `53a4091` monorepo or the current live source.

**Conclusion:** neither `main` nor `codex-cloud-setup` presently contains the authoritative application source.

### 3.4 Supplied source archives

The following archives are byte-for-byte identical:

- `chris-save-sim-live-source.zip`
- `Chris-Save-New-UI-Deploy-Source.zip`

Archive facts:

- commit: `53a40916e67fc41fde3d7a49cdc33fe39b459e19`;
- SHA-256: `07a64573d4bb6f2177f482135236a0745321f8ad44c817759db3a4ab184567d5`;
- 349 tracked entries;
- contains web, MCP, Android, shared domain/rules/contracts/tokens, Supabase migrations/functions/tests, CI, E2E contracts, design QA, and release documentation.

This archive is the best complete repository baseline presently supplied, but it is not the latest production source.

### 3.5 Fresh local source-contract verification

The archive was freshly inspected and the following self-contained checks passed on 15 August 2026:

- workspace structure verification;
- cross-client CI fixture contract;
- 19 web JavaScript source/UI contracts;
- 4 cross-client convergence fixture tests;
- 8 MCP JavaScript source/transport/auth contracts;
- 1 sparse-skills source contract;
- 1 Android release-workflow ordering contract.

These are useful but do **not** constitute a fresh full release build. The environment did not contain the archive's dependency install, Gradle, Android SDK, emulator, or signing material. No fresh TypeScript typecheck, Next production build, Android compilation, APK installation, authenticated browser smoke test, or production mutation was performed here.

Historical repository reports say the same baseline previously passed focused tests, full workspace tests, typecheck, and build; retain those reports as historical evidence, not a substitute for a new clean build.

---

## 4. Infrastructure and identifiers

### 4.1 Supabase

- Project ID: `qibnsftdypposnjfqtpu`
- Region: `eu-central-1`
- Public URL: `https://qibnsftdypposnjfqtpu.supabase.co`
- Core baseline tables: `profiles`, `sims`, `sim_current_state`, `life_events`, `sim_state_snapshots`, `relationships`, `idempotency_keys`
- Baseline migrations: `20260807_001_core_schema.sql` through `20260807_005_auth_bootstrap.sql`
- Edge functions: `sim-command`, `interpret-event`
- Both functions were historically verified active with JWT verification enabled.
- Never place the service-role key in web, Android, MCP client payloads, documentation, logs, or repository history.

### 4.2 Vercel web

- Team: `chriskoseda`
- Team ID: `team_G8Jm8ymxlc67zjUM0T93QMwc`
- Project: `chris-save`
- Project ID: `prj_XoseVArRsh1hCdmIl83qMjFFLNVo`
- Canonical domain: `https://chris-save.vercel.app`
- Historical rollback deployment: `dpl_4RQURzGMnDpKwc26no6rLvv82EnB`
- Archived monorepo root: `apps/web`

### 4.3 Vercel MCP

- Project: `chris-save-mcp`
- Project ID: `prj_uaoDef99OkjYt6W5GklB82hwwAUc`
- Public service: `https://chris-save-mcp.vercel.app`
- MCP endpoint: `https://chris-save-mcp.vercel.app/mcp`

### 4.4 Figma and visual evidence

- Approved design file key: `0IkuegjGBoItA4HPWp7mXh`
- Web reference node: `1:2`
- Android reference node: `1:82`
- Primary dashboard concept: `ChatGPT Image Aug 7, 2026, 10_28_02 PM.png`
- Rights-safe portrait: `Chris, the Friendly Mathematics Teacher.png`
- Implemented preview screenshot: `live-dashboard.jpg`

The concept image governs information hierarchy and atmosphere. It is not itself a shippable asset and contains third-party-game-like motifs that require replacement with original work.

---

## 5. Supplied evidence manifest

| Artifact | Evidentiary purpose | Authority / caveat |
|---|---|---|
| `Chris-Save-04_LIVE_INFRASTRUCTURE.md` | Supabase, Vercel, MCP, Figma, GitHub identifiers and historical blockers | Older than the fresh live checks; DCR is now advertised |
| `chris-save-sim-live-source.zip` | Complete `53a4091` monorepo | Best complete baseline, not current production source |
| `ChatGPT Image Aug 7, 2026, 10_28_02 PM.png` | Original dense dashboard concept | Visual intent only; not rights clearance |
| `Chris-Save-05_ARCHITECTURE_RULES.md` | Canonical state, command, identity, interpretation, undo, visual rules | Governing unless deliberately superseded by an ADR |
| `Chris-Save-01_WORK_KICKOFF_PROMPT.txt` | Prior implementation sequence and APK-first mandate | Still useful after source reconciliation |
| `Chris-Save-03_APK_FIRST_TASK.md` | Exact native Android build and device-smoke runbook | APK remains unverified in the supplied evidence |
| `Chris-Save-New-UI-Upload-Guide.docx` | Deploy mapping, commit/hash, Vercel settings, test history | Its archive is identical to the source ZIP |
| `Chris-Save-New-UI-Deploy-Source.zip` | Duplicate deployment archive | Same SHA-256 as the source ZIP |
| `Chris, the Friendly Mathematics Teacher.png` | Approved Chris portrait and avatar quality reference | Present in archived web source |
| `Chris-Save-Private-Alpha-One-Day-Specification(1).docx` | Web-first planner/preferences/Quick Log/undo specification | Specification, not proof of deployment |
| `20260808_006_private_alpha.sql` | Detached planner/preferences migration | Not present in `53a4091`; merge/deployment state unknown |
| `private-alpha.ts` | Detached validation, timezone, planner, appearance helpers | Not present in `53a4091`; integration state unknown |
| `live-dashboard.jpg` | Screenshot of the implemented design-preview web dashboard | Confirms visual implementation, not authenticated behavior |
| `pasted.txt` | Production URL | No additional product evidence |
| `SPEC.md` | Accounts, Google identity, onboarding/avatar, and ChatGPT connector target | Portions are live; onboarding/avatar remain unverified |
| `Demo-Link.txt` | Public demo URL | Freshly verified live |

Codex Cloud must request or recover the exact source for the current live deployments before allowing feature work to proceed.

---

## 6. Current implemented baseline at `53a4091`

### 6.1 Canonical domain and commands

The archive implements one authenticated Sim per user, one materialised current state, append-oriented events, snapshots, optimistic concurrency, idempotency, and Realtime fan-out.

Baseline read operations:

- `get_live_sim`
- `get_history`

Baseline mutating commands:

- `record_event`
- `set_need`
- `add_skill_progress`
- `add_moodlet`
- `remove_moodlet`
- `update_relationship`
- `update_career`
- `update_aspiration`
- `update_profile`
- `correct_state`
- `undo_event`

Historical aliases requested by the owner include `update_sim` and `update_need`; future public contracts should select one canonical name and preserve aliases only at an adapter boundary.

Current catalogues are deliberately sparse:

- six Needs: Bladder, Hunger, Energy, Fun, Social, Hygiene;
- canonical emotion list;
- three initial traits: Genius, Ambitious, Adventurous;
- nine initial Skills;
- Academic aspiration only;
- Education career track only.

This catalogue is scaffolding, not the final breadth of the vision.

### 6.2 Event and interpretation behavior

Conceptual pipeline:

`Surface → canonical command → authentication/validation/rules → atomic event + state version → current state/snapshot/history → Realtime → clients`

Free text is classified into evidence categories. Only explicit numeric signals can produce numeric canonical proposals. Ambiguous model classification is retained as evidence only. Every proposed mutation still passes through `sim-command`.

Latest-event undo restores the exact predecessor snapshot. Older-event automatic undo is rejected; older corrections require a new explicit correction event.

### 6.3 Web

The archive contains:

- Next.js 16.2.11 and React 19;
- a dense responsive shell with 11 routes;
- side rail and bottom dock;
- profile, Needs, Traits, Aspiration, Mood, Skills, Career, Upcoming;
- `LiveSimProvider`, authenticated reads, Realtime version filtering;
- Quick Log, explicit Need editing, and advanced canonical command controls;
- Save History and Settings;
- guarded development-only populated preview;
- rights-safe Chris portrait, self-hosted Nunito Sans, Phosphor icons;
- a responsive mobile-web layout.

Archived authentication is email/password. Current production additionally has Google sign-in and `/demo`, so a successor source exists.

### 6.4 MCP

The archive contains a thin MCP adapter over the same canonical web API, with OAuth protected-resource discovery, token verification, read tools, and all baseline write tools. The archived metadata lists `email profile`; current production lists `openid email profile` and DCR.

### 6.5 Native Android

The archive contains a genuine Kotlin/Jetpack Compose application, not a wrapper:

- application ID `com.chrissave.simlive`;
- JDK 17 target;
- AGP 9.3.1, Gradle 9.5.0, compile/target SDK 37, min SDK 28;
- Compose BOM 2026.06.00;
- Supabase Auth and Realtime;
- Room cache and pending-command queue;
- WorkManager reconnect replay;
- five native destinations: Live, Sim, Progress, Relationships, Timeline;
- explicit Need editing, Quick Log, profile/career/moodlet/skill/aspiration/relationship controls, correction, and undo.

Important caveats:

- no fresh APK or AAB is supplied;
- the transferred tree has no committed Gradle wrapper;
- build, emulator, physical-device login, offline replay, and cross-surface smoke tests remain unverified;
- the Android UI still contains rudimentary placeholder presentation in places and needs visual refinement after compilation succeeds;
- archived Android auth is email/password only.

### 6.6 Detached private-alpha work

The private-alpha specification and detached SQL/TypeScript implement or design:

- private Task, Routine, and Bill records;
- recurrence and idempotent completion;
- timezone-aware due dates and daylight-saving handling;
- system/light/dark theme;
- Nunito/Arial/system fonts;
- emerald/cobalt/violet/amber accents;
- derived browser tab color;
- reduced-motion and haptic toggles.

They are not present in the archived monorepo. Codex must determine whether equivalent code exists in the current live source, a lost worktree, Vercel build output, or only these fragments.

### 6.7 Accounts/avatar/connector specification

`SPEC.md` defines:

- Google identity-only sign-in;
- first-login onboarding;
- display name, occupation, goals, and six starting Needs;
- deterministic editable layered avatar configuration;
- optional Google profile photo;
- `get_my_sim`, `interpret_life_update`, and `apply_life_update` as a safer composite ChatGPT flow;
- preview, explicit confirmation, idempotent application, receipt, and undo.

Google sign-in and MCP OAuth are live. Onboarding, goals, avatar persistence, and the composite preview/apply tool flow remain unverified.

---

## 7. Non-negotiable architecture and trust rules

These remain in force unless Codex proposes a written architecture decision and Chris explicitly approves it.

1. **One authoritative state per save.** Web, Android, and ChatGPT do not keep competing confirmed states.
2. **One command boundary.** Canonical mutations pass through the shared validated command service.
3. **Event attribution.** Every accepted canonical mutation records event ID, source, ruleset version, time, and resulting state version.
4. **Server-derived identity.** Clients cannot choose `userId`, owner, or source surface for trusted writes.
5. **RLS as a mandatory boundary.** Every user-owned table must be isolated before exposure.
6. **No client secrets.** Service-role and provider secrets stay in server/Edge/CI secret stores.
7. **No optimistic confirmed state.** UI may show pending intent, but confirmed state advances only after backend acceptance/newer `stateVersion`.
8. **Idempotency.** Retries and offline replay must not duplicate effects.
9. **No fabricated quantities.** Models may classify or suggest; explicit evidence and deterministic rules govern quantified state.
10. **Append-oriented correction.** History is corrected with new events, not silently erased.
11. **Conservative undo.** Automatic undo applies only when an exact deterministic predecessor exists.
12. **Bounded contexts.** Planner, preferences, posts, chat, location, health, weather, and integrations do not directly mutate canonical Sim state.
13. **Explicit bridges.** Any supporting domain that affects canonical state does so through a named, reviewable command with provenance.
14. **Private by default.** Needs, health, exact location, address, income, bills, private notes, and raw logs are never public defaults.
15. **Original product expression.** Use original/licensed assets and a distinctive Chris Save identity rather than copied game content.
16. **Native Android remains native.** Preserve Kotlin/Compose and its offline semantics.
17. **Accessibility is functional.** Keyboard/touch targets, contrast, reduced motion, captions, and non-color semantics are release criteria.
18. **No production testing on Chris's personal state.** Use dedicated test identities and fixtures.

---

## 8. Exhaustive long-term capability register

The following is the product owner's complete vision. “Current state” describes evidence, not priority. Every item must survive into the master roadmap even when deferred.

### 8.1 Identity, accounts, profiles, saves, and privacy

#### VIS-001 — Unique Gmail-linked account with password option

**Desired end state**

- Each user has one durable Chris Save account.
- “Continue with Google” links a Gmail/Google identity.
- Email/password sign-in remains available where appropriate.
- Account recovery, email verification, session management, provider linking/unlinking, and account deletion are explicit.

**Current evidence**

- Email/password exists in the archive.
- Google identity-only sign-in is live on the production login page.
- New-user database bootstrap creates one profile, one Sim, and version-0 state.

**Planning requirements**

- Never store the user's Gmail password; Google linking uses OAuth.
- Keep identity scopes separate from mailbox/data scopes.
- Decide how an existing email/password account is safely linked to the same Google email without duplicate Sims.
- Provide a recovery path when a Google account is lost or disconnected.

#### VIS-002 — First-login onboarding and “About Me”

**Desired end state**

Onboarding and later profile editing should support deliberately disclosed:

- display name;
- birthday;
- zodiac sign/profile;
- career or occupation;
- goals;
- hobbies;
- education;
- hometown;
- languages spoken;
- current world/home label;
- free-form About Me;
- six initial Needs;
- avatar configuration.

**Current evidence**

- Database bootstrap supplies defaults.
- `SPEC.md` defines onboarding for name, career, goals, Needs, and avatar.
- The live login exists, but onboarding persistence has not been verified.

**Planning requirements**

- Each field needs a privacy audience and provenance.
- Birthday and location fields are sensitive; do not infer or publish them.
- Age is derived from birthday and current date rather than independently edited.
- About Me must be sanitized, length-limited, and moderated when shared.

#### VIS-003 — Multiple Sim saves, including fictional or idealised identities

**Desired end state**

- A user may maintain multiple distinct saves.
- One may represent the current real self; another may be fictional, idealised, experimental, or aspirational.
- Each save has separate state, avatar, world, characters, history, tasks, and privacy settings.
- The active save is always unambiguous on every surface.

**Current evidence**

- Current schema enforces one Sim per authenticated user.

**Planning requirements**

- This is a deliberate V2 identity migration, not a casual removal of a uniqueness constraint.
- Introduce a first-class `save_id`/`sim_save` context and migrate every dependent row safely.
- Preserve the current real-life save as the default during migration.
- Real-world integrations such as Gmail, Fitbit, and exact location must default to the primary real-life save only. Fictional saves may use manual or synthetic inputs unless the user explicitly maps an integration.
- ChatGPT tools must resolve or request the active save; never write to an arbitrary save by ambiguous name.

#### VIS-004 — Field-level privacy and selective disclosure

**Desired end state**

- Needs and personal information such as address, job, relationship status, income, health, and location can remain private.
- By default, another user sees only the avatar, chosen display name, and communication interface.
- Users may disclose selected About Me fields, posts, presence, or map location to chosen audiences.

**Planning requirements**

- Use server-enforced audiences such as `private`, `friends`, `followers`, `public`, and selected circles; do not rely on CSS hiding.
- Separate profile-field privacy from post privacy and live-location sharing.
- Defaults: private for Needs, health, address, income, bills, raw history, exact location, and relationship status.
- Provide “view as another user” privacy preview and automated cross-account tests.
- Revoking access must take effect immediately and invalidate caches/share tokens.

#### VIS-005 — Live date, time, age, and location

**Desired end state**

- Display live date/time in the user's configured timezone.
- Derive current age from birthday.
- Show current or chosen location with explicit permission and an off toggle.
- Keep the Sim's displayed context synchronized when the source changes.

**Planning requirements**

- Distinguish profile hometown, manually chosen current city, coarse device location, and exact live location.
- Time and age are deterministic display derivations; they are not mutable canonical gameplay quantities.
- Location needs permission state, freshness, accuracy, source, sharing audience, expiry, and revocation.

### 8.2 Inputs, ChatGPT, memory, and intelligent suggestions

#### VIS-006 — In-app and website UI inputs

**Desired end state**

- Every important domain has a first-party form or direct-manipulation UI, not merely raw JSON.
- Users can enter/edit life events, Needs, goals, tasks, routines, bills, money, profile, avatar, privacy, relationships, location, posts, messages, and integrations.

**Current evidence**

- Web includes Quick Log, Need sliders, and an advanced JSON control.
- Android includes native forms for baseline commands.

**Planning requirements**

- Replace developer-facing JSON as the ordinary user path with typed, accessible editors.
- Preserve an advanced/debug surface only for authorized development accounts.
- Forms must preserve input after errors, explain validation, and show pending/confirmed state.

#### VIS-007 — Every relevant ChatGPT input linked to a live Sim update

**Desired end state**

- When Chris describes his life to ChatGPT, relevant information can update the connected Sim and propagate to web/Android in near real time.
- Changes from web/Android become visible to ChatGPT on its next read.
- The connection feels continuous and bidirectional rather than like manual re-entry.

**Technical truth and planning interpretation**

- MCP does not passively intercept every arbitrary ChatGPT message or maintain an ambient, perpetual write stream.
- The implementable design is tool-mediated: ChatGPT invokes Chris Save tools when the user is operating in the connected experience; the backend publishes accepted state to first-party clients through Realtime; ChatGPT reads the current version at each relevant turn.
- “Continuous” should mean event-driven convergence and low-friction invocation, not surveillance, hidden polling, or unbounded background execution.

**Recommended consent modes**

1. **Preview every change** — safest default.
2. **Auto-save evidence only** — raw/private event history may be saved with an immediate receipt and undo/correction path.
3. **Auto-apply explicit low-risk values** — opt-in, only when the user supplies an unambiguous supported value.
4. **Always confirm sensitive/high-impact changes** — profile identity, location sharing, relationships, money, health-derived actions, deletion, correction, and social publication.

Codex must propose the exact confirmation matrix and reconcile the older “Automatic Everything” private-alpha wording with the later preview/confirm/apply connector contract.

#### VIS-008 — Composite ChatGPT preview/confirm/apply flow

**Desired end state**

- `get_my_sim` returns a concise current briefing.
- `interpret_life_update` produces a non-mutating proposal with evidence, confidence, and affected fields.
- `apply_life_update` applies an explicitly approved proposal once and returns a receipt.
- Existing atomic tools remain available behind the same auth and receipt rules.

**Planning requirements**

- A proposal must be short-lived, bound to user/save/state version, tamper-evident, and single-use.
- Receipts include event IDs, state version, applied/rejected items, source, time, undo eligibility, and explanation.
- A stale proposal returns a reconciliation preview rather than silently rebasing.

#### VIS-009 — Stored data, long-term memory, and traceable timeline

**Desired end state**

- Preserve a chronological, searchable, corrigible history of the Sim based on prior inputs.
- Retrieve meaningful past facts and changes over time.
- Show provenance and distinguish direct, observed, inferred, projected, and corrected information.

**Current evidence**

- `life_events`, snapshots, state versions, history API, and latest-event undo exist.

**Planning requirements**

- Add timeline filtering, search, event details, corrections, export, retention, and deletion policy.
- Do not conflate conversation memory with canonical truth.
- Every recalled fact should show source and confidence where relevant.
- Support user correction without erasing the audit trail.

#### VIS-010 — Canonical tasks generated from inputs

**Desired end state**

- Life inputs, goals, email, calendar, or explicit ChatGPT instructions can create suitable tasks, milestones, or routines.
- Tasks feel like life-simulation objectives rather than a generic checklist.

**Planning requirements**

- Separate proposed tasks from accepted tasks.
- Include source/provenance, duplicate detection, due-date confidence, and idempotency.
- Never invent a deadline or obligation without marking it as a suggestion.
- Completion may generate a celebratory event or progression proposal, but must not fabricate Need/Skill effects.

#### VIS-011 — Sim suggestions and behavior suggestions

**Desired end state**

- Suggest sleep, hydration, meal preparation, exercise, social connection, task sequencing, routines, and other behavior based on explicit inputs, schedules, and opted-in health signals.
- Suggestions should help the Sim and the real person without becoming nagging or medicalized.

**Planning requirements**

- Use explainable rules before open-ended model reasoning for high-frequency suggestions.
- Every suggestion records reason, source facts, confidence, expiry, priority, and whether it was accepted, dismissed, snoozed, or muted.
- Apply quiet hours, frequency caps, fatigue controls, and topic-level opt-outs.
- Health-related suggestions require non-medical language and clear escalation guidance when safety-critical.
- Suggestions do not automatically change canonical state.

#### VIS-012 — Email integration

**Desired end state**

- With separate consent, Chris Save may read selected email information to identify obligations, deadlines, receipts, travel, shipping, work/school tasks, or events.
- It may propose tasks and Sim events and, in a later separately authorized phase, draft or send messages.

**Current evidence**

- Current Google sign-in is identity-only.
- `SPEC.md` explicitly defers Gmail mailbox access.

**Planning requirements**

- Build a consent ladder: identity → metadata/selected messages → read-only mailbox → draft → send. Never request all scopes at login.
- Prefer user-selected labels, senders, threads, or manual forwarding before whole-mailbox ingestion.
- Store provider item IDs, sync cursors, minimal extracted data, provenance, and revocation state.
- Avoid logging message bodies; encrypt sensitive stored content and define retention/deletion.
- Treat work email as a distinct provider/tenant problem; do not assume Gmail covers Microsoft 365 or employer policy.
- No external message may be sent without explicit authorization.

### 8.3 Core simulation, planning, economy, and everyday lists

#### VIS-013 — Canonical self-simulation

**Desired end state**

Represent the user's present self in a live simulation using a coherent set of familiar life-simulation domains:

- life stage and age;
- Needs;
- emotions and moodlets;
- traits;
- skills and progression;
- aspirations and milestones;
- career and performance;
- relationships;
- household/world/home;
- money;
- routines, schedules, bills, goals, tasks, rewards, memories, characters, pets, and environment.

**Planning requirements**

- Build a versioned catalogue and ruleset rather than adding arbitrary strings directly to state.
- Keep real-life metadata distinct from simulated mechanics.
- Research and legally review any third-party-game terminology before public/commercial release.
- Create original equivalents where licensing is absent.
- Ruleset changes must not silently rewrite historical snapshots.

#### VIS-014 — Six Needs and need check-ins

**Desired end state**

- Preserve Bladder, Hunger, Energy, Fun, Social, and Hygiene.
- Allow explicit UI/ChatGPT updates and browser/mobile prompts requesting check-ins.
- Show confidence and staleness when a value is old or uncertain.

**Planning requirements**

- No client-side decay or hidden model-derived percentages unless a future, explicit, evidence-backed ruleset is approved.
- A reminder asks for an update; it does not pretend to know the value.
- Users can mute individual Needs or all check-ins.

#### VIS-015 — Sims-based to-do list

**Desired end state**

- A motivating task list with objectives, steps, due dates, priority, completion, recurrence, streaks, celebrations, and optional Sim framing.
- It remains useful as a serious planner while feeling integrated with the simulation.

**Current evidence**

- Private-alpha planner schema and helper code cover Task, Routine, and Bill.

**Planning requirements**

- Add subtasks, tags, goals/milestones, reminders, recurrence exceptions, archive, calendar views, and robust timezone behavior in phases.
- Do not hard-delete from the ordinary UI.
- Ensure recurring completion is idempotent and daylight-saving-safe.

#### VIS-016 — Routines and schedules

**Desired end state**

- Model school/work, study, sleep, exercise, meals, travel, social events, and personal routines.
- Show today/next, recurring cadence, conflicts, and adherence history.

**Planning requirements**

- Distinguish planned schedule from observed event history.
- Add calendar integration only through separate OAuth consent.
- Handle timezone changes, all-day semantics, missed occurrences, and exceptions.

#### VIS-017 — Bills

**Desired end state**

- Record bills, amounts, currency, due dates, recurrence, paid status, and reminders.
- Optionally reflect the user's household economy without pretending to be a bank.

**Planning requirements**

- Store money in integer minor units with ISO currency.
- Keep financial data private by default.
- No bank connection, payment execution, or financial advice without a separate future programme.

#### VIS-018 — Money based on income

**Desired end state**

- The save has a money/Sim-currency balance grounded in the user's income or an explicitly chosen conversion rule.
- Earnings, bills, purchases, goals, and discretionary rewards may appear in a ledger.

**Planning requirements**

- Ask the user to choose the mapping between real currency and in-app currency; never infer a conversion silently.
- Separate actual finances, simulated balance, and fictional-save money.
- Use an append-only ledger with corrections rather than mutable unexplained totals.
- Avoid importing banking data in the first implementation.

#### VIS-019 — Shipping lists

**Desired end state**

- Create packing/shipping lists with boxes, items, quantities, weight, dimensions, destination, deadlines, carrier/tracking references, and completion state.
- Allow ChatGPT/UI to add and tick items.

**Planning requirements**

- Implement as a planner/list bounded context, not canonical Need state.
- Tracking-provider access is a later opt-in integration.
- Addresses and tracking numbers are sensitive and private by default.

#### VIS-020 — Milestones, achievements, rewards, and progress feedback

**Desired end state**

- Convert meaningful accomplishments into milestones, badges, streaks, rewards, and a motivating history.

**Planning requirements**

- Achievement criteria must be deterministic and versioned.
- Avoid manipulative streak-loss mechanics.
- Rewards must not encourage unsafe health, spending, or compulsive engagement.

### 8.4 Avatars, characters, animation, pets, rooms, and world

#### VIS-021 — Customisable avatar

**Desired end state**

- Create and edit a unique full-body avatar: face, body, skin tone, hair, eyes, brows, expression, name, clothing, accessories, shoes, pose, background, and style.
- Use the avatar consistently across dashboard, social phone, messages, world, and saved history.

**Current evidence**

- One rights-safe Chris portrait exists.
- `SPEC.md` defines a deterministic layered avatar but not full-body generation.

**Planning requirements**

- Store editable configuration and version history, not only a flattened image.
- Define compatible layers/rigs and asset manifests.
- Separate avatar identity from user account identity and save identity.
- Support accessible previews and sensible defaults.

#### VIS-022 — Photo upload and AI avatar creation

**Desired end state**

- Upload one or more photos and generate a recognisable, stylised avatar.
- Generate or edit face, full body, clothes, accessories, and shoes.
- Let the user approve, regenerate, edit, or delete the result.

**Planning requirements**

- Explicit consent for face/photo processing and a clear deletion policy.
- Do not train on user images by default.
- Moderate uploads and generated outputs.
- Preserve original-photo privacy; use signed storage URLs and short-lived processing access.
- Record generation provenance, model/provider, prompt/configuration, rights, and user approval.
- Plan deterministic layered editing after AI generation; an uneditable single image is insufficient.

#### VIS-023 — Other characters within the user's world, with avatars

**Desired end state**

- Add private characters such as family, friends, colleagues, fictional characters, or non-player characters.
- Each has an avatar, name, relationship, biography, and timeline where appropriate.

**Planning requirements**

- Distinguish private user-authored characters from other registered users.
- Do not create profiles of real people from private data without a lawful basis and user responsibility notice.
- Relationship events need target identity and privacy boundaries.

#### VIS-024 — Avatar movement and action-based animation

**Desired end state**

- The avatar moves or animates in response to actions such as sleeping, studying, teaching, travelling, eating, exercising, socialising, or completing a task.

**Planning requirements**

- Start with a rights-safe 2D layered rig and a small original animation state machine before considering 3D.
- Animation is a projection of accepted state/events, not a new source of truth.
- Respect reduced-motion, battery, performance, and low-data settings.
- Provide graceful static fallbacks on low-end devices and Chromebook web.

#### VIS-025 — Pets

**Desired end state**

- Add customisable pets with avatar/appearance, name, species, traits, relationship, care tasks, and home presence.

**Planning requirements**

- Treat pets as a separate domain with optional care reminders.
- Do not imply real-animal health expertise.
- Plan original pet art/animation and ownership/privacy rules.

#### VIS-026 — House and bedroom rendering, construction, and customisation

**Desired end state**

- Render a home/bedroom for the Sim.
- Place and customise rooms, furniture, decor, objects, colors, and layouts.
- Let accepted actions and possessions be reflected visually.

**Planning requirements**

- Treat this as a separate world-builder programme with asset, layout, save, rendering, and performance architecture.
- Begin with constrained 2D room scenes/templates before full construction or 3D.
- Store scene graphs and asset references, not screenshots alone.
- All assets must be original or properly licensed.

#### VIS-027 — Sim UI sprites and analogous graphical features

**Desired end state**

- Use lively portraits, status icons, progress motifs, tooltips, animations, badges, relationship markers, and scene sprites that evoke a life simulation.

**Planning requirements**

- Create an original Chris Save icon/sprite system and asset pipeline.
- Do not extract or imitate proprietary game sprites pixel-for-pixel.
- Include high-density, dark-mode, reduced-motion, and accessibility variants.

### 8.5 Personalisation, haptics, sound, and astrology

#### VIS-028 — Light, dark, and system modes

**Desired end state**

- System, light, and dark themes on web, mobile web, Android, and Chromebook.
- Persist per account and cache locally to prevent theme flash.

**Current evidence**

- Detached private-alpha schema/helpers specify these modes.

**Planning requirements**

- Theme all text, tracks, focus rings, dialogs, maps, avatars, charts, and error states.
- Meet WCAG 2.2 AA for applicable text and controls.

#### VIS-029 — Font customisation

**Desired end state**

- Choose among supported fonts such as Nunito Sans, Arial, and system, with possible future additions.

**Planning requirements**

- Self-host or license fonts appropriately.
- Preserve readability, mathematical symbols, localization, layout stability, and accessibility.

#### VIS-030 — UI accents and browser/tab colour

**Desired end state**

- Customise accent colors and derive mobile browser/tab theme color.
- Apply accents to navigation, focus, highlights, and non-semantic decoration.

**Planning requirements**

- Never recolor semantic Need/health/error states until their meaning becomes ambiguous.
- Validate contrast for every theme/accent combination.

#### VIS-031 — Haptic feedback toggle

**Desired end state**

- Optional haptic response after successful mobile UI actions.

**Planning requirements**

- Default off on web; follow platform norms on native Android.
- Fire only for direct, meaningful interaction—not typing, background updates, or errors.
- Respect accessibility, reduced-motion/sensory preferences, and device support.

#### VIS-032 — Soundtrack and sound effects

**Exact owner request**

- The Sims 4 soundtrack and sound effects, or an experience with that character.

**Mandatory rights constraint**

- Do not ship or distribute The Sims 4 soundtrack or proprietary effects without an explicit licence from the rights holder.

**Rights-safe target**

- Commission or license an original, playful life-simulation soundtrack and original UI cues.
- Add independent music/effects/mute/volume controls.
- Respect silent mode, accessibility, autoplay restrictions, battery, and user context.
- Keep audio optional and removable from builds by licence/region.

#### VIS-033 — Zodiac readings and compatibility

**Desired end state**

- Optional zodiac profile, daily/periodic readings, and compatibility between users or characters.

**Planning requirements**

- Birthday data remains private unless shared.
- Label readings as entertainment rather than factual, medical, financial, or relationship advice.
- Define deterministic inputs and reading provenance.
- Allow complete opt-out and deletion.

### 8.6 Scheduling, notifications, health, weather, and location

#### VIS-034 — Scheduled alerts based on ChatGPT scheduled updates

**Desired end state**

- Receive alerts tied to scheduled ChatGPT updates, tasks, routines, bills, goals, travel, or Need check-ins.

**Planning requirements**

- Do not assume a third-party ChatGPT schedule is automatically exposed to MCP.
- Make the Chris Save scheduler/notification service canonical, with optional platform-specific bridges when supported.
- Record timezone, cadence, next run, quiet hours, channel, consent, delivery result, snooze, and cancellation.
- Prevent duplicate alerts across web, Android, and ChatGPT.

#### VIS-035 — Browser and mobile Need-update notifications

**Desired end state**

- Web push, native Android, and in-app notifications can request an updated Need value.

**Planning requirements**

- Ask rather than infer.
- Frequency caps, quiet hours, per-Need controls, snooze, and global pause are mandatory.
- Deep-link to a fast check-in surface.

#### VIS-036 — Fitbit health-data synchronization

**Desired end state**

- With opt-in consent, synchronize selected Fitbit signals such as sleep, activity, heart rate summaries, or exercise into the Sim save.

**Planning requirements**

- Verify current Fitbit/Google Health Connect APIs and scopes at implementation time.
- Begin read-only with the minimum data categories.
- Store raw observations separately from canonical Sim effects.
- Any effect is a transparent, versioned rule or a user-confirmed proposal.
- Treat health data as highly sensitive; define encryption, retention, deletion, export, breach handling, and no-medical-claim language.

#### VIS-037 — Local weather updates

**Desired end state**

- Show current local weather and optionally reflect it in the Sim scene or suggestions.

**Planning requirements**

- Source from a real weather provider using coarse or manually selected location where possible.
- Display provider/time/freshness and a fallback when unavailable.
- Weather never fabricates exact location or canonical effects.

#### VIS-038 — Sim Map and optional live-location sharing

**Desired end state**

- A Sim Map shows current place, travel, and selected friends/users.
- The user's live location may be visible to selected users with an off toggle.

**Planning requirements**

- Default location collection and sharing off.
- Offer manual place, coarse location, temporary exact location, and time-limited trip sharing as separate modes.
- Exact/background location requires explicit OS permission, visible active-sharing indicator, audience, expiry, and immediate stop control.
- Add block/report controls and prohibit exact live-location sharing for minors in any public launch.
- Do not retain detailed movement history by default.
- Plan stalking/abuse threat models before implementation.

### 8.7 Social phone, posts, followers, presence, chat, and moderation

#### VIS-039 — Canonical Sim phone

**Desired end state**

- An in-product phone acts as the hub for social feed, messages, contacts, calendar, tasks, camera/avatar, map, notifications, and settings.
- It should feel diegetic to the simulation while remaining efficient and accessible.

**Planning requirements**

- Treat the phone as a navigation/composition layer over bounded services, not a second data store.
- Use original visual language and assets.

#### VIS-040 — Sims-esque social media and life posts

**Desired end state**

- Post discretionary life updates with the avatar.
- Only information deliberately placed in a post is shown; private Sim data does not leak automatically.
- Support text, avatar scene/image, reactions, comments, edit/delete, and audience.

**Planning requirements**

- Explicit composer preview before publishing.
- Per-post audience, provenance for auto-suggested text, and no automatic publication.
- Media moderation, rate limits, report/block, retention, deletion, and abuse response.

#### VIS-041 — Followers and following counts

**Desired end state**

- Visible follower and following counts on the social profile.

**Planning requirements**

- Define follow vs friendship and whether approval is required.
- Protect private accounts and hidden relationships.
- Prevent count scraping/abuse and make count visibility optional.

#### VIS-042 — Online status and presence

**Desired end state**

- Friends/users may see whether someone is online.

**Planning requirements**

- Opt-out and audience controls.
- Prefer coarse states such as online/recently active/hidden, not exact activity trails.
- Use expiring presence leases; do not derive “online” from stale sessions.

#### VIS-043 — User-to-user chat through Sims

**Desired end state**

- Communicate with other users while each is represented by their avatar.
- Support conversations, notifications, read state, media later, blocking, and reporting.

**Planning requirements**

- Decide whether messages are server-readable for moderation or end-to-end encrypted; do not promise both full moderation and inaccessible plaintext without a concrete design.
- Add spam/rate limits, safety tooling, retention controls, and account-level blocks.
- Keep chat identity separate from private Sim data.

#### VIS-044 — Intolerant-language and abuse restrictions

**Desired end state**

- Restrict insults, demeaning language, racism, and other intolerant or abusive behavior.

**Planning requirements**

- Publish clear community rules.
- Combine pre-send nudges, automated classification, user reports, blocks/mutes, graduated enforcement, appeal, and human review where scale requires it.
- Log moderation decisions with minimal necessary data.
- Test false positives across dialects and languages.
- Add special safeguarding before allowing minors or live-location sharing.

#### VIS-045 — Friends, discovery, and privacy-safe social graph

**Desired end state**

- Discover or invite other users, form friendships, follow accounts, and see avatar/profile content allowed by privacy settings.

**Planning requirements**

- Default to invite/handle-based discovery rather than address-book upload.
- Provide private-account approval, blocks, contact-discovery opt-out, and anti-enumeration protections.

### 8.8 Cross-platform delivery

#### VIS-046 — Responsive website and mobile web

**Desired end state**

- The complete relevant feature set works responsively on desktop, tablet, and phone browsers.
- Desktop remains a dense control center; mobile web is stacked and touch-safe.

**Current evidence**

- The `53a4091` web UI is responsive and the public demo is live.

#### VIS-047 — Installable native Android app

**Desired end state**

- A regularly updatable APK/AAB built with Kotlin/Jetpack Compose.
- Auth, live state, native navigation, notifications, haptics, offline cache/queue, avatar, planner, integrations, and social capabilities arrive through staged parity.

**Current evidence**

- Native source exists; fresh compilation and artifact verification do not.

**Planning requirements**

- Preserve the APK-first gate.
- Generate and commit a Gradle wrapper after a successful clean build.
- Establish debug sideload, signed internal release, Play AAB, versioning, crash reporting, and rollback tracks.

#### VIS-048 — Chromebook app

**Desired end state**

- Installable and usable on Chromebook alongside the website.

**Recommended delivery strategy**

- Responsive web as universal fallback.
- Installable PWA for browser-centric Chromebook use.
- Test the Android app on ChromeOS/Play where available.
- Do not create a third independent business-logic implementation.

#### VIS-049 — Cross-surface parity without identical layouts

**Desired end state**

- Data and commands are equivalent across web, Android, Chromebook, and ChatGPT.
- Layout, interaction, and offline behavior remain platform-appropriate.

**Planning requirements**

- Generate contracts/catalogues for Android rather than hand-copying rules.
- Define a parity matrix per release; not every visual/world feature must launch simultaneously if state remains compatible.

---

## 9. Target architecture for the complete vision

The current event-sourced core should remain the nucleus. The long-term product should expand through bounded contexts connected by explicit, auditable bridges rather than turning `sim_current_state` into an unstructured warehouse.

### 9.1 Conceptual topology

```mermaid
flowchart TD
  S["Web · Android · Chromebook · ChatGPT"] --> G["Authenticated API and MCP gateway"]
  G --> C["Canonical command service"]
  C --> R["Versioned simulation rules"]
  R --> E["Event ledger · snapshots · current state"]
  E --> RT["Realtime fan-out"]
  RT --> S
  G --> B["Supporting bounded contexts"]
  B --> X["Explicit bridge proposals"]
  X --> C
```

Supporting bounded contexts include planner, integrations, health observations, location/weather, notifications, avatar/media, world/pets, economy, astrology, and social services.

### 9.2 Bounded-context map

| Context | Source of truth | Can directly mutate canonical Sim state? | Notes |
|---|---|---:|---|
| Identity and sessions | Supabase Auth + account/profile tables | No | Maps authenticated subject to account and active save |
| Canonical Sim | events, snapshots, current projection, catalogues/rules | Yes, through commands only | State/version/audit nucleus |
| Planner | tasks, routines, bills, lists, schedules | No | Completion may emit an optional bridge proposal |
| Suggestions | suggestions, reasons, feedback, policy | No | A user action may accept a suggested command/task |
| Integrations | connected accounts, scopes, cursors, imported evidence | No | Emits provenance-rich evidence/proposals |
| Health | raw/normalized observations and consent | No | Sensitive; rules or confirmation bridge only |
| Location/weather | permission, place, shares, weather snapshots | No | Exact location never folded into public state by default |
| Notifications | preferences, schedules, delivery attempts | No | Requests action; does not manufacture state |
| Avatar/media | editable configuration, versions, assets, generations | No | Presentation identity per save/character |
| World/home/pets | scene graphs, objects, pet state, animation projection | No by default | Simulation extension through explicit commands if later approved |
| Economy | real-income metadata, simulated ledger, bills | Only through economy commands | Never equate real and simulated money silently |
| Astrology | birth-derived entertainment profile/readings | No | Optional and separately private |
| Social | profiles, follows, posts, chat, presence, moderation | No | Shares only permissioned projections |

### 9.3 Evolution from one Sim per user to multiple saves

Do not prematurely modify the existing invariant. First stabilize the primary save. When multiple saves are authorized, plan a migration resembling:

- `sim_saves`: owner, name, type (`real_self`, `idealised`, `fictional`, future types), active/default flags, ruleset, privacy baseline;
- `save_memberships`: owner/collaborator roles if shared saves ever exist;
- `sims`: belongs to a save rather than being globally unique per user;
- `account_preferences`: cross-save platform preferences;
- `save_preferences`: theme/world/privacy overrides where appropriate;
- `active_save_selection`: per account and optionally per device/client;
- every canonical/supporting row includes an immutable save reference where its meaning is save-specific.

Migration rules:

1. Create one `real_self` save for every existing account.
2. Attach the existing Sim, state, history, snapshots, planner, avatar, and relationships to it.
3. Preserve IDs and state versions where possible.
4. Backfill and validate before removing the one-Sim uniqueness constraint.
5. Require every read/write API and Realtime channel to resolve a permitted save.
6. Prevent provider integrations from flowing into fictional saves without explicit mapping.
7. Add cross-save isolation tests before enabling a second save in UI.

### 9.4 Conceptual data additions

Names below are planning placeholders. Codex must reconcile actual current schema before drafting migrations.

#### Identity/profile/privacy

- accounts/profile extension;
- profile fields with optional provenance;
- privacy rules/audiences;
- blocks, mutes, consent records;
- active save selection;
- user data export/deletion jobs.

#### Planner and notifications

- planner items, subtasks, routines, bills, lists, list items;
- recurrence rules and exceptions;
- reminders and notification schedules;
- delivery attempts, snoozes, quiet hours;
- suggestion records and feedback.

#### Avatar/media/world

- avatars and avatar versions;
- layer manifests, outfits, accessories, shoes, poses;
- uploaded source media and generated outputs;
- generation jobs/provenance/approval;
- characters and character avatars;
- pets and pet appearances;
- homes, rooms, objects, scene graphs;
- animation state/events and rights/licence metadata.

#### Integrations and observations

- connected provider accounts;
- encrypted tokens/refresh state held server-side;
- granted scopes and consent versions;
- sync cursors/jobs/errors;
- source items/evidence mappings;
- health observations;
- location permission/share leases;
- weather snapshots;
- email/calendar/task references.

#### Social

- social profile projection;
- follows/friend requests/relationships;
- posts, media, comments, reactions;
- conversations, members, messages, receipts;
- expiring presence;
- reports, moderation actions, appeals;
- account and content blocks.

#### Economy and astrology

- economy accounts/ledgers/transactions and conversion policy;
- zodiac profile inputs, generated readings, compatibility results, disclaimers.

### 9.5 Event and bridge policy

Every item crossing from a supporting context into canonical Sim state must have:

- source context and provider/item ID where relevant;
- owning user and save derived server-side;
- evidence type and confidence;
- raw vs normalized value distinction;
- proposed command(s);
- ruleset/bridge version;
- confirmation mode and consent basis;
- idempotency key;
- observed state version;
- accepted/rejected receipt;
- correction/undo semantics.

Examples:

- Fitbit sleep data is stored as a health observation; it may propose a private sleep event, but it does not silently set Energy to a fabricated percentage.
- An email containing a deadline is stored by provider reference and may propose a task; it does not become a confirmed obligation until the configured consent rule accepts it.
- Completing a study task may create a completion event; skill progress is applied only if a defined rule or explicit value supports it.
- Current weather may alter a background scene; it does not change Mood or Needs unless a transparent rule is later approved.

### 9.6 API and contract strategy

- Keep one canonical command schema and generate adapters/contracts for TypeScript, MCP, and Kotlin.
- Preserve strict read/write separation.
- Use composite transactional commands where one user action must produce multiple events atomically.
- Keep public response envelopes consistent: result, state/save version, event IDs, applied/rejected effects, explanation, errors, and retry guidance.
- Version contracts and catalogues; do not break older Android clients without a compatibility window.
- Make `saveId` server-resolved from authenticated active context where possible. If a client supplies a target save identifier, authorize it and never infer ownership from the identifier alone.
- Use cursor pagination for histories, posts, messages, and large planner lists.
- Apply `no-store` to private state responses unless a carefully designed encrypted/offline cache applies.

### 9.7 Realtime and “continuous” behavior

- Supabase Realtime remains suitable for canonical current-state updates and selected supporting contexts.
- Clients reject stale versions and refetch after gaps.
- Presence uses ephemeral channels/leases, not durable state rows masquerading as live status.
- ChatGPT remains request/turn based: it reads current state and returns receipts. Do not promise a permanent open ChatGPT subscription.
- Scheduled/background work runs in a server-owned job system with idempotent leases, retries, dead-letter visibility, and user cancellation.
- Avoid one Realtime subscription per small widget; compose efficient account/save channels.

### 9.8 AI/model boundary

Use models for:

- evidence classification;
- natural-language extraction;
- suggestion wording and prioritization;
- avatar/image generation;
- moderation assistance;
- summarization and retrieval over permissioned history.

Do not use unconstrained model output as the authority for:

- numeric canonical state;
- identity or access decisions;
- exact location;
- health diagnosis;
- financial transactions;
- irreversible deletion;
- social publication;
- moderation sanctions without policy/evidence and an appeal route.

All structured model output must be schema-validated, provenance-tagged, bounded, and routed through deterministic policy.

### 9.9 Avatar, animation, and world rendering strategy

Recommended staged architecture:

1. Deterministic layered 2D avatar configuration.
2. AI-assisted creation that resolves into editable layers or an approved base asset.
3. Reusable 2D rig with a small original action library.
4. Template-based 2D rooms/homes with scene graphs.
5. Pets and other characters using the same asset/rig system.
6. Only then assess richer 2.5D/3D construction against cost, performance, cross-platform parity, and licensing.

Keep rendering engines downstream of event/state data so presentation can evolve without corrupting history.

---

## 10. Critical product decisions Codex must surface

Codex should recommend defaults, describe alternatives, and state what would change each recommendation.

### DEC-001 — Product name and third-party IP posture

**Recommended default:** retain Chris Save as the product identity; use original “life simulation” mechanics, audio, icons, crystal motif, terminology, and assets. Maintain an internal compatibility/research catalogue only where legally reviewed. Do not market the product as affiliated with EA/Maxis.

### DEC-002 — Automatic ChatGPT writes

**Recommended default:** auto-save private evidence only after explicit integration opt-in; require preview/confirmation for canonical changes until the user enables a narrow low-risk policy. Sensitive or public changes always require confirmation.

### DEC-003 — One real save vs multiple saves

**Recommended default:** stabilize one primary real-life save first; design the schema boundary for future multiple saves but delay migration until onboarding, history, planner, and Android parity are stable.

### DEC-004 — Social launch order

**Recommended default:** do not ship public profiles, chat, followers, or presence until field privacy, block/report, moderation, age policy, data deletion, and abuse operations are complete.

### DEC-005 — Location precision

**Recommended default:** manual city/coarse location first; temporary exact sharing later; no default background exact location.

### DEC-006 — Email permissions

**Recommended default:** identity-only remains the base. Add user-selected or read-only ingestion as a separate integration. Drafting precedes sending; sending remains explicitly authorized per action.

### DEC-007 — Health integration effects

**Recommended default:** raw read-only observations and private summaries first. Suggestions or canonical proposals remain transparent and user-controlled.

### DEC-008 — Money semantics

**Recommended default:** an in-app ledger with user-configured opening balance/conversion. No bank sync or payments in the early roadmap.

### DEC-009 — Chat encryption vs moderation

**Recommended default:** begin with encrypted transport and encrypted-at-rest server-readable messages so moderation/reporting is possible; do not claim end-to-end encryption. Reassess only with a concrete client-key, recovery, multi-device, and abuse-report design.

### DEC-010 — 2D vs 3D world

**Recommended default:** 2D layered avatars and scenes first. Full 3D construction is a later programme, not a dashboard feature.

### DEC-011 — Adult-only or minors permitted

**Recommended default for initial social/location release:** adults only until safeguarding, age assurance, parental-consent requirements, content moderation, and location restrictions are designed and legally reviewed.

### DEC-012 — Data retention

**Recommended default:** raw provider content is minimized and short-lived; normalized evidence/history follows a user-visible retention policy; export and account deletion precede public launch.

---

## 11. Privacy, security, safety, and compliance plan

### 11.1 Authentication and authorization

- Supabase Auth remains the identity authority unless an ADR replaces it.
- Use Authorization Code + PKCE for public clients.
- Validate issuer, audience, expiry, subject, client, and scopes.
- Derive user/save/source server-side.
- Enforce RLS and server-side policy on every user-owned context.
- Use short-lived signed URLs for private media.
- Rotate provider tokens and secrets through managed secret stores, never source.
- Add session/device listing, revocation, and suspicious-session controls.

### 11.2 Consent ledger

Record:

- provider/integration;
- exact scopes/data categories;
- purpose;
- consent version and time;
- linked account;
- save mappings;
- notification/location sharing settings;
- revocation time and deletion/sync consequences.

Consent must be granular, comprehensible, and reversible.

### 11.3 Data classification

At minimum classify:

- public social content;
- user-disclosed profile content;
- private planner/history;
- credentials/tokens;
- health data;
- exact location and movement;
- financial/income/bill data;
- email content and metadata;
- face/photos and generated identity assets;
- moderation evidence.

Use the classification to govern storage, logs, access, retention, backups, and incident response.

### 11.4 Logging and observability privacy

- Log command IDs, event IDs, state versions, source, latency, result, and error class.
- Do not indiscriminately log Quick Log text, email bodies, message content, photos, locations, health observations, planner notes, bills, or state JSON.
- Redact authorization headers, tokens, signed URLs, and provider IDs where unnecessary.
- Separate operational metrics from user-visible audit history.

### 11.5 Social and location safety

- Blocks override follows, friendship, chat, presence, and location access.
- Location sharing has a persistent visible indicator and one-tap stop.
- Add abuse reporting, emergency disablement, and audit trails.
- Rate-limit discovery, follows, messages, comments, login, and share-link access.
- Prevent account enumeration and scraping.
- Use moderation queues and appeals for consequential decisions.

### 11.6 Health and behavior safety

- Do not diagnose or promise health outcomes.
- Distinguish wellness prompts from medical guidance.
- Do not generate urgent health alerts solely from uncertain consumer-device data.
- Provide clear crisis/emergency language only when a validated safety policy calls for it.
- Let users disable potentially obsessive metrics, streaks, or prompts.

### 11.7 Legal-readiness gates before broad launch

Obtain appropriate legal/privacy review for the actual launch territories, including:

- privacy notices and lawful bases;
- data subject access, export, correction, deletion, and retention;
- UK/EU GDPR and, where relevant, Thailand PDPA;
- child/minor access and age assurance;
- health-data and location-data handling;
- content moderation and platform terms;
- third-party API terms;
- trademark, copyright, music, font, and asset licensing;
- app-store data-safety disclosures.

This handoff is product planning, not legal advice.

---

## 12. Intellectual-property and brand safety

The project currently uses Sims-derived language and a Sims-inspired visual reference. That is an acute release risk, especially when combined with the owner's request for The Sims 4 soundtrack, sound effects, sprites, and “canonical” features.

Codex must create an IP inventory with four classifications:

1. original Chris Save material;
2. third-party material with a verified licence;
3. factual/game-mechanics references requiring legal review;
4. prohibited/unlicensed copied material to replace.

Mandatory rules:

- no EA/Maxis logo or Plumbob copy;
- no proprietary soundtrack or extracted sound effects;
- no proprietary fonts, sprites, screenshots, or icon exports;
- no pixel-identical UI recreation;
- no representation of affiliation or endorsement;
- do not assume that calling something a “reference” cures copying;
- retain licence/source metadata for every external asset;
- create a distinctive original crystal/diamond motif, soundscape, iconography, terminology, and art direction.

Review current use of “Sim,” “Simoleons,” familiar worlds, named aspirations/careers, and catalogue terminology before public/commercial release. The planning team should present both a legally conservative original vocabulary and a licensing-dependent compatibility vocabulary.

---

## 13. UX, visual, motion, audio, and accessibility contract

### 13.1 Web desktop

Preserve the approved hierarchy:

- persistent side rail;
- profile/portrait;
- six-Need panel;
- Traits, Aspiration, Mood, Skills;
- Career and Upcoming;
- bottom status/control dock;
- visible Quick Log;
- dense but calm information architecture.

### 13.2 Mobile web and Android

- one-column or adaptive two-column layout;
- no horizontal overflow;
- 44 CSS px / 48 dp touch targets;
- native Android bottom navigation and sheets;
- keyboard-safe forms and mobile IME behavior;
- offline/pending/confirmed distinction;
- no fixed controls obscuring content.

### 13.3 Visual language

- cool near-white/lilac atmosphere;
- navy hierarchy;
- original green positive/live accents;
- rounded white surfaces and restrained shadows;
- original semantic icons;
- avatar-led identity;
- accents that do not erase status meaning.

### 13.4 Accessibility

- WCAG 2.2 AA target for web where applicable;
- full keyboard navigation and visible focus;
- accessible names for Needs, progress, icons, toggles, and charts;
- no meaning through color, motion, haptics, or sound alone;
- reduced motion and static animation fallback;
- captions/text alternatives for audio cues;
- scalable type and robust font fallback;
- screen-reader testing on web and Android;
- localization-ready strings and date/number/currency formatting.

### 13.5 Performance and battery

- code-split world/avatar/social features;
- optimize media with responsive formats and signed delivery;
- pause clocks/animation when hidden;
- throttle presence/location/weather and background sync;
- budget Realtime channels, image generation, model calls, and push delivery;
- provide data-saver and low-motion modes.

---

## 14. Quality, testing, observability, and release gates

### 14.1 Required test strata

1. Domain/catalogue/rules unit tests.
2. Database constraints, RLS, transaction, idempotency, and migration tests.
3. API and MCP schema/auth/receipt contract tests.
4. Web component, accessibility, auth, Realtime, and offline/retry tests.
5. Android JVM, Compose, Room, WorkManager, auth, Realtime, offline replay, and instrumentation tests.
6. Cross-client convergence tests using isolated accounts.
7. Integration-provider contract/sandbox tests.
8. Privacy audience and cross-account leakage tests.
9. Social block/report/moderation/rate-limit tests.
10. Location sharing expiry/revocation tests.
11. Health/email data-minimization and deletion tests.
12. Visual regression at representative desktop/tablet/mobile/ChromeOS sizes.
13. Accessibility audits and assistive-technology smoke tests.
14. Security scanning, secret scanning, dependency review, and threat-model checks.
15. Backup/restore, export/delete, and disaster-recovery tests.

### 14.2 Release invariant

A release is one traceable revision across:

- domain/catalogues/rules;
- database migrations and Edge functions;
- web;
- MCP;
- generated Android contracts and native app;
- feature flags and deployment configuration.

Do not promote a web/MCP revision from stale GitHub over newer direct deployment work.

### 14.3 Environment progression

- local/ephemeral development;
- isolated database branch/project;
- preview web/MCP;
- internal Android sideload;
- authenticated staging with synthetic/test identities;
- production canary or controlled promotion;
- retained rollback.

Never use `NEXT_PUBLIC_CHRIS_SAVE_DESIGN_PREVIEW=1` to simulate production success.

### 14.4 Android gate

1. JDK/Gradle/AGP/SDK verification.
2. Four static source contracts.
3. Unit tests.
4. `assembleDebug` with exit code 0.
5. APK size/hash/signature inspection.
6. Physical/emulator login and live read.
7. Need write and Quick Log.
8. Offline queue and reconnect replay.
9. Cross-surface Realtime update.
10. Release APK/AAB and signing path only after debug acceptance.

### 14.5 Production promotion gate

- canonical source in GitHub;
- clean commit and immutable build provenance;
- migrations ordered and applied in the intended environment;
- full tests/typecheck/build green;
- security/RLS advisors acceptable;
- authenticated owner and non-owner smoke tests;
- OAuth/MCP end-to-end test;
- desktop/mobile visual and accessibility review;
- runtime logs free of new errors and private payload leakage;
- rollback identified and tested;
- release notes record schema, function, web, MCP, and Android versions.

---

## 15. Phased programme roadmap

This is a dependency order, not a calendar promise. Codex should estimate effort only after source reconciliation and should use relative sizing/risk rather than spurious precision.

### Phase 0 — Recover authority and establish a safe planning baseline

**Outcome:** the exact relationship among GitHub, `53a4091`, detached private-alpha work, current Supabase, current Vercel web/MCP, and the live post-baseline source is documented.

Work:

- reconcile repository/file/deployment/schema history;
- recover the exact current live source if possible;
- preserve all candidates without overwriting them;
- determine which migrations/functions are actually deployed;
- identify the revision currently linked to Vercel;
- establish a canonical recovery branch and immutable archive tags;
- run clean baseline builds/tests where permitted;
- write the master plan and ADR register.

**Exit gate:** source and migration provenance is understood; the safest synchronization sequence is approved.

### Phase 1 — Stable private core

**Outcome:** one private real-life save is dependable across authenticated web, MCP, and a compiled Android debug app.

Work:

- stabilize source/build/deployment parity;
- verify Google and email/password account linking;
- verify bootstrap, RLS, canonical state, Realtime, history, corrections, and undo;
- integrate or deliberately reimplement the private-alpha planner/preferences work;
- replace developer JSON with typed first-party controls for common actions;
- add truthful time/sync/version displays;
- complete fresh APK build and device smoke tests;
- add export/deletion design even if delivery is later.

**Features chiefly covered:** VIS-001, VIS-004, VIS-006, VIS-009, VIS-013–VIS-017, VIS-028–VIS-031, VIS-046–VIS-049.

### Phase 2 — Onboarding, persistent avatar, and safe ChatGPT life updates

**Outcome:** a new user creates a meaningful save and can update it conversationally with transparent receipts.

Work:

- guided onboarding and About Me;
- goals and six starting Needs;
- deterministic layered avatar creator;
- current-user dashboard binding;
- `get_my_sim`, preview, confirm/apply flow;
- consent modes for evidence vs canonical writes;
- improved timeline, receipts, correction, and undo UX;
- browser/native check-in notifications foundation.

**Features chiefly covered:** VIS-002, VIS-007–VIS-011, VIS-014, VIS-021, VIS-034–VIS-035.

### Phase 3 — Planner intelligence and installable platform parity

**Outcome:** Chris Save becomes a daily operational companion rather than merely a state dashboard.

Work:

- robust tasks, subtasks, routines, bills, goals, milestones, shipping lists;
- reminders, quiet hours, snooze, notification deduplication;
- Android planner/preferences/avatar parity;
- PWA/Chromebook installation and Android-on-ChromeOS QA;
- suggestion engine with feedback and frequency controls;
- calendar bridge planning and consent infrastructure.

**Features chiefly covered:** VIS-010–VIS-020, VIS-034–VIS-035, VIS-046–VIS-049.

### Phase 4 — Permissioned personal integrations

**Outcome:** opted-in external facts reduce manual entry without compromising trust.

Work in separate, revocable integrations:

- Gmail/email read-only ingestion and task/event proposals;
- optional Calendar/Tasks bridge where explicitly approved;
- Fitbit/Health Connect read-only observations;
- local weather;
- manual/coarse location and map;
- source provenance, consent ledger, sync cursors, deletion, and failure recovery;
- explainable suggestions from normalized observations.

**Features chiefly covered:** VIS-005, VIS-012, VIS-011, VIS-034–VIS-038.

### Phase 5 — Rich avatar, animation, characters, pets, and room

**Outcome:** accepted life events produce a visibly alive personal world.

Work:

- photo upload and AI-assisted avatar generation;
- full-body editable layers, outfits, accessories, and shoes;
- original 2D rig and action state machine;
- private other characters;
- pets;
- template-based rooms/homes and scene graphs;
- original sprite/icon/audio system;
- rights, moderation, media privacy, performance, and accessibility gates.

**Features chiefly covered:** VIS-021–VIS-027, VIS-032.

### Phase 6 — Multiple saves, economy, and astrology

**Outcome:** the architecture supports distinct real, idealised, and fictional identities without data leakage.

Work:

- `sim_saves` migration and active-save UX;
- integration-to-save mapping;
- per-save avatars, worlds, histories, planners, characters, homes, and money;
- transparent real-income-to-sim-economy policy and ledger;
- zodiac profile/readings/compatibility as optional entertainment;
- cross-save RLS, MCP, Realtime, and deletion tests.

**Features chiefly covered:** VIS-003, VIS-018, VIS-023, VIS-033.

### Phase 7 — Social phone and multiplayer-adjacent community

**Outcome:** users can communicate through avatars without exposing their private simulation.

Work:

- social profile projection and privacy preview;
- handles/invites, follows, private accounts, friends;
- posts, comments, reactions, follower counts;
- presence;
- chat;
- Sim phone composition layer;
- block/report/moderation/appeal/rate limiting;
- time-limited map sharing only after safety review;
- adult-only or safeguarding policy decision.

**Features chiefly covered:** VIS-004, VIS-038–VIS-045.

### Phase 8 — Public-launch hardening and advanced world work

**Outcome:** the programme can withstand broader use and evolve without betraying its users or losing its source.

Work:

- legal/IP/privacy/app-store review;
- export, deletion, retention, incident response;
- scale/load/cost controls;
- moderation operations;
- analytics with privacy minimization;
- backup/restore and disaster recovery;
- provider/API resilience;
- richer home construction/3D only if the 2D system proves its value;
- release channels, support, and deprecation policy.

---

## 16. Dependency spine and opportunity costs

Codex should make these dependencies conspicuous in the plan:

1. **No broad feature work before source recovery.** Otherwise good work may be built on stale history and overwrite the live product.
2. **No multiple saves before ownership is first-class.** Every context must be ready to carry `save_id` safely.
3. **No social launch before privacy and moderation.** Follower counts are cheap; safe community operations are not.
4. **No exact live-location sharing before block/report/expiry/audience safety.** The map is not merely a UI feature.
5. **No Fitbit-derived gameplay effects before observation/provenance/consent architecture.** Health data is not a Need meter.
6. **No whole-mailbox ingestion before a consent ladder and retention policy.** Identity OAuth is not mailbox consent.
7. **No full 3D construction before the event model, avatar rig, and 2D scene representation are stable.** Otherwise the rendering programme will consume the product.
8. **No proprietary soundtrack/sprites.** Licensing uncertainty can invalidate finished implementation.
9. **No “continuous ChatGPT” claim that depends on intercepting arbitrary messages.** Design around explicit tools and event convergence.
10. **No Android parity promise before a real APK build.** Static source contracts are not installation evidence.

The opportunity cost of beginning with social, 3D, or broad integrations is delaying the private daily companion—the product's most defensible and immediately useful nucleus.

---

## 17. First Codex Cloud mission: non-destructive reconciliation plan

Work from a new planning/reconciliation branch based on `codex-cloud-setup`. Do not modify `main` or deploy.

### 17.1 Inventory the remote repository

- Record branch heads, commits, tags, package manifests, routes, migrations, workflows, and deployment configuration.
- Confirm that `codex-cloud-setup` changes only planning documentation.
- Record the stale `main` prototype and its incompatible dependencies/domain code.

### 17.2 Materialize and preserve the supplied archive

- Verify the archive SHA-256.
- Extract it without overwriting a checkout.
- Confirm commit pointer `53a4091` and the 349-entry manifest.
- Run secret scanning before importing any history.
- Compare archive paths and content against GitHub `main`.

### 17.3 Recover the current live source

Attempt, in order:

1. identify Vercel deployment Git/source metadata;
2. inspect any newer accessible local/Cloud worktree or uploaded source package;
3. locate a post-8-August branch/commit/archive containing Google login, `/demo`, updated MCP scopes/DCR, and any avatar/onboarding work;
4. compare deployed static/build evidence to candidate sources;
5. verify Supabase migration and Edge-function versions.

If the exact live source cannot be recovered, stop short of implementation and report the gap. Propose a reconstruction branch from `53a4091` plus verified live deltas, but do not execute it without approval.

### 17.4 Reconcile the detached private-alpha work

- Determine whether `20260808_006_private_alpha.sql` or an equivalent migration is applied in any environment.
- Search current source for `user_preferences`, `private_planner_items`, `complete_private_planner_item`, `PreferenceRecord`, and planner route/components.
- Review security-definer functions, grants, RLS, timezone behavior, recurrence, idempotency, and migration order.
- Identify whether the detached `private-alpha.ts` is complete helper code, a patch excerpt, or already superseded.

### 17.5 Reconcile account/avatar/MCP work

- Locate source for live Google sign-in and `/demo`.
- Verify callback URLs, provider linking, and account deduplication.
- Locate or confirm absence of onboarding, goals, avatar tables/configuration, and composite ChatGPT tools.
- Verify the live protected-resource metadata, DCR, scopes, and authenticated tool listing with a dedicated test account.

### 17.6 Establish build truth

On each serious source candidate, record rather than blur:

- package manager and lockfile;
- install result;
- test result;
- typecheck result;
- web/MCP build result;
- migration validation;
- Android source-contract result;
- Android unit/assemble result;
- artifact paths/hashes;
- failures and whether they are environmental or code defects.

### 17.7 Produce a reconciliation decision

Recommend one of:

- promote a recovered live source into a protected canonical branch;
- adopt `53a4091` and replay verified post-baseline deltas;
- merge two clearly defined source lines through a review branch;
- pause because an irreplaceable source/migration gap remains.

Never use a force push or destructive reset as the first synchronization method.

---

## 18. Required Codex Cloud planning deliverables

Create or propose the following repository documents. In planning mode, content may be returned for review before committing.

### 18.1 `docs/RECONCILIATION_REPORT.md`

- all candidate sources and hashes/commits;
- repository vs archive vs live vs database comparison;
- current build/test evidence;
- missing source and schema/function drift;
- recovery options, risks, and recommendation;
- actions requiring credentials or human authorization.

### 18.2 `docs/MASTER_PRODUCT_REQUIREMENTS.md`

- product thesis and personas;
- all VIS-001 through VIS-049;
- functional/non-functional requirements;
- status: live / archive / detached / specified / aspirational / blocked;
- measurable acceptance criteria and explicit non-goals.

### 18.3 `docs/ARCHITECTURE_DECISIONS.md`

- current invariant summary;
- proposed ADR list for DEC-001 through DEC-012;
- bounded contexts and bridge policy;
- multiple-save migration design;
- API/MCP/Realtime/background-job strategy;
- avatar/world rendering strategy.

### 18.4 `docs/DATA_MODEL_AND_MIGRATION_PLAN.md`

- current actual schema and deployed migration ledger;
- detached migration reconciliation;
- conceptual future entities and ownership;
- RLS matrix;
- backfill/rollback/forward-fix strategy;
- data retention/export/deletion implications.

### 18.5 `docs/PRIVACY_SECURITY_SAFETY_PLAN.md`

- data classification;
- consent/scopes;
- threat models for auth, MCP, email, health, media, social, chat, and location;
- moderation and safeguarding;
- logging/redaction;
- incident and account-recovery requirements;
- IP/licensing register.

### 18.6 `docs/PHASED_ROADMAP.md`

- Phases 0–8;
- epics, dependencies, relative size/risk, and exit gates;
- vertical slices and feature flags;
- opportunity costs and reversibility;
- what evidence would change the order.

### 18.7 `docs/TEST_AND_RELEASE_PLAN.md`

- test pyramid and cross-surface matrix;
- Android APK-first plan;
- preview/staging/production gates;
- observability and privacy-safe logs;
- rollback and disaster recovery;
- release provenance.

### 18.8 `docs/OPEN_DECISIONS.md`

- decision, recommended default, alternatives, evidence needed, owner, deadline/phase, and consequences of delay.

---

## 19. Plan acceptance criteria

The Codex Cloud plan is complete only when:

1. It names the authoritative-source problem before proposing implementation.
2. It does not call GitHub `main` current.
3. It preserves the `53a4091` monorepo and current production as separate evidence until reconciled.
4. It maps every VIS-001 through VIS-049 item to an epic and phase.
5. It distinguishes current functionality from mock-ups, detached fragments, and aspirations.
6. It preserves web/MCP/Android canonical convergence and native Android.
7. It includes the planner/preferences and accounts/avatar work without falsely calling them merged.
8. It supplies an implementable interpretation of two-way ChatGPT updates without promising passive interception.
9. It separates identity OAuth from Gmail/Fitbit/Calendar/location consent.
10. It treats exact location, health, email, financial, face, and social data as specially sensitive.
11. It provides a multiple-save migration rather than deleting the one-Sim invariant ad hoc.
12. It includes social privacy, moderation, blocks, reports, age/safeguarding, and presence expiry.
13. It refuses unlicensed proprietary soundtrack, sound effects, sprites, logos, fonts, and pixel copying while retaining a rights-safe creative target.
14. It defines acceptance tests, failure recovery, release provenance, and rollback for every phase.
15. It offers recommended defaults and conditional alternatives rather than returning a long list of questions to Chris.
16. It ends with a first, bounded, non-destructive next task.

---

## 20. Risk register

| Risk | Severity | Why it matters | Required mitigation |
|---|---:|---|---|
| Lost/divergent source | Critical | Production can no longer be reproduced safely | Recover and compare before feature work; immutable archive and canonical branch |
| Database migration drift | Critical | Code may expect tables/functions that differ from production | Read deployed migration/function state; forward-only reviewed plan |
| Cross-user data exposure | Critical | Product stores intimate life data | RLS, audience-policy tests, two-account adversarial tests |
| Live-location abuse | Critical | Can enable stalking or coercion | Default off, time limits, blocks, indicators, age policy, threat model |
| Email/health scope overreach | Critical | Identity consent could be misused as data consent | Separate granular integrations and consent ledger |
| Third-party IP infringement | Critical | Audio/art/branding may make release untenable | Original/licensed asset programme and legal review |
| AI-fabricated state | High | Destroys trust in the personal model | Schema validation, deterministic rules, provenance, confirmation |
| Android source without artifact | High | “Native app exists” may remain theoretical | APK-first compile/install/device gate |
| Multiple-save leakage | High | Real data may enter fictional/public saves | First-class save ownership and integration mapping |
| Social abuse/moderation burden | High | Chat/followers introduce operational safety obligations | Delay launch until moderation, blocks, reports, appeals, rate limits |
| Scope explosion | High | 3D/social/integrations can prevent a useful core from shipping | Phased vertical slices and explicit exit gates |
| OAuth/account duplication | High | Google and email sign-in may create two Sims | Provider linking/deduplication tests and recovery UX |
| Notification fatigue | Medium–High | Helpful prompts become coercive or ignored | Quiet hours, caps, snooze, topic opt-outs, feedback |
| Health/financial overclaim | High | Suggestions may be unsafe or misleading | Non-medical/non-financial boundaries and review |
| Media privacy and misuse | High | Face photos and generated avatars are sensitive | Signed storage, deletion, moderation, no-training default |
| Background cost/battery | Medium–High | Realtime, maps, weather, AI, presence can become expensive | Budgets, batching, TTLs, data saver, model/provider observability |
| Vendor/API change | Medium–High | Fitbit, Google, Supabase, ChatGPT, app stores evolve | Adapter boundaries, scope/version checks, graceful degradation |
| Moderation-language bias | High | Automated restrictions can unfairly sanction users | Multilingual testing, human review, appeals, transparent policy |
| Backup/deletion conflict | High | “Delete” may persist in backups without policy | Document backup expiry and deletion semantics |

---

## 21. Known unknowns and evidence gaps

- Exact source revision currently deployed to web and MCP.
- Whether the live source is recoverable from Vercel, a newer worktree, or another uploaded archive.
- Which Supabase migrations beyond `20260807_005` are deployed.
- Whether private planner/preferences routes/components are live behind authentication.
- Whether first-login onboarding, goals, avatar configuration, or avatar tables exist.
- Current authenticated MCP tool list and whether composite preview/apply tools are deployed.
- Fresh Android compile result and existence of any APK/AAB outside the supplied files.
- GitHub write integration's practical behavior after permission metadata began reporting push/admin.
- Production error/log state.
- Final brand/IP strategy.
- Desired public audience, minimum age, and social safeguarding model.
- Exact definition of automatic ChatGPT updates Chris prefers after seeing the consent-mode trade-offs.
- Whether Chromebook priority is PWA, Android-on-ChromeOS, or both.
- Whether email integration should begin with personal Gmail, work Google Workspace, Microsoft 365, or manually forwarded selected mail.
- The preferred real-income-to-sim-currency conversion.
- The initial avatar rendering style and whether recognisable photo likeness is essential for the first avatar release.

These are not excuses to stall the plan. Codex should use the recommended defaults above, label assumptions, and isolate the decisions that truly change architecture or safety.

---

## 22. Copy-ready first directive to Codex Cloud

> Read `AGENTS.md` and the existing `docs/CODEX_CLOUD_HANDOFF.md` on branch `codex-cloud-setup`, then treat this exhaustive handoff as the newer product-planning authority. Work in planning mode only. Do not deploy, migrate, overwrite production, or begin broad feature implementation. First reconcile stale GitHub `main`, the supplied `53a4091` archive, detached private-alpha/account-avatar artifacts, current Supabase state, and the demonstrably newer live web/MCP deployments. Produce the reconciliation, master requirements, architecture decisions, data/migration, privacy/security/safety, phased roadmap, test/release, and open-decisions documents described here. Preserve every VIS-001 through VIS-049 capability in the roadmap, distinguish shipped from specified and aspirational work, use recommended defaults where possible, and end with the single safest bounded implementation task after source authority is restored.

---

## 23. Final programme injunction

Do not restart Chris Save as a pretty prototype. Recover it as a reproducible system; preserve one trustworthy state per save; let every surface converge through the same evidence, command, rules, event, and version chain; expand the world through explicit bounded contexts; and keep the most intimate details private unless the user deliberately opens a door.
