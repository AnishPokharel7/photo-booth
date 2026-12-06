import { NextRequest, NextResponse } from "next/server";
import { findRoomByToken } from "@/lib/rooms-store";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  if (!token || token.length < 32) {
    return NextResponse.json({ error: "Invalid token" }, { status: 404 });
  }
  const room = findRoomByToken(token);
  if (!room) return NextResponse.json({ error: "Invalid token" }, { status: 404 });
  if (room.status === "expired" || new Date(room.expiresAt).getTime() <= Date.now()) {
    return NextResponse.json({ error: "Invitation expired" }, { status: 410 });
  }
  if (room.participants.filter((participant) => !participant.leftAt).length >= 2) {
    return NextResponse.json({ error: "Booth is full" }, { status: 409 });
  }

  return NextResponse.json({
    roomId: room.id,
    creatorName: room.creatorName,
    status: "valid",
    isRegistered: room.mode === "registered",
  });
}