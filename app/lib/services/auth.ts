import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export interface AuthUser {
  id: string;
  email: string;
  display_name: string;
  avatar_path?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Couple {
  id: string;
  partner_one_id: string;
  partner_two_id: string | null;
  anniversary_date: string | null;
  created_at: string;
  updated_at: string;
}

export async function getSession() {
  const supabase = await createSupabaseServerClient();
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error || !session) return null;
  return session;
}

export async function getUser() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  return user;
}

export async function signUp(email: string, password: string, displayName: string) {
  const supabase = await createSupabaseServerClient();
  
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: displayName,
      },
    },
  });

  if (error) throw error;
  return data;
}

export async function signIn(email: string, password: string) {
  const supabase = await createSupabaseServerClient();
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getProfile(userId: string): Promise<AuthUser | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) return null;
  return data;
}

export async function createProfile(userId: string, displayName: string, avatarPath?: string): Promise<AuthUser | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .insert({
      id: userId,
      display_name: displayName,
      avatar_path: avatarPath || null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateProfile(userId: string, updates: Partial<AuthUser>): Promise<AuthUser | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getCouple(userId: string): Promise<Couple | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("couples")
    .select("*")
    .or(`partner_one_id.eq.${userId},partner_two_id.eq.${userId}`)
    .single();

  if (error) return null;
  return data;
}

export async function createCouple(partnerOneId: string, partnerTwoId?: string): Promise<Couple> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("couples")
    .insert({
      partner_one_id: partnerOneId,
      partner_two_id: partnerTwoId || null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateCouple(coupleId: string, updates: Partial<Couple>): Promise<Couple | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("couples")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", coupleId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
export async function createCoupleInvite(coupleId: string, createdBy: string, expiresInHours = 24 * 7): Promise<{ token: string; invite: any }> {
  const admin = getSupabaseAdmin();
  const { randomBytes } = await import("crypto");
  const { createHash } = await import("crypto");
  
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + expiresInHours * 60 * 60 * 1000).toISOString();

  const { data, error } = await admin
    .from("couple_invites")
    .insert({
      couple_id: coupleId,
      token_hash: tokenHash,
      created_by: createdBy,
      expires_at: expiresAt,
    })
    .select()
    .single();

  if (error) throw error;

  return { token, invite: data };
}

export async function validateCoupleInvite(token: string) {
  const admin = getSupabaseAdmin();
  const { createHash } = await import("crypto");
  const tokenHash = createHash("sha256").update(token).digest("hex");

  const { data, error } = await admin
    .from("couple_invites")
    .select(`
      *,
      couples!inner (
        id,
        partner_one_id,
        partner_two_id
      )
    `)
    .eq("token_hash", tokenHash)
    .is("revoked_at", null)
    .gt("expires_at", new Date().toISOString())
    .is("accepted_at", null)
    .single();

  if (error) return null;
  return data;
}

export async function acceptCoupleInvite(token: string, userId: string) {
  const admin = getSupabaseAdmin();
  const { createHash } = await import("crypto");
  const tokenHash = createHash("sha256").update(token).digest("hex");

  // First validate the invite
  const { data: invite, error: inviteError } = await admin
    .from("couple_invites")
    .select(`
      *,
      couples!inner (
        id,
        partner_one_id,
        partner_two_id
      )
    `)
    .eq("token_hash", tokenHash)
    .is("revoked_at", null)
    .gt("expires_at", new Date().toISOString())
    .is("accepted_at", null)
    .single();

  if (inviteError || !invite) throw new Error("Invalid or expired invitation");

  // Update the couple with the second partner
  const { error: updateError } = await admin
    .from("couples")
    .update({ partner_two_id: userId, updated_at: new Date().toISOString() })
    .eq("id", invite.couples.id);

  if (updateError) throw updateError;

  // Mark invite as accepted
  await admin
    .from("couple_invites")
    .update({ accepted_at: new Date().toISOString() })
    .eq("id", invite.id);

  return { success: true };
}

export async function revokeCoupleInvite(inviteId: string, userId: string) {
  const admin = getSupabaseAdmin();
  const { error } = await admin
    .from("couple_invites")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", inviteId)
    .eq("created_by", userId);

  if (error) throw error;
}