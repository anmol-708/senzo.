
import React, { useState, useEffect, useCallback } from 'react';
import { User, AppView, Booster } from '../types';
import { 
  Diamond, Sparkles, X, Clock, Lock, ShieldCheck, Key, CreditCard, 
  Coins, Gem, Flame, Loader2, ArrowLeft, Eye, EyeOff, Zap, Palette,
  User as UserIcon, BadgeCheck, ShieldAlert, Rocket, TrendingUp, Award,
  Check, Crown, Gift
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { playSfx } from '../utils/audio';
import { SURVEY_WINDOWS } from '../constants';
import { formatCompactNumber } from '../utils/format';

interface AuraStoreViewProps {
  user: User;
  updateBalance: (coins: number, pc?: number, diamonds?: number, extraData?: Partial<User>) => void;
  addXP: (amount: number, reason: string) => void;
  triggerCelebration: (msg: string) => void;
  t: (key: string) => string;
  soundEnabled: boolean;
}

const PROFILE_AURA_ITEMS = [
  { id: 'gold_name', label: 'Golden Name Style', desc: 'Metallic gold text profile identity.', cost: 49, icon: <UserIcon className="text-yellow-500" />, style: { nameColor: 'golden-name-metallic' } },
  { id: 'purple_glow', label: 'Purple Glow Frame', desc: 'Purple pulsating neon border intensity.', cost: 49, icon: <Palette className="text-purple-500" />, style: { frameColor: 'border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.6)]' } },
  { id: 'emblem', label: 'Rare Node Emblem', desc: 'Elite identification node badge.', cost: 99, icon: <Award className="text-emerald-500" />, style: { badge: '💠' } },
];

const AuraStoreView: React.FC<AuraStoreViewProps> = ({ user, updateBalance, addXP, triggerCelebration, t, soundEnabled }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'dynamic'>('profile');
  const [diamondTimeLeft, setDiamondTimeLeft] = useState<string>('');
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [passkeyInput, setPasskeyInput] = useState('');
  const [showPasskey, setShowPasskey] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ type: string, data?: any } | null>(null);

  const MAX_DAILY_CLAIMS = 30;
  const isAuraAuthorized = user.isElite || user.auraUnlockedByCode;

  const calculateTimeLeft = useCallback((lastClaim: string | undefined, cooldownHours: number) => {
    if (!lastClaim) return '';
    const last = new Date(lastClaim).getTime();
    const now = new Date().getTime();
    const cooldown = cooldownHours * 60 * 60 * 1000;
    const diff = cooldown - (now - last);
    if (diff > 0) {
      const h = Math.floor(diff / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);
      return `${h}h ${m}m ${s}s`;
    }
    return '';
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setDiamondTimeLeft(calculateTimeLeft(user.lastDiamondClaim, 24));
    }, 1000);
    return () => clearInterval(timer);
  }, [user.lastDiamondClaim, calculateTimeLeft]);

  const handlePurchase = (type: string, data: any) => {
    if (!isAuraAuthorized) return toast.error("Elite Diamond Access Required.");
    
    if (type === 'profile_style') {
      const isClaimed = user.profileAuraExpiries?.[data.id] && new Date(user.profileAuraExpiries[data.id]) > new Date();
      if (isClaimed) return toast.error("Protocol already active in your node.");
    }
    if (type === 'pluxee') {
      if ((user.inventory?.pluxeeCards || 0) > 0) return toast.error("Identity card already in storage.");
    }
    if (type === 'booster') {
      const isActive = (user.activeBoosters || []).some(b => b.id === data.id);
      if (isActive) return toast.error("System protocol cooldown active.");
    }
    if (type === 'claim_daily') {
       if ((user.dailyAuraCount || 0) >= MAX_DAILY_CLAIMS) return toast.error("30-Day limit reached.");
    }

    setPendingAction({ type, data });
    setShowSecurityModal(true);
    setPasskeyInput('');
  };

  const verifyPasskey = (e: React.FormEvent) => {
    e.preventDefault();
    if (passkeyInput.trim().toUpperCase() !== user.passkey.trim().toUpperCase()) {
      return toast.error("Incorrect Passkey.");
    }

    if (!pendingAction) return;
    const { type, data } = pendingAction;
    setShowSecurityModal(false);

    switch (type) {
      case 'claim_instant':
        updateBalance(0, 0, 1000, { instantAuraClaimed: true });
        triggerCelebration("1000 Instant Diamonds Claimed!");
        break;

      case 'claim_daily':
        if (!!diamondTimeLeft) return toast.error(`Cooldown: ${diamondTimeLeft}`);
        updateBalance(0, 0, 50, { 
          lastDiamondClaim: new Date().toISOString(),
          dailyAuraCount: (user.dailyAuraCount || 0) + 1
        });
        toast.success(`Daily 50 Diamonds Claimed! (${(user.dailyAuraCount || 0) + 1}/${MAX_DAILY_CLAIMS})`);
        break;

      case 'profile_style':
        if (user.diamonds < data.cost) return toast.error("Insufficient Diamonds.");
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 7);
        updateBalance(0, 0, -data.cost, {
          profileAuraExpiries: { ...(user.profileAuraExpiries || {}), [data.id]: expiryDate.toISOString() },
          activeStyle: { ...user.activeStyle, ...data.style }
        });
        toast.success(`${data.label} Claimed! Valid for 7 days.`);
        break;

      case 'pluxee':
        const dCost = 149;
        const cCost = 149;
        if (user.diamonds < dCost || user.coins < cCost) return toast.error("Insufficient resources.");
        updateBalance(-cCost, 0, -dCost, {
          inventory: { ...user.inventory, pluxeeCards: (user.inventory?.pluxeeCards || 0) + 1 }
        });
        toast.success("Identity Shift (Pluxee) Card Purchased!");
        break;

      case 'booster':
        if (user.diamonds < data.cost) return toast.error("Insufficient Diamonds.");
        const boosterExpiry = new Date(Date.now() + data.duration * 60 * 1000).toISOString();
        const newBooster: Booster = { id: data.id, type: data.type, value: data.value, expiry: boosterExpiry, label: data.label };
        updateBalance(0, 0, -data.cost, {
          activeBoosters: [...(user.activeBoosters || []), newBooster]
        });
        toast.success(`${data.label} Activated! XP Boost Started.`);
        break;

      case 'volatile':
        if (user.diamonds < 349) return toast.error("Insufficient Diamonds.");
        const randomXp = Math.floor(Math.random() * 2000) + 500;
        updateBalance(0, 0, -349);
        addXP(randomXp, "Mythic Volatile Burst");
        toast.success(`Mythic Burst! +${randomXp} XP`);
        break;
    }

    playSfx('success', soundEnabled);
    setPendingAction(null);
  };

  return (
    <div className="relative max-w-6xl mx-auto space-y-12 pb-24">
      {showSecurityModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border-2 border-red-500/30 rounded-[3rem] p-10 shadow-2xl animate-in zoom-in">
            <button onClick={() => setShowSecurityModal(false)} className="absolute top-8 right-8 text-slate-500 hover:text-white"><X /></button>
            <div className="flex flex-col items-center text-center space-y-6">
              <div className="w-20 h-20 bg-red-600/10 rounded-[2rem] flex items-center justify-center border border-red-500/20 text-red-500"><ShieldCheck className="w-10 h-10" /></div>
              <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Authorized Protocol</h3>
              <form onSubmit={verifyPasskey} className="w-full space-y-4">
                <input type={showPasskey ? 'text' : 'password'} placeholder="MASTER PASSKEY" className="w-full bg-slate-950 border border-white/10 rounded-2xl py-5 text-center font-mono font-bold outline-none focus:ring-2 focus:ring-red-600 uppercase tracking-widest" value={passkeyInput} onChange={e => setPasskeyInput(e.target.value)} autoFocus />
                <button type="submit" className="w-full bg-red-600 hover:bg-red-500 text-white py-5 rounded-2xl font-black uppercase shadow-xl tracking-widest">Execute Task</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {!isAuraAuthorized && (
        <div className="absolute inset-0 z-[60] flex flex-col items-center justify-start pt-24 md:pt-40 p-6 rounded-[4rem] overflow-hidden">
          <div className="absolute inset-0 backdrop-blur-md bg-slate-950/60"></div>
          <div className="relative z-10 flex flex-col items-center max-w-sm w-full animate-in slide-in-from-top-12 duration-700">
             <div className="relative mb-8">
                <div className="absolute -inset-10 bg-red-500/20 blur-[50px] rounded-full animate-pulse"></div>
                <div className="w-36 h-36 bg-slate-900/90 border-2 border-red-500/50 rounded-[3rem] flex items-center justify-center shadow-[0_0_60px_rgba(239,68,68,0.25)]"><Lock className="w-16 h-16 text-red-500" /></div>
                <div className="absolute -bottom-1 -right-1 w-11 h-11 bg-red-600 rounded-2xl flex items-center justify-center shadow-xl border-4 border-slate-900"><Diamond className="w-5 h-5 text-white" /></div>
             </div>
             <h2 className="text-3xl font-black text-white mb-3 uppercase tracking-tighter text-center">Protocol Locked</h2>
             <p className="text-slate-300 mb-10 font-bold text-center leading-relaxed text-sm px-4">Elite Diamond Membership or Level 100 Code required to access the Aura Cluster.</p>
             <button onClick={() => window.location.hash = '#/premium'} className="w-full py-5 bg-red-600 text-white font-black rounded-[2rem] shadow-[0_10px_40px_rgba(239,68,68,0.4)] hover:bg-red-500 active:scale-95 transition-all flex items-center justify-center gap-3 text-lg uppercase tracking-tighter"><Diamond className="w-6 h-6" /> Unlock Elite</button>
          </div>
        </div>
      )}

      <div className={`space-y-12 animate-in fade-in duration-700 ${!isAuraAuthorized ? 'opacity-20 grayscale pointer-events-none' : ''}`}>
        {/* Header */}
        <section className="bg-red-950/40 rounded-[4rem] border border-red-500/20 p-12 text-center relative overflow-hidden group shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-red-600/10 via-transparent to-red-900/10 pointer-events-none"></div>
          <div className="relative z-10 space-y-8">
              <div className="w-24 h-24 bg-red-600 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-[0_0_40px_rgba(239,68,68,0.4)] animate-royal-float"><Diamond className="w-12 h-12 text-white" /></div>
              <h1 className="text-6xl font-black italic tracking-tighter text-white">Aura Cluster</h1>
              <div className="flex flex-col items-center gap-6">
                  <div className="bg-slate-950/80 px-10 py-5 rounded-[2rem] border border-red-500/20 flex items-center gap-4 shadow-inner">
                      <Diamond className="w-8 h-8 text-red-500" />
                      <span className="text-4xl font-black text-white tabular-nums">{formatCompactNumber(user.diamonds || 0)}</span>
                  </div>
                  
                  <div className="flex flex-wrap justify-center gap-4">
                      {/* 1k Instant Reward - Hides after claim */}
                      {!user.instantAuraClaimed && (
                        <button onClick={() => handlePurchase('claim_instant', {})} className="px-10 py-5 bg-white text-black rounded-[2rem] font-black uppercase text-xs tracking-widest shadow-[0_10px_30px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95 transition-all flex items-center gap-3">
                           <Gift className="w-5 h-5" /> Instant 1,000 Diamonds
                        </button>
                      )}

                      {/* Daily 50 Reward - 30 Day Limit */}
                      <button 
                        onClick={() => handlePurchase('claim_daily', {})} 
                        disabled={!!diamondTimeLeft || (user.dailyAuraCount || 0) >= MAX_DAILY_CLAIMS} 
                        className={`px-10 py-5 rounded-[2rem] font-black uppercase text-xs tracking-widest transition-all flex items-center gap-3 ${!!diamondTimeLeft || (user.dailyAuraCount || 0) >= MAX_DAILY_CLAIMS ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-red-600 text-white shadow-xl hover:bg-red-500'}`}
                      >
                        { (user.dailyAuraCount || 0) >= MAX_DAILY_CLAIMS ? '30-Day Period Complete' : diamondTimeLeft ? `Reset: ${diamondTimeLeft}` : 'Daily 50 Diamonds' }
                        <span className="opacity-40 font-mono">({user.dailyAuraCount || 0}/{MAX_DAILY_CLAIMS})</span>
                      </button>
                  </div>
              </div>
          </div>
        </section>

        {/* Tabs */}
        <div className="flex justify-center gap-4">
            <button onClick={() => setActiveTab('profile')} className={`px-10 py-4 rounded-2xl font-black uppercase tracking-widest transition-all ${activeTab === 'profile' ? 'bg-white text-black shadow-xl' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}>Profile Aura</button>
            <button onClick={() => setActiveTab('dynamic')} className={`px-10 py-4 rounded-2xl font-black uppercase tracking-widest transition-all ${activeTab === 'dynamic' ? 'bg-red-600 text-white shadow-xl' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}>Dynamic Aura</button>
        </div>

        {/* Profile Aura Section */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in slide-in-from-bottom-4">
            {PROFILE_AURA_ITEMS.map((item) => {
              const isClaimed = user.profileAuraExpiries?.[item.id] && new Date(user.profileAuraExpiries[item.id]) > new Date();
              return (
                <div key={item.id} className={`bg-slate-900 rounded-[3rem] border p-10 space-y-8 flex flex-col justify-between group transition-all shadow-xl relative overflow-hidden ${isClaimed ? 'border-emerald-500' : 'border-white/10 hover:border-indigo-500'}`}>
                    <div className="space-y-6 text-center">
                      <div className="w-20 h-20 bg-white/5 rounded-[2rem] flex items-center justify-center border border-white/5 mx-auto group-hover:scale-110 transition-transform">{item.icon}</div>
                      <div>
                        <h3 className="text-2xl font-black text-white">{item.label}</h3>
                        <p className="text-slate-500 text-sm font-medium leading-relaxed mt-2">{item.desc}</p>
                        <div className="mt-4 px-3 py-1 bg-white/5 rounded-full inline-block border border-white/5">
                           <span className="text-[9px] font-black text-slate-400 uppercase">VALIDITY: 7 DAYS</span>
                        </div>
                      </div>
                    </div>
                    {isClaimed ? (
                      <div className="w-full py-5 bg-emerald-600/10 border border-emerald-500/20 text-emerald-500 rounded-2xl font-black uppercase text-center text-xs tracking-widest flex items-center justify-center gap-2">
                        <Check className="w-4 h-4" /> CLAIMED
                      </div>
                    ) : (
                      <button onClick={() => handlePurchase('profile_style', item)} className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-all">
                        <Diamond className="w-4 h-4" /> {item.cost} Diamonds
                      </button>
                    )}
                </div>
              );
            })}
          </div>
        )}

        {/* Dynamic Aura Section */}
        {activeTab === 'dynamic' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-4">
            {/* Pluxee Card */}
            <div className={`bg-slate-900 rounded-[3.5rem] border p-10 space-y-8 flex flex-col justify-between shadow-xl relative overflow-hidden group ${(user.inventory?.pluxeeCards || 0) > 0 ? 'border-emerald-500' : 'border-white/10'}`}>
                <div className="space-y-6 text-center">
                  <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/5 text-emerald-400 mx-auto"><CreditCard className="w-8 h-8" /></div>
                  <div><h3 className="text-2xl font-black text-white italic">Pluxee Card</h3><p className="text-slate-500 text-sm mt-2">Required for node identity name change. One-time use.</p></div>
                </div>
                {(user.inventory?.pluxeeCards || 0) > 0 ? (
                  <div className="w-full py-5 bg-emerald-600/10 border border-emerald-500/20 text-emerald-500 rounded-2xl font-black uppercase text-center text-xs tracking-widest flex items-center justify-center gap-2">
                    <Check className="w-4 h-4" /> PURCHASED
                  </div>
                ) : (
                  <button onClick={() => handlePurchase('pluxee', {})} className="w-full py-5 bg-white text-black rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl hover:bg-slate-200 transition-all active:scale-95">
                    149 Diamonds + 149 Coins
                  </button>
                )}
            </div>

            {/* Boosters */}
            {[
              { id: 'tetra', label: 'Tetra-Experience', type: 'multiplier', value: 4, duration: 30, cost: 299, icon: <Rocket className="text-yellow-500" />, desc: '4x XP multiplier. High efficiency node injection.' },
              { id: 'apex', label: 'APEX MYTHIC', type: 'multiplier', value: 5, duration: 15, cost: 449, icon: <Zap className="text-red-500" />, desc: 'Elite 5x XP boost protocol. Limited duration.' },
              { id: 'ascendant', label: 'Ascendant Booster', type: 'addition', value: 0.3, duration: 40, cost: 199, icon: <TrendingUp className="text-blue-500" />, desc: '+30% bonus XP per activity completion.' },
            ].map((b) => {
              const isActive = (user.activeBoosters || []).some(active => active.id === b.id);
              return (
                <div key={b.id} className={`bg-slate-900 rounded-[3.5rem] border p-10 space-y-8 flex flex-col justify-between group transition-all shadow-xl ${isActive ? 'border-yellow-500' : 'border-white/10 hover:border-red-500'}`}>
                    <div className="space-y-6 text-center">
                      <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/5 mx-auto">{b.icon}</div>
                      <div><h3 className="text-2xl font-black text-white italic">{b.label}</h3><p className="text-slate-500 text-sm mt-2">{b.desc}</p></div>
                    </div>
                    {isActive ? (
                      <div className="w-full py-5 bg-yellow-600/10 border border-yellow-500/20 text-yellow-500 rounded-2xl font-black uppercase text-center text-xs tracking-widest flex items-center justify-center gap-2">
                        <Clock className="w-4 h-4" /> ACTIVE (30m COOLDOWN)
                      </div>
                    ) : (
                      <button onClick={() => handlePurchase('booster', b)} className="w-full py-5 bg-red-600/10 border border-red-500/20 text-red-500 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl hover:bg-red-600 hover:text-white transition-all active:scale-95">
                        <Diamond className="w-4 h-4 inline-block mr-2" /> {b.cost} Diamonds
                      </button>
                    )}
                </div>
              );
            })}

            {/* Mythic Volatile */}
            <div className="bg-slate-950 rounded-[3.5rem] border-2 border-red-600/30 p-10 space-y-8 flex flex-col justify-between shadow-[0_0_30px_rgba(220,38,38,0.15)] relative overflow-hidden group">
                <div className="space-y-6 text-center">
                  <div className="w-16 h-16 bg-red-600/20 rounded-2xl flex items-center justify-center text-red-500 border border-red-500/30 mx-auto animate-pulse"><Flame className="w-8 h-8" /></div>
                  <div><h3 className="text-2xl font-black text-white italic">Mythic Volatile</h3><p className="text-slate-500 text-sm mt-2">Instant XP burst protocol. Highly unstable node data.</p></div>
                </div>
                <button onClick={() => handlePurchase('volatile', {})} className="w-full py-5 bg-red-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-[0_0_20px_rgba(220,38,38,0.4)] active:scale-95 transition-all">
                  <Diamond className="w-4 h-4 inline-block mr-2" /> 349 Diamonds
                </button>
            </div>
          </div>
        )}
      </div>

      <button onClick={() => window.location.hash = '#/pc_store'} className="flex items-center gap-3 text-slate-500 hover:text-white transition-all font-black text-xs uppercase tracking-widest mx-auto pb-10"><ArrowLeft className="w-4 h-4" /> Return to PC Store</button>
    </div>
  );
};

export default AuraStoreView;
