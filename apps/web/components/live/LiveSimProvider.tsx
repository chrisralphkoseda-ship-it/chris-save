'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DEMO_ACCOUNT, fetchAccount, type AccountEnvelope } from '../../lib/account';
import { fetchLiveSim } from '../../lib/api';
import { getBrowserSupabaseClient, safeAuthDestination } from '../../lib/auth';
import { acceptNewerState, subscribeToLiveState } from '../../lib/realtime';
import { DESIGN_PREVIEW_STATE } from '../../lib/design-preview-fixture';

export type LiveSimStatus = 'connecting' | 'live' | 'preview' | 'empty' | 'error';

type LiveSimContextValue = {
  state: any | null;
  status: LiveSimStatus;
  syncedAt: string | null;
  designPreview: boolean;
  account: AccountEnvelope | null;
  refreshAccount: () => Promise<AccountEnvelope | null>;
};

const LiveSimContext = createContext<LiveSimContextValue | null>(null);

export function LiveSimProvider({ children, designPreview = false }: { children: ReactNode; designPreview?: boolean }) {
  const [state, setState] = useState<any | null>(() => designPreview ? DESIGN_PREVIEW_STATE : null);
  const [status, setStatus] = useState<LiveSimStatus>(() => designPreview ? 'preview' : 'connecting');
  const [syncedAt, setSyncedAt] = useState<string | null>(null);
  const [account, setAccount] = useState<AccountEnvelope | null>(() => designPreview ? DEMO_ACCOUNT : null);

  const refreshAccount = useCallback(async () => {
    if (designPreview) return DEMO_ACCOUNT;
    const next = await fetchAccount();
    setAccount(next);
    return next;
  }, [designPreview]);

  useEffect(() => {
    if (designPreview) {
      setState(DESIGN_PREVIEW_STATE);
      setStatus('preview');
      setSyncedAt(null);
      setAccount(DEMO_ACCOUNT);
      return;
    }

    let disposed = false;
    let unsubscribe = () => {};

    void (async () => {
      const client = await getBrowserSupabaseClient();
      if (!client) throw new Error('Authentication is not configured.');
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      if (!data.session) {
        if (disposed) return;
        setStatus('empty');
        const current = safeAuthDestination(`${window.location.pathname}${window.location.search}`);
        window.location.replace(`/login?next=${encodeURIComponent(current)}`);
        return;
      }

      const [nextAccount, envelope] = await Promise.all([fetchAccount(), fetchLiveSim()]);
      if (disposed) return;
      setAccount(nextAccount);
      if (nextAccount && !nextAccount.onboardingComplete) {
        window.location.replace('/onboarding');
        return;
      }
      if (!envelope) {
        setStatus('empty');
        return;
      }

      setState(envelope.state);
      setSyncedAt(envelope.updatedAt ?? envelope.state?.asOf ?? null);
      setStatus('live');

      unsubscribe = await subscribeToLiveState({
        userId: envelope.state.userId,
        onState: (incoming) => {
          setState((current: any) => {
            const accepted = current ? acceptNewerState(current, incoming) : incoming;
            if (accepted === incoming) setSyncedAt(incoming?.asOf ?? new Date().toISOString());
            return accepted;
          });
        }
      });
    })().catch(() => {
      if (!disposed) setStatus('error');
    });

    return () => {
      disposed = true;
      unsubscribe();
    };
  }, [designPreview]);

  const value = useMemo(() => ({ state, status, syncedAt, designPreview, account, refreshAccount }), [state, status, syncedAt, designPreview, account, refreshAccount]);
  return <LiveSimContext.Provider value={value}>{children}</LiveSimContext.Provider>;
}

export function useLiveSim() {
  const value = useContext(LiveSimContext);
  if (!value) throw new Error('useLiveSim must be used inside LiveSimProvider');
  return value;
}
