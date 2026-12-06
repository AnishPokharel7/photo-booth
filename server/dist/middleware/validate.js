"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const zod_1 = require("zod");
const validate = (schema) => async (req, res, next) => {
    try {
        await schema.parseAsync({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        next();
    }
    catch (error) {
        if (error instanceof zod_1.ZodError) {
            const details = error.errors.map((e) => ({
                field: e.path.join("."),
                message: e.message,
            }));
            res.status(400).json({
                success: false,
                error: {
                    code: "VALIDATION_ERROR",
                    message: "Invalid request data",
                    details,
                },
            });
            return;
        }
        next(error);
    }
};
exports.validate = validate;
//# sourceMappingURL=validate.js.map