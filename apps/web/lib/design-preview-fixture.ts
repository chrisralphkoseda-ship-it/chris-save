export const DESIGN_PREVIEW_STATE = {
  designPreview: true,
  simId: 'design-preview-sim',
  userId: 'design-preview-user',
  rulesetVersion: 'design-preview',
  stateVersion: 0,
  asOf: null,
  profile: {
    name: 'Chris',
    lifeStage: 'Young Adult',
    currentWorld: 'Willow Creek',
    homeLabel: 'Streamlet Single',
    traits: ['Genius', 'Ambitious', 'Adventurous'],
    householdFunds: 12450
  },
  dominantEmotion: 'Focused',
  needs: Object.fromEntries(
    ['bladder', 'hunger', 'energy', 'fun', 'social', 'hygiene'].map((key) => [
      key,
      { value: 80, confidence: 1, lastUpdated: null }
    ])
  ),
  activeMoodlets: [{
    id: 'design-preview-mental-workout',
    catalogueKey: 'mental_workout',
    displayName: 'Mental Workout',
    emotion: 'Focused',
    weight: 1,
    startedAt: null
  }],
  skills: {
    Logic: { level: 8, progressPercentage: 68 },
    'Research & Debate': { level: 7, progressPercentage: 60 },
    Charisma: { level: 6, progressPercentage: 52 },
    Fitness: { level: 5, progressPercentage: 45 },
    Programming: { level: 4, progressPercentage: 38 }
  },
  career: {
    canonicalTrack: null,
    canonicalLevel: null,
    displayTitle: 'Teacher of Mathematics',
    displayOrganisation: 'Rugby School Thailand',
    performance: 82,
    idealMood: 'Focused',
    dailyTask: 'Prepare Lesson'
  },
  aspiration: {
    aspiration: 'Academic',
    currentMilestoneIndex: 2,
    completedMilestones: ['Academic Orientation', 'Scholarly Aptitude'],
    progressPercentage: 50
  },
  relationships: [],
  milestones: [],
  upcoming: [
    { id: 'preview-documents', kind: 'calendar', when: 'Thu, Aug 8', title: 'Submit UCL Documents', time: 'All day' },
    { id: 'preview-study', kind: 'study', when: 'Fri, Aug 9', title: 'Study: Educational Economics', time: '7:00 PM – 9:00 PM' },
    { id: 'preview-gym', kind: 'fitness', when: 'Sat, Aug 10', title: 'Gym Session', time: '5:00 PM – 6:30 PM' },
    { id: 'preview-mentoring', kind: 'mentoring', when: 'Sun, Aug 11', title: 'Maths Mentoring Session', time: '3:00 PM – 5:00 PM' }
  ]
} as const;
