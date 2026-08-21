export const DESIGN_PREVIEW_WRITE_MESSAGE = 'Preview only — sign in for live writes.';

export function isDesignPreviewEnabled(value = process.env.NEXT_PUBLIC_CHRIS_SAVE_DESIGN_PREVIEW) {
  return value === '1';
}
