import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const password = String(form.get("password") ?? "");
  const confirmation = String(form.get("confirm_password") ?? "");
  if (password.length < 8 || password.length > 128 || password !== confirmation) {
    return NextResponse.redirect(new URL("/auth/update-password?error=details", request.url), 303);
  }
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.redirect(new URL("/auth/sign-in?error=callback", request.url), 303);
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return NextResponse.redirect(new URL("/auth/update-password?error=update", request.url), 303);
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/auth/sign-in?passwordUpdated=1", request.url), 303);
}
