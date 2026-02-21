import React, { useState, useMemo } from 'react';
import { User } from '../types';
import { 
  Shield, Star, Gem, Flame, Trophy, Crown, Cpu, Code, Gift, CheckCircle2, Loader2, X, Sparkles, Lock, ArrowRight, Coins
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { formatCompactNumber } from '../utils/format';

interface RankGuideViewProps {
  user: User;
  // Updated updateBalance signature to match App.tsx
  updateBalance: (coins: number, pc?: number, diamonds?: number, extraData?: Partial<User>) => void;
  triggerCelebration: (msg: string) => void;
  t: (key: string) => string;
}

export const RANKS = [
  { name: 'Bronze', min: 0, color: 'text-slate-400', icon: Shield, reward: null },
  { name: 'Silver', min: 1000, color: 'text-gray-300', icon: Shield, reward: null },
  { name: 'Gold', min: 5000, color: 'text-yellow-500', icon: Star, reward: null },
  { name: 'Platinum', min: 15000, color: 'text-cyan-400', icon: Gem, reward: { coins: 500, pc: 5, label: 'Platinum Pack' } },
  { name: 'Diamond', min: 50000, color: 'text-blue-500', icon: Gem, reward: { coins: 1500, pc: 15, label: 'Diamond Box' } },
  { name: 'Master', min: 150000, color: 'text-purple-500', icon: Flame, reward: { coins: 5000, pc: 30, label: 'Master Pass' } },
  { name: 'Legendary', min: 500000, color: 'text-orange-500', icon: Trophy, reward: { coins: 15000, pc: 75, label: 'Legend Treasure' } },
  { name: 'Grand Player', min: 1500000, color: 'text-pink-500', icon: Crown, reward: { coins: 50000, pc: 200, label: 'Grand Chest' } },
  { name: 'Grand Master', min: 5000000, color: 'text-red-500', icon: Crown, reward: { coins: 150000, pc: 500, label: 'Master Reward' } },
  { name: 'Hacker', min: 15000000, color: 'text-emerald-500', icon: Cpu, reward: { coins: 500000, pc: 1000, label: 'Cyber Entity' } },
  { name: 'Developer', min: 50000000, color: 'text-indigo-400', icon: Code, reward: { coins: 1000000, pc: 5000, label: 'Architect Reality' } },
];

const RankGuideView: React.FC<RankGuideViewProps> = ({ user, updateBalance, triggerCelebration, t }) => {
  const [showFullRewardPage, setShowFullRewardPage] = useState(false);

  const pendingRewards = useMemo(() => {
    // Show ALL ranks that have rewards
    return RANKS.filter(r => r.reward);
  }, []);

  const handleClaim = (rank: any) => {
    if (user.claimedRankRewards?.includes(rank.name)) {
        toast.error("Already claimed!");
        return;
    }
    if (user.coins < rank.min) {
        toast.error(`Reach ${formatCompactNumber(rank.min)} coins first!`);
        return;
    }
    // Pass 0 for diamonds instead of null to match number type
    updateBalance(rank.reward.coins, rank.reward.pc, 0, {
      claimedRankRewards: [...(user.claimedRankRewards || []), rank.name]
    });
    triggerCelebration(`Rank Unlock: ${rank.name}!`);
    toast.success(`Claimed ${rank.reward.label}`);
  };

  if (showFullRewardPage) {
    return (
      <div className="fixed inset-0 z-[200] bg-black text-white overflow-y-auto animate-in fade-in duration-500">
         <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/20 to-black pointer-events-none"></div>
         <div className="max-w-4xl mx-auto py-20 px-6 relative z-10 space-y-20">
            <button onClick={() => setShowFullRewardPage(false)} className="fixed top-8 right-8 p-4 bg-white/5 rounded-full hover:bg-white/10 transition-all"><X className="w-8 h-8" /></button>
            <div className="text-center space-y-6">
               <div className="w-32 h-32 bg-indigo-600 rounded-[3rem] flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(79,70,229,0.5)] animate-royal-float">
                  <Gift className="w-16 h-16 text-white" />
               </div>
               <h1 className="text-7xl md:text-8xl font-black italic tracking-[0.1em] font-cinzel silver-text drop-shadow-2xl">S1 : THE BEGINNING</h1>
               <p className="text-slate-500 font-bold uppercase tracking-[0.4em]">{t('reward_center')}</p>
            </div>

            <div className="grid gap-6">
               {pendingRewards.map((rank, i) => {
                 const isUnlocked = user.coins >= rank.min;
                 const isClaimed = user.claimedRankRewards?.includes(rank.name);
                 
                 return (
                    <div key={i} className={`royal-border p-12 rounded-[4rem] flex flex-col md:flex-row items-center justify-between gap-8 group transition-all ${!isUnlocked ? 'opacity-50 grayscale' : 'hover:scale-[1.02]'}`}>
                        <div className="flex items-center gap-8">
                        <div className="w-20 h-20 bg-white/5 rounded-[2rem] flex items-center justify-center border border-white/10 group-hover:bg-indigo-600/20 transition-all">
                            <rank.icon className={`w-10 h-10 ${rank.color}`} />
                        </div>
                        <div>
                            <h3 className="text-4xl font-black royal-text">{rank.name} Pack</h3>
                            <div className="flex gap-4 mt-2">
                                <span className="text-emerald-400 font-black flex items-center gap-2"><Coins className="w-4 h-4" /> +{formatCompactNumber(rank.reward?.coins || 0)}</span>
                                <span className="text-purple-400 font-black flex items-center gap-2"><Gem className="w-4 h-4" /> +{formatCompactNumber(rank.reward?.pc || 0)} PC</span>
                            </div>
                        </div>
                        </div>
                        <button 
                            disabled={!isUnlocked || isClaimed}
                            onClick={() => handleClaim(rank)} 
                            className={`px-12 py-5 rounded-[2rem] font-black text-lg transition-all active:scale-95 shadow-2xl ${
                                isClaimed ? 'bg-slate-700 text-slate-400 cursor-not-allowed' : 
                                isUnlocked ? 'bg-white text-black hover:bg-yellow-400' : 'bg-slate-900 text-slate-600 cursor-not-allowed'
                            }`}
                        >
                            {isClaimed ? 'CLAIMED' : isUnlocked ? 'COLLECT REWARD' : 'LOCKED'}
                        </button>
                    </div>
                 );
               })}
            </div>
         </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-24 animate-in fade-in duration-700">
      <div className="text-center space-y-4">
        <h1 className="text-6xl md:text-7xl font-black italic uppercase tracking-[0.1em] font-cinzel silver-text drop-shadow-xl">S1 : THE BEGINNING</h1>
        <p className="text-slate-400 font-medium">{t('your_progression')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {RANKS.map((rank) => {
          const isUnlocked = user.coins >= rank.min;
          const isClaimed = user.claimedRankRewards?.includes(rank.name);
          const Icon = rank.icon;
          return (
            <div key={rank.name} className={`bg-slate-900 rounded-[3rem] p-10 flex flex-col justify-between border-2 transition-all ${isUnlocked ? 'border-indigo-600 shadow-2xl scale-[1.02]' : 'border-white/5 opacity-50 grayscale'}`}>
               <div>
                  <Icon className={`w-12 h-12 mb-6 ${rank.color}`} />
                  <h3 className="text-2xl font-black text-white">{rank.name}</h3>
                  <p className="text-xs font-bold text-slate-500 uppercase mt-1">{formatCompactNumber(rank.min)} Coins</p>
               </div>
               {rank.reward && (
                 <button onClick={() => setShowFullRewardPage(true)} className={`mt-10 py-5 rounded-2xl font-black flex items-center justify-center gap-3 transition-all ${isClaimed ? 'bg-slate-800 text-slate-500' : isUnlocked ? 'bg-indigo-600 text-white hover:bg-indigo-500' : 'bg-slate-950 text-slate-700'}`}>
                   {isClaimed ? 'CLAIMED' : isUnlocked ? 'COLLECT REWARD' : 'LOCKED'}
                   <ArrowRight className="w-5 h-5" />
                 </button>
               )}
            </div>
          );
        })}
      </div>
      
      <button onClick={() => setShowFullRewardPage(true)} className="fixed bottom-24 right-8 w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-2xl animate-royal-float border-4 border-slate-950">
         <Gift className="w-10 h-10" />
      </button>
    </div>
  );
};

export default RankGuideView;