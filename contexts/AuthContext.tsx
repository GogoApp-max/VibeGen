import { supabase } from "@/lib/supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Session, User as SupabaseUser } from "@supabase/supabase-js";
import { router } from "expo-router";
import { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";

interface User {
  id: string;
  email: string;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  session: Session | undefined;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = "@vibefinder_user";

const mapSupabaseUser = (supabaseUser: SupabaseUser): User => {
  return {
    id: supabaseUser.id,
    email: supabaseUser.email || "",
    name: supabaseUser.user_metadata?.name || supabaseUser.email?.split("@")[0],
  };
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [session, setSession] = useState<Session | undefined>(undefined);

  useEffect(() => {
    // Initialize auth state
    const initializeAuth = async () => {
      try {
        // Get the current session (Supabase will restore from AsyncStorage)
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) {
          console.error("Error getting session:", error);
          setIsLoading(false);
          return;
        }

        if (session?.user) {
          const mappedUser = mapSupabaseUser(session.user);
          setSession(session);
          setUser(mappedUser);
          await AsyncStorage.setItem(
            USER_STORAGE_KEY,
            JSON.stringify(mappedUser)
          );
        } else {
          setSession(undefined);
          setUser(null);
        }
      } catch (error) {
        console.error("Error initializing auth:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth changes (sign in, sign out, token refresh, etc.)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session || undefined);

      if (session?.user) {
        const mappedUser = mapSupabaseUser(session.user);
        setUser(mappedUser);
        await AsyncStorage.setItem(
          USER_STORAGE_KEY,
          JSON.stringify(mappedUser)
        );
      } else {
        setUser(null);
        await AsyncStorage.removeItem(USER_STORAGE_KEY);
      }

      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new Error(error.message);
    }

    if (data.session) {
      setSession(data.session);
    }

    if (data.user) {
      const mappedUser = mapSupabaseUser(data.user);
      setUser(mappedUser);
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(mappedUser));
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    const { data, error } = await supabase.auth.signUp({
      email: email,
      password: password,
      options: {
        data: {
          name: name,
        },
        emailRedirectTo: undefined, // No redirect URL needed for mobile
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    // Don't automatically log in after signup
    // User needs to sign in manually after account creation
    // This allows for email confirmation flow if enabled
    // and gives users control over when they sign in
  };

  const deleteAccount = async () => {
    if (!user || !session) {
      throw new Error("No user session found");
    }

    try {
      // Call the database function to delete the user account
      // This function deletes all user data and the auth user record
      const { error } = await supabase.rpc("delete_user_account");

      if (error) {
        throw new Error(error.message);
      }

      // Clean up local state
      setSession(undefined);
      setUser(null);
      await AsyncStorage.removeItem(USER_STORAGE_KEY);

      Alert.alert(
        "Account deleted",
        "Your account has been deleted successfully."
      );
      router.push("/signin");
    } catch (error: any) {
      const errorMessage =
        error?.message || "Failed to delete account. Please try again.";
      Alert.alert("Error", errorMessage);
      throw new Error(errorMessage);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(undefined);
    setUser(null);
    await AsyncStorage.removeItem(USER_STORAGE_KEY);
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: undefined, // For mobile apps, email will contain instructions
    });

    if (error) {
      throw new Error(error.message);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        signIn,
        signUp,
        signOut,
        resetPassword,
        session,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
