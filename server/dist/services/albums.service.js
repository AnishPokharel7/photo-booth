"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAlbum = createAlbum;
exports.getAlbums = getAlbums;
exports.getAlbum = getAlbum;
exports.updateAlbum = updateAlbum;
exports.deleteAlbum = deleteAlbum;
exports.addPhotoToAlbum = addPhotoToAlbum;
exports.removePhotoFromAlbum = removePhotoFromAlbum;
exports.getAlbumPhotos = getAlbumPhotos;
exports.setAlbumCover = setAlbumCover;
const supabase_1 = require("../config/supabase");
async function createAlbum(coupleId, userId, title, description) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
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
    if (error)
        throw error;
    return data;
}
async function getAlbums(coupleId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data, error } = await admin
        .from("albums")
        .select("*")
        .eq("couple_id", coupleId)
        .order("created_at", { ascending: false });
    if (error)
        return [];
    return (data || []);
}
async function getAlbum(albumId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data, error } = await admin
        .from("albums")
        .select("*")
        .eq("id", albumId)
        .single();
    if (error)
        return null;
    return data;
}
async function updateAlbum(albumId, updates) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data, error } = await admin
        .from("albums")
        .update({
        ...updates,
        updated_at: new Date().toISOString(),
    })
        .eq("id", albumId)
        .select()
        .single();
    if (error)
        return null;
    return data;
}
async function deleteAlbum(albumId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { error } = await admin
        .from("albums")
        .delete()
        .eq("id", albumId);
    if (error)
        return false;
    return true;
}
async function addPhotoToAlbum(albumId, photoId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data, error } = await admin
        .from("album_photos")
        .insert({ album_id: albumId, photo_id: photoId })
        .select()
        .single();
    if (error)
        return null;
    return data;
}
async function removePhotoFromAlbum(albumId, photoId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { error } = await admin
        .from("album_photos")
        .delete()
        .eq("album_id", albumId)
        .eq("photo_id", photoId);
    if (error)
        return false;
    return true;
}
async function getAlbumPhotos(albumId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data, error } = await admin
        .from("album_photos")
        .select(`
      photo:photos(*)
    `)
        .eq("album_id", albumId)
        .order("added_at", { ascending: false });
    if (error)
        return [];
    return data?.map((d) => d.photo).filter(Boolean) || [];
}
async function setAlbumCover(albumId, photoId) {
    return updateAlbum(albumId, { cover_photo_id: photoId });
}
//# sourceMappingURL=albums.service.js.map