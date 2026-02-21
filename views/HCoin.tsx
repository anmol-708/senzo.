
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { Ticket, Send, Sparkles, CheckCircle2, History, AlertCircle, Coins, Loader2, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { formatCompactNumber } from '../utils/format';

interface HCoinViewProps {
  user: User;
  updateBalance: (coins: number, pc?: number, diamonds?: number, extraData?: Partial<User>) => void;
  triggerCelebration: (msg: string) => void;
  t: (key: string) => string;
}

const HCoinView: React.FC<HCoinViewProps> = ({ user, updateBalance, triggerCelebration, t }) => {
  const [couponCode, setCouponCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const getHistoryKey = () => `gr_claim_history_${user.email.toLowerCase()}`;
  const getVouchersKey = () => `gr_active_vouchers_${user.email.toLowerCase()}`;
  const getGlobalUseKey = (code: string) => `gr_global_use_${code}`;

  const [claimHistory, setClaimHistory] = useState<{code: string, prize: number, date: string, tier: string}[]>(() => {
    return JSON.parse(localStorage.getItem(getHistoryKey()) || '[]');
  });

  useEffect(() => {
    setClaimHistory(JSON.parse(localStorage.getItem(getHistoryKey()) || '[]'));
  }, [user.email]);

  const handleRedeem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setIsSubmitting(true);
    const inputCode = couponCode.trim().toUpperCase();
    
    setTimeout(() => {
      // NEW DEV CODE: ELITE-DEV-2 (Used only 2 times globally per local instance for testing)
      if (inputCode === 'ELITE-DEV-2') {
        const uses = parseInt(localStorage.getItem(getGlobalUseKey('ELITE-DEV-2')) || '0');
        if (uses >= 2) {
          toast.error("Code limit reached.");
          setIsSubmitting(false);
          return;
        }
        localStorage.setItem(getGlobalUseKey('ELITE-DEV-2'), (uses + 1).toString());
        updateBalance(0, 0, 0, { auraUnlockedByCode: true });
        triggerCelebration("Aura Access Authorized!");
        toast.success("SYSTEM: Aura Cluster Protocol Forced Open.");
        setCouponCode('');
        setIsSubmitting(false);
        return;
      }

      // NEW ADMIN CODE: SENZO-ADMIN-1RS (Elite + Promo Reset)
      if (inputCode === 'SENZO-ADMIN-1RS') {
        updateBalance(0, 0, 1000, { isElite: true, promoUsed: false });
        triggerCelebration("Admin Elite Access & 1RS Reset!");
        toast.success("SYSTEM: Elite Status & Promotional Offers Synchronized.");
        setCouponCode('');
        setIsSubmitting(false);
        return;
      }

      // DEV CODE: ELITE-DEV-2025
      if (inputCode === 'ELITE-DEV-2025') {
        updateBalance(0, 0, 5000, { isElite: true, isPremium: true });
        const newClaim = { code: inputCode, prize: 5000, date: new Date().toLocaleString(), tier: 'elite' };
        setClaimHistory([newClaim, ...claimHistory]);
        localStorage.setItem(getHistoryKey(), JSON.stringify([newClaim, ...claimHistory]));
        triggerCelebration(`Elite Access Granted! +5K Diamonds`);
        toast.success(`SYSTEM: Elite Protocols Unlocked`);
        setCouponCode('');
        setIsSubmitting(false);
        return;
      }

      const activeVouchers = JSON.parse(localStorage.getItem(getVouchersKey()) || '[]');
      const lowerInput = inputCode.toLowerCase();
      const index = activeVouchers.findIndex((v: any) => v.code.toLowerCase() === lowerInput);

      if (index > -1) {
        const voucher = activeVouchers[index];
        const tier = lowerInput.startsWith('grnd') ? 'grand' : lowerInput.startsWith('lgnd') ? 'legend' : lowerInput.startsWith('nml') ? 'normal' : 'common';
        activeVouchers.splice(index, 1);
        localStorage.setItem(getVouchersKey(), JSON.stringify(activeVouchers));
        updateBalance(voucher.prize);
        
        const newClaim = { code: voucher.code, prize: voucher.prize, date: new Date().toLocaleString(), tier };
        setClaimHistory([newClaim, ...claimHistory]);
        localStorage.setItem(getHistoryKey(), JSON.stringify([newClaim, ...claimHistory]));
        triggerCelebration(`Claimed ${formatCompactNumber(voucher.prize)} Coins!`);
        setCouponCode('');
      } else {
        toast.error(t('invalid_credentials'));
      }
      setIsSubmitting(false);
    }, 1500);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-24 animate-in fade-in duration-700">
      <section className="text-center space-y-8 pt-12 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-indigo-600/5 blur-[120px] rounded-full -z-10"></div>
        <div className="w-32 h-32 bg-indigo-600 rounded-[3rem] flex items-center justify-center mx-auto shadow-2xl border-4 border-slate-900">
          <Ticket className="w-16 h-16 text-white" />
        </div>
        <div className="space-y-4">
          <h1 className="text-6xl font-black tracking-tight leading-none text-white">{t('coupon_vault')}</h1>
          <p className="text-slate-400 text-xl max-w-2xl mx-auto font-medium leading-relaxed">
            Enter Lucky Voucher codes or <span className="text-red-500 font-bold">Developer Protocols</span> to synchronize node resources.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-8">
           <div className="bg-slate-900 rounded-[3.5rem] p-12 border border-white/10 shadow-2xl relative overflow-hidden group">
              <div className="relative z-10 space-y-10">
                <h2 className="text-3xl font-black uppercase tracking-tight text-white">{t('redeem_coupon')}</h2>
                <form onSubmit={handleRedeem} className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-2">{t('voucher_identity')}</label>
                    <input 
                      type="text" 
                      placeholder="e.g. SENZO-ADMIN-1RS"
                      className="w-full bg-slate-950 border border-white/10 rounded-[2.5rem] py-8 pl-10 pr-8 text-3xl font-mono font-black tracking-widest outline-none focus:ring-4 focus:ring-indigo-600/20 transition-all uppercase placeholder:opacity-20 shadow-inner"
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value)}
                      required
                    />
                  </div>
                  <button 
                    type="submit"
                    disabled={isSubmitting || !couponCode.trim()}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black py-6 rounded-[2.5rem] text-xl shadow-2xl transition-all active:scale-[0.97] flex items-center justify-center gap-4 group"
                  >
                    {isSubmitting ? <><Loader2 className="w-8 h-8 animate-spin" /> {t('validating_system')}</> : <>{t('inject_coins')} <ArrowRight className="w-8 h-8 group-hover:translate-x-2 transition-transform" /></>}
                  </button>
                </form>
              </div>
           </div>
        </div>

        <div className="lg:col-span-5 space-y-8">
           <div className="bg-slate-900 rounded-[3.5rem] border border-white/10 p-10 flex flex-col h-[600px] shadow-2xl">
              <h3 className="font-black text-xs uppercase tracking-[0.3em] text-slate-500 flex items-center gap-3 mb-10">
                <History className="w-5 h-5" /> {t('recent_success')}
              </h3>
              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-5 pr-3">
                 {claimHistory.length === 0 ? (
                   <div className="h-full flex flex-col items-center justify-center opacity-10 text-center space-y-6">
                      <Coins className="w-24 h-24" />
                      <p className="font-black text-sm uppercase tracking-[0.5em]">No activity</p>
                   </div>
                 ) : (
                   claimHistory.map((h, i) => (
                     <div key={i} className="bg-slate-950 p-6 rounded-[2rem] border border-white/5 space-y-4 animate-in slide-in-from-right-8 duration-500">
                        <div className="flex justify-between items-start">
                           <p className="font-mono font-black text-xl text-white uppercase">{h.code}</p>
                           <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${h.tier === 'grand' ? 'bg-yellow-500/10 text-yellow-500' : h.tier === 'elite' ? 'bg-red-500/10 text-red-500' : 'bg-indigo-500/10 text-indigo-400'}`}>
                             {h.tier}
                           </div>
                        </div>
                        <p className="text-2xl font-black text-emerald-400">+{formatCompactNumber(h.prize)} <span className="text-[10px]">{t('coins').toUpperCase()}</span></p>
                     </div>
                   ))
                 )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default HCoinView;
