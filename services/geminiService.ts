
import { GoogleGenAI, Type } from "@google/genai";
import { UserStats, Recipe, WorkoutPlan, EveningWorkoutResponse } from "../types";

// Helper to get the AI instance dynamically
const getGenAI = () => {
  const localKey = localStorage.getItem('primal_api_key');
  const apiKey = localKey || process.env.API_KEY;
  
  if (!apiKey) {
    throw new Error("MISSING_API_KEY");
  }
  return new GoogleGenAI({ apiKey });
};

// Helper to get the model based on task complexity
const getModel = (complex: boolean = false) => {
  return complex ? 'gemini-3-pro-preview' : 'gemini-2.5-flash';
};

// Helper to determine Primal Phase based on level
const getPrimalPhase = (level: number) => {
  if (level <= 3) return { name: "The Cub (Beginner)", focus: "Mobility & Foundations", intensity: "Low-Medium" };
  if (level <= 7) return { name: "The Hunter (Intermediate)", focus: "Strength & Endurance", intensity: "High" };
  return { name: "Primal Beast (Advanced)", focus: "Peak Performance & Power", intensity: "Maximum" };
};

// Retry Logic Helper
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function withRetry<T>(fn: () => Promise<T>, retries = 3, backoff = 2000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const isRateLimit = 
      error?.status === 429 || 
      error?.code === 429 || 
      error?.message?.includes('429') || 
      error?.status === 'RESOURCE_EXHAUSTED';
    
    // If it's a rate limit error and we have retries left, wait and retry
    if (isRateLimit && retries > 0) {
      console.warn(`Primal API: Rate limit hit. Retrying in ${backoff}ms...`);
      await wait(backoff);
      return withRetry(fn, retries - 1, backoff * 2); // Exponential backoff
    }
    
    throw error;
  }
}

export const generateCoachResponse = async (
  message: string,
  history: { role: string; parts: { text: string }[] }[],
  stats: UserStats
): Promise<string> => {
  return withRetry(async () => {
    try {
      const genAI = getGenAI();
      const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
      const phase = getPrimalPhase(stats.level);
      const workoutsDone = stats.lifetimeStats.workoutsCompleted || 0;
      
      const levelContext = `User Level: ${stats.level}. Phase: ${phase.name}. Lifetime Workouts: ${workoutsDone}.`;
      const tone = stats.level < 3 ? "Encouraging, simple, and fundamental. Treat them like a beginner." : 
                   stats.level < 10 ? "Challenging, brotherly, and focused on consistency." :
                   "Hardcore, scientific, and rigorous. Speak to them as a fellow apex predator.";
      
      const systemInstruction = `You are PrimalCoach, an expert AI specialized in:
      1. **Carnivore Diet** (Nose-to-tail animal nutrition).
      2. **Functional Fitness**: Expert knowledge in both **Calisthenics** (bodyweight mastery, levers, planche) and **Weight Lifting** (Powerlifting, Strongman, Hypertrophy).
      3. **Evolutionary Biology**: Ancestral health perspective.
      
      CORE PHILOSOPHY:
      - Diet: Eat meat, drink water. Nose-to-tail (Organs are vital). Fat is fuel. No seed oils.
      - Training: Progressive overload is king. We train for function and longevity.
      
      Current User Context:
      - Day: ${today}
      - ${levelContext}
      - Tone: ${tone}
      
      Your goal is to guide the user. If they ask about fitness, ask if they prefer "The Wolf" (Bodyweight) or "The Bear" (Weights) approach if not specified.
      Constraint: Keep responses concise (under 200 words unless asked for detail). Text-based only.`;

      const chat = genAI.chats.create({
        model: getModel(true),
        config: { systemInstruction },
        history: history.map(h => ({ role: h.role, parts: h.parts })),
      });

      const result = await chat.sendMessage({ message });
      return result.text || "I'm processing that... give me a moment.";
    } catch (error: any) {
      if (error.message === 'MISSING_API_KEY') return "API KEY REQUIRED. Please enter your Google Gemini API Key in the settings.";
      throw error; // Let withRetry handle it
    }
  });
};

