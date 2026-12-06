import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return NextResponse.redirect(new URL("/auth/sign-up?error=config", request.url), 303);
  }
  const form = await request.formData();
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");

  if (name.length > 100 || password.length < 8 || !email) {
    return NextResponse.redirect(
      new URL("/auth/sign-up?error=details", request.url),
      303,
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },
      emailRedirectTo: new URL("/auth/callback", request.url).toString(),
    },
  });

  if (error) {
    return NextResponse.redirect(
      new URL("/auth/sign-up?error=signup", request.url),
      303,
    );
  }

  if (data.session) {
    return NextResponse.redirect(new URL("/dashboard", request.url), 303);
  }

  return NextResponse.redirect(
    new URL("/auth/sign-up?checkEmail=1", request.url),
    303,
  );
}
