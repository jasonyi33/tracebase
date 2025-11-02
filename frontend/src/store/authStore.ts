import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import apiClient from '../api/client';

interface User {
  id: string;
  email: string;
  company_id: string;
  role: 'admin' | 'member';
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  token: string | null;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
  login: (email: string, password: string) => Promise<void>;
  loginDemo: () => void;
  logout: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      token: null,
      _hasHydrated: false,

      setHasHydrated: (state: boolean) => {
        set({ _hasHydrated: state });
      },

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });

        try {
          const { token, user } = await apiClient.login(email, password);

          apiClient.setAuthToken(token);

          set({
            isLoading: false,
            isAuthenticated: true,
            user,
            token,
            error: null,
          });
        } catch (error: any) {
          console.error('Login error:', error);
          set({
            isLoading: false,
            isAuthenticated: false,
            user: null,
            token: null,
            error: error.message || 'Failed to login. Please check your credentials.',
          });
          throw error;
        }
      },

      loginDemo: () => {
        console.log('[AuthStore] loginDemo called');
        const mockToken = 'demo-token-' + Date.now();
        const mockUser: User = {
          id: 'demo-user-id',
          email: 'demo@tracebase.io',
          company_id: 'demo-company',
          role: 'admin'
        };

        // Set token in API client
        apiClient.setAuthToken(mockToken);

        set({
          isAuthenticated: true,
          user: mockUser,
          token: mockToken,
          error: null,
          isLoading: false,
        });
        console.log('[AuthStore] loginDemo completed, isAuthenticated set to true');
      },

      logout: async () => {
        set({ isLoading: true });

        try {
          await apiClient.logout();
        } catch (error) {
          console.error('Logout error:', error);
          // Continue with local logout even if API call fails
        }

        apiClient.clearAuthToken();

        set({
          isLoading: false,
          isAuthenticated: false,
          user: null,
          token: null,
          error: null,
        });
      },

      checkAuth: async () => {
        const { token, isAuthenticated } = get();

        // If we already have auth state, return it
        if (token && isAuthenticated) {
          return true;
        }

        set({ isLoading: true });

        try {
          // Get user profile to validate token
          const user = await apiClient.getProfile();

          set({
            isLoading: false,
            isAuthenticated: true,
            user,
            error: null,
          });

          return true;
        } catch (error) {
          set({
            isLoading: false,
            isAuthenticated: false,
            user: null,
            token: null,
            error: null, // Don't show error on automatic auth check
          });

          return false;
        }
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'tracebase-auth',
      storage: createJSONStorage(() => localStorage),
      // Only persist these fields
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => {
        // Return a function that will be called after rehydration
        return (state, error) => {
          if (error) {
            console.error('[AuthStore] Rehydration error:', error);
          }
          
          // Always set hydrated to true, even if there was an error
          if (state) {
            state.setHasHydrated(true);
            // Restore token in API client if it exists
            if (state.token) {
              apiClient.setAuthToken(state.token);
            }
          } else {
            // If state is null, we still need to signal hydration is complete
            // We'll rely on the App.tsx timeout to handle this case
            console.warn('[AuthStore] Rehydration completed but state is null');
          }
        };
      },
    }
  )
);

export default useAuthStore;