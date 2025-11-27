
import { Achievement } from './types';

export const MASTER_ACHIEVEMENTS: Achievement[] = [
  // --- CULINARY MASTERY (Recipes) ---
  { id: 'recipe_1', title: 'First Blood', description: 'Generate your first recipe.', icon: 'flame', tier: 'bronze', xpReward: 50, conditionType: 'recipesGenerated', targetValue: 1 },
  { id: 'recipe_5', title: 'Apprentice Butcher', description: 'Generate 5 recipes.', icon: 'flame', tier: 'bronze', xpReward: 100, conditionType: 'recipesGenerated', targetValue: 5 },
  { id: 'recipe_10', title: 'Carnivore Chef', description: 'Generate 10 recipes.', icon: 'flame', tier: 'silver', xpReward: 150, conditionType: 'recipesGenerated', targetValue: 10 },
  { id: 'recipe_25', title: 'Pitmaster', description: 'Generate 25 recipes.', icon: 'flame', tier: 'silver', xpReward: 300, conditionType: 'recipesGenerated', targetValue: 25 },
  { id: 'recipe_50', title: 'Master of the Flame', description: 'Generate 50 recipes.', icon: 'flame', tier: 'gold', xpReward: 500, conditionType: 'recipesGenerated', targetValue: 50 },
  { id: 'recipe_75', title: 'Ribeye Ranger', description: 'Generate 75 recipes.', icon: 'flame', tier: 'gold', xpReward: 750, conditionType: 'recipesGenerated', targetValue: 75 },
  { id: 'recipe_100', title: 'Apex Consumer', description: 'Generate 100 recipes.', icon: 'crown', tier: 'platinum', xpReward: 1500, conditionType: 'recipesGenerated', targetValue: 100 },
  { id: 'recipe_250', title: 'Legendary Feaster', description: 'Generate 250 recipes.', icon: 'crown', tier: 'platinum', xpReward: 3000, conditionType: 'recipesGenerated', targetValue: 250 },

  // --- THE HUNT (Evening Workouts) ---
  { id: 'workout_1', title: 'Night Watch', description: 'Complete 1 evening workout.', icon: 'moon', tier: 'bronze', xpReward: 50, conditionType: 'workoutsCompleted', targetValue: 1 },
  { id: 'workout_5', title: 'Tracker', description: 'Complete 5 evening workouts.', icon: 'dumbbell', tier: 'bronze', xpReward: 100, conditionType: 'workoutsCompleted', targetValue: 5 },
  { id: 'workout_10', title: 'Hunter', description: 'Complete 10 evening workouts.', icon: 'dumbbell', tier: 'silver', xpReward: 200, conditionType: 'workoutsCompleted', targetValue: 10 },
  { id: 'workout_25', title: 'Stalker in the Night', description: 'Complete 25 evening workouts.', icon: 'dumbbell', tier: 'silver', xpReward: 400, conditionType: 'workoutsCompleted', targetValue: 25 },
  { id: 'workout_50', title: 'Primal Beast', description: 'Complete 50 evening workouts.', icon: 'skull', tier: 'gold', xpReward: 1000, conditionType: 'workoutsCompleted', targetValue: 50 },
  { id: 'workout_75', title: 'Iron Will', description: 'Complete 75 evening workouts.', icon: 'skull', tier: 'gold', xpReward: 1500, conditionType: 'workoutsCompleted', targetValue: 75 },
  { id: 'workout_100', title: 'Nocturnal Predator', description: 'Complete 100 evening workouts.', icon: 'crown', tier: 'platinum', xpReward: 2500, conditionType: 'workoutsCompleted', targetValue: 100 },
  { id: 'workout_200', title: 'King of the Jungle', description: 'Complete 200 evening workouts.', icon: 'crown', tier: 'platinum', xpReward: 5000, conditionType: 'workoutsCompleted', targetValue: 200 },
  { id: 'workout_365', title: 'Iron Year', description: 'Complete 365 evening workouts.', icon: 'trophy', tier: 'platinum', xpReward: 10000, conditionType: 'workoutsCompleted', targetValue: 365 },

  // --- THE AWAKENING (Morning Stretches) ---
  { id: 'stretch_1', title: 'Early Riser', description: 'Generate 1 morning routine.', icon: 'sun', tier: 'bronze', xpReward: 30, conditionType: 'stretchesCompleted', targetValue: 1 },
  { id: 'stretch_10', title: 'Dawn Patrol', description: 'Generate 10 morning routines.', icon: 'sun', tier: 'bronze', xpReward: 150, conditionType: 'stretchesCompleted', targetValue: 10 },
  { id: 'stretch_25', title: 'Sun Saluter', description: 'Generate 25 morning routines.', icon: 'sun', tier: 'silver', xpReward: 300, conditionType: 'stretchesCompleted', targetValue: 25 },
  { id: 'stretch_50', title: 'Limber Wolf', description: 'Generate 50 morning routines.', icon: 'sun', tier: 'gold', xpReward: 600, conditionType: 'stretchesCompleted', targetValue: 50 },
  { id: 'stretch_100', title: 'Solar Powered', description: 'Generate 100 morning routines.', icon: 'crown', tier: 'platinum', xpReward: 1500, conditionType: 'stretchesCompleted', targetValue: 100 },

  // --- ANCESTRAL WISDOM (Lessons) ---
  { id: 'learn_1', title: 'Curious Cub', description: 'Learn 1 historical or scientific fact.', icon: 'book', tier: 'bronze', xpReward: 30, conditionType: 'lessonsLearned', targetValue: 1 },
  { id: 'learn_10', title: 'Gatherer of Truth', description: 'Learn 10 facts.', icon: 'book', tier: 'bronze', xpReward: 150, conditionType: 'lessonsLearned', targetValue: 10 },
  { id: 'learn_25', title: 'Tribal Elder', description: 'Learn 25 facts.', icon: 'book', tier: 'silver', xpReward: 400, conditionType: 'lessonsLearned', targetValue: 25 },
  { id: 'learn_50', title: 'Keeper of Scrolls', description: 'Learn 50 facts.', icon: 'book', tier: 'gold', xpReward: 800, conditionType: 'lessonsLearned', targetValue: 50 },
  { id: 'learn_100', title: 'Shaman', description: 'Learn 100 facts.', icon: 'crown', tier: 'platinum', xpReward: 2000, conditionType: 'lessonsLearned', targetValue: 100 },

  // --- THE PACK (Coach Interactions) ---
  { id: 'chat_1', title: 'First Contact', description: 'Speak with the PrimalCoach.', icon: 'bot', tier: 'bronze', xpReward: 20, conditionType: 'coachInteractions', targetValue: 1 },
  { id: 'chat_25', title: 'Member of the Pack', description: '25 Interactions with Coach.', icon: 'bot', tier: 'bronze', xpReward: 250, conditionType: 'coachInteractions', targetValue: 25 },
  { id: 'chat_50', title: 'Pack Leader', description: '50 Interactions with Coach.', icon: 'bot', tier: 'silver', xpReward: 500, conditionType: 'coachInteractions', targetValue: 50 },
  { id: 'chat_100', title: 'Alpha Strategist', description: '100 Interactions with Coach.', icon: 'crown', tier: 'gold', xpReward: 1000, conditionType: 'coachInteractions', targetValue: 100 },
  { id: 'chat_500', title: 'Hive Mind', description: '500 Interactions with Coach.', icon: 'crown', tier: 'platinum', xpReward: 5000, conditionType: 'coachInteractions', targetValue: 500 },

  // --- SURVIVAL (Days Active) ---
  { id: 'days_3', title: 'Survivor', description: 'Active for 3 days.', icon: 'star', tier: 'bronze', xpReward: 100, conditionType: 'daysActive', targetValue: 3 },
  { id: 'days_7', title: 'Warrior', description: 'Active for 7 days.', icon: 'medal', tier: 'bronze', xpReward: 300, conditionType: 'daysActive', targetValue: 7 },
  { id: 'days_14', title: 'Fortnight Fighter', description: 'Active for 14 days.', icon: 'medal', tier: 'bronze', xpReward: 500, conditionType: 'daysActive', targetValue: 14 },
  { id: 'days_30', title: 'Legend in Making', description: 'Active for 30 days.', icon: 'trophy', tier: 'silver', xpReward: 1000, conditionType: 'daysActive', targetValue: 30 },
  { id: 'days_60', title: 'Seasoned Veteran', description: 'Active for 60 days.', icon: 'trophy', tier: 'silver', xpReward: 2000, conditionType: 'daysActive', targetValue: 60 },
  { id: 'days_90', title: 'Quarter Master', description: 'Active for 90 days.', icon: 'trophy', tier: 'gold', xpReward: 3000, conditionType: 'daysActive', targetValue: 90 },
  { id: 'days_180', title: 'Iron Consistency', description: 'Active for 180 days.', icon: 'crown', tier: 'gold', xpReward: 6000, conditionType: 'daysActive', targetValue: 180 },
  { id: 'days_365', title: 'The Ancestor', description: 'Active for 1 year.', icon: 'crown', tier: 'platinum', xpReward: 12000, conditionType: 'daysActive', targetValue: 365 },
  
  // --- XP MILESTONES ---
  { id: 'xp_1000', title: 'Rising Star', description: 'Earn 1,000 Total XP.', icon: 'star', tier: 'bronze', xpReward: 100, conditionType: 'totalXPEarned', targetValue: 1000 },
  { id: 'xp_5000', title: 'High Achiever', description: 'Earn 5,000 Total XP.', icon: 'star', tier: 'silver', xpReward: 500, conditionType: 'totalXPEarned', targetValue: 5000 },
  { id: 'xp_10000', title: 'Elite Status', description: 'Earn 10,000 Total XP.', icon: 'star', tier: 'gold', xpReward: 1000, conditionType: 'totalXPEarned', targetValue: 10000 },
  { id: 'xp_50000', title: 'Mythic Status', description: 'Earn 50,000 Total XP.', icon: 'crown', tier: 'platinum', xpReward: 5000, conditionType: 'totalXPEarned', targetValue: 50000 },
  { id: 'xp_100000', title: 'God Tier', description: 'Earn 100,000 Total XP.', icon: 'crown', tier: 'platinum', xpReward: 10000, conditionType: 'totalXPEarned', targetValue: 100000 },

  // --- PRIMAL GAMES (Misc) ---
  { id: 'game_reflex_1', title: 'Sharp Reflexes', description: 'Play the Reflex Hunter game.', icon: 'zap', tier: 'bronze', xpReward: 50, conditionType: 'misc', targetValue: 1 },
  { id: 'game_memory_1', title: 'Ancestral Memory', description: 'Complete the Memory game.', icon: 'brain', tier: 'bronze', xpReward: 50, conditionType: 'misc', targetValue: 1 },
];