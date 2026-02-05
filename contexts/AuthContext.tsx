import { supabase } from "@/lib/supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Session, User as SupabaseUser } from "@supabase/supabase-js";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";

// Complete OAuth flow in browser
WebBrowser.maybeCompleteAuthSession();

interface User {
  id: string;
  email: string;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  signInWithOAuth: (provider: "google" | "apple") => Promise<void>;
  signOut: () => Promise<void>;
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
  const router = useRouter();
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

  const signInWithOAuth = async (provider: "google" | "apple") => {
    try {
      // For React Native, use the app's deep link URL as redirect
      // This must match the redirect URL configured in Supabase dashboard
      const redirectUrl = "vibegen://auth/callback";

      // Add prompt=select_account to force account selection for both providers
      const options: {
        redirectTo: string;
        skipBrowserRedirect: boolean;
        queryParams?: { prompt?: string };
      } = {
        redirectTo: redirectUrl,
        skipBrowserRedirect: true,
        queryParams: { prompt: "select_account" },
      };

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options,
      });

      if (error) {
        console.error("OAuth configuration error:", error);
        throw new Error(error.message || "Failed to start OAuth flow");
      }

      if (!data.url) {
        throw new Error("Failed to get OAuth URL");
      }

      // Open OAuth URL in browser
      const result = await WebBrowser.openAuthSessionAsync(
        data.url,
        redirectUrl
      );

      if (result.type === "success") {
        // Parse the callback URL - Supabase redirects with tokens in URL fragment
        const url = new URL(result.url);
        
        // Extract tokens from URL fragment (hash) - Supabase uses hash for security
        const hashParams = new URLSearchParams(url.hash.substring(1));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");

        if (accessToken && refreshToken) {
          // Set the session with tokens
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (sessionError) {
            console.error("Session error:", sessionError);
            throw new Error(sessionError.message || "Failed to create session");
          }
        } else {
          // Try query params as fallback (some providers use query params)
          const queryAccessToken = url.searchParams.get("access_token");
          const queryRefreshToken = url.searchParams.get("refresh_token");

          if (queryAccessToken && queryRefreshToken) {
            const { error: sessionError } = await supabase.auth.setSession({
              access_token: queryAccessToken,
              refresh_token: queryRefreshToken,
            });

            if (sessionError) {
              console.error("Session error:", sessionError);
              throw new Error(sessionError.message || "Failed to create session");
            }
          } else {
            // If no tokens in URL, check if session was created automatically
            // This can happen if Supabase handles the callback server-side
            const { data: sessionData, error: sessionCheckError } = await supabase.auth.getSession();
            
            if (sessionCheckError) {
              console.error("Session check error:", sessionCheckError);
              throw new Error(sessionCheckError.message || "Failed to verify session");
            }
            
            if (!sessionData.session) {
              console.error("No tokens found in URL and no session created");
              throw new Error("Failed to extract tokens from callback URL. Please ensure 'vibegen://auth/callback' is configured as a redirect URL in your Supabase project settings.");
            }
          }
        }
      } else if (result.type === "cancel") {
        throw new Error("Sign in cancelled");
      } else {
        console.error("OAuth result type:", result.type);
        throw new Error(`Failed to complete sign in: ${result.type}`);
      }
    } catch (error: any) {
      console.error("OAuth sign in error:", error);
      // Provide more helpful error messages
      if (error?.message?.includes("internal server error") || error?.message?.includes("500")) {
        throw new Error("OAuth server error. Please check your Supabase OAuth configuration and ensure 'vibegen://auth/callback' is added as a redirect URL in your Supabase project settings.");
      }
      throw new Error(error?.message || "Failed to sign in. Please try again.");
    }
  };

  const deleteAccount = async () => {
    if (!user || !session) {
      throw new Error("No user session found");
    }

    try {
      const userId = user.id;

      const { error: rpcError } = await supabase.rpc("delete_own_account");

      if (rpcError) {
        if (__DEV__) {
          console.warn(
            "RPC function failed, using manual deletion:",
            rpcError.message
          );
        }

        const deletePromises = [
          supabase.from("saved_items").delete().eq("user_id", userId),
          supabase.from("search_history").delete().eq("user_id", userId),
          supabase.from("custom_categories").delete().eq("user_id", userId),
          supabase.from("custom_styles").delete().eq("user_id", userId),
        ];

        const results = await Promise.all(deletePromises);
        const errors = results.map((r) => r.error).filter((e) => e !== null);

        if (errors.length > 0) {
          throw new Error(errors[0]?.message || "Failed to delete user data");
        }
      }

      // Sign out to invalidate session
      // Note: auth.users record may still exist in Supabase dashboard
      // but account is effectively deleted (no data, can't log in)
      await supabase.auth.signOut();

      // Clean up local state
      setSession(undefined);
      setUser(null);
      await AsyncStorage.removeItem(USER_STORAGE_KEY);

      Alert.alert(
        "Account deleted",
        "Your account and all associated data have been deleted successfully."
      );
      // Navigate to index which will redirect to signin since user is deleted
      // Use setTimeout to ensure navigation happens after state update
      setTimeout(() => {
        try {
          router.replace("/");
        } catch (error) {
          // Navigation context might not be ready, but _layout.tsx will handle redirect
          if (__DEV__) {
            console.log("Navigation handled by layout");
          }
        }
      }, 100);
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


  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        signInWithOAuth,
        signOut,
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
