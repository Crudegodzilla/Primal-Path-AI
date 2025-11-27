
import React from 'react';
import { Recipe } from '../types';
import { Flame, RefreshCw, AlertTriangle } from 'lucide-react';

interface RecipeCardProps {
  recipe: Recipe | null;
  loading: boolean;
  onGenerate: () => void;
  error?: string | null;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, loading, onGenerate, error }) => {
  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto w-full overflow-hidden">
      <div className="flex justify-between items-center mb-6 shrink-0">
        <h2 className="text-2xl font-bold text-rose-500 flex items-center gap-2">
          <Flame className="w-6 h-6" />
          Carnivore Kitchen
        </h2>
        <button
          onClick={onGenerate}
          disabled={loading}
          className={`flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-all shadow-lg shadow-rose-900/20 disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <UtensilsIcon className="w-4 h-4" />}
          {loading ? 'Cooking...' : 'New Recipe'}
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-900/20 border border-red-800 rounded-xl flex items-center gap-3 text-red-200 animate-in fade-in slide-in-from-top-2 shrink-0">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {!recipe && !loading && !error && (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 border-2 border-dashed border-slate-800 rounded-xl p-8">
          <UtensilsIcon className="w-16 h-16 mb-4 opacity-20" />
          <p>Press the button to generate a primal meal.</p>
        </div>
      )}

      {loading && !recipe && (
        <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-4">
          <div className="w-12 h-12 border-4 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 animate-pulse">Stalking a wild ribeye...</p>
        </div>
      )}

      {recipe && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="bg-gradient-to-r from-rose-900/50 to-slate-900 p-6 border-b border-slate-800 shrink-0">
            <div className="flex justify-between items-start gap-4">
              <div>
                <h3 className="text-2xl font-bold text-slate-100">{recipe.title}</h3>
                <p className="text-rose-200/80 mt-1 text-sm">{recipe.description}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${
                recipe.difficulty === 'Easy' ? 'border-green-800 text-green-400 bg-green-900/20' :
                recipe.difficulty === 'Medium' ? 'border-yellow-800 text-yellow-400 bg-yellow-900/20' :
                'border-red-800 text-red-400 bg-red-900/20'
              }`}>
                {recipe.difficulty}
              </span>
            </div>
            <div className="flex gap-4 mt-4 text-sm text-slate-400">
              <span>⏱ {recipe.prepTime}</span>
              <span className="flex gap-2">
                <span className="text-blue-400">P: {recipe.macros?.protein || '?'}</span>
                <span className="text-yellow-400">F: {recipe.macros?.fat || '?'}</span>
                <span className="text-green-400">C: {recipe.macros?.carbs || '?'}</span>
              </span>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar relative">
            <div className="p-6 grid md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-semibold text-rose-500 mb-3 uppercase tracking-wider text-sm sticky top-0 bg-slate-900 py-2 z-10 border-b border-slate-800/50 backdrop-blur-sm">Ingredients</h4>
                <ul className="space-y-2">
                  {recipe.ingredients?.map((ing, i) => (
                    <li key={i} className="flex items-start gap-2 text-slate-300 text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500/50 mt-1.5 shrink-0" />
                      {ing}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-rose-500 mb-3 uppercase tracking-wider text-sm sticky top-0 bg-slate-900 py-2 z-10 border-b border-slate-800/50 backdrop-blur-sm">Instructions</h4>
                <ol className="space-y-4">
                  {recipe.instructions?.map((step, i) => (
                    <li key={i} className="flex gap-3 text-slate-300 text-sm">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center text-xs font-mono">
                        {i + 1}
                      </span>
                      <span className="mt-0.5">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const UtensilsIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>
);
