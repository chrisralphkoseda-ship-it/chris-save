const NEEDS = ['bladder', 'hunger', 'energy', 'fun', 'social', 'hygiene'] as const;

export type DashboardNeed = {
  key: typeof NEEDS[number];
  label: string;
  value: number;
  confidence: number;
};

export type DashboardViewModel = {
  stateVersion: number;
  profile: {
    name: string;
    lifeStage: string;
    currentWorld: string;
    homeLabel: string | null;
    householdFunds: number;
  };
  traits: string[];
  needs: DashboardNeed[];
  mood: {
    emotion: string;
    moodlets: Array<{ id: string; name: string; weight: number; emotion: string }>;
  };
  aspiration: null | {
    name: string;
    progressPercentage: number;
    milestone: number;
    completed: number;
  };
  skills: Array<{ name: string; level: number; progressPercentage: number }>;
  career: null | {
    title: string;
    organisation: string | null;
    performance: number | null;
    idealMood: string | null;
    dailyTask: string | null;
  };
  upcoming: Array<{ id: string; kind: string; when: string; title: string; time: string }>;
};

export function toDashboardViewModel(state: any): DashboardViewModel {
  const needs = NEEDS.map((need) => {
    const current = state?.needs?.[need];
    return {
      key: need,
      label: need.charAt(0).toUpperCase() + need.slice(1),
      value: typeof current?.value === 'number' ? Math.max(0, Math.min(100, current.value)) : 0,
      confidence: typeof current?.confidence === 'number' ? current.confidence : 0
    };
  });
  const skills = Object.entries(state?.skills ?? {})
    .map(([name, value]: [string, any]) => ({
      name,
      level: Number(value?.level ?? 0),
      progressPercentage: Number(value?.progressPercentage ?? 0)
    }))
    .sort((left, right) => right.level - left.level || right.progressPercentage - left.progressPercentage || left.name.localeCompare(right.name));

  return {
    stateVersion: Number(state?.stateVersion ?? 0),
    profile: {
      name: state?.profile?.name ?? 'Unnamed Sim',
      lifeStage: state?.profile?.lifeStage ?? 'Unknown',
      currentWorld: state?.profile?.currentWorld ?? 'Unknown',
      homeLabel: state?.profile?.homeLabel ?? null,
      householdFunds: Number(state?.profile?.householdFunds ?? 0)
    },
    traits: Array.isArray(state?.profile?.traits) ? state.profile.traits : [],
    needs,
    mood: {
      emotion: state?.dominantEmotion ?? 'Fine',
      moodlets: Array.isArray(state?.activeMoodlets)
        ? state.activeMoodlets.map((moodlet: any) => ({
            id: moodlet.id,
            name: moodlet.displayName,
            weight: Number(moodlet.weight ?? 0),
            emotion: moodlet.emotion
          }))
        : []
    },
    aspiration: state?.aspiration
      ? {
          name: state.aspiration.aspiration,
          progressPercentage: Number(state.aspiration.progressPercentage ?? 0),
          milestone: Number(state.aspiration.currentMilestoneIndex ?? 0),
          completed: Array.isArray(state.aspiration.completedMilestones) ? state.aspiration.completedMilestones.length : 0
        }
      : null,
    skills,
    career: state?.career
      ? {
          title: state.career.displayTitle,
          organisation: state.career.displayOrganisation ?? null,
          performance: typeof state.career.performance === 'number' ? state.career.performance : null,
          idealMood: state.career.idealMood ?? null,
          dailyTask: state.career.dailyTask ?? null
        }
      : null,
    upcoming: Array.isArray(state?.upcoming)
      ? state.upcoming.map((item: any) => ({
          id: String(item.id),
          kind: String(item.kind ?? 'calendar'),
          when: String(item.when ?? ''),
          title: String(item.title ?? ''),
          time: String(item.time ?? '')
        }))
      : []
  };
}
