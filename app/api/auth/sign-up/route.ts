import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { email, password, displayName } = await request.json();

    if (!email || !password || !displayName) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    if (email === "demo@togetherbooth.com") {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }

    return NextResponse.json({
      user: {
        id: "user-" + Date.now(),
        email,
        display_name: displayName,
        avatar_path: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json({ error: "Sign up failed" }, { status: 500 });
  }
}