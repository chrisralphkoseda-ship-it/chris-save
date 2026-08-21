'use client';

import { ArrowLeft, ArrowRight, Check, Plus, ShieldCheck, SignOut, Sparkle, Target, Trash } from '@phosphor-icons/react';
import { useEffect, useMemo, useState } from 'react';
import { AvatarEditor } from '../avatar/AvatarEditor';
import { completeOnboarding, fetchAccount, type OnboardingPayload } from '../../lib/account';
import { DEFAULT_AVATAR, isAvatarConfig, type AvatarConfig } from '../../lib/avatar';
import { getBrowserSupabaseClient } from '../../lib/auth';

const NEEDS = ['bladder', 'hunger', 'energy', 'fun', 'social', 'hygiene'] as const;
const LIFE_STAGES = ['Infant', 'Toddler', 'Child', 'Teen', 'Young Adult', 'Adult', 'Elder'] as const;
type NeedKey = typeof NEEDS[number];

const stepCopy = [
  { eyebrow: 'IDENTITY', title: 'Name the life you are building', copy: 'Begin with the essentials that make this Sim unmistakably yours.' },
  { eyebrow: 'COMPASS', title: 'Set your goals and starting needs', copy: 'Your dashboard begins with an honest snapshot, not an artificial perfect score.' },
  { eyebrow: 'AVATAR', title: 'Create your unique Sim', copy: 'Shape a reproducible avatar you can return to and refine whenever life changes.' }
];

