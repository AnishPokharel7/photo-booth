"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCouple = createCouple;
exports.getCoupleByUserId = getCoupleByUserId;
exports.getCouple = getCouple;
exports.createCoupleInvite = createCoupleInvite;
exports.validateCoupleInvite = validateCoupleInvite;
exports.acceptCoupleInvite = acceptCoupleInvite;
exports.updateCouple = updateCouple;
const supabase_1 = require("../config/supabase");
const crypto_1 = require("crypto");
async function createCouple(partnerOneId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data, error } = await admin
        .from("couples")
        .insert({
        partner_one_id: partnerOneId,
        partner_two_id: null,
    })
        .select()
        .single();
    if (error)
        throw error;
    return data;
}
async function getCoupleByUserId(userId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data, error } = await admin
        .from("couples")
        .select("*")
        .or(`partner_one_id.eq.${userId},partner_two_id.eq.${userId}`)
        .single();
    if (error)
        return null;
    return data;
}
async function getCouple(coupleId, userId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data, error } = await admin
        .from("couples")
        .select("*")
        .eq("id", coupleId)
        .single();
    if (error || !data)
        return null;
    if (data.partner_one_id !== userId && data.partner_two_id !== userId) {
        return null;
    }
    return data;
}
async function createCoupleInvite(coupleId, createdBy, expiresInHours = 24 * 7) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const token = (0, crypto_1.randomBytes)(32).toString("base64url");
    const tokenHash = (0, crypto_1.createHash)("sha256").update(token).digest("hex");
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
    if (error)
        throw error;
    const inviteUrl = `${process.env.APP_BASE_URL || "http://localhost:3000"}/invite/${token}`;
    return { token, invite: { ...data, inviteUrl, token } };
}
async function validateCoupleInvite(token) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const tokenHash = (0, crypto_1.createHash)("sha256").update(token).digest("hex");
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
    if (error)
        return null;
    return data;
}
async function acceptCoupleInvite(token, userId) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const tokenHash = (0, crypto_1.createHash)("sha256").update(token).digest("hex");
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
    if (inviteError || !invite)
        throw new Error("Invalid or expired invitation");
    const { error: updateError } = await admin
        .from("couples")
        .update({ partner_two_id: userId, updated_at: new Date().toISOString() })
        .eq("id", invite.couples.id);
    if (updateError)
        throw updateError;
    await admin
        .from("couple_invites")
        .update({ accepted_at: new Date().toISOString() })
        .eq("id", invite.id);
    return { success: true };
}
async function updateCouple(coupleId, updates) {
    const admin = (0, supabase_1.getSupabaseAdmin)();
    const { data, error } = await admin
        .from("couples")
        .update({
        ...updates,
        updated_at: new Date().toISOString(),
    })
        .eq("id", coupleId)
        .select()
        .single();
    if (error)
        throw error;
    return data;
}
//# sourceMappingURL=couples.service.js.map