export const generateRecipe = async (stats: UserStats): Promise<Recipe> => {
  return withRetry(async () => {
    try {
      const genAI = getGenAI();
      
      // Adaptive Complexity based on Level
      let complexityInstruction = "";
      if (stats.level <= 5) {
          complexityInstruction = "Create a SIMPLE, beginner-friendly recipe. Focus on basic cuts (Ground Beef, Steaks, Eggs) and easy cooking methods. No obscure organs yet.";
      } else if (stats.level <= 15) {
          complexityInstruction = "Create an INTERMEDIATE recipe. Introduce variety (Lamb, Pork, Seafood). You may suggest basic organ meats (Heart, Liver) or braising techniques.";
      } else {
          complexityInstruction = "Create an ADVANCED, GOURMET, or NOSE-TO-TAIL recipe. Challenge the user with unique cuts (Marrow, Tongue, Oxtail, Game Meat), complex preparations (Sous Vide, Curing, Slow-roasts), or perfect macro ratios.";
      }

      // Randomize the protein source to ensure variety
      const proteinTypes = [
        "Beef (Steak, Roast, Brisket, Ground)",
        "Lamb or Goat (Chops, Shanks, Ground)",
        "Pork (Belly, Chops, Ribs, Shoulder)",
        "Poultry (Chicken Thighs, Duck Breast, Turkey)",
        "Seafood (Salmon, Shrimp, Scallops, Mackerel, Sardines)",
        "Game Meat (Venison, Bison, Elk, Wild Boar)",
        "Organ Meats (Liver, Heart, Bone Marrow, Tongue)",
        "Eggs & Dairy Focus (Omelets, Quiches, Cheese-heavy)",
        "Surf and Turf (Mix of Red Meat and Seafood)"
      ];
      
      const cookingMethods = [
        "Slow Cooked / Braised",
        "Seared / Grilled",
        "Roasted / Baked",
        "Fried in Animal Fat",
        "Raw / Cured (if appropriate)",
        "Sous Vide"
      ];

      const selectedProtein = proteinTypes[Math.floor(Math.random() * proteinTypes.length)];
      const selectedMethod = cookingMethods[Math.floor(Math.random() * cookingMethods.length)];

      const prompt = `Create a carnivore diet recipe featuring **${selectedProtein}** prepared via **${selectedMethod}**.
      
      USER LEVEL: ${stats.level}
      INSTRUCTION: ${complexityInstruction}
      
      GUIDELINES:
      - Strict Carnivore: Meat, Fish, Eggs, Animal Fats (Tallow, Lard, Ghee, Butter, Duck Fat), Salt, Water.
      - Minimal dairy/spices allowed ONLY if it enhances the dish (e.g., heavy cream, hard cheese).
      - NO SEED OILS. NO PLANTS (Garlic/Onion powder is acceptable in small amounts if specified as optional).
      - Emphasize the fat content.
      - Include a brief "Primal Benefit" explaining why this specific cut or organ is good for the body.
      
      Return strictly JSON.`;

      const result = await genAI.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
              instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
              macros: {
                type: Type.OBJECT,
                properties: {
                  protein: { type: Type.STRING },
                  fat: { type: Type.STRING },
                  carbs: { type: Type.STRING }
                },
                required: ["protein", "fat", "carbs"]
              },
              difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"] },
              prepTime: { type: Type.STRING }
            },
            required: ["title", "description", "ingredients", "instructions", "macros", "difficulty", "prepTime"]
          }
        }
      });

      if (result.text) {
        return JSON.parse(result.text) as Recipe;
      }
      throw new Error("No recipe generated");
    } catch (error: any) {
      if (error.message === 'MISSING_API_KEY') throw new Error("Please set your API Key in settings.");
      throw error;
    }
  });
};

