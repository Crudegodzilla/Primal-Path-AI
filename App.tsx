
import React, { useState, useEffect, useMemo } from 'react';
import { 
  AppSection, 
  UserStats, 
  Recipe,
  Achievement,
  LifetimeStats,
  DashboardConfig,
  WorkoutPlan,
  EveningWorkoutResponse
} from './types';
import { 
  LayoutDashboard, 
  Bot, 
  History, 
  FlaskConical, 
  Dumbbell, 
  UtensilsCrossed, 
  Menu, 
  X, 
  ChevronRight, 
  Flame, 
  TrendingUp, 
  Sun, 
  Moon, 
  Trophy, 
  BarChart2, 
  Lock, 
  Award, 
  Quote, 
  Beef, 
  Skull, 
  Medal, 
  Star, 
  Crown,
  BookOpen,
  Brain,
  PawPrint,
  Target, 
  Swords, 
  Zap, 
  Settings, 
  Layout, 
  Eye, 
  EyeOff, 
  ToggleLeft, 
  ToggleRight, 
  NotebookPen,
  AlertOctagon,
  Trash2,
  ChevronsUp,
  Gamepad2,
  Key,
  Users
} from './components/Icons';
import { RecipeCard } from './components/RecipeCard';
import { ChatInterface } from './components/ChatInterface';
import { Journal } from './components/Journal';
import { PrimalGames } from './components/PrimalGames';
import { ClanLeaderboard } from './components/ClanLeaderboard';
import { ActiveWorkout } from './components/ActiveWorkout';
import { 
  generateLesson, 
  generateEveningWorkout, 
  generateMorningStretches, 
  generateRecipe, 
  generateInspirationalQuote
} from './services/geminiService';
import { MASTER_ACHIEVEMENTS } from './achievements';
import ReactMarkdown from 'react-markdown';

const INITIAL_LIFETIME_STATS: LifetimeStats = {
  recipesGenerated: 0,
  workoutsCompleted: 0,
  stretchesCompleted: 0,
  lessonsLearned: 0,
  coachInteractions: 0,
  totalXPEarned: 0,
  daysActive: 1,
};

const INITIAL_DASHBOARD_CONFIG: DashboardConfig = {
  showQuote: true,
  showStatsRow: true,
  showRankCard: true,
  showGraph: true,
  showTrophyTeaser: true,
  showQuickActions: true,
};

const INITIAL_STATS: UserStats = {
  level: 1,
  xp: 0,
  xpToNextLevel: 100,
  streak: 1,
  unlockedAchievementIds: [],
  lifetimeStats: INITIAL_LIFETIME_STATS,
  weeklyActivity: [0, 0, 0, 0, 0, 0, 0],
  lastActiveDate: new Date().toDateString(),
  dashboardConfig: INITIAL_DASHBOARD_CONFIG,
};

// --- COMPONENTS ---

const ContentSection: React.FC<{
  title: string;
  icon: React.ReactNode;
  content: string | null;
  loading: boolean;
  onRefresh: () => void;
  actionLabel: string;
  level: number;
}> = ({ title, icon, content, loading, onRefresh, actionLabel, level }) => (
  <div className="flex flex-col h-full max-w-4xl mx-auto w-full animate-in fade-in duration-500">
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
        <span className="text-rose-500">{icon}</span>
        {title}
      </h2>
      <button
        onClick={onRefresh}
        disabled={loading}
        className="text-sm bg-slate-800 hover:bg-slate-700 text-rose-400 px-4 py-2 rounded-lg border border-slate-700 transition-all flex items-center gap-2 shadow-lg hover:shadow-rose-900/20"
      >
        {loading ? 'Consulting the Ancestors...' : actionLabel}
      </button>
    </div>
    
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 md:p-8 flex-1 overflow-y-auto shadow-inner relative">
      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-4 bg-slate-800 rounded w-3/4"></div>
          <div className="h-4 bg-slate-800 rounded w-full"></div>
          <div className="h-4 bg-slate-800 rounded w-5/6"></div>
          <div className="h-4 bg-slate-800 rounded w-4/6"></div>
          <p className="text-xs text-rose-500/50 pt-4 font-mono text-center">Channeling primal knowledge...</p>
        </div>
      ) : content ? (
        <article className="prose prose-invert prose-rose max-w-none">
          <div className="mb-4 text-xs text-slate-500 uppercase tracking-widest font-semibold border-b border-slate-800 pb-2">
            Adapted for Level {level}
          </div>
          <ReactMarkdown>{content}</ReactMarkdown>
        </article>
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-slate-500">
          <Brain className="w-16 h-16 mb-4 opacity-10 text-rose-500" />
          <p className="text-lg">The archives are closed.</p>
          <p className="text-sm opacity-50">Initialize learning module to proceed.</p>
        </div>
      )}
    </div>
  </div>
);

const ActivityGraph: React.FC<{ data: number[] }> = ({ data }) => {
  const max = Math.max(...data, 100);
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const today = new Date().getDay();
  const currentDayIndex = today === 0 ? 6 : today - 1;

  return (
    <div className="flex items-end justify-between h-32 gap-2 mt-4">
      {data.map((value, i) => {
        const isToday = i === currentDayIndex;
        return (
          <div key={i} className="flex flex-col items-center gap-2 flex-1 h-full justify-end group">
            <div 
              className={`w-full rounded-t-sm transition-all relative ${
                isToday ? 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.4)]' : 'bg-slate-800 group-hover:bg-rose-500/50'
              }`}
              style={{ height: `${Math.max((value / max) * 100, 4)}%` }} 
            >
               <div className={`opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 ${isToday ? 'bg-rose-500' : 'bg-slate-700'} text-white text-xs py-1 px-2 rounded pointer-events-none transition-opacity whitespace-nowrap z-10`}>
                 {value} Volume
               </div>
            </div>
            <span className={`text-xs font-mono ${isToday ? 'text-rose-400 font-bold' : 'text-slate-500'}`}>
              {days[i]}
            </span>
          </div>
        );
      })}
    </div>
  );
};

