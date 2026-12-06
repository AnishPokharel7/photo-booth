import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { randomBytes } from "crypto";

export interface Photo {
  id: string;
  couple_id?: string | null;
  session_id?: string | null;
  created_by_user_id?: string | null;
  storage_path?: string | null;
  caption?: string | null;
  layout: "side_by_side";
  filter: "natural" | "warm" | "bw";
  captured_at: string;
  created_at: string;
  deleted_at?: string | null;
}

export interface Album {
  id: string;
  couple_id: string;
  title: string;
  description?: string | null;
  cover_photo_id?: string | null;
  created_by_user_id: string;
  created_at: string;
  updated_at: string;
}

export interface AlbumPhoto {
  album_id: string;
  photo_id: string;
  added_at: string;
}

export interface UploadPhotoInput {
  coupleId: string;
  sessionId?: string;
  userId: string;
  dataUrl: string;
  caption?: string;
  layout?: "side_by_side";
  filter?: "natural" | "warm" | "bw";
  capturedAt: string;
}

export async function uploadPhoto(input: UploadPhotoInput): Promise<Photo> {
  const admin = getSupabaseAdmin();
  
  // Convert data URL to blob
  const base64Data = input.dataUrl.split(",")[1];
  const buffer = Buffer.from(base64Data, "base64");
  const photoId = randomBytes(16).toString("base64url");
  const storagePath = `couples/${input.coupleId}/photos/${photoId}.jpg`;

  // Upload to storage
  const { error: uploadError } = await admin.storage
    .from("photos")
    .upload(storagePath, buffer, {
      contentType: "image/jpeg",
      upsert: false,
    });

  if (uploadError) throw uploadError;

  // Insert photo metadata
  const { data, error } = await admin
    .from("photos")
    .insert({
      id: photoId,
      couple_id: input.coupleId,
      session_id: input.sessionId || null,
      created_by_user_id: input.userId,
      storage_path: storagePath,
      caption: input.caption?.trim() || null,
      layout: input.layout || "side_by_side",
      filter: input.filter || "natural",
      captured_at: input.capturedAt,
    })
    .select()
    .single();

  if (error) {
    // Cleanup storage on metadata insert failure
    await admin.storage.from("photos").remove([storagePath]);
    throw error;
  }

  return data;
}

export async function getPhoto(photoId: string): Promise<Photo | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("photos")
    .select("*")
    .eq("id", photoId)
    .single();

  if (error) return null;
  return data;
}

export async function getPhotosByCouple(coupleId: string, limit = 50, offset = 0): Promise<Photo[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("photos")
    .select("*")
    .eq("couple_id", coupleId)
    .is("deleted_at", null)
    .order("captured_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) return [];
  return data || [];
}

export async function getPhotoWithSignedUrl(photoId: string, expiresIn = 3600): Promise<{ photo: Photo; url: string } | null> {
  const photo = await getPhoto(photoId);
  if (!photo || !photo.storage_path) return null;

  const admin = getSupabaseAdmin();
  const { data: signedUrlData, error } = await admin.storage
    .from("photos")
    .createSignedUrl(photo.storage_path, expiresIn);

  if (error || !signedUrlData) return null;

  return { photo, url: signedUrlData.signedUrl };
}

export async function updatePhotoCaption(photoId: string, caption: string, userId: string): Promise<Photo | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("photos")
    .update({ caption: caption.trim() || null })
    .eq("id", photoId)
    .select()
    .single();

  if (error) return null;
  return data;
}

export async function togglePhotoFavorite(photoId: string, userId: string): Promise<{ favorited: boolean }> {
  const supabase = await createSupabaseServerClient();
  
  // Check if already favorited
  const { data: existing } = await supabase
    .from("photo_favorites")
    .select("id")
    .eq("photo_id", photoId)
    .eq("user_id", userId)
    .single();

  if (existing) {
    // Remove favorite
    await supabase
      .from("photo_favorites")
      .delete()
      .eq("photo_id", photoId)
      .eq("user_id", userId);
    return { favorited: false };
  } else {
    // Add favorite
    const { error } = await supabase
      .from("photo_favorites")
      .insert({ photo_id: photoId, user_id: userId });
    if (error) throw error;
    return { favorited: true };
  }
}

