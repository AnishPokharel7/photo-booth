import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authenticate";
export declare function getProfileHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function updateProfileHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function uploadAvatarHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
//# sourceMappingURL=profile.controller.d.ts.map