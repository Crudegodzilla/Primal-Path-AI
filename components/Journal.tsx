
import React, { useState, useEffect } from 'react';
import { JournalEntry } from '../types';
import { 
  NotebookPen, 
  Calendar, 
  Save, 
  PlusCircle, 
  Trash2, 
  Pencil, 
  ChevronRight, 
  Flame, 
  Target, 
  CheckCircle, 
  Circle,
  X,
  Beef,
  Calculator,
  ArrowLeft,
  Search,
  Filter,
  AlertOctagon
} from 'lucide-react';
import { calculateNutritionalInfo } from '../services/geminiService';

interface JournalProps {
  onInteraction: (xp: number) => void;
}

const MOODS = [
  { label: 'Fierce', icon: '🔥', color: 'text-rose-500', bg: 'bg-rose-500/10' },
  { label: 'Focused', icon: '🎯', color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { label: 'Neutral', icon: '😐', color: 'text-slate-400', bg: 'bg-slate-500/10' },
  { label: 'Resting', icon: '🌙', color: 'text-purple-500', bg: 'bg-purple-500/10' },
  { label: 'Struggling', icon: '🌩️', color: 'text-orange-500', bg: 'bg-orange-500/10' },
];

const STORAGE_KEY = 'primal_journal_entries';

export const Journal: React.FC<JournalProps> = ({ onInteraction }) => {
  const [entries, setEntries] = useState<JournalEntry[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  
  const [view, setView] = useState<'list' | 'edit' | 'view'>('list');
  const [currentEntry, setCurrentEntry] = useState<JournalEntry | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState<string | null>(null);
  
  // Archive Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMood, setSelectedMood] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  const handleNewEntry = () => {
    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      title: '',
      mood: 'Focused',
      reflection: '',
      nutrition: { protein: '', fat: '', notes: '' },
      goals: []
    };
    setCurrentEntry(newEntry);
    setView('edit');
  };

  const handleViewEntry = (entry: JournalEntry) => {
    setCurrentEntry(entry);
    setView('view');
  };

  const handleEditEntry = (entry: JournalEntry, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentEntry(JSON.parse(JSON.stringify(entry))); // Deep copy
    setView('edit');
  };

  const handleDeleteEntry = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setEntryToDelete(id);
  };

  const confirmDelete = () => {
    if (entryToDelete) {
      setEntries(prev => prev.filter(e => e.id !== entryToDelete));
      // If we are currently viewing or editing the entry being deleted, go back to list
      if (currentEntry?.id === entryToDelete) {
        setView('list');
        setCurrentEntry(null);
      }
      setEntryToDelete(null);
    }
  };

  const handleSave = () => {
    if (!currentEntry) return;

    if (!currentEntry.title.trim()) {
      alert("A journal entry must have a title.");
      return;
    }

    setEntries(prev => {
      const existingIndex = prev.findIndex(e => e.id === currentEntry.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = currentEntry;
        return updated;
      } else {
        onInteraction(20); // Award XP for new entry
        return [currentEntry, ...prev];
      }
    });
    setView('view'); // Go to view mode after save instead of list
  };

  const addGoal = () => {
    if (!currentEntry) return;
    setCurrentEntry({
      ...currentEntry,
      goals: [...currentEntry.goals, { id: Date.now().toString(), text: '', completed: false }]
    });
  };

  const updateGoal = (id: string, text: string) => {
    if (!currentEntry) return;
    setCurrentEntry({
      ...currentEntry,
      goals: currentEntry.goals.map(g => g.id === id ? { ...g, text } : g)
    });
  };

  const toggleGoal = (id: string) => {
    if (!currentEntry) return;
    setCurrentEntry({
      ...currentEntry,
      goals: currentEntry.goals.map(g => g.id === id ? { ...g, completed: !g.completed } : g)
    });
  };

  const removeGoal = (id: string) => {
    if (!currentEntry) return;
    setCurrentEntry({
      ...currentEntry,
      goals: currentEntry.goals.filter(g => g.id !== id)
    });
  };

  const handleCalculateMacros = async () => {
    if (!currentEntry?.nutrition.notes) {
      alert("Please log your food in the 'Feast Log' first.");
      return;
    }
    setCalculating(true);
    try {
      const result = await calculateNutritionalInfo(currentEntry.nutrition.notes);
      setCurrentEntry({
        ...currentEntry,
        nutrition: {
          ...currentEntry.nutrition,
          protein: result.protein,
          fat: result.fat
        }
      });
    } catch (e) {
      console.error(e);
      alert("Could not calculate macros. Try simplifying your food log.");
    } finally {
      setCalculating(false);
    }
  };

  // Filter Logic
  const filteredEntries = entries.filter(entry => {
    const matchesSearch = 
      searchTerm === '' || 
      entry.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      entry.reflection.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.goals.some(g => g.text.toLowerCase().includes(searchTerm.toLowerCase()));
      
    const matchesMood = selectedMood ? entry.mood === selectedMood : true;
    
    return matchesSearch && matchesMood;
  });

  return (
    <>
      {/* Delete Confirmation Modal */}
      {entryToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full shadow-2xl p-6 relative">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-red-900/20 rounded-full flex items-center justify-center mb-4">
                <Trash2 className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Burn this entry?</h3>
              <p className="text-slate-400 text-sm mb-6">This action cannot be undone. The entry will be lost to the void.</p>
              <div className="flex gap-3 w-full">
                <button 
                  onClick={() => setEntryToDelete(null)}
                  className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-colors shadow-lg shadow-red-900/20"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- RENDER LIST VIEW --- */}
      {view === 'list' && (
        <div className="flex flex-col h-full max-w-4xl mx-auto w-full animate-in fade-in duration-500">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
              <NotebookPen className="w-8 h-8 text-rose-500" />
              The Chronicle
            </h2>
            <button
              onClick={handleNewEntry}
              className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-all shadow-lg shadow-rose-900/20"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden md:inline">Log Day</span>
              <span className="md:hidden">New</span>
            </button>
          </div>

          {/* Search & Filter Bar */}
          <div className="mb-6 space-y-4">
             <div className="flex flex-col md:flex-row gap-4">
               <div className="relative flex-1">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                 <input 
                   type="text" 
                   placeholder="Search your chronicle (titles, notes, goals)..." 
                   value={searchTerm}
                   onChange={e => setSearchTerm(e.target.value)}
                   className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-4 py-3 text-sm focus:border-rose-500 outline-none text-white placeholder:text-slate-600 transition-all focus:ring-1 focus:ring-rose-500/50"
                 />
               </div>
               
               {/* Mood Filters */}
               <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar items-center">
                 <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-2 shrink-0 flex items-center gap-1">
                   <Filter className="w-3 h-3" /> Filter:
                 </div>
                 <button 
                    onClick={() => setSelectedMood(null)} 
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all shrink-0 ${!selectedMood ? 'bg-slate-200 text-slate-900 border-slate-200' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                 >
                   All
                 </button>
                 {MOODS.map(m => (
                   <button 
                     key={m.label} 
                     onClick={() => setSelectedMood(m.label === selectedMood ? null : m.label)} 
                     className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all shrink-0 flex items-center gap-1 ${
                       selectedMood === m.label 
                         ? `${m.bg} ${m.color} border-${m.color.split('-')[1]}-500/50` 
                         : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                     }`}
                   >
                     <span>{m.icon}</span>
                     <span>{m.label}</span>
                   </button>
                 ))}
               </div>
             </div>
             
             {/* Stats Summary */}
             <div className="flex gap-4 text-xs text-slate-500 font-mono border-b border-slate-800 pb-4">
               <span>TOTAL ENTRIES: <span className="text-white font-bold">{entries.length}</span></span>
               {filteredEntries.length !== entries.length && (
                 <span>FOUND: <span className="text-rose-400 font-bold">{filteredEntries.length}</span></span>
               )}
             </div>
          </div>

          {entries.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 border-2 border-dashed border-slate-800 rounded-xl p-8">
              <NotebookPen className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-lg">Your chronicle is empty.</p>
              <p className="text-sm opacity-50">Start logging your hunt, feast, and progress.</p>
            </div>
          ) : filteredEntries.length === 0 ? (
             <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-8">
              <Search className="w-12 h-12 mb-4 opacity-20" />
              <p className="text-lg">No entries found.</p>
              <button onClick={() => {setSearchTerm(''); setSelectedMood(null)}} className="text-rose-500 hover:underline mt-2">Clear Filters</button>
            </div>
          ) : (
            <div className="grid gap-4 overflow-y-auto pb-20 custom-scrollbar content-start">
              {filteredEntries.map(entry => {
                const moodData = MOODS.find(m => m.label === entry.mood) || MOODS[2];
                return (
                  <div 
                    key={entry.id} 
                    onClick={() => handleViewEntry(entry)}
                    className="bg-slate-900 border border-slate-800 p-6 rounded-xl hover:border-rose-500/50 hover:bg-slate-800/50 transition-all group relative cursor-pointer"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-4">
                         {/* Date Box */}
                         <div className="flex flex-col items-center justify-center bg-slate-950 border border-slate-800 rounded-lg p-2 w-14 h-14 shrink-0">
                            <span className="text-xs text-slate-500 font-bold uppercase">{new Date(entry.date).toLocaleString('default', { month: 'short' })}</span>
                            <span className="text-xl font-bold text-white leading-none">{new Date(entry.date).getDate()}</span>
                         </div>
                         
                         <div>
                           <h3 className="font-bold text-slate-200 text-lg group-hover:text-rose-400 transition-colors">{entry.title || 'Untitled Entry'}</h3>
                           <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                             <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full ${moodData.bg} ${moodData.color} border border-${moodData.color.split('-')[1]}-500/20`}>
                               {moodData.icon} {moodData.label}
                             </span>
                             <span>•</span>
                             <span>{new Date(entry.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                           </div>
                         </div>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={(e) => handleEditEntry(entry, e)} 
                          className="p-2 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-colors"
                          title="Edit Entry"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={(e) => handleDeleteEntry(entry.id, e)} 
                          className="p-2 hover:bg-slate-700 rounded text-slate-400 hover:text-red-500 transition-colors"
                          title="Delete Entry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    {entry.reflection && (
                      <p className="text-slate-400 text-sm line-clamp-2 mt-3 pl-[4.5rem] border-l-2 border-slate-800 ml-2">
                        {entry.reflection}
                      </p>
                    )}
                    
                    {(entry.nutrition.protein || entry.nutrition.fat) && (
                      <div className="mt-4 pl-[5rem] flex gap-4 text-xs font-mono">
                         {entry.nutrition.protein && (
                           <span className="flex items-center gap-1 text-rose-400 bg-rose-900/10 px-2 py-1 rounded">
                             <Beef className="w-3 h-3" /> P: {entry.nutrition.protein}
                           </span>
                         )}
                         {entry.nutrition.fat && (
                           <span className="flex items-center gap-1 text-yellow-400 bg-yellow-900/10 px-2 py-1 rounded">
                             <Flame className="w-3 h-3" /> F: {entry.nutrition.fat}
                           </span>
                         )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* --- RENDER DETAIL VIEW (READ ONLY) --- */}
      {view === 'view' && currentEntry && (
        <div className="flex flex-col h-full max-w-3xl mx-auto w-full animate-in slide-in-from-right duration-300">
          <div className="flex justify-between items-center mb-6">
            <button onClick={() => setView('list')} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
              Back to Chronicle
            </button>
            <div className="flex gap-2">
              <button
                onClick={() => handleEditEntry(currentEntry)}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-all border border-slate-700"
              >
                <Pencil className="w-4 h-4" />
                Edit
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex-1 flex flex-col shadow-2xl relative">
            <div className="overflow-y-auto p-8 space-y-8 custom-scrollbar">
              
              {/* Header Info */}
              <div>
                <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                  <Calendar className="w-4 h-4" />
                  {new Date(currentEntry.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">{currentEntry.title}</h1>
                <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border ${MOODS.find(m => m.label === currentEntry.mood)?.bg || MOODS[2].bg} ${MOODS.find(m => m.label === currentEntry.mood)?.color || MOODS[2].color} border-${(MOODS.find(m => m.label === currentEntry.mood)?.color || MOODS[2].color).split('-')[1]}-500/30`}>
                  <span>{MOODS.find(m => m.label === currentEntry.mood)?.icon || '😐'}</span>
                  <span className="font-bold text-sm">{currentEntry.mood}</span>
                </div>
              </div>

              <div className="h-px bg-slate-800" />

              {/* Reflection Text */}
              <div className="prose prose-invert max-w-none">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Reflection</h3>
                <div className="text-slate-200 leading-relaxed whitespace-pre-wrap">
                  {currentEntry.reflection || <span className="text-slate-600 italic">No reflection recorded.</span>}
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid md:grid-cols-2 gap-6">
                
                {/* Feast Card */}
                <div className="bg-slate-950/50 rounded-xl p-5 border border-slate-800">
                  <h3 className="flex items-center gap-2 font-bold text-rose-500 mb-4">
                    <Beef className="w-5 h-5" />
                    The Feast
                  </h3>
                  {currentEntry.nutrition.notes ? (
                    <>
                      <p className="text-sm text-slate-400 mb-4 italic">"{currentEntry.nutrition.notes}"</p>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-slate-900 rounded p-2 text-center border border-slate-800">
                          <div className="text-xs text-slate-500 uppercase">Protein</div>
                          <div className="text-rose-400 font-mono font-bold">{currentEntry.nutrition.protein || '-'}</div>
                        </div>
                        <div className="bg-slate-900 rounded p-2 text-center border border-slate-800">
                          <div className="text-xs text-slate-500 uppercase">Fat</div>
                          <div className="text-yellow-400 font-mono font-bold">{currentEntry.nutrition.fat || '-'}</div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-slate-600 text-sm italic">No food logged.</p>
                  )}
                </div>

                {/* Hunt Card */}
                <div className="bg-slate-950/50 rounded-xl p-5 border border-slate-800">
                  <h3 className="flex items-center gap-2 font-bold text-blue-500 mb-4">
                    <Target className="w-5 h-5" />
                    The Hunt
                  </h3>
                  {currentEntry.goals.length > 0 ? (
                    <ul className="space-y-3">
                      {currentEntry.goals.map(g => (
                        <li key={g.id} className="flex items-start gap-2 text-sm">
                          {g.completed ? (
                            <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-600 shrink-0" />
                          )}
                          <span className={g.completed ? 'text-slate-500 line-through' : 'text-slate-300'}>
                            {g.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-600 text-sm italic">No goals tracked.</p>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* --- RENDER EDITOR VIEW --- */}
      {view === 'edit' && currentEntry && (
        <div className="flex flex-col h-full max-w-3xl mx-auto w-full animate-in slide-in-from-right duration-300">
          {/* Editor Header */}
          <div className="flex justify-between items-center mb-6">
            <button onClick={() => setView('list')} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
              <ChevronRight className="w-5 h-5 rotate-180" />
              Back
            </button>
            <div className="flex gap-2">
              <button
                onClick={(e) => handleDeleteEntry(currentEntry.id, e)}
                className="px-4 py-2 text-red-400 hover:bg-red-900/20 rounded-lg transition-all"
              >
                Discard
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-6 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-all shadow-lg shadow-rose-900/20 font-bold"
              >
                <Save className="w-4 h-4" />
                Save Entry
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex-1 flex flex-col shadow-2xl">
            <div className="overflow-y-auto p-6 space-y-8 custom-scrollbar">
              
              {/* Title & Mood */}
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Entry Title..."
                  value={currentEntry.title}
                  onChange={(e) => setCurrentEntry({...currentEntry, title: e.target.value})}
                  className="w-full bg-transparent text-3xl font-bold text-white placeholder:text-slate-600 focus:outline-none"
                />
                
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 block">Mental State</label>
                  <div className="flex flex-wrap gap-2">
                    {MOODS.map((m) => (
                      <button
                        key={m.label}
                        onClick={() => setCurrentEntry({...currentEntry, mood: m.label as any})}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${
                          currentEntry.mood === m.label
                            ? `${m.bg} ${m.color} border-${m.color.split('-')[1]}-500/50`
                            : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'
                        }`}
                      >
                        <span>{m.icon}</span>
                        <span className="text-sm font-medium">{m.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="h-px bg-slate-800" />

              {/* The Feast (Nutrition) */}
              <div>
                 <div className="flex justify-between items-center mb-4">
                    <h3 className="flex items-center gap-2 text-lg font-bold text-rose-500">
                      <Beef className="w-5 h-5" />
                      The Feast (Log Intake)
                    </h3>
                    <button 
                      onClick={handleCalculateMacros}
                      disabled={calculating || !currentEntry.nutrition.notes}
                      className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-rose-400 rounded-lg text-xs font-bold border border-slate-700 transition-all disabled:opacity-50"
                    >
                      {calculating ? (
                        <div className="animate-spin w-3 h-3 border-2 border-rose-500 border-t-transparent rounded-full" />
                      ) : (
                        <Calculator className="w-3 h-3" />
                      )}
                      {calculating ? 'Analyzing...' : 'Auto-Calculate Macros'}
                    </button>
                 </div>

                 <div className="space-y-4">
                   <div className="space-y-2">
                     <label className="text-xs text-slate-500 uppercase font-semibold">Feast Log / Notes</label>
                     <textarea 
                       placeholder="e.g. 2lbs Ribeye, 4 tbsp Butter, 6 Eggs..."
                       value={currentEntry.nutrition.notes}
                       onChange={(e) => setCurrentEntry({...currentEntry, nutrition: {...currentEntry.nutrition, notes: e.target.value}})}
                       className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-200 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500 min-h-[80px]"
                     />
                   </div>
                   
                   <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                       <label className="text-xs text-slate-500 uppercase font-semibold">Total Protein</label>
                       <input 
                         type="text" 
                         placeholder="Calculated..."
                         value={currentEntry.nutrition.protein}
                         readOnly
                         className="w-full bg-slate-800/50 border border-slate-800 rounded-lg px-4 py-3 text-sm text-rose-400 font-mono focus:outline-none cursor-not-allowed"
                       />
                     </div>
                     <div className="space-y-2">
                       <label className="text-xs text-slate-500 uppercase font-semibold">Total Fats</label>
                       <input 
                         type="text" 
                         placeholder="Calculated..."
                         value={currentEntry.nutrition.fat}
                         readOnly
                         className="w-full bg-slate-800/50 border border-slate-800 rounded-lg px-4 py-3 text-sm text-yellow-400 font-mono focus:outline-none cursor-not-allowed"
                       />
                     </div>
                   </div>
                 </div>
              </div>

              <div className="h-px bg-slate-800" />

              {/* The Hunt (Goals) */}
              <div>
                 <div className="flex justify-between items-center mb-4">
                   <h3 className="flex items-center gap-2 text-lg font-bold text-blue-500">
                     <Target className="w-5 h-5" />
                     The Hunt (Goals)
                   </h3>
                   <button onClick={addGoal} className="text-xs flex items-center gap-1 text-slate-400 hover:text-white bg-slate-800 px-2 py-1 rounded">
                     <PlusCircle className="w-3 h-3" /> Add Goal
                   </button>
                 </div>
                 
                 <div className="space-y-3">
                   {currentEntry.goals.map((goal, index) => (
                     <div key={goal.id} className="flex items-center gap-3 animate-in fade-in duration-300">
                       <button onClick={() => toggleGoal(goal.id)} className="text-slate-500 hover:text-green-500 transition-colors">
                         {goal.completed ? <CheckCircle className="w-5 h-5 text-green-500" /> : <Circle className="w-5 h-5" />}
                       </button>
                       <input
                         type="text"
                         value={goal.text}
                         onChange={(e) => updateGoal(goal.id, e.target.value)}
                         placeholder="Goal description..."
                         className={`flex-1 bg-transparent border-b border-slate-800 py-1 text-sm focus:outline-none focus:border-blue-500 transition-all ${goal.completed ? 'text-slate-600 line-through' : 'text-slate-200'}`}
                       />
                       <button onClick={() => removeGoal(goal.id)} className="text-slate-600 hover:text-red-500">
                         <X className="w-4 h-4" />
                       </button>
                     </div>
                   ))}
                   {currentEntry.goals.length === 0 && (
                     <p className="text-sm text-slate-600 italic">No targets set for today.</p>
                   )}
                 </div>
              </div>

              <div className="h-px bg-slate-800" />

              {/* Reflections */}
              <div className="flex-1 flex flex-col min-h-[200px]">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Reflections</label>
                <textarea
                  placeholder="Reflect on your progress, energy levels, and mental clarity..."
                  value={currentEntry.reflection}
                  onChange={(e) => setCurrentEntry({...currentEntry, reflection: e.target.value})}
                  className="flex-1 w-full bg-slate-950 border border-slate-800 rounded-lg p-4 text-slate-200 leading-relaxed focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500 resize-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
