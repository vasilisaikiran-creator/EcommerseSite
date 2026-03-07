import { create } from 'zustand';
import { API_BASE_URL } from '../api/config';

export const useAuthStore = create((set) => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    isAuthenticated: !!localStorage.getItem('token'),

    login: (userData, token) => {
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', token);
        set({ user: userData, token, isAuthenticated: true });
    },

    register: async (name, email, password, mobile) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, mobile_number: mobile, role: 'customer' })
            });
            const data = await response.json();
            if (response.ok) {
                // Auto-login after register
                localStorage.setItem('user', JSON.stringify(data.user));
                localStorage.setItem('token', data.token);
                set({ user: data.user, token: data.token, isAuthenticated: true });
                return true;
            }
            throw new Error(data.error || 'Registration failed');
        } catch (err) {
            console.error(err);
            throw err;
        }
    },

    logout: () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        set({ user: null, token: null, isAuthenticated: false });
    }
}));

