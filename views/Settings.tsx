
import React, { useState, useEffect } from 'react';
import { User, Theme, Language, UIInterference, AnimationSpeed, UserAppSettings, AppView } from '../types';
import { 
  User as UserIcon, Shield, Camera, Save, Lock, Monitor, Zap, Layers, LogOut, Trash2, Globe, Sparkles, MapPin, Building, ShieldCheck, Check, Info, Loader2, Moon, Palette, Sliders, Headphones, Eye, EyeOff, Calendar, TrendingUp, Trophy, Volume2, Key, Activity, Smartphone, Copy, History,
  FileText, Send, Sun, Diamond, Crown, Gift, ArrowRight
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import ConfirmationModal from '../components/ConfirmationModal';
import { playSfx } from '../utils/audio';
import { getLevelFromXp } from '../utils/leveling';
import { formatCompactNumber } from '../utils/format';
import { INDIA_REGIONS } from '../constants';

interface SettingsViewProps {
  user: User;
  saveUser: (user: User | null) => void;
  onLogout: () => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  interference: UIInterference;
  setInterference: (mode: UIInterference) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  t: (key: string) => string;
}

const LANGUAGES: { code: Language; name: string; native: string; icon: string }[] = [
  { code: 'en', name: 'English', native: 'English', icon: '🇺🇸' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', icon: '🇮🇳' },
  { code: 'es', name: 'Spanish', native: 'Español', icon: '🇪🇸' },
  { code: 'fr', name: 'French', native: 'Français', icon: '🇫🇷' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', icon: '🇮🇳' },
];

const SettingsView: React.FC<SettingsViewProps> = ({ 
  user, saveUser, onLogout, theme, setTheme, language, setLanguage, interference, setInterference, soundEnabled, setSoundEnabled, t
}) => {
  const [activeTab, setActiveTab] = useState('account');
  const [profileData, setProfileData] = useState({ 
    username: user.username, 
    avatar: user.avatar, 
    state: user.location.state, 
    city: user.location.city 
  });
  
  const [appSettings, setAppSettings] = useState<UserAppSettings>(user.appSettings || {
    amoledMode: theme === 'amoled',
    notificationType: 'instant' as 'instant' | 'daily',
    minWithdrawAlert: 1000,
    animationSpeed: 'normal' as AnimationSpeed,
    dataSaver: false,
    autoRefresh: true,
    compactMode: false,
    gamifiedUI: true,
    achievementTracker: true,
    particleEffects: true
  });

  const [ticket, setTicket] = useState({ subject: '', message: '' });
  const [showPasskey, setShowPasskey] = useState(false);
  const [showTerminateConfirm, setShowTerminateConfirm] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);

  const tabs = [
    { id: 'account', label: 'ACCOUNT', icon: UserIcon },
    { id: 'subscription', label: 'MEMBERSHIP', icon: Crown },
    { id: 'security', label: 'SECURITY', icon: Shield },
    { id: 'language', label: 'LANGUAGE', icon: Globe },
    { id: 'display', label: 'DISPLAY & UI', icon: Monitor },
    { id: 'support', label: 'SUPPORT', icon: Headphones },
  ];

  const updateSetting = (key: string, value: any) => {
    const newSettings = { ...appSettings, [key]: value };
    setAppSettings(newSettings);
    saveUser({ ...user, appSettings: newSettings });
    if (key === 'amoledMode') {
      setTheme(value ? 'amoled' : 'dark');
    }
  };

  const handleUpdateProfile = () => {
    const name = profileData.username.trim();
    if (!name) return toast.error(t('err_invalid_input'));
    const updated: User = { 
      ...user, 
      username: name, 
      avatar: profileData.avatar,
      location: { ...user.location, state: profileData.state, city: profileData.city }
    };
    saveUser(updated);
    playSfx('click', soundEnabled);
    toast.success("Identity Updated!");
  };

  const handleModeChange = (id: UIInterference) => {
    if (id === 'premium' && !user.isPremium && !user.isElite) {
      toast.error("Standard Premium status required for Royal Gold.");
      return;
    }
    if (id === 'danger' && !user.isElite) {
        toast.error("Elite Diamond status required for Danger UI.");
        return;
    }
    setInterference(id);
    // Protocols Royal/Danger force AMOLED mode strictly v2.2
    if (id === 'premium' || id === 'danger') {
      setTheme('amoled');
      updateSetting('amoledMode', true);
    }
    playSfx('click', soundEnabled);
    toast.success(`${id.toUpperCase()} UI Protocol Activated.`);
  };

  const handleDispatchTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticket.subject || !ticket.message) return toast.error("Invalid ticket data.");
    setIsDispatching(true);
    setTimeout(() => {
      playSfx('success', soundEnabled);
      toast.success(`Ticket transmitted to Admin Node.`);
      setTicket({ subject: '', message: '' });
      setIsDispatching(false);
    }, 1000);
  };

  const handleWipe = () => {
    playSfx('danger', soundEnabled);
    localStorage.clear();
    window.location.reload();
  };

  const levelData = getLevelFromXp(user.totalXp || 0);
  const isPremiumProtocolActive = interference === 'premium' || interference === 'danger';

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-500 pb-20">
      <ConfirmationModal isOpen={showTerminateConfirm} title="Terminate Identity?" message="Irreversible deletion of node data. All coins and resources will be lost." confirmLabel="Wipe" onConfirm={handleWipe} onCancel={() => setShowTerminateConfirm(false)} type="danger" />
      <ConfirmationModal isOpen={showLogoutConfirm} title="Disconnect Node?" message="End current session?" confirmLabel="Logout" onConfirm={onLogout} onCancel={() => setShowLogoutConfirm(false)} type="info" />

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-72 space-y-1 shrink-0">
          <div className="px-6 py-4 mb-4">
            <h1 className="text-4xl font-black italic tracking-tighter text-white">Settings</h1>
          </div>
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button key={tab.id} onClick={() => { setActiveTab(tab.id); playSfx('click', soundEnabled); }} className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${isActive ? 'bg-indigo-600 text-white shadow-xl' : 'text-slate-400 hover:bg-white/5'}`}>
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span className="font-black text-[10px] uppercase tracking-widest">{tab.label}</span>
              </button>
            );
          })}
          
          <div className="pt-8 space-y-2 border-t border-white/5 mt-4">
            <button onClick={() => { setShowLogoutConfirm(true); playSfx('click', soundEnabled); }} className="w-full flex items-center gap-3 px-6 py-4 rounded-xl text-slate-500 hover:text-red-500 transition-all"><LogOut className="w-5 h-5" /><span className="text-[10px] font-black uppercase tracking-widest">SIGN OUT</span></button>
            <button onClick={() => setShowTerminateConfirm(true)} className="w-full flex items-center gap-3 px-6 py-4 rounded-xl text-red-900 hover:text-red-500 transition-all"><Trash2 className="w-5 h-5" /><span className="text-[10px] font-black uppercase tracking-widest">WIPE DATA</span></button>
          </div>
        </aside>

        <div className={`flex-1 rounded-[3.5rem] border p-8 md:p-12 min-h-[750px] shadow-2xl relative overflow-hidden transition-all duration-500 bg-slate-900 border-white/10`}>
          
          {activeTab === 'account' && (
            <div className="space-y-12 animate-in slide-in-from-right-4">
              <section className="p-8 md:p-10 rounded-[3rem] border border-white/5 bg-slate-950 flex flex-col md:flex-row items-center gap-10">
                 <div className="relative shrink-0">
                   <div className={`w-32 h-32 rounded-[2rem] border-4 p-1 overflow-hidden transition-all ${user.activeStyle?.frameColor || (user.isElite ? 'border-red-500' : 'border-indigo-600')}`}>
                      <img src={profileData.avatar} className="w-full h-full object-cover rounded-[1.5rem]" alt="" />
                   </div>
                   <button className="absolute -bottom-2 -right-2 w-10 h-10 rounded-xl flex items-center justify-center text-white border-2 border-slate-950 shadow-xl bg-indigo-600" onClick={() => { setProfileData({...profileData, avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`}); playSfx('click', soundEnabled); }}><Camera className="w-5 h-5" /></button>
                 </div>
                 <div className="flex-1 w-full space-y-4">
                   <div className="space-y-1">
                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Alias Identity</p>
                     <input type="text" value={profileData.username} onChange={e => setProfileData({ ...profileData, username: e.target.value })} className={`w-full border rounded-2xl py-3 px-6 font-black outline-none focus:ring-2 focus:ring-indigo-600 bg-slate-900 border-white/10 ${user.activeStyle?.nameColor || 'text-white'}`} />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">State / UT</p>
                        <select className="w-full border rounded-xl py-3 px-4 text-xs font-bold bg-slate-950 border-white/5 text-slate-400 appearance-none" value={profileData.state} onChange={e => setProfileData({...profileData, state: e.target.value})}>
                           {INDIA_REGIONS.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">City</p>
                        <input type="text" value={profileData.city} onChange={e => setProfileData({...profileData, city: e.target.value})} className="w-full border rounded-xl py-3 px-4 text-xs font-bold bg-slate-950 border-white/5 text-white" />
                      </div>
                   </div>
                   <button onClick={handleUpdateProfile} className="px-8 py-3 rounded-xl font-black bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-2 transition-all"><Save className="w-4 h-4" /> Sync Profile</button>
                 </div>
              </section>

              <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-8 rounded-[2.5rem] bg-slate-950 border border-white/5 space-y-6">
                  <h3 className="text-xl font-black text-white flex items-center gap-2 uppercase tracking-tight"><Activity className="w-5 h-5 text-emerald-400" /> Node Metrics</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center py-3 border-b border-white/5">
                       <p className="text-xs font-bold text-slate-500 uppercase">Daily Bonus Streak</p>
                       <p className="text-xl font-black text-orange-400">{user.streak || 1} Days</p>
                    </div>
                    <div className="flex justify-between items-center py-3 border-b border-white/5">
                       <p className="text-xs font-bold text-slate-500 uppercase">Registry Sync (Last)</p>
                       <p className="text-[10px] font-mono font-bold text-slate-400 uppercase">{new Date(user.lastLogin).toLocaleString()}</p>
                    </div>
                    <div className="flex justify-between items-center py-3">
                       <p className="text-xs font-bold text-slate-500 uppercase">Membership Identity Age</p>
                       <p className="text-[10px] font-mono font-bold text-slate-400 uppercase">{Math.floor((Date.now() - new Date(user.joinedAt).getTime()) / (1000 * 60 * 60 * 24))} Days</p>
                    </div>
                  </div>
                </div>

                <div className="p-8 rounded-[2.5rem] bg-slate-950 border border-white/5 space-y-6">
                   <h3 className="text-xl font-black text-white flex items-center gap-2 uppercase tracking-tight"><Trophy className="w-5 h-5 text-yellow-500" /> Game Statistics</h3>
                   <div className="space-y-3">
                      <div className="flex justify-between items-center">
                         <p className="text-[10px] font-black text-slate-500 uppercase">Total Identity XP</p>
                         <p className="text-sm font-black text-white">{formatCompactNumber(user.totalXp || 0)} ⚡</p>
                      </div>
                      <div className="flex justify-between items-center">
                         <p className="text-[10px] font-black text-slate-500 uppercase">Global Node Rank</p>
                         <p className="text-sm font-black text-indigo-400">#Lv {levelData.level}</p>
                      </div>
                      <div className="space-y-1 pt-2">
                        <p className="text-[9px] font-black text-slate-600 uppercase">XP Milestones Progress</p>
                        <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                           <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${levelData.progress}%` }}></div>
                        </div>
                      </div>
                   </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'subscription' && (
            <div className="space-y-12 animate-in slide-in-from-right-4">
               <div className="flex items-center justify-between">
                  <h3 className="text-3xl font-black text-white italic">Membership Node</h3>
                  <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${user.isElite ? 'bg-red-500/10 text-red-500 border-red-500' : user.isPremium ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500' : 'bg-slate-800 text-slate-500 border-white/10'}`}>
                    {user.isElite ? 'ELITE DIAMOND' : user.isPremium ? 'PREMIUM PLUS' : 'STANDARD NODE'}
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className={`p-8 rounded-[3rem] border transition-all ${user.isPremium ? 'bg-yellow-500/5 border-yellow-500/30 shadow-lg shadow-yellow-500/5' : 'bg-slate-950 border-white/5'}`}>
                    <div className="flex items-center gap-4 mb-6">
                       <div className="w-12 h-12 bg-yellow-500/10 rounded-2xl flex items-center justify-center text-yellow-500 shadow-inner"><Crown /></div>
                       <div>
                          <p className="font-black text-white">Premium Plus</p>
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Status: {user.isPremium ? 'ACTIVE' : 'INACTIVE'}</p>
                       </div>
                    </div>
                    <ul className="space-y-3 mb-8">
                       <li className="flex items-center gap-2 text-xs font-medium text-slate-400"><Check className="w-4 h-4 text-emerald-500" /> Royal Gold Shimmer Theme</li>
                       <li className="flex items-center gap-2 text-xs font-medium text-slate-400"><Check className="w-4 h-4 text-emerald-500" /> Daily 50 PC Claim</li>
                       <li className="flex items-center gap-2 text-xs font-medium text-slate-400"><Check className="w-4 h-4 text-emerald-500" /> Premium Style Vault</li>
                    </ul>
                    {!user.isPremium && (
                      <button onClick={() => window.location.hash = '#/premium'} className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all">
                        Upgrade Now <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                 </div>

                 <div className={`p-8 rounded-[3rem] border transition-all ${user.isElite ? 'bg-red-500/5 border-red-500/30 shadow-lg shadow-red-500/5' : 'bg-slate-950 border-white/5'}`}>
                    <div className="flex items-center gap-4 mb-6">
                       <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 shadow-inner"><Diamond /></div>
                       <div>
                          <p className="font-black text-white">Elite Diamond</p>
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Status: {user.isElite ? 'ACTIVE' : 'INACTIVE'}</p>
                       </div>
                    </div>
                    <ul className="space-y-3 mb-8">
                       <li className="flex items-center gap-2 text-xs font-medium text-slate-400"><Check className="w-4 h-4 text-red-500" /> Danger Red UI Protocol</li>
                       <li className="flex items-center gap-2 text-xs font-medium text-slate-400"><Check className="w-4 h-4 text-red-500" /> Free Identity Shift Cards</li>
                       <li className="flex items-center gap-2 text-xs font-medium text-slate-400"><Check className="w-4 h-4 text-red-500" /> Aura Store Access</li>
                    </ul>
                    {!user.isElite && (
                      <button onClick={() => window.location.hash = '#/premium'} className="w-full py-4 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all">
                        Unlock Elite <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                 </div>
               </div>

               <div className="bg-slate-950/50 p-8 rounded-[2.5rem] border border-white/5 flex items-center gap-6">
                  <div className="w-12 h-12 bg-indigo-600/10 rounded-xl flex items-center justify-center text-indigo-400"><Info className="w-6 h-6" /></div>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">Subscriptions are tied to your node ID. Identity termination results in total resource loss. Contact support for billing issues.</p>
               </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-12 animate-in slide-in-from-right-4">
               <div className="flex items-center justify-between">
                  <h3 className="text-3xl font-black text-white italic">Security Vault</h3>
                  <div className="flex items-center gap-2 px-4 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[9px] font-black text-emerald-500 uppercase tracking-widest">
                    <ShieldCheck className="w-3 h-3" /> ENCRYPTED SESSION
                  </div>
               </div>

               <section className="p-10 rounded-[3rem] bg-slate-950 border border-indigo-600/20 space-y-8 relative overflow-hidden">
                  <div className="flex flex-col md:flex-row items-center gap-10">
                     <div className="w-24 h-24 bg-indigo-600/10 rounded-[2.5rem] flex items-center justify-center text-indigo-400 shrink-0"><Key className="w-12 h-12" /></div>
                     <div className="space-y-4">
                        <h4 className="text-3xl font-black text-white tracking-tighter">Master Passkey Protocol</h4>
                        <p className="text-slate-400 text-sm font-medium leading-relaxed">Your 16-character identifier for digital identity protection. Used for <span className="text-white font-black">Identity Recovery</span> and <span className="text-white font-black">Authorized Payouts</span>.</p>
                     </div>
                  </div>

                  <div className="space-y-3">
                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-2">RECOVERY TOKEN</p>
                     <div className="flex flex-col md:flex-row items-center gap-4">
                        <div className="flex-1 w-full bg-slate-900 border border-white/10 p-6 rounded-2xl font-mono font-black text-white text-center tracking-[0.3em] text-xl relative overflow-hidden group">
                           {showPasskey ? user.passkey : "••••-••••-••••-••••"}
                           <button onClick={() => setShowPasskey(!showPasskey)} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-colors">
                              {showPasskey ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                           </button>
                        </div>
                        <button onClick={() => { navigator.clipboard.writeText(user.passkey); toast.success("Passkey Copied!"); }} className="w-full md:w-auto px-10 py-6 bg-white/5 border border-white/10 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-white/10 transition-all active:scale-95 shadow-xl">
                           <Copy className="w-5 h-5" /> COPY KEY
                        </button>
                     </div>
                  </div>
               </section>
            </div>
          )}

          {activeTab === 'language' && (
            <div className="space-y-12 animate-in slide-in-from-right-4">
               <h3 className="text-3xl font-black text-white italic">Node Localization</h3>
               <p className="text-slate-400 text-sm font-medium leading-relaxed">Select system language interface. Translations update across all active node sectors.</p>
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {LANGUAGES.map(lang => (
                     <button 
                        key={lang.code} 
                        onClick={() => { setLanguage(lang.code); playSfx('click', soundEnabled); toast.success(`Node localized to ${lang.name}.`); }}
                        className={`p-6 rounded-[2rem] border-2 text-left transition-all flex flex-col gap-3 ${language === lang.code ? 'border-indigo-600 bg-indigo-600/5' : 'border-white/5 bg-slate-950 hover:border-white/20'}`}
                     >
                        <span className="text-3xl">{lang.icon}</span>
                        <div>
                           <p className="font-black text-white text-sm">{lang.name}</p>
                           <p className="text-[10px] text-slate-500 font-bold uppercase">{lang.native}</p>
                        </div>
                        {language === lang.code && <Check className="w-4 h-4 text-indigo-400 ml-auto" />}
                     </button>
                  ))}
               </div>
            </div>
          )}

          {activeTab === 'display' && (
            <div className="space-y-12 animate-in slide-in-from-right-4">
               <section className="space-y-8">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-black text-white italic">System Theme</h2>
                    {isPremiumProtocolActive && (
                      <div className="flex items-center gap-2 px-3 py-1 bg-yellow-500/10 border border-yellow-500/20 rounded-full">
                         <Zap className="w-3 h-3 text-yellow-500" />
                         <span className="text-[8px] font-black text-yellow-500 uppercase tracking-widest">Protocol Override</span>
                      </div>
                    )}
                  </div>
                  
                  {isPremiumProtocolActive && (
                    <p className="text-[10px] font-black text-yellow-500/60 uppercase tracking-widest px-2">AMOLED Mode is mandated by Active Premium Protocols.</p>
                  )}

                  <div className={`grid grid-cols-3 gap-4 ${isPremiumProtocolActive ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
                    {[
                      { id: 'light', label: 'Light', icon: Sun, color: 'text-orange-500' },
                      { id: 'dark', label: 'Dark', icon: Moon, color: 'text-indigo-400' },
                      { id: 'amoled', label: 'Amoled', icon: Zap, color: 'text-yellow-500' },
                    ].map(tOption => {
                      const isSelected = theme === tOption.id;
                      const Icon = tOption.icon;
                      return (
                        <button key={tOption.id} onClick={() => { setTheme(tOption.id as Theme); playSfx('click', soundEnabled); toast.success(`${tOption.label} Activated.`); }} className={`p-6 rounded-[2rem] border-2 text-center transition-all flex flex-col items-center gap-3 ${isSelected ? 'border-indigo-600 bg-indigo-600/5' : 'border-white/5 bg-slate-950 hover:border-white/20'}`}>
                           <Icon className={`w-8 h-8 ${tOption.color}`} />
                           <p className="font-black text-white text-xs uppercase tracking-widest">{tOption.label}</p>
                           {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>}
                        </button>
                      );
                    })}
                  </div>
               </section>

               <section className="space-y-8">
                <h2 className="text-2xl font-black text-white italic">Interface Interference</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { id: 'standard', label: 'Standard Node', icon: Monitor, desc: 'Compact layout spacing.' },
                    { id: 'relaxed', label: 'Relaxed Node', icon: Sliders, desc: 'Zoomed (1.15x) + Legible fonts.' },
                    { id: 'enhanced', label: 'Enhanced Node', icon: Layers, desc: 'Retina sharp 4K precision.' },
                    { id: 'android', label: 'Mobile View', icon: Smartphone, desc: 'Full width for Android Nodes.' },
                    { id: 'premium', label: 'Royal Gold', icon: Sparkles, desc: 'Luxury golden translucent sweep.', premium: true },
                    { id: 'danger', label: 'Danger Elite', icon: Zap, desc: 'Aggressive Elite Red UI.', elite: true },
                  ].map(mode => {
                    const isSelected = interference === mode.id;
                    const Icon = mode.icon;
                    const isLocked = (mode.premium && !user.isPremium && !user.isElite) || (mode.elite && !user.isElite);
                    const isSpecial = mode.id === 'premium' || mode.id === 'danger';

                    return (
                      <button 
                        key={mode.id} 
                        onClick={() => handleModeChange(mode.id as UIInterference)} 
                        className={`relative overflow-hidden p-6 rounded-[2.5rem] border-2 text-left transition-all ${isSelected ? (mode.id === 'danger' ? 'danger-border' : (mode.id === 'premium' ? 'royal-border bg-slate-950' : 'border-indigo-600 bg-indigo-600/5')) : 'border-white/5 bg-slate-950 hover:border-white/20'}`}
                        data-theme-border={isSelected && isSpecial ? "" : undefined}
                      >
                          {isLocked && <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-10 flex items-center justify-center"><Lock className="w-6 h-6 text-white" /></div>}
                          
                          {/* P+ Luxurious Corner Logo for Royal Gold */}
                          {mode.id === 'premium' && (
                            <div className="absolute top-3 right-3 bg-yellow-500 text-black text-[10px] font-black px-2 py-0.5 rounded-lg shadow-[0_0_15px_rgba(234,179,8,0.7)] z-20 animate-pulse">P+</div>
                          )}

                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${isSelected ? (mode.id === 'danger' ? 'bg-red-600 text-white' : 'bg-indigo-600 text-white') : 'bg-slate-900 text-slate-500'}`}><Icon className="w-6 h-6" /></div>
                          <div className="space-y-1">
                            <p className="font-black text-white text-base">{mode.label}</p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{mode.desc}</p>
                          </div>
                      </button>
                    );
                  })}
                </div>
               </section>
            </div>
          )}

          {activeTab === 'support' && (
            <div className="space-y-12 animate-in slide-in-from-right-4">
               <section className="p-10 rounded-[3.5rem] border border-white/5 bg-slate-950 space-y-10 relative overflow-hidden">
                  <div className="space-y-4 relative z-10">
                     <h2 className="text-4xl font-black text-white italic">Dispatch Hub</h2>
                     <p className="text-slate-400 font-medium leading-relaxed">Transmit support tickets to administrators. Typical response window: <span className="text-white font-black">24 hours</span>.</p>
                  </div>
                  <form onSubmit={handleDispatchTicket} className="space-y-6 relative z-10">
                     <input type="text" placeholder="Issue Subject" className="w-full bg-slate-950 border border-white/10 rounded-2xl py-5 px-8 font-bold outline-none focus:ring-2 focus:ring-indigo-600 text-white" value={ticket.subject} onChange={e => setTicket({...ticket, subject: e.target.value})} required />
                     <textarea placeholder="Describe node issue..." rows={6} className="w-full bg-slate-950 border border-white/10 rounded-[2rem] py-6 px-8 font-bold outline-none focus:ring-2 focus:ring-indigo-600 text-white resize-none" value={ticket.message} onChange={e => setTicket({...ticket, message: e.target.value})} required></textarea>
                     <button type="submit" disabled={isDispatching} className="w-full py-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[2rem] font-black uppercase shadow-2xl transition-all">
                        {isDispatching ? <Loader2 className="animate-spin w-6 h-6 mx-auto" /> : "DISPATCH TICKET"}
                     </button>
                  </form>
               </section>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default SettingsView;
