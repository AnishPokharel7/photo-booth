"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authenticate_1 = require("../middleware/authenticate");
const auth_controller_1 = require("../controllers/auth.controller");
const router = (0, express_1.Router)();
// All routes require authentication
router.use(authenticate_1.authenticate);
router.get("/session", auth_controller_1.getSessionHandler);
router.post("/sign-out", auth_controller_1.signOutHandler);
exports.default = router;
//# sourceMappingURL=auth.routes.js.map