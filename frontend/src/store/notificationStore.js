import { create } from 'zustand';

// Simple store for global notifications (mocking Email/SMS)
export const useNotificationStore = create((set) => ({
    notifications: [],

    addNotification: (notification) => {
        const id = Date.now().toString();
        const newNotification = {
            id,
            ...notification,
        };

        set((state) => ({
            notifications: [...state.notifications, newNotification],
        }));

        // Auto-remove after 5 seconds
        setTimeout(() => {
            set((state) => ({
                notifications: state.notifications.filter((n) => n.id !== id),
            }));
        }, 5000);
    },

    removeNotification: (id) => set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== id),
    })),
}));
