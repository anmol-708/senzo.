
import React from 'react';
import { AlertTriangle, Check, X } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  type?: 'danger' | 'success' | 'info';
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  type = 'info'
}) => {
  if (!isOpen) return null;

  const colors = {
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-red-900/20',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-900/20',
    info: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-900/20'
  };

  const icons = {
    danger: <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />,
    success: <Check className="w-12 h-12 text-emerald-500 mb-4" />,
    info: <AlertTriangle className="w-12 h-12 text-indigo-500 mb-4" />
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-900 border border-white/10 rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in duration-300">
        <div className="flex flex-col items-center text-center">
          {icons[type]}
          <h2 className="text-2xl font-black mb-2">{title}</h2>
          <p className="text-slate-400 text-sm mb-8">{message}</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-6 py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-2xl transition-all flex items-center justify-center gap-2"
          >
            <X className="w-5 h-5" />
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 px-6 py-4 font-black rounded-2xl transition-all shadow-xl flex items-center justify-center gap-2 ${colors[type]}`}
          >
            <Check className="w-5 h-5" />
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