function labelNeed(value: NeedKey) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function OnboardingWizard() {
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [career, setCareer] = useState('');
  const [lifeStage, setLifeStage] = useState<OnboardingPayload['lifeStage']>('Young Adult');
  const [currentWorld, setCurrentWorld] = useState('Willow Creek');
  const [homeLabel, setHomeLabel] = useState('');
  const [description, setDescription] = useState('');
  const [goals, setGoals] = useState(['']);
  const [needs, setNeeds] = useState<Record<NeedKey, number>>({ bladder: 70, hunger: 70, energy: 70, fun: 70, social: 70, hygiene: 70 });
  const [avatar, setAvatar] = useState<AvatarConfig>({ ...DEFAULT_AVATAR });

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const client = await getBrowserSupabaseClient();
        if (!client) throw new Error('Authentication is not configured.');
        const { data } = await client.auth.getSession();
        if (!data.session) {
          window.location.replace('/login?next=/onboarding');
          return;
        }
        const account = await fetchAccount();
        if (account?.onboardingComplete) {
          window.location.replace('/dashboard');
          return;
        }
        const user = data.session.user;
        const suggestedName = user.user_metadata?.full_name || user.user_metadata?.name || user.user_metadata?.display_name || user.email?.split('@')[0] || '';
        if (active) {
          setDisplayName(String(suggestedName));
          setReady(true);
        }
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : 'Your account could not be prepared.');
      }
    })();
    return () => { active = false; };
  }, []);

  const cleanGoals = useMemo(() => goals.map((goal) => goal.trim()).filter(Boolean), [goals]);

  function validate(currentStep: number) {
    if (currentStep === 0) {
      if (!displayName.trim()) return 'Tell us the name your Sim should carry.';
      if (!career.trim()) return 'Add your present career, occupation, or principal pursuit.';
      if (displayName.trim().length > 80 || career.trim().length > 120) return 'Shorten the name or career before continuing.';
    }
    if (currentStep === 1) {
      if (!cleanGoals.length) return 'Give your Sim at least one goal to steer toward.';
      if (cleanGoals.some((goal) => goal.length > 160)) return 'Each goal must be 160 characters or fewer.';
      if (NEEDS.some((need) => needs[need] < 0 || needs[need] > 100)) return 'Every starting need must sit between 0 and 100.';
    }
    if (currentStep === 2 && !isAvatarConfig(avatar)) return 'Choose a complete avatar before creating your Sim.';
    return '';
  }

  function next() {
    const message = validate(step);
    if (message) { setError(message); return; }
    setError('');
    setStep((current) => Math.min(2, current + 1));
  }

  async function createSim() {
    const message = validate(2);
    if (message) { setError(message); return; }
    setBusy(true); setError('');
    try {
      await completeOnboarding({
        displayName: displayName.trim(), career: career.trim(), goals: cleanGoals, needs, avatar,
        lifeStage, currentWorld: currentWorld.trim() || 'Willow Creek', homeLabel: homeLabel.trim(),
        description: description.trim(), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
      });
      window.location.replace('/dashboard?welcome=1');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Your Sim could not be created.');
      setBusy(false);
    }
  }

  async function signOut() {
    const client = await getBrowserSupabaseClient();
    await client?.auth.signOut();
    window.location.replace('/login');
  }

  const copy = stepCopy[step] ?? stepCopy[0]!;
  return <main className="onboarding-page">
    <aside className="onboarding-story">
      <div className="onboarding-brand"><span className="onboarding-gem" aria-hidden="true"/><div><strong>CHRIS SAVE</strong><small>Your Life. Your Sim.</small></div></div>
      <div className="onboarding-story__copy"><p>ONE PRIVATE SAVE</p><h1>Your life already has a story.<br/>Give it a face, a compass, and a place to grow.</h1><span>Google supplies identity only. Your goals, needs, and avatar remain protected by your account.</span></div>
      <div className="onboarding-trust"><ShieldCheck size={25} weight="duotone" aria-hidden="true"/><div><strong>Private by design</strong><span>No Gmail inbox, contacts, or files requested.</span></div></div>
    </aside>
    <section className="onboarding-workspace">
      <header className="onboarding-topbar">
        <nav aria-label="Onboarding progress">{stepCopy.map((item, index) => <span key={item.eyebrow} className={index <= step ? 'is-active' : ''}><b>{index < step ? <Check size={13} weight="bold"/> : index + 1}</b>{item.eyebrow}</span>)}</nav>
        <button type="button" onClick={signOut}><SignOut size={17} aria-hidden="true"/>Sign out</button>
      </header>
      <div className="onboarding-card" aria-busy={!ready || busy}>
        <div className="onboarding-heading"><p className="eyebrow">{copy.eyebrow}</p><h2>{copy.title}</h2><span>{copy.copy}</span></div>
        {!ready && !error ? <div className="onboarding-loading"><span className="auth-gem auth-gem--pulse"/>Preparing your private canvas…</div> : null}

        {ready && step === 0 ? <div className="identity-fields">
          <label className="field-large">Your name<input autoFocus autoComplete="name" maxLength={80} value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="Chris"/></label>
          <label className="field-large">Career or principal pursuit<input maxLength={120} value={career} onChange={(event) => setCareer(event.target.value)} placeholder="Teacher of Mathematics"/></label>
          <div className="onboarding-two-fields"><label>Life stage<select value={lifeStage} onChange={(event) => setLifeStage(event.target.value as OnboardingPayload['lifeStage'])}>{LIFE_STAGES.map((value) => <option key={value}>{value}</option>)}</select></label><label>Current world<input maxLength={80} value={currentWorld} onChange={(event) => setCurrentWorld(event.target.value)} /></label></div>
          <label>Home label <span className="optional">Optional</span><input maxLength={120} value={homeLabel} onChange={(event) => setHomeLabel(event.target.value)} placeholder="Streamlet Single"/></label>
          <label>What should your Sim remember about you? <span className="optional">Optional</span><textarea maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="A sentence about the season of life you are in."/></label>
        </div> : null}

        {ready && step === 1 ? <div className="compass-layout">
          <section className="goal-builder"><div className="onboarding-section-title"><span><Target size={21} weight="duotone"/></span><div><strong>Your goals</strong><small>One to five active ambitions</small></div></div>
            <div className="goal-inputs">{goals.map((goal, index) => <label key={index}><span>Goal {index + 1}</span><div><input maxLength={160} value={goal} onChange={(event) => setGoals((current) => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} placeholder={index === 0 ? 'Become an expert in my field' : 'Add another ambition'}/>{goals.length > 1 ? <button type="button" aria-label={`Remove goal ${index + 1}`} onClick={() => setGoals((current) => current.filter((_, itemIndex) => itemIndex !== index))}><Trash size={17}/></button> : null}</div></label>)}</div>
            {goals.length < 5 ? <button type="button" className="add-goal" onClick={() => setGoals((current) => [...current, ''])}><Plus size={16} weight="bold"/>Add another goal</button> : null}
          </section>
          <section className="needs-builder"><div className="onboarding-section-title"><span><Sparkle size={21} weight="duotone"/></span><div><strong>Starting needs</strong><small>0 depleted · 100 flourishing</small></div></div>
            <div className="starting-needs">{NEEDS.map((need) => <label key={need}><span><strong>{labelNeed(need)}</strong><output>{needs[need]}%</output></span><input type="range" min="0" max="100" step="5" value={needs[need]} onChange={(event) => setNeeds((current) => ({ ...current, [need]: Number(event.target.value) }))}/></label>)}</div>
          </section>
        </div> : null}

        {ready && step === 2 ? <div className="avatar-onboarding">
          <AvatarEditor value={avatar} onChange={setAvatar} name={displayName || 'Your Sim'} />
          <aside className="avatar-review"><p className="eyebrow">YOUR SAVE</p><h3>{displayName}</h3><strong>{career}</strong><div>{cleanGoals.map((goal) => <span key={goal}>{goal}</span>)}</div><p>Your chosen configuration is saved—not flattened—so every feature remains editable.</p></aside>
        </div> : null}

        {error ? <p className="onboarding-error" role="alert">{error}</p> : null}
        {ready ? <footer className="onboarding-actions">
          <button type="button" className="onboarding-back" disabled={step === 0 || busy} onClick={() => { setStep((current) => Math.max(0, current - 1)); setError(''); }}><ArrowLeft size={17} weight="bold"/>Back</button>
          {step < 2 ? <button type="button" className="onboarding-next" onClick={next}>Continue<ArrowRight size={17} weight="bold"/></button> : <button type="button" className="onboarding-next" disabled={busy} onClick={createSim}>{busy ? 'Creating your Sim…' : 'Create my Sim'}{!busy ? <Sparkle size={18} weight="fill"/> : null}</button>}
        </footer> : null}
      </div>
    </section>
  </main>;
}
