import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authenticate";
import { uploadPhoto, getPhotos, getPhoto, updatePhoto, deletePhoto, toggleFavorite } from "../services/photos.service";

export async function uploadPhotoHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const photo = await uploadPhoto({
      coupleId: req.body.coupleId,
      sessionId: req.body.sessionId,
      userId: req.user!.id,
      dataUrl: req.body.dataUrl,
      caption: req.body.caption,
      layout: req.body.layout,
      filter: req.body.filter,
      capturedAt: req.body.capturedAt,
    });
    res.json({ success: true, data: photo, message: "Photo uploaded successfully" });
  } catch (error) {
    console.error("Upload photo error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to upload photo" } });
  }
}

export async function getPhotosHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const photos = await getPhotos(req.query.coupleId as string, parseInt(req.query.limit as string) || 50, parseInt(req.query.offset as string) || 0);
    res.json({ success: true, data: photos });
  } catch (error) {
    console.error("Get photos error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get photos" } });
  }
}

export async function getPhotoHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const photo = await getPhoto(req.params.photoId);
    if (!photo) {
      res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Photo not found" } });
      return;
    }
    res.json({ success: true, data: photo });
  } catch (error) {
    console.error("Get photo error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get photo" } });
  }
}

export async function updatePhotoHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const photo = await updatePhoto(req.params.photoId, req.body.caption, req.user!.id);
    if (!photo) {
      res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Photo not found" } });
      return;
    }
    res.json({ success: true, data: photo, message: "Photo updated successfully" });
  } catch (error) {
    console.error("Update photo error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to update photo" } });
  }
}

export async function deletePhotoHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const result = await deletePhoto(req.params.photoId, req.user!.id);
    if (!result) {
      res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Photo not found" } });
      return;
    }
    res.json({ success: true, message: "Photo deleted successfully" });
  } catch (error) {
    console.error("Delete photo error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to delete photo" } });
  }
}

export async function toggleFavoriteHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const result = await toggleFavorite(req.params.photoId, req.user!.id);
    res.json({ success: true, data: result, message: result.favorited ? "Added to favorites" : "Removed from favorites" });
  } catch (error) {
    console.error("Toggle favorite error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to toggle favorite" } });
  }
}