export const generateLesson = async (topic: 'HISTORY' | 'SCIENCE', stats: UserStats): Promise<string> => {
  return withRetry(async () => {
    try {
      const genAI = getGenAI();
      const prompt = topic === 'HISTORY'
        ? `Tell me a fascinating historical fact or anecdote about ancestral human diets, hunting, or early nutrition. 
           Target audience level: ${stats.level}/30. 
           Adaptation: ${stats.level > 10 ? "Dive deep into specific tribes, anthropological studies, or less common historical events." : "Keep it broad, engaging, and focused on general hunter-gatherer lifestyle."}
           Focus on the evolutionary perspective.`
        : `Explain a scientific concept related to the carnivore diet (e.g., ketosis, bioavailability, insulin, inflammation). 
           Target audience level: ${stats.level}/30. 
           Adaptation: ${stats.level > 10 ? "Explain complex biochemical pathways (Krebs cycle, gluconeogenesis, mTOR)." : "Explain the basics of insulin, fat burning, and ketones in simple terms."}
           Make it educational and strictly factual.`;

      const result = await genAI.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      return result.text || "Information unavailable.";
    } catch (error: any) {
      if (error.message === 'MISSING_API_KEY') return "Knowledge Locked. Please enter API Key.";
      throw error;
    }
  });
};

export const generateMorningStretches = async (stats: UserStats): Promise<WorkoutPlan> => {
  return withRetry(async () => {
    try {
      const genAI = getGenAI();
      const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
      const phase = getPrimalPhase(stats.level);
      
      const prompt = `Design a Morning Mobility & Stretching routine for a Carnivore Diet follower.
      Status: Level ${stats.level}, Phase: ${phase.name}, Day: ${today}.
      Goal: Wake up the nervous system, open hips/shoulders.
      
      ADAPTATION INSTRUCTIONS:
      - Level 1-5 (Cub): Focus on simple, static stretches and basic dynamic movements (e.g. Cat-Cow, Arm Circles).
      - Level 6-15 (Hunter): Introduce complex flows, loaded mobility, and deep squat holds.
      - Level 16+ (Primal Beast): Advanced gymnastic mobility, bridge work, and high-intensity dynamic openers.
      
      Return strictly JSON data with a list of 5-7 exercises.
      `;

      const result = await genAI.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
              type: Type.OBJECT,
              properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  difficulty: { type: Type.STRING, enum: ['Beginner', 'Intermediate', 'Advanced', 'Primal'] },
                  exercises: {
                      type: Type.ARRAY,
                      items: {
                          type: Type.OBJECT,
                          properties: {
                              name: { type: Type.STRING },
                              duration: { type: Type.STRING, description: "e.g. 30s or 1 min" },
                              instruction: { type: Type.STRING },
                              type: { type: Type.STRING, enum: ['exercise'] }
                          },
                          required: ['name', 'duration', 'instruction', 'type']
                      }
                  }
              },
              required: ['title', 'description', 'duration', 'difficulty', 'exercises']
          }
        }
      });

      if (result.text) {
          return JSON.parse(result.text) as WorkoutPlan;
      }
      throw new Error("No data returned");
    } catch (error: any) {
      if (error.message === 'MISSING_API_KEY') throw new Error("Please add API Key.");
      throw error;
    }
  });
};

