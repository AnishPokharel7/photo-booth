import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authenticate";
import { getProfile, updateProfile, uploadAvatar } from "../services/profile.service";

export async function getProfileHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const profile = await getProfile(req.user!.id);
    if (!profile) {
      res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "Profile not found" },
      });
      return;
    }
    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get profile" } });
  }
}

export async function updateProfileHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const profile = await updateProfile(req.user!.id, req.body);
    if (!profile) {
      res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Profile not found" } });
      return;
    }
    res.json({ success: true, data: profile, message: "Profile updated successfully" });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to update profile" } });
  }
}

export async function uploadAvatarHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const profile = await uploadAvatar(req.user!.id, req.body.avatar_data_url);
    res.json({ success: true, data: profile, message: "Avatar updated successfully" });
  } catch (error) {
    console.error("Upload avatar error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to upload avatar" } });
  }
}