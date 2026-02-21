
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { User } from '../types';
import { 
  Mail, Lock, User as UserIcon, ArrowRight, Loader2, 
  Eye, EyeOff, MapPin, Building, ShieldCheck, Layers, Key, Sparkles
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { INDIA_REGIONS } from '../constants';

const GOOGLE_CLIENT_ID = "465173216759-pgcg5rm3lj64oihd7h3cjleutemi5qba.apps.googleusercontent.com";

interface AuthViewProps {
  onLogin: (user: User) => void;
  onSignUp: (user: User) => void;
  triggerCelebration: (msg: string) => void;
  t: (key: string) => string;
}

const AuthView: React.FC<AuthViewProps> = ({ onLogin, onSignUp, triggerCelebration, t }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [isCompletingGoogleProfile, setIsCompletingGoogleProfile] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [googleData, setGoogleData] = useState<{ email: string; name: string; picture: string } | null>(null);
  const googleBtnRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    recoveryPasskey: '',
    state: '',
    city: ''
  });

  const generateUID = () => Math.floor(1000000 + Math.random() * 9000000).toString();

  const generatePasskey = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = '';
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) result += chars.charAt(Math.floor(Math.random() * chars.length));
      if (i < 3) result += '-';
    }
    return result;
  };

  const decodeJWT = (token: string) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (e) {
      console.error("JWT Decode failed", e);
      return null;
    }
  };

  const handleAuthenticationSuccess = useCallback((payload: any, isNew: boolean) => {
    const user: User = {
      id: payload.id || Math.random().toString(36).substr(2, 9),
      uid: payload.uid || generateUID(),
      username: payload.username,
      email: payload.email.toLowerCase(),
      coins: isNew ? 100 : (payload.coins || 0),
      premiumCoins: payload.premiumCoins || 0,
      diamonds: payload.diamonds || 0,
      totalXp: isNew ? 150 : (payload.totalXp || 0),
      isPremium: payload.isPremium || false,
      isElite: payload.isElite || false,
      isPrivate: payload.isPrivate || false,
      avatar: payload.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${payload.username}`,
      streak: payload.streak || 1,
      lastLogin: new Date().toISOString(),
      joinedAt: payload.joinedAt || new Date().toISOString(),
      passkey: payload.passkey || generatePasskey(),
      location: payload.location || { region: 'Asia', country: 'India', state: payload.state || 'Delhi (NCT)', city: payload.city || 'New Delhi' },
      highScores: payload.highScores || { easy: 0, medium: 0, hard: 0 },
      claimedRankRewards: payload.claimedRankRewards || [],
      purchasedStyles: payload.purchasedStyles || [],
      seenTutorials: payload.seenTutorials || [],
      usernameChangeCount: payload.usernameChangeCount || 0,
      inventory: payload.inventory || { pluxeeCards: 0 }
    };
    
    if (isNew) {
      triggerCelebration("Hurrah! You gained 100 Coins");
      onSignUp(user);
    } else {
      triggerCelebration("Hurrah! Successfully logged in");
      onLogin(user);
    }
  }, [onLogin, onSignUp, triggerCelebration]);

  const handleGoogleCredentialResponse = useCallback((response: any) => {
    const data = decodeJWT(response.credential);
    if (!data) {
      toast.error("Google Identity Error.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const registry = JSON.parse(localStorage.getItem('gr_registry') || '[]');
      const existingUser = registry.find((u: any) => u.email.toLowerCase() === data.email.toLowerCase());

      if (existingUser) {
        handleAuthenticationSuccess(existingUser, false);
      } else {
        setGoogleData({ email: data.email, name: data.name, picture: data.picture });
        setFormData(prev => ({ ...prev, username: data.name, email: data.email }));
        setIsCompletingGoogleProfile(true);
        setIsLogin(false);
        setIsForgotPassword(false);
        toast.success("Identity Verified! Please complete your node registration.");
      }
      setIsLoading(false);
    }, 800);
  }, [handleAuthenticationSuccess]);

  const handleManualAuth = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isForgotPassword) {
      if (!formData.username || !formData.recoveryPasskey) {
        toast.error("Alias and Passkey are required for recovery.");
        return;
      }
    } else if (!isLogin || isCompletingGoogleProfile) {
      if (!formData.state || !formData.city) {
        toast.error("State and City are required for identity verification.");
        return;
      }
    }
    
    setIsLoading(true);
    setTimeout(() => {
      const registry = JSON.parse(localStorage.getItem('gr_registry') || '[]');
      try {
        if (isForgotPassword) {
          const userFound = registry.find((u: any) => u.username.toLowerCase() === formData.username.trim().toLowerCase());
          if (userFound && userFound.passkey.trim().toUpperCase() === formData.recoveryPasskey.trim().toUpperCase()) {
            handleAuthenticationSuccess(userFound, false);
          } else { 
            toast.error("Invalid Alias or Master Passkey."); 
            setIsLoading(false); 
          }
          return;
        }

        if (isLogin) {
          const existingUser = registry.find((u: any) => u.username.toLowerCase() === formData.username.trim().toLowerCase());
          if (!existingUser) { 
            toast.error(t('identity_not_found')); 
            setIsLoading(false); 
            return; 
          }
          handleAuthenticationSuccess(existingUser, false);
        } else {
          if (registry.some((u: any) => u.username.toLowerCase() === formData.username.trim().toLowerCase())) {
             toast.error("Username already taken.");
             setIsLoading(false);
             return;
          }

          if (!isCompletingGoogleProfile && registry.some((u: any) => u.email.toLowerCase() === formData.email.trim().toLowerCase())) {
            toast.error("Email already in use."); 
            setIsLoading(false); 
            return;
          }
          
          handleAuthenticationSuccess({ 
            email: formData.email, 
            username: formData.username, 
            uid: generateUID(),
            passkey: generatePasskey(), 
            coins: 100,
            avatar: googleData?.picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.username}`,
            location: { region: 'Asia', country: 'India', state: formData.state, city: formData.city },
            usernameChangeCount: 0,
            inventory: { pluxeeCards: 0 }
          }, true);
        }
      } catch (err) { 
        toast.error(t('err_api_fail')); 
      }
      setIsLoading(false);
    }, 1200);
  };

  useEffect(() => {
    const initGoogle = () => {
      if ((window as any).google?.accounts?.id) {
        try {
          (window as any).google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: handleGoogleCredentialResponse,
            auto_select: false
          });
          if (googleBtnRef.current) {
            (window as any).google.accounts.id.renderButton(googleBtnRef.current, { 
              theme: "filled_blue", 
              size: "large", 
              width: 320,
              shape: "pill",
              text: "continue_with"
            });
          }
        } catch (e) {
          console.error("Google Auth Init Error", e);
        }
      } else {
        setTimeout(initGoogle, 500);
      }
    };
    initGoogle();
  }, [isLogin, isCompletingGoogleProfile, handleGoogleCredentialResponse]);

  return (
    <div className="flex flex-col gap-6 items-center w-full max-w-md p-4">
      <div className="w-full bg-[#020617] rounded-[3rem] border border-white/10 shadow-2xl p-8 md:p-10 animate-in zoom-in duration-500 relative overflow-hidden">
        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 z-[50] flex flex-col items-center justify-center bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="relative">
              <div className="absolute -inset-4 bg-indigo-600/20 blur-xl rounded-full animate-pulse"></div>
              <Loader2 className="w-12 h-12 text-indigo-500 animate-spin relative z-10" />
            </div>
            <p className="mt-4 text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] animate-pulse">
              Authenticating Node...
            </p>
          </div>
        )}

        <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-600/10 blur-[80px] rounded-full"></div>
        
        <div className="text-center mb-8 relative z-10">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center font-bold text-3xl italic mx-auto mb-4 shadow-xl text-white">GP</div>
          <h1 className="text-3xl font-black mb-1 leading-tight text-white tracking-tight">
            {isForgotPassword ? "Vault Recovery" : isCompletingGoogleProfile ? "Secure Identity" : isLogin ? "Welcome Back" : "Create Account"}
          </h1>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-2 px-4">
            {isForgotPassword ? "Restore your node using the Master Passkey" : isCompletingGoogleProfile ? "Finalize your profile details" : isLogin ? "THE PROFESSIONAL GAMING NODE" : "Join the Gaming Empire"}
          </p>
        </div>

        <div className="space-y-4 relative z-10">
          {!isForgotPassword && !isCompletingGoogleProfile && (
            <div className="flex flex-col items-center gap-4 mb-8">
              <div ref={googleBtnRef} className="min-h-[44px] flex justify-center w-full"></div>
              <div className="flex items-center gap-4 w-full">
                <div className="h-px flex-1 bg-white/5"></div>
                <span className="text-[9px] font-black text-slate-600 uppercase tracking-[0.3em]">OR MANUAL</span>
                <div className="h-px flex-1 bg-white/5"></div>
              </div>
            </div>
          )}
          
          <form onSubmit={handleManualAuth} className="space-y-4">
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input 
                type="text" 
                placeholder="Alias (Unique Username)" 
                className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-indigo-600 font-medium text-sm text-white" 
                value={formData.username} 
                onChange={e => setFormData({ ...formData, username: e.target.value })} 
                required 
                disabled={isLoading}
              />
            </div>

            {isForgotPassword ? (
              <div className="relative">
                <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
                <input 
                  type="text" 
                  placeholder="Master Passkey (XXXX-XXXX...)" 
                  className="w-full bg-slate-950 border border-indigo-600/30 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-indigo-600 font-mono text-sm text-white uppercase" 
                  value={formData.recoveryPasskey} 
                  onChange={e => setFormData({ ...formData, recoveryPasskey: e.target.value })} 
                  required 
                  disabled={isLoading}
                />
              </div>
            ) : (
              <>
                {(!isLogin || isCompletingGoogleProfile) && (
                  <>
                    <div className={`relative ${isCompletingGoogleProfile ? 'opacity-50 pointer-events-none' : ''}`}>
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                      <input 
                        type="email" 
                        placeholder="Official Email" 
                        className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-indigo-600 font-medium text-sm text-white" 
                        value={formData.email} 
                        onChange={e => setFormData({ ...formData, email: e.target.value })} 
                        required 
                        readOnly={isCompletingGoogleProfile}
                        disabled={isLoading}
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                       <div className="relative">
                          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                          <select 
                            className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-indigo-600 text-[10px] font-bold appearance-none cursor-pointer text-white"
                            value={formData.state}
                            onChange={e => setFormData({...formData, state: e.target.value})}
                            required
                            disabled={isLoading}
                          >
                             <option value="">State / UT</option>
                             {INDIA_REGIONS.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                       </div>
                       <div className="relative">
                          <Building className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                          <input 
                            type="text" 
                            placeholder="Enter City" 
                            className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-indigo-600 font-medium text-sm text-white" 
                            value={formData.city} 
                            onChange={e => setFormData({ ...formData, city: e.target.value })} 
                            required 
                            disabled={isLoading}
                          />
                       </div>
                    </div>
                  </>
                )}

                <div className="relative">
                   <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                   <input 
                     type={showPassword ? 'text' : 'password'} 
                     placeholder="Secret Password" 
                     className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 pl-12 pr-12 outline-none focus:ring-2 focus:ring-indigo-600 font-medium text-sm text-white" 
                     value={formData.password} 
                     onChange={e => setFormData({ ...formData, password: e.target.value })} 
                     required 
                     disabled={isLoading}
                   />
                   <button 
                     type="button" 
                     onClick={() => setShowPassword(!showPassword)} 
                     className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-indigo-400"
                     disabled={isLoading}
                   >
                     {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                   </button>
                </div>
              </>
            )}

            <div className="space-y-4 pt-4">
              <button 
                type="submit" 
                disabled={isLoading} 
                className="w-full bg-[#4f46e5] hover:bg-indigo-500 disabled:opacity-50 text-white font-black py-4 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 group active:scale-95"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isLogin || isForgotPassword) ? "Enter System" : "Activate Identity"}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </form>
          
          <div className="flex items-center justify-center gap-6 pt-4 border-t border-white/5 px-2">
            {!isForgotPassword && isLogin && (
              <button 
                onClick={() => { setIsForgotPassword(true); setIsLogin(false); }}
                className="text-[10px] font-black uppercase tracking-widest text-[#6366f1] hover:text-indigo-400 transition-colors"
                disabled={isLoading}
              >
                Forgot Password? Use Master Passkey
              </button>
            )}
          </div>
          
          <div className="flex items-center justify-center gap-8 pt-2">
             <a href="https://senzo-luxury-pp.netlify.app" target="_blank" className="flex items-center gap-1.5 text-[9px] font-black text-slate-500 hover:text-indigo-400 uppercase tracking-widest transition-colors">
               <ShieldCheck className="w-3.5 h-3.5" /> PRIVACY POLICY
             </a>
             <a href="https://senzo-services.netlify.app" target="_blank" className="flex items-center gap-1.5 text-[9px] font-black text-slate-500 hover:text-indigo-400 uppercase tracking-widest transition-colors">
               <Layers className="w-3.5 h-3.5" /> OUR SERVICES
             </a>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t border-white/5 text-center relative z-10">
          <button 
            onClick={() => { 
              setIsForgotPassword(false); 
              setIsCompletingGoogleProfile(false); 
              setIsLogin(!isLogin); 
              setFormData({username:'', email:'', password:'', recoveryPasskey:'', state:'', city:''}) 
            }} 
            className="text-slate-400 text-xs font-bold hover:text-indigo-400 transition-colors"
            disabled={isLoading}
          >
            {isLogin ? "Create a New Identity" : "Already have an Identity? Login"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthView;
