'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowCounterClockwise, ArrowClockwise, ArrowsClockwise, Briefcase, CaretDown, CheckCircle,
  CloudCheck, FloppyDisk, House, MapPin, OpenAiLogo, PersonSimple, UserCircle, WarningCircle
} from '@phosphor-icons/react';
import { useEffect, useMemo, useState } from 'react';
import {
  DEMO_AVATAR_STUDIO,
  fetchAvatarStudio,
  saveAvatarStudio,
  type AvatarStudioEnvelope
} from '../../lib/account';
import {
  AvatarOutfitSchema,
  AvatarStudioSaveSchema,
  createDefaultOutfits,
  normaliseAvatarConfig,
  randomAvatar,
  uniqueOutfitKey,
  type AvatarConfig,
  type AvatarProfile,
  type AvatarOutfit
} from '../../lib/avatar';
import type { DashboardViewModel } from '../../lib/view-model';
import { useLiveSim } from '../live/LiveSimProvider';
import { AvatarControls, type AvatarStudioTab } from './AvatarControls';
import { AvatarOutfitRail } from './AvatarOutfitRail';
import { AvatarPreview } from './AvatarPreview';
import { playSuccessHaptic } from '../../lib/haptics';
import { AvatarView } from './AvatarView';

type Draft = { avatar: AvatarConfig; profile: AvatarProfile; outfits: AvatarOutfit[]; activeOutfitKey: string };

function fallbackOutfits(avatar: AvatarConfig) {
  const outfits = createDefaultOutfits();
  outfits[0] = { ...outfits[0]!, clothing: structuredClone(avatar.clothing) };
  return outfits;
}

function profileFromState(account: ReturnType<typeof useLiveSim>['account'], state: any): AvatarProfile {
  return {
    title: account?.profile.title ?? '',
    givenName: account?.profile.givenName ?? '',
    middleName: account?.profile.middleName ?? '',
    familyName: account?.profile.familyName ?? '',
    nickname: account?.profile.nickname ?? '',
    displayName: account?.profile.displayName ?? state?.profile?.name ?? 'Your Sim',
    pronouns: account?.profile.pronouns ?? '',
    description: account?.profile.description ?? '',
    lifeStage: state?.profile?.lifeStage ?? 'Young Adult',
    currentWorld: state?.profile?.currentWorld ?? 'Willow Creek',
    homeLabel: state?.profile?.homeLabel ?? '',
    careerTitle: state?.career?.displayTitle ?? '',
    careerOrganisation: state?.career?.displayOrganisation ?? '',
    goals: (account?.goals ?? []).slice(0, 5).map((goal) => ({
      ...( /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(goal.id) ? { id: goal.id } : {} ),
      title: goal.title,
      status: goal.status
    }))
  };
}

function draftFromEnvelope(envelope: AvatarStudioEnvelope): Draft {
  let avatar = normaliseAvatarConfig(envelope.avatar.config);
  const validOutfits = envelope.outfits.map((outfit) => AvatarOutfitSchema.safeParse(outfit)).filter((result) => result.success).map((result) => result.data);
  const outfits = validOutfits.length ? validOutfits : fallbackOutfits(avatar);
  const activeOutfitKey = outfits.some((outfit) => outfit.key === envelope.activeOutfitKey) ? envelope.activeOutfitKey : outfits[0]!.key;
  const active = outfits.find((outfit) => outfit.key === activeOutfitKey)!;
  avatar = { ...avatar, clothing: structuredClone(active.clothing) };
  return { avatar, profile: structuredClone(envelope.profile), outfits: structuredClone(outfits), activeOutfitKey };
}

function cloneDraft(draft: Draft): Draft { return structuredClone(draft); }

