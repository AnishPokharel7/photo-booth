import { getSupabaseAdmin } from "../config/supabase";
import { randomBytes } from "crypto";

export interface Profile {
  id: string;
  display_name: string;
  avatar_path: string | null;
  created_at: string;
  updated_at: string;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) return null;
  return data as Profile;
}

export async function updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile | null> {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
    .from("profiles")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .select()
    .single();

  if (error) return null;
  return data as Profile;
}

export async function uploadAvatar(userId: string, dataUrl: string): Promise<Profile | null> {
  const admin = getSupabaseAdmin() as any;
  const base64Data = dataUrl.split(",")[1];
  const buffer = Buffer.from(base64Data, "base64");
  const avatarId = randomBytes(16).toString("base64url");
  const storagePath = `avatars/${avatarId}.jpg`;

  const { error: uploadError } = await admin.storage
    .from("avatars")
    .upload(storagePath, buffer, {
      contentType: "image/jpeg",
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data, error } = await admin
    .from("profiles")
    .update({ avatar_path: storagePath, updated_at: new Date().toISOString() })
    .eq("id", userId)
    .select()
    .single();

  if (error) {
    await admin.storage.from("avatars").remove([storagePath]);
    throw error;
  }

  return data as Profile;
}