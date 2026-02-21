import React, { useState, useEffect, useMemo } from 'react';
import { User } from '../types';
import { SURVEY_WINDOWS } from '../constants';
import { ClipboardCheck, Timer, AlertCircle, CheckCircle2, ChevronRight, TrendingUp, Sparkles, Clock, HelpCircle, Brain, Book, Lock } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ConfirmationModal from '../components/ConfirmationModal';

interface SurveysViewProps {
  user: User;
  updateBalance: (coins: number) => void;
  addXP: (amount: number, reason: string) => void;
  triggerCelebration: (msg: string) => void;
  t: (key: string) => string;
}

const SURVEY_POOL = [
  { q: "Which planet is known as the Red Planet?", options: ["Mars", "Jupiter", "Venus", "Saturn"], category: "GK" },
  { q: "What is 15 x 6?", options: ["90", "80", "100", "75"], category: "Logic" },
  { q: "In Minecraft, which block is required for a nether portal?", options: ["Obsidian", "Bedrock", "Cobblestone", "Gold"], category: "Gaming" },
  { q: "Who painted the Mona Lisa?", options: ["Leonardo da Vinci", "Picasso", "Van Gogh", "Michelangelo"], category: "GK" },
  { q: "How many continents are there?", options: ["7", "6", "8", "5"], category: "Logic" },
];

const SurveysView: React.FC<SurveysViewProps> = ({ user, updateBalance, addXP, triggerCelebration, t }) => {
  const [isSurveyWindow, setIsSurveyWindow] = useState(false);
  const [activeSurvey, setActiveSurvey] = useState<any>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);
  const [surveysDoneThisSession, setSurveysDoneThisSession] = useState(() => {
    return parseInt(sessionStorage.getItem('gr_surveys_session') || '0');
  });

  useEffect(() => {
    const checkWindow = () => {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const inWindow = SURVEY_WINDOWS.some(window => currentTime >= window.start && currentTime <= window.end);
      setIsSurveyWindow(inWindow);
    };
    checkWindow();
    const timer = setInterval(checkWindow, 30000);
    return () => clearInterval(timer);
  }, []);

  const availableSurveys = [
    { id: '1', title: 'Daily Logic Quiz', reward: 25, xp: 100, questionsCount: 3, type: 'Logic', icon: <Brain /> },
    { id: '2', title: 'GK Blitz', reward: 20, xp: 100, questionsCount: 3, type: 'GK', icon: <Book /> },
    { id: '3', title: 'Gaming Trends', reward: 15, xp: 100, questionsCount: 2, type: 'Gaming', icon: <HelpCircle /> },
  ];

  const startSurvey = (survey: any) => {
    if (surveysDoneThisSession >= 3) {
      toast.error("Session limit reached (3/3). Wait for next window!");
      return;
    }
    const questions = [...SURVEY_POOL].sort(() => 0.5 - Math.random()).slice(0, survey.questionsCount);
    setActiveSurvey({ ...survey, questions });
    setCurrentQuestionIndex(0);
  };

  const handleOptionClick = () => {
    if (currentQuestionIndex < activeSurvey.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setShowConfirm(true);
    }
  };

  const completeSurvey = () => {
    const newCount = surveysDoneThisSession + 1;
    setSurveysDoneThisSession(newCount);
    sessionStorage.setItem('gr_surveys_session', newCount.toString());
    
    updateBalance(activeSurvey.reward);
    addXP(activeSurvey.xp || 100, "Daily Task Complete");
    
    triggerCelebration(`Earned ${activeSurvey.reward} Coins & 100 XP!`);
    setActiveSurvey(null);
    setShowConfirm(false);
  };

  if (activeSurvey) {
    const q = activeSurvey.questions[currentQuestionIndex];
    return (
      <div className="max-w-xl mx-auto py-12 animate-in zoom-in duration-300">
        <ConfirmationModal isOpen={showConfirm} title="Task Completed" message={`Verify to claim ${activeSurvey.reward} coins & XP.`} confirmLabel="Submit" onConfirm={completeSurvey} onCancel={() => setShowConfirm(false)} type="success" />
        <div className="bg-slate-900 rounded-[3.5rem] p-10 border border-white/10 text-center space-y-10 shadow-2xl relative">
          <div className="space-y-2">
            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{currentQuestionIndex + 1} of {activeSurvey.questions.length}</p>
            <h3 className="text-3xl font-black">{activeSurvey.title}</h3>
          </div>
          <p className="text-2xl font-black text-white leading-tight">"{q.q}"</p>
          <div className="grid gap-4">
            {q.options.map(o => (
              <button key={o} onClick={handleOptionClick} className="py-6 bg-slate-950 border border-white/5 rounded-3xl font-black hover:border-indigo-600 hover:bg-indigo-600/5 transition-all">{o}</button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-24 animate-in fade-in duration-700">
      <section className="bg-slate-900 rounded-[3rem] p-10 md:p-14 flex flex-col md:flex-row items-center justify-between gap-10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/5 blur-[100px] rounded-full"></div>
        <div className="text-center md:text-left space-y-4">
          <h1 className="text-5xl font-black flex items-center gap-4 justify-center md:justify-start tracking-tighter">{t('surveys')}</h1>
          <p className="text-slate-400 max-w-md font-medium">Complete up to 3 tasks per session to generate coins & Identity XP instantly.</p>
        </div>
        <div className={`px-10 py-6 rounded-[2.5rem] border font-black flex items-center gap-4 ${isSurveyWindow ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400' : 'bg-slate-950 border-white/5 text-slate-600'}`}>
          <div className={`w-3 h-3 rounded-full ${isSurveyWindow ? 'bg-emerald-500 animate-pulse' : 'bg-slate-800'}`}></div>
          <p className="uppercase tracking-widest">{isSurveyWindow ? t('gate_open') : t('gate_encrypted')}</p>
        </div>
      </section>

      {surveysDoneThisSession >= 3 ? (
        <div className="bg-slate-900/50 rounded-[4rem] border-4 border-dashed border-white/5 p-20 text-center space-y-6">
           <Lock className="w-16 h-16 mx-auto text-red-500/40" />
           <h2 className="text-4xl font-black">Session Capacity Reached</h2>
           <p className="text-slate-500 font-medium max-w-md mx-auto">You have completed 3/3 tasks for this window. Please wait for the next system distribution session.</p>
        </div>
      ) : isSurveyWindow ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {availableSurveys.map(s => (
            <div key={s.id} className="bg-slate-900 rounded-[3rem] p-10 border border-white/10 hover:border-indigo-600 transition-all flex flex-col justify-between group shadow-xl">
               <div>
                  <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-6 text-indigo-400 border border-white/5">{s.icon}</div>
                  <h3 className="text-2xl font-black mb-2">{s.title}</h3>
                  <div className="flex gap-2">
                     <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{s.type}</span>
                     <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">+100 XP</span>
                  </div>
               </div>
               <div className="mt-12 flex items-center justify-between">
                  <span className="text-3xl font-black text-emerald-400">+{s.reward}</span>
                  <button onClick={() => startSurvey(s)} className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs hover:bg-indigo-500 transition-all">START</button>
               </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 opacity-20"><Clock className="w-20 h-20 mx-auto mb-4" /><p className="font-black uppercase tracking-[0.5em]">Locked Cluster</p></div>
      )}
    </div>
  );
};

export default SurveysView;