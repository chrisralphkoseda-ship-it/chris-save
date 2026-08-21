export function playSuccessHaptic() {
  if (typeof document === 'undefined' || typeof navigator === 'undefined') return false;
  if (document.documentElement.dataset.haptics !== 'true' || document.visibilityState !== 'visible') return false;
  if (typeof navigator.vibrate !== 'function') return false;
  try { return navigator.vibrate(18); }
  catch { return false; }
}
