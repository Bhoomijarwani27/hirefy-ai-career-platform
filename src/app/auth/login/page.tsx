"use client";

import { Suspense, useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import AuthPanel from "@/components/auth/AuthPanel";
import SocialLogin from "@/components/auth/social-login";
import { ThemeToggle } from "@/components/theme-toggle";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/schemas/loginSchema";
import { z } from "zod";
import { clearOAuthRoleStorage } from "@/components/auth/oauth-role-picker";
import { authClient } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/auth-utils";
import { useRouter, useSearchParams } from "next/navigation";

function oauthLoginErrorMessage(code: string | null) {
  if (code === "account-not-linked") {
    return "This Google or GitHub account is not linked to a Hirefy login. Sign in with email, or create an account on the register page.";
  }
  if (code === "account-exists") {
    return "An account with this email already exists. Please sign in instead.";
  }
  return "";
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const oauthError = searchParams.get("oauthError");
  const [error, setError] = useState(oauthLoginErrorMessage(oauthError));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!oauthError) return;
    clearOAuthRoleStorage();
    window.history.replaceState({}, "", "/auth/login");
  }, [oauthError]);

const onSubmit = async (data: z.infer<typeof loginSchema>) => {
  setLoading(true);
  setError("");

  try {
    const res = await authClient.signIn.email({
      email: data.email,
      password: data.password,
    });

    if (res.error) {
      const errorCode = (
        (res.error as { code?: string }).code || ""
      ).toUpperCase();
      const errorMessage = res.error.message || "";

      if (
        errorCode === "EMAIL_NOT_VERIFIED" ||
        /verify your email|email not verified/i.test(errorMessage)
      ) {
        // Auto-trigger OTP and redirect
        await authClient.emailOtp.sendVerificationOtp({
          email: data.email,
          type: "email-verification",
        });
        router.push(`/auth/verify-email?email=${encodeURIComponent(data.email)}`);
        return;
      }
      setError(errorMessage || "Invalid email or password");
      setLoading(false);
      return;
    }

    const user = res.data?.user as { role?: string } | undefined;
    window.location.assign(getDashboardPath(user?.role));
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Sign-in failed. Please try again."
    );
    setLoading(false);
  }
};

  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<z.infer<typeof loginSchema>>({
  resolver: zodResolver(loginSchema),
  mode: "onChange",
  defaultValues: {
    email: "",
    password: "",
  },
});

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Left side */}
      <AuthPanel
        badge="AI-powered career platform"
        title={
          <>
            Welcome back.
            <br />
            Keep moving forward.
          </>
        }
        description="Continue your journey with Hirefy and discover your next opportunity."
        features={[
          "AI-powered resume analysis",
          "Personalized job matching",
          "Build and manage your resume",
        ]}
      />

      {/* Right side */}
      <section className="relative flex min-h-screen w-full flex-1 items-start bg-background px-5 py-10 text-foreground sm:px-8 sm:py-12 lg:px-12 lg:py-14">
        {/* Theme Toggle */}
        <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
          <ThemeToggle />
        </div>

        {/* Content */}
        <div className="w-full">
          <div className="w-full max-w-xl">
            {/* Heading */}
            <div className="mb-8">
              <span className="inline-flex items-center rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground sm:text-sm">
                Welcome back
              </span>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Sign in to Hirefy
              </h1>

              <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
                Sign in to continue your career journey.
              </p>
            </div>

            {/* OAuth */}
            <SocialLogin mode="login" />
            {error && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </p>
            )}

           <form noValidate onSubmit={form.handleSubmit(onSubmit)}> 

            {/* Email */}
            <div className="mt-6">
              <label
                htmlFor="email"
                className="text-sm font-medium text-foreground"
              >
                Email
              </label>

              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                {...form.register("email")}
                autoComplete="email"
                className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
              />
              <p className="mt-1.5 text-sm text-destructive">
                {form.formState.errors.email?.message}
              </p>
            </div>

            {/* Password */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-foreground"
                >
                  Password
                </label>

                <a
                  href="/auth/forgot-password"
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Forgot password?
                </a>
              </div>

              <div className="relative mt-2">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  {...form.register("password")}
                  autoComplete="current-password"
                  className="h-11 w-full rounded-md border border-input bg-background px-3 pr-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                />
                <p className="mt-1.5 text-sm text-destructive">
                {form.formState.errors.password?.message}
                 </p>

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Sign in */}
            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
              <span aria-hidden="true">→</span>
            </button>
            </form>

            {/* Register link */}
            <p className="mt-5 text-center text-sm text-muted-foreground">
              Don't have an account?{" "}
              <a
                href="/auth/register"
                className="font-medium text-primary hover:underline"
              >
                Create one
              </a>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-background">
          <p className="text-muted-foreground">Loading...</p>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}