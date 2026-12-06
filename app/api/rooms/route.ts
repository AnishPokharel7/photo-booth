import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { mode, displayName, coupleId } = await request.json();

    if (mode === "guest" && !displayName) {
      return NextResponse.json({ error: "Display name required for guest booth" }, { status: 400 });
    }

    const roomId = "room-" + Date.now();
    const inviteToken = "invite-" + Math.random().toString(36).substring(2, 15);
    const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/booth/${roomId}?token=${inviteToken}`;

    return NextResponse.json({
      room: {
        id: roomId,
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