import React, { useState } from 'react';
import { User, AppView } from '../types';
import { Diamond, CreditCard, QrCode, ExternalLink, ShieldCheck, Zap, ArrowLeft, Smartphone } from 'lucide-react';

interface TopUpProps {
  user: User;
  setView: (view: AppView) => void;
  t: (key: string) => string;
}

const TopUpView: React.FC<TopUpProps> = ({ user, setView, t }) => {
  const [selectedPackage, setSelectedPackage] = useState<{ rs: number; diamonds: number } | null>(null);

  const packages = [
    { rs: 50, diamonds: 100, label: 'Starter Pack', popular: false },
    { rs: 99, diamonds: 220, label: 'Pro Pack', popular: true },
    { rs: 400, diamonds: 860, label: 'Elite Pack', popular: false },
    { rs: 840, diamonds: 1800, label: 'Master Pack', popular: false },
  ];

  const upiId = "7739446101@ibl";
  const merchantName = "Luxury Senzo";
  const formLink = "https://docs.google.com/forms/d/e/1FAIpQLSd6_KVCdrspQjyu6rPLe_Z9lv2O10mgCmjUfg7r1wGVVfHZ6w/viewform?pli=1";

  const getUpiLink = (amount: number) => {
    return `upi://pay?pa=${upiId}&pn=${encodeURIComponent(merchantName)}&am=${amount}.00&cu=INR`;
  };

  const gpayLink = "https://play.google.com/store/apps/details?id=com.google.android.apps.nbu.paisa.user&hl=en_IN&pli=1";
  const phonepeLink = "https://play.google.com/store/apps/details?id=com.phonepe.app&hl=en_IN";

  const getQrCodeUrl = (amount: number) => {
    const upiLink = getUpiLink(amount);
    return `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(upiLink)}`;
  };

  return (
    <div className="max-w-4xl mx-auto pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setView(AppView.home)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-3xl font-black tracking-tighter uppercase italic">Diamond Top-Up</h1>
            <p className="text-slate-400 text-sm">Boost your balance and unlock premium features</p>
          </div>
        </div>
        <div className="bg-slate-900/80 border border-white/10 px-4 py-2 rounded-2xl flex items-center gap-3 shadow-xl">
          <Diamond className="w-5 h-5 text-red-400" />
          <span className="font-black text-xl tabular-nums">{user.diamonds || 0}</span>
        </div>
      </div>

      {!selectedPackage ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {packages.map((pkg, idx) => (
            <div 
              key={idx}
              onClick={() => setSelectedPackage(pkg)}
              className={`relative group cursor-pointer p-6 rounded-3xl border transition-all duration-300 hover:scale-[1.02] ${
                pkg.popular 
                ? 'bg-indigo-600/20 border-indigo-500/50 shadow-[0_0_30px_rgba(79,70,229,0.2)]' 
                : 'bg-slate-900/50 border-white/10 hover:border-white/20'
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-3 left-6 bg-indigo-500 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-lg">
                  Most Popular
                </div>
              )}
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-white/5 rounded-2xl group-hover:bg-indigo-500/20 transition-colors">
                  <Diamond className={`w-8 h-8 ${pkg.popular ? 'text-indigo-400' : 'text-red-400'}`} />
                </div>
                <div className="text-right">
                  <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{pkg.label}</p>
                  <p className="text-2xl font-black">₹{pkg.rs}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-black text-white">{pkg.diamonds}</span>
                  <span className="text-slate-400 font-bold text-sm uppercase">Diamonds</span>
                </div>
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-all">
                  <Zap className="w-5 h-5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-slate-900/50 border border-white/10 rounded-[40px] p-8 md:p-12 shadow-2xl animate-in zoom-in-95 duration-300">
          <div className="flex flex-col md:flex-row gap-12 items-center">
            {/* Payment Info */}
            <div className="flex-1 space-y-8">
              <div>
                <button 
                  onClick={() => setSelectedPackage(null)}
                  className="text-indigo-400 text-sm font-bold flex items-center gap-2 hover:underline mb-4"
                >
                  <ArrowLeft size={16} /> Change Package
                </button>
                <h2 className="text-4xl font-black tracking-tighter uppercase italic mb-2">Complete Payment</h2>
                <p className="text-slate-400">Scan the QR code or use the UPI button below to pay ₹{selectedPackage.rs}</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                    <Diamond size={24} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Selected Item</p>
                    <p className="font-bold text-lg">{selectedPackage.diamonds} Diamonds</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <CreditCard size={24} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Total Amount</p>
                    <p className="font-bold text-lg">₹{selectedPackage.rs}.00</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <a 
                  href={getUpiLink(selectedPackage.rs)}
                  className="w-full py-6 bg-[#0f9d58] hover:bg-[#0d8a4d] text-white font-black uppercase tracking-widest rounded-[2rem] flex items-center justify-center gap-3 shadow-[0_10px_30px_-5px_rgba(15,157,88,0.4)] transition-all active:scale-95 text-center"
                >
                  <Smartphone size={24} />
                  Open UPI App (₹{selectedPackage.rs})
                </a>
                
                <div className="grid grid-cols-2 gap-4">
                  <a 
                    href={gpayLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all group"
                  >
                    <img src="https://www.gstatic.com/images/branding/product/1x/gpay_32dp.png" alt="GPay" className="w-8 h-8 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase text-slate-400">Google Pay</span>
                  </a>
                  <a 
                    href={phonepeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all group"
                  >
                    <img src="https://www.phonepe.com/en/assets/images/phonepe-logo-icon.png" alt="PhonePe" className="w-8 h-8 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase text-slate-400">PhonePe</span>
                  </a>
                </div>

                <p className="text-[10px] text-center text-slate-500 font-bold uppercase tracking-widest">
                  Secure Payment via UPI Gateway
                </p>
              </div>
            </div>

            {/* QR Code Section */}
            <div className="w-full md:w-80 flex flex-col items-center gap-6">
              <a 
                href={getUpiLink(selectedPackage.rs)}
                target="_blank"
                rel="noopener noreferrer"
                className="relative p-4 bg-white rounded-[32px] shadow-2xl transform hover:scale-105 transition-transform duration-500 cursor-pointer block"
              >
                <div className="w-64 h-64 bg-slate-100 rounded-2xl flex items-center justify-center overflow-hidden">
                  <img 
                    src={getQrCodeUrl(selectedPackage.rs)} 
                    alt="Scan to Pay" 
                    className="w-full h-full object-contain p-4"
                  />
                </div>
                <div className="absolute -bottom-3 -right-3 w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl border-4 border-slate-900">
                  <ShieldCheck size={24} />
                </div>
              </a>
              <div className="text-center">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Merchant ID</p>
                <p className="text-sm font-black text-white">{upiId}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manual Verification Link */}
      <div className="mt-12 p-8 bg-indigo-600/10 border border-indigo-500/20 rounded-[32px] flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 flex-shrink-0">
            <ExternalLink size={32} />
          </div>
          <div>
            <h3 className="text-xl font-black uppercase italic">Payment Verification</h3>
            <p className="text-slate-400 text-sm">Submit your UTR/Transaction ID after payment for manual approval.</p>
          </div>
        </div>
        <a 
          href={formLink}
          target="_blank"
          rel="noopener noreferrer"
          className="px-8 py-4 bg-white text-indigo-600 font-black uppercase tracking-widest rounded-2xl hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap"
        >
          Submit UTR <ExternalLink size={18} />
        </a>
      </div>
    </div>
  );
};

export default TopUpView;
