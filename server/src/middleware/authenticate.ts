import { Request, Response, NextFunction } from "express";
import { getSupabaseAdmin } from "../config/supabase";
import type { Database } from "../types/database";

export interface AuthenticatedRequest extends Request {
  user?: Database["public"]["Tables"]["profiles"]["Row"];
  couple?: Database["public"]["Tables"]["couples"]["Row"] | null;
}

export async function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      error: { code: "UNAUTHORIZED", message: "Missing or invalid authorization header" },
    });
    return;
  }

  const token = authHeader.slice(7);

  try {
    const admin = getSupabaseAdmin();

    const { data: { user }, error: userError } = await admin.auth.getUser(token);

    if (userError || !user) {
      res.status(401).json({
        success: false,
        error: { code: "INVALID_TOKEN", message: "Invalid or expired token" },
      });
      return;
    }

    // Fetch profile
    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      res.status(401).json({
        success: false,
        error: { code: "PROFILE_NOT_FOUND", message: "User profile not found" },
      });
      return;
    }

    // Fetch couple if exists
    const { data: couple } = await admin
      .from("couples")
      .select("*")
      .or(`partner_one_id.eq.${user.id},partner_two_id.eq.${user.id}`)
      .maybeSingle();

    req.user = profile;
    req.couple = couple || null;
    next();
  } catch (error) {
    console.error("Authentication error:", error);
    res.status(401).json({
      success: false,
      error: { code: "AUTH_ERROR", message: "Authentication failed" },
    });
  }
}

export function optionalAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next();
    return;
  }

  authenticate(req, res, next);
}