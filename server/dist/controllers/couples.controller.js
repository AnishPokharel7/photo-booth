"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCoupleHandler = createCoupleHandler;
exports.getCoupleHandler = getCoupleHandler;
exports.createCoupleInviteHandler = createCoupleInviteHandler;
exports.validateCoupleInviteHandler = validateCoupleInviteHandler;
exports.acceptCoupleInviteHandler = acceptCoupleInviteHandler;
exports.updateCoupleHandler = updateCoupleHandler;
const couples_service_1 = require("../services/couples.service");
async function createCoupleHandler(req, res) {
    try {
        const couple = await (0, couples_service_1.createCouple)(req.user.id);
        res.json({ success: true, data: couple, message: "Couple space created successfully" });
    }
    catch (error) {
        console.error("Create couple error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to create couple space" } });
    }
}
async function getCoupleHandler(req, res) {
    try {
        const coupleId = req.query.coupleId;
        let couple;
        if (coupleId) {
            couple = await (0, couples_service_1.getCouple)(coupleId, req.user.id);
        }
        else {
            couple = await (0, couples_service_1.getCoupleByUserId)(req.user.id);
        }
        res.json({ success: true, data: couple });
    }
    catch (error) {
        console.error("Get couple error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to get couple" } });
    }
}
async function createCoupleInviteHandler(req, res) {
    try {
        const result = await (0, couples_service_1.createCoupleInvite)(req.body.coupleId, req.user.id);
        res.json({ success: true, data: result, message: "Invitation created" });
    }
    catch (error) {
        console.error("Create couple invite error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to create invitation" } });
    }
}
async function validateCoupleInviteHandler(req, res) {
    try {
        const result = await (0, couples_service_1.validateCoupleInvite)(req.params.token);
        if (!result) {
            res.status(404).json({ success: false, error: { code: "INVALID", message: "Invalid invitation" } });
            return;
        }
        res.json({ success: true, data: result });
    }
    catch (error) {
        console.error("Validate couple invite error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to validate invitation" } });
    }
}
async function acceptCoupleInviteHandler(req, res) {
    try {
        const result = await (0, couples_service_1.acceptCoupleInvite)(req.body.token, req.user.id);
        res.json({ success: true, data: result, message: "Invitation accepted" });
    }
    catch (error) {
        console.error("Accept couple invite error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to accept invitation" } });
    }
}
async function updateCoupleHandler(req, res) {
    try {
        const result = await (0, couples_service_1.updateCouple)(req.params.coupleId, req.body);
        if (!result) {
            res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Couple not found" } });
            return;
        }
        res.json({ success: true, data: result, message: "Couple updated successfully" });
    }
    catch (error) {
        console.error("Update couple error:", error);
        res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to update couple" } });
    }
}
//# sourceMappingURL=couples.controller.js.map