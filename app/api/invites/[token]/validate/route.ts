import { NextRequest, NextResponse } from "next/server";
import { findRoomByToken } from "@/lib/services/rooms";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    
    if (!token || token.length < 32) {
      return NextResponse.json({ error: "Invalid token" }, { status: 404 });
    }
    
    const result = await findRoomByToken(token);
    
    if (!result) {
      return NextResponse.json({ error: "Invalid token" }, { status: 404 });
    }
    
    if (result.room.status === "expired" || new Date(result.room.expires_at).getTime() <= Date.now()) {
      return NextResponse.json({ error: "Invitation expired" }, { status: 410 });
    }
    
    const activeParticipants = result.participants.filter(p => !p.left_at);
    if (activeParticipants.length >= 2) {
      return NextResponse.json({ error: "Booth is full" }, { status: 409 });
    }
    
    return NextResponse.json({
      roomId: result.room.id,
      creatorName: result.room.created_by_user_id || "Someone",
      status: "valid",
      isRegistered: !!result.room.couple_id,
    });
  } catch (error) {
    return NextResponse.json({ error: "Invalid token" }, { status: 404 });
  }
}