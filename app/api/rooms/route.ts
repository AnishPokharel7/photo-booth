import { NextRequest, NextResponse } from "next/server";
import { createRoom } from "@/lib/rooms-store";
import { createInvitationUrl } from "@/lib/url";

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
    const inviteLink = createInvitationUrl(inviteToken);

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
  } catch (error) {
    if (error instanceof Error && error.message.includes("Application base URL is not configured")) {
      return NextResponse.json({ error: "Server configuration error: Application URL not set" }, { status: 500 });
    }
    return NextResponse.json({ error: "Failed to create room" }, { status: 500 });
  }
}