import { NextRequest, NextResponse } from "next/server";
import { joinRoom } from "@/lib/rooms-store";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  const { roomId } = await params;
  const { displayName, token } = await request.json();

  if (!displayName) {
    return NextResponse.json({ error: "Display name required" }, { status: 400 });
  }

  const result = joinRoom(roomId, token, displayName);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    success: true,
    roomId,
    participant: result.participant,
  });
}