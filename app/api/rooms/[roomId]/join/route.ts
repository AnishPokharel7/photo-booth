import { NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  const { roomId } = await params;
  const { displayName, token } = await request.json();

  if (!displayName) {
    return NextResponse.json({ error: "Display name required" }, { status: 400 });
  }

  return NextResponse.json({
    success: true,
    roomId,
    participant: {
      id: "participant-" + Date.now(),
      name: displayName,
      joinedAt: new Date().toISOString(),
    },
  });
}