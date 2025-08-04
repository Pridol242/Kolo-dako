import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, signOut as supabaseSignOut } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';

interface AuthUser {
  id: string;
  email?: string;
  phone?: string;
  displayName: string;
  profilePicture: string;
  isGuest?: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  supabaseUser: User | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  isLoading: boolean;
  login: (userData: AuthUser) => void;
  logout: () => Promise<void>;
  setGuestMode: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const GUEST_USER: AuthUser = {
  id: 'guest',
  displayName: 'Utilisateur invité',
  profilePicture: '/avatars/guest.jpg',
  isGuest: true,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setSupabaseUser(session.user);
        setUser({
          id: session.user.id,
          email: session.user.email,
          phone: session.user.phone,
          displayName: session.user.user_metadata?.full_name || session.user.email || 'Utilisateur',
          profilePicture: session.user.user_metadata?.avatar_url || '/avatars/guest.jpg',
        });
      } else {
        // Check localStorage for guest or legacy users
        const storedUser = localStorage.getItem('auth-user');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      }
      setIsLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user);
        
        if (session?.user) {
          setSupabaseUser(session.user);
          const userData = {
            id: session.user.id,
            email: session.user.email,
            phone: session.user.phone,
            displayName: session.user.user_metadata?.full_name || session.user.email || 'Utilisateur',
            profilePicture: session.user.user_metadata?.avatar_url || '/avatars/guest.jpg',
          };
          setUser(userData);
          localStorage.setItem('auth-user', JSON.stringify(userData));
        } else {
          setSupabaseUser(null);
          // Keep guest mode if it was active
          const storedUser = localStorage.getItem('auth-user');
          if (storedUser) {
            const parsed = JSON.parse(storedUser);
            if (parsed.isGuest) {
              setUser(parsed);
            } else {
              setUser(null);
              localStorage.removeItem('auth-user');
            }
          } else {
            setUser(null);
          }
        }
        setIsLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const login = (userData: AuthUser) => {
    setUser(userData);
    localStorage.setItem('auth-user', JSON.stringify(userData));
  };

  const logout = async () => {
    if (supabaseUser) {
      await supabaseSignOut();
    }
    setUser(null);
    setSupabaseUser(null);
    localStorage.removeItem('auth-user');
  };

  const setGuestMode = () => {
    setUser(GUEST_USER);
    localStorage.setItem('auth-user', JSON.stringify(GUEST_USER));
  };

  const value = {
    user,
    supabaseUser,
    isAuthenticated: !!user && !user.isGuest && !!supabaseUser,
    isGuest: !!user?.isGuest,
    isLoading,
    login,
    logout,
    setGuestMode,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}