import React, { useState, useCallback } from 'react';
import { User, GameMode } from '../types';
import { GAME_MODES } from '../constants';
import { Gamepad2, HelpCircle, Dices, Timer, Target, ChevronRight, CheckCircle2, AlertCircle, Zap, TrendingUp, TrendingDown, Sparkles, Trophy, Info, Lock, Share2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { playSfx } from '../utils/audio';

import ConfirmationModal from '../components/ConfirmationModal';

interface PlayViewProps {
  user: User;
  // Updated updateBalance signature to match App.tsx
  updateBalance: (coins: number, pc?: number, diamonds?: number, extraData?: Partial<User>) => void;
  addXP: (amount: number, reason: string) => void;
  triggerCelebration: (msg: string) => void;
  t: (key: string) => string;
  soundEnabled: boolean;
}

const PlayView: React.FC<PlayViewProps> = ({ user, updateBalance, addXP, triggerCelebration, t, soundEnabled }) => {
  const [activeGame, setActiveGame] = useState<GameMode | null>(null);
  const [targetNumber, setTargetNumber] = useState<number | null>(null);
  const [guess, setGuess] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [hint, setHint] = useState<{ text: string; color: string; icon: React.ReactNode } | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [hasWon, setHasWon] = useState(false);
  const [showStartConfirm, setShowStartConfirm] = useState<GameMode | null>(null);

  const startGame = (mode: GameMode) => {
    if (user.coins < mode.entryFee) {
      playSfx('danger', soundEnabled);
      toast.error(t('min_coins'));
      return;
    }
    playSfx('click', soundEnabled);
    updateBalance(-mode.entryFee);
    setTargetNumber(Math.floor(Math.random() * mode.range) + 1);
    setActiveGame(mode);
    setAttempts(0);
    setHint(null);
    setGameOver(false);
    setHasWon(false);
    setGuess('');
    addXP(10, "Entry to Arena");
    setShowStartConfirm(null);
  };

  const handleGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (gameOver || !activeGame || !targetNumber) return;
    const numGuess = parseInt(guess);
    if (isNaN(numGuess)) return;
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    if (numGuess === targetNumber) {
      setHasWon(true);
      setGameOver(true);
      playSfx('success', soundEnabled);
      
      const currentBest = user.highScores?.[activeGame.id] || 0;
      let extraData: Partial<User> = {};
      if (currentBest === 0 || newAttempts < currentBest) {
        extraData = { highScores: { ...user.highScores, [activeGame.id]: newAttempts } };
        toast.success("New High Score!");
        addXP(100, "Daily Task Milestone");
      }

      // Pass 0 for diamonds instead of null to match number type
      updateBalance(activeGame.reward, 0, 0, extraData);
      addXP(50, `Arena Victory (${activeGame.name})`);
      triggerCelebration(`${t('victory')}! +${activeGame.reward} ${t('coins')}`);
    } else if (newAttempts >= 4) {
      setGameOver(true);
      playSfx('defeat', soundEnabled);
      toast.error(`${t('defeat')}! ${t('guess_number')} ${targetNumber}`);
      addXP(5, "Arena Participation");
    } else {
      playSfx('hint', soundEnabled);
      const diff = targetNumber - numGuess;
      const absDiff = Math.abs(diff);
      const isHigher = diff > 0;
      
      let hintData = { text: '', color: '', icon: <TrendingUp className="w-5 h-5" /> };

        // Specific hint logic requested by user
        if (absDiff <= (activeGame.range * 0.05) || absDiff <= 2) {
          // Very Close - Green
          hintData = { 
            text: `try bit ${isHigher ? 'higher' : 'lower'} very close${!isHigher ? '!!' : ''}`, 
            color: "text-emerald-400", 
            icon: <Sparkles className="w-5 h-5" /> 
          };
        } else if (activeGame.id === 'easy' && absDiff >= 5) {
          // Confused - Blue (Only for 1-10 mode)
          hintData = { 
            text: "confused", 
            color: "text-blue-500", 
            icon: <HelpCircle className="w-5 h-5" /> 
          };
        } else if (absDiff <= (activeGame.range * 0.2)) {
          // Try Higher/Lower - Yellow
          hintData = { 
            text: `try ${isHigher ? 'higher' : 'lower'}`, 
            color: "text-yellow-400", 
            icon: <TrendingUp className="w-5 h-5" /> 
          };
        } else {
          // Too Much - Red
          hintData = { 
            text: `too much ${isHigher ? 'higher' : 'lower'}`, 
            color: "text-red-500", 
            icon: <AlertCircle className="w-5 h-5" /> 
          };
        }
      
      setHint(hintData);
      setGuess('');
    }
  };

  const handleShare = async () => {
    const shareText = hasWon 
      ? `I just won ${activeGame?.reward} Coins in ${activeGame?.name} on SENZO! 🚀 My best score is ${attempts} attempts. Can you beat me?`
      : `I'm playing ${activeGame?.name} on SENZO! Skill-based gaming at its finest. Join me!`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'SENZO Gaming',
          text: shareText,
          url: window.location.origin
        });
      } catch (err) {
        console.log('Share failed', err);
      }
    } else {
      navigator.clipboard.writeText(`${shareText} ${window.location.origin}`);
      toast.success("Achievement copied to clipboard!");
    }
  };

  if (activeGame) {
    return (
      <div className="max-w-2xl mx-auto space-y-8 animate-slide-up">
        <div className="bg-slate-900 rounded-[3rem] border border-white/10 p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-10 -left-10 w-32 h-32 bg-indigo-500/10 blur-3xl rounded-full"></div>
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-black text-white">{activeGame.name}</h2>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Best: {user.highScores?.[activeGame.id] || 'N/A'} attempts</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-black text-indigo-400 uppercase">{t('attempts_left')}</p>
              <p className="text-3xl font-black">{4 - attempts}</p>
            </div>
          </div>
          <div className="text-center py-8">
            {!gameOver ? (
              <div className="space-y-10 animate-in zoom-in duration-300">
                <form onSubmit={handleGuess} className="flex flex-col items-center gap-10">
                  <div className="relative group">
                    <input type="number" className="w-48 h-32 bg-slate-950 border-4 border-white/10 rounded-[2.5rem] text-6xl font-black text-center outline-none focus:border-indigo-600 transition-all text-white" value={guess} onChange={e => setGuess(e.target.value)} autoFocus min="1" max={activeGame.range} />
                  </div>
                  <button type="submit" className="px-14 py-5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl shadow-xl uppercase tracking-widest">Submit Guess</button>
                </form>
                {hint && <div className={`flex items-center gap-3 justify-center animate-bounce italic font-black uppercase tracking-tight ${hint.color}`}>{hint.icon} <span>{hint.text}</span></div>}
              </div>
            ) : (
              <div className="space-y-10 py-6 animate-in zoom-in duration-500">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto shadow-2xl ${hasWon ? 'bg-emerald-500' : 'bg-red-500'}`}>{hasWon ? <CheckCircle2 className="w-14 h-14 text-white" /> : <AlertCircle className="w-14 h-14 text-white" />}</div>
                <h3 className="text-5xl font-black text-white tracking-tighter">{hasWon ? "JACKPOT!" : "GAME OVER"}</h3>
                <div className="flex flex-wrap gap-4 justify-center pt-4">
                  <button onClick={() => { setActiveGame(null); playSfx('click', soundEnabled); }} className="px-10 py-4 bg-slate-800 text-white font-black rounded-2xl">{t('go_back').toUpperCase()}</button>
                  <button onClick={() => setShowStartConfirm(activeGame)} className="px-10 py-4 bg-indigo-600 text-white font-black rounded-2xl">{t('play_again').toUpperCase()}</button>
                  {hasWon && (
                    <button 
                      onClick={handleShare} 
                      className="px-10 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-2xl flex items-center gap-2 shadow-lg transition-all active:scale-95"
                    >
                      <Share2 className="w-5 h-5" /> SHARE
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-24 animate-fade-in">
      <section className="bg-slate-900 rounded-[3rem] border border-white/10 p-10 flex flex-col md:flex-row items-center gap-8 shadow-2xl relative group">
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-indigo-600/5 blur-3xl rounded-full"></div>
        <div className="w-24 h-24 bg-indigo-600 rounded-[2rem] flex items-center justify-center text-white shrink-0 shadow-lg group-hover:scale-110 transition-transform"><Info className="w-12 h-12" /></div>
        <div className="space-y-4">
          <h2 className="text-3xl font-black tracking-tight text-white">Arena Engagement Protocols</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2"><p className="text-white font-black text-sm uppercase flex items-center gap-2"><Target className="w-4 h-4 text-indigo-400" /> Choose Difficulty</p><p className="text-slate-400 text-xs leading-relaxed font-medium">Higher difficulty gives more Coins and higher Identity XP multipliers.</p></div>
            <div className="space-y-2"><p className="text-white font-black text-sm uppercase flex items-center gap-2"><Timer className="w-4 h-4 text-indigo-400" /> XP Milestones</p><p className="text-slate-400 text-xs leading-relaxed font-medium">Every win boosts your XP by 50-100. Level up to unlock higher identity titles.</p></div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {GAME_MODES.map((mode, idx) => (
          <div key={mode.id} className="bg-slate-900 rounded-[3rem] border border-white/10 p-8 group hover:border-indigo-500/50 transition-all relative overflow-hidden shadow-xl" style={{animationDelay: `${idx * 150}ms`}}>
            <div className="flex justify-between items-start mb-6">
              <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-400 border border-white/5"><Target className="w-9 h-9" /></div>
              <div className="text-right">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{t('best_score')}</p>
                <div className="flex items-center gap-2 justify-end text-emerald-400 font-black text-xl">{user.highScores?.[mode.id] || 'N/A'} <Trophy className="w-4 h-4" /></div>
              </div>
            </div>
            <div className="space-y-1 mb-8">
              <h3 className="text-2xl font-black text-white">{mode.name}</h3>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Entry: {mode.entryFee} / Win: {mode.reward}</p>
            </div>
            <button onClick={() => setShowStartConfirm(mode)} className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl transition-all active:scale-95 text-sm uppercase tracking-[0.1em] flex items-center justify-center gap-2">{t('start_game')} <ChevronRight className="w-5 h-5" /></button>
          </div>
        ))}
      </div>

      <ConfirmationModal 
        isOpen={!!showStartConfirm} 
        title="Confirm Entry" 
        message={`Spend ${showStartConfirm?.entryFee} Coins to enter ${showStartConfirm?.name}?`} 
        confirmLabel="Enter Arena" 
        onConfirm={() => showStartConfirm && startGame(showStartConfirm)} 
        onCancel={() => setShowStartConfirm(null)} 
        type="info" 
      />
    </div>
  );
};

export default PlayView;