
import { GameMode } from './types';

export const GAME_MODES: GameMode[] = [
  { id: 'easy', name: '1–10 Mode', range: 10, entryFee: 10, reward: 15 },
  { id: 'medium', name: '1–100 Mode', range: 100, entryFee: 25, reward: 35 },
  { id: 'hard', name: '1–1000 Mode', range: 1000, entryFee: 50, reward: 65 },
];

export const SURVEY_WINDOWS = [
  { start: '18:00', end: '19:00' },
  { start: '00:00', end: '01:00' },
  { start: '14:00', end: '14:30' },
];

export const PREMIUM_COST = 1500;
export const PC_CONVERSION_RATE = 50; // 1 PC = 50 Coins
export const COIN_RUPEE_CONVERSION = 100; // 100 Coins = 10 INR

// Shared geographic data for India regions
export const INDIA_REGIONS = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", 
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", 
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", 
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", 
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman & Nicobar Islands", "Chandigarh", "Dadra & Nagar Haveli and Daman & Diu", 
  "Delhi (NCT)", "Jammu & Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
];
