import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  if (!token || token.length < 10) {
    return NextResponse.json({ error: "Invalid token" }, { status: 404 });
  }

  if (token === "expired-token") {
    return NextResponse.json({ error: "Invitation expired" }, { status: 410 });
  }

  if (token === "full-token") {
    return NextResponse.json({ error: "Booth is full" }, { status: 409 });
  }

  if (token === "joined-token") {
    return NextResponse.json({ error: "Already joined" }, { status: 409 });
  }

  return NextResponse.json({
    roomId: "room-1",
    creatorName: "Alex",
    status: "valid",
    isRegistered: true,
  });
}