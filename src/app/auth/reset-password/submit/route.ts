import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const email = String((await request.formData()).get("email") ?? "").trim();
  if (!email || email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.redirect(new URL("/auth/reset-password?error=email", request.url), 303);
  }
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return NextResponse.redirect(new URL("/auth/reset-password?error=config", request.url), 303);
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: new URL("/auth/callback?next=/auth/update-password", request.url).toString(),
  });
  return NextResponse.redirect(new URL(error ? "/auth/reset-password?error=send" : "/auth/reset-password?sent=1", request.url), 303);
}
