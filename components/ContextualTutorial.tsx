
import React from 'react';
import { Bot, Sparkles, X, ChevronRight, ClipboardCheck, ShoppingBag, Zap, Gem } from 'lucide-react';

interface ContextualTutorialProps {
  type: 'Surveys' | 'PCStore';
  onClose: () => void;
}

const ContextualTutorial: React.FC<ContextualTutorialProps> = ({ type, onClose }) => {
  const content = {
    Surveys: {
      title: "Task Center Logic",
      desc: "Complete up to 3 specialized tasks every session window. These skill-based tests reward you with instant Skill Coins.",
      icon: <ClipboardCheck className="w-10 h-10 text-orange-400" />,
      accent: "border-orange-500/30"
    },
    PCStore: {
      title: "Identity Vault",
      desc: "Use your Premium Coins (PC) here to unlock Lucky Vouchers and customize your Global Profile with exclusive styles.",
      icon: <ShoppingBag className="w-10 h-10 text-purple-400" />,
      accent: "border-purple-500/30"
    }
  };

  const data = content[type];

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className={`w-full max-w-md bg-slate-900 border-2 ${data.accent} rounded-[3rem] p-10 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden animate-in zoom-in duration-300`}>
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-600/10 blur-[50px] rounded-full"></div>
        
        <div className="flex flex-col items-center text-center space-y-6">
          <div className="w-20 h-20 bg-white/5 rounded-[2rem] flex items-center justify-center border border-white/10 animate-royal-float">
            {data.icon}
          </div>
          
          <div className="space-y-2">
            <h3 className="text-3xl font-black text-white italic tracking-tighter flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-yellow-500" />
              {data.title}
            </h3>
            <p className="text-slate-400 font-medium leading-relaxed">{data.desc}</p>
          </div>

          <button 
            onClick={onClose}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xl shadow-indigo-600/20 group"
          >
            UNDERSTOOD <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContextualTutorial;
