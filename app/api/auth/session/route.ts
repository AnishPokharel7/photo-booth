import { NextRequest, NextResponse } from "next/server";
import { getProfile, getCouple } from "@/lib/services/auth";

export async function GET(request: NextRequest) {
  const supabase = await (await import("@/lib/supabase/server")).createSupabaseServerClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return NextResponse.json({ user: null, couple: null });
  }

  const profile = await getProfile(user.id);
  if (!profile) {
    return NextResponse.json({ user: null, couple: null });
  }

  const couple = await getCouple(user.id);

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      display_name: profile.display_name,
      avatar_path: profile.avatar_path,
      created_at: profile.created_at,
      updated_at: profile.updated_at,
    },
    couple,
  });
}