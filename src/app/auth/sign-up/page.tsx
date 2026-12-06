import Link from "next/link";
import { Suspense } from "react";
import { AuthNotice } from "@/app/auth/auth-notice";
import { PasswordField } from "@/app/auth/password-field";

export default function SignUpPage() {
  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="sign-up-heading">
        <Link className="auth-back" href="/">← SaveWise</Link>
        <div className="eyebrow eyebrow-muted">A fresh start</div>
        <h1 id="sign-up-heading">Make room for what matters.</h1>
        <p className="auth-intro">Create an account to start building a plan that fits your life.</p>
        <Suspense fallback={null}><AuthNotice mode="sign-up" /></Suspense>
        <form className="auth-form" action="/auth/sign-up/submit" method="post">
          <label>
            Name <span className="auth-optional">(optional)</span>
            <input autoComplete="name" maxLength={100} name="name" type="text" />
          </label>
          <label>
            Email address
            <input autoComplete="email" name="email" type="email" required />
          </label>
          <label>
            Password
            <PasswordField autoComplete="new-password" minLength={8} name="password" required />
            <small>Use at least 8 characters.</small>
          </label>
          <button className="button button-primary" type="submit">Create account</button>
        </form>
        <p className="auth-switch">Already have an account? <Link href="/auth/sign-in">Sign in</Link></p>
      </section>
    </main>
  );
}
