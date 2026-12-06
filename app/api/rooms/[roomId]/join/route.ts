import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { joinRoom } from "@/lib/services/rooms";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { roomId } = await params;
    const { displayName, token } = await request.json();

    if (!displayName) {
      return NextResponse.json({ error: "Display name required" }, { status: 400 });
    }

    const result = await joinRoom(roomId, token, displayName, user?.id);
    
    return NextResponse.json({
      success: true,
      roomId,
      participant: result.participant,
      room: result.room,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes("Invalid invitation")) {
        return NextResponse.json({ error: "Invalid invitation" }, { status: 404 });
      }
      if (error.message.includes("expired")) {
        return NextResponse.json({ error: "Invitation expired" }, { status: 410 });
      }
      if (error.message.includes("full")) {
        return NextResponse.json({ error: "Booth is full" }, { status: 409 });
      }
      if (error.message.includes("not available")) {
        return NextResponse.json({ error: "Room is not available" }, { status: 400 });
      }
    }
    return NextResponse.json({ error: "Failed to join room" }, { status: 500 });
  }
}