"use client";

import { useSearchParams } from "next/navigation";

export function AuthNotice({ mode }: { mode: "sign-in" | "sign-up" | "reset" | "update" }) {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  if (mode === "reset" && searchParams.has("sent")) return <p className="auth-message auth-success" role="status">If an account uses that email, a password reset link is on its way.</p>;
  if (mode === "reset" && error) return <p className="auth-message auth-error" role="alert">{error === "config" ? "SaveWise is not connected to Supabase yet. Add the project URL and publishable key, then restart the server." : error === "email" ? "Enter a valid email address." : "We couldn’t send a reset link. Please try again later."}</p>;
  if (mode === "update" && error) return <p className="auth-message auth-error" role="alert">{error === "details" ? "Passwords must match and contain at least 8 characters." : "We couldn’t update your password. Request a new reset link and try again."}</p>;

  if (mode === "sign-in" && error) {
    return (
      <p className="auth-message auth-error" role="alert">
        {error === "config"
          ? "SaveWise is not connected to Supabase yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, then restart the local server."
          : error === "callback"
          ? "That sign-in link expired. Please sign in again."
          : "We couldn't sign you in. If you just created your account, confirm your email first. Otherwise check your email and password and try again."}
      </p>
    );
  }

  if (mode === "sign-in" && searchParams.has("passwordUpdated")) return <p className="auth-message auth-success" role="status">Your password has been updated. Sign in with your new password.</p>;

  if (mode === "sign-up" && searchParams.has("checkEmail")) {
    return (
      <p className="auth-message auth-success" role="status">
        Check your inbox for a confirmation link to finish creating your account.
      </p>
    );
  }

  if (mode === "sign-up" && error) {
    return (
      <p className="auth-message auth-error" role="alert">
        {error === "config"
          ? "SaveWise is not connected to Supabase yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, then restart the local server."
          : error === "details"
          ? "Enter an email address, a name under 100 characters, and a password with at least 8 characters."
          : "We couldn't create your account with those details. Please check them and try again."}
      </p>
    );
  }

  return null;
}
