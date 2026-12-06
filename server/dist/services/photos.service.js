"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toggleFavorite = exports.updatePhoto = exports.getPhotos = void 0;
exports.uploadPhoto = uploadPhoto;
exports.getPhotosByCouple = getPhotosByCouple;
exports.getPhoto = getPhoto;
exports.getPhotoWithSignedUrl = getPhotoWithSignedUrl;
exports.updatePhotoCaption = updatePhotoCaption;
exports.togglePhotoFavorite = togglePhotoFavorite;
exports.deletePhoto = deletePhoto;
const supabase_1 = require("../config/supabase");
const crypto_1 = require("crypto");
async function uploadPhoto(input) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const base64Data = input.dataUrl.split(",")[1];
    const buffer = Buffer.from(base64Data, "base64");
    const photoId = (0, crypto_1.randomBytes)(16).toString("base64url");
    const storagePath = `couples/${input.coupleId}/photos/${photoId}.jpg`;
    const { error: uploadError } = await admin.storage
        .from("photos")
        .upload(storagePath, buffer, {
        contentType: "image/jpeg",
        upsert: false,
    });
    if (uploadError)
        throw uploadError;
    const { data, error } = await admin
        .from("photos")
        .insert({
        id: (0, crypto_1.randomBytes)(16).toString("base64url"),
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
    return data;
}
async function getPhotosByCouple(coupleId, limit = 50, offset = 0) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data, error } = await admin
        .from("photos")
        .select("*")
        .eq("couple_id", coupleId)
        .is("deleted_at", null)
        .order("captured_at", { ascending: false })
        .range(offset, offset + limit - 1);
    if (error)
        return [];
    return (data || []);
}
async function getPhoto(photoId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data, error } = await admin
        .from("photos")
        .select("*")
        .eq("id", photoId)
        .single();
    if (error)
        return null;
    return data;
}
async function getPhotoWithSignedUrl(photoId, expiresIn = 3600) {
    const photo = await getPhoto(photoId);
    if (!photo || !photo.storage_path)
        return null;
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data: signedUrlData, error } = await admin.storage
        .from("photos")
        .createSignedUrl(photo.storage_path, expiresIn);
    if (error || !signedUrlData)
        return null;
    return { photo, url: signedUrlData.signedUrl };
}
async function updatePhotoCaption(photoId, caption, userId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data, error } = await admin
        .from("photos")
        .update({ caption: caption.trim() || null })
        .eq("id", photoId)
        .select()
        .single();
    if (error)
        return null;
    return data;
}
async function togglePhotoFavorite(photoId, userId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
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
    }
    else {
        const { error } = await admin
            .from("photo_favorites")
            .insert({ photo_id: photoId, user_id: userId });
        if (error)
            throw error;
        return { favorited: true };
    }
}
async function deletePhoto(photoId, userId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data: photo } = await admin
        .from("photos")
        .select("*")
        .eq("id", photoId)
        .single();
    if (!photo)
        return false;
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
    if (!isCreator && !isCoupleMember)
        return false;
    const { error } = await admin
        .from("photos")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", photoId);
    if (error)
        throw error;
    return true;
}
exports.getPhotos = getPhotosByCouple;
exports.updatePhoto = updatePhotoCaption;
exports.toggleFavorite = togglePhotoFavorite;
//# sourceMappingURL=photos.service.js.map