
import React, { useState, useMemo } from 'react';
import { User, UserLocation } from '../types';
import { 
  User as UserIcon, Camera, Save, MapPin, Building, ShieldCheck, 
  Trophy, TrendingUp, Calendar, Heart, FileText, BadgeCheck, 
  Coins, Gem, Crown, Sparkles, Edit3, Trash2, X, Info, CreditCard, AlertCircle, Check, Zap, Diamond, 
  Target, ClipboardCheck, Layout, Star, Gift, ArrowRight, Lock, Key, CheckCircle2
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { playSfx } from '../utils/audio';
import { RANKS } from './RankGuide';
import { formatCompactNumber } from '../utils/format';
import { getLevelFromXp, LEVEL_TABLE } from '../utils/leveling';

interface ProfileViewProps {
  user: User;
  saveUser: (user: User | null) => void;
  addXP: (amount: number, reason: string) => void;
  updateBalance: (coins: number, pc?: number, diamonds?: number, extraData?: Partial<User>) => void;
  t: (key: string) => string;
  soundEnabled: boolean;
}

const earnXpRules = [
  { label: 'Arena Victory', desc: 'Winning matches in game modes', value: 50, icon: <Target className="w-5 h-5 text-indigo-400" /> },
  { label: 'Daily Tasks', desc: 'Completing surveys & quizzes', value: 100, icon: <ClipboardCheck className="w-5 h-5 text-orange-400" /> },
  { label: 'Daily Login', desc: 'Consecutive system access', value: 30, icon: <Zap className="w-5 h-5 text-yellow-500" /> },
  { label: 'Level Milestones', desc: 'Reaching higher identity ranks', value: 500, icon: <Layout className="w-5 h-5 text-purple-400" /> },
];

const ProfileView: React.FC<ProfileViewProps> = ({ user, saveUser, addXP, updateBalance, t, soundEnabled }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showNameConfirm, setShowNameConfirm] = useState(false);
  const [profileData, setProfileData] = useState({ 
    username: user.username, 
    avatar: user.avatar, 
    bio: user.bio || '',
    state: user.location.state, 
    city: user.location.city 
  });

  const USERNAME_CHANGE_COST = 390;
  const levelData = getLevelFromXp(user.totalXp || 0);

  const LEVEL_REWARDS = [
    { level: 10, label: 'Early Sync Pack', desc: '500 Skill Coins Injection', icon: <Coins />, reward: { coins: 500 } },
    { level: 30, label: 'Veteran Node Pack', desc: '500 Skill Coins Injection', icon: <Coins />, reward: { coins: 500 } },
    { level: 40, label: 'Market Protocol Discount', desc: 'GP Premium reduced to 1200 coins permanently', icon: <Zap />, reward: { type: 'discount' } },
    { level: 50, label: 'Half-Century Avatar', desc: 'Exclusive Level 50 Identity Snapshot', icon: <UserIcon />, reward: { type: 'avatar', url: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=lvl50' } },
    { level: 70, label: 'Complimentary Membership', desc: 'Free GP Premium Activation', icon: <Crown />, reward: { type: 'premium' } },
    { level: 80, label: 'Titan Avatar', desc: 'Exclusive Level 80 Identity Snapshot', icon: <ShieldCheck />, reward: { type: 'avatar', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=lvl80' } },
    { level: 90, label: 'Aura Pre-Load', desc: '10 Pluxee Cards + 1,000 PC Protocols', icon: <Gem />, reward: { pc: 1000, cards: 10 } },
    { level: 100, label: 'Infinity Protocol Code', desc: 'Authorization Code: ELITE-DEV-2', icon: <Key />, reward: { type: 'code' } },
  ];

  const handleClaimLevelReward = (reward: any) => {
    if (user.claimedLevelRewards?.includes(reward.level)) return toast.error("Reward already claimed.");
    if (levelData.level < reward.level) return toast.error(`Reach level ${reward.level} to authorize.`);

    let extraData: Partial<User> = { 
      claimedLevelRewards: [...(user.claimedLevelRewards || []), reward.level] 
    };

    if (reward.reward.coins) {
      updateBalance(reward.reward.coins, 0, 0, extraData);
    } else if (reward.reward.type === 'avatar') {
      extraData.avatar = reward.reward.url;
      updateBalance(0, 0, 0, extraData);
      setProfileData({ ...profileData, avatar: reward.reward.url });
    } else if (reward.reward.type === 'premium') {
      extraData.isPremium = true;
      updateBalance(0, 0, 0, extraData);
    } else if (reward.reward.pc) {
      updateBalance(0, reward.reward.pc, 0, {
        ...extraData,
        inventory: { ...user.inventory, pluxeeCards: (user.inventory?.pluxeeCards || 0) + (reward.reward.cards || 0) }
      });
    } else {
      updateBalance(0, 0, 0, extraData);
    }

    playSfx('success', soundEnabled);
    toast.success(`Protocol ${reward.level} Synchronized!`);
  };

  const handleInitialSave = () => {
    const name = profileData.username.trim();
    if (!name) return toast.error(t('err_invalid_input'));
    if (name.toLowerCase() === user.username.toLowerCase()) {
      completeSave(false, false, true); 
      return;
    }
    setShowNameConfirm(true);
  };

  const completeSave = (useCard = false, usePC = false, isMetaOnly = false) => {
    const name = profileData.username.trim();
    if (!isMetaOnly) {
      const registry = JSON.parse(localStorage.getItem('gr_registry') || '[]');
      if (registry.some((u: any) => u.username.toLowerCase() === name.toLowerCase() && u.email !== user.email)) {
         toast.error("Alias already in use.");
         return;
      }
    }

    let updatedUser = { ...user };
    let milestones = user.xpMilestones || [];
    if (!isMetaOnly && name.toLowerCase() !== user.username.toLowerCase()) {
      if (useCard) {
        if ((user.inventory?.pluxeeCards || 0) < 1) {
          toast.error("No Pluxee Card found.");
          return;
        }
        updatedUser.inventory = { ...user.inventory!, pluxeeCards: user.inventory!.pluxeeCards - 1 };
      } else if (usePC) {
        if (user.premiumCoins < USERNAME_CHANGE_COST) {
          toast.error("Insufficient PC.");
          return;
        }
        updatedUser.premiumCoins -= USERNAME_CHANGE_COST;
      } else return;
      updatedUser.usernameChangeCount = (user.usernameChangeCount || 0) + 1;
    }

    if (profileData.bio && !milestones.includes('bio_completed')) {
      milestones.push('bio_completed');
      addXP(150, "Bio Sync");
    }
    if (profileData.avatar !== user.avatar && !milestones.includes('avatar_uploaded')) {
      milestones.push('avatar_uploaded');
      addXP(100, "Avatar Sync");
    }

    const finalUser: User = { 
      ...updatedUser, 
      username: isMetaOnly ? user.username : name, 
      avatar: profileData.avatar,
      bio: profileData.bio,
      location: { ...user.location, state: profileData.state, city: profileData.city },
      xpMilestones: milestones
    };

    saveUser(finalUser);
    playSfx('success', soundEnabled);
    setIsEditing(false);
    setShowNameConfirm(false);
    toast.success("Identity metadata synchronized.");
  };

  const currentRank = [...RANKS].reverse().find(r => user.coins >= r.min) || RANKS[0];

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-500 pb-24">
      {/* Name Change Modal */}
      {showNameConfirm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="w-full max-w-md bg-slate-900 border-2 border-white/10 rounded-[3.5rem] p-10 space-y-8 shadow-2xl relative overflow-hidden">
              <button onClick={() => setShowNameConfirm(false)} className="absolute top-6 right-6 p-2 text-slate-500 hover:text-white transition-colors bg-white/5 rounded-full"><X className="w-4 h-4" /></button>
              <div className="text-center space-y-4">
                 <div className="w-20 h-20 bg-indigo-500/10 rounded-[2rem] flex items-center justify-center mx-auto text-indigo-400 border border-indigo-500/20"><Edit3 className="w-10 h-10" /></div>
                 <h3 className="text-3xl font-black text-white italic tracking-tighter">Identity Shift</h3>
                 <p className="text-slate-400 text-sm font-medium">Re-labeling your node identity requires authorized protocols.</p>
              </div>
              <div className="space-y-4">
                 <button onClick={() => completeSave(true)} disabled={(user.inventory?.pluxeeCards || 0) < 1} className={`w-full py-6 rounded-3xl font-black text-xs uppercase tracking-widest flex items-center justify-between px-8 transition-all border-2 ${ (user.inventory?.pluxeeCards || 0) > 0 ? 'bg-yellow-500 text-black border-yellow-400 hover:bg-yellow-400 shadow-[0_0_30px_rgba(234,179,8,0.3)]' : 'bg-slate-800 text-slate-500 border-white/5 opacity-50 cursor-not-allowed'}`}>
                    <div className="flex items-center gap-4"><div className="w-10 h-10 bg-black/10 rounded-xl flex items-center justify-center"><CreditCard className="w-6 h-6" /></div><span>PLUXEE CARD</span></div>
                    <span className="font-mono text-sm">x{(user.inventory?.pluxeeCards || 0)}</span>
                 </button>
                 <button onClick={() => completeSave(false, true)} disabled={user.premiumCoins < USERNAME_CHANGE_COST} className={`w-full py-6 rounded-3xl font-black text-xs uppercase tracking-widest flex items-center justify-between px-8 transition-all border-2 ${user.premiumCoins >= USERNAME_CHANGE_COST ? 'bg-slate-950 text-white border-purple-500/40 hover:bg-slate-800 hover:border-purple-500 shadow-xl' : 'bg-slate-800 text-slate-500 border-white/5 opacity-50 cursor-not-allowed'}`}>
                    <div className="flex items-center gap-4"><div className="w-10 h-10 bg-purple-600/20 rounded-xl flex items-center justify-center text-purple-400 border border-purple-500/30"><Gem className="w-6 h-6" /></div><span>PAY {USERNAME_CHANGE_COST} PC</span></div>
                    {user.premiumCoins >= USERNAME_CHANGE_COST && <Check className="w-5 h-5 text-emerald-500" />}
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Profile Header */}
      <section className={`relative overflow-hidden rounded-[4rem] p-10 md:p-14 border bg-slate-900 shadow-2xl transition-all duration-500 ${user.isElite ? 'danger-border border-red-500' : user.isPremium ? 'royal-border' : 'border-white/10'}`}>
         <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/5 blur-[120px] rounded-full -z-10"></div>
         <div className="flex flex-col md:flex-row items-center gap-12 relative z-10">
            <div className="relative group shrink-0">
               <div className={`w-48 h-48 rounded-[3rem] border-4 p-1 overflow-hidden shadow-2xl transition-all ${user.activeStyle?.frameColor || (user.isElite ? 'border-red-500' : user.isPremium ? 'border-yellow-500' : 'border-indigo-600')}`}>
                  <img src={profileData.avatar} className="w-full h-full object-cover rounded-[2.5rem]" alt="Profile" />
               </div>
               {isEditing && (
                 <button className="absolute -bottom-2 -right-2 w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white border-4 border-slate-900 shadow-xl hover:scale-110" onClick={() => setProfileData({...profileData, avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`})}><Camera className="w-7 h-7" /></button>
               )}
            </div>

            <div className="flex-1 w-full text-center md:text-left space-y-6">
               <div className="space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    {isEditing ? (
                      <input type="text" value={profileData.username} onChange={e => setProfileData({...profileData, username: e.target.value})} className="bg-slate-950 border border-white/10 rounded-2xl py-3 px-6 text-2xl font-black text-white outline-none focus:ring-2 focus:ring-indigo-600 w-full max-w-sm" />
                    ) : (
                      <div className="flex flex-col">
                        <div className="flex items-center gap-4 justify-center md:justify-start">
                          <h1 className={`text-4xl md:text-5xl font-black tracking-tight ${user.activeStyle?.nameColor || 'text-white'}`}>{user.username}</h1>
                          <span className="text-slate-500 font-mono font-bold text-sm tracking-widest mt-1">#{user.uid}</span>
                        </div>
                        <div className="mt-2 flex items-center gap-2 justify-center md:justify-start">
                           <span className="bg-indigo-600/20 text-indigo-400 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-600/20">Lv {levelData.level} {levelData.title}</span>
                           {user.isElite ? (
                             <span className="bg-red-500/10 text-red-500 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-500/20 flex items-center gap-1"><Diamond className="w-3 h-3" /> Elite Diamond</span>
                           ) : user.isPremium && (
                             <span className="bg-yellow-500/10 text-yellow-500 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-yellow-500/20">Premium Elite</span>
                           )}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-center md:justify-start gap-4 flex-wrap">
                     <div className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 bg-white/5 border border-white/10 text-slate-400"><MapPin className="w-3.5 h-3.5" /> {user.location.city}, {user.location.state}</div>
                     <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border shadow-lg ${currentRank.color} border-white/5 bg-slate-950`}><Trophy className="w-3.5 h-3.5" /> {currentRank.name}</div>
                  </div>
               </div>
               <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                  {!isEditing ? (
                    <button onClick={() => setIsEditing(true)} className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black flex items-center gap-2 shadow-xl active:scale-95 transition-all text-sm uppercase tracking-widest"><Edit3 className="w-4 h-4" /> Edit Profile</button>
                  ) : (
                    <div className="flex gap-2">
                       <button onClick={handleInitialSave} className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black flex items-center gap-2 shadow-xl active:scale-95 text-sm uppercase"><Save className="w-4 h-4" /> Save</button>
                       <button onClick={() => setIsEditing(false)} className="px-6 py-3.5 bg-slate-800 text-slate-400 rounded-2xl font-black text-sm uppercase">Cancel</button>
                    </div>
                  )}
                  {!user.isElite && (
                    <button
                      onClick={() => window.location.hash = '#/premium'}
                      className="px-8 py-3.5 bg-gradient-to-r from-yellow-500 to-amber-600 text-slate-950 font-black rounded-2xl shadow-[0_10px_30px_rgba(234,179,8,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center gap-2 text-sm uppercase tracking-widest"
                    >
                      <Crown className="w-5 h-5" /> Upgrade Status
                    </button>
                  )}
               </div>
            </div>
         </div>
      </section>

      {/* LEVEL REWARDS SECTION */}
      <section className="bg-slate-900 rounded-[3.5rem] border border-white/10 p-10 md:p-14 space-y-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/5 blur-[80px] rounded-full"></div>
          <div className="flex items-center gap-4">
             <div className="w-14 h-14 bg-yellow-500/10 rounded-2xl flex items-center justify-center text-yellow-500 border border-yellow-500/20"><Star className="w-8 h-8" /></div>
             <div>
               <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter">Level Reward Cluster</h2>
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Protocol-based resource distribution</p>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
             {LEVEL_REWARDS.map((rew) => {
               const isUnlocked = levelData.level >= rew.level;
               const isClaimed = user.claimedLevelRewards?.includes(rew.level);
               return (
                 <div key={rew.level} className={`p-8 rounded-[2.5rem] border flex flex-col justify-between gap-6 transition-all relative overflow-hidden group ${isClaimed ? 'bg-slate-950 border-emerald-500/30 grayscale' : isUnlocked ? 'bg-slate-800 border-indigo-500/50 shadow-xl' : 'bg-slate-950 border-white/5 opacity-50'}`}>
                    {isClaimed && <div className="absolute top-4 right-4 text-emerald-500"><CheckCircle2 className="w-5 h-5" /></div>}
                    <div className="space-y-4">
                       <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${isUnlocked ? 'bg-indigo-600/10 border-indigo-500/30 text-indigo-400' : 'bg-white/5 border-white/5 text-slate-700'}`}>{rew.icon}</div>
                       <div>
                          <p className="text-[10px] font-black text-slate-500 uppercase">Level {rew.level}</p>
                          <h4 className="text-lg font-black text-white leading-tight">{rew.label}</h4>
                          <p className="text-[9px] text-slate-500 font-medium mt-1 leading-relaxed">{rew.desc}</p>
                       </div>
                    </div>
                    
                    {rew.level === 100 && isClaimed ? (
                      <div className="bg-slate-900 border border-indigo-500/20 p-3 rounded-xl text-center">
                         <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest">Code: ELITE-DEV-2</span>
                      </div>
                    ) : (
                      <button 
                        disabled={!isUnlocked || isClaimed}
                        onClick={() => handleClaimLevelReward(rew)}
                        className={`w-full py-3.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${isClaimed ? 'bg-emerald-600/10 text-emerald-500 cursor-not-allowed' : isUnlocked ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg active:scale-95' : 'bg-slate-900 text-slate-600 border border-white/5'}`}
                      >
                         {isClaimed ? 'SYNCHRONIZED' : isUnlocked ? 'CLAIM PROTOCOL' : 'LOCKED'}
                      </button>
                    )}
                 </div>
               );
             })}
          </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <section className="lg:col-span-2 space-y-8">
            <div className="bg-slate-900 rounded-[3rem] border border-white/10 p-10 space-y-6 shadow-xl relative overflow-hidden">
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3"><FileText className="w-6 h-6 text-indigo-400" /><h2 className="text-2xl font-black text-white uppercase tracking-tighter italic">Identity Bio</h2></div>
                  {isEditing && <p className={`text-[10px] font-black uppercase tracking-widest ${profileData.bio.length >= 180 ? 'text-red-500 animate-pulse' : 'text-slate-500'}`}>{profileData.bio.length} / 200</p>}
               </div>
               {isEditing ? (
                 <textarea maxLength={200} value={profileData.bio} onChange={e => setProfileData({...profileData, bio: e.target.value})} placeholder="Describe your node history..." className="w-full bg-slate-950 border border-white/10 rounded-[2rem] p-6 text-slate-300 font-medium leading-relaxed resize-none outline-none focus:ring-2 focus:ring-indigo-600" rows={6} />
               ) : (
                 <p className="text-lg text-slate-400 font-medium leading-relaxed italic">{user.bio || "No description provided."}</p>
               )}
            </div>

            <div className="bg-slate-900 rounded-[3rem] border border-white/10 p-10 space-y-10 shadow-xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 blur-[40px] rounded-full"></div>
               <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-indigo-600/10 rounded-2xl flex items-center justify-center text-indigo-400 border border-indigo-600/20"><Star className="w-8 h-8" /></div>
                  <div>
                    <h2 className="text-3xl font-black text-white uppercase tracking-tighter italic">XP Acquisition</h2>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Methods for node progression</p>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {earnXpRules.map((rule, idx) => (
                    <div key={idx} className="flex items-center justify-between p-6 bg-slate-950/50 border border-white/5 rounded-3xl group hover:border-indigo-500/30 transition-all">
                       <div className="flex items-center gap-5">
                          <div className="w-12 h-12 bg-white/5 rounded-[1.25rem] flex items-center justify-center border border-white/5 group-hover:scale-110 transition-transform shadow-inner">
                             {rule.icon}
                          </div>
                          <div className="space-y-0.5">
                             <p className="text-sm font-black text-white leading-none">{rule.label}</p>
                             <p className="text-[9px] text-slate-500 font-medium leading-none">{rule.desc}</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <span className="text-lg font-black text-indigo-400 italic">+{rule.value}</span>
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
               <StatBox icon={TrendingUp} label="Protocol Streak" value={user.streak} color="text-orange-400" />
               <StatBox icon={Zap} label="Node XP" value={formatCompactNumber(user.totalXp || 0)} color="text-yellow-400" />
               <StatBox icon={BadgeCheck} label="Sync Level" value={levelData.level} color="text-indigo-400" />
               <StatBox icon={Calendar} label="Member Year" value={new Date(user.joinedAt).getFullYear()} color="text-slate-500" />
            </div>
         </section>

         <aside className="space-y-8">
            <div className="bg-slate-900 rounded-[3rem] border border-white/10 p-10 space-y-8 shadow-xl">
               <h3 className="text-xl font-black text-white flex items-center gap-2"><Trophy className="w-5 h-5 text-yellow-500" /> Arena Highs</h3>
               <div className="space-y-6">
                  {Object.entries(user.highScores || {}).map(([mode, score]) => (
                    <div key={mode} className="flex items-center justify-between group">
                       <p className="text-xs font-black text-slate-500 uppercase tracking-widest">{mode}</p>
                       <p className="text-xl font-black text-white group-hover:text-indigo-400 transition-colors">{score || '---'}</p>
                    </div>
                  ))}
               </div>
            </div>

            <div className="bg-slate-950/50 rounded-[3rem] border border-white/5 p-10 text-center space-y-6">
               <div className="relative inline-block">
                  <ShieldCheck className="w-12 h-12 text-emerald-500 mx-auto" />
                  <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-emerald-400 animate-pulse" />
               </div>
               <div className="space-y-2">
                  <p className="text-xs font-black text-white uppercase tracking-widest">{levelData.title} Phase</p>
                  <p className="text-[10px] text-slate-500 font-medium">Next Milestone: {LEVEL_TABLE.find(l => l.level === levelData.level + 1)?.xpRequired || 'LIMIT'} XP</p>
               </div>
               <button onClick={() => window.location.hash = '#/settings'} className="w-full py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all">Node Settings</button>
            </div>
         </aside>
      </div>
    </div>
  );
};

const StatBox = ({ icon: Icon, label, value, color }: any) => (
  <div className="bg-slate-900 rounded-[2.5rem] border border-white/10 p-8 flex flex-col items-center text-center space-y-3 group hover:border-white/20 transition-all shadow-lg">
     <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/5 group-hover:scale-110 transition-transform shadow-inner"><Icon className={`w-5 h-5 ${color}`} /></div>
     <div className="space-y-1"><p className="text-[9px] font-black text-slate-600 uppercase tracking-widest leading-none">{label}</p><p className="text-xl font-black text-white tabular-nums leading-none">{value}</p></div>
  </div>
);

export default ProfileView;
