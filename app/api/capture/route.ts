import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { broadcastCaptureStart } from "@/lib/services/realtime";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { roomId, targetTime, initiatorId } = await request.json();
    
    if (!roomId || !targetTime || !initiatorId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    
    // Verify user is participant in room
    const admin = getSupabaseAdmin();
    const { data: participant } = await admin
      .from("room_participants")
      .select("*")
      .eq("room_id", roomId)
      .eq("user_id", user.id)
      .is("left_at", null)
      .single();
    
    if (!participant) {
      // Check if user is guest
      const { data: guestParticipant } = await admin
        .from("room_participants")
        .select("*")
        .eq("room_id", roomId)
        .eq("guest_session_id", initiatorId)
        .is("left_at", null)
        .single();
      
      if (!guestParticipant) {
        return NextResponse.json({ error: "Not a participant in this room" }, { status: 403 });
      }
    }
    
    // Verify room is active
    const { data: room } = await admin
      .from("rooms")
      .select("*")
      .eq("id", roomId)
      .single();
    
    if (!room || room.status !== "active") {
      return NextResponse.json({ error: "Room not active" }, { status: 400 });
    }
    
    // Check both participants are ready
    const { data: participants } = await admin
      .from("room_participants")
      .select("*")
      .eq("room_id", roomId)
      .is("left_at", null);
    
    const activeParticipants = participants || [];
    if (activeParticipants.length < 2) {
      return NextResponse.json({ error: "Both participants must be present" }, { status: 400 });
    }
    
    // Broadcast capture start to all participants
    await broadcastCaptureStart(roomId, targetTime, initiatorId);
    
    // Create capture record
    const captureId = crypto.randomUUID();
    const { data: capture, error } = await admin
      .from("captures")
      .insert({
        id: captureId,
        room_id: roomId,
        initiator_id: initiatorId,
        target_time: new Date(targetTime).toISOString(),
        status: "countdown",
      })
      .select()
      .single();
    
    if (error) throw error;
    
    return NextResponse.json({ 
      capture,
      targetTime,
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to start capture" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const roomId = searchParams.get("roomId");
    
    if (!roomId) {
      return NextResponse.json({ error: "Room ID required" }, { status: 400 });
    }
    
    const admin = getSupabaseAdmin();
    const { data: capture } = await admin
      .from("captures")
      .select("*")
      .eq("room_id", roomId)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();
    
    if (!capture) {
      return NextResponse.json({ capture: null });
    }
    
    return NextResponse.json({ capture });
  } catch (error) {
    return NextResponse.json({ error: "Failed to get capture" }, { status: 500 });
  }
}