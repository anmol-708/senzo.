import React, { useEffect, useState } from 'react';
import { Star, PartyPopper, Sparkles, Coins, Rocket } from 'lucide-react';
import Lottie from 'lottie-react';

interface CelebrationProps {
  message: string;
}

const Celebration: React.FC<CelebrationProps> = ({ message }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [lottieData, setLottieData] = useState<any>(null);

  useEffect(() => {
    // Load celebration Lottie
    fetch('https://lottie.host/8e3a246d-3656-4074-8840-798782a5c106/7Uf3RAnHTo.json')
      .then(res => res.json())
      .then(data => setLottieData(data));

    const timer = setTimeout(() => setIsVisible(false), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  if (!isVisible) return null;

  const isCoinReward = message.toLowerCase().includes('coins');

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center px-4 overflow-hidden">
      <div className="absolute inset-0 bg-indigo-950/40 backdrop-blur-[6px] animate-in fade-in duration-700"></div>
      
      {/* Full Screen Lottie Burst */}
      {lottieData && (
        <div className="absolute inset-0 z-0">
          <Lottie animationData={lottieData} loop={false} className="w-full h-full opacity-60" />
        </div>
      )}
      
      <div className="relative bg-slate-900/90 border-2 border-indigo-500/30 p-8 md:p-14 rounded-[3rem] shadow-[0_0_80px_rgba(99,102,241,0.4)] flex flex-col items-center gap-6 animate-in zoom-in slide-in-from-bottom-12 duration-500 max-w-lg w-full z-10">
        <div className="flex gap-3">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className={`w-8 h-8 md:w-10 md:h-10 fill-yellow-500 text-yellow-500 animate-bounce`} style={{ animationDelay: `${i * 150}ms` }} />
          ))}
        </div>
        
        <div className="flex flex-col items-center gap-4">
          <h2 className="text-3xl md:text-5xl font-black text-white text-center italic tracking-tight uppercase">
            {message}
          </h2>
          
          {isCoinReward && (
            <div className="flex items-center gap-3 bg-yellow-500 px-8 py-3 rounded-2xl border-2 border-black/10 shadow-xl scale-110 animate-pulse mt-4">
               <Coins className="w-8 h-8 text-black" />
               <span className="text-xl md:text-2xl font-black text-black">VAULT UPDATED</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Celebration;