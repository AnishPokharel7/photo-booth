import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { randomBytes, createHash } from "crypto";
import { createCouple, createCoupleInvite, validateCoupleInvite, acceptCoupleInvite } from "@/lib/services/auth";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { action, ...data } = await request.json();
    
    if (action === "create") {
      // Create a new couple space
      const couple = await createCouple(user.id);
      return NextResponse.json({ couple });
    }
    
      if (action === "invite") {
        const { coupleId } = data;
        
        // Verify user is part of this couple
        const admin = getSupabaseAdmin();
        const { data: couple } = await admin
          .from("couples")
          .select("*")
          .eq("id", coupleId)
          .single();
        
        if (!couple || (couple.partner_one_id !== user.id && couple.partner_two_id !== user.id)) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }
        
        const token = randomBytes(32).toString("base64url");
        const tokenHash = createHash("sha256").update(token).digest("hex");
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
        
        const { data: invite, error } = await admin
          .from("couple_invites")
          .insert({
            couple_id: coupleId,
            token_hash: tokenHash,
            created_by: user.id,
            expires_at: expiresAt,
          })
          .select()
          .single();
        
        if (error) throw error;
        
        const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/invite/${token}`;
        
        return NextResponse.json({ 
          invite: { ...invite, inviteUrl, token },
        });
      }
    
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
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
    
    if (coupleId) {
      // Get specific couple
      const admin = getSupabaseAdmin();
      const { data: couple, error } = await admin
        .from("couples")
        .select("*")
        .eq("id", coupleId)
        .single();
      
      if (error || !couple) {
        return NextResponse.json({ error: "Couple not found" }, { status: 404 });
      }
      
      // Verify user is part of this couple
      if (couple.partner_one_id !== user.id && couple.partner_two_id !== user.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
      
      // Get partner profile
      const partnerId = couple.partner_one_id === user.id ? couple.partner_two_id : couple.partner_one_id;
      let partner = null;
      
      if (partnerId) {
        const { data: profile } = await admin
          .from("profiles")
          .select("*")
          .eq("id", partnerId)
          .single();
        partner = profile;
      }
      
      // Get pending invites
      const { data: invites } = await admin
        .from("couple_invites")
        .select("*")
        .eq("couple_id", coupleId)
        .is("revoked_at", null)
        .gt("expires_at", new Date().toISOString())
        .is("accepted_at", null);
      
      return NextResponse.json({ couple, partner, invites: invites || [] });
    }
    
    // Get user's couple
    const { data: couple } = await supabase
      .from("couples")
      .select("*")
      .or(`partner_one_id.eq.${user.id},partner_two_id.eq.${user.id}`)
      .single();
    
    return NextResponse.json({ couple: couple || null });
  } catch (error) {
    return NextResponse.json({ error: "Failed to get couple" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    const { coupleId, ...updates } = await request.json();
    
    if (!coupleId) {
      return NextResponse.json({ error: "Couple ID required" }, { status: 400 });
    }
    
    // Verify user is part of this couple
    const admin = getSupabaseAdmin();
    const { data: couple, error: coupleError } = await admin
      .from("couples")
      .select("*")
      .eq("id", coupleId)
      .single();
    
    if (coupleError || !couple) {
      return NextResponse.json({ error: "Couple not found" }, { status: 404 });
    }
    
    if (couple.partner_one_id !== user.id && couple.partner_two_id !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    
    // Update couple
    const { data: updatedCouple, error: updateError } = await admin
      .from("couples")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", coupleId)
      .select()
      .single();
    
    if (updateError) throw updateError;
    
    return NextResponse.json({ couple: updatedCouple });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update couple" }, { status: 500 });
  }
}