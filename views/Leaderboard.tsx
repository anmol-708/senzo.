import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { LeaderboardEntry, User } from '../types';
import { 
  Trophy, Crown, Users, Shield, Star, Gem, Flame, Cpu, Code, Coins, MapPin, Filter, X, EyeOff, Search, Globe, Gift, Award
} from 'lucide-react';
import { formatCompactNumber } from '../utils/format';

interface LeaderboardViewProps {
  currentUser: User;
  t: (key: string) => string;
}

const RANKS = [
  { name: 'Bronze', min: 0, color: 'text-slate-400', bg: 'bg-slate-400/10', border: 'border-slate-400/20', icon: Shield },
  { name: 'Silver', min: 1000, color: 'text-gray-300', bg: 'bg-gray-300/10', border: 'border-gray-300/20', icon: Shield },
  { name: 'Gold', min: 5000, color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', icon: Star },
  { name: 'Platinum', min: 15000, color: 'text-cyan-400', bg: 'bg-cyan-400/10', border: 'border-cyan-400/20', icon: Gem },
  { name: 'Diamond', min: 50000, color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20', icon: Gem },
  { name: 'Master', min: 150000, color: 'text-purple-500', bg: 'bg-purple-500/10', border: 'border-purple-500/20', icon: Flame },
  { name: 'Legendary', min: 500000, color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20', icon: Trophy },
  { name: 'Grand Player', min: 1500000, color: 'text-pink-500', bg: 'bg-pink-500/10', border: 'border-pink-500/20', icon: Crown },
  { name: 'Grand Master', min: 5000000, color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', icon: Crown },
  { name: 'Hacker', min: 15000000, color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', icon: Cpu },
  { name: 'Developer', min: 50000000, color: 'text-indigo-400', bg: 'bg-indigo-400/10', border: 'border-indigo-400/20', icon: Code },
];

const REWARD_TYPES = [
  "Platinum Pack",
  "Diamond Box",
  "Master Pass",
  "Legend Treasure",
  "Grand Chest",
  "Master Reward",
  "Cyber Entity",
  "Architect Reality"
];

const getRankData = (coins: number) => {
  return [...RANKS].reverse().find(r => coins >= r.min) || RANKS[0];
};

const LeaderboardView: React.FC<LeaderboardViewProps> = ({ currentUser, t }) => {
  const [players, setPlayers] = useState<(LeaderboardEntry)[]>([]);
  const [filters, setFilters] = useState({ state: '', country: '', region: '', rank: '', reward: '' });

  const syncData = useCallback(() => {
    const registryData = localStorage.getItem('gr_registry');
    if (!registryData) return;
    const registry = JSON.parse(registryData);
    const sorted = registry.sort((a: any, b: any) => b.coins - a.coins);
    setPlayers(sorted.map((p: any) => ({ ...p, isCurrentUser: p.email.toLowerCase() === currentUser.email.toLowerCase() })));
  }, [currentUser.email]);

  useEffect(() => {
    syncData();
    const interval = setInterval(syncData, 5000);
    return () => clearInterval(interval);
  }, [syncData]);

  const filteredPlayers = useMemo(() => {
    return players.filter(p => {
      const loc = p.location || { state: '', country: '', region: '' };
      const rankName = getRankData(p.coins).name;
      const hasReward = filters.reward ? p.claimedRankRewards?.includes(filters.reward) : true;
      
      return (!filters.state || loc.state.toLowerCase().includes(filters.state.toLowerCase())) &&
             (!filters.country || loc.country.toLowerCase().includes(filters.country.toLowerCase())) &&
             (!filters.region || loc.region.toLowerCase().includes(filters.region.toLowerCase())) &&
             (!filters.rank || rankName === filters.rank) &&
             hasReward;
    });
  }, [players, filters]);

  const uniqueLocations = useMemo(() => {
    const states = new Set<string>();
    const countries = new Set<string>();
    const regions = new Set<string>();
    players.forEach(p => {
      if (p.location?.state) states.add(p.location.state);
      if (p.location?.country) countries.add(p.location.country);
      if (p.location?.region) regions.add(p.location.region);
    });
    return { states: Array.from(states), countries: Array.from(countries), regions: Array.from(regions) };
  }, [players]);

  return (
    <div className="space-y-10 pb-24 animate-in fade-in duration-700">
      {/* Prominent Country Selection */}
      <section className="bg-indigo-600 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-[80px] rounded-full group-hover:bg-white/20 transition-all"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
              <Globe className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-black italic tracking-tighter">Global Hub</h2>
              <p className="text-indigo-100 text-xs font-bold uppercase tracking-widest opacity-80">Filter by Nation Node</p>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {['', ...uniqueLocations.countries].map(c => (
              <button 
                key={c} 
                onClick={() => setFilters({ ...filters, country: c })}
                className={`px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all border ${filters.country === c ? 'bg-white text-indigo-600 border-white' : 'bg-transparent text-white border-white/20 hover:bg-white/10'}`}
              >
                {c || 'All Nations'}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Advanced Filtering */}
      <div className="bg-slate-900 border border-white/10 rounded-[2.5rem] p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 shadow-xl">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2 flex items-center gap-2">
            <MapPin className="w-3 h-3" /> State / UT
          </label>
          <select value={filters.state} onChange={e => setFilters({...filters, state: e.target.value})} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-xs font-black uppercase tracking-widest appearance-none outline-none focus:ring-1 focus:ring-indigo-600">
            <option value="">{t('all_states')}</option>
            {uniqueLocations.states.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2 flex items-center gap-2">
            <Trophy className="w-3 h-3" /> Player Rank
          </label>
          <select value={filters.rank} onChange={e => setFilters({...filters, rank: e.target.value})} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-xs font-black uppercase tracking-widest appearance-none outline-none focus:ring-1 focus:ring-indigo-600">
            <option value="">All Ranks</option>
            {RANKS.map(r => <option key={r.name} value={r.name}>{r.name}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2 flex items-center gap-2">
            <Gift className="w-3 h-3" /> Reward Claimed
          </label>
          <select value={filters.reward} onChange={e => setFilters({...filters, reward: e.target.value})} className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-xs font-black uppercase tracking-widest appearance-none outline-none focus:ring-1 focus:ring-indigo-600">
            <option value="">Any Reward</option>
            {REWARD_TYPES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        <div className="flex items-end pb-1">
          <button 
            onClick={() => setFilters({state:'', country:'', region:'', rank: '', reward: ''})} 
            className="w-full flex items-center justify-center gap-2 py-3 bg-red-600/10 hover:bg-red-600/20 text-red-500 rounded-xl font-black text-xs uppercase tracking-widest transition-all"
          >
            <X className="w-4 h-4" /> Reset Filters
          </button>
        </div>
      </div>

      <div className="bg-slate-900 rounded-[4rem] border border-white/10 overflow-hidden shadow-2xl relative">
        <div className="divide-y divide-white/5">
          {filteredPlayers.length === 0 ? (
             <div className="py-40 text-center opacity-20"><Users className="w-20 h-20 mx-auto mb-4" /><p className="font-black uppercase tracking-widest">No Node Data Found</p></div>
          ) : filteredPlayers.map((p, i) => {
            const rankData = getRankData(p.coins);
            const isPrivate = p.isPrivate && !p.isCurrentUser;
            const displayName = isPrivate ? 'Redacted Node' : p.username;
            const displayAvatar = isPrivate ? `https://api.dicebear.com/7.x/shapes/svg?seed=private` : p.avatar;

            return (
              <div key={p.email} className={`p-8 flex items-center gap-6 md:gap-10 transition-all ${p.isCurrentUser ? 'bg-indigo-600/10 border-l-8 border-l-indigo-600' : 'hover:bg-white/5'}`}>
                <div className="w-14 text-center shrink-0">
                  <span className={`text-4xl font-black italic ${i === 0 ? 'royal-text' : i < 3 ? 'text-yellow-500' : 'text-slate-700'}`}>{i + 1}</span>
                </div>
                <div className="relative shrink-0">
                   <div className={`w-20 h-20 rounded-[2rem] border-4 overflow-hidden shadow-xl p-1 ${p.activeStyle?.frameColor || 'border-white/10'}`}>
                      <img src={displayAvatar} className="w-full h-full object-cover rounded-[1.7rem]" alt="" />
                   </div>
                   {p.isPrivate && !p.isCurrentUser && <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-red-600 rounded-full flex items-center justify-center border-4 border-slate-900 shadow-xl"><EyeOff className="w-3 h-3 text-white" /></div>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className={`text-2xl font-black truncate tracking-tight ${p.activeStyle?.nameColor || 'text-white'}`}>{displayName}</h4>
                    {p.activeStyle?.badge && (
                      <span className="px-2 py-0.5 bg-red-600 text-[9px] font-black rounded-full text-white shadow-lg animate-pulse">
                        {p.activeStyle.badge}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center flex-wrap gap-3 mt-1.5">
                    <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] flex items-center gap-2 ${rankData.bg} ${rankData.color} border ${rankData.border}`}>
                       <rankData.icon className="w-3 h-3" /> {rankData.name}
                    </div>
                    <span className="text-slate-700 font-bold">|</span>
                    <MapPin className="w-4 h-4 text-slate-600" />
                    <span className="text-xs font-black text-slate-500 uppercase tracking-widest">{isPrivate ? 'REDACTED' : `${p.location.state}, ${p.location.country}`}</span>
                    
                    {p.claimedRankRewards && p.claimedRankRewards.length > 0 && (
                      <div className="flex gap-1 ml-2">
                        {p.claimedRankRewards.slice(0, 3).map((r, ri) => (
                          <div key={ri} className="w-5 h-5 bg-white/5 rounded-md flex items-center justify-center border border-white/5" title={r}>
                             <Award className="w-3 h-3 text-yellow-500" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="flex items-center gap-3 justify-end mb-1">
                     <Coins className="w-6 h-6 text-yellow-500" />
                     <p className="font-black text-3xl tabular-nums">{formatCompactNumber(p.coins)}</p>
                  </div>
                  <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{p.isPremium ? 'PREMIUM+' : 'STANDARD'}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LeaderboardView;