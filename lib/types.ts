export type Level = 'free' | 'premium' | 'pro';

interface LevelConfig {
  valueSearchLimit: number;
  multiDomains: boolean;
  fullCareerPaths: boolean;
  advancedAIInsights?: boolean;
  mentorMatching?: boolean;
}

export const LEVEL_CONFIG: Record<Level, LevelConfig> = {
  free: {
    valueSearchLimit: 3,
    multiDomains: false,
    fullCareerPaths: false,
  },
  premium: {
    valueSearchLimit: Infinity,
    multiDomains: true,
    fullCareerPaths: true,
  },
  pro: {
    valueSearchLimit: Infinity,
    multiDomains: true,
    fullCareerPaths: true,
    advancedAIInsights: true,
    mentorMatching: true,
  },
};

const LEVEL_RANK: Record<Level, number> = {
  free: 1,
  premium: 2,
  pro: 3,
};

const hasMinimumLevel = (current: Level, required: Level): boolean =>
  LEVEL_RANK[current] >= LEVEL_RANK[required];