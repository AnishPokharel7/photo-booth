import { getSupabaseAdmin } from "../config/supabase";
import { randomBytes } from "crypto";

export interface Photo {
  id: string;
  couple_id: string | null;
  session_id: string | null;
  created_by_user_id: string | null;
  storage_path: string | null;
  caption: string | null;
  layout: string;
  filter: string;
  captured_at: string;
  created_at: string;
  deleted_at: string | null;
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
  const admin = getSupabaseAdmin() as any;
  const base64Data = input.dataUrl.split(",")[1];
  const buffer = Buffer.from(base64Data, "base64");
  const photoId = randomBytes(16).toString("base64url");
  const storagePath = `couples/${input.coupleId}/photos/${photoId}.jpg`;

  const { error: uploadError } = await admin.storage
    .from("photos")
    .upload(storagePath, buffer, {
      contentType: "image/jpeg",
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data, error } = await admin
    .from("photos")
    .insert({
      id: randomBytes(16).toString("base64url"),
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
    await admin.storage.from("photos").remove([storagePath]);
    throw error;
  }

  return data as Photo;
}

export async function getPhotosByCouple(coupleId: string, limit = 50, offset = 0): Promise<Photo[]> {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
    .from("photos")
    .select("*")
    .eq("couple_id", coupleId)
    .is("deleted_at", null)
    .order("captured_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) return [];
  return (data || []) as Photo[];
}

export async function getPhoto(photoId: string): Promise<Photo | null> {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
    .from("photos")
    .select("*")
    .eq("id", photoId)
    .single();

  if (error) return null;
  return data as Photo;
}

export async function getPhotoWithSignedUrl(photoId: string, expiresIn = 3600): Promise<{ photo: Photo; url: string } | null> {
  const photo = await getPhoto(photoId);
  if (!photo || !photo.storage_path) return null;

  const admin = getSupabaseAdmin() as any;
  const { data: signedUrlData, error } = await admin.storage
    .from("photos")
    .createSignedUrl(photo.storage_path, expiresIn);

  if (error || !signedUrlData) return null;

  return { photo, url: signedUrlData.signedUrl };
}

export async function updatePhotoCaption(photoId: string, caption: string, userId: string): Promise<Photo | null> {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
    .from("photos")
    .update({ caption: caption.trim() || null })
    .eq("id", photoId)
    .select()
    .single();

  if (error) return null;
  return data as Photo;
}

export async function togglePhotoFavorite(photoId: string, userId: string): Promise<{ favorited: boolean }> {
  const admin = getSupabaseAdmin() as any;
  const { data: existing } = await admin
    .from("photo_favorites")
    .select("id")
    .eq("photo_id", photoId)
    .eq("user_id", userId)
    .single();

  if (existing) {
    await admin
      .from("photo_favorites")
      .delete()
      .eq("photo_id", photoId)
      .eq("user_id", userId);
    return { favorited: false };
  } else {
    const { error } = await admin
      .from("photo_favorites")
      .insert({ photo_id: photoId, user_id: userId });
    if (error) throw error;
    return { favorited: true };
  }
}

export async function deletePhoto(photoId: string, userId: string): Promise<boolean> {
  const admin = getSupabaseAdmin() as any;
  const { data: photo } = await admin
    .from("photos")
    .select("*")
    .eq("id", photoId)
    .single();

  if (!photo) return false;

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

  const { error } = await admin
    .from("photos")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", photoId);

  if (error) throw error;
  return true;
}

export const getPhotos = getPhotosByCouple;
export const updatePhoto = updatePhotoCaption;
export const toggleFavorite = togglePhotoFavorite;