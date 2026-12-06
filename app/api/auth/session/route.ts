import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const session = request.cookies.get("tb_session");
  if (!session) return NextResponse.json({ user: null, couple: null });

  const user = {
    id: "user-1",
    email: "demo@togetherbooth.com",
    display_name: "Alex",
    avatar_path: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  const couple = {
    id: "couple-1",
    partner_one_id: "user-1",
    partner_two_id: "user-2",
    anniversary_date: "2025-06-15",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  return NextResponse.json({ user, couple });
}