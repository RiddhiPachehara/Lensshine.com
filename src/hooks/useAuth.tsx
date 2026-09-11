import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, SUPABASE_URL, isPlaceholderSupabaseUrl } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface UserProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  is_admin: boolean | null;
  created_at?: string | null;
}

export interface AuthResponse {
  error: any | null;
  errorMessage?: string;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  authModalMode: 'signin' | 'signup';
  openAuthModal: (mode?: 'signin' | 'signup') => void;
  closeAuthModal: () => void;
  signIn: (email: string, password: string) => Promise<AuthResponse>;
  signUp: (email: string, password: string, fullName?: string) => Promise<AuthResponse>;
  signOut: () => Promise<void>;
  updateProfile: (updates: { full_name?: string; avatar_url?: string }) => Promise<{ error?: any }>;
  reloadProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Diagnostic helper to produce actionable error messages for users and developers
const formatAuthError = (error: any, action: 'signin' | 'signup'): string => {
  const rawMsg = error?.message || '';
  const isNetworkOrDnsError = 
    rawMsg.includes('Failed to fetch') ||
    rawMsg.includes('NetworkError') ||
    rawMsg.includes('ERR_NAME_NOT_RESOLVED') ||
    error?.name === 'AuthRetryableFetchError' ||
    rawMsg.includes('fetch failed');

  if (isNetworkOrDnsError) {
    if (isPlaceholderSupabaseUrl(SUPABASE_URL)) {
      return `Cannot reach Supabase host (${SUPABASE_URL}). The configured domain is an expired sandbox project that does not resolve in DNS (ERR_NAME_NOT_RESOLVED). Please update VITE_SUPABASE_URL in your .env file with your active Supabase project URL and restart the dev server.`;
    }
    return `Cannot connect to Supabase at ${SUPABASE_URL}. The hostname could not be resolved (ERR_NAME_NOT_RESOLVED). Please verify that VITE_SUPABASE_URL in .env is set to an active, valid Supabase project URL and restart the dev server.`;
  }

  if (rawMsg.includes('Invalid login credentials')) {
    return 'Invalid email or password. Please verify your credentials and try again.';
  }
  if (rawMsg.includes('User already registered')) {
    return 'An account with this email address already exists. Please sign in instead.';
  }
  if (rawMsg.includes('Password should be at least 6 characters')) {
    return 'Password must be at least 6 characters long.';
  }

  return rawMsg || (action === 'signup' ? 'Failed to create account. Please try again.' : 'Failed to sign in. Please try again.');
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');
  const { toast } = useToast();

  const fetchProfile = useCallback(async (currentUser: User) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUser.id)
        .maybeSingle();

      if (!error && data) {
        setProfile({
          id: data.id,
          full_name: data.full_name || currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0] || 'User',
          avatar_url: data.avatar_url || currentUser.user_metadata?.avatar_url || null,
          is_admin: data.is_admin ?? false,
          created_at: data.created_at || currentUser.created_at
        });
      } else {
        // Fallback to user auth metadata if profiles row does not exist yet
        setProfile({
          id: currentUser.id,
          full_name: currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0] || 'User',
          avatar_url: currentUser.user_metadata?.avatar_url || null,
          is_admin: false,
          created_at: currentUser.created_at
        });
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
      setProfile({
        id: currentUser.id,
        full_name: currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0] || 'User',
        avatar_url: currentUser.user_metadata?.avatar_url || null,
        is_admin: false,
        created_at: currentUser.created_at
      });
    }
  }, []);

  useEffect(() => {
    // Initial active session check
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setUser(session.user);
          await fetchProfile(session.user);
        } else {
          setUser(null);
          setProfile(null);
        }
      } catch (err) {
        console.warn('Auth session check notice:', err);
        setUser(null);
        setProfile(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkSession();

    // Subscribe to auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser(session.user);
        await fetchProfile(session.user);
      } else {
        setUser(null);
        setProfile(null);
      }
      setIsLoading(false);
    });

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const openAuthModal = (mode: 'signin' | 'signup' = 'signin') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const signIn = async (email: string, password: string): Promise<AuthResponse> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (error) {
        throw error;
      }

      if (data.user) {
        setUser(data.user);
        await fetchProfile(data.user);
        closeAuthModal();
        toast({
          title: "Signed In Successfully",
          description: `Welcome back, ${data.user.user_metadata?.full_name || data.user.email}!`
        });
      }

      return { error: null };
    } catch (error: any) {
      console.error('Sign in error:', error);
      const errorMessage = formatAuthError(error, 'signin');

      toast({
        title: "Sign In Failed",
        description: errorMessage,
        variant: "destructive"
      });
      return { error, errorMessage };
    }
  };

  const signUp = async (email: string, password: string, fullName?: string): Promise<AuthResponse> => {
    try {
      const trimmedEmail = email.trim();
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            full_name: fullName?.trim() || trimmedEmail.split('@')[0]
          }
        }
      });

      if (error) {
        throw error;
      }

      if (data.user) {
        // Insert into profiles table if possible
        try {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            full_name: fullName?.trim() || trimmedEmail.split('@')[0],
            is_admin: false,
            created_at: new Date().toISOString()
          });
        } catch (dbErr) {
          console.warn('Profile table insert notice:', dbErr);
        }

        setUser(data.user);
        await fetchProfile(data.user);
        closeAuthModal();
        toast({
          title: "Account Created",
          description: "Your account has been registered successfully!"
        });
      }

      return { error: null };
    } catch (error: any) {
      console.error('Sign up error:', error);
      const errorMessage = formatAuthError(error, 'signup');

      toast({
        title: "Registration Failed",
        description: errorMessage,
        variant: "destructive"
      });
      return { error, errorMessage };
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('Sign out error:', err);
    } finally {
      setUser(null);
      setProfile(null);
      toast({
        title: "Signed Out",
        description: "You have been successfully signed out."
      });
    }
  };

  const updateProfile = async (updates: { full_name?: string; avatar_url?: string }) => {
    if (!user) {
      return { error: new Error('User not authenticated') };
    }

    try {
      const nextFullName = updates.full_name !== undefined ? updates.full_name.trim() : profile?.full_name || '';
      const nextAvatarUrl = updates.avatar_url !== undefined ? updates.avatar_url.trim() : profile?.avatar_url || null;

      // Update Supabase auth user metadata
      const { error: authErr } = await supabase.auth.updateUser({
        data: {
          full_name: nextFullName,
          avatar_url: nextAvatarUrl
        }
      });

      if (authErr) {
        console.warn('Supabase auth metadata update notice:', authErr);
      }

      // Update Supabase profiles table
      const { error: dbErr } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          full_name: nextFullName,
          avatar_url: nextAvatarUrl,
          created_at: profile?.created_at || new Date().toISOString()
        });

      if (dbErr) {
        console.warn('Supabase profile table upsert notice:', dbErr);
      }

      // Update local state immediately
      setProfile(prev => prev ? {
        ...prev,
        full_name: nextFullName,
        avatar_url: nextAvatarUrl
      } : {
        id: user.id,
        full_name: nextFullName,
        avatar_url: nextAvatarUrl,
        is_admin: false,
        created_at: user.created_at
      });

      toast({
        title: "Profile Updated",
        description: "Your profile information has been saved."
      });

      return { error: null };
    } catch (error: any) {
      console.error('Update profile error:', error);
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update profile details.",
        variant: "destructive"
      });
      return { error };
    }
  };

  const reloadProfile = async () => {
    if (user) {
      await fetchProfile(user);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isLoading,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        signIn,
        signUp,
        signOut,
        updateProfile,
        reloadProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
