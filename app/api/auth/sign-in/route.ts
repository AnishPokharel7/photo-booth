import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getProfile, getCouple } from "@/lib/services/auth";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }

    let couple = null;
    if (data.user) {
      const profile = await getProfile(data.user.id);
      if (profile) {
        const coupleData = await getCouple(data.user.id);
        couple = coupleData;
      }
    }

    const response = NextResponse.json({
      user: data.user,
      couple,
    });

    // Set session cookie
    if (data.session) {
      response.cookies.set("sb_session", data.session.access_token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return response;
  } catch (error) {
    return NextResponse.json({ error: "Sign in failed" }, { status: 500 });
  }
}