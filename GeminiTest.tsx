import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Sparkles, Terminal, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

const GeminiTest: React.FC = () => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string>('');

  const runTest = async () => {
    setStatus('loading');
    setError('');
    setResult('');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Write a 1-sentence welcome message for a new user of a gaming platform called SENZO.",
      });

      setResult(response.text || 'No response text');
      setStatus('success');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Unknown error occurred');
      setStatus('error');
    }
  };

  return (
    <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800 shadow-xl max-w-2xl mx-auto mt-10">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-indigo-600/20 rounded-lg">
          <Sparkles className="text-indigo-400 w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-white">Gemini API Diagnostic</h2>
      </div>

      <div className="space-y-4">
        <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 font-mono text-xs text-slate-400">
          <div className="flex items-center gap-2 mb-2">
            <Terminal size={14} className="text-indigo-500" />
            <span className="text-slate-300">System Check</span>
          </div>
          <p>Model: gemini-3-flash-preview</p>
          <p>API Key: {process.env.GEMINI_API_KEY ? '••••••••' + process.env.GEMINI_API_KEY.slice(-4) : 'MISSING'}</p>
        </div>

        <button
          onClick={runTest}
          disabled={status === 'loading'}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              Running Test...
            </>
          ) : (
            'Run Connection Test'
          )}
        </button>

        {status === 'success' && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold mb-2">
              <CheckCircle2 size={18} />
              Connection Successful
            </div>
            <p className="text-slate-300 text-sm italic">"{result}"</p>
          </div>
        )}

        {status === 'error' && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-2 text-red-400 font-semibold mb-2">
              <AlertCircle size={18} />
              Connection Failed
            </div>
            <p className="text-slate-400 text-xs break-all">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GeminiTest;