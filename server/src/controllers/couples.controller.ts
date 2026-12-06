import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authenticate";
import { createCouple, createCoupleInvite, validateCoupleInvite, acceptCoupleInvite, getCouple, updateCouple, getCoupleByUserId } from "../services/couples.service";

export async function createCoupleHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const couple = await createCouple(req.user!.id);
    res.json({ success: true, data: couple, message: "Couple space created successfully" });
  } catch (error) {
    console.error("Create couple error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to create couple space" } });
  }
}

export async function getCoupleHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const coupleId = req.query.coupleId as string;
    let couple;
    if (coupleId) {
      couple = await getCouple(coupleId, req.user!.id);
    } else {
      couple = await getCoupleByUserId(req.user!.id);
    }
    res.json({ success: true, data: couple });
  } catch (error) {
    console.error("Get couple error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get couple" } });
  }
}

export async function createCoupleInviteHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const result = await createCoupleInvite(req.body.coupleId, req.user!.id);
    res.json({ success: true, data: result, message: "Invitation created" });
  } catch (error) {
    console.error("Create couple invite error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to create invitation" } });
  }
}

export async function validateCoupleInviteHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const result = await validateCoupleInvite(req.params.token);
    if (!result) {
      res.status(404).json({ success: false, error: { code: "INVALID", message: "Invalid invitation" } });
      return;
    }
    res.json({ success: true, data: result });
  } catch (error) {
    console.error("Validate couple invite error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to validate invitation" } });
  }
}

export async function acceptCoupleInviteHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const result = await acceptCoupleInvite(req.body.token, req.user!.id);
    res.json({ success: true, data: result, message: "Invitation accepted" });
  } catch (error) {
    console.error("Accept couple invite error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to accept invitation" } });
  }
}

export async function updateCoupleHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const result = await updateCouple(req.params.coupleId, req.body);
    if (!result) {
      res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Couple not found" } });
      return;
    }
    res.json({ success: true, data: result, message: "Couple updated successfully" });
  } catch (error) {
    console.error("Update couple error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to update couple" } });
  }
}