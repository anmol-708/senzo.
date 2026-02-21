import React, { useMemo, useEffect, useState } from 'react';
import { User, AppView } from '../types';
import { 
  Gamepad2, Gift, ClipboardCheck, Trophy, Crown, Sparkles, ArrowRight, Activity, Zap, Users, Gem, Star, CreditCard
} from 'lucide-react';
import { formatCompactNumber } from '../utils/format';

interface HomeViewProps {
  user: User;
  setCurrentView: (view: AppView) => void;
  updateBalance: (coins: number) => void;
  addXP: (amount: number, reason: string) => void;
  t: (key: string) => string;
}

const HomeView: React.FC<HomeViewProps> = ({ user, setCurrentView, updateBalance, addXP, t }) => {
  const [stats, setStats] = useState({
    globalUsers: 12450,
    totalRedeemed: 1200000,
    activeNow: 342
  });

  useEffect(() => {
    const registry = JSON.parse(localStorage.getItem('gr_registry') || '[]');
    const now = Date.now();
    const active = registry.filter((u: any) => (now - (u.lastSeen || 0)) < 120000).length;
    
    const baseRedeemed = 1200000;
    const localRedeems = JSON.parse(localStorage.getItem('gr_claim_history') || '[]').length;
    
    setStats({
      globalUsers: Math.max(12450, registry.length + 12000),
      totalRedeemed: baseRedeemed + (localRedeems * 500),
      activeNow: Math.max(342, active + 300)
    });
  }, []);

  const quickCards = [
    { id: AppView.PLAY, label: t('play'), icon: Gamepad2, color: 'from-blue-600 to-indigo-600', desc: t('choose_mode') },
    { id: AppView.TOP_UP, label: 'Top-Up', icon: CreditCard, color: 'from-emerald-600 to-teal-600', desc: 'Buy Diamonds' },
    { id: AppView.SURVEYS, label: t('surveys'), icon: ClipboardCheck, color: 'from-orange-600 to-amber-600', desc: t('daily_tasks') },
    { id: AppView.LEADERBOARD, label: t('leaderboard'), icon: Trophy, color: 'from-purple-600 to-pink-600', desc: t('hall_of_fame') },
  ];

  return (
    <div className={`space-y-10 pb-12 animate-in fade-in duration-700 ${user.activeStyle?.frameColor ? 'purple-flame-bg' : ''}`}>
      {/* Featured Hero */}
      <section className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-indigo-900 via-indigo-800 to-purple-900 p-8 md:p-12 text-white shadow-2xl group">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2 group-hover:bg-white/10 transition-colors duration-1000"></div>
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-indigo-500/20 blur-[80px] rounded-full"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="text-left space-y-6 max-w-xl">
            <div className="inline-flex items-center gap-2 bg-indigo-500/30 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest border border-white/10">
              <Sparkles className="w-3 h-3 text-yellow-400" />
              {t('gate_open')}
            </div>
            <h1 className="text-5xl font-black mb-4 tracking-tight leading-none">
              {t('welcome')}, <span className={`${user.activeStyle?.nameColor || 'text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-indigo-200'}`}>{user.username}</span>!
              {user.activeStyle?.badge && (
                <span className="ml-4 px-3 py-1 bg-red-600 text-[10px] rounded-full text-white shadow-lg animate-pulse align-middle">
                  {user.activeStyle.badge}
                </span>
              )}
            </h1>
            <p className="text-indigo-100 text-lg opacity-80 leading-relaxed">
              {t('services_subtitle')}
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => {
                   setCurrentView(AppView.PLAY);
                   addXP(10, "Navigating Hub");
                }}
                className="bg-white text-indigo-950 px-8 py-4 rounded-2xl font-black flex items-center gap-2 hover:bg-indigo-50 transition-all shadow-xl active:scale-95"
              >
                {t('start_earning')} <ArrowRight className="w-5 h-5" />
              </button>
              {user.isPremium && (
                <div className="flex items-center gap-2 bg-yellow-500/20 px-4 py-2 rounded-2xl border border-yellow-500/30 text-yellow-400 premium-glow">
                   <Crown className="w-5 h-5" />
                   <span className="text-sm font-bold">{t('premium_active')}</span>
                </div>
              )}
            </div>
          </div>
          <div className="hidden lg:block relative shrink-0">
             <div className={`w-64 h-64 bg-white/10 backdrop-blur-xl rounded-[3rem] border border-white/20 flex flex-col items-center justify-center gap-4 animate-bounce-slow ${user.activeStyle?.frameColor || ''}`}>
                <Trophy className="w-20 h-20 text-yellow-400 drop-shadow-2xl" />
                <div className="text-center">
                   <p className="text-xs font-black opacity-60 uppercase tracking-widest">Global Pool</p>
                   <p className="text-3xl font-black">₹{formatCompactNumber(50000)}</p>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Premium Attraction Tile */}
      <section 
        onClick={() => setCurrentView(user.isPremium ? AppView.PC_STORE : AppView.PREMIUM)}
        className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-purple-600 to-indigo-700 p-8 text-white shadow-2xl cursor-pointer group hover:scale-[1.01] transition-all shine"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-[60px] rounded-full"></div>
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className={`w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center shadow-xl ${user.isPremium ? 'premium-glow' : ''}`}>
              <Crown className={`w-10 h-10 ${user.isPremium ? 'text-yellow-400' : 'text-white'}`} />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight">GP Premium+</h2>
              <p className="text-indigo-100 text-sm font-medium opacity-80">
                {user.isPremium 
                  ? t('premium_active') 
                  : t('premium_benefits')}
              </p>
            </div>
          </div>
          <button className="bg-white/10 backdrop-blur-md px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest border border-white/20 hover:bg-white/20 transition-all flex items-center gap-2">
            {user.isPremium ? t('pc_store') : t('upgrade_now')} <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Daily Streak Bonus */}
      <section className="bg-slate-900/50 border border-white/10 rounded-[2.5rem] p-6 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 blur-2xl rounded-full"></div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-orange-500/20 rounded-2xl flex items-center justify-center text-orange-400 border border-orange-500/20 shadow-lg group-hover:scale-110 transition-transform">
              <Zap className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
                {user.streak || 0} {t('streak')}
                <span className="text-[10px] bg-orange-500 text-white px-2 py-0.5 rounded-full animate-pulse">ACTIVE</span>
              </h2>
              <p className="text-slate-400 text-xs font-medium">Keep logging in daily to increase your XP multiplier! Current Bonus: <span className="text-orange-400 font-black">+{Math.min((user.streak || 0) * 10, 100)} XP</span></p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Maintain Streak Reward</p>
              <p className="text-sm font-bold text-orange-400">Up to +100 XP Daily Bonus</p>
            </div>
            <div className="flex gap-1">
              {[...Array(7)].map((_, i) => (
                <div 
                  key={i} 
                  className={`w-8 h-1.5 rounded-full transition-all ${
                    i < ((user.streak || 0) % 7 || (user.streak ? 7 : 0)) 
                    ? 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]' 
                    : 'bg-slate-800'
                  }`}
                ></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label={t('global_users')} value={`${formatCompactNumber(stats.globalUsers)}+`} color="text-blue-400" />
        <StatCard icon={Gift} label={t('total_redeemed')} value={`₹${formatCompactNumber(stats.totalRedeemed / 100)}+`} color="text-emerald-400" />
        <StatCard icon={Activity} label={t('active_now')} value={`${formatCompactNumber(stats.activeNow)}`} color="text-orange-400" />
        <StatCard icon={Zap} label={t('daily_tasks')} value={`12 New`} color="text-yellow-400" />
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              onClick={() => {
                 setCurrentView(card.id);
                 addXP(5, `Exploring ${card.label}`);
              }}
              className="group relative h-48 rounded-[2rem] border border-white/10 dark:border-white/10 light:border-slate-200 overflow-hidden text-left transition-all hover:-translate-y-2 hover:shadow-2xl glass shine"
            >
              <div className={`absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r ${card.color}`}></div>
              <div className="p-8">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                   <Icon className="w-6 h-6 text-indigo-400" />
                </div>
                <h3 className="font-bold text-xl mb-1">{card.label}</h3>
                <p className="text-xs text-slate-500 font-medium">{card.desc}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color }: any) => (
  <div className="bg-slate-900 border border-white/5 rounded-3xl p-5 flex flex-col items-center justify-center text-center group hover:bg-white/5 transition-all">
    <Icon className={`w-5 h-5 mb-2 ${color}`} />
    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">{label}</p>
    <p className="text-lg font-black">{value}</p>
  </div>
);

export default HomeView;