// NEW: Detailed Achievement Card for the Trophy Room
const TrophyCard: React.FC<{ achievement: Achievement, unlocked: boolean, progress: number }> = ({ achievement, unlocked, progress }) => {
  const IconMap: any = { trophy: Trophy, flame: Flame, book: BookOpen, sun: Sun, moon: Moon, dumbbell: Dumbbell, skull: Skull, medal: Medal, star: Star, crown: Crown, bot: Bot, zap: Zap, brain: Brain };
  const IconComp = IconMap[achievement.icon] || Trophy;

  const tierColor = 
    achievement.tier === 'platinum' ? 'text-cyan-400 shadow-cyan-900/20' :
    achievement.tier === 'gold' ? 'text-yellow-400 shadow-yellow-900/20' :
    achievement.tier === 'silver' ? 'text-slate-300 shadow-slate-900/20' :
    'text-orange-700 shadow-orange-900/20'; // Bronze

  const tierBg = 
    achievement.tier === 'platinum' ? 'bg-cyan-900/20 border-cyan-800' :
    achievement.tier === 'gold' ? 'bg-yellow-900/20 border-yellow-800' :
    achievement.tier === 'silver' ? 'bg-slate-800 border-slate-700' :
    'bg-orange-900/10 border-orange-900/30'; 

  const percent = Math.min(100, Math.floor((progress / achievement.targetValue) * 100));

  return (
    <div className={`relative p-4 rounded-xl border ${unlocked ? tierBg : 'bg-slate-900/50 border-slate-800'} transition-all group overflow-hidden`}>
      {unlocked && (
        <div className={`absolute top-0 right-0 p-1 px-2 rounded-bl-lg text-[10px] font-bold uppercase tracking-wider ${
          achievement.tier === 'platinum' ? 'bg-cyan-500 text-slate-900' :
          achievement.tier === 'gold' ? 'bg-yellow-500 text-slate-900' :
          achievement.tier === 'silver' ? 'bg-slate-400 text-slate-900' :
          'bg-orange-700 text-orange-100'
        }`}>
          {achievement.tier}
        </div>
      )}
      
      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-full ${unlocked ? 'bg-slate-900' : 'bg-slate-800 opacity-20'} ${unlocked ? tierColor : 'text-slate-500'}`}>
          <IconComp className="w-8 h-8" />
        </div>
        <div className="flex-1">
          <h3 className={`font-bold ${unlocked ? 'text-slate-100' : 'text-slate-500'}`}>{achievement.title}</h3>
          <p className="text-xs text-slate-500 mt-1">{achievement.description}</p>
          
          {achievement.conditionType !== 'misc' && (
            <div className="mt-4">
               <div className="flex justify-between text-xs mb-1 font-mono text-slate-400">
                 <span>{unlocked ? 'COMPLETED' : 'PROGRESS'}</span>
                 <span>{progress} / {achievement.targetValue}</span>
               </div>
               <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                 <div 
                   className={`h-full transition-all duration-1000 ${unlocked ? 'bg-green-500' : 'bg-rose-600'}`}
                   style={{ width: `${percent}%` }}
                 />
               </div>
            </div>
          )}
          
          {unlocked && (
             <div className="mt-2 text-xs text-rose-400 font-mono flex items-center gap-1">
               <span className="text-yellow-500">+{achievement.xpReward} XP</span> EARNED
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- LOGIC HELPERS ---

const processDailyUpdates = (stats: UserStats): UserStats => {
  const now = new Date();
  // Normalize today to midnight for accurate day comparison
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  // Normalize last active to midnight
  const lastActiveDateStr = stats.lastActiveDate || new Date(0).toDateString();
  const lastActiveParsed = new Date(lastActiveDateStr);
  const lastActive = new Date(lastActiveParsed.getFullYear(), lastActiveParsed.getMonth(), lastActiveParsed.getDate());

  const diffTime = today.getTime() - lastActive.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return stats; // Already up to date for today

  // LOGIC: Daily Update Required
  
  let newStreak = stats.streak;
  let xpBonus = 0;

  if (diffDays === 1) {
    // Consecutive day login
    newStreak += 1;
    // XP Reward: 50 base + 10 per streak day (capped at 200 bonus)
    xpBonus = 50 + Math.min(newStreak * 10, 200); 
  } else {
    // Streak broken
    newStreak = 1;
    xpBonus = 25; // Pity XP for coming back
  }

  // Update Lifetime Days Active
  const newLifetime = { ...stats.lifetimeStats };
  newLifetime.daysActive = (newLifetime.daysActive || 0) + 1;
  newLifetime.totalXPEarned += xpBonus;

  // Weekly Graph Reset logic
  let newActivity = [...stats.weeklyActivity];
  const dayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1; 

  if (dayIndex === 0) {
    // It's Monday, reset the week
    newActivity = [0, 0, 0, 0, 0, 0, 0];
  } else if (diffDays > 6) {
    // Been gone a week+, clear graph
    newActivity = [0, 0, 0, 0, 0, 0, 0];
  } else {
    // Clear today's slot just in case
    newActivity[dayIndex] = 0;
  }

  // Apply XP
  let newXP = stats.xp + xpBonus;
  let newLevel = stats.level;
  let newNext = stats.xpToNextLevel;

  if (newXP >= newNext) {
      newXP -= newNext;
      newLevel += 1;
      newNext = Math.floor(newNext * 1.1) + 50; 
  }

  return {
    ...stats,
    level: newLevel,
    xp: newXP,
    xpToNextLevel: newNext,
    streak: newStreak,
    lastActiveDate: today.toDateString(),
    weeklyActivity: newActivity,
    lifetimeStats: newLifetime
  };
};

const getTrainingStatus = (activity: number[], streak: number) => {
  const totalVolume = activity.reduce((a, b) => a + b, 0);
  if (totalVolume > 400) return { label: 'Overreaching', color: 'text-orange-500', bgColor: 'bg-orange-500/10', description: 'High Strain', advice: 'Your volume is extremely high. The central nervous system needs recovery. Prioritize sleep, salt, and fat today. Limit intensity.' };
  if (streak > 3 && totalVolume > 150) return { label: 'Peak', color: 'text-rose-500', bgColor: 'bg-rose-500/10', description: 'Primal State', advice: 'You are in the zone. Intensity is consistent and your streak is solid. This is where gains are made. Keep hunting.' };
  if (totalVolume > 15) return { label: 'Active', color: 'text-green-500', bgColor: 'bg-green-500/10', description: 'Maintenance', advice: 'Good consistency. You are keeping the metabolic fires burning. Consider pushing the intensity slightly on your next session.' };
  return { label: 'Resting', color: 'text-blue-500', bgColor: 'bg-blue-500/10', description: 'Recovery Mode', advice: 'Activity is low. If this is a planned rest period, enjoy it. If not, it is time to wake up the beast. Movement is life.' };
};

const getRankDetails = (level: number) => {
  // Levels 1-3: Cub
  if (level <= 3) return { 
    current: "Cub", 
    next: "Hunter", 
    levelForNext: 4, 
    Icon: PawPrint,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    description: "Learning the ways of the wild."
  };
  // Levels 4-7: Hunter
  if (level <= 7) return { 
    current: "Hunter", 
    next: "Primal Beast", 
    levelForNext: 8, 
    Icon: Target,
    color: "text-orange-400",
    bg: "bg-orange-500/10",
    description: "Mastering the hunt and nutrition."
  };
  // Levels 8-14: Primal Beast
  if (level <= 14) return { 
    current: "Primal Beast", 
    next: "Apex Predator", 
    levelForNext: 15, 
    Icon: Crown,
    color: "text-rose-500",
    bg: "bg-rose-500/10",
    description: "Peak physical and metabolic efficiency."
  };
  // Levels 15-29: Apex Predator
  if (level <= 29) return { 
    current: "Apex Predator", 
    next: "Ancestral God", 
    levelForNext: 30, 
    Icon: Swords,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
    description: "Dominating the food chain."
  };
  // Level 30+: Ancestral God
  return { 
    current: "Ancestral God", 
    next: "Maximum Rank", 
    levelForNext: 9999, 
    Icon: Zap,
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
    description: "Transcended beyond modern limits."
  };
};

export default function App() {
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('primal_stats');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Migrations & Safety Checks
        if (!parsed.unlockedAchievementIds) parsed.unlockedAchievementIds = [];
        if (!parsed.lifetimeStats) parsed.lifetimeStats = INITIAL_LIFETIME_STATS;
        if (!parsed.weeklyActivity) parsed.weeklyActivity = INITIAL_STATS.weeklyActivity;
        if (!parsed.lastActiveDate) parsed.lastActiveDate = new Date().toDateString();
        if (!parsed.dashboardConfig) parsed.dashboardConfig = INITIAL_DASHBOARD_CONFIG;

        // XP Curve Migration: If XP requirement is absurdly high from previous algo, reset it
        if (parsed.xpToNextLevel > 20000 && parsed.level < 20) {
          parsed.xpToNextLevel = (parsed.level + 1) * 150;
        }
        
        return processDailyUpdates(parsed);
      } catch (e) {
        return INITIAL_STATS;
      }
    }
    return INITIAL_STATS;
  });

  const [activeSection, setActiveSection] = useState<AppSection>(AppSection.DASHBOARD);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dailyQuote, setDailyQuote] = useState<string | null>(null);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [customizeModalOpen, setCustomizeModalOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date().toLocaleDateString());
  const [newUnlock, setNewUnlock] = useState<Achievement | null>(null);
  const [showRankUp, setShowRankUp] = useState<{old: string, new: string} | null>(null);
  const [showLevelUp, setShowLevelUp] = useState<number | null>(null); 
  const [resetKey, setResetKey] = useState(0); 

  // API Key UI State
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);
  const [tempApiKey, setTempApiKey] = useState('');

  // Content States
  const [historyContent, setHistoryContent] = useState<string | null>(null);
  const [scienceContent, setScienceContent] = useState<string | null>(null);
  
  // NEW: Workout Data States
  const [workoutData, setWorkoutData] = useState<EveningWorkoutResponse | null>(null);
  const [stretchData, setStretchData] = useState<WorkoutPlan | null>(null);
  
  const [currentRecipe, setCurrentRecipe] = useState<Recipe | null>(null);
  const [recipeError, setRecipeError] = useState<string | null>(null);
  
  const [loadingContent, setLoadingContent] = useState({
    history: false,
    science: false,
    workout: false,
    stretches: false,
    recipe: false
  });

  const trainingStatus = getTrainingStatus(stats.weeklyActivity, stats.streak);
  const rankDetails = getRankDetails(stats.level);
  
  // Calculate if dashboard is empty
  const isDashboardEmpty = Object.values(stats.dashboardConfig).every(val => val === false);

  // --- CORE: Check Achievements ---
  const checkAchievements = (currentStats: UserStats): UserStats => {
    let updatedStats = { ...currentStats };
    let newlyUnlocked: Achievement | null = null;

    MASTER_ACHIEVEMENTS.forEach(achievement => {
      const isUnlocked = updatedStats.unlockedAchievementIds.includes(achievement.id);
      if (isUnlocked) return;

      if (achievement.conditionType === 'misc') return;

      const currentValue = updatedStats.lifetimeStats[achievement.conditionType];
      if (currentValue >= achievement.targetValue) {
        updatedStats.unlockedAchievementIds = [...updatedStats.unlockedAchievementIds, achievement.id];
        updatedStats.xp += achievement.xpReward;
        updatedStats.lifetimeStats.totalXPEarned += achievement.xpReward;
        newlyUnlocked = achievement;
      }
    });

    if (newlyUnlocked) {
      setNewUnlock(newlyUnlocked);
      setTimeout(() => setNewUnlock(null), 5000); // Hide after 5s
    }

    return updatedStats;
  };

  // --- EFFECT: Day Watcher ---
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().toLocaleDateString();
      if (now !== currentDate) {
        setCurrentDate(now);
        setStats(prev => {
          const processed = processDailyUpdates(prev);
          return checkAchievements(processed);
        });
      }
    }, 60000);
    return () => clearInterval(timer);
  }, [currentDate]);

  // --- EFFECT: Persist ---
  useEffect(() => {
    localStorage.setItem('primal_stats', JSON.stringify(stats));
  }, [stats]);

  // --- EFFECT: Daily Quote ---
  useEffect(() => {
    const fetchQuote = async () => {
      const today = new Date().toDateString();
      const savedQuoteData = localStorage.getItem('primal_daily_quote');
      if (savedQuoteData) {
        const { date, text } = JSON.parse(savedQuoteData);
        if (date === today) {
          setDailyQuote(text);
          return;
        }
      }
      const newQuote = await generateInspirationalQuote();
      setDailyQuote(newQuote);
      localStorage.setItem('primal_daily_quote', JSON.stringify({ date: today, text: newQuote }));
    };
    fetchQuote();
  }, [currentDate, resetKey]); 

  // --- API Key Handlers ---
  const handleOpenApiKeyModal = () => {
    setTempApiKey(localStorage.getItem('primal_api_key') || '');
    setApiKeyModalOpen(true);
  };

  const handleSaveApiKey = () => {
    if (tempApiKey.trim()) {
      localStorage.setItem('primal_api_key', tempApiKey.trim());
    } else {
      localStorage.removeItem('primal_api_key');
    }
    setApiKeyModalOpen(false);
    // Refresh quote to test key
    setDailyQuote(null);
  };

  const updateStats = (
    activityAmount: number, 
    xpAmount: number, 
    statUpdates: Partial<LifetimeStats>,
    actionLabel: string = 'Primal Action'
  ) => {
    setStats(prev => {
      const today = new Date().getDay();
      const dayIndex = today === 0 ? 6 : today - 1;
      const newActivity = [...prev.weeklyActivity];
      newActivity[dayIndex] = Math.min(newActivity[dayIndex] + activityAmount, 200);

      const newLifetime = { ...prev.lifetimeStats, ...statUpdates };
      newLifetime.totalXPEarned += xpAmount;

      let newXP = prev.xp + xpAmount;
      let newLevel = prev.level;
      let newNext = prev.xpToNextLevel;
      
      const oldRankName = getRankDetails(prev.level).current;
      
      if (newXP >= prev.xpToNextLevel) {
        newXP -= prev.xpToNextLevel;
        newLevel += 1;
        newNext = Math.floor(newNext * 1.1) + 50; 
      }

      const newRankName = getRankDetails(newLevel).current;
      if (newRankName !== oldRankName) {
        setShowRankUp({ old: oldRankName, new: newRankName });
      } else if (newLevel > prev.level) {
        setShowLevelUp(newLevel);
        setTimeout(() => setShowLevelUp(null), 4000); 
      }

      const tempStats = {
        ...prev,
        level: newLevel,
        xp: newXP,
        xpToNextLevel: newNext,
        weeklyActivity: newActivity,
        lifetimeStats: newLifetime
      };

      return checkAchievements(tempStats);
    });
  };

  const handleGameInteraction = (xp: number, label: string) => {
    updateStats(2, xp, {}, label);
    
    setStats(prev => {
       const unlocked = [...prev.unlockedAchievementIds];
       let newlyUnlocked: Achievement | null = null;
       
       if (label === 'Reflex Test' && !unlocked.includes('game_reflex_1')) {
         unlocked.push('game_reflex_1');
         newlyUnlocked = MASTER_ACHIEVEMENTS.find(a => a.id === 'game_reflex_1') || null;
       }
       
       if (label === 'Memory Solved' && !unlocked.includes('game_memory_1')) {
         unlocked.push('game_memory_1');
         newlyUnlocked = MASTER_ACHIEVEMENTS.find(a => a.id === 'game_memory_1') || null;
       }
       
       if (newlyUnlocked) {
         setNewUnlock(newlyUnlocked);
         setTimeout(() => setNewUnlock(null), 5000);
         return {
           ...prev,
           unlockedAchievementIds: unlocked,
           xp: prev.xp + (newlyUnlocked.xpReward || 0)
         }
       }
       
       return prev;
    });
  };
  
  const toggleWidget = (key: keyof DashboardConfig) => {
    setStats(prev => ({
      ...prev,
      dashboardConfig: {
        ...prev.dashboardConfig,
        [key]: !prev.dashboardConfig[key]
      }
    }));
  };

  const handleJournalInteraction = (xp: number) => {
    updateStats(5, xp, { daysActive: (stats.lifetimeStats.daysActive || 0) }, 'Journal Logged');
  };

  const handleFactoryReset = () => {
    localStorage.removeItem('primal_stats');
    localStorage.removeItem('primal_chat_history');
    localStorage.removeItem('primal_journal_entries');
    localStorage.removeItem('primal_daily_quote');
    localStorage.removeItem('primal_api_key'); // Also clear Key on factory reset
    
    setHistoryContent(null);
    setScienceContent(null);
    setWorkoutData(null);
    setStretchData(null);
    setCurrentRecipe(null);
    setDailyQuote(null); 
    
    setStats({
      ...INITIAL_STATS,
      lastActiveDate: new Date().toDateString()
    });

    setResetKey(prev => prev + 1);
    
    setResetConfirmOpen(false);
    setCustomizeModalOpen(false);
    setActiveSection(AppSection.DASHBOARD);
  };

  // --- HANDLERS ---
  const handleGenerateHistory = async () => {
    setLoadingContent(p => ({ ...p, history: true }));
    const text = await generateLesson('HISTORY', stats);
    setHistoryContent(text);
    setLoadingContent(p => ({ ...p, history: false }));
    updateStats(10, 15, { lessonsLearned: (stats.lifetimeStats.lessonsLearned || 0) + 1 }, 'Wisdom Gained');
  };

  const handleGenerateScience = async () => {
    setLoadingContent(p => ({ ...p, science: true }));
    const text = await generateLesson('SCIENCE', stats);
    setScienceContent(text);
    setLoadingContent(p => ({ ...p, science: false }));
    updateStats(10, 20, { lessonsLearned: (stats.lifetimeStats.lessonsLearned || 0) + 1 }, 'Science Gained');
  };

  const handleGenerateWorkout = async () => {
    setLoadingContent(p => ({ ...p, workout: true }));
    try {
        const data = await generateEveningWorkout(stats);
        setWorkoutData(data);
        updateStats(5, 10, {}, 'Workout Initiated');
    } catch (e) {
        console.error(e);
    } finally {
        setLoadingContent(p => ({ ...p, workout: false }));
    }
  };

  const handleWorkoutComplete = () => {
    updateStats(40, 50, { workoutsCompleted: (stats.lifetimeStats.workoutsCompleted || 0) + 1 }, 'Hunt Completed');
  };

  const handleGenerateStretches = async () => {
    setLoadingContent(p => ({ ...p, stretches: true }));
    try {
        const data = await generateMorningStretches(stats);
        setStretchData(data);
        updateStats(5, 10, {}, 'Mobility Started');
    } catch (e) {
        console.error(e);
    } finally {
        setLoadingContent(p => ({ ...p, stretches: false }));
    }
  };
  
  const handleStretchesComplete = () => {
    updateStats(20, 25, { stretchesCompleted: (stats.lifetimeStats.stretchesCompleted || 0) + 1 }, 'Stretches Done');
  };
  
  const handleExerciseComplete = () => {
    updateStats(2, 5, {}, 'Rep Completed');
  };

  const handleGenerateRecipe = async () => {
    setRecipeError(null);
    setLoadingContent(p => ({ ...p, recipe: true }));
    try {
      const recipe = await generateRecipe(stats);
      setCurrentRecipe(recipe);
      updateStats(5, 10, { recipesGenerated: (stats.lifetimeStats.recipesGenerated || 0) + 1 }, 'Feast Prepared');
    } catch (e: any) {
      console.error(e);
      setRecipeError(e.message || "The hunt failed.");
    } finally {
      setLoadingContent(p => ({ ...p, recipe: false }));
    }
  };

  const handleCoachInteraction = (xp: number) => {
    updateStats(2, xp, { coachInteractions: (stats.lifetimeStats.coachInteractions || 0) + 1 }, 'Pack Talk');
  };

  const NavItem = ({ section, icon, label }: { section: AppSection, icon: React.ReactNode, label: string }) => (
    <button
      onClick={() => {
        setActiveSection(section);
        setMobileMenuOpen(false);
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
        activeSection === section 
          ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/20' 
          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
      }`}
    >
      {icon}
      <span className="font-medium text-sm">{label}</span>
      {activeSection === section && <ChevronRight className="w-4 h-4 ml-auto opacity-50" />}
    </button>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-100 font-sans relative">

      {/* --- LEVEL UP OVERLAY --- */}
      {showLevelUp && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in zoom-in duration-300" onClick={() => setShowLevelUp(null)}>
          <div className="bg-gradient-to-t from-rose-900 to-slate-900 border border-rose-500 rounded-full p-12 text-center shadow-[0_0_100px_rgba(244,63,94,0.5)] relative overflow-hidden group cursor-pointer">
             <div className="absolute inset-0 bg-[radial-gradient(circle,_var(--tw-gradient-stops))] from-rose-500/20 to-transparent animate-pulse"></div>
             <ChevronsUp className="w-24 h-24 text-rose-500 mx-auto mb-2 animate-bounce" />
             <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-1">Level Up!</h2>
             <p className="text-rose-200 font-mono text-xl">Level {showLevelUp}</p>
             <p className="text-xs text-rose-400/60 mt-4 uppercase tracking-widest">Click to continue</p>
          </div>
        </div>
      )}

      {/* Rank Up Modal */}
      {showRankUp && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 border-2 border-yellow-500 rounded-2xl max-w-sm w-full shadow-[0_0_50px_rgba(234,179,8,0.4)] p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
            <Crown className="w-20 h-20 text-yellow-500 mx-auto mb-6 animate-bounce shadow-yellow-500 drop-shadow-[0_0_15px_rgba(234,179,8,0.8)]" />
            <h2 className="text-3xl font-bold text-white mb-2 uppercase tracking-widest">Rank Up!</h2>
            <div className="flex items-center justify-center gap-3 text-slate-400 mb-6 text-sm">
              <span>{showRankUp.old}</span>
              <ChevronRight className="w-4 h-4" />
              <span className="text-yellow-400 font-bold text-lg">{showRankUp.new}</span>
            </div>
            <p className="text-slate-300 mb-8">You have proven your worth to the pack. A new era of strength begins.</p>
            <button 
              onClick={() => setShowRankUp(null)}
              className="w-full py-4 bg-yellow-600 hover:bg-yellow-500 text-slate-900 font-bold rounded-xl transition-all shadow-lg hover:shadow-yellow-500/50 uppercase tracking-widest"
            >
              Claim Rank
            </button>
          </div>
        </div>
      )}

      {/* API Key Modal */}
      {apiKeyModalOpen && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full shadow-2xl p-6 relative">
             <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <Key className="w-6 h-6 text-yellow-500" />
                  <h3 className="text-xl font-bold text-white">Gemini API Key</h3>
                </div>
                <button onClick={() => setApiKeyModalOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
             </div>
             
             <p className="text-sm text-slate-400 mb-4">
               To use the AI features outside of the development environment, you must provide your own Google Gemini API key. The key is stored locally in your browser.
             </p>

             <input 
               type="password"
               placeholder="Paste API Key here..."
               value={tempApiKey}
               onChange={(e) => setTempApiKey(e.target.value)}
               className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 mb-6 focus:border-yellow-500 focus:outline-none"
             />
             
             <div className="flex gap-3">
               <button 
                 onClick={() => setApiKeyModalOpen(false)}
                 className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition-colors"
               >
                 Cancel
               </button>
               <button 
                 onClick={handleSaveApiKey}
                 className="flex-1 py-3 bg-yellow-600 hover:bg-yellow-700 text-slate-900 rounded-xl font-bold transition-colors shadow-lg shadow-yellow-900/20"
               >
                 Save Key
               </button>
             </div>
          </div>
        </div>
      )}

      {/* Customize Dashboard Modal */}
      {customizeModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full shadow-2xl p-6 relative flex flex-col max-h-[90vh]">
             <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4 shrink-0">
                <div className="flex items-center gap-2">
                  <Layout className="w-6 h-6 text-rose-500" />
                  <h3 className="text-xl font-bold text-white">Customize Dashboard</h3>
                </div>
                <button onClick={() => { setCustomizeModalOpen(false); setResetConfirmOpen(false); }} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
             </div>
             
             <div className="space-y-4 mb-8 overflow-y-auto custom-scrollbar flex-1">
               {[
                 { key: 'showQuote', label: 'Daily Quote Banner', icon: Quote },
                 { key: 'showStatsRow', label: 'Status & Stats Row', icon: TrendingUp },
                 { key: 'showRankCard', label: 'Rank Progress Card', icon: Crown },
                 { key: 'showGraph', label: 'Activity Volume Graph', icon: BarChart2 },
                 { key: 'showTrophyTeaser', label: 'Trophy Room Teaser', icon: Trophy },
                 { key: 'showQuickActions', label: 'Quick Action Buttons', icon: Zap },
               ].map((item) => (
                 <div key={item.key} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-800">
                    <div className="flex items-center gap-3">
                      <item.icon className="w-5 h-5 text-slate-400" />
                      <span className="font-medium text-slate-200">{item.label}</span>
                    </div>
                    <button 
                      onClick={() => toggleWidget(item.key as keyof DashboardConfig)}
                      className={`text-2xl transition-colors ${stats.dashboardConfig[item.key as keyof DashboardConfig] ? 'text-rose-500' : 'text-slate-600'}`}
                    >
                      {stats.dashboardConfig[item.key as keyof DashboardConfig] ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
                    </button>
                 </div>
               ))}
               
               {/* API Key Settings in Customize */}
               <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 border border-slate-800">
                  <div className="flex items-center gap-3">
                    <Key className="w-5 h-5 text-yellow-500" />
                    <span className="font-medium text-slate-200">Gemini API Key</span>
                  </div>
                  <button 
                    onClick={handleOpenApiKeyModal}
                    className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded text-slate-300"
                  >
                    Configure
                  </button>
               </div>

               {/* Danger Zone */}
               <div className="mt-8 border border-red-900/50 rounded-xl overflow-hidden bg-red-950/10">
                  <div className="bg-red-950/30 px-4 py-2 border-b border-red-900/30 flex items-center gap-2">
                    <AlertOctagon className="w-4 h-4 text-red-500" />
                    <span className="text-xs font-bold text-red-500 uppercase tracking-wider">Danger Zone</span>
                  </div>
                  <div className="p-4">
                    <h4 className="font-bold text-slate-200 mb-1">Restart Journey</h4>
                    <p className="text-xs text-slate-400 mb-4">Permanently wipe all stats, achievements, journal entries, and history. This cannot be undone.</p>
                    
                    {!resetConfirmOpen ? (
                      <button 
                        onClick={() => setResetConfirmOpen(true)}
                        className="w-full py-2 bg-slate-800 hover:bg-red-900/30 text-red-400 hover:text-red-300 border border-slate-700 hover:border-red-800 rounded-lg transition-all text-sm font-bold flex items-center justify-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        Reset Account
                      </button>
                    ) : (
                      <div className="bg-red-900/20 p-3 rounded-lg border border-red-800/50 text-center animate-in fade-in slide-in-from-bottom-2">
                         <p className="text-red-200 font-bold text-sm mb-3">Are you absolutely sure?</p>
                         <div className="flex gap-2">
                           <button 
                             onClick={() => setResetConfirmOpen(false)}
                             className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold transition-colors"
                           >
                             Cancel
                           </button>
                           <button 
                             onClick={handleFactoryReset}
                             className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-colors shadow-lg shadow-red-900/20"
                           >
                             Yes, Rebirth
                           </button>
                         </div>
                      </div>
                    )}
                  </div>
               </div>
             </div>
             
             <button 
                onClick={() => setCustomizeModalOpen(false)}
                className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold shadow-lg shadow-rose-900/20 shrink-0"
             >
               Save Layout
             </button>
          </div>
        </div>
      )}

      {/* Achievement Unlock Notification */}
      {newUnlock && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top-4 duration-500">
          <div className="bg-slate-900 border border-yellow-500/50 shadow-[0_0_30px_rgba(234,179,8,0.3)] rounded-xl p-4 flex items-center gap-4">
             <div className="p-3 bg-yellow-500 rounded-full text-slate-900">
               <Trophy className="w-6 h-6 animate-bounce" />
             </div>
             <div>
               <h4 className="text-yellow-400 font-bold uppercase tracking-widest text-xs">Achievement Unlocked</h4>
               <p className="font-bold text-white text-lg">{newUnlock.title}</p>
               <p className="text-slate-400 text-sm">+{newUnlock.xpReward} XP</p>
             </div>
          </div>
        </div>
      )}

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-slate-900 border-b border-slate-800 z-50 px-4 py-3 flex justify-between items-center">
        <div className="flex items-center gap-2 font-bold text-lg text-white">
          <Beef className="text-rose-500 w-6 h-6" />
          PrimalPath
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleOpenApiKeyModal} className="p-2 text-slate-300 hover:text-yellow-500">
             <Key className="w-5 h-5" />
          </button>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-slate-300">
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-40 w-72 bg-slate-900 border-r border-slate-800 transform transition-transform duration-300 ease-in-out
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 h-full overflow-y-auto">
          <div className="flex items-center gap-2 font-bold text-2xl text-white mb-8 hidden md:flex">
            <Beef className="text-rose-500 w-8 h-8" />
            PrimalPath
          </div>

          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Level {stats.level}</span>
              <span className="text-xs text-rose-400 font-mono">{stats.xp}/{stats.xpToNextLevel} XP</span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-rose-600 to-rose-400 transition-all duration-500"
                style={{ width: `${(stats.xp / stats.xpToNextLevel) * 100}%` }}
              ></div>
            </div>
          </div>

          <nav className="space-y-1">
            <NavItem section={AppSection.DASHBOARD} icon={<LayoutDashboard className="w-5 h-5"/>} label="Dashboard" />
            <NavItem section={AppSection.JOURNAL} icon={<NotebookPen className="w-5 h-5"/>} label="Primal Journal" />
            <NavItem section={AppSection.ACHIEVEMENTS} icon={<Trophy className="w-5 h-5"/>} label="Trophy Room" />
            <NavItem section={AppSection.CLAN} icon={<Users className="w-5 h-5"/>} label="Clan Leaderboard" />
            <NavItem section={AppSection.GAMES} icon={<Gamepad2 className="w-5 h-5"/>} label="Primal Games" />
            <NavItem section={AppSection.COACH} icon={<Bot className="w-5 h-5"/>} label="AI Coach" />
            <NavItem section={AppSection.RECIPES} icon={<UtensilsCrossed className="w-5 h-5"/>} label="Recipes" />
            <div className="pt-2 pb-1 text-xs font-semibold text-slate-600 uppercase tracking-wider pl-4">Fitness</div>
            <NavItem section={AppSection.STRETCHES} icon={<Sun className="w-5 h-5"/>} label="Morning Stretches" />
            <NavItem section={AppSection.WORKOUTS} icon={<Dumbbell className="w-5 h-5"/>} label="Evening Workout" />
            <div className="pt-2 pb-1 text-xs font-semibold text-slate-600 uppercase tracking-wider pl-4">Knowledge</div>
            <NavItem section={AppSection.HISTORY} icon={<History className="w-5 h-5"/>} label="The History of the Carnivore" />
            <NavItem section={AppSection.SCIENCE} icon={<FlaskConical className="w-5 h-5"/>} label="The Science of the Carnivore" />
          </nav>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden pt-16 md:pt-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950">
        <div className="h-full p-4 md:p-8 overflow-y-auto">
          
          {activeSection === AppSection.DASHBOARD && (
            <div className="max-w-6xl mx-auto space-y-8 relative">
              
              {/* Status Modal */}
              {statusModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
                  <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full shadow-2xl p-6 relative">
                    <button 
                      onClick={() => setStatusModalOpen(false)}
                      className="absolute top-4 right-4 text-slate-400 hover:text-white"
                    >
                      <X className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`p-3 rounded-lg ${trainingStatus.bgColor} ${trainingStatus.color}`}>
                        <Dumbbell className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">Coach Insight</h3>
                        <p className={`text-sm font-semibold ${trainingStatus.color}`}>Status: {trainingStatus.label}</p>
                      </div>
                    </div>
                    <p className="text-slate-300 leading-relaxed mb-6">
                      {trainingStatus.advice}
                    </p>
                    <button 
                      onClick={() => setStatusModalOpen(false)}
                      className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-semibold transition-colors"
                    >
                      Understood
                    </button>
                  </div>
                </div>
              )}

              <header>
                <div className="flex justify-between items-end mb-6">
                  <div>
                    <h1 className="text-3xl font-bold mb-2">Welcome {rankDetails.current}!</h1>
                    <p className="text-slate-400">Your metabolic journey is progressing well.</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleOpenApiKeyModal}
                      className="flex items-center gap-2 px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-yellow-500 rounded-lg transition-all"
                      title="API Key Settings"
                    >
                      <Key className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setCustomizeModalOpen(true)}
                      className="flex items-center gap-2 px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-rose-500 rounded-lg transition-all"
                    >
                      <Settings className="w-4 h-4" />
                      <span className="text-sm font-medium hidden md:inline">Customize</span>
                    </button>
                  </div>
                </div>

                {isDashboardEmpty && (
                  <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-slate-800 rounded-xl bg-slate-900/50">
                     <Layout className="w-12 h-12 text-slate-600 mb-4" />
                     <p className="text-slate-400 text-lg mb-4">Your dashboard is empty. That's a bit too minimal.</p>
                     <button onClick={() => setCustomizeModalOpen(true)} className="text-rose-500 font-bold hover:underline">Add Widgets</button>
                  </div>
                )}

                {/* Daily Inspirational Quote */}
                {dailyQuote && stats.dashboardConfig.showQuote && (
                  <div className="bg-gradient-to-r from-slate-900 to-slate-800 border-l-4 border-rose-500 rounded-r-lg p-6 mb-8 relative overflow-hidden shadow-lg group hover:shadow-rose-900/20 transition-all">
                    <div className="absolute top-2 right-4 opacity-10 group-hover:opacity-20 transition-opacity">
                      <Quote className="w-24 h-24 text-rose-500" />
                    </div>
                    <div className="relative z-10 flex gap-4 items-start">
                      <Quote className="w-6 h-6 text-rose-500 shrink-0 mt-1 transform scale-x-[-1]" />
                      <p className="text-lg md:text-xl font-medium text-slate-200 italic tracking-wide">
                        "{dailyQuote}"
                      </p>
                    </div>
                  </div>
                )}
              </header>

              {/* Stats Row */}
              {stats.dashboardConfig.showStatsRow && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl flex items-center gap-4">
                  <div className="p-3 bg-rose-500/10 rounded-lg text-rose-500">
                    <TrendingUp className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{stats.level}</div>
                    <div className="text-sm text-slate-500">Current Level</div>
                  </div>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl flex items-center gap-4">
                  <div className="p-3 bg-blue-500/10 rounded-lg text-blue-500">
                    <Brain className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{stats.streak} Days</div>
                    <div className="text-sm text-slate-500">Consistency Streak</div>
                  </div>
                </div>
                
                <div 
                  className={`bg-slate-900 border border-slate-800 p-6 rounded-xl flex items-center gap-4 cursor-pointer hover:border-slate-600 transition-all active:scale-95 group relative overflow-hidden`}
                  onClick={() => setStatusModalOpen(true)}
                >
                  <div className={`p-3 rounded-lg ${trainingStatus.bgColor} ${trainingStatus.color}`}>
                    <Dumbbell className="w-8 h-8" />
                  </div>
                  <div className="z-10">
                    <div className={`text-2xl font-bold ${trainingStatus.color}`}>{trainingStatus.label}</div>
                    <div className="text-sm text-slate-500">{trainingStatus.description}</div>
                  </div>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-700 group-hover:translate-x-1 transition-transform">
                     <ChevronRight className="w-5 h-5" />
                  </div>
                </div>
              </div>
              )}

              {/* Rank Progress Widget */}
              {stats.dashboardConfig.showRankCard && (
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 border border-slate-800 p-6 rounded-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-32 bg-rose-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                
                <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
                  {/* Current Rank Icon */}
                  <div className={`p-4 rounded-full border-4 border-slate-800 shadow-xl ${rankDetails.bg} ${rankDetails.color}`}>
                    <rankDetails.Icon className="w-12 h-12" />
                  </div>
                  
                  <div className="flex-1 w-full">
                    <div className="flex justify-between items-end mb-2">
                       <div>
                         <h3 className={`font-bold text-lg ${rankDetails.color}`}>Current Rank: {rankDetails.current}</h3>
                         <p className="text-slate-400 text-sm">{rankDetails.description}</p>
                       </div>
                       <div className="text-right">
                         <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">Next Rank</div>
                         <div className="font-bold text-white">{rankDetails.next}</div>
                       </div>
                    </div>
                    
                    {/* Rank Progress Bar */}
                    <div className="h-4 bg-slate-950 rounded-full overflow-hidden border border-slate-800 relative">
                       {/* Ticks for levels */}
                       <div className="absolute inset-0 flex justify-between px-2">
                          {[...Array(5)].map((_,i) => <div key={i} className="w-px h-full bg-slate-800/50"></div>)}
                       </div>
                       <div 
                          className={`h-full ${rankDetails.bg.replace('/10', '')} ${rankDetails.color.replace('text-', 'bg-')} transition-all duration-1000 relative`}
                          style={{ width: `${Math.min(100, (stats.level / rankDetails.levelForNext) * 100)}%` }}
                       >
                         <div className="absolute right-0 top-0 bottom-0 w-2 bg-white/20 animate-pulse"></div>
                       </div>
                    </div>
                    
                    <div className="mt-2 text-xs text-slate-500 flex justify-between font-mono">
                      <span>Level {stats.level}</span>
                      <span>Target Level {rankDetails.levelForNext}</span>
                    </div>
                    <div className="mt-4 flex items-center justify-between p-2 bg-slate-950/50 rounded border border-slate-800/50">
                      <span className="text-xs text-slate-400">
                        You need <span className="text-rose-400 font-bold">{Math.max(0, rankDetails.levelForNext - stats.level)}</span> more levels to promote.
                      </span>
                      <span className="text-xs text-slate-500 font-bold">
                        LIFETIME XP: <span className="text-yellow-500">{stats.lifetimeStats.totalXPEarned.toLocaleString()}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              )}

              {/* Middle Row: Graph & Achievement Teaser */}
              <div className="grid md:grid-cols-2 gap-6">
                {stats.dashboardConfig.showGraph && (
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl flex flex-col">
                   <div className="flex items-center gap-2 mb-4">
                     <div className="p-2 bg-slate-800 rounded text-rose-500">
                       <BarChart2 className="w-5 h-5" />
                     </div>
                     <h3 className="font-bold text-slate-200">Training Volume</h3>
                   </div>
                   <div className="flex-1">
                     <ActivityGraph data={stats.weeklyActivity} />
                   </div>
                </div>
                )}

                {stats.dashboardConfig.showTrophyTeaser && (
                <div 
                  className="bg-slate-900 border border-slate-800 p-6 rounded-xl cursor-pointer hover:border-yellow-500/50 transition-all"
                  onClick={() => setActiveSection(AppSection.ACHIEVEMENTS)}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-slate-800 rounded text-yellow-500">
                        <Trophy className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-slate-200">Trophy Room</h3>
                    </div>
                    <ChevronRight className="text-slate-500" />
                  </div>
                  <div className="space-y-3">
                    <p className="text-sm text-slate-400">
                      Unlocked: <span className="text-white font-bold">{stats.unlockedAchievementIds.length}</span> / {MASTER_ACHIEVEMENTS.length}
                    </p>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                       <div className="h-full bg-yellow-500" style={{ width: `${(stats.unlockedAchievementIds.length / MASTER_ACHIEVEMENTS.length) * 100}%` }}></div>
                    </div>
                    <p className="text-xs text-slate-500">Click to view your legacy.</p>
                  </div>
                </div>
                )}
              </div>

              {/* Quick Actions */}
              {stats.dashboardConfig.showQuickActions && (
              <div>
                <h2 className="text-xl font-bold text-slate-200 mt-2 mb-4">Quick Actions</h2>
                <div className="grid md:grid-cols-2 gap-6">
                   <div 
                      className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 p-8 rounded-2xl cursor-pointer hover:border-rose-500/50 transition-all group"
                      onClick={() => setActiveSection(AppSection.RECIPES)}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-rose-500 text-white rounded-lg shadow-lg shadow-rose-900/30 group-hover:scale-110 transition-transform">
                          <UtensilsCrossed className="w-6 h-6" />
                        </div>
                        <ChevronRight className="text-slate-500 group-hover:text-rose-500" />
                      </div>
                      <h3 className="text-xl font-bold mb-2">Find Fuel</h3>
                      <p className="text-slate-400 text-sm">Generate a new carnivore recipe tailored to your preferences.</p>
                   </div>

                   <div 
                      className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 p-8 rounded-2xl cursor-pointer hover:border-blue-500/50 transition-all group"
                      onClick={() => setActiveSection(AppSection.COACH)}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-blue-600 text-white rounded-lg shadow-lg shadow-blue-900/30 group-hover:scale-110 transition-transform">
                          <Bot className="w-6 h-6" />
                        </div>
                        <ChevronRight className="text-slate-500 group-hover:text-blue-500" />
                      </div>
                      <h3 className="text-xl font-bold mb-2">Ask Coach</h3>
                      <p className="text-slate-400 text-sm">Get expert advice on nutrition, biology, and training.</p>
                   </div>
                </div>
              </div>
              )}
            </div>
          )}

          {activeSection === AppSection.ACHIEVEMENTS && (
            <div className="max-w-6xl mx-auto animate-in fade-in duration-500">
               <div className="flex justify-between items-center mb-8">
                 <div>
                    <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                      <Trophy className="w-8 h-8 text-yellow-500" />
                      Trophy Room
                    </h2>
                    <p className="text-slate-400 mt-1">Your legacy of discipline and strength.</p>
                 </div>
                 <div className="text-right">
                    <div className="text-2xl font-bold text-yellow-500">{stats.lifetimeStats.totalXPEarned.toLocaleString()}</div>
                    <div className="text-xs text-slate-500 uppercase tracking-widest">Lifetime XP</div>
                 </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {MASTER_ACHIEVEMENTS.map(ach => {
                   const unlocked = stats.unlockedAchievementIds.includes(ach.id);
                   const progress = stats.lifetimeStats[ach.conditionType as keyof LifetimeStats] || 0;
                   return (
                     <TrophyCard 
                        key={ach.id} 
                        achievement={ach} 
                        unlocked={unlocked} 
                        progress={progress}
                     />
                   );
                 })}
               </div>
            </div>
          )}
          
          {activeSection === AppSection.JOURNAL && (
            <Journal key={`journal-${resetKey}`} onInteraction={handleJournalInteraction} />
          )}

          {activeSection === AppSection.CLAN && (
             <ClanLeaderboard stats={stats} />
          )}

          {activeSection === AppSection.GAMES && (
            <PrimalGames onInteraction={handleGameInteraction} />
          )}

          {activeSection === AppSection.RECIPES && (
            <RecipeCard 
              recipe={currentRecipe} 
              loading={loadingContent.recipe} 
              onGenerate={handleGenerateRecipe}
              error={recipeError}
            />
          )}

          {activeSection === AppSection.COACH && (
            <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)]">
              <ChatInterface key={`chat-${resetKey}`} stats={stats} onXPModel={handleCoachInteraction} />
            </div>
          )}

          {activeSection === AppSection.HISTORY && (
            <ContentSection 
              title="The History of the Carnivore" 
              icon={<History className="w-6 h-6"/>}
              content={historyContent}
              loading={loadingContent.history}
              onRefresh={handleGenerateHistory}
              actionLabel="Discover Fact"
              level={stats.level}
            />
          )}

          {activeSection === AppSection.SCIENCE && (
            <ContentSection 
              title="The Science of the Carnivore" 
              icon={<FlaskConical className="w-6 h-6"/>}
              content={scienceContent}
              loading={loadingContent.science}
              onRefresh={handleGenerateScience}
              actionLabel="Learn Science"
              level={stats.level}
            />
          )}

          {activeSection === AppSection.STRETCHES && (
            <div className="h-full flex flex-col max-w-4xl mx-auto w-full">
                <ActiveWorkout 
                    type="STRETCH"
                    data={stretchData}
                    loading={loadingContent.stretches}
                    onGenerate={handleGenerateStretches}
                    onComplete={handleStretchesComplete}
                    onStepComplete={handleExerciseComplete}
                />
            </div>
          )}

          {activeSection === AppSection.WORKOUTS && (
             <div className="h-full flex flex-col max-w-4xl mx-auto w-full">
                <ActiveWorkout 
                    type="WORKOUT"
                    data={workoutData}
                    loading={loadingContent.workout}
                    onGenerate={handleGenerateWorkout}
                    onComplete={handleWorkoutComplete}
                    onStepComplete={handleExerciseComplete}
                />
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
