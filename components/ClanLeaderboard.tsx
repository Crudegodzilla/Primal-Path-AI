
import React, { useMemo } from 'react';
import { UserStats } from '../types';
import { Users, Trophy, Medal, Crown, Shield, Sword, Flame } from 'lucide-react';

interface ClanLeaderboardProps {
  stats: UserStats;
}

interface Rival {
  id: string;
  name: string;
  xp: number;
  rank: number;
  isUser: boolean;
  avatarBg: string;
}

const BOT_NAMES = [
  "IronWolf", "RibeyeRick", "KetoSavage", "PaleoPete", "LionHeart", 
  "ApexSarah", "MeatEater99", "TallowTitan", "BoneMarrow", "LiverKing_Jr",
  "ZeroCarbZack", "PrimalPat", "SteakSteve", "CarnivoreCass"
];

export const ClanLeaderboard: React.FC<ClanLeaderboardProps> = ({ stats }) => {
  
  const leaderboardData = useMemo(() => {
    const userXP = stats.lifetimeStats.totalXPEarned;
    
    // 1. Create the User Object
    const userEntry: Rival = {
      id: 'user',
      name: 'YOU',
      xp: userXP,
      rank: 0, // Placeholder
      isUser: true,
      avatarBg: 'bg-rose-600'
    };

    // 2. Generate Rivals relative to user
    // We want some people ahead to chase, and some behind to feel good about
    const rivals: Rival[] = [];
    
    // Generate 3 "Legends" (Way ahead)
    rivals.push({ id: 'legend1', name: 'AncestralGod', xp: Math.max(userXP * 2, 50000), rank: 0, isUser: false, avatarBg: 'bg-yellow-500' });
    rivals.push({ id: 'legend2', name: 'AlphaPredator', xp: Math.max(userXP * 1.5, 25000), rank: 0, isUser: false, avatarBg: 'bg-purple-500' });
    rivals.push({ id: 'legend3', name: 'TheBeast', xp: Math.max(userXP * 1.2, 15000), rank: 0, isUser: false, avatarBg: 'bg-orange-500' });

    // Generate 6 "Pack Members" (Close to user)
    for (let i = 0; i < 6; i++) {
      const name = BOT_NAMES[i % BOT_NAMES.length];
      // Variance: +/- 2000 XP from user
      const variance = Math.floor(Math.random() * 4000) - 2000;
      const botXP = Math.max(100, userXP + variance);
      
      rivals.push({
        id: `bot-${i}`,
        name: name,
        xp: botXP,
        rank: 0,
        isUser: false,
        avatarBg: 'bg-slate-700'
      });
    }

    // 3. Combine and Sort
    const all = [...rivals, userEntry].sort((a, b) => b.xp - a.xp);

    // 4. Assign Ranks
    return all.map((entry, index) => ({
      ...entry,
      rank: index + 1
    }));

  }, [stats.lifetimeStats.totalXPEarned]);

  const userRank = leaderboardData.find(r => r.isUser)?.rank || 999;

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-6">
        <div>
           <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
             <Users className="w-8 h-8 text-rose-500" />
             The Primal Pack
           </h2>
           <p className="text-slate-400 text-sm">Global Rankings (Simulated)</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500 uppercase tracking-wider">Your Rank</div>
          <div className="text-2xl font-bold text-rose-500">#{userRank}</div>
        </div>
      </div>

      {/* Top 3 Podium (Visual) */}
      <div className="grid grid-cols-3 gap-4 mb-8 items-end">
        {leaderboardData.slice(0, 3).map((rival, index) => {
           // Order visually: 2nd, 1st, 3rd
           const orderClass = index === 0 ? 'order-2 scale-110' : index === 1 ? 'order-1' : 'order-3';
           const heightClass = index === 0 ? 'h-32' : index === 1 ? 'h-24' : 'h-20';
           
           return (
             <div key={rival.id} className={`flex flex-col items-center ${orderClass}`}>
                <div className="relative mb-2">
                   {index === 0 && <Crown className="w-8 h-8 text-yellow-500 absolute -top-8 left-1/2 -translate-x-1/2 animate-bounce" />}
                   <div className={`w-12 h-12 rounded-full ${rival.avatarBg} flex items-center justify-center font-bold text-white border-4 border-slate-900 shadow-xl`}>
                     {rival.name.substring(0, 2).toUpperCase()}
                   </div>
                </div>
                <div className={`w-full ${index === 0 ? 'bg-gradient-to-t from-yellow-600 to-yellow-500' : index === 1 ? 'bg-slate-500' : 'bg-orange-700'} rounded-t-lg ${heightClass} flex flex-col items-center justify-end pb-2 shadow-lg`}>
                   <span className="font-black text-slate-900 text-xl">{index + 1}</span>
                </div>
                <div className="mt-2 text-center">
                   <div className={`font-bold text-sm ${rival.isUser ? 'text-rose-400' : 'text-slate-300'}`}>{rival.name}</div>
                   <div className="text-xs text-slate-500 font-mono">{rival.xp.toLocaleString()} XP</div>
                </div>
             </div>
           )
        })}
      </div>

      {/* List */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-slate-800 bg-slate-950/50 flex text-xs font-bold text-slate-500 uppercase tracking-wider">
           <div className="w-16 text-center">Rank</div>
           <div className="flex-1">Clan Member</div>
           <div className="w-32 text-right">Lifetime XP</div>
        </div>
        
        <div className="overflow-y-auto max-h-[50vh] custom-scrollbar">
           {leaderboardData.slice(3).map((rival) => (
             <div 
               key={rival.id}
               className={`flex items-center p-4 border-b border-slate-800 transition-colors ${
                 rival.isUser ? 'bg-rose-900/20 hover:bg-rose-900/30' : 'hover:bg-slate-800/50'
               }`}
             >
               <div className="w-16 text-center font-mono font-bold text-slate-500">
                 #{rival.rank}
               </div>
               <div className="flex-1 flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full ${rival.avatarBg} flex items-center justify-center text-xs font-bold text-white`}>
                    {rival.name.substring(0, 1)}
                  </div>
                  <div>
                    <div className={`font-bold ${rival.isUser ? 'text-rose-400' : 'text-slate-300'}`}>
                      {rival.name} {rival.isUser && '(You)'}
                    </div>
                  </div>
               </div>
               <div className="w-32 text-right font-mono text-slate-400">
                 {rival.xp.toLocaleString()}
               </div>
             </div>
           ))}
        </div>
        
        {/* User Stats Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-between items-center">
           <div className="text-sm text-slate-400">
             To climb the ranks, complete more workouts and recipes.
           </div>
           <div className="flex items-center gap-2 text-rose-500 font-bold text-sm">
             <Flame className="w-4 h-4" />
             Hunt Harder
           </div>
        </div>
      </div>
    </div>
  );
};
