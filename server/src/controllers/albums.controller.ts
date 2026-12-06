import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authenticate";
import { createAlbum, getAlbums, getAlbum, updateAlbum, deleteAlbum, addPhotoToAlbum, removePhotoFromAlbum } from "../services/albums.service";

export async function createAlbumHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const album = await createAlbum(req.body.coupleId, req.user!.id, req.body.title, req.body.description);
    res.json({ success: true, data: album, message: "Album created successfully" });
  } catch (error) {
    console.error("Create album error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to create album" } });
  }
}

export async function getAlbumsHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const albums = await getAlbums(req.query.coupleId as string);
    res.json({ success: true, data: albums });
  } catch (error) {
    console.error("Get albums error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get albums" } });
  }
}

export async function getAlbumHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const album = await getAlbum(req.params.albumId);
    if (!album) {
      res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Album not found" } });
      return;
    }
    res.json({ success: true, data: album });
  } catch (error) {
    console.error("Get album error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get album" } });
  }
}

export async function updateAlbumHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const album = await updateAlbum(req.params.albumId, req.body);
    if (!album) {
      res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Album not found" } });
      return;
    }
    res.json({ success: true, data: album, message: "Album updated successfully" });
  } catch (error) {
    console.error("Update album error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to update album" } });
  }
}

export async function deleteAlbumHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const result = await deleteAlbum(req.params.albumId);
    if (!result) {
      res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Album not found" } });
      return;
    }
    res.json({ success: true, message: "Album deleted successfully" });
  } catch (error) {
    console.error("Delete album error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to delete album" } });
  }
}

export async function addPhotoToAlbumHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const result = await addPhotoToAlbum(req.params.albumId, req.body.photoId);
    if (!result) {
      res.status(409).json({ success: false, error: { code: "CONFLICT", message: "Photo already in album" } });
      return;
    }
    res.json({ success: true, data: result, message: "Photo added to album" });
  } catch (error) {
    console.error("Add photo to album error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to add photo to album" } });
  }
}

export async function removePhotoFromAlbumHandler(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const result = await removePhotoFromAlbum(req.params.albumId, req.query.photoId as string);
    if (!result) {
      res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Photo not found in album" } });
      return;
    }
    res.json({ success: true, message: "Photo removed from album" });
  } catch (error) {
    console.error("Remove photo from album error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to remove photo from album" } });
  }
}