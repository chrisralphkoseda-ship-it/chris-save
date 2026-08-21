import { getBrowserSupabaseClient } from './auth';

export function acceptNewerState<T extends { stateVersion?: number }>(current: T, incoming: T) {
  const currentVersion = Number(current?.stateVersion ?? 0);
  const incomingVersion = Number(incoming?.stateVersion ?? 0);
  return incomingVersion > currentVersion ? incoming : current;
}

export async function subscribeToLiveState({
  userId,
  onState
}: {
  userId: string;
  onState: (state: Record<string, any>) => void;
}) {
  const client = await getBrowserSupabaseClient();
  if (!client) return () => {};
  const channel = client
    .channel(`sim-live:${userId}`)
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'sim_current_state', filter: `user_id=eq.${userId}` },
      (event) => {
        const row = event.new as { state_json?: Record<string, any> };
        if (row?.state_json) onState(row.state_json);
      }
    );
  await channel.subscribe();
  return () => {
    void client.removeChannel(channel);
  };
}
