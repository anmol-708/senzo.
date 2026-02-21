
import React, { useState, useMemo } from 'react';
import { User, AppView } from '../types';
import { Crown, Check, ShieldCheck, Zap, ShoppingBag, Palette, Gift, ArrowRight, Sparkles, Diamond, Smartphone, X, AlertCircle, ExternalLink } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getLevelFromXp } from '../utils/leveling';

interface PremiumViewProps {
  user: User;
  updateBalance: (coins: number, pc?: number, diamonds?: number, extraData?: Partial<User>) => void;
  triggerCelebration: (msg: string) => void;
  setView: (view: AppView) => void;
  t: (key: string) => string;
}

const PremiumView: React.FC<PremiumViewProps> = ({ user, updateBalance, triggerCelebration, setView, t }) => {
  const [showPaidModal, setShowPaidModal] = useState(false);
  const [showCautionModal, setShowCautionModal] = useState(false);
  const levelData = getLevelFromXp(user.totalXp || 0);
  
  const isEligibleForPromo = useMemo(() => {
    if (user.promoUsed || user.isElite) return false;
    const joined = new Date(user.joinedAt).getTime();
    const now = Date.now();
    return (now - joined) < (24 * 60 * 60 * 1000); 
  }, [user.joinedAt, user.promoUsed, user.isElite]);

  // Real Money Price for Elite based on eligibility and status
  const paidPrice = (user.isElite || !isEligibleForPromo) ? 399 : 1;

  // UPI Deep Link construction for direct payment
  const upiDeepLink = `upi://pay?pa=7739446101@ibl&pn=Luxury%20Senzo&am=${paidPrice}.00&cu=INR`;
  
  const gpayLink = "https://play.google.com/store/apps/details?id=com.google.android.apps.nbu.paisa.user&hl=en_IN&pli=1";
  const phonepeLink = "https://play.google.com/store/apps/details?id=com.phonepe.app&hl=en_IN";

  // Dynamic QR Code Generator based on UPI link
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(upiDeepLink)}`;

  const benefits = [
    { title: 'Royal Gold Theme', desc: 'Exclusive shimmering gold interface.', icon: Sparkles },
    { title: t('claim_daily'), desc: '50 PC every 24h directly to your vault.', icon: Zap },
    { title: t('pc_store'), desc: 'Access to lucky vouchers and premium styles.', icon: ShoppingBag },
    { title: t('style_vault'), desc: 'Unlock unique names and glowing profile frames.', icon: Palette },
  ];

  const eliteBenefits = [
    { title: 'Danger Red UI', desc: 'Stylish high-performance red interface.', icon: ShieldCheck },
    { title: 'Daily Diamonds', desc: '50 Diamonds claim/day (24h cooldown).', icon: Diamond },
    { title: 'Instant Reward', desc: '1000 Diamonds + 2500 Coins instantly.', icon: Gift },
    { title: 'Aura Access', desc: 'Elite cosmetic and XP booster store.', icon: Sparkles },
  ];

  const handleUpgradeStandard = () => {
    if (user.isPremium) {
      setView(AppView.PC_STORE);
      return;
    }
    const standardCost = levelData.level >= 70 ? 0 : (levelData.level >= 40 ? 1200 : 1500);
    if (user.coins < standardCost) {
      toast.error(t('min_coins'));
      return;
    }
    updateBalance(-standardCost, 0, 0, { isPremium: true });
    triggerCelebration("Hurrah!! Congratulations upgraded successfully");
    toast.success("Membership Activated! PC Store & Royal Gold are now UNLOCKED.");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-16 pb-20 animate-in fade-in duration-700">
      {showCautionModal && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="w-full max-w-md bg-[#0f172a] border-2 border-yellow-500/50 rounded-[3.5rem] p-10 space-y-8 shadow-2xl relative overflow-hidden flex flex-col items-center">
              <div className="text-center space-y-4">
                 <div className="w-20 h-20 bg-yellow-500/10 rounded-[2rem] flex items-center justify-center mx-auto text-yellow-500 border border-yellow-500/20 shadow-xl">
                    <AlertCircle className="w-10 h-10" />
                 </div>
                 <h3 className="text-xl font-black text-white italic tracking-tighter uppercase text-center">
                    Elite Premium Notice
                 </h3>
                 <div className="space-y-4 text-center">
                    <p className="text-slate-400 text-xs font-medium leading-relaxed">
                       The ₹1 Premium offer is strictly a one-time introductory plan for new users only.
                    </p>
                    <p className="text-red-400 text-xs font-bold leading-relaxed">
                       If you have already paid ₹1 earlier, please do not make the payment again. The premium will not be activated twice for the same user.
                    </p>
                    <p className="text-slate-400 text-xs font-medium leading-relaxed">
                       After making the payment, please note that activation may take 5–60 minutes to process manually.
                    </p>
                    <p className="text-slate-400 text-xs font-medium leading-relaxed">
                       Once you complete the payment, submit your UTR (Transaction ID) here for verification:
                    </p>
                    <a 
                       href="https://docs.google.com/forms/d/e/1FAIpQLSd6_KVCdrspQjyu6rPLe_Z9lv2O10mgCmjUfg7r1wGVVfHZ6w/viewform?pli=1"
                       target="_blank"
                       rel="noopener noreferrer"
                       className="text-yellow-500 hover:text-yellow-400 font-black text-sm underline underline-offset-4 block animate-pulse"
                    >
                       Submit UTR Here
                    </a>
                    <p className="text-slate-500 text-[10px] italic">
                       Please make sure to enter the correct UTR for faster activation. Sorry for any inconvenience and thank you for your patience.
                    </p>
                 </div>
              </div>
              
              <div className="w-full space-y-4">
                 <button 
                    onClick={() => {
                      setShowCautionModal(false);
                      setShowPaidModal(true);
                    }}
                    className="w-full py-6 bg-red-600 hover:bg-red-500 text-white rounded-[2.5rem] font-black text-sm uppercase tracking-widest shadow-xl shadow-red-900/20 transition-all active:scale-95"
                 >
                    I Understand, Proceed
                 </button>
                 <button 
                    onClick={() => setShowCautionModal(false)}
                    className="w-full py-4 bg-slate-900/50 text-slate-500 hover:text-white rounded-[2rem] font-bold text-xs uppercase tracking-widest transition-all"
                 >
                    Cancel
                 </button>
              </div>
           </div>
        </div>
      )}

      {showPaidModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="w-full max-w-md bg-[#0f172a] border-2 border-red-500/30 rounded-[3.5rem] p-10 space-y-8 shadow-2xl relative overflow-hidden flex flex-col items-center">
              <button onClick={() => setShowPaidModal(false)} className="absolute top-8 right-8 text-slate-500 hover:text-white bg-white/5 p-2 rounded-xl transition-colors"><X className="w-5 h-5" /></button>
              
              <div className="text-center space-y-4">
                 <div className="w-20 h-20 bg-red-500/10 rounded-[2rem] flex items-center justify-center mx-auto text-red-500 border border-red-500/20 shadow-xl"><Diamond className="w-10 h-10" /></div>
                 <h3 className="text-3xl font-black text-white italic tracking-tighter">Elite Diamond</h3>
                 <p className="text-slate-400 text-sm font-medium">Scan to Pay using Any UPI App</p>
              </div>
              
              {/* Visible QR Code Image container - Clickable for direct UPI redirection */}
              <a 
                href={upiDeepLink}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white p-6 rounded-[3rem] mx-auto shadow-[0_0_60px_rgba(239,68,68,0.3)] transform hover:scale-105 transition-transform duration-500 cursor-pointer block"
              >
                 <img 
                   src={qrCodeUrl} 
                   alt={`Pay ₹${paidPrice}`} 
                   className="w-56 h-56 object-contain block" 
                   style={{ minWidth: '224px', minHeight: '224px' }}
                 />
              </a>

              <div className="w-full space-y-4">
                 <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-500 shrink-0" />
                    <p className="text-[10px] text-slate-400 font-medium italic">Redirecting to Secure Payment Hub...</p>
                 </div>

                 {/* Native UPI link to handle direct app redirection */}
                 <a 
                   href={upiDeepLink} 
                   target="_blank" 
                   rel="noopener noreferrer"
                   onClick={() => toast.success(`Opening UPI for ₹${paidPrice}...`)}
                   className="w-full py-6 bg-red-600 hover:bg-red-500 text-white rounded-[2.5rem] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-red-900/20 transition-all active:scale-95 text-center block"
                 >
                    <Smartphone className="w-5 h-5" /> Open UPI App (₹{paidPrice})
                 </a>

                 <div className="grid grid-cols-2 gap-3">
                   <a 
                     href={gpayLink}
                     target="_blank"
                     rel="noopener noreferrer"
                     className="py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all"
                   >
                     <img src="https://www.gstatic.com/images/branding/product/1x/gpay_32dp.png" alt="GPay" className="w-6 h-6" />
                     <span className="text-[8px] font-black uppercase text-slate-400">Get GPay</span>
                   </a>
                   <a 
                     href={phonepeLink}
                     target="_blank"
                     rel="noopener noreferrer"
                     className="py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all"
                   >
                     <img src="https://www.phonepe.com/en/assets/images/phonepe-logo-icon.png" alt="PhonePe" className="w-6 h-6" />
                     <span className="text-[8px] font-black uppercase text-slate-400">Get PhonePe</span>
                   </a>
                 </div>
                 
                 <div className="flex items-center justify-between px-6 py-4 bg-slate-950/50 rounded-3xl border border-white/5">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Authorized Node</span>
                    <div className="text-right">
                       <span className="text-4xl font-black text-white italic leading-none">₹{paidPrice}</span>
                       <span className="text-[10px] font-bold text-slate-500 block">/ MONTH</span>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

      <section className="text-center space-y-6 pt-10">
        <div className="inline-flex items-center gap-2 bg-indigo-500/20 px-4 py-2 rounded-full text-indigo-400 text-sm font-black uppercase tracking-widest border border-indigo-500/20 shadow-lg">
          <Sparkles className="w-4 h-4" /> Node Subscriptions
        </div>
        <h1 className="text-6xl font-black text-white leading-tight drop-shadow-2xl italic tracking-tighter">Upgrade Your Status</h1>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <section className={`bg-[#0f172a] rounded-[4rem] p-10 md:p-12 border transition-all relative overflow-hidden flex flex-col justify-between group ${user.isPremium ? 'border-yellow-500 shadow-[0_0_40px_rgba(234,179,8,0.1)]' : 'border-white/10 hover:border-indigo-500/30'}`}>
          <div className="absolute top-8 right-10 flex gap-2">
             {levelData.level >= 70 ? (
               <div className="bg-emerald-600 text-white px-4 py-1.5 rounded-full text-[9px] font-black uppercase shadow-lg">Level 70: FREE</div>
             ) : levelData.level >= 40 && (
               <div className="bg-indigo-600 text-white px-4 py-1.5 rounded-full text-[9px] font-black uppercase shadow-lg">Level 40: 20% OFF</div>
             )}
          </div>
          <div>
            <div className="flex items-center justify-between mb-10">
               <div className="w-16 h-16 bg-yellow-500/10 rounded-2xl flex items-center justify-center text-yellow-500 border border-yellow-500/20 shadow-lg"><Crown className="w-8 h-8" /></div>
               <div className="text-right"><p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">TIER 01</p><p className="text-3xl font-black text-white italic">GP Premium+</p></div>
            </div>
            <div className="space-y-5 mb-10">
              {benefits.map((b, i) => (
                <div key={i} className="flex items-start gap-4">
                   <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mt-1"><Check className="w-3.5 h-3.5" /></div>
                   <div><p className="text-sm font-black text-slate-200">{b.title}</p><p className="text-xs text-slate-500 font-medium">{b.desc}</p></div>
                </div>
              ))}
            </div>
          </div>
          <button onClick={handleUpgradeStandard} className="w-full py-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[2.5rem] font-black shadow-xl transition-all uppercase tracking-widest text-xs active:scale-95">
             {user.isPremium ? "Active Status" : `${levelData.level >= 70 ? 0 : (levelData.level >= 40 ? 1200 : 1500)} Coins Upgrade`}
          </button>
        </section>

        <section className={`bg-[#0f172a] rounded-[4rem] p-10 md:p-12 border transition-all relative overflow-hidden flex flex-col justify-between group ${user.isElite ? 'border-red-600 shadow-[0_0_40px_rgba(220,38,38,0.1)]' : 'border-red-500/20 hover:border-red-500'}`}>
          <div className="absolute top-8 right-10 bg-red-600 text-white px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg animate-pulse z-10">ULTIMATE NODE</div>
          <div>
            <div className="flex items-center justify-between mb-10">
               <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 border border-red-500/20 shadow-lg"><Diamond className="w-8 h-8" /></div>
               <div className="text-right">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">TIER 02</p>
                 <p className="text-3xl font-black text-white italic">Elite Diamond</p>
               </div>
            </div>
            
            <div className="mb-8 p-6 bg-slate-950 rounded-[2rem] border border-red-500/20 text-center">
                <div className="flex flex-col">
                    <div className="flex items-center justify-center gap-1">
                        <span className="text-6xl font-black text-white italic">₹{paidPrice}</span>
                        <span className="text-xs font-black text-slate-500 uppercase mt-4">/ Month</span>
                    </div>
                    {isEligibleForPromo && <span className="text-[10px] font-black text-red-500 uppercase tracking-widest mt-1">NEW USER ONE-TIME OFFER</span>}
                </div>
            </div>

            <div className="space-y-5 mb-10">
              {eliteBenefits.map((b, i) => (
                <div key={i} className="flex items-start gap-4">
                   <div className="w-6 h-6 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 mt-1"><Check className="w-3.5 h-3.5" /></div>
                   <div><p className="text-sm font-black text-slate-200">{b.title}</p><p className="text-xs text-slate-500 font-medium">{b.desc}</p></div>
                </div>
              ))}
            </div>
          </div>
          <button onClick={() => setShowCautionModal(true)} className="w-full py-6 bg-red-600 hover:bg-red-500 text-white rounded-[2.5rem] font-black shadow-xl transition-all flex items-center justify-center gap-3 uppercase text-xs tracking-widest">
             {user.isElite ? "Renew for next 30 days (₹399)" : "Get Elite Access"} <ArrowRight className="w-5 h-5" />
          </button>
          
          {user.isElite && (
            <a 
              href="#/aura_store"
              onClick={(e) => {
                e.preventDefault();
                setView(AppView.AURA_STORE);
              }}
              className="w-full mt-4 py-4 bg-slate-900 hover:bg-slate-800 text-red-500 border border-red-500/30 rounded-[2rem] font-black shadow-xl transition-all flex items-center justify-center gap-3 uppercase text-[10px] tracking-widest"
            >
              <Sparkles className="w-4 h-4" /> Visit Aura Store <ArrowRight className="w-4 h-4" />
            </a>
          )}
        </section>
      </div>

      {/* Manual Verification Link */}
      <div className="mt-12 p-8 bg-red-600/10 border border-red-500/20 rounded-[32px] flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-red-500/20 flex items-center justify-center text-red-400 flex-shrink-0">
            <ExternalLink size={32} />
          </div>
          <div>
            <h3 className="text-xl font-black uppercase italic">Elite Payment Verification</h3>
            <p className="text-slate-400 text-sm">Submit your UTR/Transaction ID after payment for manual approval.</p>
          </div>
        </div>
        <a 
          href="https://docs.google.com/forms/d/e/1FAIpQLSd6_KVCdrspQjyu6rPLe_Z9lv2O10mgCmjUfg7r1wGVVfHZ6w/viewform?pli=1"
          target="_blank"
          rel="noopener noreferrer"
          className="px-8 py-4 bg-white text-red-600 font-black uppercase tracking-widest rounded-2xl hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap"
        >
          Submit UTR <ExternalLink size={18} />
        </a>
      </div>
    </div>
  );
};

export default PremiumView;
