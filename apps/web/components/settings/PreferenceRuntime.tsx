'use client';

import { useEffect } from 'react';
import { getBrowserAccessToken } from '../../lib/auth';
import { DEFAULT_PREFERENCES, preferenceDomModel, type PreferenceRecord } from '../../lib/private-alpha';

export const PREFERENCE_EVENT = 'chris-save-preferences';

export function applyPreferenceDom(preferences: PreferenceRecord) {
  const model = preferenceDomModel(preferences, window.matchMedia('(prefers-color-scheme: dark)').matches);
  const root = document.documentElement;
  root.dataset.theme = model.theme;
  root.dataset.themeMode = model.themeMode;
  root.dataset.font = model.font;
  root.dataset.accent = model.accent;
  root.dataset.haptics = String(preferences.haptics_enabled);
  root.dataset.reduceMotion = model.reduceMotion;
  root.style.setProperty('--account-accent', model.themeColor);
  root.style.colorScheme = model.theme;
  try { window.localStorage.setItem('chris-save-appearance-v1', JSON.stringify(preferences)); } catch { /* Appearance caching is optional. */ }
}

export function PreferenceRuntime({ disabled = false }: { disabled?: boolean }) {
  useEffect(() => {
    if (disabled) return;
    let active = true;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    let current: PreferenceRecord = { ...DEFAULT_PREFERENCES };
    const apply = () => applyPreferenceDom(current);
    const receive = (event: Event) => {
      current = (event as CustomEvent<PreferenceRecord>).detail;
      apply();
    };
    window.addEventListener(PREFERENCE_EVENT, receive);
    media.addEventListener('change', apply);
    void getBrowserAccessToken().then(async (token) => {
      if (!token) return;
      const response = await fetch('/api/preferences', { cache: 'no-store', headers: { authorization: `Bearer ${token}` } });
      if (!response.ok) return;
      const body = await response.json();
      if (active && body?.preferences) { current = body.preferences; apply(); }
    });
    return () => { active = false; window.removeEventListener(PREFERENCE_EVENT, receive); media.removeEventListener('change', apply); };
  }, [disabled]);
  return null;
}
