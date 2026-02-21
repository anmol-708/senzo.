import React from 'react';
import { User } from '../types';
import { Layers, Mail, UserCheck, Gamepad2, Coins, Shield, Sparkles, Globe, Gem, Zap } from 'lucide-react';

interface ServicesViewProps {
  user: User;
  t: (key: string) => string;
}

const ServicesView: React.FC<ServicesViewProps> = ({ user, t }) => {
  const publicUrl = "https://senzo-professional.netlify.app/services.html";
  
  const services = [
    { title: '1. Identity Management', desc: 'Secure OAuth 2.0 protocol via Google Sign-In, ensuring robust authentication and verified node participation.', icon: UserCheck, color: 'bg-blue-600' },
    { title: '2. Gameplay & Logic Distribution', desc: 'High-performance interactive logic arenas designed for entertainment. Outcomes depend strictly on user skill.', icon: Gamepad2, color: 'bg-emerald-600' },
    { title: '3. Virtual Token Repository', desc: 'Secure local storage for virtual coins used for in-app engagement. No real-money gambling is supported.', icon: Coins, color: 'bg-yellow-600' },
    { title: '4. Admin & Support Channel', desc: 'Priority communication via Google Gmail API for account alerts, login notifications, and ticket resolution.', icon: Mail, color: 'bg-purple-600' },
  ];

  return (
    <div className={`space-y-12 pb-24 animate-in fade-in duration-700`}>
      <section className="text-center space-y-4 pt-10">
        <div className="inline-flex items-center gap-2 bg-indigo-500/20 px-4 py-2 rounded-full text-indigo-400 text-xs font-black uppercase tracking-widest border border-indigo-500/20 shadow-lg">
          <Layers className="w-4 h-4" />
          CORE_SERVICES_v2.0
        </div>
        <h1 className="text-5xl font-black text-white tracking-tighter">Our Services</h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto font-medium leading-relaxed">SENZO Professional is a secure platform providing interactive gaming features, reward-based activities, and verified identity management.</p>
      </section>

      <div className="max-w-4xl mx-auto bg-slate-900 border border-white/10 rounded-[4rem] p-10 md:p-16 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-indigo-600/5 blur-[120px] rounded-full"></div>
        <div className="space-y-16 text-slate-300 relative z-10">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {services.map((s, idx) => (
              <div key={idx} className="bg-slate-950 p-10 rounded-[3rem] border border-white/5 space-y-6 group hover:border-indigo-600/30 transition-all hover:-translate-y-2">
                <div className={`w-14 h-14 ${s.color} rounded-2xl flex items-center justify-center text-white shadow-xl group-hover:scale-110 transition-transform`}>
                  <s.icon className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-black text-white">{s.title}</h3>
                <p className="text-sm opacity-70 leading-relaxed font-medium">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-950 p-8 rounded-[2.5rem] border border-white/5 flex flex-col items-center text-center gap-4">
              <Globe className="w-8 h-8 text-indigo-400" />
              <h4 className="font-black text-white">Global Sync</h4>
              <p className="text-xs opacity-50">Real-time Hall of Fame and leaderboard sync across localized clusters.</p>
            </div>
            <div className="bg-slate-950 p-8 rounded-[2.5rem] border border-white/5 flex flex-col items-center text-center gap-4">
              <Shield className="w-8 h-8 text-emerald-400" />
              <h4 className="font-black text-white">Encryption</h4>
              <p className="text-xs opacity-50">TLS 1.3 protocol for all voucher transmissions and reward distribution.</p>
            </div>
            <div className="bg-slate-950 p-8 rounded-[2.5rem] border border-white/5 flex flex-col items-center text-center gap-4">
              <Zap className="w-8 h-8 text-purple-400" />
              <h4 className="font-black text-white">Efficiency</h4>
              <p className="text-xs opacity-50">Low-latency architecture ensures instant redemption processing.</p>
            </div>
          </div>

          <div className="bg-indigo-600/5 p-12 rounded-[3.5rem] border border-indigo-500/20 space-y-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/10 blur-[50px] rounded-full group-hover:scale-150 transition-transform"></div>
            <h3 className="text-3xl font-black text-white flex items-center gap-4">
              <Sparkles className="w-8 h-8 text-indigo-400" />
              Compliance & Transparency
            </h3>
            <p className="text-lg opacity-80 leading-relaxed font-medium">
              We operate strictly under skill-based gaming regulations. Our node architecture ensures zero data leaks by utilizing local storage isolation. We adhere to Google's AdSense Program Policies and OAuth verification requirements.
            </p>
            <div className="flex gap-4">
               <span className="px-5 py-2 bg-indigo-600/10 text-indigo-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-600/20">TLS Certified</span>
               <span className="px-5 py-2 bg-indigo-600/10 text-indigo-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-600/20">Skill-Only</span>
               <span className="px-5 py-2 bg-indigo-600/10 text-indigo-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-600/20">Anti-Fraud</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="text-center">
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">For more details, visit the public portal at <a href={publicUrl} className="text-indigo-400 hover:underline">{publicUrl}</a></p>
      </div>
    </div>
  );
};

export default ServicesView;