import React, { useState, useEffect } from 'react';
import { AppView } from '../types';
import { Bot, X, ChevronRight, Sparkles, Zap, Trophy, Crown, Gem, Gift } from 'lucide-react';

interface TutorialOverlayProps {
  currentView: AppView;
  onSkip: () => void;
  onFinish: () => void;
  setView: (view: AppView) => void;
}

const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ currentView, onSkip, onFinish, setView }) => {
  const [step, setStep] = useState(0);

  const steps = [
    {
      view: AppView.home,
      title: "Welcome, Pro!",
      content: "Welcome to SENZO. I'm your System Guide. Let's take a quick tour of your new gaming empire.",
      icon: <Bot className="w-12 h-12 text-indigo-400" />
    },
    {
      view: AppView.home,
      title: "Skill is Currency",
      content: "Earn Skill Coins by playing games and completing surveys. These are your tickets to real rewards.",
      icon: <Zap className="w-12 h-12 text-yellow-400" />
    },
    {
      view: AppView.PLAY,
      title: "Arena Mode",
      content: "This is where the magic happens. Use your coins to enter arenas and win back even more!",
      icon: <Crown className="w-12 h-12 text-indigo-500" />
    },
    {
      view: AppView.PC_STORE,
      title: "PC Store & Styles",
      content: "Upgrade to Premium to unlock the PC Store. Buy lucky vouchers and customize your identity with Golden names and Purple frames!",
      icon: <Gem className="w-12 h-12 text-purple-400" />
    },
    {
      view: AppView.REDEEM,
      title: "Real World Rewards",
      content: "Exchange your skill coins here for Amazon, Flipkart, and many more gift vouchers. Instant delivery!",
      icon: <Gift className="w-12 h-12 text-emerald-400" />
    },
    {
      view: AppView.home,
      title: "You're Set!",
      content: "Explore the Hall of Fame, check your Rank Guide, and start dominating. Good luck!",
      icon: <Trophy className="w-12 h-12 text-orange-400" />
    }
  ];

  const currentStepData = steps[step];

  const nextStep = () => {
    if (step < steps.length - 1) {
      const nextView = steps[step + 1].view;
      if (nextView !== currentView) {
        setView(nextView);
      }
      setStep(step + 1);
    } else {
      onFinish();
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-end justify-center md:items-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-500">
      <div className="w-full max-w-lg bg-slate-900 border-2 border-indigo-500/30 rounded-[3rem] p-8 md:p-12 shadow-[0_0_50px_rgba(79,70,229,0.3)] animate-in slide-in-from-bottom-10 duration-500 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-600/5 blur-[80px] rounded-full"></div>
        
        <button onClick={onSkip} className="absolute top-6 right-6 text-slate-500 hover:text-white transition-all flex items-center gap-1 text-xs font-black uppercase tracking-widest">
           Skip <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center space-y-6">
          <div className="w-24 h-24 bg-white/5 rounded-[2.5rem] flex items-center justify-center border border-white/10 shadow-inner group">
             <div className="animate-royal-float">
                {currentStepData.icon}
             </div>
          </div>
          
          <div className="space-y-3">
             <div className="flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4 text-yellow-500" />
                <h3 className="text-3xl font-black text-white italic tracking-tighter">{currentStepData.title}</h3>
                <Sparkles className="w-4 h-4 text-yellow-500" />
             </div>
             <p className="text-slate-400 font-medium leading-relaxed">{currentStepData.content}</p>
          </div>

          <div className="flex items-center gap-4 w-full">
             <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 transition-all duration-500" style={{ width: `${((step + 1) / steps.length) * 100}%` }}></div>
             </div>
             <button onClick={nextStep} className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-2 hover:bg-indigo-500 transition-all active:scale-95 shadow-xl shadow-indigo-600/20 group">
                {step === steps.length - 1 ? "LET'S GO" : "NEXT"} <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TutorialOverlay;