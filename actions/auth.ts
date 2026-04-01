"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { profilesDb } from "@/lib/db";

export async function signUp(formData: FormData) {
  const email = (formData.get("email") as string).trim();
  const password = formData.get("password") as string;
  const username = (formData.get("username") as string).trim();
  const full_name = (formData.get("full_name") as string).trim();
  const avatar_url = (formData.get("avatar_url") as string)?.trim() || null;

  if (!email || !password || !username || !full_name) {
    return { error: "All fields are required." };
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    if (error.message.includes("already registered")) {
      return { error: "This email is already registered. Please log in." };
    }
    return { error: "Could not create account. Please try again." };
  }

  // Auto sign-in after signup (requires email confirmation disabled in Supabase)
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
  if (signInError) {
    return { error: "Account created! Please check your email to confirm, then log in." };
  }

  if (data.user) {
    try {
      await profilesDb.upsert({
        id: data.user.id,
        username: username || email.split("@")[0],
        full_name: full_name || email.split("@")[0],
        avatar_url,
      });
    } catch {
      // Profile creation failed but auth succeeded — non-critical
    }
  }

  redirect("/");
}

export async function signIn(formData: FormData) {
  const email = (formData.get("email") as string).trim();
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: "Invalid email or password." };
  }

  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
