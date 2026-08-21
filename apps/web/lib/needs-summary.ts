import type { DashboardNeed } from './view-model';

export function areNeedsAllGood(needs: DashboardNeed[]) {
  return needs.length > 0 && needs.every((need) => need.value >= 60);
}
