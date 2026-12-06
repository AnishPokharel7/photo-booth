import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authenticate";
export declare function createCoupleHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function getCoupleHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function createCoupleInviteHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function validateCoupleInviteHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function acceptCoupleInviteHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function updateCoupleHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
//# sourceMappingURL=couples.controller.d.ts.map