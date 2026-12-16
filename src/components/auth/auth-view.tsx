"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Cloud, UserRound } from "lucide-react";
import { authSchema, type AuthSchema } from "@/lib/validations";
import { useAuthStore } from "@/store/useAuthStore";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function AuthView() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const cloud = isSupabaseConfigured();
  const signInWithPassword = useAuthStore((s) => s.signInWithPassword);
  const signUpWithPassword = useAuthStore((s) => s.signUpWithPassword);
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle);
  const signInLocal = useAuthStore((s) => s.signInLocal);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AuthSchema>({
    resolver: zodResolver(authSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: AuthSchema) => {
    setError(null);
    setInfo(null);
    const result =
      mode === "signin"
        ? await signInWithPassword(values.email, values.password)
        : await signUpWithPassword(values.email, values.password);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (mode === "signup" && "requiresConfirmation" in result && result.requiresConfirmation) {
      setInfo("Check your email to confirm your account before signing in.");
      return;
    }
    router.push("/");
  };

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 py-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {cloud
            ? "Sign in with Supabase for cloud sync across devices"
            : "Local demo auth — add Supabase env vars for real cloud auth"}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            {cloud ? (
              <>
                <Cloud className="h-4 w-4 text-primary" /> Cloud account
              </>
            ) : (
              <>
                <UserRound className="h-4 w-4 text-primary" /> Local account
              </>
            )}
          </CardTitle>
          <CardDescription>
            {mode === "signin" ? "Sign in to continue" : "Create an account"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete={
                  mode === "signin" ? "current-password" : "new-password"
                }
                placeholder="••••••••"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            {info && <p className="text-sm text-primary">{info}</p>}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {mode === "signin" ? "Sign in" : "Sign up"}
            </Button>
          </form>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">or</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={async () => {
              setError(null);
              const r = await signInWithGoogle();
              if (r.error) setError(r.error);
            }}
          >
            Continue with Google
          </Button>

          {!cloud && (
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={() => {
                signInLocal("demo@personaldash.app", "Demo User");
                router.push("/");
              }}
            >
              Continue as demo user
            </Button>
          )}

          <p className="text-center text-sm text-muted-foreground">
            {mode === "signin" ? (
              <>
                No account?{" "}
                <button
                  type="button"
                  className="font-medium text-primary hover:underline"
                  onClick={() => setMode("signup")}
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Have an account?{" "}
                <button
                  type="button"
                  className="font-medium text-primary hover:underline"
                  onClick={() => setMode("signin")}
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </CardContent>
      </Card>

      <p className="text-center text-sm">
        <Link href="/" className="text-muted-foreground hover:text-foreground">
          ← Back to dashboard (guest mode works offline)
        </Link>
      </p>
    </div>
  );
}
