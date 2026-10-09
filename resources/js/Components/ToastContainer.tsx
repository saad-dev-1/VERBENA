import { useToast } from '@/contexts/ToastContext';
import { Check, X, Info, AlertTriangle } from 'lucide-react';

export default function ToastContainer() {
    const { toasts, removeToast } = useToast();

    const styles: Record<string, string> = {
        success: 'bg-white border-green-200 text-verbena-text',
        error: 'bg-white border-red-200 text-verbena-text',
        info: 'bg-white border-verbena-border text-verbena-text',
        warning: 'bg-white border-amber-200 text-verbena-text',
    };

    const iconColors: Record<string, string> = {
        success: 'text-green-600 bg-green-50',
        error: 'text-red-600 bg-red-50',
        info: 'text-verbena-gold bg-verbena-cream',
        warning: 'text-amber-600 bg-amber-50',
    };

    const renderIcon = (type: string) => {
        switch (type) {
            case 'success':
                return <Check size={16} strokeWidth={3} />;
            case 'error':
                return <X size={16} strokeWidth={3} />;
            case 'warning':
                return <AlertTriangle size={16} strokeWidth={2} />;
            default:
                return <Info size={16} strokeWidth={2} />;
        }
    };

    return (
        <div className="fixed top-20 right-4 z-[100] space-y-3 max-w-md w-full pointer-events-none">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={`pointer-events-auto border rounded-lg shadow-lg p-4 flex items-start gap-3 animate-slide-in-right ${styles[toast.type]}`}
                >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${iconColors[toast.type]}`}>
                        {renderIcon(toast.type)}
                    </div>
                    <div className="flex-1 pt-1">
                        <p className="text-sm leading-relaxed">{toast.message}</p>
                    </div>
                    <button
                        onClick={() => removeToast(toast.id)}
                        className="text-verbena-muted hover:text-verbena-text transition flex-shrink-0"
                    >
                        <X size={18} />
                    </button>
                </div>
            ))}
        </div>
    );
}