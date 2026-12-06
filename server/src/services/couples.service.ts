import { getSupabaseAdmin } from "../config/supabase";
import { randomBytes, createHash } from "crypto";

export interface Couple {
  id: string;
  partner_one_id: string;
  partner_two_id: string | null;
  anniversary_date: string | null;
  created_at: string;
  updated_at: string;
}

export async function createCouple(partnerOneId: string): Promise<Couple> {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
    .from("couples")
    .insert({
      partner_one_id: partnerOneId,
      partner_two_id: null,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Couple;
}

export async function getCoupleByUserId(userId: string): Promise<Couple | null> {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
    .from("couples")
    .select("*")
    .or(`partner_one_id.eq.${userId},partner_two_id.eq.${userId}`)
    .single();

  if (error) return null;
  return data as Couple;
}

export async function getCouple(coupleId: string, userId: string): Promise<Couple | null> {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
    .from("couples")
    .select("*")
    .eq("id", coupleId)
    .single();

  if (error || !data) return null;

  if (data.partner_one_id !== userId && data.partner_two_id !== userId) {
    return null;
  }

  return data as Couple;
}

export async function createCoupleInvite(coupleId: string, createdBy: string, expiresInHours = 24 * 7): Promise<{ token: string; invite: any }> {
  const admin = getSupabaseAdmin() as any;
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

  const inviteUrl = `${process.env.APP_BASE_URL || "http://localhost:3000"}/invite/${token}`;

  return { token, invite: { ...data, inviteUrl, token } };
}

export async function validateCoupleInvite(token: string) {
  const admin = getSupabaseAdmin() as any;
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
  const admin = getSupabaseAdmin() as any;
  const tokenHash = createHash("sha256").update(token).digest("hex");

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

  const { error: updateError } = await admin
    .from("couples")
    .update({ partner_two_id: userId, updated_at: new Date().toISOString() })
    .eq("id", (invite as any).couples.id);

  if (updateError) throw updateError;

  await admin
    .from("couple_invites")
    .update({ accepted_at: new Date().toISOString() })
    .eq("id", invite.id);

  return { success: true };
}

export async function updateCouple(coupleId: string, updates: Partial<{ anniversary_date: string | null }>) {
  const admin = getSupabaseAdmin() as any;
  const { data, error } = await admin
    .from("couples")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", coupleId)
    .select()
    .single();

  if (error) throw error;
  return data as Couple;
}