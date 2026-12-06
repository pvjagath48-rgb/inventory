import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useNexusStore } from '@/store/useNexusStore';

export const ToastContainer: React.FC = () => {
  const toasts = useNexusStore((s) => s.toasts);
  const dismissToast = useNexusStore((s) => s.dismissToast);

  const iconMap = {
    success: <CheckCircle2 className="h-4 w-4 text-[#B6FF00]" />,
    error: <XCircle className="h-4 w-4 text-[#FF3B5C]" />,
    warning: <AlertTriangle className="h-4 w-4 text-[#FFB800]" />,
    info: <Info className="h-4 w-4 text-[#00A86B]" />,
  };

  return (
    <div className="no-print fixed bottom-5 right-5 z-[200] flex flex-col gap-2.5 w-[calc(100vw-2.5rem)] max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 30, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-auto nexus-glass rounded-xl border border-white/10 px-4 py-3 shadow-neon-sm flex items-start gap-3"
          >
            <div className="mt-0.5 shrink-0">{iconMap[toast.variant]}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#F5F5F5]">{toast.title}</p>
              {toast.message && <p className="text-xs text-[#858B85] mt-0.5">{toast.message}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-[#858B85] hover:text-white p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