export function AvatarStudio({ vm, state, designPreview = false }: { vm: DashboardViewModel; state: any; designPreview?: boolean }) {
  const { account, refreshAccount } = useLiveSim();
  const initialAvatar = normaliseAvatarConfig(account?.avatar?.config);
  const initialDraft: Draft = designPreview ? draftFromEnvelope(DEMO_AVATAR_STUDIO) : {
    avatar: initialAvatar,
    profile: profileFromState(account, state),
    outfits: fallbackOutfits(initialAvatar),
    activeOutfitKey: 'everyday-scholar'
  };
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [saved, setSaved] = useState<Draft>(cloneDraft(initialDraft));
  const [past, setPast] = useState<Draft[]>([]);
  const [future, setFuture] = useState<Draft[]>([]);
  const [tab, setTab] = useState<AvatarStudioTab>('face');
  const [view, setView] = useState<'fullBody'|'portrait'>('fullBody');
  const [facing, setFacing] = useState<'left'|'front'|'right'>('front');
  const [revision, setRevision] = useState(designPreview ? DEMO_AVATAR_STUDIO.currentRevision : account?.avatar?.currentRevision ?? 0);
  const [observedStateVersion, setObservedStateVersion] = useState(designPreview ? DEMO_AVATAR_STUDIO.stateVersion : Number(state?.stateVersion ?? 0));
  const [revisions, setRevisions] = useState(DEMO_AVATAR_STUDIO.revisions);
  const [updatedAt, setUpdatedAt] = useState<string | null>(designPreview ? DEMO_AVATAR_STUDIO.updatedAt : account?.avatar?.updatedAt ?? null);
  const [loading, setLoading] = useState(!designPreview);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => { setHydrated(true); }, []);

  useEffect(() => {
    if (designPreview) return;
    let active = true;
    void fetchAvatarStudio().then((envelope) => {
      if (!active) return;
      const next = draftFromEnvelope(envelope);
      setDraft(next); setSaved(cloneDraft(next)); setPast([]); setFuture([]);
      setRevision(envelope.currentRevision); setObservedStateVersion(envelope.stateVersion);
      setRevisions(envelope.revisions); setUpdatedAt(envelope.updatedAt); setLoading(false);
    }).catch((caught) => {
      if (!active) return;
      setError(caught instanceof Error ? caught.message : 'The Avatar Studio could not be loaded.');
      setLoading(false);
    });
    return () => { active = false; };
  }, [designPreview]);

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved), [draft, saved]);
  const activeOutfit = draft.outfits.find((outfit) => outfit.key === draft.activeOutfitKey) ?? draft.outfits[0]!;
  const sourceAvatar = designPreview ? DEMO_AVATAR_STUDIO.avatar : account?.avatar ?? null;
  const hasCanonicalChrisRender = !dirty && sourceAvatar?.sourceKind === 'portrait' && sourceAvatar.imageUrl === '/assets/chris-sim-portrait.jpg';
  const canonicalFullBodyUrl = sourceAvatar?.fullBodyImageUrl ?? '/assets/chris-sim-full-body.webp';

  function commit(next: Draft) {
    setPast((items) => [...items.slice(-29), cloneDraft(draft)]);
    setFuture([]);
    setDraft(next);
    setNotice(''); setError('');
  }

  function changeAvatar(avatar: AvatarConfig) {
    const outfits = draft.outfits.map((outfit) => outfit.key === draft.activeOutfitKey ? { ...outfit, clothing: structuredClone(avatar.clothing) } : outfit);
    commit({ ...draft, avatar, outfits });
  }

  function changeOutfit(nextOutfit: AvatarOutfit) {
    const outfits = draft.outfits.map((outfit) => outfit.key === nextOutfit.key ? nextOutfit : outfit);
    commit({ ...draft, outfits });
  }

  function selectOutfit(selected: AvatarOutfit) {
    commit({ ...draft, avatar: { ...draft.avatar, clothing: structuredClone(selected.clothing) }, activeOutfitKey: selected.key });
  }

  function createOutfit() {
    if (draft.outfits.length >= 12) return;
    const name = `Outfit ${draft.outfits.length + 1}`;
    const outfit: AvatarOutfit = {
      key: uniqueOutfitKey(name, draft.outfits.map((item) => item.key)), name,
      clothing: structuredClone(draft.avatar.clothing)
    };
    commit({ ...draft, outfits: [...draft.outfits, outfit], activeOutfitKey: outfit.key });
    setTab('clothing');
  }

  function undo() {
    const previous = past.at(-1); if (!previous) return;
    setFuture((items) => [cloneDraft(draft), ...items].slice(0, 30));
    setPast((items) => items.slice(0, -1)); setDraft(cloneDraft(previous)); setNotice(''); setError('');
  }

  function redo() {
    const next = future[0]; if (!next) return;
    setPast((items) => [...items.slice(-29), cloneDraft(draft)]);
    setFuture((items) => items.slice(1)); setDraft(cloneDraft(next)); setNotice(''); setError('');
  }

  function randomise() {
    const next = randomAvatar();
    changeAvatar({ ...next, presentation: draft.avatar.presentation });
  }

  async function save() {
    if (designPreview || saving || !dirty) return;
    const payload = {
      expectedRevision: revision,
      observedStateVersion,
      idempotencyKey: `web-avatar-${crypto.randomUUID()}`,
      config: draft.avatar,
      profile: draft.profile,
      savedOutfits: draft.outfits,
      activeOutfitKey: draft.activeOutfitKey,
      changeSummary: 'Saved Avatar Studio changes from the web'
    };
    const validation = AvatarStudioSaveSchema.safeParse(payload);
    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? 'Complete every Avatar Studio field before saving.');
      return;
    }
    setSaving(true); setError(''); setNotice('');
    try {
      const result = await saveAvatarStudio(validation.data);
      const nextRevision = Number(result.avatarRevision ?? revision + 1);
      const nextStateVersion = Number(result.stateVersion ?? observedStateVersion + 1);
      setRevision(nextRevision); setObservedStateVersion(nextStateVersion); setUpdatedAt(new Date().toISOString());
      setSaved(cloneDraft(draft)); setPast([]); setFuture([]);
      setRevisions((items) => [{ id: result.revisionId ?? result.eventIds?.[0] ?? crypto.randomUUID(), revision: nextRevision, sourceSurface: result.sourceSurface ?? 'WEB', stateVersion: nextStateVersion, createdAt: new Date().toISOString() }, ...items].slice(0, 12));
      setNotice(result.idempotentReplay ? 'This exact revision was already saved; no duplicate was created.' : 'Your avatar, outfits, and identity now share one canonical save.');
      playSuccessHaptic();
      await refreshAccount();
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'The Avatar Studio could not be saved.';
      setError(message.includes('conflict') ? `${message} Reload the latest save before trying again.` : message);
    } finally { setSaving(false); }
  }

  function rotate(direction: -1 | 1) {
    const order = ['left','front','right'] as const;
    const index = order.indexOf(facing);
    setFacing(order[Math.max(0, Math.min(order.length - 1, index + direction))]!);
  }

  const savedTime = hydrated && updatedAt ? new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit' }).format(new Date(updatedAt)) : null;
  const statusText = saving ? 'Saving canonical revision…' : dirty ? 'Unsaved changes' : 'All changes saved';

  return <div className="avatar-studio" aria-busy={loading || saving}>
    <header className="avatar-studio-topbar">
      <h1><span>My Sim</span><b>/</b>Avatar Studio</h1>
      <div className={`avatar-save-indicator ${dirty ? 'is-dirty' : ''}`}>{dirty ? <WarningCircle size={20} weight="fill"/> : <CheckCircle size={20} weight="fill"/>}<div><strong>{statusText}</strong><span>{savedTime ? `Today, ${savedTime}` : 'Private account save'}</span></div></div>
      <details className="avatar-version-menu"><summary><ArrowCounterClockwise size={21} weight="duotone"/><span><strong>Version {revision}</strong><small>{dirty ? 'Editing' : 'Saved'}</small></span><CaretDown size={14}/></summary><div>{revisions.length ? revisions.map((item) => <p key={item.id}><b>Version {item.revision}</b><span>{item.sourceSurface === 'CHATGPT_MCP' ? 'ChatGPT' : item.sourceSurface === 'WEB' ? 'Web' : 'System'} · state {item.stateVersion}</span></p>) : <p><span>No saved revisions yet.</span></p>}</div></details>
      <Link className="avatar-chatgpt-status" href={designPreview ? '/demo?section=settings' : '/settings'}><OpenAiLogo size={24} weight="duotone"/><span><strong>{designPreview ? 'ChatGPT connection preview' : 'ChatGPT connection'}</strong><small>{designPreview ? 'Sign in to authorise the connector.' : 'Changes use the same canonical save.'}</small></span></Link>
    </header>

    <aside className="avatar-identity-summary">
      <div className="avatar-identity-summary__hero"><span><AvatarView avatar={sourceAvatar} name={draft.profile.displayName} priority/></span><div><h2>{draft.profile.displayName || 'Your Sim'}</h2><strong>{draft.profile.lifeStage}</strong><p>{draft.profile.careerTitle || 'Career not set'}</p></div></div>
      <dl>
        <div><dt><MapPin size={17} weight="duotone"/>World</dt><dd>{draft.profile.currentWorld || 'Not set'}</dd></div>
        <div><dt><House size={17} weight="duotone"/>Home</dt><dd>{draft.profile.homeLabel || 'Not set'}</dd></div>
        <div><dt><Briefcase size={17} weight="duotone"/>School</dt><dd>{draft.profile.careerOrganisation || 'Not set'}</dd></div>
        <div><dt><UserCircle size={17} weight="duotone"/>Pronouns</dt><dd>{draft.profile.pronouns || 'Not set'}</dd></div>
        <div><dt><PersonSimple size={17} weight="duotone"/>Description</dt><dd>{draft.profile.description || 'No description yet.'}</dd></div>
      </dl>
    </aside>

    <section className="avatar-stage" aria-label="Avatar preview">
      {hasCanonicalChrisRender && view === 'fullBody' && facing === 'front'
        ? <div className="avatar-stage__canonical"><Image src={canonicalFullBodyUrl} alt={`${draft.profile.displayName} canonical full-body avatar`} fill priority sizes="(max-width: 760px) 100vw, 440px"/></div>
        : hasCanonicalChrisRender && view === 'portrait'
          ? <div className="avatar-stage__canonical avatar-stage__canonical--portrait"><AvatarView avatar={sourceAvatar} name={draft.profile.displayName} priority/></div>
          : <AvatarPreview config={draft.avatar} name={draft.profile.displayName} view={view} facing={facing}/>} 
      <div className="avatar-view-toggle" aria-label="Preview view"><button type="button" className={view === 'fullBody' ? 'is-active' : ''} onClick={() => setView('fullBody')}><PersonSimple size={19} weight="duotone"/><span>Full Body</span></button><button type="button" className={view === 'portrait' ? 'is-active' : ''} onClick={() => setView('portrait')}><UserCircle size={19} weight="duotone"/><span>Portrait</span></button></div>
      <div className="avatar-rotate-controls"><button type="button" aria-label="Rotate avatar left" disabled={view === 'portrait' || facing === 'left'} onClick={() => rotate(-1)}><ArrowCounterClockwise size={18}/></button><span>Rotate</span><button type="button" aria-label="Rotate avatar right" disabled={view === 'portrait' || facing === 'right'} onClick={() => rotate(1)}><ArrowClockwise size={18}/></button></div>
    </section>

    <div className="avatar-editor-stack">
      <AvatarControls tab={tab} onTabChange={setTab} avatar={draft.avatar} profile={draft.profile} activeOutfit={activeOutfit} onAvatarChange={changeAvatar} onProfileChange={(profile) => commit({ ...draft, profile })} onOutfitChange={changeOutfit}/>
      <AvatarOutfitRail avatar={draft.avatar} outfits={draft.outfits} activeOutfitKey={draft.activeOutfitKey} onSelect={selectOutfit} onCreate={createOutfit} onManage={() => setTab('clothing')}/>
      <footer className="avatar-studio-actions">
        <button type="button" disabled={!past.length} onClick={undo}><ArrowCounterClockwise size={18}/>Undo</button>
        <button type="button" disabled={!future.length} onClick={redo}><ArrowClockwise size={18}/>Redo</button>
        <button type="button" onClick={randomise}><ArrowsClockwise size={18}/>Randomise</button>
        <button type="button" className="avatar-save-button" disabled={designPreview || saving || !dirty} onClick={save}><FloppyDisk size={18} weight="bold"/>{saving ? 'Saving…' : designPreview ? 'Preview only' : dirty ? 'Save My Sim' : 'Saved'}</button>
      </footer>
      {notice ? <p className="avatar-studio-notice" role="status"><CloudCheck size={17} weight="duotone"/>{notice}</p> : null}
      {error ? <p className="avatar-studio-error" role="alert"><WarningCircle size={17} weight="duotone"/>{error}</p> : null}
    </div>
    {loading ? <div className="avatar-studio-loading"><span/><strong>Loading your canonical avatar…</strong></div> : null}
  </div>;
}
