
export enum AppView {
  AUTH = 'auth',
  home = 'home',
  PLAY = 'play',
  REDEEM = 'redeem',
  SURVEYS = 'surveys',
  LEADERBOARD = 'leaderboard',
  PREMIUM = 'premium',
  SETTINGS = 'settings',
  PROFILE = 'profile',
  PC_STORE = 'pc_store',
  AURA_STORE = 'aura_store',
  HCOIN = 'hcoin',
  RANK_GUIDE = 'rank_guide',
  PRIVACY = 'privacy',
  SERVICES = 'services',
  GEMINI_TEST = 'gemini_test',
  TOP_UP = 'top_up'
}

export type Theme = 'light' | 'dark' | 'amoled';

export type UIInterference = 'standard' | 'comfortable' | 'enhanced' | 'premium' | 'android' | 'danger';

export type AnimationSpeed = 'slow' | 'normal' | 'fast';

export type Language = 
  | 'en' | 'hi' | 'es' | 'fr' | 'zh' | 'de' | 'ja' | 'ru' | 'it' 
  | 'ar' | 'ko' | 'mr';

export interface UserLocation {
  region: string;
  country: string;
  state: string;
  city: string;
}

export interface UserAppSettings {
  accentColor?: string;
  amoledMode?: boolean;
  animatedBackground?: boolean;
  autoConvertCoins?: boolean;
  notificationType?: 'instant' | 'daily';
  minWithdrawAlert?: number;
  animationSpeed?: AnimationSpeed;
  dataSaver?: boolean;
  autoRefresh?: boolean;
  compactMode?: boolean;
  gamifiedUI?: boolean;
  achievementTracker?: boolean;
  particleEffects?: boolean;
}

export interface Booster {
  id: string;
  type: 'multiplier' | 'addition';
  value: number;
  expiry: string; // ISO string
  label: string;
}

export interface User {
  id: string;
  uid: string; // 7-digit unique ID
  username: string;
  email: string;
  bio?: string;
  coins: number;
  premiumCoins: number;
  diamonds: number; // New Paid Currency
  isPremium: boolean;
  isElite: boolean; // New Paid Subscription
  promoUsed?: boolean; // Track one-time 1 RS offer
  instantAuraClaimed?: boolean; // Track if 1k Aura diamonds claimed
  dailyAuraCount?: number; // Count claims up to 30
  lastDiamondClaim?: string;
  isPrivate: boolean;
  avatar: string;
  streak: number;
  lastLogin: string;
  joinedAt: string;
  passkey: string;
  location: UserLocation;
  highScores: Record<string, number>;
  appSettings?: UserAppSettings;
  lastPcClaim?: string;
  claimedRankRewards?: string[];
  claimedLevelRewards?: number[]; // Track levels for rewards (10, 30, 40, etc)
  auraUnlockedByCode?: boolean; // Access to Aura Store via level 100 code
  activeStyle?: {
    nameColor?: string;
    frameColor?: string;
    badge?: string;
  };
  profileAuraExpiries?: Record<string, string>; // Maps item ID to ISO expiry date
  purchasedStyles?: string[];
  seenTutorials?: string[];
  wishlist?: string[];
  usernameChangeCount?: number;
  inventory?: {
    pluxeeCards: number;
  };
  xpMilestones?: string[]; // Tracking one-time XP rewards
  totalXp: number;
  activeBoosters?: Booster[];
}

export interface GameMode {
  id: string;
  name: string;
  range: number;
  entryFee: number;
  reward: number;
}

export interface LeaderboardEntry {
  email: string;
  uid: string;
  username: string;
  coins: number;
  totalXp: number;
  isPremium: boolean;
  isElite: boolean;
  isPrivate: boolean;
  avatar: string;
  location: UserLocation;
  settings?: { hideCity?: boolean };
  isCurrentUser?: boolean;
  activeStyle?: any;
  claimedRankRewards?: string[];
}
