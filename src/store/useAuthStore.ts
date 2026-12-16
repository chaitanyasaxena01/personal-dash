"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthUser } from "@/types/expense";
import { STORAGE_KEYS } from "@/lib/constants";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { generateId } from "@/lib/utils-core";

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  cloudEnabled: boolean;
  lastSyncAt: string | null;
  setLoading: (v: boolean) => void;
  setUser: (user: AuthUser | null) => void;
  setLastSyncAt: (iso: string | null) => void;
  signInLocal: (email: string, name?: string) => void;
  signOutLocal: () => void;
  signInWithPassword: (
    email: string,
    password: string
  ) => Promise<{ error?: string }>;
  signUpWithPassword: (
    email: string,
    password: string
  ) => Promise<{ error?: string; requiresConfirmation?: boolean }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  initAuthListener: () => () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      loading: true,
      cloudEnabled: isSupabaseConfigured(),
      lastSyncAt: null,

      setLoading: (v) => set({ loading: v }),
      setUser: (user) => set({ user }),
      setLastSyncAt: (iso) => set({ lastSyncAt: iso }),

      signInLocal: (email, name) => {
        set({
          user: {
            id: generateId(),
            email,
            name: name ?? email.split("@")[0],
            provider: "local",
          },
          loading: false,
        });
      },

      signOutLocal: () => set({ user: null }),

      signInWithPassword: async (email, password) => {
        const supabase = getSupabaseBrowserClient();
        if (!supabase) {
          get().signInLocal(email);
          return {};
        }
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) return { error: error.message };
        if (data.user) {
          set({
            user: {
              id: data.user.id,
              email: data.user.email ?? email,
              name: data.user.user_metadata?.full_name,
              avatarUrl: data.user.user_metadata?.avatar_url,
              provider: "supabase",
            },
          });
        }
        return {};
      },

      signUpWithPassword: async (email, password) => {
        const supabase = getSupabaseBrowserClient();
        if (!supabase) {
          get().signInLocal(email);
          return {};
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) return { error: error.message };
        if (data.session && data.user) {
          set({
            user: {
              id: data.user.id,
              email: data.user.email ?? email,
              provider: "supabase",
            },
          });
          return {};
        }
        return { requiresConfirmation: true };
      },

      signInWithGoogle: async () => {
        const supabase = getSupabaseBrowserClient();
        if (!supabase) {
          return {
            error:
              "Google login needs Supabase. Add NEXT_PUBLIC_SUPABASE_URL and ANON_KEY, or use email demo login.",
          };
        }
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo:
              typeof window !== "undefined"
                ? `${window.location.origin}/auth/callback`
                : undefined,
          },
        });
        if (error) return { error: error.message };
        return {};
      },

      signOut: async () => {
        const supabase = getSupabaseBrowserClient();
        if (supabase) await supabase.auth.signOut();
        set({ user: null, lastSyncAt: null });
      },

      initAuthListener: () => {
        const supabase = getSupabaseBrowserClient();
        if (!supabase) {
          set({ loading: false, cloudEnabled: false });
          return () => {};
        }
        set({ cloudEnabled: true });
        void supabase.auth.getSession().then(({ data }) => {
          const session = data.session;
          if (session?.user) {
            set({
              user: {
                id: session.user.id,
                email: session.user.email ?? "",
                name: session.user.user_metadata?.full_name,
                avatarUrl: session.user.user_metadata?.avatar_url,
                provider: "supabase",
              },
              loading: false,
            });
          } else {
            set({ loading: false });
          }
        });

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
          if (session?.user) {
            set({
              user: {
                id: session.user.id,
                email: session.user.email ?? "",
                name: session.user.user_metadata?.full_name,
                avatarUrl: session.user.user_metadata?.avatar_url,
                provider: "supabase",
              },
              loading: false,
            });
          } else {
            set({ user: null, loading: false });
          }
        });

        return () => subscription.unsubscribe();
      },
    }),
    {
      name: STORAGE_KEYS.authLocal,
      skipHydration: true,
      partialize: (s) => ({
        user: s.user?.provider === "local" ? s.user : null,
        lastSyncAt: s.lastSyncAt,
      }),
    }
  )
);
