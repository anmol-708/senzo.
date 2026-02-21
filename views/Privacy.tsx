import React from 'react';
import { User } from '../types';
import { ShieldCheck, Mail, ScrollText, Copy, Link as LinkIcon, Lock, Eye, User as UserIcon, Zap } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface PrivacyViewProps {
  user: User;
  t: (key: string) => string;
}

const PrivacyView: React.FC<PrivacyViewProps> = ({ user, t }) => {
  const currentDate = "March 1, 2025";
  const publicUrl = "https://senzo-professional.netlify.app/privacy.html";

  const copyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    toast.success(t('copy_all'));
  };

  return (
    <div className={`space-y-12 pb-24 animate-in fade-in duration-700`}>
      <section className="text-center space-y-4 pt-10">
        <div className="inline-flex items-center gap-2 bg-indigo-500/20 px-4 py-2 rounded-full text-indigo-400 text-xs font-black uppercase tracking-widest border border-indigo-500/20 shadow-lg">
          <ShieldCheck className="w-4 h-4" />
          SENZO_PROTOCOL_v4
        </div>
        <h1 className="text-5xl font-black text-white tracking-tighter">Privacy Policy</h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto font-medium leading-relaxed">
          Effective Date: {currentDate} | Last Updated: {currentDate}
        </p>
      </section>

      <div className="max-w-4xl mx-auto bg-slate-950 border border-white/5 rounded-[2.5rem] p-6 mb-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
            <LinkIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Public Documentation Address</p>
            <p className="text-sm font-mono font-bold text-white break-all">{publicUrl}</p>
          </div>
        </div>
        <button onClick={copyLink} className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 transition-all active:scale-95 shrink-0 shadow-xl shadow-indigo-600/20">
          <Copy className="w-4 h-4" /> Copy Link
        </button>
      </div>

      <div className="max-w-4xl mx-auto bg-slate-900 border border-white/10 rounded-[4rem] p-10 md:p-16 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/5 blur-[120px] rounded-full"></div>
        <div className="space-y-12 text-slate-300 relative z-10">
          <article className="space-y-12">
            <section className="space-y-6">
              <div className="flex items-center gap-4 mb-2">
                <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400"><ScrollText /></div>
                <h3 className="text-3xl font-black text-white">1. Introduction</h3>
              </div>
              <p className="leading-relaxed opacity-80 font-medium text-lg">Thank you for choosing SENZO Professional. We respect your privacy and are committed to protecting your personal information. This Privacy Policy explains what information we collect, how we use it, how it’s shared, and your rights regarding that information.</p>
            </section>

            <section className="space-y-8">
              <div className="flex items-center gap-4 mb-2">
                <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400"><Eye /></div>
                <h3 className="text-3xl font-black text-white">2. Information We Collect</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-slate-950 p-8 rounded-[2.5rem] border border-white/5 group hover:border-indigo-500/30 transition-all">
                  <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center mb-6 shadow-lg"><UserIcon className="w-5 h-5 text-white" /></div>
                  <h4 className="font-black text-white mb-4 text-xl">Personal Data</h4>
                  <p className="text-sm opacity-60 leading-relaxed">We collect information you voluntarily provide, such as your email and contact details. We also sync limited Google account data (name, email, avatar) for node-based identification.</p>
                </div>
                <div className="bg-slate-950 p-8 rounded-[2.5rem] border border-white/5 group hover:border-indigo-500/30 transition-all">
                  <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center mb-6 shadow-lg"><Lock className="w-5 h-5 text-white" /></div>
                  <h4 className="font-black text-white mb-4 text-xl">System Logs</h4>
                  <p className="text-sm opacity-60 leading-relaxed">Automatically collected data includes IP addresses, browser types, and usage patterns to ensure the security and integrity of the skill-based rewards cluster.</p>
                </div>
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex items-center gap-4 mb-2">
                <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400"><Zap /></div>
                <h3 className="text-3xl font-black text-white">3. How We Use Your Information</h3>
              </div>
              <ul className="space-y-4">
                {[
                  "To calculate and distribute skill-based rewards",
                  "To maintain the Hall of Fame global ranking sync",
                  "To verify one-time voucher redemptions and anti-fraud checks",
                  "To provide technical support and security updates"
                ].map((item, i) => (
                  <li key={i} className="bg-slate-950 p-5 rounded-2xl border border-white/5 text-sm font-black flex items-center gap-4 group">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 group-hover:scale-150 transition-all"></div>
                    {item}
                  </li>
                ))}
              </ul>
            </section>
            
            <section className="space-y-6">
               <div className="flex items-center gap-4 mb-2">
                <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400"><ShieldCheck /></div>
                <h3 className="text-3xl font-black text-white">4. Compliance & Security</h3>
              </div>
              <p className="leading-relaxed opacity-80 font-medium">We implement high-grade encryption for all data transmissions. Our Service adheres to Google's API Services User Data Policy, including Limited Use requirements. We do not sell user data to third-party entities.</p>
            </section>
          </article>

          <div className="mt-16 pt-12 border-t border-white/5 flex flex-col md:flex-row items-center gap-8">
             <div className="w-20 h-20 bg-indigo-600 rounded-[2rem] flex items-center justify-center shadow-xl shadow-indigo-600/20 shrink-0">
               <Mail className="w-10 h-10 text-white" />
             </div>
             <div>
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Node Administrator Reach</p>
               <p className="text-2xl font-black text-white underline decoration-indigo-600 underline-offset-8">anmol12727@gmail.com</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyView;