
import React from 'react';
import { AppView, User } from '../types';
import { 
  Home, Gamepad2, Gift, ClipboardCheck, Trophy, Crown, ShoppingBag, Settings, X, ChevronRight, Ticket, Info, ShieldCheck, Layers, Diamond, Sparkles, CreditCard
} from 'lucide-react';

interface SidebarProps {
  currentView: AppView;
  setView: (view: AppView) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  user: User;
  t: (key: string) => string;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, isOpen, setIsOpen, user, t }) => {
  const menuItems = [
    { id: AppView.home, label: t('home'), icon: Home },
    { id: AppView.PLAY, label: t('play'), icon: Gamepad2 },
    { id: AppView.TOP_UP, label: 'Top-Up', icon: CreditCard },
    { id: AppView.REDEEM, label: t('redeem'), icon: Gift },
    { id: AppView.SURVEYS, label: t('surveys'), icon: ClipboardCheck },
    { id: AppView.LEADERBOARD, label: t('leaderboard'), icon: Trophy },
    { id: AppView.RANK_GUIDE, label: t('rank_guide'), icon: Info },
    { id: AppView.HCOIN, label: 'Coupon Redeem', icon: Ticket },
    { id: AppView.PREMIUM, label: t('premium'), icon: user.isElite ? Diamond : Crown, premium: true },
    { id: AppView.PC_STORE, label: t('pc_store'), icon: ShoppingBag },
    { id: AppView.AURA_STORE, label: 'Aura Store', icon: Sparkles, elite: true },
    { id: AppView.GEMINI_TEST, label: 'Gemini Test', icon: Layers },
    { id: AppView.SETTINGS, label: t('settings'), icon: Settings },
  ];

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/60 z-50 md:hidden backdrop-blur-sm" onClick={() => setIsOpen(false)} />}
      <aside className={`fixed md:static inset-y-0 left-0 w-64 bg-slate-900 border-r border-white/10 z-50 transition-all duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 flex items-center justify-between md:hidden">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold italic text-white">S</div>
            <span className="font-bold text-xl">SENZO</span>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 text-slate-400"><X className="w-6 h-6" /></button>
        </div>
        <div className="px-4 py-8 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            const isEliteItem = item.elite;
            
            return (
              <button
                key={item.id}
                onClick={() => { setView(item.id); setIsOpen(false); }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all group ${isActive ? (isEliteItem || user.isElite ? 'bg-red-600' : 'bg-indigo-600') + ' text-white shadow-lg' : 'text-slate-400 hover:bg-white/5'}`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-white' : item.id === AppView.PREMIUM && user.isElite ? 'text-red-500' : isEliteItem ? 'text-red-400' : 'text-slate-500'}`} />
                  <span className="font-bold text-[10px] uppercase tracking-widest">{item.label}</span>
                </div>
                {isActive && <ChevronRight className="w-4 h-4" />}
              </button>
            );
          })}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
