"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string }>({});

  const validateEmail = useCallback((value: string) => {
    if (!value) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address";
    return undefined;
  }, []);

  const handleEmailChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    const err = validateEmail(e.target.value);
    setFieldErrors(prev => ({ ...prev, email: err }));
    if (error) setError(null);
  }, [validateEmail, error]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const emailErr = validateEmail(email);
    if (emailErr) {
      setFieldErrors({ email: emailErr });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        if (res.status >= 500) {
          setError(data?.error ?? "Server error. Please try again later.");
        } else {
          setError(data?.error ?? "Something went wrong");
        }
        return;
      }

      setSuccess(true);
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
      <div className="w-full max-w-md animate-slide-up">
        {/* Brand header */}
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-3 mb-8" aria-label="Sales CRM Home">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-600 to-teal-600 flex items-center justify-center shadow-lg shadow-primary-600/25">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-3xl font-bold text-slate-900">Sales CRM</span>
          </Link>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Forgot password?</h1>
          <p className="mt-3 text-slate-600 text-lg">
            {success
              ? "Check your email for reset instructions"
              : "Enter your email and we'll send you a link to reset your password"}
          </p>
        </div>

        {/* Forgot password card */}
        <Card variant="elevated" padding="lg">
          <CardHeader
            title={success ? "Check your email" : "Reset your password"}
            subtitle={success
              ? "We've sent a password reset link to your email address"
              : "Enter your email address and we'll send you a link to reset your password"}
          />

          <CardContent className="space-y-6">
            {error && !success && (
              <div
                className="flex items-center gap-3 p-4 rounded-xl bg-error-50 border border-error-200 animate-slide-down"
                role="alert"
              >
                <svg className="w-5 h-5 text-error-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <p className="text-sm text-error-700">{error}</p>
              </div>
            )}

            {success && (
              <div
                className="flex items-center gap-3 p-4 rounded-xl bg-success-50 border border-success-200 animate-slide-down"
                role="status"
              >
                <svg className="w-5 h-5 text-success-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-success-800">Email sent!</p>
                  <p className="text-sm text-success-700">
                    If an account exists for that email, you'll receive a password reset link shortly.
                  </p>
                </div>
              </div>
            )}

            {!success && (
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <Input
                  label="Email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={handleEmailChange}
                  error={fieldErrors.email}
                  placeholder="you@company.com"
                  leftIcon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  }
                  disabled={loading}
                />

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={loading}
                >
                  Send reset link
                </Button>
              </form>
            )}

            <div className="text-center mt-6">
              <Link
                href="/login"
                className="text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
              >
                ← Back to sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}