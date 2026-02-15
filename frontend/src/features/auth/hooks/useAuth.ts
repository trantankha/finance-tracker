import { create } from 'zustand';
import { User, LoginCredentials, RegisterCredentials } from '../types';
import { authApi } from '../api/auth';
import { persist } from 'zustand/middleware';

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    register: (credentials: RegisterCredentials) => Promise<void>;
    logout: () => void;
    checkAuth: () => Promise<void>;
}

export const useAuth = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            isAuthenticated: false,
            isLoading: false,

            login: async (credentials) => {
                set({ isLoading: true });
                try {
                    const response = await authApi.login(credentials);
                    localStorage.setItem('token', response.access_token);

                    // Set cookie for SSR/middleware compatibility
                    document.cookie = `token=${response.access_token}; path=/; max-age=${60 * 60 * 24 * 7}`; // 7 days

                    // Fetch user details immediately after login
                    const user = await authApi.getMe();
                    set({ user, isAuthenticated: true, isLoading: false });
                } catch (error) {
                    set({ isLoading: false });
                    throw error;
                }
            },

            register: async (credentials) => {
                set({ isLoading: true });
                try {
                    // Register successful, user might need to login now or be auto-logged in
                    // For now, let's assume they connect immediately or we redirect to login
                    await authApi.register(credentials);
                    set({ isLoading: false });
                } catch (error) {
                    set({ isLoading: false });
                    throw error;
                }
            },

            logout: () => {
                localStorage.removeItem('token');
                // Remove cookie
                document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
                set({ user: null, isAuthenticated: false });
            },

            checkAuth: async () => {
                const token = localStorage.getItem('token');
                if (!token) {
                    set({ user: null, isAuthenticated: false, isLoading: false });
                    return;
                }

                try {
                    const user = await authApi.getMe();
                    set({ user, isAuthenticated: true, isLoading: false });
                } catch (error) {
                    localStorage.removeItem('token');
                    set({ user: null, isAuthenticated: false, isLoading: false });
                }
            },
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
        }
    )
);
