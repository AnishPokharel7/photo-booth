import { Request, Response, NextFunction } from "express";
import type { Database } from "../types/database";
export interface AuthenticatedRequest extends Request {
    user?: Database["public"]["Tables"]["profiles"]["Row"];
    couple?: Database["public"]["Tables"]["couples"]["Row"] | null;
}
export declare function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
export declare function optionalAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void;
//# sourceMappingURL=authenticate.d.ts.map