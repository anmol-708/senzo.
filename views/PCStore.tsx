
import React, { useState, useEffect, useCallback } from 'react';
import { User, AppView } from '../types';
// Added Crown to the imports from lucide-react
import { Gem, Palette, Star, Ticket, Sparkles, Copy, X, Loader2, History, Clock, Lock, ShieldCheck, Eye, EyeOff, Key, CreditCard, Coins, Diamond, Flame, ArrowRight, Crown } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { playSfx } from '../utils/audio';
import { formatCompactNumber } from '../utils/format';

interface PCStoreViewProps {
  user: User;
  updateBalance: (coins: number, pc?: number, diamonds?: number, extraData?: Partial<User>) => void;
  triggerCelebration: (msg: string) => void;
  setView: (view: AppView) => void;
  t: (key: string) => string;
  soundEnabled: boolean;
}

const PCStoreView: React.FC<PCStoreViewProps> = ({ user, updateBalance, triggerCelebration, setView, t, soundEnabled }) => {
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [revealedVouchers, setRevealedVouchers] = useState<{ code: string; prize: number; tier: string }[] | null>(null);
  const [showInventory, setShowInventory] = useState(false);
  const [myVouchers, setMyVouchers] = useState<{ code: string; prize: number; timestamp: number }[]>([]);
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [isAnimatingUnlock, setIsAnimatingUnlock] = useState(false);

  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [passkeyInput, setPasskeyInput] = useState('');
  const [showPasskey, setShowPasskey] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ type: 'purchase' | 'claim', data?: any } | null>(null);

  const getVouchersKey = useCallback(() => `gr_active_vouchers_${user.email.toLowerCase()}`, [user.email]);

  const refreshInventory = useCallback(() => {
    const active = JSON.parse(localStorage.getItem(getVouchersKey()) || '[]');
    setMyVouchers(active);
  }, [getVouchersKey]);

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
    refreshInventory();
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(user.lastPcClaim, 24));
    }, 1000);
    return () => clearInterval(timer);
  }, [user.lastPcClaim, refreshInventory, calculateTimeLeft]);

  useEffect(() => {
    if (user.isPremium || user.isElite) {
      setIsAnimatingUnlock(true);
      const timer = setTimeout(() => setIsAnimatingUnlock(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [user.isPremium, user.isElite]);

  const executePurchasing = async (count: number, cost: number) => {
    setIsPurchasing(true);
    playSfx('click', soundEnabled);
    try {
      await new Promise(r => setTimeout(r, 1500));
      const results = Array.from({ length: count }, () => {
        const tier = Math.random() < 0.05 ? 'legend' : 'normal';
        const prize = tier === 'legend' ? 2000 : 250;
        const code = `${tier.substring(0, 4)}-${Math.random().toString(36).substr(2, 8).toUpperCase()}`;
        const vKey = getVouchersKey();
        const current = JSON.parse(localStorage.getItem(vKey) || '[]');
        current.push({ code, prize, timestamp: Date.now() });
        localStorage.setItem(vKey, JSON.stringify(current));
        return { code, prize, tier };
      });
      updateBalance(0, -cost);
      setRevealedVouchers(results);
      refreshInventory();
      playSfx('success', soundEnabled);
      triggerCelebration(`Unlocked ${count} Vouchers!`);
    } catch (err) { toast.error(t('err_api_fail')); }
    finally { setIsPurchasing(false); }
  };

  const handleSecureAction = (action: 'purchase' | 'claim', data?: any) => {
    if (!user.isPremium && !user.isElite) return toast.error(t('premium_benefits'));
    if (action === 'claim' && !!timeLeft) return toast.error(`Cooldown: ${timeLeft}`);
    if (action === 'purchase' && user.premiumCoins < data.cost) return toast.error(t('err_insufficient_pc'));

    setPendingAction({ type: action, data });
    setShowSecurityModal(true);
    setPasskeyInput('');
  };

  const verifyPasskey = (e: React.FormEvent) => {
    e.preventDefault();
    if (passkeyInput.trim().toUpperCase() === user.passkey.trim().toUpperCase()) {
      setShowSecurityModal(false);
      if (pendingAction?.type === 'purchase') executePurchasing(pendingAction.data.count, pendingAction.data.cost);
      else if (pendingAction?.type === 'claim') {
        updateBalance(0, 50, 0, { lastPcClaim: new Date().toISOString() });
        toast.success("Daily 50 PC Claimed!");
      }
      setPendingAction(null);
    } else {
      toast.error("Incorrect Passkey.");
    }
  };

  return (
    <div className={`relative min-h-[85vh] flex flex-col transition-all duration-1000 ${isAnimatingUnlock ? 'scale-[1.02] blur-sm' : 'scale-100 blur-0'}`}>
      {showSecurityModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="w-full max-w-md bg-slate-900 border-2 border-indigo-500/30 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden animate-in zoom-in duration-300">
            <button onClick={() => { setShowSecurityModal(false); setPendingAction(null); }} className="absolute top-8 right-8 text-slate-500 hover:text-white"><X /></button>
            <div className="flex flex-col items-center text-center space-y-6">
              <div className="w-20 h-20 bg-indigo-600/10 rounded-[2rem] flex items-center justify-center border border-indigo-500/20 text-indigo-400"><ShieldCheck className="w-10 h-10" /></div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-white italic tracking-tighter">Security Protocol</h3>
                <p className="text-slate-400 text-sm font-medium">Confirm authorization with Passkey.</p>
              </div>
              <form onSubmit={verifyPasskey} className="w-full space-y-4">
                <div className="relative">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input type={showPasskey ? 'text' : 'password'} placeholder="XXXX-XXXX-XXXX-XXXX" className="w-full bg-slate-950 border border-white/10 rounded-2xl py-5 pl-12 pr-12 text-center font-mono font-bold tracking-[0.2em] outline-none focus:ring-2 focus:ring-indigo-600 transition-all uppercase" value={passkeyInput} onChange={e => setPasskeyInput(e.target.value)} autoFocus />
                  <button type="button" onClick={() => setShowPasskey(!showPasskey)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500">{showPasskey ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-5 rounded-2xl font-black shadow-xl active:scale-95 transition-all uppercase tracking-widest text-xs">Authorize Task</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {showInventory && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="w-full max-w-xl bg-slate-900 border border-indigo-500/30 rounded-[3.5rem] p-10 relative shadow-2xl">
              <button onClick={() => { setShowInventory(false); playSfx('click', soundEnabled); }} className="absolute top-8 right-8 text-slate-500 hover:text-white p-2 bg-white/5 rounded-xl"><X /></button>
              <h2 className="text-3xl font-black text-white mb-10 flex items-center gap-4"><History className="text-indigo-400" /> {t('my_coupons')}</h2>
              <div className="max-h-[300px] overflow-y-auto custom-scrollbar space-y-4 pr-3">
                 {myVouchers.length === 0 ? <div className="py-20 text-center opacity-20 font-black uppercase tracking-[0.3em] text-white">{t('inventory_empty')}</div> : myVouchers.map((v, i) => (
                   <div key={i} className="bg-slate-950 p-6 rounded-3xl border border-white/5 flex items-center justify-between group hover:border-indigo-500 transition-all">
                      <div><p className="font-mono text-xl font-black text-white uppercase tracking-wider">{v.code}</p><p className="text-[10px] font-black text-indigo-400 uppercase mt-1">Reward: {formatCompactNumber(v.prize)} Coins</p></div>
                      <button onClick={() => { navigator.clipboard.writeText(v.code); playSfx('click', soundEnabled); toast.success("Copied!"); }} className="p-4 bg-indigo-600 text-white rounded-2xl active:scale-90 transition-all"><Copy className="w-5 h-5" /></button>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      )}

      {revealedVouchers && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/95 backdrop-blur-2xl">
          <div className="w-full max-w-2xl bg-slate-900 border border-indigo-500/50 rounded-[4rem] p-12 text-center relative shadow-[0_0_50px_rgba(99,102,241,0.2)]">
             <button onClick={() => { setRevealedVouchers(null); playSfx('click', soundEnabled); }} className="absolute top-8 right-8 text-slate-500 hover:text-white"><X /></button>
             <h2 className="text-4xl font-black text-white mb-8">{t('vault_manifest')}</h2>
             <div className="grid gap-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-2 mb-8">
               {revealedVouchers.map((v, i) => (
                 <div key={i} className="p-6 rounded-[2.5rem] bg-slate-950 flex items-center justify-between border border-white/5 animate-in slide-in-from-bottom-2" style={{animationDelay: `${i*100}ms`}}>
                    <div className="text-left"><p className="font-mono font-black text-xl text-white">{v.code}</p><p className="text-[10px] text-emerald-400 font-bold uppercase">WIN {formatCompactNumber(v.prize)} Coins</p></div>
                    <button onClick={() => { navigator.clipboard.writeText(v.code); playSfx('click', soundEnabled); toast.success("Copied!"); }} className="p-4 bg-indigo-600 text-white rounded-2xl"><Copy className="w-5 h-5" /></button>
                 </div>
               ))}
             </div>
             <button onClick={() => { setRevealedVouchers(null); playSfx('click', soundEnabled); }} className="w-full bg-indigo-600 text-white py-5 rounded-[2rem] font-black shadow-xl hover:bg-indigo-500 transition-all uppercase tracking-widest">Done</button>
          </div>
        </div>
      )}

      {!(user.isPremium || user.isElite) && (
        <div className="absolute inset-0 z-[60] flex flex-col items-center justify-start pt-24 md:pt-40 p-6 rounded-[4rem] overflow-hidden">
          <div className="absolute inset-0 nebula-bg opacity-30"></div>
          <div className="absolute inset-0 backdrop-blur-md bg-slate-950/60"></div>
          <div className="relative z-10 flex flex-col items-center max-w-sm w-full animate-in slide-in-from-top-12 duration-700">
             <div className="relative mb-8">
                <div className="absolute -inset-10 bg-yellow-500/20 blur-[50px] rounded-full animate-pulse"></div>
                <div className="w-36 h-36 bg-slate-900/90 border-2 border-yellow-500/50 rounded-[3rem] flex items-center justify-center shadow-[0_0_60px_rgba(234,179,8,0.25)]"><Lock className="w-16 h-16 text-yellow-500" /></div>
                <div className="absolute -bottom-1 -right-1 w-11 h-11 bg-purple-600 rounded-2xl flex items-center justify-center shadow-xl border-4 border-slate-900"><Crown className="w-5 h-5 text-white" /></div>
             </div>
             <h2 className="text-3xl font-black text-white mb-3 uppercase tracking-tighter text-center drop-shadow-lg">{t('locked')}</h2>
             <p className="text-slate-300 mb-10 font-bold text-center leading-relaxed text-sm px-4">{t('premium_benefits')} Required.</p>
             <button onClick={() => { setView(AppView.PREMIUM); playSfx('click', soundEnabled); }} className="w-full py-5 bg-gradient-to-r from-yellow-500 to-amber-600 text-slate-950 font-black rounded-[2rem] shadow-[0_10px_40px_rgba(234,179,8,0.4)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3 text-lg uppercase tracking-tighter"><Crown className="w-6 h-6" /> {t('upgrade_now')}</button>
          </div>
        </div>
      )}

      <div className={`space-y-12 pb-24 transition-all duration-1000 ${!(user.isPremium || user.isElite) ? 'opacity-40 pointer-events-none' : 'animate-in fade-in zoom-in'}`}>
        <section className={`rounded-[3.5rem] p-10 text-white flex flex-col md:flex-row items-center justify-between gap-12 shadow-2xl relative overflow-hidden transition-all bg-indigo-950 border border-white/10`}>
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-white/5 blur-[100px] rounded-full"></div>
          <div className="space-y-6 text-center md:text-left relative z-10">
            <h1 className="text-5xl md:text-6xl font-black tracking-tight text-white italic">PC Store</h1>
            <div className="flex flex-wrap gap-4 justify-center md:justify-start">
              <button onClick={() => handleSecureAction('claim')} disabled={!!timeLeft} className={`px-10 py-5 rounded-[2rem] font-black shadow-xl transition-all hover:scale-105 active:scale-95 uppercase tracking-widest text-xs flex items-center gap-2 ${!!timeLeft ? 'bg-slate-800 text-slate-500' : 'bg-yellow-500 text-slate-950'}`}>
                {timeLeft ? <><Clock className="w-4 h-4" /> PC Cooldown: {timeLeft}</> : 'Daily 50 PC'}
              </button>
              <button onClick={() => { setShowInventory(true); playSfx('click', soundEnabled); }} className="px-10 py-5 bg-white/10 rounded-[2rem] font-black border border-white/20 hover:bg-white/20 transition-all flex items-center gap-3 text-xs uppercase tracking-widest"><Ticket className="w-5 h-5 text-indigo-400" /> Inventory</button>
            </div>
          </div>
          <div className="bg-slate-950/40 p-6 rounded-3xl border border-white/10 shadow-2xl flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-600 rounded-2xl flex items-center justify-center"><Gem className="w-6 h-6 text-white" /></div>
              <div><p className="text-3xl font-black text-white">{formatCompactNumber(user.premiumCoins)}</p><p className="text-[10px] font-bold text-slate-400 uppercase">PC Balance</p></div>
          </div>
        </section>

        {/* Aura Store Redirect Portal */}
        <section className={`bg-slate-900 rounded-[3.5rem] border p-12 shadow-2xl relative overflow-hidden group border-red-500/20 hover:border-red-500/50 transition-all`}>
           <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-red-600/5 blur-[80px] rounded-full group-hover:bg-red-600/10 transition-all"></div>
           <div className="flex flex-col md:flex-row items-center justify-between gap-10">
              <div className="flex items-center gap-8">
                 <div className={`w-24 h-24 rounded-[2.5rem] bg-red-600/10 text-red-500 flex items-center justify-center border border-red-500/20 shadow-xl group-hover:animate-royal-float`}>
                    <Diamond className="w-12 h-12" />
                 </div>
                 <div className="space-y-2">
                    <h3 className="text-3xl font-black text-white italic">Aura Elite Portal</h3>
                    <p className="text-sm font-medium text-slate-400 max-w-md">Exclusive identity shifting resources and Diamond-tier rewards reside within the Aura Cluster.</p>
                 </div>
              </div>
              <button onClick={() => setView(AppView.AURA_STORE)} className="px-12 py-5 bg-red-600 hover:bg-red-500 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-xl shadow-red-900/20 active:scale-95 flex items-center gap-3 transition-all">
                 Enter Aura Store <ArrowRight className="w-5 h-5" />
              </button>
           </div>
        </section>

        <section>
          <h2 className="text-4xl font-black mb-10 flex items-center gap-4 text-white"><Ticket className="text-indigo-500" /> Lucky Vouchers</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
             <div className="bg-slate-900 rounded-[3.5rem] border border-white/10 p-12 flex flex-col justify-between group hover:border-indigo-500 transition-all shadow-xl">
                <div className="space-y-6">
                   <div className="w-20 h-20 bg-indigo-500/10 rounded-[2rem] flex items-center justify-center text-indigo-400"><Ticket className="w-10 h-10" /></div>
                   <div><h3 className="text-4xl font-black text-white">{t('starter_spin')}</h3><p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">1 Voucher Code</p></div>
                </div>
                <div className="mt-16 flex items-center justify-between">
                   <div className="text-3xl font-black text-indigo-400 flex items-center gap-2">{formatCompactNumber(15)} <Gem className="w-7 h-7" /></div>
                   <button onClick={() => handleSecureAction('purchase', { count: 1, cost: 15 })} disabled={isPurchasing} className="bg-indigo-600 text-white px-12 py-5 rounded-[2rem] font-black shadow-xl disabled:opacity-50 hover:bg-indigo-500 transition-all text-xs uppercase tracking-widest">
                     {isPurchasing ? <Loader2 className="animate-spin" /> : t('purchase')}
                   </button>
                </div>
             </div>
             <div className="bg-slate-900 rounded-[3.5rem] border-2 border-indigo-600/30 p-12 flex flex-col justify-between group hover:border-indigo-500 transition-all relative shadow-2xl">
                <div className="absolute top-8 right-10 bg-emerald-600 text-white px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-lg animate-pulse">{t('hot_deal')}</div>
                <div className="space-y-6">
                   <div className="w-20 h-20 bg-emerald-500/10 rounded-[2rem] flex items-center justify-center text-emerald-500"><Sparkles className="w-10 h-10" /></div>
                   <div><h3 className="text-4xl font-black text-white">{t('elite_bundle')}</h3><p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">5 Voucher Codes</p></div>
                </div>
                <div className="mt-16 flex items-center justify-between">
                   <div className="text-3xl font-black text-emerald-400 flex items-center gap-2">{formatCompactNumber(50)} <Gem className="w-7 h-7" /></div>
                   <button onClick={() => handleSecureAction('purchase', { count: 5, cost: 50 })} disabled={isPurchasing} className="bg-indigo-600 text-white px-12 py-5 rounded-[2rem] font-black shadow-xl disabled:opacity-50 hover:bg-indigo-500 transition-all text-xs uppercase tracking-widest">
                     {isPurchasing ? <Loader2 className="animate-spin" /> : t('purchase')}
                   </button>
                </div>
             </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default PCStoreView;
