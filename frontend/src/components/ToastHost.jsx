import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const ICON = { success: CheckCircle2, error: AlertCircle, info: Info };
const COLOR = {
  success: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  error: 'border-red-300 bg-red-50 text-red-900',
  info: 'border-blue-300 bg-blue-50 text-blue-900'
};

export default function ToastHost() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="fixed z-[100] bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:w-96 flex flex-col gap-2 pointer-events-none" aria-live="polite">
      {toasts.map(t => {
        const Icon = ICON[t.type] || Info;
        return (
          <div key={t.id} className={`pointer-events-auto flex items-start gap-3 p-3 rounded-xl border shadow-lg text-sm font-semibold ${COLOR[t.type] || COLOR.info}`}>
            <Icon className="w-5 h-5 shrink-0 mt-0.5" />
            <span className="flex-1">{t.message}</span>
            <button onClick={() => dismissToast(t.id)} aria-label="Dismiss"><X className="w-4 h-4 opacity-60" /></button>
          </div>
        );
      })}
    </div>
  );
}
