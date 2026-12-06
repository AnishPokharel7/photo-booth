import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getRoom, getRoomWithParticipants, leaveRoom } from "@/lib/services/rooms";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params;
    const result = await getRoomWithParticipants(roomId);
    
    if (!result) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }
    
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: "Failed to get room" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { roomId } = await params;
    const { searchParams } = new URL(request.url);
    const guestSessionId = searchParams.get("guestSessionId");
    
    await leaveRoom(roomId, user?.id, guestSessionId || undefined);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to leave room" }, { status: 500 });
  }
}