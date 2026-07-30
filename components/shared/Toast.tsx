'use client';

import React from 'react';
import { CheckCircle2, Info, XCircle } from 'lucide-react';
import { useAppData } from '@/context/AppContext';

const toneStyles = {
  success: { icon: CheckCircle2, className: 'bg-green-50 text-green-800 border-green-200' },
  error: { icon: XCircle, className: 'bg-red-50 text-red-800 border-red-200' },
  info: { icon: Info, className: 'bg-blue-50 text-blue-800 border-blue-200' },
};

export function ToastContainer() {
  const { toasts, dismissToast } = useAppData();
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map((t) => {
        const { icon: Icon, className } = toneStyles[t.type];
        return (
          <div
            key={t.id}
            role="status"
            className={`flex items-center gap-2 rounded-md border px-4 py-2 text-sm shadow-md ${className}`}
            onClick={() => dismissToast(t.id)}
          >
            <Icon size={16} />
            {t.message}
          </div>
        );
      })}
    </div>
  );
}
