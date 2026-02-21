
import React, { useState, useEffect } from 'react';
import { User, AppView, Booster } from '../types';
import { Menu, Wallet, Gem, Crown, Sparkles, Diamond, Rocket, Zap, Timer } from 'lucide-react';
import { formatCompactNumber } from '../utils/format';
import { getLevelFromXp } from '../utils/leveling';

interface NavbarProps {
  user: User;
  onOpenSidebar: () => void;
  currentView: AppView;
  setView: (view: AppView) => void;
  t: (key: string) => string;
}

const Navbar: React.FC<NavbarProps> = ({ user, onOpenSidebar, currentView, setView, t }) => {
  const levelData = getLevelFromXp(user.totalXp || 0);
  const [activeBoosters, setActiveBoosters] = useState<Booster[]>([]);

  useEffect(() => {
    const updateBoosters = () => {
      const now = new Date();
      const valid = (user.activeBoosters || []).filter(b => new Date(b.expiry) > now);
      setActiveBoosters(valid);
    };
    updateBoosters();
    const interval = setInterval(updateBoosters, 1000);
    return () => clearInterval(interval);
  }, [user.activeBoosters]);

  return (
    <nav className="h-16 border-b border-white/10 glass flex items-center justify-between px-4 md:px-8 z-40 sticky top-0 transition-colors">
      <div className="flex items-center gap-4">
        <button onClick={onOpenSidebar} className="md:hidden p-2 hover:bg-indigo-500/10 rounded-lg">
          <Menu className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView(AppView.home)}>
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold italic text-white shadow-lg">S</div>
          <span className="font-bold text-xl hidden sm:block">SENZO</span>
        </div>
        
        {/* Active Boosters Display */}
        {activeBoosters.length > 0 && (
          <div className="hidden xl:flex items-center gap-2 ml-4">
             {activeBoosters.map(b => (
               <div key={b.id} className="flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/30 px-3 py-1 rounded-full text-[8px] font-black text-yellow-500 uppercase tracking-widest animate-in slide-in-from-left-2">
                  {b.label.includes('Tetra') ? <Rocket className="w-2.5 h-2.5" /> : <Zap className="w-2.5 h-2.5" />}
                  {Math.max(0, Math.floor((new Date(b.expiry).getTime() - Date.now()) / 60000))}m
               </div>
             ))}
          </div>
        )}

        <div className="hidden lg:flex flex-col gap-1 ml-4 min-w-[140px]">
          <div className="flex justify-between items-end">
            <span className="text-[9px] font-black uppercase text-indigo-400">Lv {levelData.level} - {levelData.title}</span>
            <span className="text-[9px] font-bold text-slate-500">{levelData.progress}%</span>
          </div>
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden border border-white/5">
            <div className="h-full bg-indigo-500 transition-all duration-1000 shadow-[0_0_8px_rgba(99,102,241,0.5)]" style={{ width: `${levelData.progress}%` }}></div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {user.isElite && (
          <div className="hidden sm:flex items-center gap-1 bg-red-500/10 px-3 py-1.5 rounded-full border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.3)] animate-pulse">
            <Diamond className="w-4 h-4 text-red-500" />
            <span className="text-[10px] font-black text-red-500 tracking-widest uppercase">ELITE</span>
          </div>
        )}
        
        {user.isPremium && !user.isElite && (
          <div className="hidden sm:flex items-center gap-1 bg-yellow-500/10 px-3 py-1.5 rounded-full border border-yellow-500/20 vip-glow">
            <Crown className="w-4 h-4 text-yellow-500" />
            <span className="text-[10px] font-black text-yellow-500 tracking-widest uppercase">VIP</span>
          </div>
        )}

        <div 
          onClick={() => setView(AppView.TOP_UP)}
          className="flex items-center gap-2 bg-slate-900/50 px-3 py-1.5 rounded-full border border-white/5 shadow-inner cursor-pointer hover:bg-white/5 transition-colors"
        >
          <Wallet className="w-4 h-4 text-yellow-500" />
          <span className="font-semibold text-sm tabular-nums">{formatCompactNumber(user.coins)}</span>
        </div>

        <div 
          onClick={() => setView(AppView.AURA_STORE)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/5 cursor-pointer hover:bg-white/5 transition-colors ${user.isElite ? 'bg-red-900/50 border-red-500/30' : ''}`}
        >
          <Diamond className="w-4 h-4 text-red-400" />
          <span className="font-semibold text-sm tabular-nums">{formatCompactNumber(user.diamonds || 0)}</span>
        </div>
        
        <div 
          onClick={() => setView(AppView.PC_STORE)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/5 cursor-pointer hover:bg-white/5 transition-colors ${user.isPremium ? 'bg-indigo-900/50 border-indigo-500/30' : 'opacity-50 grayscale'}`}
        >
          <Gem className="w-4 h-4 text-purple-400" />
          <span className="font-semibold text-sm tabular-nums">{formatCompactNumber(user.premiumCoins)}</span>
        </div>
        
        <div className="flex items-center gap-3 ml-2 group cursor-pointer" onClick={() => setView(AppView.PROFILE)}>
           <div className="hidden sm:block text-right">
              <p className={`text-[9px] font-black uppercase tracking-widest ${user.isElite ? 'text-red-500' : user.isPremium ? 'text-yellow-500' : 'text-slate-500'}`}>
                {levelData.title}
              </p>
              <div className="flex items-center gap-1 justify-end">
                <p className={`text-sm font-bold truncate max-w-[100px] ${user.activeStyle?.nameColor || 'text-white'}`}>{user.username}</p>
                {user.activeStyle?.badge && (
                  <span className="px-1.5 py-0.5 bg-red-600 text-[7px] font-black rounded-full text-white shadow animate-pulse">
                    {user.activeStyle.badge}
                  </span>
                )}
              </div>
           </div>
           <div className={`w-10 h-10 rounded-xl border-2 overflow-hidden transition-all relative ${user.activeStyle?.frameColor || (user.isElite ? 'border-red-500' : user.isPremium ? 'border-yellow-500/50' : 'border-white/20')}`}>
              <img src={user.avatar} className="w-full h-full object-cover" alt="User" />
              {user.isPremium && <Sparkles className="absolute bottom-0 right-0 w-3 h-3 text-yellow-500 animate-pulse" />}
           </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
