import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    if (email === "demo@togetherbooth.com" && password === "demo123456") {
      const response = NextResponse.json({
        user: {
          id: "user-1",
          email: "demo@togetherbooth.com",
          display_name: "Alex",
          avatar_path: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        couple: {
          id: "couple-1",
          partner_one_id: "user-1",
          partner_two_id: "user-2",
          anniversary_date: "2025-06-15",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      });
      response.cookies.set("tb_session", "demo-session", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
      return response;
    }

    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  } catch {
    return NextResponse.json({ error: "Sign in failed" }, { status: 500 });
  }
}