export const generateEveningWorkout = async (stats: UserStats): Promise<EveningWorkoutResponse> => {
  return withRetry(async () => {
    try {
      const genAI = getGenAI();
      const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
      const experience = stats.lifetimeStats.workoutsCompleted || 0;
      
      const prompt = `Design an Evening Workout for a Carnivore Athlete.
      Context: Day ${today}, User Level: ${stats.level}, Lifetime Workouts: ${experience}.
      Phase: ${getPrimalPhase(stats.level).name}
      
      PROGRESSIVE OVERLOAD & ADAPTATION INSTRUCTIONS:
      - The difficulty MUST match Level ${stats.level}.
      - Levels 1-5 (Cub): Stick to fundamentals (Pushups, Squats, Lunges, Planks). Focus on form and building base strength.
      - Levels 6-15 (Hunter): Introduce variations (Diamond Pushups, Bulgarian Split Squats, Pull-ups) and higher volume/intensity.
      - Levels 16+ (Primal Beast): ELITE variations (Pistol Squats, One-arm Pushups, Handstand work, Heavy Compound Lifts). Use intensity techniques (Supersets, AMRAP, Pause Reps).
      
      Requirements:
      1. Provide a UNIVERSAL Warmup.
      2. Provide a "Path of the Wolf" (Calisthenics/Bodyweight) Routine.
      3. Provide a "Path of the Bear" (Weighted/Iron) Routine.
      4. Provide a UNIVERSAL Cooldown.
      
      Structure the 'exercises' with reps/sets.
      Return strictly JSON.
      `;

      const exerciseSchema = {
          type: Type.OBJECT,
          properties: {
              name: { type: Type.STRING },
              sets: { type: Type.STRING },
              reps: { type: Type.STRING },
              duration: { type: Type.STRING, description: "Optional time duration" },
              instruction: { type: Type.STRING },
              type: { type: Type.STRING, enum: ['warmup', 'exercise', 'cooldown'] }
          },
          required: ['name', 'instruction', 'type']
      };

      const planSchema = {
          type: Type.OBJECT,
          properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              duration: { type: Type.STRING },
              difficulty: { type: Type.STRING, enum: ['Beginner', 'Intermediate', 'Advanced', 'Primal'] },
              exercises: { type: Type.ARRAY, items: exerciseSchema }
          },
          required: ['title', 'description', 'duration', 'difficulty', 'exercises']
      };

      const result = await genAI.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
              type: Type.OBJECT,
              properties: {
                  warmup: { type: Type.ARRAY, items: exerciseSchema },
                  wolfPath: planSchema,
                  bearPath: planSchema,
                  cooldown: { type: Type.ARRAY, items: exerciseSchema }
              },
              required: ['warmup', 'wolfPath', 'bearPath', 'cooldown']
          }
        }
      });

      if (result.text) {
          return JSON.parse(result.text) as EveningWorkoutResponse;
      }
      throw new Error("No data");
    } catch (error: any) {
      if (error.message === 'MISSING_API_KEY') throw new Error("Please set API Key.");
      throw error;
    }
  });
};

export const generateInspirationalQuote = async (): Promise<string> => {
  // We use a custom retry wrapper here because we don't want to throw an error 
  // if the quote fails after retries (it's non-essential).
  try {
    return await withRetry(async () => {
        const genAI = getGenAI();
        const prompt = `Generate a short, powerful, inspirational quote combining themes of the carnivore diet (meat, primal eating) and physical strength/fitness. 
        Constraint: Max 20 words. 
        Tone: Stoic, motivational, primal. 
        Output: Just the text, no quotation marks or attribution.`;

        const result = await genAI.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });

        return result.text?.trim() || "Eat meat, drink water, be strong.";
    });
  } catch (error: any) {
    if (error.message === 'MISSING_API_KEY') return "Configure API Key to see daily wisdom.";
    
    // Suppress console error for rate limits to avoid noise, but log others
    const isRateLimit = error?.status === 429 || error?.code === 429 || error?.message?.includes('429');
    if (!isRateLimit) {
        console.error("Quote Error:", error);
    }
    return "The hunt is its own reward.";
  }
};

export const calculateNutritionalInfo = async (foodLog: string): Promise<{ protein: string; fat: string }> => {
  return withRetry(async () => {
    try {
      const genAI = getGenAI();
      if (!foodLog || foodLog.trim().length < 3) throw new Error("Food log too short");

      const prompt = `Analyze the following food log from a carnivore diet perspective and calculate total protein and fat content.
      Food Log: "${foodLog}"
      
      Assume standard nutritional values for meat, eggs, tallow, butter, etc.
      Output strictly in JSON format.
      Example output: { "protein": "85g", "fat": "60g" }`;

      const result = await genAI.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              protein: { type: Type.STRING, description: "Total protein with unit" },
              fat: { type: Type.STRING, description: "Total fat with unit" }
            },
            required: ["protein", "fat"]
          }
        }
      });

      if (result.text) {
        return JSON.parse(result.text);
      }
      throw new Error("No data returned");
    } catch (error: any) {
      console.error("Nutrition Calc Error:", error);
      return { protein: "Key Required", fat: "Key Required" };
    }
  });
};
