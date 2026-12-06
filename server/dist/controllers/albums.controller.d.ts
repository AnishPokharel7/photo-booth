import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authenticate";
export declare function createAlbumHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function getAlbumsHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function getAlbumHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function updateAlbumHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function deleteAlbumHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function addPhotoToAlbumHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function removePhotoFromAlbumHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
//# sourceMappingURL=albums.controller.d.ts.map