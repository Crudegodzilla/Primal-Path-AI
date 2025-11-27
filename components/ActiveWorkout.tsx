
import React, { useState, useEffect, useRef } from 'react';
import { WorkoutPlan, EveningWorkoutResponse, Exercise } from '../types';
import { 
  Play, 
  Pause, 
  CheckCircle, 
  Circle, 
  ChevronRight, 
  ChevronLeft, 
  RefreshCw, 
  Timer,
  Dumbbell,
  Moon,
  Sun,
  Flame,
  PawPrint,
  Trophy,
  SkipForward,
  Plus,
  Minus
} from 'lucide-react';

interface ActiveWorkoutProps {
  type: 'STRETCH' | 'WORKOUT';
  data: WorkoutPlan | EveningWorkoutResponse | null;
  loading: boolean;
  onGenerate: () => void;
  onComplete: () => void;
  onStepComplete: () => void;
}

export const ActiveWorkout: React.FC<ActiveWorkoutProps> = ({ type, data, loading, onGenerate, onComplete, onStepComplete }) => {
  // Modes: 
  // 'IDLE' = No data loaded
  // 'SELECT' = Choosing Wolf vs Bear (Workout only)
  // 'OVERVIEW' = Viewing list before starting
  // 'ACTIVE' = Doing the workout
  // 'COMPLETE' = Finished screen
  const [mode, setMode] = useState<'IDLE' | 'SELECT' | 'OVERVIEW' | 'ACTIVE' | 'COMPLETE'>('IDLE');
  
  // Data State
  const [activePlan, setActivePlan] = useState<WorkoutPlan | null>(null);
  
  // Active Session State
  const [currentStep, setCurrentStep] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<boolean[]>([]);

  // Parse duration string into seconds
  const parseDuration = (str?: string) => {
    if (!str) return 0;
    // Extract numbers: "30s" -> 30, "1 min" -> 60, "1-2 min" -> 60
    const match = str.match(/(\d+)/);
    if (!match) return 0;
    let val = parseInt(match[0]);
    if (str.toLowerCase().includes('min')) val *= 60;
    return val;
  };

  // Sound Effect for Alarm
  const playAlarm = () => {
    try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContext) return;
        const ctx = new AudioContext();
        
        // Helper to synthesize a drum hit
        const playDrumHit = (startTime: number, startFreq: number, vol: number) => {
           const osc = ctx.createOscillator();
           const gain = ctx.createGain();
           
           osc.connect(gain);
           gain.connect(ctx.destination);
           
           // Pitch drop allows it to sound like a drum thud
           osc.frequency.setValueAtTime(startFreq, startTime);
           osc.frequency.exponentialRampToValueAtTime(10, startTime + 0.3); 
           
           // Volume decay
           gain.gain.setValueAtTime(vol, startTime);
           gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);
           
           osc.start(startTime);
           osc.stop(startTime + 0.3);
        };

        const now = ctx.currentTime;
        // Tribal Triplet Pattern: Dum... Dum... DUM!
        playDrumHit(now, 120, 0.6);        // Hit 1
        playDrumHit(now + 0.2, 120, 0.6);  // Hit 2
        playDrumHit(now + 0.4, 180, 1.0);  // Hit 3 (Louder/Higher)

    } catch (e) {
        console.error("Audio playback failed", e);
    }
  };

  // Update mode when data arrives
  useEffect(() => {
    if (data && mode === 'IDLE') {
      if (type === 'WORKOUT') {
        setMode('SELECT');
      } else {
        // Stretches go straight to plan
        setActivePlan(data as WorkoutPlan);
        setMode('OVERVIEW');
      }
    }
  }, [data, mode, type]);

  // Sync Timer with Step Change
  useEffect(() => {
    if (activePlan && mode === 'ACTIVE') {
        const ex = activePlan.exercises[currentStep];
        const seconds = parseDuration(ex.duration);
        setTimer(seconds);
        setIsTimerRunning(false);
    }
  }, [currentStep, activePlan, mode]);

  // Countdown Timer Logic
  useEffect(() => {
    let interval: number;
    if (isTimerRunning && timer > 0) {
      interval = window.setInterval(() => {
        setTimer(t => t - 1);
      }, 1000);
    } else if (isTimerRunning && timer === 0) {
        // Timer hit zero
        setIsTimerRunning(false);
        playAlarm();
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timer]);

  const selectPath = (path: 'WOLF' | 'BEAR') => {
    if (!data) return;
    const workoutData = data as EveningWorkoutResponse;
    const corePlan = path === 'WOLF' ? workoutData.wolfPath : workoutData.bearPath;
    
    // Merge Warmup + Core + Cooldown into one linear list
    const fullExercises = [
        ...workoutData.warmup.map(e => ({ ...e, type: 'warmup' as const })),
        ...corePlan.exercises.map(e => ({ ...e, type: 'exercise' as const })),
        ...workoutData.cooldown.map(e => ({ ...e, type: 'cooldown' as const }))
    ];

    setActivePlan({
        ...corePlan,
        exercises: fullExercises,
        duration: "Session" // aggregate duration logic could go here
    });
    setMode('OVERVIEW');
  };

  const startWorkout = () => {
    if (!activePlan) return;
    setCompletedSteps(new Array(activePlan.exercises.length).fill(false));
    setCurrentStep(0);
    // Initial timer set by effect
    setMode('ACTIVE');
  };

  const toggleTimer = () => {
    // If timer is 0 and we hit play, assume user wants to restart that step's timer? 
    // Or if it was 0 to begin with (no duration), maybe don't do anything or just toggle icon
    if (timer === 0 && !isTimerRunning) {
        // Optional: Could reset timer if it finished?
        // For now, let's just allow toggling if there is a duration logic, 
        // or if it's 0, it just stays 0 (user might use external timer).
        // But for "Reps", timer is 0.
    }
    setIsTimerRunning(!isTimerRunning);
  };

  const adjustTimer = (seconds: number) => {
    setTimer(prev => Math.max(0, prev + seconds));
  };

  const nextStep = () => {
    if (!activePlan) return;
    
    // Reward XP for completing the step
    onStepComplete();
    
    // Mark current as complete
    const newCompleted = [...completedSteps];
    newCompleted[currentStep] = true;
    setCompletedSteps(newCompleted);

    if (currentStep < activePlan.exercises.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      setMode('COMPLETE');
      onComplete();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // --- RENDERERS ---

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 p-8 border border-slate-800 rounded-xl bg-slate-900/50">
        <div className="relative">
          <div className="absolute inset-0 bg-rose-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
          <RefreshCw className="w-16 h-16 text-rose-500 animate-spin relative z-10" />
        </div>
        <h3 className="text-xl font-bold text-slate-200 mt-8 animate-pulse">Consulting the Ancestors...</h3>
        <p className="text-slate-400 mt-2">Designing your {type === 'STRETCH' ? 'mobility flow' : 'battle plan'}.</p>
      </div>
    );
  }

  if (mode === 'IDLE') {
    return (
      <div className="flex flex-col items-center justify-center h-96 p-8 border-2 border-dashed border-slate-800 rounded-xl text-center">
        {type === 'STRETCH' ? <Sun className="w-20 h-20 text-yellow-500/20 mb-6" /> : <Moon className="w-20 h-20 text-blue-500/20 mb-6" />}
        <h2 className="text-2xl font-bold text-slate-200 mb-2">
          {type === 'STRETCH' ? 'Morning Mobility' : 'Evening Hunt'}
        </h2>
        <p className="text-slate-500 mb-8 max-w-md">
          {type === 'STRETCH' 
            ? 'Wake up the nervous system. Align the spine. Prepare for the day.' 
            : 'Progressive overload training. Choose the Path of the Wolf (Bodyweight) or Bear (Iron).'}
        </p>
        <button 
          onClick={onGenerate}
          className="px-8 py-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-lg shadow-rose-900/20 transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
        >
          <Play className="w-5 h-5" />
          Generate Routine
        </button>
      </div>
    );
  }

  if (mode === 'SELECT') {
    const wData = data as EveningWorkoutResponse;
    return (
      <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
        <h2 className="text-2xl font-bold text-center mb-8 text-white">Choose Your Path</h2>
        <div className="grid md:grid-cols-2 gap-6">
            {/* WOLF PATH */}
            <div 
              onClick={() => selectPath('WOLF')}
              className="bg-slate-900 border border-slate-800 p-8 rounded-2xl cursor-pointer hover:border-blue-500 hover:bg-blue-900/10 transition-all group relative overflow-hidden text-center"
            >
                <div className="absolute top-0 right-0 p-20 bg-blue-500/5 rounded-full blur-2xl"></div>
                <PawPrint className="w-16 h-16 text-blue-500 mx-auto mb-6 group-hover:scale-110 transition-transform" />
                <h3 className="text-xl font-bold text-white mb-2">{wData.wolfPath.title}</h3>
                <p className="text-slate-400 text-sm mb-4">{wData.wolfPath.description}</p>
                <div className="inline-block px-3 py-1 rounded-full bg-slate-800 text-xs font-bold text-blue-400">Calisthenics Focus</div>
            </div>

            {/* BEAR PATH */}
            <div 
              onClick={() => selectPath('BEAR')}
              className="bg-slate-900 border border-slate-800 p-8 rounded-2xl cursor-pointer hover:border-rose-500 hover:bg-rose-900/10 transition-all group relative overflow-hidden text-center"
            >
                <div className="absolute top-0 right-0 p-20 bg-rose-500/5 rounded-full blur-2xl"></div>
                <Dumbbell className="w-16 h-16 text-rose-500 mx-auto mb-6 group-hover:scale-110 transition-transform" />
                <h3 className="text-xl font-bold text-white mb-2">{wData.bearPath.title}</h3>
                <p className="text-slate-400 text-sm mb-4">{wData.bearPath.description}</p>
                <div className="inline-block px-3 py-1 rounded-full bg-slate-800 text-xs font-bold text-rose-400">Weight Lifting Focus</div>
            </div>
        </div>
      </div>
    );
  }

  if (mode === 'OVERVIEW' && activePlan) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl animate-in fade-in duration-300">
        <div className="p-6 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center">
            <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    {type === 'STRETCH' ? <Sun className="w-5 h-5 text-yellow-500" /> : <Flame className="w-5 h-5 text-rose-500" />}
                    {activePlan.title}
                </h2>
                <p className="text-slate-400 text-sm mt-1">{activePlan.exercises.length} Exercises • {activePlan.difficulty}</p>
            </div>
            <button onClick={startWorkout} className="bg-rose-600 hover:bg-rose-700 text-white px-6 py-2 rounded-lg font-bold shadow-lg shadow-rose-900/20 transition-all">
                Begin
            </button>
        </div>
        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
            {activePlan.exercises.map((ex, idx) => (
                <div key={idx} className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-xl border border-slate-800">
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-slate-400 font-bold text-xs shrink-0">
                        {idx + 1}
                    </div>
                    <div className="flex-1">
                        <h4 className="font-bold text-slate-200">{ex.name}</h4>
                        <p className="text-xs text-slate-500">{ex.sets ? `${ex.sets} sets x ${ex.reps}` : ex.duration}</p>
                    </div>
                    {ex.type === 'warmup' && <span className="text-[10px] uppercase font-bold text-yellow-500 bg-yellow-900/20 px-2 py-1 rounded">Warmup</span>}
                    {ex.type === 'cooldown' && <span className="text-[10px] uppercase font-bold text-blue-500 bg-blue-900/20 px-2 py-1 rounded">Cool</span>}
                </div>
            ))}
        </div>
      </div>
    );
  }

  if (mode === 'ACTIVE' && activePlan) {
    const currentEx = activePlan.exercises[currentStep];
    const progress = ((currentStep) / activePlan.exercises.length) * 100;

    return (
      <div className="flex flex-col h-full bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl animate-in slide-in-from-right duration-300">
         {/* Progress Bar */}
         <div className="h-1 bg-slate-800 w-full">
            <div className="h-full bg-rose-500 transition-all duration-500" style={{ width: `${progress}%` }}></div>
         </div>

         <div className="flex-1 flex flex-col p-6 md:p-8">
            <div className="flex justify-between items-start mb-6">
                <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded ${
                    currentEx.type === 'warmup' ? 'text-yellow-400 bg-yellow-900/20' :
                    currentEx.type === 'cooldown' ? 'text-blue-400 bg-blue-900/20' :
                    'text-rose-400 bg-rose-900/20'
                }`}>
                    {currentEx.type === 'exercise' ? `Exercise ${currentStep + 1}` : currentEx.type}
                </span>
                <span className="text-slate-500 font-mono text-xs">
                    {currentStep + 1} / {activePlan.exercises.length}
                </span>
            </div>

            <h2 className="text-3xl md:text-4xl font-black text-white mb-2">{currentEx.name}</h2>
            
            {/* Target Stats */}
            <div className="flex gap-4 mb-6">
                {currentEx.sets && (
                    <div className="bg-slate-800 px-3 py-1 rounded border border-slate-700 text-slate-300 font-mono text-sm">
                        SETS: <span className="text-white font-bold">{currentEx.sets}</span>
                    </div>
                )}
                {currentEx.reps && (
                    <div className="bg-slate-800 px-3 py-1 rounded border border-slate-700 text-slate-300 font-mono text-sm">
                        REPS: <span className="text-white font-bold">{currentEx.reps}</span>
                    </div>
                )}
                {currentEx.duration && (
                    <div className="bg-slate-800 px-3 py-1 rounded border border-slate-700 text-slate-300 font-mono text-sm">
                        TIME: <span className="text-white font-bold">{currentEx.duration}</span>
                    </div>
                )}
            </div>

            {/* Instruction */}
            <div className="bg-slate-950/50 p-6 rounded-xl border border-slate-800 mb-8 flex-1">
                <p className="text-lg text-slate-300 leading-relaxed">{currentEx.instruction}</p>
            </div>

            {/* Controls */}
            <div className="flex flex-col gap-6">
                {/* Timer Section - Only show if there is a duration parsed or if user wants to track time */}
                <div className={`flex items-center justify-between bg-slate-800 rounded-xl p-4 border transition-colors ${timer === 0 && !isTimerRunning ? 'border-slate-700' : 'border-rose-500/50 bg-slate-800/80'}`}>
                    <div className="flex items-center gap-2 sm:gap-4">
                        <Timer className={`w-6 h-6 sm:w-8 sm:h-8 ${isTimerRunning ? 'text-rose-500 animate-pulse' : 'text-slate-500'}`} />
                        
                        <div className="flex items-center gap-2 bg-slate-900/50 rounded-lg px-2 py-1">
                            {!isTimerRunning && (
                                <button 
                                    onClick={() => adjustTimer(-10)} 
                                    className="p-1 hover:bg-slate-700 rounded text-slate-500 hover:text-rose-400 transition-colors"
                                    title="-10s"
                                >
                                    <Minus className="w-4 h-4" />
                                </button>
                            )}
                            
                            <span className={`text-2xl sm:text-3xl font-mono font-bold min-w-[80px] text-center ${timer === 0 && !isTimerRunning ? 'text-slate-500' : 'text-white'}`}>
                                {formatTime(timer)}
                            </span>

                            {!isTimerRunning && (
                                <button 
                                    onClick={() => adjustTimer(10)} 
                                    className="p-1 hover:bg-slate-700 rounded text-slate-500 hover:text-green-400 transition-colors"
                                    title="+10s"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>

                    <button 
                        onClick={toggleTimer}
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                            isTimerRunning ? 'bg-rose-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                        }`}
                        title="Toggle Timer"
                    >
                        {isTimerRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
                    </button>
                </div>

                {/* Nav Buttons */}
                <div className="flex gap-4">
                    <button 
                        onClick={prevStep}
                        disabled={currentStep === 0}
                        className="p-4 rounded-xl bg-slate-800 text-slate-400 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-700"
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                    <button 
                        onClick={nextStep}
                        className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl py-4 shadow-lg shadow-rose-900/20 transition-all flex items-center justify-center gap-2 group"
                    >
                        {currentStep === activePlan.exercises.length - 1 ? 'Finish Workout' : (
                          <>
                             Next Exercise
                             <SkipForward className="w-5 h-5 opacity-50 group-hover:opacity-100" />
                          </>
                        )}
                    </button>
                </div>
            </div>
         </div>
      </div>
    );
  }

  if (mode === 'COMPLETE') {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center p-8 animate-in zoom-in duration-500">
            <div className="relative mb-8">
                <div className="absolute inset-0 bg-yellow-500 blur-2xl opacity-20 rounded-full"></div>
                <Trophy className="w-32 h-32 text-yellow-500 relative z-10 drop-shadow-xl" />
            </div>
            <h2 className="text-4xl font-black text-white uppercase italic tracking-tighter mb-4">Victory!</h2>
            <p className="text-slate-400 max-w-md mb-8">
                You have completed the {activePlan?.title}. The body is stronger. The mind is sharper. XP has been awarded.
            </p>
            <button 
                onClick={() => { setMode('IDLE'); setActivePlan(null); }}
                className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all border border-slate-700"
            >
                Return to Base
            </button>
        </div>
    );
  }

  return null;
};
