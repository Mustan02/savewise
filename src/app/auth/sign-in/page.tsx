import Link from "next/link";
import { Suspense } from "react";
import { AuthNotice } from "@/app/auth/auth-notice";
import { PasswordField } from "@/app/auth/password-field";

export default function SignInPage() {
  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="sign-in-heading">
        <Link className="auth-back" href="/">← SaveWise</Link>
        <div className="eyebrow eyebrow-muted">Welcome back</div>
        <h1 id="sign-in-heading">Sign in to your plan.</h1>
        <p className="auth-intro">Your money picture is right where you left it.</p>
        <Suspense fallback={null}><AuthNotice mode="sign-in" /></Suspense>
        <form className="auth-form" action="/auth/sign-in/submit" method="post">
          <label>
            Email address
            <input autoComplete="email" name="email" type="email" required />
          </label>
          <label>
            Password
            <PasswordField autoComplete="current-password" name="password" required />
          </label>
          <button className="button button-primary" type="submit">Sign in</button>
        </form>
        <p className="auth-switch">New to SaveWise? <Link href="/auth/sign-up">Create an account</Link></p>
        <p className="auth-switch"><Link href="/auth/reset-password">Forgot your password?</Link></p>
      </section>
    </main>
  );
}
