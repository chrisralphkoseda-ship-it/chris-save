// The Edge-compatible domain is canonical. This package entrypoint deliberately
// re-exports that exact source so Node/web tooling cannot drift from deployed
// command and state schemas.
export * from '../../../supabase/functions/_shared/domain/index.ts';
