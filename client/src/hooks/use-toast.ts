import { useState } from 'react';

interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'destructive' | 'success';
  duration?: number;
}

const toasts: Toast[] = [];

export function useToast() {
  const [, setUpdate] = useState(0);

  const toast = ({ title, description, variant = 'default', duration = 5000 }: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast: Toast = { id, title, description, variant, duration };
    
    toasts.push(newToast);
    setUpdate(prev => prev + 1);
    
    // Auto remove toast after duration
    setTimeout(() => {
      const index = toasts.findIndex(t => t.id === id);
      if (index > -1) {
        toasts.splice(index, 1);
        setUpdate(prev => prev + 1);
      }
    }, duration);
    
    return newToast;
  };

  const dismiss = (id: string) => {
    const index = toasts.findIndex(t => t.id === id);
    if (index > -1) {
      toasts.splice(index, 1);
      setUpdate(prev => prev + 1);
    }
  };

  return {
    toast,
    dismiss,
    toasts: [...toasts]
  };
}

// Toast component for display
export function Toaster() {
  const { toasts, dismiss } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`p-4 rounded-md shadow-md max-w-sm ${
            toast.variant === 'destructive' 
              ? 'bg-red-500 text-white' 
              : toast.variant === 'success'
              ? 'bg-green-500 text-white'
              : 'bg-white border border-gray-200'
          }`}
        >
          <div className="flex justify-between items-start">
            <div>
              <div className="font-semibold">{toast.title}</div>
              {toast.description && (
                <div className="text-sm mt-1 opacity-90">{toast.description}</div>
              )}
            </div>
            <button
              onClick={() => dismiss(toast.id)}
              className="ml-2 text-sm opacity-70 hover:opacity-100"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}