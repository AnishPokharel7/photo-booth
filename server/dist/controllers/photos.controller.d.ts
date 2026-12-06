import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authenticate";
export declare function uploadPhotoHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function getPhotosHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function getPhotoHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function updatePhotoHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function deletePhotoHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function toggleFavoriteHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
//# sourceMappingURL=photos.controller.d.ts.map