const value = (name: string, fallback: string) => {
  const candidate = process.env[name]?.trim();
  return candidate || fallback;
};

// Supabase publishable keys are designed for browser distribution. RLS remains
// the authorization boundary; service-role credentials never enter this app.
export const PUBLIC_SUPABASE_URL = value(
  'NEXT_PUBLIC_SUPABASE_URL',
  'https://qibnsftdypposnjfqtpu.supabase.co'
);
export const PUBLIC_SUPABASE_PUBLISHABLE_KEY = value(
  'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
  'sb_publishable_YfF0GBTzQkCAb4_EOLc-uQ_oHfTx3xJ'
);
export const PUBLIC_MCP_SERVER_URL = value(
  'NEXT_PUBLIC_MCP_SERVER_URL',
  'https://chris-save-mcp.vercel.app/mcp'
);
export const PUBLIC_CHATGPT_APPS_URL = 'https://chatgpt.com/plugins';
export const PUBLIC_BUILD_SHA = value(
  'NEXT_PUBLIC_BUILD_SHA',
  process.env.VERCEL_GIT_COMMIT_SHA?.trim() || 'development'
);
