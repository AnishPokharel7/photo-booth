import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { randomBytes } from "crypto";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const coupleId = formData.get("coupleId") as string;
    const sessionId = formData.get("sessionId") as string | null;
    const caption = formData.get("caption") as string | null;
    const layout = formData.get("layout") as string || "side_by_side";
    const filter = formData.get("filter") as string || "natural";
    const capturedAt = formData.get("capturedAt") as string;
    
    if (!file || !coupleId || !capturedAt) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    
    // Verify user is part of the couple
    const admin = createSupabaseAdmin();
    const { data: couple } = await admin
      .from("couples")
      .select("*")
      .eq("id", coupleId)
      .single();
    
    if (!couple || (couple.partner_one_id !== user.id && couple.partner_two_id !== user.id)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    
    // Validate file
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "File must be an image" }, { status: 400 });
    }
    
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      return NextResponse.json({ error: "File too large (max 10MB)" }, { status: 400 });
    }
    
    // Upload to storage
    const photoId = randomBytes(16).toString("base64url");
    const storagePath = `couples/${coupleId}/photos/${photoId}.jpg`;
    
    const buffer = Buffer.from(await file.arrayBuffer());
    
    const { error: uploadError } = await admin.storage
      .from("photos")
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });
    
    if (uploadError) throw uploadError;
    
    // Insert photo metadata
    const { data: photo, error } = await admin
      .from("photos")
      .insert({
        id: randomBytes(16).toString("base64url"),
        couple_id: coupleId,
        session_id: sessionId || null,
        created_by_user_id: user.id,
        storage_path: storagePath,
        caption: caption?.trim() || null,
        layout: layout || "side_by_side",
        filter: filter || "natural",
        captured_at: capturedAt,
      })
      .select()
      .single();
    
    if (error) {
      // Cleanup storage on metadata insert failure
      await admin.storage.from("photos").remove([storagePath]);
      throw error;
    }
    
    return NextResponse.json({ photo });
  } catch (error) {
    return NextResponse.json({ error: "Failed to upload photo" }, { status: 500 });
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
    const photoId = searchParams.get("photoId");
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");
    
    if (photoId) {
      // Get specific photo
      const { data: photo, error } = await supabase
        .from("photos")
        .select("*")
        .eq("id", photoId)
        .single();
      
      if (error || !photo) {
        return NextResponse.json({ error: "Photo not found" }, { status: 404 });
      }
      
      // Check authorization
      if (photo.couple_id) {
        const { data: couple } = await supabase
          .from("couples")
          .select("*")
          .eq("id", photo.couple_id)
          .single();
        
        if (!couple || (couple.partner_one_id !== user.id && couple.partner_two_id !== user.id)) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }
      }
      
      // Generate signed URL
      const admin = createSupabaseAdmin();
      const { data: signedUrlData } = await admin.storage
        .from("photos")
        .createSignedUrl(photo.storage_path, 3600);
      
      return NextResponse.json({ 
        photo,
        url: signedUrlData?.signedUrl,
      });
    }
    
    if (!coupleId) {
      return NextResponse.json({ error: "Couple ID required" }, { status: 400 });
    }
    
    // Verify user is part of the couple
    const admin = createSupabaseAdmin();
    const { data: couple } = await admin
      .from("couples")
      .select("*")
      .eq("id", coupleId)
      .single();
    
    if (!couple || (couple.partner_one_id !== user.id && couple.partner_two_id !== user.id)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    
    const { data: photos, error } = await supabase
      .from("photos")
      .select("*")
      .eq("couple_id", coupleId)
      .is("deleted_at", null)
      .order("captured_at", { ascending: false })
      .range(offset, offset + limit - 1);
    
    if (error) throw error;
    
    // Generate signed URLs for each photo
    const photosWithUrls = await Promise.all(
      (photos || []).map(async (photo) => {
        const { data: signedUrlData } = await admin.storage
          .from("photos")
          .createSignedUrl(photo.storage_path, 3600);
        return { ...photo, url: signedUrlData?.signedUrl };
      })
    );
    
    return NextResponse.json({ photos: photosWithUrls });
  } catch (error) {
    return NextResponse.json({ error: "Failed to get photos" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { photoId, caption, favorite } = await request.json();
    
    if (!photoId) {
      return NextResponse.json({ error: "Photo ID required" }, { status: 400 });
    }
    
    // Get photo and verify authorization
    const admin = createSupabaseAdmin();
    const { data: photo } = await admin
      .from("photos")
      .select("*")
      .eq("id", photoId)
      .single();
    
    if (!photo) {
      return NextResponse.json({ error: "Photo not found" }, { status: 404 });
    }
    
    const isCreator = photo.created_by_user_id === user.id;
    let isCoupleMember = false;
    
    if (photo.couple_id) {
      const { data: couple } = await admin
        .from("couples")
        .select("*")
        .eq("id", photo.couple_id)
        .single();
      if (couple && (couple.partner_one_id === user.id || couple.partner_two_id === user.id)) {
        isCoupleMember = true;
      }
    }
    
    if (!isCreator && !isCoupleMember) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    
    if (caption !== undefined) {
      const { data, error } = await admin
        .from("photos")
        .update({ caption: caption?.trim() || null })
        .eq("id", photoId)
        .select()
        .single();
      
      if (error) throw error;
      return NextResponse.json({ photo: data });
    }
    
    if (favorite !== undefined) {
      if (favorite) {
        const { error } = await admin
          .from("photo_favorites")
          .insert({ photo_id: photoId, user_id: user.id });
        if (error && error.code !== "23505") throw error; // Ignore duplicate key
        return NextResponse.json({ favorited: true });
      } else {
        const { error } = await admin
          .from("photo_favorites")
          .delete()
          .eq("photo_id", photoId)
          .eq("user_id", user.id);
        if (error) throw error;
        return NextResponse.json({ favorited: false });
      }
    }
    
    return NextResponse.json({ error: "No valid update provided" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update photo" }, { status: 500 });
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
    const photoId = searchParams.get("photoId");
    
    if (!photoId) {
      return NextResponse.json({ error: "Photo ID required" }, { status: 400 });
    }
    
    const admin = createSupabaseAdmin();
    
    // Get photo and check authorization
    const { data: photo } = await admin
      .from("photos")
      .select("*")
      .eq("id", photoId)
      .single();
    
    if (!photo) {
      return NextResponse.json({ error: "Photo not found" }, { status: 404 });
    }
    
    const isCreator = photo.created_by_user_id === user.id;
    let isCoupleMember = false;
    
    if (photo.couple_id) {
      const { data: couple } = await admin
        .from("couples")
        .select("*")
        .eq("id", photo.couple_id)
        .single();
      if (couple && (couple.partner_one_id === user.id || couple.partner_two_id === user.id)) {
        isCoupleMember = true;
      }
    }
    
    if (!isCreator && !isCoupleMember) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    
    // Soft delete
    const { error } = await admin
      .from("photos")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", photoId);
    
    if (error) throw error;
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete photo" }, { status: 500 });
  }
}