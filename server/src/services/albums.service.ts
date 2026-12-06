import { getSupabaseAdmin } from "../config/supabase";

export interface Album {
  id: string;
  couple_id: string;
  title: string;
  description: string | null;
  cover_photo_id: string | null;
  created_by_user_id: string;
  created_at: string;
  updated_at: string;
}

export interface AlbumPhoto {
  album_id: string;
  photo_id: string;
  added_at: string;
}

export async function createAlbum(coupleId: string, userId: string, title: string, description?: string): Promise<Album> {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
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
  return data as Album;
}

export async function getAlbums(coupleId: string): Promise<Album[]> {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
    .from("albums")
    .select("*")
    .eq("couple_id", coupleId)
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data || []) as Album[];
}

export async function getAlbum(albumId: string): Promise<Album | null> {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
    .from("albums")
    .select("*")
    .eq("id", albumId)
    .single();

  if (error) return null;
  return data as Album;
}

export async function updateAlbum(albumId: string, updates: Partial<Album>): Promise<Album | null> {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
    .from("albums")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", albumId)
    .select()
    .single();

  if (error) return null;
  return data as Album;
}

export async function deleteAlbum(albumId: string): Promise<boolean> {
  const admin = getSupabaseAdmin() as any;
  const { error } = await admin
    .from("albums")
    .delete()
    .eq("id", albumId);

  if (error) return false;
  return true;
}

export async function addPhotoToAlbum(albumId: string, photoId: string): Promise<AlbumPhoto | null> {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
    .from("album_photos")
    .insert({ album_id: albumId, photo_id: photoId })
    .select()
    .single();

  if (error) return null;
  return data as AlbumPhoto;
}

export async function removePhotoFromAlbum(albumId: string, photoId: string): Promise<boolean> {
  const admin = getSupabaseAdmin() as any;
  const { error } = await admin
    .from("album_photos")
    .delete()
    .eq("album_id", albumId)
    .eq("photo_id", photoId);

  if (error) return false;
  return true;
}

export async function getAlbumPhotos(albumId: string): Promise<any[]> {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
    .from("album_photos")
    .select(`
      photo:photos(*)
    `)
    .eq("album_id", albumId)
    .order("added_at", { ascending: false });

  if (error) return [];
  return data?.map((d: { photo: any }) => d.photo).filter(Boolean) || [];
}

export async function setAlbumCover(albumId: string, photoId: string): Promise<Album | null> {
  return updateAlbum(albumId, { cover_photo_id: photoId });
}