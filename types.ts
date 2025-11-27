
export interface UserStats {
  level: number;
  xp: number;
  xpToNextLevel: number;
  streak: number;
  // We now store the IDs of unlocked achievements to save space/complexity
  unlockedAchievementIds: string[]; 
  // We track raw stats to calculate progress dynamically
  lifetimeStats: LifetimeStats;
  weeklyActivity: number[]; // 7 days of activity levels (0-100)
  lastActiveDate?: string; 
  dashboardConfig: DashboardConfig; // New customization config
}

export interface DashboardConfig {
  showQuote: boolean;
  showStatsRow: boolean;
  showRankCard: boolean;
  showGraph: boolean;
  showTrophyTeaser: boolean;
  showQuickActions: boolean;
}

export interface LifetimeStats {
  recipesGenerated: number;
  workoutsCompleted: number;
  stretchesCompleted: number;
  lessonsLearned: number;
  coachInteractions: number;
  totalXPEarned: number;
  daysActive: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: 'trophy' | 'flame' | 'book' | 'sun' | 'moon' | 'dumbbell' | 'skull' | 'star' | 'crown' | 'medal' | 'bot' | 'zap' | 'brain';
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  xpReward: number;
  conditionType: keyof LifetimeStats | 'misc'; // Updated to allow misc game achievements
  targetValue: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface Recipe {
  title: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  macros: {
    protein: string;
    fat: string;
    carbs: string;
  };
  difficulty: 'Easy' | 'Medium' | 'Hard';
  prepTime: string;
}

// New Interfaces for Interactive Fitness
export interface Exercise {
  name: string;
  sets?: string;
  reps?: string;
  duration?: string; // e.g. "30s"
  instruction: string;
  type: 'warmup' | 'exercise' | 'cooldown';
}

export interface WorkoutPlan {
  title: string;
  description: string;
  duration: string;
  exercises: Exercise[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Primal';
}

export interface EveningWorkoutResponse {
  warmup: Exercise[];
  wolfPath: WorkoutPlan; // Calisthenics
  bearPath: WorkoutPlan; // Weights
  cooldown: Exercise[];
}

export interface JournalEntry {
  id: string;
  date: string; // ISO String
  title: string;
  mood: 'Fierce' | 'Focused' | 'Neutral' | 'Struggling' | 'Resting';
  reflection: string;
  nutrition: {
    protein: string;
    fat: string;
    notes: string;
  };
  goals: {
    id: string;
    text: string;
    completed: boolean;
  }[];
}

export enum AppSection {
  DASHBOARD = 'DASHBOARD',
  COACH = 'COACH',
  HISTORY = 'HISTORY',
  SCIENCE = 'SCIENCE',
  STRETCHES = 'STRETCHES',
  WORKOUTS = 'WORKOUTS',
  RECIPES = 'RECIPES',
  ACHIEVEMENTS = 'ACHIEVEMENTS',
  JOURNAL = 'JOURNAL',
  GAMES = 'GAMES',
  CLAN = 'CLAN', 
}
