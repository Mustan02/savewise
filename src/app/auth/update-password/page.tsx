import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AuthNotice } from "@/app/auth/auth-notice";
import { PasswordField } from "@/app/auth/password-field";
import { createClient } from "@/lib/supabase/server";

async function PasswordUpdateContent() {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in?error=callback");
  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="update-heading">
        <Link className="auth-back" href="/auth/sign-in">← SaveWise</Link>
        <div className="eyebrow eyebrow-muted">Choose a new password</div>
        <h1 id="update-heading">You’re back in control.</h1>
        <p className="auth-intro">Set a new password for your SaveWise account.</p>
        <Suspense fallback={null}><AuthNotice mode="update" /></Suspense>
        <form className="auth-form" action="/auth/update-password/submit" method="post">
          <label>New password<PasswordField autoComplete="new-password" minLength={8} name="password" required /></label>
          <label>Confirm new password<PasswordField autoComplete="new-password" minLength={8} name="confirm_password" required /></label>
          <button className="button button-primary" type="submit">Update password</button>
        </form>
      </section>
    </main>
  );
}

export default function UpdatePasswordPage() {
  return <Suspense fallback={<main className="auth-page"><section className="auth-card"><h1>Checking your reset link…</h1></section></main>}><PasswordUpdateContent /></Suspense>;
}
