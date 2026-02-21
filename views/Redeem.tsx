import React, { useState } from 'react';
import { User } from '../types';
import { 
  Gift, Lock, Search, Wallet, Smartphone, ShieldCheck, CheckCircle2, 
  Copy, ArrowLeft, Sparkles, ShoppingBag, Zap, Tag, ShoppingCart, 
  ChevronRight, Ticket
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import ConfirmationModal from '../components/ConfirmationModal';
import { formatCompactNumber } from '../utils/format';

interface RedeemViewProps {
  user: User;
  updateBalance: (coins: number) => void;
  t: (key: string) => string;
}

interface VoucherOption {
  id: string;
  brand: string;
  name: string;
  value: number;
  cost: number;
  color: string;
  icon: React.ReactNode;
}

const RedeemView: React.FC<RedeemViewProps> = ({ user, updateBalance, t }) => {
  const [selectedVoucher, setSelectedVoucher] = useState<VoucherOption | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [redemptionSuccess, setRedemptionSuccess] = useState<{ 
    code: string; 
    name: string; 
    value: number;
  } | null>(null);

  const options: VoucherOption[] = [
    { id: 'amz_10', brand: 'amazon', name: 'Amazon Pay Voucher', value: 10, cost: 1000, color: 'from-[#FF9900] to-[#232F3E]', icon: <ShoppingCart className="w-8 h-8" /> },
    { id: 'amz_50', brand: 'amazon', name: 'Amazon Pay Voucher', value: 50, cost: 5000, color: 'from-[#FF9900] to-[#232F3E]', icon: <ShoppingCart className="w-10 h-10" /> },
    { id: 'fk_10', brand: 'flipkart', name: 'Flipkart Gift Card', value: 10, cost: 1000, color: 'from-[#2874F0] to-[#fb641b]', icon: <Zap className="w-8 h-8" /> },
    { id: 'fk_50', brand: 'flipkart', name: 'Flipkart Gift Card', value: 50, cost: 5000, color: 'from-[#2874F0] to-[#fb641b]', icon: <Zap className="w-10 h-10" /> },
    { id: 'myn_25', brand: 'myntra', name: 'Myntra Gift Card', value: 25, cost: 2500, color: 'from-[#ff3f6c] to-[#fdb521]', icon: <Tag className="w-8 h-8" /> },
    { id: 'ajio_25', brand: 'ajio', name: 'Ajio Gift Card', value: 25, cost: 2500, color: 'from-[#2c4152] to-[#6c757d]', icon: <ShoppingBag className="w-8 h-8" /> },
  ];

  const comingSoon = [
    { name: 'Paytm Cash', min: 1500, icon: <Smartphone className="w-8 h-8" /> },
    { name: 'PhonePe Wallet', min: 1500, icon: <Smartphone className="w-8 h-8" /> },
    { name: 'Google Play Store', min: 1000, icon: <img src="https://www.svgrepo.com/show/303138/google-play-store-logo.svg" className="w-8 h-8" alt="GPlay" /> },
  ];

  const generateVoucherCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const segment = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `${segment()}-${segment()}-${segment()}`;
  };

  const handleRedeemClick = (voucher: VoucherOption) => {
    if (user.coins < voucher.cost) {
      toast.error(`${t('err_insufficient_pc')} ${t('purchase')} ${formatCompactNumber(voucher.cost - user.coins)} more.`);
      return;
    }
    setSelectedVoucher(voucher);
    setShowConfirm(true);
  };

  const processRedemption = () => {
    if (!selectedVoucher) return;
    
    const voucherCode = generateVoucherCode();
    updateBalance(-selectedVoucher.cost);
    
    setRedemptionSuccess({
      code: voucherCode,
      name: selectedVoucher.name,
      value: selectedVoucher.value
    });

    toast.success("Voucher Redeemed Successfully!");
    setShowConfirm(false);
    setSelectedVoucher(null);
  };

  if (redemptionSuccess) {
    return (
      <div className="max-w-2xl mx-auto py-10 animate-in zoom-in duration-500">
        <div className="bg-slate-900 rounded-[3.5rem] border border-indigo-500/30 p-8 md:p-14 text-center shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 blur-[100px] rounded-full"></div>
          
          <div className="w-24 h-24 bg-indigo-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-xl">
            <Sparkles className="w-12 h-12 text-white" />
          </div>

          <h2 className="text-4xl font-black text-white mb-2 tracking-tight">Redemption Successful</h2>
          <p className="text-slate-400 mb-8 font-medium">Your voucher code has been generated and is ready to use.</p>

          <div className="space-y-6">
            <div className="bg-slate-950 rounded-[2.5rem] p-8 border border-white/5 space-y-4">
              <div className="text-center">
                 <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">{redemptionSuccess.name}</p>
                 <h4 className="text-4xl font-black text-white">₹{formatCompactNumber(redemptionSuccess.value)}</h4>
              </div>

              <div className="space-y-3">
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">{t('voucher_identity')}</p>
                <div className="flex items-center gap-3">
                    <div className="flex-1 bg-slate-900 border border-white/10 p-5 rounded-2xl text-xl font-mono font-black text-white text-center uppercase tracking-widest">
                       {redemptionSuccess.code}
                    </div>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(redemptionSuccess.code);
                        toast.success("Code Copied!");
                      }}
                      className="p-5 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-500 transition-all shadow-lg active:scale-95"
                    >
                      <Copy className="w-6 h-6" />
                    </button>
                 </div>
              </div>
            </div>
            
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-relaxed">
              Redeem this code on the respective brand's app or website. <br/>Vouchers are valid for 12 months.
            </p>
          </div>

          <button 
            onClick={() => setRedemptionSuccess(null)}
            className="mt-10 text-indigo-400 font-black flex items-center gap-2 mx-auto hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> {t('go_back')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <ConfirmationModal 
        isOpen={showConfirm}
        title="Confirm Redemption"
        message={`Confirming will spend ${formatCompactNumber(selectedVoucher?.cost || 0)} Coins for a ₹${formatCompactNumber(selectedVoucher?.value || 0)} ${selectedVoucher?.name}.`}
        confirmLabel="Redeem Now"
        onConfirm={processRedemption}
        onCancel={() => setShowConfirm(false)}
        type="success"
      />

      {/* Header Banner */}
      <section className="bg-slate-900 rounded-[3rem] border border-white/10 p-10 md:p-14 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/5 blur-[120px] rounded-full group-hover:bg-indigo-600/10 transition-colors duration-1000"></div>
        <div className="flex flex-col md:flex-row gap-10 items-center justify-between relative z-10">
          <div className="space-y-4 text-center md:text-left">
            <h1 className="text-5xl font-black tracking-tighter leading-none">{t('redeem_rewards')}</h1>
            <p className="text-slate-400 text-lg max-w-md">Exchange your hard-earned skill coins for real-world gift cards and vouchers.</p>
          </div>
          <div className="bg-slate-950/80 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/5 flex items-center gap-8 min-w-[320px] shadow-2xl">
            <div className="w-16 h-16 bg-yellow-500/10 rounded-2xl flex items-center justify-center border border-yellow-500/20 shadow-inner">
              <Wallet className="w-8 h-8 text-yellow-500" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{t('balance')}</p>
              <p className="text-4xl font-black tabular-nums">{formatCompactNumber(user.coins)}</p>
              <div className="flex items-center gap-2 mt-2">
                 <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                 <p className="text-[10px] text-indigo-400 font-black uppercase">Redemptions Active</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Redeem Collection */}
      <section>
        <div className="flex flex-col sm:flex-row items-center justify-between mb-10 gap-6">
          <h2 className="text-3xl font-black tracking-tight flex items-center gap-3">
            <Ticket className="w-8 h-8 text-indigo-500" /> {t('voucher_collection')}
          </h2>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Filter brand..." 
              className="w-full bg-slate-900 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-medium"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {options.map((opt) => (
            <div key={opt.id} className="bg-slate-900 rounded-[3rem] border border-white/10 p-8 hover:-translate-y-2 transition-all group relative overflow-hidden flex flex-col justify-between">
              <div className={`absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r ${opt.color}`}></div>
              
              <div className="flex justify-between items-start mb-8 pt-2">
                <div className={`w-16 h-16 bg-gradient-to-br ${opt.color} rounded-2xl flex items-center justify-center text-white shadow-xl group-hover:scale-110 transition-transform`}>
                  {opt.icon}
                </div>
                <div className="text-right">
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Value</p>
                   <p className="text-2xl font-black text-white">₹{formatCompactNumber(opt.value)}</p>
                </div>
              </div>
              
              <div className="space-y-1 mb-8">
                 <h3 className="font-black text-xl tracking-tight">{opt.name}</h3>
                 <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Digital Code Delivery</p>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center text-[10px] p-4 bg-slate-950 rounded-2xl border border-white/5">
                  <span className="text-slate-500 font-black uppercase">{t('entry_fee')}</span>
                  <div className="flex items-center gap-1">
                     <span className="font-black text-indigo-400 tabular-nums">{formatCompactNumber(opt.cost)}</span>
                     <span className="font-bold text-slate-600">{t('coins')}</span>
                  </div>
                </div>
                <button 
                  onClick={() => handleRedeemClick(opt)}
                  disabled={user.coins < opt.cost}
                  className={`w-full py-4 rounded-2xl font-black text-xs transition-all shadow-xl ${
                    user.coins >= opt.cost 
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30 active:scale-95 uppercase tracking-widest' 
                    : 'bg-slate-800 text-slate-600 cursor-not-allowed opacity-50'
                  }`}
                >
                  {user.coins >= opt.cost ? t('redeem') : t('err_insufficient_pc')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Coming Soon Section */}
      <section>
        <h2 className="text-2xl font-black mb-10 flex items-center gap-3 tracking-tight">
          Wallet Payouts <span className="bg-indigo-600 text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full text-white shadow-lg">{t('coming_soon')}</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {comingSoon.map((opt) => (
            <div key={opt.name} className="bg-slate-900/40 rounded-[2.5rem] border border-white/5 p-10 flex flex-col items-center text-center grayscale opacity-40 group relative overflow-hidden shadow-inner">
              <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] z-10"></div>
              <div className="relative z-20 space-y-6">
                <div className="w-20 h-20 bg-white/5 rounded-[1.5rem] flex items-center justify-center mb-2 border border-white/5">
                  {opt.icon}
                </div>
                <h3 className="text-2xl font-black tracking-tight">{opt.name}</h3>
                <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Starts at {formatCompactNumber(opt.min)} {t('coins')}</p>
                <div className="inline-flex items-center gap-2 bg-indigo-500/20 text-indigo-500 px-6 py-3 rounded-2xl text-[10px] font-black border border-indigo-500/10 uppercase tracking-widest">
                  <Lock className="w-3 h-3" /> {t('locked')}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Info Footer */}
      <div className="bg-slate-900 border border-white/10 p-12 rounded-[3.5rem] flex flex-col md:flex-row items-center gap-10 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-2 h-full bg-emerald-500"></div>
        <div className="w-24 h-24 bg-emerald-500/10 rounded-[2rem] flex items-center justify-center shrink-0 border border-emerald-500/20 shadow-xl">
          <ShieldCheck className="w-12 h-12 text-emerald-500" />
        </div>
        <div className="space-y-4">
          <p className="text-xl text-slate-200 font-bold leading-relaxed tracking-tight">
            Safe & Secure Redemption Protocol.
          </p>
          <p className="text-sm text-slate-500 font-medium max-w-2xl">
            Vouchers are sourced from authorized retail partners. Once a code is generated, the corresponding coins are permanently deducted. Codes are valid only on the specified platform.
          </p>
        </div>
      </div>
    </div>
  );
};

export default RedeemView;