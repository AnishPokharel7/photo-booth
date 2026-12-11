import { Response, Request } from "express";
import { AuthenticatedRequest } from "../middleware/authenticate";
export declare function createRoomHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function getRoomHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function joinRoomHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function leaveRoomHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function getRoomParticipantsHandler(req: AuthenticatedRequest, res: Response): Promise<void>;
export declare function getRoomAsGuestHandler(req: Request, res: Response): Promise<void>;
//# sourceMappingURL=rooms.controller.d.ts.map