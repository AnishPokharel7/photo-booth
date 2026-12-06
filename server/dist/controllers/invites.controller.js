"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateInviteHandler = validateInviteHandler;
exports.joinInviteHandler = joinInviteHandler;
const invites_service_1 = require("../services/invites.service");
async function validateInviteHandler(req, res) {
    try {
        const result = await (0, invites_service_1.validateInvite)(req.params.token);
        if (!result) {
            res.status(404).json({ success: false, error: { code: "INVALID", message: "Invalid invitation" } });
            return;
        }
        res.json({ success: true, data: result });
    }
    catch (error) {
        console.error("Validate invite error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to validate invitation" } });
    }
}
async function joinInviteHandler(req, res) {
    try {
        const result = await (0, invites_service_1.joinInvite)(req.params.token, req.body.displayName, req.body.token);
        res.json({ success: true, data: result, message: "Joined successfully" });
    }
    catch (error) {
        console.error("Join invite error:", error);
        if (error instanceof Error) {
            if (error.message.includes("Invalid invitation")) {
                res.status(404).json({ success: false, error: { code: "INVALID_INVITATION", message: "Invalid invitation" } });
                return;
            }
            if (error.message.includes("expired")) {
                res.status(410).json({ success: false, error: { code: "EXPIRED", message: "Invitation expired" } });
                return;
            }
            if (error.message.includes("full")) {
                res.status(409).json({ success: false, error: { code: "FULL", message: "Booth is full" } });
                return;
            }
            if (error.message.includes("not available")) {
                res.status(400).json({ success: false, error: { code: "UNAVAILABLE", message: "Room is not available" } });
                return;
            }
        }
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to join" } });
    }
}
//# sourceMappingURL=invites.controller.js.map