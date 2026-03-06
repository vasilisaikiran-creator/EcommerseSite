import React from 'react';
import { useNotificationStore } from '../store/notificationStore';
import { Mail, MessageSquare, X, CheckCircle } from 'lucide-react';

export default function NotificationToast() {
    const { notifications, removeNotification } = useNotificationStore();

    return (
        <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-4 pointer-events-none w-full max-w-sm">
            {notifications.map((notif) => {
                // Different styling based on notification 'type'
                const isEmail = notif.type === 'email';
                const isSMS = notif.type === 'sms';

                return (
                    <div
                        key={notif.id}
                        className={`pointer-events-auto overflow-hidden rounded-2xl border shadow-2xl transition-all duration-500 animate-in slide-in-from-right-8 fade-in flex flex-col ${isEmail ? 'bg-indigo-600 border-indigo-500 text-white' :
                                isSMS ? 'bg-gray-900 border-gray-800 text-white' :
                                    'bg-white border-gray-100 text-gray-900 shadow-gray-200/50'
                            }`}
                    >
                        {/* Header */}
                        <div className={`px-4 py-3 flex items-center justify-between border-b ${isEmail ? 'border-indigo-500/50 bg-indigo-700/50' :
                                isSMS ? 'border-gray-800 bg-black/20' :
                                    'border-gray-50 bg-gray-50/50'
                            }`}>
                            <div className="flex items-center gap-2">
                                {isEmail && <Mail className="w-4 h-4 text-indigo-200" />}
                                {isSMS && <MessageSquare className="w-4 h-4 text-gray-400" />}
                                {!isEmail && !isSMS && <CheckCircle className="w-4 h-4 text-emerald-500" />}

                                <span className={`text-xs font-bold uppercase tracking-wider ${isEmail ? 'text-indigo-100' :
                                        isSMS ? 'text-gray-300' :
                                            'text-gray-500'
                                    }`}>
                                    {notif.title}
                                </span>
                            </div>

                            <button
                                onClick={() => removeNotification(notif.id)}
                                className={`p-1 rounded-lg transition-colors ${isEmail || isSMS ? 'hover:bg-white/10 text-white/70 hover:text-white' : 'hover:bg-gray-100 text-gray-400 hover:text-gray-600'
                                    }`}
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-4">
                            {isEmail && (
                                <p className="text-xs text-indigo-200 font-medium mb-2 border-b border-indigo-500/30 pb-2">
                                    From: orders@foodstore.com <br />
                                    To: customer@example.com
                                </p>
                            )}
                            {isSMS && (
                                <p className="text-xs text-gray-400 font-medium mb-2 border-b border-gray-700 pb-2">
                                    iMessage <br />
                                    Today {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            )}
                            <p className={`text-sm font-medium leading-relaxed whitespace-pre-wrap ${isEmail || isSMS ? 'text-white/90' : 'text-gray-700'
                                }`}>
                                {notif.message}
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
