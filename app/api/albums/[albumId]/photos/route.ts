import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ albumId: string }> }
) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { albumId } = await params;
    const { photoId } = await request.json();
    
    if (!photoId) {
      return NextResponse.json({ error: "Photo ID required" }, { status: 400 });
    }
    
    // Verify album exists and user is authorized
    const admin: SupabaseClient<Database> = getSupabaseAdmin();
    const { data: album } = await admin
      .from("albums")
      .select("*")
      .eq("id", albumId)
      .single();
    
    if (!album) {
      return NextResponse.json({ error: "Album not found" }, { status: 404 });
    }
    
    const { data: couple } = await admin
      .from("couples")
      .select("*")
      .eq("id", album.couple_id)
      .single();
    
    if (!couple || (couple.partner_one_id !== user.id && couple.partner_two_id !== user.id)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    
    // Verify photo exists and belongs to same couple
    const { data: photo } = await admin
      .from("photos")
      .select("*")
      .eq("id", photoId)
      .single();
    
    if (!photo || photo.couple_id !== album.couple_id) {
      return NextResponse.json({ error: "Photo not found or not in same couple" }, { status: 404 });
    }
    
    // Add photo to album
    const { data: albumPhoto, error } = await admin
      .from("album_photos")
      .insert({ album_id: albumId, photo_id: photoId })
      .select()
      .single();
    
    if (error) {
      if (error.code === "23505") { // Unique violation
        return NextResponse.json({ error: "Photo already in album" }, { status: 409 });
      }
      throw error;
    }
    
    return NextResponse.json({ albumPhoto });
  } catch (error) {
    return NextResponse.json({ error: "Failed to add photo to album" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ albumId: string }> }
) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { albumId } = await params;
    const { searchParams } = new URL(request.url);
    const photoId = searchParams.get("photoId");
    
    if (!photoId) {
      return NextResponse.json({ error: "Photo ID required" }, { status: 400 });
    }
    
    // Verify authorization
    const admin = getSupabaseAdmin();
    const { data: album } = await admin
      .from("albums")
      .select("*")
      .eq("id", albumId)
      .single();
    
    if (!album) {
      return NextResponse.json({ error: "Album not found" }, { status: 404 });
    }
    
    const { data: couple } = await admin
      .from("couples")
      .select("*")
      .eq("id", album.couple_id)
      .single();
    
    if (!couple || (couple.partner_one_id !== user.id && couple.partner_two_id !== user.id)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    
    const { error } = await admin
      .from("album_photos")
      .delete()
      .eq("album_id", albumId)
      .eq("photo_id", photoId);
    
    if (error) throw error;
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to remove photo from album" }, { status: 500 });
  }
}