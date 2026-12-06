import { NextRequest, NextResponse } from "next/server";
import { createRoom } from "@/lib/services/rooms";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();

    const { mode, displayName, coupleId } = await request.json();

    if (mode === "guest" && !displayName) {
      return NextResponse.json({ error: "Display name required for guest booth" }, { status: 400 });
    }

    const result = await createRoom({
      mode,
      displayName,
      coupleId,
      userId: user?.id,
    });

    return NextResponse.json({
      room: {
        id: result.room.id,
        inviteLink: result.token,
        inviteToken: result.token,
        mode,
        displayName,
        coupleId,
        status: "waiting",
        expiresAt: result.room.expires_at,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Application base URL is not configured")) {
      return NextResponse.json({ error: "Server configuration error: Application URL not set" }, { status: 500 });
    }
    return NextResponse.json({ error: "Failed to create room" }, { status: 500 });
  }
}