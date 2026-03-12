import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {  AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);

const TOAST_VARIANTS = {
    success: {
        icon: CheckCircle,
        className: "bg-white border-l-4 border-emerald-500 text-slate-800",
        iconColor: "text-emerald-500"
    },
    error: {
        icon: AlertCircle,
        className: "bg-white border-l-4 border-red-500 text-slate-800",
        iconColor: "text-red-500"
    },
    info: {
        icon: Info,
        className: "bg-white border-l-4 border-blue-500 text-slate-800",
        iconColor: "text-blue-500"
    }
};

const ToastItem = ({ id, message, type = 'success', onClose }) => {
    const config = TOAST_VARIANTS[type] || TOAST_VARIANTS.info;
    const Icon = config.icon;

    useEffect(() => {
        const timer = setTimeout(() => {
            onClose(id);
        }, 5000);
        return () => clearTimeout(timer);
    }, [id, onClose]);

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className={`pointer-events-auto flex w-full max-w-sm rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 ${config.className} overflow-hidden mb-3`}
        >
            <div className="p-4 flex items-start gap-3 w-full">
                <div className={`flex-shrink-0 ${config.iconColor}`}>
                    <Icon size={20} />
                </div>
                <div className="flex-1 w-0">
                    <p className="text-sm font-medium leading-5 whitespace-pre-wrap">{message}</p>
                </div>
                <div className="flex-shrink-0 flex ml-4">
                    <button
                        onClick={() => onClose(id)}
                        className="inline-flex text-slate-400 focus:outline-none focus:text-slate-500 transition ease-in-out duration-150"
                    >
                        <X size={18} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'success') => {
        const id = Date.now().toString();
        setToasts(prev => [...prev, { id, message, type }]);
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const value = {
        success: (msg) => addToast(msg, 'success'),
        error: (msg) => addToast(msg, 'error'),
        info: (msg) => addToast(msg, 'info'),
    };

    return (
        <ToastContext.Provider value={value}>
            {children}
            <div className="fixed bottom-0 right-0 p-6 flex flex-col items-end justify-end pointer-events-none z-[100] sm:p-6 w-full sm:w-auto">
                <AnimatePresence mode='popLayout'>
                    {toasts.map(toast => (
                        <ToastItem
                            key={toast.id}
                            {...toast}
                            onClose={removeToast}
                        />
                    ))}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
};
