import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { coupleId, title, description } = await request.json();
    
    if (!coupleId || !title) {
      return NextResponse.json({ error: "Couple ID and title required" }, { status: 400 });
    }
    
    // Verify user is part of the couple
    const admin = getSupabaseAdmin();
    const { data: couple } = await admin
      .from("couples")
      .select("*")
      .eq("id", coupleId)
      .single();
    
    if (!couple || (couple.partner_one_id !== user.id && couple.partner_two_id !== user.id)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    
    const { data: album, error } = await admin
      .from("albums")
      .insert({
        couple_id: coupleId,
        title: title.trim(),
        description: description?.trim() || null,
        created_by_user_id: user.id,
      })
      .select()
      .single();
    
    if (error) throw error;
    
    return NextResponse.json({ album });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create album" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const coupleId = searchParams.get("coupleId");
    const albumId = searchParams.get("albumId");
    
    if (albumId) {
      // Get specific album with photos
      const admin = getSupabaseAdmin();
      const { data: album } = await admin
        .from("albums")
        .select("*")
        .eq("id", albumId)
        .single();
      
      if (!album) {
        return NextResponse.json({ error: "Album not found" }, { status: 404 });
      }
      
      // Verify authorization
      const { data: couple } = await admin
        .from("couples")
        .select("*")
        .eq("id", album.couple_id)
        .single();
      
      if (!couple || (couple.partner_one_id !== user.id && couple.partner_two_id !== user.id)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
      
      // Get photos in album
      const { data: albumPhotos } = await admin
        .from("album_photos")
        .select(`
          photo:photos(*)
        `)
        .eq("album_id", albumId)
        .order("added_at", { ascending: false });
      
      // Generate signed URLs
      const photosWithUrls = await Promise.all(
        (albumPhotos || []).map(async (ap) => {
          const photo = ap.photo;
          if (!photo || !photo.storage_path) return null;
          const { data: signedUrlData } = await admin.storage
            .from("photos")
            .createSignedUrl(photo.storage_path, 3600);
          return { ...photo, url: signedUrlData?.signedUrl };
        })
      );
      
      return NextResponse.json({ 
        album, 
        photos: photosWithUrls.filter(Boolean),
      });
    }
    
    if (!coupleId) {
      return NextResponse.json({ error: "Couple ID required" }, { status: 400 });
    }
    
    // Verify user is part of the couple
    const admin = getSupabaseAdmin();
    const { data: couple } = await admin
      .from("couples")
      .select("*")
      .eq("id", coupleId)
      .single();
    
    if (!couple || (couple.partner_one_id !== user.id && couple.partner_two_id !== user.id)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    
    const { data: albums, error } = await supabase
      .from("albums")
      .select("*")
      .eq("couple_id", coupleId)
      .order("created_at", { ascending: false });
    
    if (error) throw error;
    
    return NextResponse.json({ albums: albums || [] });
  } catch (error) {
    return NextResponse.json({ error: "Failed to get albums" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { albumId, title, description, coverPhotoId } = await request.json();
    
    if (!albumId) {
      return NextResponse.json({ error: "Album ID required" }, { status: 400 });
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
    
    const updates: any = { updated_at: new Date().toISOString() };
    if (title !== undefined) updates.title = title.trim();
    if (description !== undefined) updates.description = description?.trim() || null;
    if (coverPhotoId !== undefined) updates.cover_photo_id = coverPhotoId || null;
    
    const { data: updatedAlbum, error } = await admin
      .from("albums")
      .update(updates)
      .eq("id", albumId)
      .select()
      .single();
    
    if (error) throw error;
    
    return NextResponse.json({ album: updatedAlbum });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update album" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const albumId = searchParams.get("albumId");
    
    if (!albumId) {
      return NextResponse.json({ error: "Album ID required" }, { status: 400 });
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
      .from("albums")
      .delete()
      .eq("id", albumId);
    
    if (error) throw error;
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete album" }, { status: 500 });
  }
}