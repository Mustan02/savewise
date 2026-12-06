import Link from "next/link";
import { Suspense } from "react";
import { AuthNotice } from "@/app/auth/auth-notice";

export default function ResetPasswordPage() {
  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="reset-heading">
        <Link className="auth-back" href="/auth/sign-in">← Back to sign in</Link>
        <div className="eyebrow eyebrow-muted">Account recovery</div>
        <h1 id="reset-heading">Reset your password.</h1>
        <p className="auth-intro">Enter your email and we’ll send a secure link to choose a new password.</p>
        <Suspense fallback={null}><AuthNotice mode="reset" /></Suspense>
        <form className="auth-form" action="/auth/reset-password/submit" method="post">
          <label>Email address<input autoComplete="email" name="email" type="email" required /></label>
          <button className="button button-primary" type="submit">Send reset link</button>
        </form>
      </section>
    </main>
  );
}
