
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AppView, User, Theme, Language, UIInterference, Booster } from './types';
import { translations } from './translations';
import AuthView from './views/Auth';
import HomeView from './views/Home';
import PlayView from './views/Play';
import RedeemView from './views/Redeem';
import SurveysView from './views/Surveys';
import LeaderboardView from './views/Leaderboard';
import PremiumView from './views/Premium';
import SettingsView from './views/Settings';
import ProfileView from './views/Profile';
import PCStoreView from './views/PCStore';
import AuraStoreView from './views/AuraStore';
import HCoinView from './views/HCoin';
import RankGuideView from './views/RankGuide';
import TopUpView from './views/TopUp';
import GeminiTest from './components/GeminiTest';
import AIChatbot from './components/AIChatbot';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Celebration from './components/Celebration';
import TutorialOverlay from './components/TutorialOverlay';
import ContextualTutorial from './components/ContextualTutorial';
import { Toaster, toast } from 'react-hot-toast';
import { playSfx } from './utils/audio';
import { getLevelFromXp } from './utils/leveling';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);

  const getInitialView = useCallback((): AppView => {
    const hash = window.location.hash.replace('#/', '').toLowerCase();
    const viewValues = Object.values(AppView);
    const matchedView = viewValues.find(v => v.toLowerCase() === hash);
    return (matchedView as AppView) || AppView.home;
  }, []);

  const [currentView, setCurrentView] = useState<AppView>(getInitialView());
  const [theme, setTheme] = useState<Theme>(() => {
    const t = localStorage.getItem('gr_theme') as Theme;
    return (t === 'amoled' || t === 'dark' || t === 'light') ? t : 'dark';
  });
  const [language, setLanguage] = useState<Language>(() => (localStorage.getItem('gr_lang') as Language) || 'en');
  const [interference, setInterference] = useState<UIInterference>(() => (localStorage.getItem('gr_interference') as UIInterference) || 'standard');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => localStorage.getItem('gr_sound') !== 'false');
  const [celebration, setCelebration] = useState<{ active: boolean; message: string }>({ active: false, message: '' });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const handleHashChange = () => {
      const newView = getInitialView();
      setCurrentView(newView);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [getInitialView]);

  const setView = useCallback((view: AppView) => {
    window.location.hash = `#/${view}`;
    setCurrentView(view);
    if (soundEnabled) playSfx('click', true);
  }, [soundEnabled]);

  const t = useCallback((key: string) => {
    const langSet = translations[language] || translations['en'];
    return langSet[key] || key;
  }, [language]);

  const syncToRegistry = useCallback((userData: User) => {
    try {
      const registry = JSON.parse(localStorage.getItem('gr_registry') || '[]');
      const existingIndex = registry.findIndex((u: any) => u.email === userData.email);
      const updatedData = { ...userData, lastSeen: Date.now() };
      if (existingIndex > -1) registry[existingIndex] = updatedData;
      else registry.push(updatedData);
      localStorage.setItem('gr_registry', JSON.stringify(registry));
    } catch (e) {
      console.error("Registry sync failed", e);
    }
  }, []);

  const triggerCelebration = useCallback((message: string) => {
    setCelebration({ active: true, message });
    playSfx('success', soundEnabled);
    setTimeout(() => setCelebration({ active: false, message: '' }), 5000);
  }, [soundEnabled]);

  const addXP = useCallback((amount: number, reason: string) => {
    setUser(prev => {
      if (!prev) return null;
      const now = new Date();
      const validBoosters = (prev.activeBoosters || []).filter(b => new Date(b.expiry as string) > now);
      let multiplier = 1;
      let addition = 0;
      validBoosters.forEach(b => {
        if (b.type === 'multiplier') multiplier = Math.max(multiplier, b.value);
        if (b.type === 'addition') addition += b.value;
      });
      const boostedAmount = Math.round((amount * multiplier) + (amount * addition));
      const oldXp = prev.totalXp || 0;
      const newXp = oldXp + boostedAmount;
      const oldLevel = getLevelFromXp(oldXp).level;
      const newLevel = getLevelFromXp(newXp).level;
      if (newLevel > oldLevel) {
        toast.success(`LEVEL UP! You are now Level ${newLevel}!`, { icon: '🔥' });
        triggerCelebration(`LEVEL UP: ${newLevel}`);
      } else {
        const isBoosted = multiplier > 1 || addition > 0;
        toast(`${isBoosted ? '🚀' : '⚡'} +${boostedAmount} XP (${reason})`, { icon: isBoosted ? '🚀' : '⚡' });
      }
      const updatedUser = { ...prev, totalXp: newXp, activeBoosters: validBoosters };
      localStorage.setItem('gr_user', JSON.stringify(updatedUser));
      syncToRegistry(updatedUser);
      return updatedUser;
    });
  }, [syncToRegistry, triggerCelebration]);

  const processDailyLoginXP = useCallback((u: User) => {
    const today = new Date();
    const todayStr = today.toLocaleDateString();
    const lastLoginDay = u.lastLogin ? new Date(u.lastLogin) : null;
    const lastLoginDayStr = lastLoginDay ? lastLoginDay.toLocaleDateString() : '';

    if (todayStr !== lastLoginDayStr) {
      let newStreak = (u.streak || 0);
      
      if (lastLoginDay) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toLocaleDateString();
        
        if (lastLoginDayStr === yesterdayStr) {
          newStreak += 1;
        } else {
          newStreak = 1; // Reset streak if missed a day
        }
      } else {
        newStreak = 1; // First login
      }

      const streakReward = Math.min(newStreak * 10, 100); // Reward increases with streak
      addXP(30 + streakReward, `Daily Login (Streak: ${newStreak})`);
      
      const updatedUser = { ...u, streak: newStreak, lastLogin: today.toISOString() };
      setUser(updatedUser);
      localStorage.setItem('gr_user', JSON.stringify(updatedUser));
      syncToRegistry(updatedUser);
    }
  }, [addXP, syncToRegistry]);

  useEffect(() => {
    const savedUser = localStorage.getItem('gr_user');
    if (savedUser) {
      try {
        const u = JSON.parse(savedUser);
        setUser(u);
        syncToRegistry(u);
        processDailyLoginXP(u);
      } catch (e) { localStorage.removeItem('gr_user'); }
    }
    setIsInitializing(false);
  }, [syncToRegistry, processDailyLoginXP]);

  useEffect(() => {
    const root = document.documentElement;
    let activeTheme = theme;
    
    // Auto-AMOLED for premium protocols
    if (interference === 'premium' || interference === 'danger') activeTheme = 'amoled';
    
    root.className = `${activeTheme} interference-${interference}`;
    
    // Set dynamic accent
    const accent = interference === 'danger' ? '#ef4444' : (interference === 'premium' ? '#fbbf24' : '#4f46e5');
    root.style.setProperty('--accent-primary', accent);

    // Dynamic Zoom Mapping
    let zoomLevel = 1;
    if (interference === 'comfortable') zoomLevel = 1.15;
    if (interference === 'android') zoomLevel = 1.08;
    root.style.setProperty('--ui-zoom', zoomLevel.toString());

    localStorage.setItem('gr_theme', theme);
    localStorage.setItem('gr_interference', interference);
    localStorage.setItem('gr_lang', language);
  }, [theme, interference, language]);

  const saveUser = useCallback((newUser: User | null) => {
    setUser(newUser);
    if (newUser) {
      localStorage.setItem('gr_user', JSON.stringify(newUser));
      syncToRegistry(newUser);
    } else {
      localStorage.removeItem('gr_user');
      setView(AppView.AUTH);
    }
  }, [syncToRegistry, setView]);

  const updateBalance = useCallback((coins: number, pc: number = 0, diamonds: number = 0, extraData: Partial<User> = {}) => {
    setUser(prev => {
      if (!prev) return null;
      const updatedUser = { 
        ...prev, 
        coins: Math.max(0, prev.coins + coins), 
        premiumCoins: Math.max(0, prev.premiumCoins + pc),
        diamonds: Math.max(0, (prev.diamonds || 0) + diamonds),
        ...extraData
      };
      localStorage.setItem('gr_user', JSON.stringify(updatedUser));
      syncToRegistry(updatedUser);
      if (coins > 0 || pc > 0 || diamonds > 0) playSfx('success', soundEnabled);
      return updatedUser;
    });
  }, [soundEnabled, syncToRegistry]);

  const renderedContent = useMemo(() => {
    if (!user) return <AuthView onLogin={saveUser} onSignUp={saveUser} triggerCelebration={triggerCelebration} t={t} />;
    const views: Record<string, React.ReactNode> = {
      [AppView.home]: <HomeView user={user} setCurrentView={setView} updateBalance={updateBalance} addXP={addXP} t={t} />,
      [AppView.PLAY]: <PlayView user={user} updateBalance={updateBalance} addXP={addXP} triggerCelebration={triggerCelebration} t={t} soundEnabled={soundEnabled} />,
      [AppView.REDEEM]: <RedeemView user={user} updateBalance={updateBalance} t={t} />,
      [AppView.SURVEYS]: <SurveysView user={user} updateBalance={updateBalance} addXP={addXP} triggerCelebration={triggerCelebration} t={t} />,
      [AppView.LEADERBOARD]: <LeaderboardView currentUser={user} t={t} />,
      [AppView.PREMIUM]: <PremiumView user={user} updateBalance={updateBalance} triggerCelebration={triggerCelebration} setView={setView} t={t} />,
      [AppView.SETTINGS]: <SettingsView user={user} saveUser={saveUser} onLogout={() => saveUser(null)} theme={theme} setTheme={setTheme} language={language} setLanguage={setLanguage} interference={interference} setInterference={setInterference} soundEnabled={soundEnabled} setSoundEnabled={setSoundEnabled} t={t} />,
      [AppView.PROFILE]: <ProfileView user={user} saveUser={saveUser} addXP={addXP} updateBalance={updateBalance} t={t} soundEnabled={soundEnabled} />,
      [AppView.PC_STORE]: <PCStoreView user={user} updateBalance={updateBalance} triggerCelebration={triggerCelebration} setView={setView} t={t} soundEnabled={soundEnabled} />,
      [AppView.AURA_STORE]: <AuraStoreView user={user} updateBalance={updateBalance} addXP={addXP} triggerCelebration={triggerCelebration} t={t} soundEnabled={soundEnabled} />,
      [AppView.HCOIN]: <HCoinView user={user} updateBalance={updateBalance} triggerCelebration={triggerCelebration} t={t} />,
      [AppView.RANK_GUIDE]: <RankGuideView user={user} updateBalance={updateBalance} triggerCelebration={triggerCelebration} t={t} />,
      [AppView.GEMINI_TEST]: <GeminiTest />,
      [AppView.TOP_UP]: <TopUpView user={user} setView={setView} t={t} />
    };
    return views[currentView] || views[AppView.home];
  }, [currentView, user, triggerCelebration, t, setView, updateBalance, addXP, saveUser, theme, language, interference, soundEnabled]);

  if (isInitializing) return null;

  return (
    <div className={`min-h-screen flex flex-col md:flex-row relative ${interference === 'danger' ? 'interference-danger' : (interference === 'premium' ? 'interference-premium' : '')}`}>
      {/* 3D Bokeh Background Effects for Danger Mode */}
      {interference === 'danger' && (
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-black">
          {[...Array(45)].map((_, i) => {
            // Randomize depth layers: 0 (Back), 1 (Mid), 2 (Front)
            const depth = Math.floor(Math.random() * 3);
            const size = depth === 2 ? Math.random() * 80 + 40 : (depth === 1 ? Math.random() * 40 + 20 : Math.random() * 10 + 5);
            const blur = depth === 2 ? 12 : (depth === 1 ? 4 : 1);
            const opacity = depth === 2 ? 0.15 : (depth === 1 ? 0.3 : 0.4);
            const duration = depth === 2 ? Math.random() * 6 + 4 : (depth === 1 ? Math.random() * 10 + 8 : Math.random() * 15 + 12);
            
            return (
              <div 
                key={i} 
                className="bubble-dust" 
                style={{ 
                  left: `${Math.random() * 100}%`, 
                  '--blur-depth': `${blur}px`,
                  '--base-opacity': opacity,
                  '--border-opacity': depth === 0 ? 0.8 : 0.4,
                  '--duration': `${duration}s`,
                  '--drift-mid': `${(Math.random() - 0.5) * 200}px`,
                  '--drift-end': `${(Math.random() - 0.5) * 400}px`,
                  '--scale-start': depth === 2 ? 0.7 : 1,
                  '--scale-mid': depth === 2 ? 1.2 : 1,
                  '--scale-end': depth === 2 ? 1.5 : 1,
                  width: `${size}px`,
                  height: `${size}px`,
                  zIndex: depth
                } as any}
              />
            );
          })}
          {/* Subtle Ambient Red Glow Layer */}
          <div className="fixed inset-0 bg-red-950/5 backdrop-blur-[1px]"></div>
        </div>
      )}

      {user && <Sidebar currentView={currentView} setView={setView} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} user={user} t={t} />}
      <div className="flex-1 flex flex-col relative z-10">
        {user && <Navbar user={user} onOpenSidebar={() => setIsSidebarOpen(true)} currentView={currentView} setView={setView} t={t} />}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar relative">
          {renderedContent}
        </main>
      </div>
      {celebration.active && <Celebration message={celebration.message} />}
      {user && <AIChatbot user={user} t={t} />}
      <Toaster position="top-center" />
    </div>
  );
};

export default App;
