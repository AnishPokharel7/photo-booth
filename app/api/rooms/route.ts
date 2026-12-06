import { NextRequest, NextResponse } from "next/server";
import { createRoom } from "@/lib/rooms-store";

export async function POST(request: NextRequest) {
  try {
    const { mode, displayName, coupleId } = await request.json();

    if (mode === "guest" && !displayName) {
      return NextResponse.json({ error: "Display name required for guest booth" }, { status: 400 });
    }

    const { room, token: inviteToken } = createRoom({
      mode,
      displayName,
      coupleId,
    });
    const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/invite/${inviteToken}`;

    return NextResponse.json({
      room: {
        id: room.id,
        inviteLink,
        inviteToken,
        mode,
        displayName,
        coupleId,
        status: "waiting",
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to create room" }, { status: 500 });
  }
}