export async function deletePhoto(photoId: string, userId: string): Promise<boolean> {
  const admin = getSupabaseAdmin();
  
  // Get photo first to check ownership and get storage path
  const { data: photo } = await admin
    .from("photos")
    .select("*")
    .eq("id", photoId)
    .single();

  if (!photo) return false;

  // Check authorization - user must be creator or couple member
  const isCreator = photo.created_by_user_id === userId;
  let isCoupleMember = false;
  
  if (photo.couple_id) {
    const { data: couple } = await admin
      .from("couples")
      .select("*")
      .eq("id", photo.couple_id)
      .single();
    if (couple && (couple.partner_one_id === userId || couple.partner_two_id === userId)) {
      isCoupleMember = true;
    }
  }

  if (!isCreator && !isCoupleMember) return false;

  // Soft delete
  const { error } = await admin
    .from("photos")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", photoId);

  if (error) throw error;
  return true;
}

export async function hardDeletePhoto(photoId: string): Promise<boolean> {
  const admin = getSupabaseAdmin();
  
  const { data: photo } = await admin
    .from("photos")
    .select("storage_path")
    .eq("id", photoId)
    .single();

  if (photo?.storage_path) {
    await admin.storage.from("photos").remove([photo.storage_path]);
  }

  const { error } = await admin
    .from("photos")
    .delete()
    .eq("id", photoId);

  if (error) throw error;
  return true;
}

// ============================================================================
// ALBUMS
// ============================================================================

export async function createAlbum(coupleId: string, userId: string, title: string, description?: string): Promise<Album> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("albums")
    .insert({
      couple_id: coupleId,
      title: title.trim(),
      description: description?.trim() || null,
      created_by_user_id: userId,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getAlbums(coupleId: string): Promise<Album[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("albums")
    .select("*")
    .eq("couple_id", coupleId)
    .order("created_at", { ascending: false });

  if (error) return [];
  return data || [];
}

export async function getAlbum(albumId: string): Promise<Album | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("albums")
    .select("*")
    .eq("id", albumId)
    .single();

  if (error) return null;
  return data;
}

export async function updateAlbum(albumId: string, updates: Partial<Album>): Promise<Album | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("albums")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", albumId)
    .select()
    .single();

  if (error) return null;
  return data;
}

export async function deleteAlbum(albumId: string): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("albums")
    .delete()
    .eq("id", albumId);

  if (error) return false;
  return true;
}

export async function addPhotoToAlbum(albumId: string, photoId: string): Promise<AlbumPhoto | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("album_photos")
    .insert({ album_id: albumId, photo_id: photoId })
    .select()
    .single();

  if (error) return null;
  return data;
}

export async function removePhotoFromAlbum(albumId: string, photoId: string): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("album_photos")
    .delete()
    .eq("album_id", albumId)
    .eq("photo_id", photoId);

  if (error) return false;
  return true;
}

export async function getAlbumPhotos(albumId: string): Promise<Photo[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("album_photos")
    .select(`
      photo:photos(*)
    `)
    .eq("album_id", albumId)
    .order("added_at", { ascending: false });

  if (error) return [];
  return data?.map(d => d.photo).filter(Boolean) as Photo[] || [];
}

export async function setAlbumCover(albumId: string, photoId: string): Promise<Album | null> {
  return updateAlbum(albumId, { cover_photo_id: photoId });
}

export async function getPhotosByAlbum(albumId: string): Promise<Photo[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("album_photos")
    .select(`
      photo:photos(*)
    `)
    .eq("album_id", albumId)
    .order("added_at", { ascending: false });

  if (error) return [];
  return data?.map(d => d.photo).filter(Boolean) as Photo[] || [];
}